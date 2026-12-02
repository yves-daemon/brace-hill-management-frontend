import { apiUrl } from '@/shared/api';
const resources = {
    academicTerms: { path: 'term-configurations', fields: ['name', 'start', 'end'], key: 'name' },
    subjectCatalog: {
        path: 'subjects',
        fields: ['name', 'code', 'description', 'status'],
        key: 'id'
    },
    classrooms: {
        path: 'classrooms',
        fields: ['name', 'year', 'capacity', 'teacherId', 'subjectIds'],
        key: 'id'
    }
};
export const setupKeys = [
    ...Object.keys(resources),
    'activeAcademicTerm',
    'workbookGrading',
    'workbookSubjectsInitialized'
];
let gradeIds = new Map();

async function request(path, method = 'GET', body) {
    const response = await fetch(apiUrl(path), {
        method,
        credentials: 'include',
        cache: 'no-store',
        signal: AbortSignal.timeout(10000),
        ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    });
    if (response.status === 204) return undefined;
    const data = await response.json().catch(() => null);
    if (!response.ok || data == null)
        throw new Error(data?.message || 'Could not connect to Academic setup.');
    return data;
}

export const loadTerms = () => request('term-configurations');

export async function loadAcademicSetup() {
    const [terms, grades, subjects, classrooms] = await Promise.all([
        loadTerms(),
        request('grade-configurations'),
        request('subjects'),
        request('classrooms')
    ]);
    gradeIds = new Map(grades.map(({ scale, _id }) => [scale, _id]));
    return {
        academicTerms: terms.map(({ _id, name, start, end }) => ({
            id: _id,
            name,
            start: start?.slice(0, 10) || '',
            end: end?.slice(0, 10) || ''
        })),
        activeAcademicTerm: terms.find((term) => term.isActive)?.name || '',
        workbookGrading: Object.fromEntries(
            grades.map(({ scale, minimums, floor, interpretations }) => [
                scale,
                { minimums, floor, interpretations: interpretations || {} }
            ])
        ),
        subjectCatalog: subjects.map(({ _id, name, code, description, status }) => ({
            id: _id,
            name,
            code,
            description,
            status
        })),
        classrooms: classrooms.map(({ _id, name, year, capacity, teacherId, subjectIds }) => ({
            id: _id,
            name,
            year,
            capacity,
            teacherId: teacherId || '',
            subjectIds
        })),
        workbookSubjectsInitialized: true
    };
}

const equal = (left, right) => JSON.stringify(left) === JSON.stringify(right);
function payload(row, fields) {
    const data = Object.fromEntries(fields.map((field) => [field, row[field]]));
    if ('teacherId' in data && !data.teacherId) data.teacherId = null;
    return data;
}

export async function saveAcademicSetup(previous, next) {
    for (const [field, { path, fields, key }] of Object.entries(resources)) {
        const before = new Map((previous[field] || []).map((row) => [row[key], row]));
        const after = next[field] || [];
        for (const row of after) {
            const old = before.get(row[key]);
            const values = payload(row, fields);
            if (old && equal(payload(old, fields), values)) continue;
            await request(old ? `${path}/${old.id}` : path, old ? 'PATCH' : 'POST', values);
        }
        const identities = new Set(after.map((row) => row[key]));
        for (const [identity, row] of before) {
            if (!identities.has(identity)) await request(`${path}/${row.id}`, 'DELETE');
        }
    }

    for (const [scale, grade] of Object.entries(next.workbookGrading || {})) {
        if (equal(previous.workbookGrading?.[scale], grade)) continue;
        const id = gradeIds.get(scale);
        await request(
            id ? `grade-configurations/${id}` : 'grade-configurations',
            id ? 'PATCH' : 'POST',
            { scale, ...grade }
        );
    }

}

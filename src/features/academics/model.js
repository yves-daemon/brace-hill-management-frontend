export const workbookScoring = 'workbook-50-50';

export function newAssessmentId() {
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    return `ACA-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
}

export function isSubmittedAssessment(row) {
    return row.status === 'Submitted' || row.status === 'Finalized';
}

export const gradingScales = {
    primaryAssessment: [
        [90, 'HA'],
        [80, 'A'],
        [70, 'P'],
        [60, 'AP'],
        [50, 'D'],
        [40, 'B'],
        [0, 'E']
    ],
    primaryReport: [
        [80, 'A', 'Advanced'],
        [75, 'P', 'Proficient'],
        [70, 'AP', 'Approaching Proficient'],
        [65, 'D', 'Developing'],
        [60, 'B', 'Beginning'],
        [0, 'E', 'Emerging']
    ],
    juniorHigh: [
        [90, '1', 'Highest'],
        [80, '2', 'Higher'],
        [70, '3', 'High'],
        [60, '4', 'Average'],
        [55, '5', 'High Average'],
        [50, '6', 'Low Average'],
        [40, '7', 'Low'],
        [35, '8', 'Lower'],
        [0, '9', 'Lowest']
    ]
};

export const gradeFloors = { primaryAssessment: 39, primaryReport: 50, juniorHigh: 34 };

export function gradeConfiguration(key, configuration) {
    return (
        configuration?.[key] || {
            minimums: gradingScales[key].slice(0, -1).map(([minimum]) => minimum),
            floor: gradeFloors[key]
        }
    );
}

export function validGradeConfiguration({ minimums, floor }) {
    return (
        [floor, ...minimums].every(
            (value) => Number.isFinite(value) && value >= 0 && value <= 100
        ) && minimums.every((value, index) => value > (minimums[index + 1] ?? floor))
    );
}

export const primarySubjects = [
    'English Language',
    'Mathematics',
    'Science',
    'History of Ghana',
    'Creative Arts',
    'RME',
    'Asante Twi',
    'French',
    'Computing'
];
export const juniorHighSubjects = [
    'English Language',
    'Mathematics',
    'Science',
    'Social Studies',
    'RME',
    'Computing',
    'Asante Twi',
    'French',
    'Creative Arts',
    'Career Technology'
];

export function basicLevel(className) {
    const name = String(className || '').trim();
    const junior = name.match(/^(?:JHS|JUNIOR HIGH(?: SCHOOL)?)\s*([1-3])\b/i);
    return junior
        ? 6 + Number(junior[1])
        : Number(name.match(/^(?:(?:Basic|Grade|Class|Primary)\s*)?(\d+)\b/i)?.[1] || 0);
}

export function scoreFor(row) {
    const assessment = Number(row.assessment || 0);
    const exam = Number(row.exam || 0);
    const classScore = row.scoring === workbookScoring ? (assessment / 60) * 50 : assessment;
    const examScore = row.scoring === workbookScoring ? exam / 2 : exam;
    return { classScore, examScore, total: classScore + examScore };
}

export function subjectsForClass(className) {
    if (/^(?:cr[eè]che|nursery|kindergarten|kg)\b/i.test(className || '')) return [];
    return basicLevel(className) >= 7 ? juniorHighSubjects : primarySubjects;
}

export const formatScore = new Intl.NumberFormat('en', { maximumFractionDigits: 2 }).format;

export function workbookGrade(row, report = false, configuration) {
    if (report && row.status === 'Finalized' && row.finalReportGrade) return row.finalReportGrade;
    const { total } = scoreFor(row);
    const key =
        basicLevel(row.class) >= 7 ? 'juniorHigh' : report ? 'primaryReport' : 'primaryAssessment';
    const { minimums, floor } = gradeConfiguration(key, configuration);
    const band = gradingScales[key].find((_, index) =>
        index < minimums.length ? total >= minimums[index] : total >= 0 && total <= floor
    );
    if (!band) return {};
    const [, grade, interpretation] = band;
    return {
        grade,
        interpretation: configuration?.[key]?.interpretations?.[grade] ?? interpretation
    };
}

export function gradeFor(row, scale = { a: 80, b: 70, c: 60, d: 50 }, configuration) {
    if (row.finalGrade) return row.finalGrade;
    const { total } = scoreFor(row);
    const grade =
        row.scoring === workbookScoring
            ? workbookGrade(row, false, configuration).grade
            : total >= scale.a
              ? 'A'
              : total >= scale.b
                ? 'B'
                : total >= scale.c
                  ? 'C'
                  : total >= scale.d
                    ? 'D'
                    : 'F';
    return `${formatScore(total)} / 100 · ${grade || 'No grade band'}`;
}

export function subjectKey(subject) {
    const key = String(subject || '')
        .trim()
        .toLowerCase();
    return (
        {
            english: 'english language',
            history: 'history of ghana',
            ict: 'computing',
            'career tech.': 'career technology',
            'career tech': 'career technology'
        }[key] || key
    );
}

export function reportKey(row) {
    return JSON.stringify([row.studentId || row.name.trim().toLowerCase(), row.class, row.term]);
}

export function learnerId(row, directory) {
    const matches = directory.filter(
        (student) =>
            student.type === 'Student' &&
            student.class === row.class &&
            student.name.trim().toLowerCase() === row.name.trim().toLowerCase()
    );
    return matches.length === 1 ? matches[0].id : '';
}

export function groupAssessments(rows) {
    const groups = new Map();
    for (const row of rows) {
        const key = reportKey(row);
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key).push(row);
    }
    return groups;
}

export function curriculumSubjects(records, className, term) {
    const room = (records.classrooms || []).find((item) => item.name === className);
    if (Array.isArray(room?.subjectIds)) {
        const catalog = new Map((records.subjectCatalog || []).map((item) => [item.id, item]));
        return room.subjectIds
            .map((id) => catalog.get(id))
            .filter((item) => item && item.status !== 'Inactive')
            .map((item) => item.name);
    }
    const names = new Map(subjectsForClass(className).map((name) => [subjectKey(name), name]));
    for (const assignment of records.subjects || []) {
        if (assignment.class === className && assignment.term === term) {
            names.set(subjectKey(assignment.subject), assignment.subject);
        }
    }
    return [...names.values()];
}

export function reportSummary(rows, configuration, expected = subjectsForClass(rows[0]?.class)) {
    const level = basicLevel(rows[0]?.class);
    const subjects = new Map(rows.map((row) => [subjectKey(row.subject), row]));
    const complete =
        expected.length > 0 && expected.every((name) => subjects.has(subjectKey(name)));
    const total = rows.reduce((sum, row) => sum + scoreFor(row).total, 0);
    let aggregate;
    if (level >= 7 && complete && rows.every((row) => row.scoring === workbookScoring)) {
        const coreNames = juniorHighSubjects.slice(0, 4).map(subjectKey);
        const grades = new Map(
            expected.map((name) => [
                subjectKey(name),
                Number(workbookGrade(subjects.get(subjectKey(name)), true, configuration).grade)
            ])
        );
        const core = coreNames.map((name) => grades.get(name));
        const electives = [...grades.entries()]
            .filter(([name]) => !coreNames.includes(name))
            .map(([, grade]) => grade)
            .filter(Number.isFinite)
            .sort((a, b) => a - b);
        if (core.every(Number.isFinite) && electives.length >= 2) {
            aggregate = [...core, ...electives.slice(0, 2)].reduce((sum, grade) => sum + grade, 0);
        }
    }
    return { total, average: rows.length ? total / rows.length : null, complete, aggregate };
}

export function suggestedPromotion(className, term, summary) {
    const level = basicLevel(className);
    if (!summary.complete || !/(?:term\s*3|(?:third|3rd)\s+term)/i.test(term)) return '';
    if (![1, 4, 7].includes(level)) return '';
    const juniorHigh = level === 7;
    if (summary.total >= (juniorHigh ? 800 : 700))
        return juniorHigh ? 'JHS 2' : `Basic ${level + 1}`;
    if (summary.total >= (juniorHigh ? 500 : 400)) return 'On probation';
    if (summary.total <= (juniorHigh ? 400 : 300)) return 'Repeated';
    return '';
}

export function competitionRank(score, peerScores) {
    return 1 + peerScores.filter((peer) => peer > score).length;
}

export const ordinal = (rank) =>
    !rank
        ? '—'
        : `${rank}${rank % 100 >= 11 && rank % 100 <= 13 ? 'th' : { 1: 'st', 2: 'nd', 3: 'rd' }[rank % 10] || 'th'}`;

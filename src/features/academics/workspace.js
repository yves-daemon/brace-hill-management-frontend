import { school, announce } from '@/shared/model/school';
import { apiUrl } from '@/shared/api';
import { apiAuthEnabled } from '@/features/auth/model/auth';
import { initializeAcademics } from './setup';
import { loadAcademicSetup, saveAcademicSetup, setupKeys } from './setupApi';

const keys = [
    'students',
    'classrooms',
    'subjects',
    'subjectCatalog',
    'academicTerms',
    'academics',
    'activeAcademicTerm',
    'grading',
    'workbookGrading',
    'terminalReportDetails',
    'workbookSubjectsInitialized'
];
const snapshot = () =>
    JSON.parse(JSON.stringify(Object.fromEntries(keys.map((key) => [key, school.records[key]]))));
const legacy = snapshot();
if (apiAuthEnabled) school.sharedRecordKeys = keys;
let revision = 0;
let baseline = null;
let account = '';
let saving;

function apply(records) {
    const copy = structuredClone(records);
    for (const key of keys) {
        if (Object.hasOwn(copy, key)) school.records[key] = copy[key];
        else delete school.records[key];
    }
}

function empty() {
    return { students: [], classrooms: [], subjects: [], academics: [] };
}

async function request(method, body, resource = '') {
    const response = await fetch(apiUrl(`academics${resource}`), {
        method,
        credentials: 'include',
        signal: AbortSignal.timeout(10000),
        ...(body && { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    });
    const result = await response.json().catch(() => null);
    if (!response.ok || !result) {
        throw new Error(result?.message || 'Could not connect to the shared academic workspace.');
    }
    return result;
}

function applyWorkspace(result, config) {
    revision = result.revision;
    apply({ ...empty(), ...result.records, ...config });
    initializeAcademics();
    school.records.activeAcademicTerm = config.activeAcademicTerm;
    school.activeTerm = config.academicTerms.find((term) => term.name === config.activeAcademicTerm) || null;
    baseline = snapshot();
}

export async function refreshAcademicWorkspace() {
    if (!apiAuthEnabled) return true;
    if (saving) await saving;
    if (account !== school.userEmail) {
        account = school.userEmail;
        baseline = null;
        apply(empty());
    }
    try {
        const [initial, config] = await Promise.all([request('GET'), loadAcademicSetup()]);
        let result = initial;
        if (!result.records && school.role === 'admin') {
            // Start with the existing administrator browser's data, if it has any.
            apply({ ...empty(), ...legacy });
            school.records.subjects ||= [];
            initializeAcademics();
            try {
                result = await request('PUT', { revision: 0, records: snapshot() });
            } catch (error) {
                result = await request('GET');
                if (!result.records) throw error;
            }
        }
        applyWorkspace(result, config);
        return true;
    } catch (error) {
        if (baseline) apply(baseline);
        else {
            apply(empty());
            initializeAcademics();
        }
        announce(error.message || 'Could not load the shared academic workspace.');
        return false;
    }
}

export async function persistAcademicWorkspace() {
    if (!apiAuthEnabled) return true;
    if (!baseline) {
        announce('Reload the shared academic workspace before saving changes.');
        return false;
    }
    const changes = snapshot();
    const previous = baseline;
    const marksOnly =
        JSON.stringify(previous.academics) !== JSON.stringify(changes.academics) &&
        keys.every((key) => key === 'academics' || JSON.stringify(previous[key]) === JSON.stringify(changes[key]));
    const originalMarks = new Map((previous.academics || []).map((row) => [row.id, row]));
    const body =
        school.role === 'admin'
            ? { revision, records: marksOnly ? { academics: changes.academics } : changes }
            : {
                  revision,
                  changes: {
                      marks: (changes.academics || [])
                          .filter(
                              (row) =>
                                  JSON.stringify(originalMarks.get(row.id)) !== JSON.stringify(row)
                          )
                          .map((mark) => ({ mark, before: originalMarks.get(mark.id) || null })),
                      details: Object.fromEntries(
                          Object.entries(changes.terminalReportDetails || {})
                              .filter(
                                  ([key, value]) =>
                                      JSON.stringify(value) !==
                                      JSON.stringify(previous.terminalReportDetails?.[key])
                              )
                              .map(([key, value]) => [
                                  key,
                                  {
                                      value,
                                      before: previous.terminalReportDetails?.[key] || {}
                                  }
                              ])
                      )
                  }
              };

    if (saving) {
        announce('A save is in progress. Try again after it finishes.');
        return false;
    }
    saving = (async () => {
        try {
            const admin = school.role === 'admin';
            if (admin) await saveAcademicSetup(previous, changes);
            const hasSharedChanges =
                !admin ||
                keys.some(
                    (key) =>
                        !setupKeys.includes(key) &&
                        JSON.stringify(previous[key]) !== JSON.stringify(changes[key])
                );
            const [result, config] = await Promise.all([
                hasSharedChanges ? request('PUT', body, marksOnly ? '/assessments' : '') : request('GET'),
                loadAcademicSetup()
            ]);
            applyWorkspace(result, config);
            return true;
        } catch (error) {
            apply(previous);
            try {
                applyWorkspace(...(await Promise.all([request('GET'), loadAcademicSetup()])));
            } catch {
                // Keep the last confirmed record state when the server is unavailable.
            }
            announce(error.message || 'The academic changes could not be saved.');
            return false;
        }
    })();
    try {
        return await saving;
    } finally {
        saving = null;
    }
}

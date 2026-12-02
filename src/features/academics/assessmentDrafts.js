function storageKey(email, form, scope) {
    return `brace-hill-assessment-draft:${JSON.stringify([email, form, scope])}`;
}

export function readAssessmentDraft(email, form, scope) {
    try {
        return JSON.parse(localStorage.getItem(storageKey(email, form, scope)));
    } catch {
        return null;
    }
}

export function writeAssessmentDraft(email, form, scope, draft) {
    try {
        const key = storageKey(email, form, scope);
        if (draft == null) localStorage.removeItem(key);
        else localStorage.setItem(key, JSON.stringify(draft));
        return true;
    } catch {
        return false;
    }
}

export function scoreChanges(entry, record) {
    return Object.fromEntries(
        ['assessment', 'exam']
            .filter((field) => entry[field] !== (record?.[field] ?? ''))
            .map((field) => [field, entry[field]])
    );
}

export function restoreScores(record, draft) {
    return {
        assessment: draft?.assessment ?? record?.assessment ?? '',
        exam: draft?.exam ?? record?.exam ?? ''
    };
}

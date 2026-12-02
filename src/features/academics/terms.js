export const defaultTerm = '2026 / 27 · Term 1';

export function activeTermFromDates(terms, now = new Date()) {
    const today = now.toISOString().slice(0, 10);
    return terms.reduce((active, term) => {
        if (term.start && term.start <= today && today <= term.end &&
            (!active || term.start >= active.start)) return term;
        return active;
    }, null)?.name || '';
}

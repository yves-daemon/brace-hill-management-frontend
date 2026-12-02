export function openingAllocation(row) {
    if (!row.openingAllocation) {
        const recorded = (row.history || []).reduce((sum, item) => sum + Number(item.amount), 0);
        const opening = Math.max(0, Number(row.paid || 0) - recorded);
        const schoolCharge = Math.max(
            0,
            Number(row.tuition || 0) + Number(row.carried || 0) - Number(row.discount || 0)
        );
        row.openingAllocation = {
            Tuition: Math.min(opening, schoolCharge),
            Feeding: Math.max(0, opening - schoolCharge)
        };
    }
    return row.openingAllocation;
}

export function feePaid(row, kind) {
    return (
        Number(openingAllocation(row)[kind] || 0) +
        (row.history || [])
            .filter((payment) => payment.kind === kind)
            .reduce((sum, payment) => sum + Number(payment.amount), 0)
    );
}

export function feeBalance(row, type) {
    const charge =
        Number(row[type.charge] || 0) +
        (type.kind === 'Tuition' ? Number(row.carried || 0) - Number(row.discount || 0) : 0);
    return Math.max(0, charge - feePaid(row, type.kind));
}

export const defaultExpenseCategories = [
    'Learning materials',
    'Maintenance',
    'Kitchen & feeding',
    'Administration'
];

export function initializeFinanceData(records, seed) {
    if (!Array.isArray(records.expenses)) {
        const legacy =
            Array.isArray(records.budgets) &&
            records.budgets.some((row) => row.amount !== undefined)
                ? records.budgets
                : seed;
        // Stored records may be Vue proxies; copy their serializable data rather than cloning proxies.
        records.expenses = JSON.parse(JSON.stringify(legacy));
    }
    if (
        !Array.isArray(records.budgets) ||
        records.budgets.some((row) => row.amount !== undefined)
    ) {
        const budgets = new Map();
        records.expenses.forEach((expense) => {
            const month = expense.date?.slice(0, 7) || '2026-10';
            const key = `${expense.category}|${month}`;
            const allocation = Math.max(0, Number(expense.budget) || 0);
            if (allocation && (!budgets.has(key) || allocation > budgets.get(key).allocation)) {
                budgets.set(key, {
                    id: `BUD-${crypto.randomUUID().slice(0, 8)}`,
                    category: expense.category,
                    month,
                    allocation,
                    notes: 'Imported from the previous combined budget and expense records.'
                });
            }
        });
        records.budgets = [...budgets.values()];
    }
    records.expenseCategories ||= [
        ...new Set(
            [
                ...defaultExpenseCategories,
                ...records.expenses.map((row) => row.category),
                ...records.budgets.map((row) => row.category)
            ].filter(Boolean)
        )
    ];
}

export function categoryName(value, categories) {
    const name = value.trim().replace(/\s+/g, ' ');
    if (!name || name.length > 80) {
        throw new Error('Enter a category name of 1 to 80 characters.');
    }
    if (categories.some((category) => category.toLowerCase() === name.toLowerCase())) {
        throw new Error('This expense category already exists.');
    }
    return name;
}

export function spendingFor(budget, expenses) {
    const matching = expenses.filter(
        (row) => row.category === budget.category && row.date?.startsWith(budget.month)
    );
    const actual = matching
        .filter((row) => row.status === 'Approved')
        .reduce((sum, row) => sum + Number(row.amount || 0), 0);
    const pending = matching
        .filter((row) => row.status === 'Pending approval')
        .reduce((sum, row) => sum + Number(row.amount || 0), 0);
    return { actual, pending, remaining: Number(budget.allocation) - actual };
}

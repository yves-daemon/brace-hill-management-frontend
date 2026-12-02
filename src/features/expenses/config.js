export default {
    key: 'expenses',
    title: 'Expenses',
    icon: 'pi-chart-pie',
    adminOnly: true,
    description: 'Make room for what matters. Track every school expense.',
    singular: 'expense',
    action: 'Record expense',
    fields: [
        { key: 'name', label: 'Expense description', required: true },
        {
            key: 'category',
            label: 'Expense category',
            options: ['Learning materials', 'Maintenance', 'Kitchen & feeding', 'Administration']
        },
        { key: 'amount', label: 'Expense (GHS)', type: 'number', required: true },
        { key: 'date', label: 'Expense date', type: 'date', required: true },
        { key: 'requestedBy', label: 'Requested by', required: true }
    ],
    columns: ['name', 'category', 'amount', 'date', 'requestedBy', 'status'],
    seed: [
        {
            id: 'EXP-001',
            name: 'Term 1 textbooks',
            category: 'Learning materials',
            budget: 18000,
            amount: 6200,
            date: '2026-10-12',
            requestedBy: 'Sarah Owusu',
            status: 'Pending approval'
        },
        {
            id: 'EXP-002',
            name: 'Classroom repairs',
            category: 'Maintenance',
            budget: 10000,
            amount: 2400,
            date: '2026-10-09',
            requestedBy: 'Alex Morgan',
            status: 'Approved'
        },
        {
            id: 'EXP-003',
            name: 'Weekly food supplies',
            category: 'Kitchen & feeding',
            budget: 15000,
            amount: 1850,
            date: '2026-10-14',
            requestedBy: 'Daniel Adjei',
            status: 'Approved'
        }
    ]
};

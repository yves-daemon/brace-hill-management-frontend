export default {
    key: 'salaries',
    title: 'Staff salaries',
    icon: 'pi-briefcase',
    adminOnly: true,
    description: 'Simple salary tracking, with a complete payment history.',
    singular: 'salary record',
    action: 'Add salary record',
    fields: [
        { key: 'name', label: 'Staff member', required: true },
        { key: 'position', label: 'Position', required: true },
        { key: 'salary', label: 'Base salary (GHS)', type: 'number' },
        { key: 'allowances', label: 'Allowances (GHS)', type: 'number' },
        { key: 'deductions', label: 'Agreed deductions (GHS)', type: 'number' },
        { key: 'date', label: 'Payment date', type: 'date', required: true },
        { key: 'status', label: 'Payment status', options: ['Pending', 'Paid'] }
    ],
    columns: ['name', 'position', 'salary', 'allowances', 'deductions', 'net', 'date', 'status'],
    seed: [
        {
            id: 'SAL-001',
            name: 'Sarah Owusu',
            position: 'Class teacher',
            salary: 4200,
            allowances: 300,
            deductions: 100,
            date: '2026-10-28',
            status: 'Pending'
        },
        {
            id: 'SAL-002',
            name: 'Daniel Adjei',
            position: 'Kitchen supervisor',
            salary: 2600,
            allowances: 200,
            deductions: 0,
            date: '2026-09-28',
            status: 'Paid'
        }
    ]
};

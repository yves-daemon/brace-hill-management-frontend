export default {
    key: 'fees',
    title: 'Fees',
    icon: 'pi-wallet',
    adminOnly: true,
    description: 'Keep tuition, feeding and every payment in clear view.',
    singular: 'fee account',
    action: 'Create fee account',
    fields: [
        { key: 'name', label: 'Student name', required: true },
        { key: 'studentId', label: 'Permanent student ID', required: true },
        { key: 'class', label: 'Class', required: true },
        { key: 'term', label: 'Academic term', default: '2026 / 27 · Term 1' },
        { key: 'tuition', label: 'Tuition fee (GHS)', type: 'number' },
        { key: 'feeding', label: 'Feeding fee (GHS)', type: 'number' },
        { key: 'carried', label: 'Carried forward (GHS)', type: 'number' },
        { key: 'discount', label: 'Discount / scholarship (GHS)', type: 'number' },
        { key: 'paid', label: 'Previously paid (GHS)', type: 'number' },
        { key: 'status', label: 'Status', options: ['Outstanding', 'Partial', 'Paid'] }
    ],
    columns: ['name', 'class', 'tuition', 'feeding', 'paid', 'balance', 'status'],
    seed: [
        {
            id: 'FEE-001',
            studentId: 'STU-0001',
            name: 'Amara Mensah',
            class: 'Grade 4',
            term: '2026 / 27 · Term 1',
            tuition: 2400,
            feeding: 600,
            carried: 0,
            discount: 0,
            paid: 3000,
            status: 'Paid',
            history: []
        },
        {
            id: 'FEE-002',
            studentId: 'STU-0002',
            name: 'Noah Asante',
            class: 'Grade 3',
            term: '2026 / 27 · Term 1',
            tuition: 2200,
            feeding: 600,
            carried: 200,
            discount: 0,
            paid: 1500,
            status: 'Partial',
            history: []
        },
        {
            id: 'FEE-003',
            studentId: 'STU-0003',
            name: 'Zara Boateng',
            class: 'Grade 4',
            term: '2026 / 27 · Term 1',
            tuition: 2400,
            feeding: 600,
            carried: 0,
            discount: 600,
            paid: 0,
            status: 'Outstanding',
            history: []
        }
    ]
};

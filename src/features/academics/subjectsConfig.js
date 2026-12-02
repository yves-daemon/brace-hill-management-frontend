export default {
    key: 'subjectCatalog',
    title: 'Subjects',
    icon: 'pi-book',
    adminOnly: true,
    description: 'Create and maintain the subjects studied across your school.',
    singular: 'subject',
    action: 'Create subject',
    fields: [
        { key: 'name', label: 'Subject name', required: true },
        { key: 'code', label: 'Subject code', required: true },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'status', label: 'Status', options: ['Active', 'Inactive'] }
    ],
    columns: ['name', 'code', 'description', 'status'],
    seed: []
};

export default {
    key: 'communications',
    title: 'Communication',
    icon: 'pi-comment',
    description: 'Keep families informed and your school community connected.',
    singular: 'message',
    action: 'Compose message',
    fields: [
        { key: 'name', label: 'Message subject', required: true },
        {
            key: 'audience',
            label: 'Recipients',
            options: ['All parents', 'Grade 4 parents', 'All staff', 'Outstanding fee accounts']
        },
        { key: 'channel', label: 'Channel', options: ['Email', 'SMS'] },
        {
            key: 'category',
            label: 'Message type',
            options: ['Announcement', 'Fee reminder', 'Payment confirmation', 'Report card']
        },
        { key: 'body', label: 'Message', type: 'textarea', required: true }
    ],
    columns: ['name', 'audience', 'channel', 'category', 'status'],
    seed: [
        {
            id: 'MSG-001',
            name: 'Welcome to a new term',
            audience: 'All parents',
            channel: 'Email',
            category: 'Announcement',
            body: 'Welcome back to Brace Hill Academy. We look forward to a wonderful term together.',
            status: 'Demo sent'
        },
        {
            id: 'MSG-002',
            name: 'Term 1 fee reminder',
            audience: 'Outstanding fee accounts',
            channel: 'SMS',
            category: 'Fee reminder',
            body: 'A friendly reminder to settle your outstanding term fees. Please contact the school office for assistance.',
            status: 'Draft'
        }
    ]
};

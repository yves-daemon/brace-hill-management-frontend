export default {
    key: 'inventory',
    title: 'Inventory & assets',
    icon: 'pi-box',
    description: 'A place for every asset, and clarity on who looks after it.',
    singular: 'asset',
    action: 'Register asset',
    fields: [
        { key: 'name', label: 'Asset name', required: true },
        {
            key: 'category',
            label: 'Category',
            options: ['Furniture', 'Textbooks', 'Computers', 'Stationery', 'Kitchen supplies']
        },
        { key: 'quantity', label: 'Quantity', type: 'number', required: true },
        { key: 'custodian', label: 'Staff custodian', required: true },
        { key: 'location', label: 'Classroom / location', required: true },
        { key: 'date', label: 'Purchase date', type: 'date' },
        {
            key: 'status',
            label: 'Condition',
            options: ['Good', 'Low stock', 'Damaged', 'Under repair']
        }
    ],
    columns: ['id', 'name', 'category', 'quantity', 'custodian', 'location', 'status'],
    seed: [
        {
            id: 'AST-001',
            name: 'Student desks',
            category: 'Furniture',
            quantity: 32,
            custodian: 'Sarah Owusu',
            location: 'Grade 4',
            status: 'Good'
        },
        {
            id: 'AST-002',
            name: 'Science textbooks',
            category: 'Textbooks',
            quantity: 8,
            custodian: 'Sarah Owusu',
            location: 'Library',
            status: 'Low stock'
        },
        {
            id: 'AST-003',
            name: 'Dell desktop computers',
            category: 'Computers',
            quantity: 12,
            custodian: 'Kwame Appiah',
            location: 'Computer lab',
            status: 'Good'
        },
        {
            id: 'AST-004',
            name: 'Kitchen refrigerator',
            category: 'Kitchen supplies',
            quantity: 1,
            custodian: 'Daniel Adjei',
            location: 'School kitchen',
            status: 'Under repair'
        }
    ]
};

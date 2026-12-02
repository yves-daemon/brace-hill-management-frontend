import fees from './config';

// Add future fee types here; sidebar links and routes derive from this registry.
export const feeTypes = [
    {
        slug: 'school-fees',
        title: 'School fees',
        kind: 'Tuition',
        charge: 'tuition',
        fields: ['name', 'studentId', 'class', 'term', 'tuition', 'carried', 'discount'],
        description: 'Manage school fees, scholarships, carried balances and tuition payments.'
    },
    {
        slug: 'feeding-fees',
        title: 'Feeding fees',
        kind: 'Feeding',
        charge: 'feeding',
        fields: ['name', 'studentId', 'class', 'term', 'feeding'],
        description: 'Manage feeding charges and payments separately from school fees.'
    }
];

export function feeModule(type) {
    return {
        ...fees,
        title: type.title,
        description: type.description,
        action: `Create ${type.title.toLowerCase()} account`,
        feeType: type,
        fields: fees.fields.filter((field) => type.fields.includes(field.key)),
        columns: ['name', 'class', type.charge, 'paid', 'balance', 'status']
    };
}

const students = {
    key: 'students',
    title: 'Students',
    icon: 'pi-users',
    description: 'A connected directory for every member of your school.',
    singular: 'person',
    action: 'Register person',
    fields: [
        { key: 'name', label: 'Full name', required: true },
        { key: 'type', label: 'Type', options: ['Student', 'Teacher', 'Non-teaching staff'] },
        { key: 'email', label: 'School account email', type: 'email' },
        { key: 'class', label: 'Class / assignment', required: true },
        { key: 'guardian', label: 'Guardian / emergency contact', required: true },
        { key: 'phone', label: 'Contact number' },
        { key: 'year', label: 'Academic year', default: '2026 / 27' },
        { key: 'admitted', label: 'Admission / employment date', type: 'date' },
        {
            key: 'status',
            label: 'Enrollment status',
            options: ['Active', 'Pending', 'Graduated', 'Withdrawn']
        }
    ],
    columns: ['id', 'name', 'type', 'class', 'guardian', 'status'],
    seed: [
        {
            id: 'STU-0001',
            name: 'Amara Mensah',
            type: 'Student',
            class: 'Grade 4',
            guardian: 'Grace Mensah',
            phone: '024 555 0101',
            year: '2026 / 27',
            admitted: '2023-09-04',
            status: 'Active'
        },
        {
            id: 'STU-0002',
            name: 'Noah Asante',
            type: 'Student',
            class: 'Grade 3',
            guardian: 'David Asante',
            year: '2026 / 27',
            status: 'Active'
        },
        {
            id: 'STU-0003',
            name: 'Zara Boateng',
            type: 'Student',
            class: 'Grade 4',
            guardian: 'Abena Boateng',
            year: '2026 / 27',
            status: 'Active'
        },
        {
            id: 'STU-0004',
            name: 'Ethan Osei',
            type: 'Student',
            class: 'Grade 2',
            guardian: 'Michael Osei',
            year: '2026 / 27',
            status: 'Pending'
        },
        {
            id: 'EMP-0001',
            email: 'teacher@evergreen.school',
            name: 'Sarah Owusu',
            type: 'Teacher',
            class: 'Grade 4',
            guardian: 'James Owusu',
            year: '2026 / 27',
            status: 'Active'
        },
        {
            id: 'EMP-0002',
            name: 'Daniel Adjei',
            type: 'Non-teaching staff',
            class: 'School kitchen',
            guardian: 'Mary Adjei',
            year: '2026 / 27',
            status: 'Active'
        }
    ]
};

export const studentDirectory = {
    ...students,
    directory: 'students',
    description: 'Register students and manage their classroom and enrollment details.',
    singular: 'student',
    action: 'Register student',
    fields: students.fields
        .filter(({ key }) => !['type', 'email'].includes(key))
        .map((field) => {
            if (field.key === 'admitted') return { ...field, label: 'Admission date' };
            if (field.key === 'class') return { ...field, label: 'Class' };
            return field;
        }),
    columns: students.columns.filter((key) => key !== 'type')
};

export default students;

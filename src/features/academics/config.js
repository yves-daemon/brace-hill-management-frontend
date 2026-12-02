export default {
    key: 'academics',
    title: 'Assessments & exams',
    icon: 'pi-book',
    description: 'From classroom assessments to reviewed term reports.',
    singular: 'assessment',
    action: 'Add assessment',
    fields: [
        { key: 'name', label: 'Student name', required: true },
        { key: 'class', label: 'Class', default: 'Grade 4' },
        {
            key: 'subject',
            label: 'Subject',
            options: ['Mathematics', 'English', 'Science', 'Social studies', 'Computing']
        },
        { key: 'teacher', label: 'Assigned teacher', default: 'Sarah Owusu' },
        { key: 'term', label: 'Term', default: '2026 / 27 · Term 1' },
        {
            key: 'assessment',
            label: 'Class score (out of 60)',
            type: 'number',
            max: 60,
            required: true
        },
        { key: 'exam', label: 'Exam score (out of 100)', type: 'number', max: 100, required: true },
        { key: 'remarks', label: 'Teacher remarks' }
    ],
    columns: [
        'name',
        'class',
        'term',
        'subject',
        'assessment',
        'exam',
        'grade',
        'position',
        'status'
    ],
    seed: [
        {
            id: 'AC-001',
            name: 'Amara Mensah',
            class: 'Grade 4',
            subject: 'Mathematics',
            teacher: 'Sarah Owusu',
            term: '2026 / 27 · Term 1',
            assessment: 36,
            exam: 52,
            status: 'Draft',
            remarks: 'Excellent progress this term.'
        },
        {
            id: 'AC-002',
            name: 'Zara Boateng',
            class: 'Grade 4',
            subject: 'English',
            teacher: 'Sarah Owusu',
            term: '2026 / 27 · Term 1',
            assessment: 32,
            exam: 47,
            status: 'Submitted',
            remarks: 'A confident and thoughtful learner.'
        }
    ]
};

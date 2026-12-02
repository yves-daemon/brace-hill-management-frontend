import { school, recordsFor } from '@/shared/model/school';
import { apiAuthEnabled } from '@/features/auth/model/auth';
import students from '@/features/students/config';
import academics from './config';
import { juniorHighSubjects, learnerId, primarySubjects, subjectKey } from './model';
import { activeTermFromDates, defaultTerm } from './terms';

export function initializeAcademics() {
    const people = recordsFor(students);
    const demoTeacher = people.find(
        (person) => person.id === 'EMP-0001' && person.type === 'Teacher'
    );
    if (demoTeacher && demoTeacher.email === undefined)
        demoTeacher.email = 'teacher@evergreen.school';
    const marks = recordsFor(academics);
    school.records.academicTerms ||= [
        ...new Set([defaultTerm, ...marks.map((row) => row.term).filter(Boolean)])
    ].map((name) => ({ name, start: '', end: '' }));
    if (!apiAuthEnabled) {
        school.records.activeAcademicTerm = activeTermFromDates(school.records.academicTerms);
    }
    for (const row of marks) {
        if (row.studentId === undefined) row.studentId = learnerId(row, people);
    }
    school.records.classrooms ||= [
        ...new Set(
            people
                .filter((person) => person.type === 'Student' && person.class !== 'Unassigned')
                .map((person) => person.class)
        )
    ].map((name) => ({
        id: `CLS-${crypto.randomUUID().slice(0, 8)}`,
        name,
        year: '2026 / 27',
        capacity: 30,
        teacherId:
            people.find((person) => person.type === 'Teacher' && person.class === name)?.id || ''
    }));
    if (!school.records.subjectCatalog) {
        school.records.subjectCatalog = [
            'Mathematics',
            'English',
            'Science',
            'Social studies',
            'Computing'
        ].map((name, index) => ({
            id: `SUB-${index + 1}`,
            name,
            code: ['MAT', 'ENG', 'SCI', 'SOC', 'ICT'][index],
            description: '',
            status: 'Active'
        }));
        // Migrate earlier assignment subjects once; subsequent edits/deletions are preserved.
        for (const assignment of [...(school.records.subjects || []), ...marks]) {
            if (
                !school.records.subjectCatalog.some(
                    (subject) => subject.name === assignment.subject
                )
            ) {
                school.records.subjectCatalog.push({
                    id: `SUB-${crypto.randomUUID().slice(0, 8)}`,
                    name: assignment.subject,
                    code: '',
                    description: '',
                    status: 'Active'
                });
            }
        }
    }
    if (!school.records.workbookSubjectsInitialized) {
        for (const name of new Set([...primarySubjects, ...juniorHighSubjects])) {
            if (
                !school.records.subjectCatalog.some(
                    (subject) => subjectKey(subject.name) === subjectKey(name)
                )
            ) {
                school.records.subjectCatalog.push({
                    id: `SUB-${crypto.randomUUID().slice(0, 8)}`,
                    name,
                    code: name
                        .split(' ')
                        .map((word) => word[0])
                        .join('')
                        .toUpperCase(),
                    description: '',
                    status: 'Active'
                });
            }
        }
        school.records.workbookSubjectsInitialized = true;
    }
}

export function classroomTeacher(school) {
    if (!school.userEmail) return undefined;
    const teachers = (school.records.students || []).filter(
        (person) =>
            person.type === 'Teacher' &&
            person.email?.trim().toLowerCase() === school.userEmail.toLowerCase()
    );
    return teachers.length === 1 ? teachers[0] : undefined;
}

export function teacherClassNames(school) {
    const teacher = classroomTeacher(school);
    if (!teacher) return new Set();
    return new Set(
        (school.records.classrooms || [])
            .filter((room) => room.teacherId === teacher.id)
            .map((room) => room.name)
    );
}

export function mayAccessClass(school, className) {
    return school.role === 'admin' || teacherClassNames(school).has(className);
}

export function mayEnterMarks(school, className, term) {
    return (
        school.role === 'admin' ||
        (Boolean(term) &&
            term === school.records.activeAcademicTerm &&
            mayAccessClass(school, className))
    );
}

export function markEntryTerms(school) {
    const terms = school.records.academicTerms || [];
    return school.role === 'teacher'
        ? terms.filter(({ name }) => name === school.records.activeAcademicTerm)
        : terms;
}

<script setup>
    import { computed, ref } from 'vue';
    import { school } from '@/shared/model/school';
    import { classroomTeacher, teacherClassNames } from '../classroomScope';
    import { subjectKey, curriculumSubjects } from '../model';

    const props = defineProps({ view: { type: String, required: true } });
    const query = ref('');
    const classes = computed(() => [...teacherClassNames(school)].sort());
    const students = computed(() =>
        (school.records.students || []).filter(
            (student) =>
                student.type === 'Student' &&
                classes.value.includes(student.class) &&
                `${student.name} ${student.id}`
                    .toLowerCase()
                    .includes(query.value.trim().toLowerCase())
        )
    );
    const subjects = computed(() =>
        classes.value.flatMap((className) => {
            const assignments = new Map(
                (school.records.subjects || [])
                    .filter(
                        (row) =>
                            row.class === className &&
                            row.term === school.records.activeAcademicTerm
                    )
                    .map((row) => [subjectKey(row.subject), row])
            );
            const names = new Map(
                curriculumSubjects(
                    school.records,
                    className,
                    school.records.activeAcademicTerm
                ).map((name) => [subjectKey(name), name])
            );
            return [...names]
                .filter(
                    ([key]) =>
                        !assignments.get(key)?.teacher ||
                        assignments.get(key).teacher === classroomTeacher(school)?.name
                )
                .map(([key, name]) => ({ key, name, className }));
        })
    );
</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">MY CLASSROOM</p>
                <h1>{{ props.view === 'students' ? 'My students' : 'My subjects' }}</h1>
                <p class="subtitle">
                    {{ classes.length ? classes.join(' · ') : 'No classrooms assigned' }}
                </p>
            </div>
        </div>
        <p
            v-if="!classes.length"
            class="info-banner"
        >
            A school administrator can assign you to a classroom.
        </p>
        <section
            v-else-if="props.view === 'students'"
            class="panel"
        >
            <div class="panel-header">
                <h2>
                    Class roster
                    <span class="count-chip">{{ students.length }}</span>
                </h2>
                <label class="search-box">
                    <i class="pi pi-search" />
                    <input
                        v-model="query"
                        aria-label="Search my students"
                        placeholder="Search student name or ID…"
                    />
                </label>
            </div>
            <div class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Student</th>
                            <th>Student ID</th>
                            <th>Classroom</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="student in students"
                            :key="student.id"
                        >
                            <td class="record-name">{{ student.name }}</td>
                            <td>{{ student.id }}</td>
                            <td>{{ student.class }}</td>
                            <td>{{ student.status }}</td>
                        </tr>
                        <tr v-if="!students.length">
                            <td
                                colspan="4"
                                class="empty-state"
                            >
                                No students match this view.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
        <section
            v-else
            class="panel"
        >
            <div class="panel-header">
                <h2>
                    Class subjects
                    <span class="count-chip">{{ subjects.length }}</span>
                </h2>
                <span class="muted">{{ school.records.activeAcademicTerm }}</span>
            </div>
            <div class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Classroom</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="subject in subjects"
                            :key="`${subject.className}:${subject.key}`"
                        >
                            <td class="record-name">{{ subject.name }}</td>
                            <td>{{ subject.className }}</td>
                        </tr>
                        <tr v-if="!subjects.length">
                            <td
                                colspan="2"
                                class="empty-state"
                            >
                                No subjects are assigned for this term.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>
    </section>
</template>

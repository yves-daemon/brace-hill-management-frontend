<script setup>
    import { computed, reactive, ref, watch } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { announce, school } from '@/shared/model/school';
    import {
        formatScore,
        gradeFor,
        newAssessmentId,
        reportKey,
        scoreFor,
        subjectKey,
        curriculumSubjects,
        workbookGrade,
        workbookScoring
    } from '../../model';
    import { persistAcademicWorkspace } from '../../workspace';
    import {
        classroomTeacher,
        markEntryTerms,
        mayAccessClass,
        mayEnterMarks
    } from '../../classroomScope';
    import {
        readAssessmentDraft,
        restoreScores,
        scoreChanges,
        writeAssessmentDraft
    } from '../../assessmentDrafts';

    const props = defineProps({ records: { type: Array, required: true }, record: Object, initialClass: String });
    const emit = defineEmits(['close', 'saved']);
    const students = computed(() =>
        (school.records.students || []).filter(
            (row) =>
                row.type === 'Student' &&
                row.status === 'Active' &&
                mayAccessClass(school, row.class)
        )
    );
    const classes = computed(() =>
        [
            ...new Set(
                [
                    ...(school.records.classrooms || []).map(({ name }) => name),
                    ...students.value.map((student) => student.class)
                ].filter((name) => name && name !== 'Unassigned' && mayAccessClass(school, name))
            )
        ].sort()
    );
    const terms = computed(() => markEntryTerms(school));
    const readDraft = (scope) => readAssessmentDraft(school.userEmail, 'student', scope);
    const writeDraft = (scope, value) =>
        writeAssessmentDraft(school.userEmail, 'student', scope, value);
    const resume = props.record ? null : readDraft('selection');
    const resumeSelection =
        terms.value.some(({ name }) => name === resume?.term) &&
        classes.value.includes(resume?.class)
            ? resume
            : null;
    const selection = reactive({
        class:
            props.record?.class ||
            (classes.value.includes(props.initialClass) ? props.initialClass : '') ||
            resumeSelection?.class ||
            (school.role === 'teacher' && classes.value.length === 1 ? classes.value[0] : ''),
        studentId:
            props.record?.studentId ||
            (students.value.some(
                (row) =>
                    row.id === resumeSelection?.studentId &&
                    row.class === resumeSelection.class &&
                    (!props.initialClass || row.class === props.initialClass)
            )
                ? resumeSelection.studentId
                : ''),
        term:
            props.record?.term ||
            (school.role === 'admin' ? resumeSelection?.term : '') ||
            school.records.activeAcademicTerm ||
            ''
    });
    const roster = computed(() => students.value.filter((row) => row.class === selection.class));
    const student = computed(
        () => props.record || roster.value.find((row) => row.id === selection.studentId)
    );
    const editing = ref(Boolean(props.record));
    const entries = ref([]);
    const error = ref('');
    const draftSaved = ref(true);
    let openScope;

    watch(
        () => selection.class,
        () => {
            selection.studentId = '';
        },
        { flush: 'sync' }
    );

    function context() {
        return {
            name: student.value.name,
            studentId: props.record ? props.record.studentId : student.value.id,
            class: selection.class,
            term: selection.term
        };
    }

    function matchingMarks() {
        const key = reportKey(context());
        return props.records.filter((row) => reportKey(row) === key);
    }

    function assignmentFor(subject) {
        return (school.records.subjects || []).find(
            (row) =>
                row.class === selection.class &&
                row.term === selection.term &&
                subjectKey(row.subject) === subjectKey(subject)
        );
    }

    function canEdit(row, assignment) {
        if (school.role === 'admin') return true;
        if (row && row.status !== 'Draft') return false;
        const teacher = row?.teacher || assignment?.teacher;
        return !teacher || teacher === classroomTeacher(school)?.name;
    }

    function openGrades() {
        if (
            !student.value ||
            !selection.term ||
            !mayEnterMarks(school, selection.class, selection.term)
        )
            return;
        openScope = reportKey(context());
        const draft = readDraft(openScope);
        const existing = new Map(matchingMarks().map((row) => [subjectKey(row.subject), row]));
        const names = curriculumSubjects(school.records, selection.class, selection.term);
        const subjects = new Map(names.map((name) => [subjectKey(name), name]));
        const assigned = new Set(subjects.keys());
        for (const [key, row] of existing) if (!subjects.has(key)) subjects.set(key, row.subject);
        if (!subjects.size) {
            error.value = 'No subjects have been assigned to this classroom.';
            return;
        }

        entries.value = [...subjects].map(([key, subject]) => {
            const row = existing.get(key);
            const assignment = assignmentFor(subject);
            const legacy = row && !row.scoring;
            const locked = (!assigned.has(key) && school.role !== 'admin') || !canEdit(row, assignment);
            return {
                key,
                subject,
                row,
                locked,
                maxAssessment: legacy ? 40 : 60,
                maxExam: legacy ? 60 : 100,
                ...restoreScores(row, locked ? null : draft?.[key])
            };
        });
        error.value = '';
        editing.value = true;
    }

    watch(
        () =>
            entries.value
                .filter((entry) => !entry.locked)
                .map((entry) => [entry.key, scoreChanges(entry, entry.row)]),
        (changes) => {
            const scores = changes.filter(([, fields]) => Object.keys(fields).length);
            draftSaved.value = writeDraft(
                openScope,
                scores.length ? Object.fromEntries(scores) : null
            );
        },
        { flush: 'sync' }
    );
    if (!props.record) {
        watch(
            [selection, editing],
            () => {
                draftSaved.value = writeDraft('selection', {
                    ...selection,
                    editing: editing.value
                });
            },
            { flush: 'sync' }
        );
    }
    if (props.record || resumeSelection?.editing) openGrades();

    function scores(entry) {
        if (entry.assessment === '' || entry.exam === '') return null;
        return scoreFor({
            assessment: entry.assessment,
            exam: entry.exam,
            scoring: entry.maxAssessment === 60 ? workbookScoring : undefined
        });
    }

    function grade(entry) {
        if (!scores(entry)) return '—';
        const row = {
            ...entry.row,
            class: selection.class,
            assessment: entry.assessment,
            exam: entry.exam
        };
        if (entry.maxAssessment === 40)
            return gradeFor(row, school.records.grading).split(' · ').at(-1);
        return (
            workbookGrade(
                { ...row, scoring: workbookScoring },
                true,
                school.records.workbookGrading
            ).grade || '—'
        );
    }

    async function save() {
        if (!student.value || !mayEnterMarks(school, selection.class, selection.term)) {
            error.value = 'Marks can only be entered for an assigned classroom in the active term.';
            return;
        }
        const changed = entries.value.filter(
            (entry) =>
                !entry.locked &&
                (entry.row
                    ? entry.assessment !== entry.row.assessment || entry.exam !== entry.row.exam
                    : entry.assessment !== '' || entry.exam !== '')
        );
        const current = new Map(matchingMarks().map((row) => [subjectKey(row.subject), row]));
        if (
            changed.some(
                (entry) =>
                    current.get(entry.key) !== entry.row ||
                    !canEdit(entry.row, assignmentFor(entry.subject)) ||
                    !Number.isFinite(entry.assessment) ||
                    entry.assessment < 0 ||
                    entry.assessment > entry.maxAssessment ||
                    !Number.isFinite(entry.exam) ||
                    entry.exam < 0 ||
                    entry.exam > entry.maxExam
            )
        ) {
            error.value =
                'Enter both scores within the displayed limits for each subject you changed.';
            return;
        }
        const savedDraft = readDraft(openScope);
        let preview = entries.value.find((entry) => entry.row)?.row;
        for (const entry of changed) {
            const marks = {
                assessment: entry.assessment,
                exam: entry.exam,
                status: school.role === 'admin' ? 'Submitted' : 'Draft'
            };
            if (entry.row) {
                Object.assign(entry.row, marks);
                delete entry.row.finalGrade;
                delete entry.row.finalReportGrade;
            } else {
                const row = {
                    ...context(),
                    id: newAssessmentId(),
                    subject: entry.subject,
                    teacher:
                        school.role === 'teacher'
                            ? classroomTeacher(school)?.name
                            : assignmentFor(entry.subject)?.teacher ||
                              (school.records.students || []).find((person) =>
                                  person.type === 'Teacher' &&
                                  (school.records.classrooms || []).some((room) =>
                                      room.name === selection.class && room.teacherId === person.id)
                              )?.name ||
                              school.userName,
                    scoring: workbookScoring,
                    ...marks
                };
                props.records.push(row);
                preview ||= row;
            }
        }
        if (!preview) {
            error.value = 'Enter marks for at least one subject.';
            return;
        }
        if (changed.length && !(await persistAcademicWorkspace())) {
            writeDraft(openScope, savedDraft);
            error.value = school.notice;
            return;
        }
        if (changed.length) announce('Student assessment marks saved.');
        writeDraft(openScope, null);
        if (!props.record) writeDraft('selection', null);
        emit('saved', preview);
    }
</script>

<template>
    <BaseModal
        :title="editing ? 'Student grading sheet' : 'Select student and term'"
        @close="emit('close')"
    >
        <form
            v-if="!editing"
            @submit.prevent="openGrades"
        >
            <div class="form-grid">
                <label>
                    Class
                    <select
                        v-model="selection.class"
                        aria-label="Class"
                        required
                    >
                        <option
                            disabled
                            value=""
                        >
                            Select class
                        </option>
                        <option
                            v-for="name in classes"
                            :key="name"
                        >
                            {{ name }}
                        </option>
                    </select>
                </label>
                <label>
                    Student
                    <select
                        v-model="selection.studentId"
                        aria-label="Student"
                        :disabled="!selection.class"
                        required
                    >
                        <option
                            disabled
                            value=""
                        >
                            Select student
                        </option>
                        <option
                            v-for="item in roster"
                            :key="item.id"
                            :value="item.id"
                        >
                            {{ item.name }}
                        </option>
                    </select>
                </label>
                <label>
                    Term
                    <select
                        v-model="selection.term"
                        aria-label="Term"
                        required
                    >
                        <option
                            v-for="term in terms"
                            :key="term.name"
                            :value="term.name"
                        >
                            {{ term.name }}
                        </option>
                    </select>
                </label>
            </div>
            <div class="modal-actions">
                <button
                    type="submit"
                    class="button primary"
                    :disabled="!student || !selection.term"
                >
                    Enter marks
                </button>
            </div>
            <p
                v-if="error"
                class="form-error"
                role="alert"
            >
                {{ error }}
            </p>
        </form>
        <form
            v-else
            class="class-score-sheet"
            @submit.prevent="save"
        >
            <p>
                <strong>{{ student.name }}</strong>
                · {{ selection.class }} · {{ selection.term }}
            </p>
            <p class="helper">
                Enter class and exam marks for each subject. Leave both fields blank for subjects
                without marks.
            </p>
            <p v-if="school.role === 'admin' && entries.some((entry) => entry.row?.status === 'Finalized')" class="helper">
                Changes to finalized marks must be finalized again before the report is ready.
            </p>
            <p class="helper">
                {{
                    draftSaved
                        ? 'Progress is saved in this browser as you type.'
                        : 'This browser could not save your in-progress marks.'
                }}
            </p>
            <div class="table-scroll">
                <table>
                    <thead>
                        <tr>
                            <th>Subject</th>
                            <th>Class score</th>
                            <th>Exams score</th>
                            <th>Total / 100</th>
                            <th>Report grade</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="entry in entries"
                            :key="entry.key"
                        >
                            <th scope="row">{{ entry.subject }}</th>
                            <template v-if="!entry.locked">
                                <td>
                                    <input
                                        v-model.number="entry.assessment"
                                        type="number"
                                        min="0"
                                        :max="entry.maxAssessment"
                                        step="any"
                                        :placeholder="`/ ${entry.maxAssessment}`"
                                        :aria-label="`Class score for ${entry.subject} (out of ${entry.maxAssessment})`"
                                    />
                                </td>
                                <td>
                                    <input
                                        v-model.number="entry.exam"
                                        type="number"
                                        min="0"
                                        :max="entry.maxExam"
                                        step="any"
                                        :placeholder="`/ ${entry.maxExam}`"
                                        :aria-label="`Exam score for ${entry.subject} (out of ${entry.maxExam})`"
                                    />
                                </td>
                            </template>
                            <template v-else-if="entry.row">
                                <td>{{ entry.assessment }} / {{ entry.maxAssessment }}</td>
                                <td>{{ entry.exam }} / {{ entry.maxExam }}</td>
                            </template>
                            <td
                                v-else
                                colspan="2"
                            >
                                {{ entry.row?.status !== 'Draft' && entry.row ? entry.row.status : 'Unavailable for editing' }}
                            </td>
                            <td>{{ scores(entry) ? formatScore(scores(entry).total) : '—' }}</td>
                            <td>{{ grade(entry) }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <p
                v-if="error"
                class="form-error"
                role="alert"
            >
                {{ error }}
            </p>
            <div class="modal-actions">
                <button
                    v-if="!record"
                    type="button"
                    class="button secondary"
                    @click="editing = false"
                >
                    Back
                </button>
                <button
                    type="submit"
                    class="button primary"
                >
                    {{ school.role === 'admin' ? 'Save on behalf of teacher' : 'Save marks and preview report' }}
                </button>
            </div>
        </form>
    </BaseModal>
</template>

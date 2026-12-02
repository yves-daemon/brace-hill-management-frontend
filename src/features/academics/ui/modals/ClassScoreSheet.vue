<script setup>
    import { computed, reactive, ref, watch } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { announce, school } from '@/shared/model/school';
    import {
        curriculumSubjects,
        competitionRank,
        formatScore,
        newAssessmentId,
        ordinal,
        scoreFor,
        subjectKey,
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

    const props = defineProps({ records: { type: Array, required: true } });
    const emit = defineEmits(['close', 'saved']);
    const students = computed(() =>
        (school.records.students || []).filter(
            (student) =>
                student.type === 'Student' &&
                student.status === 'Active' &&
                mayAccessClass(school, student.class)
        )
    );
    const classrooms = computed(() =>
        [...new Set(students.value.map((student) => student.class))].sort()
    );
    const terms = computed(() => markEntryTerms(school));
    const readDraft = (scope) => readAssessmentDraft(school.userEmail, 'class', scope);
    const writeDraft = (scope, value) =>
        writeAssessmentDraft(school.userEmail, 'class', scope, value);
    const resume = readDraft('selection');
    const initialClass = classrooms.value.includes(resume?.class)
        ? resume.class
        : classrooms.value[0] || '';
    const initialTerm = terms.value.some(({ name }) => name === resume?.term)
        ? resume.term
        : school.records.activeAcademicTerm || '';
    const initialSubjects = curriculumSubjects(school.records, initialClass, initialTerm);
    const selection = reactive({
        class: initialClass,
        subject: initialSubjects.includes(resume?.subject)
            ? resume.subject
            : initialSubjects[0] || '',
        term: initialTerm
    });
    const subjects = computed(() =>
        curriculumSubjects(school.records, selection.class, selection.term)
    );
    watch(subjects, (names) => {
        if (!names.includes(selection.subject)) selection.subject = names[0] || '';
    });
    const sheet = ref([]);
    const error = ref('');
    const draftSaved = ref(true);
    let openScope;
    const assignment = computed(() =>
        (school.records.subjects || []).find(
            (row) =>
                row.class === selection.class &&
                row.term === selection.term.trim() &&
                subjectKey(row.subject) === subjectKey(selection.subject)
        )
    );
    function existingFor(student) {
        const sameName = students.value.filter(
            (peer) =>
                peer.class === selection.class &&
                peer.name.trim().toLowerCase() === student.name.trim().toLowerCase()
        );
        return props.records.find(
            (row) =>
                row.class === selection.class &&
                row.term === selection.term.trim() &&
                subjectKey(row.subject) === subjectKey(selection.subject) &&
                (row.studentId === student.id ||
                    (!row.studentId &&
                        sameName.length === 1 &&
                        row.name.trim().toLowerCase() === student.name.trim().toLowerCase()))
        );
    }
    function canEdit(record) {
        if (!mayEnterMarks(school, selection.class, selection.term)) return false;
        if (
            !record &&
            school.role === 'teacher' &&
            assignment.value?.teacher &&
            assignment.value.teacher !== classroomTeacher(school)?.name
        )
            return false;
        return (
            !record ||
            (record.scoring === workbookScoring &&
                record.status === 'Draft' &&
                (school.role === 'admin' || record.teacher === classroomTeacher(school)?.name))
        );
    }
    watch(
        () => [selection.class, selection.subject, selection.term],
        () => {
            error.value = '';
            openScope = [selection.class, selection.subject, selection.term];
            const draft = readDraft(openScope);
            sheet.value = students.value
                .filter((student) => student.class === selection.class)
                .map((student) => {
                    const record = existingFor(student);
                    const editable = canEdit(record);
                    const forbidden =
                        school.role === 'teacher' &&
                        Boolean(record?.teacher || assignment.value?.teacher) &&
                        (record?.teacher || assignment.value?.teacher) !==
                            classroomTeacher(school)?.name;
                    return {
                        student,
                        record,
                        editable,
                        forbidden,
                        ...restoreScores(
                            forbidden ? null : record,
                            editable ? draft?.[student.id] : null
                        )
                    };
                });
        },
        { immediate: true }
    );
    watch(
        selection,
        () => {
            draftSaved.value = writeDraft('selection', { ...selection });
        },
        { flush: 'sync' }
    );
    watch(
        () =>
            sheet.value
                .filter((entry) => entry.editable)
                .map((entry) => [entry.student.id, scoreChanges(entry, entry.record)]),
        (changes) => {
            const scores = changes.filter(([, fields]) => Object.keys(fields).length);
            draftSaved.value = writeDraft(
                openScope,
                scores.length ? Object.fromEntries(scores) : null
            );
        },
        { flush: 'sync' }
    );

    const filled = (row) => row.assessment !== '' && row.exam !== '';
    const calculated = computed(() => {
        const results = new Map();
        const rows = sheet.value
            .filter((entry) => !entry.forbidden && filled(entry))
            .map((entry) => {
                const row = {
                    ...entry,
                    class: selection.class,
                    scoring: entry.record ? entry.record.scoring : workbookScoring
                };
                return { entry, row, total: scoreFor(row).total };
            });
        const currentScores = rows
            .filter(({ row }) => row.scoring === workbookScoring)
            .map(({ total }) => total);
        for (const { entry, row, total } of rows) {
            results.set(
                entry.student.id,
                row.scoring === workbookScoring
                    ? {
                          total: formatScore(total),
                          grade:
                              workbookGrade(row, false, school.records.workbookGrading).grade ||
                              '—',
                          position: ordinal(competitionRank(total, currentScores))
                      }
                    : { total: formatScore(total), grade: '—', position: '—' }
            );
        }
        return results;
    });
    async function save(status) {
        if (!mayEnterMarks(school, selection.class, selection.term)) {
            error.value = 'Marks can only be entered for an assigned classroom in the active term.';
            return;
        }
        error.value = '';
        if (!selection.term.trim() || !selection.subject || !selection.class) {
            error.value = 'Choose a class, subject and term.';
            return;
        }
        const entries = sheet.value.filter(
            (entry) => canEdit(entry.record) && (entry.assessment !== '' || entry.exam !== '')
        );
        if (!entries.length) {
            error.value = 'Enter at least one pair of scores.';
            return;
        }
        if (
            entries.some(
                (entry) =>
                    !filled(entry) ||
                    !Number.isFinite(entry.assessment) ||
                    entry.assessment < 0 ||
                    entry.assessment > 60 ||
                    !Number.isFinite(entry.exam) ||
                    entry.exam < 0 ||
                    entry.exam > 100 ||
                    existingFor(entry.student) !== entry.record ||
                    !canEdit(entry.record)
            )
        ) {
            error.value =
                'Enter both scores within their allowed ranges. Reopen the sheet if any record changed.';
            return;
        }

        const savedDraft = readDraft(openScope);
        for (const entry of entries) {
            const record = entry.record;
            const scores = { assessment: entry.assessment, exam: entry.exam, status };
            if (record) {
                Object.assign(record, scores);
            } else {
                props.records.push({
                    id: newAssessmentId(),
                    name: entry.student.name,
                    studentId: entry.student.id,
                    class: selection.class,
                    term: selection.term.trim(),
                    subject: selection.subject,
                    teacher:
                        school.role === 'teacher'
                            ? classroomTeacher(school)?.name
                            : assignment.value?.teacher ||
                              (school.records.students || []).find(
                                  (person) =>
                                      person.type === 'Teacher' && person.class === selection.class
                              )?.name ||
                              school.userName,
                    scoring: workbookScoring,
                    ...scores
                });
            }
        }
        if (!(await persistAcademicWorkspace())) {
            writeDraft(openScope, savedDraft);
            error.value = school.notice;
            return;
        }
        announce(
            `${entries.length} assessment records ${status === 'Submitted' ? 'submitted' : 'saved as drafts'}.`
        );
        writeDraft(openScope, null);
        writeDraft('selection', null);
        emit('saved', existingFor(entries[0].student));
    }
</script>

<template>
    <BaseModal
        title="Class score sheet"
        @close="emit('close')"
    >
        <form
            class="class-score-sheet"
            @submit.prevent="save('Draft')"
        >
            <div class="form-grid">
                <label>
                    Class
                    <select
                        v-model="selection.class"
                        required
                    >
                        <option
                            v-for="name in classrooms"
                            :key="name"
                        >
                            {{ name }}
                        </option>
                    </select>
                </label>
                <label>
                    Subject
                    <select
                        v-model="selection.subject"
                        required
                    >
                        <option
                            v-for="name in subjects"
                            :key="name"
                        >
                            {{ name }}
                        </option>
                    </select>
                </label>
                <label>
                    Academic year and term
                    <select
                        v-model="selection.term"
                        aria-label="Term"
                        required
                    >
                        <option
                            v-for="term in terms"
                            :key="term.name"
                        >
                            {{ term.name }}
                        </option>
                    </select>
                </label>
            </div>
            <p class="helper">
                Enter raw scores. Each column contributes 50% of the total. Leave both scores blank
                to skip a student.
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
                            <th>Learner</th>
                            <th>Class score / 60</th>
                            <th>Exam score / 100</th>
                            <th>Total / 100</th>
                            <th>Grade</th>
                            <th>Position</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="entry in sheet"
                            :key="entry.student.id"
                        >
                            <td>{{ entry.student.name }}</td>
                            <template v-if="canEdit(entry.record)">
                                <td>
                                    <input
                                        v-model.number="entry.assessment"
                                        :aria-label="`Class score for ${entry.student.name}`"
                                        type="number"
                                        min="0"
                                        max="60"
                                        step="0.01"
                                    />
                                </td>
                                <td>
                                    <input
                                        v-model.number="entry.exam"
                                        :aria-label="`Exam score for ${entry.student.name}`"
                                        type="number"
                                        min="0"
                                        max="100"
                                        step="0.01"
                                    />
                                </td>
                            </template>
                            <td
                                v-else
                                colspan="2"
                            >
                                {{
                                    entry.forbidden
                                        ? 'Assigned to another teacher'
                                        : entry.record?.scoring
                                          ? entry.record?.status
                                          : 'Previous scoring format'
                                }}
                            </td>
                            <td>{{ calculated.get(entry.student.id)?.total ?? '—' }}</td>
                            <td>{{ calculated.get(entry.student.id)?.grade ?? '—' }}</td>
                            <td>{{ calculated.get(entry.student.id)?.position ?? '—' }}</td>
                        </tr>
                        <tr v-if="!sheet.length">
                            <td colspan="6">No active students in this classroom.</td>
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
                    type="button"
                    class="button secondary"
                    @click="emit('close')"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    class="button secondary"
                >
                    Save drafts
                </button>
                <button
                    type="button"
                    class="button primary"
                    @click="save('Submitted')"
                >
                    Submit
                </button>
            </div>
        </form>
    </BaseModal>
</template>

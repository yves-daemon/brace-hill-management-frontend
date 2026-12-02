<script setup>
    import { computed, reactive, ref } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { mayAccessClass } from '../../classroomScope';
    import { persistAcademicWorkspace } from '../../workspace';
    import { announce, school } from '@/shared/model/school';
    import {
        competitionRank,
        curriculumSubjects,
        formatScore,
        gradeFor,
        groupAssessments,
        isSubmittedAssessment,
        ordinal,
        reportKey,
        reportSummary,
        scoreFor,
        subjectKey,
        subjectsForClass,
        suggestedPromotion,
        workbookGrade,
        workbookScoring
    } from '../../model';

    const props = defineProps({ record: { type: Object, required: true }, submittedOnly: Boolean });
    const emit = defineEmits(['close']);
    const key = reportKey(props.record);
    const details = reactive({ ...school.records.terminalReportDetails?.[key] });
    const editingDetails = ref(false);
    const reportContent = ref(null);
    const downloading = ref(false);
    const downloadError = ref('');
    const visibleMarks = computed(() =>
        (school.records.academics || []).filter(
            (row) =>
                mayAccessClass(school, row.class) &&
                (!props.submittedOnly || isSubmittedAssessment(row))
        )
    );
    const groups = computed(() => groupAssessments(visibleMarks.value));
    const rows = computed(() => groups.value.get(key) || []);
    const isWorkbookReport = computed(() =>
        rows.value.some((row) => row.scoring === workbookScoring)
    );
    const hasUnapprovedMarks = computed(() => rows.value.some((row) => row.status !== 'Finalized'));
    function summarize(marks) {
        const record = marks[0] || props.record;
        return reportSummary(
            marks,
            school.records.workbookGrading,
            curriculumSubjects(school.records, record.class, record.term)
        );
    }
    const summary = computed(() => summarize(rows.value));
    const complete = computed(
        () => !hasUnapprovedMarks.value && (!isWorkbookReport.value || summary.value.complete)
    );
    const cohort = computed(() =>
        [...groups.value.values()].filter(
            ([row]) => row.class === props.record.class && row.term === props.record.term
        )
    );
    const comparable = computed(() => {
        const subjects = rows.value
            .map((row) => subjectKey(row.subject))
            .sort()
            .join('|');
        return cohort.value
            .filter(
                (studentRows) =>
                    studentRows.every((row) => row.status === 'Finalized') &&
                    studentRows
                        .map((row) => subjectKey(row.subject))
                        .sort()
                        .join('|') === subjects
            )
            .map(summarize);
    });
    const position = computed(() =>
        complete.value && comparable.value.length > 1
            ? ordinal(
                  competitionRank(
                      summary.value.total,
                      comparable.value.map((student) => student.total)
                  )
              )
            : '—'
    );
    const classAverage = computed(() =>
        complete.value && comparable.value.length > 1
            ? comparable.value.reduce((sum, student) => sum + student.average, 0) /
              comparable.value.length
            : null
    );
    const previousSummary = computed(() => {
        const match = props.record.term.match(/^(.*\bterm\s*)([23])(\s*)$/i);
        if (!match) return null;
        const previousKey = reportKey({
            ...props.record,
            term: match[1] + (Number(match[2]) - 1) + match[3]
        });
        const previous = groups.value.get(previousKey);
        if (!previous?.length || previous.some((row) => row.status !== 'Finalized')) return null;
        return summarize(previous);
    });
    const promotion = computed(
        () =>
            details.promotion ||
            (complete.value && isWorkbookReport.value &&
                rows.value.length === subjectsForClass(props.record.class).length &&
                subjectsForClass(props.record.class).every((name) =>
                    rows.value.some((row) => subjectKey(row.subject) === subjectKey(name)))
                ? suggestedPromotion(props.record.class, props.record.term, summary.value)
                : '')
    );
    const marks = computed(() =>
        rows.value.map((row) => {
            const score = scoreFor(row);
            const peers = cohort.value
                .flat()
                .filter(
                    (peer) =>
                        (row.status !== 'Finalized' || peer.status === 'Finalized') &&
                        peer.scoring === row.scoring &&
                        subjectKey(peer.subject) === subjectKey(row.subject)
                );
            const grade =
                row.scoring === workbookScoring
                    ? workbookGrade(row, true, school.records.workbookGrading)
                    : { grade: gradeFor(row, school.records.grading).split(' · ').at(-1) };
            return {
                ...row,
                ...score,
                ...grade,
                position: ordinal(
                    competitionRank(
                        score.total,
                        peers.map((peer) => scoreFor(peer).total)
                    )
                )
            };
        })
    );
    const reportSubjects = computed(() => {
        const expected = curriculumSubjects(school.records, props.record.class, props.record.term);
        const subjectMarks = new Map(marks.value.map((row) => [subjectKey(row.subject), row]));
        const subjects = expected.map((subject) => {
            const key = subjectKey(subject);
            const row = subjectMarks.get(key);
            subjectMarks.delete(key);
            return { key, subject, row };
        });
        for (const [key, row] of subjectMarks) subjects.push({ key, subject: row.subject, row });
        return subjects;
    });
    const termLabel = computed(() => {
        const [year, term] = props.record.term.split('·').map((part) => part.trim());
        return term ? { year, term: term.replace(/^Term\s+/i, '') } : { year: '', term: year };
    });
    const scoreHeadings = computed(() => {
        if (marks.value.every((row) => row.scoring === workbookScoring)) return ['50%', '50%'];
        if (marks.value.every((row) => row.scoring !== workbookScoring)) return ['40%', '60%'];
        return ['', ''];
    });
    const detailFields = [
        { key: 'roll', label: 'Number on roll', type: 'number' },
        { key: 'vacation', label: 'Vacation date', type: 'date' },
        { key: 'opening', label: 'Opening date', type: 'date' },
        { key: 'attendance', label: 'Days present', type: 'number' },
        { key: 'schoolDays', label: 'Days school was open', type: 'number' },
        { key: 'promotion', label: 'Promotion outcome' },
        { key: 'conduct', label: 'Conduct' },
        { key: 'attitude', label: 'Attitude' },
        { key: 'interest', label: 'Interest' },
        { key: 'teacherRemarks', label: 'Class teacher’s remarks' },
        { key: 'headRemarks', label: 'Headmaster’s remarks', adminOnly: true }
    ];
    const editableFields = computed(() =>
        detailFields.filter((field) => !field.adminOnly || school.role === 'admin')
    );
    const detailError = ref('');
    async function saveDetails() {
        if (
            details.attendance !== '' &&
            details.attendance != null &&
            details.schoolDays !== '' &&
            details.schoolDays != null &&
            details.attendance > details.schoolDays
        ) {
            detailError.value = 'Days present cannot exceed the days school was open.';
            return;
        }
        school.records.terminalReportDetails ||= {};
        school.records.terminalReportDetails[key] = { ...details };
        if (!(await persistAcademicWorkspace())) {
            detailError.value = school.notice;
            return;
        }
        detailError.value = '';
        editingDetails.value = false;
        announce('Report details saved.');
    }
    const showScore = (score) => (score == null ? '—' : formatScore(score));
    const showDate = (value) =>
        value
            ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' }).format(
                  new Date(value + 'T00:00:00')
              )
            : '—';
    function printReport() {
        window.print();
    }
    async function downloadReport() {
        downloading.value = true;
        downloadError.value = '';
        try {
            const { default: html2pdf } = await import('html2pdf.js');
            const content = reportContent.value.cloneNode(true);
            const filename = `${props.record.name} - ${props.record.term} - Report card`.replace(
                /[<>:"/\\|?*]/g,
                '-'
            );
            await html2pdf()
                .set({
                    filename: `${filename}.pdf`,
                    margin: 10,
                    html2canvas: { scale: 2 },
                    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
                    pagebreak: {
                        avoid: ['tr', '.terminal-report-heading', '.terminal-report-signatures']
                    }
                })
                .from(content)
                .save();
        } catch {
            downloadError.value = 'The PDF could not be generated. Try again or use Print.';
        } finally {
            downloading.value = false;
        }
    }
</script>

<template>
    <BaseModal
        title="Terminal report card"
        @close="emit('close')"
    >
        <div class="terminal-report-preview">
            <article
                ref="reportContent"
                class="report-card"
            >
                <header class="terminal-report-heading">
                    <img
                        src="/images/brace-hill-crest.png"
                        width="104"
                        height="104"
                        alt="Brace Hill Academy crest"
                    />
                    <div>
                        <h2>Brace Hill Academy</h2>
                        <p>
                            P.O. Box DS 3, Dansoman Estate.
                            <span>Tel. 0504019394 / 0242907281</span>
                        </p>
                        <p>
                            bracehillacad@gmail.com
                            <span>Bolla Road – Adjacent to ARS Church</span>
                        </p>
                        <h3>Terminal Report</h3>
                    </div>
                </header>

                <div class="terminal-report-fields">
                    <dl class="report-field-row report-identity">
                        <div>
                            <dt>Name</dt>
                            <dd>{{ record.name }}</dd>
                        </div>
                        <div>
                            <dt>Position / Grade</dt>
                            <dd>{{ summary.aggregate ?? position }}</dd>
                        </div>
                    </dl>
                    <dl class="report-field-row report-period">
                        <div>
                            <dt>Class</dt>
                            <dd>{{ record.class }}</dd>
                        </div>
                        <div>
                            <dt>Year</dt>
                            <dd>{{ termLabel.year }}</dd>
                        </div>
                        <div>
                            <dt>Term</dt>
                            <dd>{{ termLabel.term }}</dd>
                        </div>
                        <div>
                            <dt>No. on roll</dt>
                            <dd>{{ details.roll }}</dd>
                        </div>
                    </dl>
                    <dl class="report-field-row report-dates">
                        <div>
                            <dt>Vacation date</dt>
                            <dd>{{ showDate(details.vacation) }}</dd>
                        </div>
                        <div>
                            <dt>Opening date</dt>
                            <dd>{{ showDate(details.opening) }}</dd>
                        </div>
                    </dl>
                </div>

                <table
                    class="terminal-report-table report-marks"
                    aria-label="Subject results"
                >
                    <colgroup>
                        <col class="report-subject-column" />
                        <col
                            v-for="column in 5"
                            :key="column"
                            class="report-score-column"
                        />
                        <col />
                    </colgroup>
                    <thead>
                        <tr>
                            <th scope="col">Subject</th>
                            <th scope="col">
                                Class score
                                <span v-if="scoreHeadings[0]">({{ scoreHeadings[0] }})</span>
                            </th>
                            <th scope="col">
                                Exams score
                                <span v-if="scoreHeadings[1]">({{ scoreHeadings[1] }})</span>
                            </th>
                            <th scope="col">
                                Total score
                                <span>(100%)</span>
                            </th>
                            <th scope="col">Level</th>
                            <th scope="col">Grade</th>
                            <th scope="col">Interpretation</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="{ key, subject, row } in reportSubjects"
                            :key="key"
                        >
                            <th scope="row">{{ subject }}</th>
                            <td>{{ row ? showScore(row.classScore) : '' }}</td>
                            <td>{{ row ? showScore(row.examScore) : '' }}</td>
                            <td>{{ row ? showScore(row.total) : '' }}</td>
                            <td>{{ row?.position }}</td>
                            <td>{{ row?.grade }}</td>
                            <td>{{ row?.interpretation }}</td>
                        </tr>
                    </tbody>
                    <tfoot>
                        <tr>
                            <th scope="row">Total</th>
                            <td></td>
                            <td></td>
                            <td>{{ showScore(summary.total) }}</td>
                            <td></td>
                            <td></td>
                            <td></td>
                        </tr>
                    </tfoot>
                </table>

                <div class="terminal-report-fields">
                    <dl class="report-field-row report-attendance">
                        <div>
                            <dt>Attendance</dt>
                            <dd>{{ details.attendance }}</dd>
                        </div>
                        <div>
                            <dt>Out of</dt>
                            <dd>{{ details.schoolDays }}</dd>
                        </div>
                        <div>
                            <dt>Promoted to</dt>
                            <dd>{{ promotion }}</dd>
                        </div>
                    </dl>
                    <dl class="report-field-row">
                        <div>
                            <dt>Conduct</dt>
                            <dd>{{ details.conduct }}</dd>
                        </div>
                    </dl>
                    <dl class="report-field-row">
                        <div>
                            <dt>Attitude</dt>
                            <dd>{{ details.attitude }}</dd>
                        </div>
                    </dl>
                    <dl class="report-field-row">
                        <div>
                            <dt>Interest</dt>
                            <dd>{{ details.interest }}</dd>
                        </div>
                    </dl>
                    <dl class="report-field-row">
                        <div>
                            <dt>Class teacher’s remarks</dt>
                            <dd>
                                <p v-if="details.teacherRemarks">{{ details.teacherRemarks }}</p>
                                <p
                                    v-for="row in rows.filter((item) => item.remarks)"
                                    :key="row.id"
                                >
                                    {{ row.subject }}: {{ row.remarks }}
                                </p>
                            </dd>
                        </div>
                    </dl>
                </div>

                <table
                    class="terminal-report-table report-performance"
                    aria-label="Term performance"
                >
                    <thead>
                        <tr>
                            <th
                                colspan="2"
                                scope="colgroup"
                            >
                                This term’s performance
                            </th>
                            <th
                                colspan="2"
                                scope="colgroup"
                            >
                                Last term’s performance
                            </th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <th scope="row">Total raw score</th>
                            <td>{{ showScore(summary.total) }}</td>
                            <td>Total raw score</td>
                            <td>{{ showScore(previousSummary?.total) }}</td>
                        </tr>
                        <tr>
                            <th scope="row">Student’s average (%)</th>
                            <td>{{ showScore(summary.average) }}</td>
                            <td>Student’s average (%)</td>
                            <td>{{ showScore(previousSummary?.average) }}</td>
                        </tr>
                        <tr>
                            <th scope="row">Class average (%)</th>
                            <td>{{ showScore(classAverage) }}</td>
                            <td>Class average (%)</td>
                            <td>—</td>
                        </tr>
                        <tr>
                            <th scope="row">Student’s level or grade</th>
                            <td>{{ summary.aggregate ?? position }}</td>
                            <td>Student’s level or grade</td>
                            <td>{{ previousSummary?.aggregate ?? '—' }}</td>
                        </tr>
                    </tbody>
                </table>

                <div class="terminal-report-fields">
                    <dl class="report-field-row">
                        <div>
                            <dt>Headmaster’s remarks</dt>
                            <dd>{{ details.headRemarks }}</dd>
                        </div>
                    </dl>
                    <dl class="report-field-row terminal-report-signatures">
                        <div>
                            <dt>Class teacher’s signature</dt>
                            <dd></dd>
                        </div>
                        <div>
                            <dt>Headmaster’s signature</dt>
                            <dd></dd>
                        </div>
                    </dl>
                </div>
            </article>
        </div>

        <form
            v-if="editingDetails"
            class="terminal-report-edit"
            @submit.prevent="saveDetails"
        >
            <h3>Edit report details</h3>
            <div class="form-grid">
                <label
                    v-for="field in editableFields"
                    :key="field.key"
                >
                    {{ field.label }}
                    <input
                        v-model="details[field.key]"
                        :type="field.type || 'text'"
                        :min="field.type === 'number' ? 0 : undefined"
                    />
                </label>
            </div>
            <p
                v-if="detailError"
                class="form-error"
                role="alert"
            >
                {{ detailError }}
            </p>
            <button
                class="button primary"
                type="submit"
            >
                Save report details
            </button>
        </form>
        <p
            v-if="downloadError"
            class="form-error"
            role="alert"
        >
            {{ downloadError }}
        </p>
        <div class="modal-actions">
            <button
                class="button secondary"
                @click="emit('close')"
            >
                Close
            </button>
            <button
                v-if="!editingDetails"
                class="button secondary"
                @click="editingDetails = true"
            >
                Edit report details
            </button>
            <button
                v-if="!editingDetails"
                class="button secondary"
                @click="printReport"
            >
                Print
            </button>
            <button
                v-if="!editingDetails"
                class="button primary"
                :disabled="downloading"
                @click="downloadReport"
            >
                {{ downloading ? 'Preparing PDF…' : 'Download PDF' }}
            </button>
        </div>
    </BaseModal>
</template>

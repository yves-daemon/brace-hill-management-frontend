<script setup>
    import ActionButton from '@/shared/ui/ActionButton.vue';
    import { computed, ref } from 'vue';
    import { school, recordsFor } from '@/shared/model/school';
    import academics from '../config';
    import { initializeAcademics } from '../setup';
    import { curriculumSubjects, groupAssessments, isSubmittedAssessment, reportSummary, workbookScoring } from '../model';
    import { mayAccessClass } from '../classroomScope';
    import ReportCardModal from './modals/ReportCardModal.vue';
    import ClassDirectory from './ClassDirectory.vue';
    import { refreshAcademicWorkspace } from '../workspace';
    initializeAcademics();
    const search = ref('');
    const term = ref('All terms');
    const report = ref(null);
    const selectedClass = ref('');
    const showClassDirectory = computed(() => school.role === 'admin' && !selectedClass.value);
    async function openClass(name) {
        await refreshAcademicWorkspace();
        selectedClass.value = name;
    }
    const marks = computed(() =>
        recordsFor(academics).filter((row) =>
            mayAccessClass(school, row.class) &&
            (school.role !== 'admin' || isSubmittedAssessment(row))
        )
    );
    const terms = computed(() => [...new Set(marks.value.map((row) => row.term))]);
    const cards = computed(() => {
        const grouped = groupAssessments(marks.value);
        return [...grouped.entries()]
            .map(([key, rows]) => {
                const [row] = rows;
                const finalized = rows.filter((item) => item.status === 'Finalized');
                const usesWorkbook = rows.some((item) => item.scoring === workbookScoring);
                return {
                    key,
                    name: row.name,
                    studentId: row.studentId,
                    class: row.class,
                    term: row.term,
                    rows,
                    record: finalized[0] || row,
                    ready:
                        finalized.length === rows.length &&
                        (!usesWorkbook ||
                            reportSummary(
                                finalized,
                                school.records.workbookGrading,
                                curriculumSubjects(school.records, row.class, row.term)
                            ).complete)
                };
            })
            .filter(
                (card) =>
                    `${card.name} ${card.class}`
                        .toLowerCase()
                        .includes(search.value.toLowerCase()) &&
                    (term.value === 'All terms' || card.term === term.value) &&
                    (!selectedClass.value || card.class === selectedClass.value)
            );
    });
    function finalizedCount(card) {
        return card.rows.filter((row) => row.status === 'Finalized').length;
    }
</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">ACADEMICS</p>
                <h1>Student report cards</h1>
                <p class="subtitle">
                    Review each student's term results and print approved subject reports.
                </p>
            </div>
            <div class="heading-actions">
                <button
                    v-if="school.role === 'admin'"
                    type="button"
                    class="button secondary"
                    @click="refreshAcademicWorkspace"
                >
                    Refresh
                </button>
                <RouterLink
                    to="/academics/assessments"
                    class="button secondary"
                >
                    Manage assessments
                </RouterLink>
            </div>
        </div>
        <div class="info-banner">
            Preview and download reports as soon as marks are entered. Reports remain provisional
            until all required subjects are finalized.
        </div>
        <section class="panel">
            <div class="panel-header">
                <h2>
                    {{ showClassDirectory ? 'Class reports' : selectedClass || 'Term reports' }}
                    <span class="count-chip">{{ cards.length }}</span>
                </h2>
                <div class="table-filters">
                    <label class="search-box">
                        <i class="pi pi-search" />
                        <input
                            v-model="search"
                            aria-label="Search report cards"
                            placeholder="Search student or classroom…"
                        />
                    </label>
                    <select
                        v-model="term"
                        aria-label="Filter report cards by term"
                    >
                        <option>All terms</option>
                        <option
                            v-for="item in terms"
                            :key="item"
                        >
                            {{ item }}
                        </option>
                    </select>
                </div>
            </div>
            <ClassDirectory
                v-if="showClassDirectory"
                :groups="cards"
                report-cards
                @open="openClass"
            />
            <div
                v-else
                class="table-scroll"
            >
                <table>
                    <thead>
                        <tr>
                            <th>Student</th>
                            <th>Classroom</th>
                            <th>Term</th>
                            <th>Subjects finalized</th>
                            <th>Review status</th>
                            <th>Report card</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr
                            v-for="card in cards"
                            :key="card.key"
                        >
                            <td class="record-name">{{ card.name }}</td>
                            <td>{{ card.class }}</td>
                            <td>{{ card.term }}</td>
                            <td>{{ finalizedCount(card) }} / {{ card.rows.length }}</td>
                            <td>
                                <span :class="['badge', card.ready ? 'success' : 'warning']">
                                    {{
                                        card.ready
                                            ? 'Ready'
                                            : finalizedCount(card)
                                              ? 'Incomplete'
                                              : 'Awaiting review'
                                    }}
                                </span>
                            </td>
                            <td>
                                <ActionButton
                                    icon="pi-file"
                                    :label="card.ready ? 'View report card' : 'Preview report card'"
                                    @click="report = card.record"
                                />
                            </td>
                        </tr>
                        <tr v-if="!cards.length">
                            <td
                                colspan="6"
                                class="empty-state"
                            >
                                No report cards match these filters. Create assessments to get
                                started.
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div
                v-if="selectedClass"
                class="table-footer"
            >
                <button
                    type="button"
                    class="button secondary"
                    @click="selectedClass = ''"
                >
                    Back to classes
                </button>
            </div>
        </section>
        <ReportCardModal
            v-if="report"
            :record="report"
            :submitted-only="school.role === 'admin'"
            @close="report = null"
        />
    </section>
</template>

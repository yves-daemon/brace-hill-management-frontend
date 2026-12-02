<script setup>
    import { computed, reactive, ref } from 'vue';
    import { announce, school } from '@/shared/model/school';
    import {
        gradeConfiguration,
        gradingScales,
        validGradeConfiguration,
        workbookGrade,
        workbookScoring
    } from '../model';
    import { persistAcademicWorkspace } from '../workspace';

    const scales = [
        { key: 'primaryAssessment', title: 'Primary assessment sheet' },
        { key: 'primaryReport', title: 'Primary terminal report' },
        { key: 'juniorHigh', title: 'Junior high assessment and report' }
    ];
    const settings = reactive(
        Object.fromEntries(
            scales.map(({ key }) => {
                const { minimums, floor, interpretations } = gradeConfiguration(
                    key,
                    school.records.workbookGrading
                );
                return [
                    key,
                    {
                        minimums: [...minimums],
                        floor,
                        interpretations: Object.fromEntries(
                            gradingScales[key].map(([, grade, text]) => [
                                grade,
                                interpretations?.[grade] ?? text ?? ''
                            ])
                        )
                    }
                ];
            })
        )
    );
    const valid = computed(() => Object.values(settings).every(validGradeConfiguration));
    const editing = ref(false);

    async function save() {
        if (!editing.value || !valid.value || school.role !== 'admin') return;

        // Keep the report grade previously shown for finalized marks saved before snapshots existed.
        for (const row of school.records.academics || []) {
            if (
                row.status === 'Finalized' &&
                row.scoring === workbookScoring &&
                !row.finalReportGrade
            ) {
                row.finalReportGrade = workbookGrade(row, true, school.records.workbookGrading);
            }
        }
        school.records.workbookGrading = Object.fromEntries(
            scales.map(({ key }) => [
                key,
                {
                    minimums: [...settings[key].minimums],
                    floor: settings[key].floor,
                    interpretations: { ...settings[key].interpretations }
                }
            ])
        );
        if (!(await persistAcademicWorkspace())) return;
        editing.value = false;
        announce('Grade configuration saved. Approved report grades were preserved.');
    }
</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">ACADEMICS</p>
                <h1>Grade configuration</h1>
                <p class="subtitle">
                    Edit the score thresholds and interpretations used in assessments and terminal
                    reports.
                </p>
            </div>
            <button
                v-if="editing"
                type="submit"
                form="grade-configuration"
                class="button primary"
                :disabled="!valid"
            >
                Save grade configuration
            </button>
            <button
                v-else
                type="button"
                class="button primary"
                @click="editing = true"
            >
                Edit grade configuration
            </button>
        </div>
        <form
            id="grade-configuration"
            @submit.prevent="save"
        >
            <p class="info-banner">
                Grades use the total before rounding. Set each minimum in descending order and keep
                the lowest grade’s maximum below the preceding minimum.
            </p>
            <p
                v-if="editing && !valid"
                class="form-error"
                role="alert"
            >
                Enter descending thresholds from 0 to 100 for each scale.
            </p>
            <div class="academic-page-grid">
                <section
                    v-for="{ key, title } in scales"
                    :key="key"
                    class="panel settings-panel"
                >
                    <h2>{{ title }}</h2>
                    <table>
                        <thead>
                            <tr>
                                <th>Grade</th>
                                <th>Score threshold</th>
                                <th>Interpretation</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="([, grade], index) in gradingScales[key]"
                                :key="grade"
                            >
                                <td>{{ grade }}</td>
                                <td>
                                    <span v-if="!editing">
                                        {{
                                            index < settings[key].minimums.length
                                                ? `${settings[key].minimums[index]} and above`
                                                : `${settings[key].floor} and below`
                                        }}
                                    </span>
                                    <label v-else-if="index < settings[key].minimums.length">
                                        Minimum
                                        <input
                                            v-model.number="settings[key].minimums[index]"
                                            :aria-label="`${title}: ${grade} minimum`"
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="any"
                                            required
                                        />
                                    </label>
                                    <label v-else>
                                        Maximum
                                        <input
                                            v-model.number="settings[key].floor"
                                            :aria-label="`${title}: ${grade} maximum`"
                                            type="number"
                                            min="0"
                                            max="100"
                                            step="any"
                                            required
                                        />
                                    </label>
                                </td>
                                <td>
                                    <input
                                        v-if="editing"
                                        v-model.trim="settings[key].interpretations[grade]"
                                        :aria-label="`${title}: ${grade} interpretation`"
                                        type="text"
                                    />
                                    <span v-else>
                                        {{ settings[key].interpretations[grade] || '—' }}
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <p class="helper">
                        Scores between the lowest grade’s maximum and the preceding minimum have no
                        grade band.
                    </p>
                </section>
            </div>
        </form>
    </section>
</template>

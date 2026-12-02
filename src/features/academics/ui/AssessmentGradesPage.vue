<script setup>
    import { computed, ref } from 'vue';
    import { useRoute } from 'vue-router';
    import { school } from '@/shared/model/school';
    import { mayAccessClass } from '../classroomScope';
    import { groupAssessments, isSubmittedAssessment } from '../model';
    import SubjectGrades from './SubjectGrades.vue';
    import ReportCardModal from './modals/ReportCardModal.vue';

    const route = useRoute();
    const reportOpen = ref(false);
    const marks = computed(() => {
        const accessible = (school.records.academics || []).filter(
            (row) =>
                mayAccessClass(school, row.class) &&
                (school.role !== 'admin' || isSubmittedAssessment(row))
        );
        return groupAssessments(accessible).get(route.query.group) || [];
    });
    const student = computed(() => marks.value[0]);
    const backRoute = computed(() => ({
        path: '/academics/assessments',
        query: school.role === 'admin' && student.value ? { class: student.value.class } : {}
    }));
</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">ASSESSMENTS &amp; EXAMS</p>
                <h1>{{ student ? student.name : 'Assessment grades' }}</h1>
                <p
                    v-if="student"
                    class="subtitle"
                >
                    {{ student.class }} · {{ student.term }}
                </p>
            </div>
            <div class="heading-actions">
                <RouterLink
                    :to="backRoute"
                    class="button secondary"
                >
                    Back to assessments
                </RouterLink>
                <button
                    v-if="student"
                    type="button"
                    class="button primary"
                    @click="reportOpen = true"
                >
                    Preview report card
                </button>
            </div>
        </div>
        <section
            v-if="student"
            class="panel"
        >
            <div class="panel-header">
                <h2>
                    Subject grades
                    <span class="count-chip">{{ marks.length }}</span>
                </h2>
            </div>
            <SubjectGrades :rows="marks" />
        </section>
        <p
            v-else
            class="info-banner"
        >
            No assessment grades are available for this student and term.
        </p>
        <ReportCardModal
            v-if="reportOpen && student"
            :record="student"
            :submitted-only="school.role === 'admin'"
            @close="reportOpen = false"
        />
    </section>
</template>

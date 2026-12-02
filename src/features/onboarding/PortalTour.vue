<script setup>
    import { computed, nextTick, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';

    const props = defineProps({ role: { type: String, required: true } });
    const emit = defineEmits(['close']);
    const router = useRouter();
    const index = ref(0);
    const heading = ref(null);
    const navigating = ref(false);
    const error = ref('');

    const adminSteps = [
        {
            title: 'Schedule the academic term',
            path: '/academics/terms',
            text: 'Add each term with its start and end dates. The portal determines the active term from those dates, and teachers enter marks for that term.'
        },
        {
            title: 'Configure grading',
            path: '/academics/grades',
            text: 'Set the score thresholds and interpretations used in assessments and report cards. Select Edit grade configuration to make changes.'
        },
        {
            title: 'Set up subjects and classrooms',
            path: '/academics/classrooms',
            text: 'Create subjects under Academic setup → Subjects. Then open a classroom to assign its subjects and teacher. Create teacher accounts under Staff accounts.'
        },
        {
            title: 'Register students',
            path: '/students',
            text: 'Select Register student, choose a classroom, and enter the student’s admission and guardian details.'
        }
    ];
    const teacherSteps = [
        {
            title: 'Find your students',
            path: '/academics/my-students',
            text: 'Open My students to see the roster for your assigned classroom. If your classroom is missing, ask your administrator to check the assignment.'
        },
        {
            title: 'Check your subjects',
            path: '/academics/my-subjects',
            text: 'My subjects shows the subjects configured for your classroom. These are the subjects available when you enter marks.'
        }
    ];
    const steps = computed(() => {
        const admin = props.role === 'admin';
        return [
            {
                title: 'Welcome to Brace Hill Academy',
                text: admin
                    ? 'This tour opens the pages you’ll use to set up the school, manage assessments, and review report cards.'
                    : 'This tour opens the pages you’ll use to find your students, enter marks, and preview report cards.'
            },
            {
                title: 'Read your academic overview',
                path: '/dashboard',
                text: admin
                    ? 'The dashboard shows student counts and submitted and finalized results by classroom for the active term.'
                    : 'The dashboard shows students, drafts, and submitted and finalized results for your assigned classroom.'
            },
            ...(admin ? adminSteps : teacherSteps),
            {
                title: admin ? 'Review and finalize assessments' : 'Enter and submit marks',
                path: '/academics/assessments',
                text: admin
                    ? 'Open a classroom and select View grades to check submitted results. Finalize the marks when they’re ready. Use Add assessment or Edit to enter or correct marks on behalf of a teacher.'
                    : 'Select Add assessment, choose a student, and enter the class and exam scores for each subject. Save the marks, then select Submit on the assessment list when they’re ready.'
            },
            {
                title: 'Preview and download report cards',
                path: '/academics/report-cards',
                text: 'Open a student’s report card to preview it and download a PDF. Check the marks, attendance, and remarks before sharing it.'
            }
        ];
    });
    const step = computed(() => steps.value[index.value]);
    const last = computed(() => index.value === steps.value.length - 1);

    async function goTo(next) {
        if (navigating.value) return;
        error.value = '';
        const path = steps.value[next].path;
        navigating.value = true;
        try {
            if (path && router.currentRoute.value.path !== path) await router.push(path);
            if (path && router.currentRoute.value.path !== path) throw new Error();
            index.value = next;
        } catch {
            error.value = 'This page couldn’t be opened. Try again or skip the tour.';
        } finally {
            navigating.value = false;
        }
        await nextTick();
        heading.value?.focus();
    }
</script>

<template>
    <BaseModal title="Portal tour" @close="emit('close')">
        <div :aria-busy="navigating" aria-live="polite">
            <p class="muted">Step {{ index + 1 }} of {{ steps.length }}</p>
            <h3 ref="heading" tabindex="-1">{{ step.title }}</h3>
            <p>{{ step.text }}</p>
        </div>
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>
        <div class="modal-actions">
            <button type="button" class="button secondary" @click="emit('close')">Skip tour</button>
            <button v-if="index" type="button" class="button secondary" :aria-disabled="navigating" @click="goTo(index - 1)">
                Back
            </button>
            <button v-if="last" type="button" class="button primary" @click="emit('close')">Finish</button>
            <button v-else type="button" class="button primary" :aria-disabled="navigating" @click="goTo(index + 1)">
                {{ navigating ? 'Opening…' : index ? 'Next' : 'Start tour' }}
            </button>
        </div>
    </BaseModal>
</template>

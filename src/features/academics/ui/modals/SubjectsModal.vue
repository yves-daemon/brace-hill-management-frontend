<script setup>
    import { reactive } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { school, announce } from '@/shared/model/school';
    import { persistAcademicWorkspace } from '../../workspace';
    const emit = defineEmits(['close']);
    const form = reactive({
        class: 'Grade 4',
        subject: '',
        teacher: '',
        term: '2026 / 27 · Term 1'
    });
    async function save() {
        school.records.subjects ||= [];
        const existing = school.records.subjects.find(
            (row) =>
                row.class === form.class && row.subject === form.subject && row.term === form.term
        );
        if (existing) {
            Object.assign(existing, form);
        } else {
            school.records.subjects.push({ ...form, id: crypto.randomUUID() });
        }
        if (await persistAcademicWorkspace())
            announce('Class subject and teacher assignment saved.');
    }
</script>

<template>
    <BaseModal
        title="Subjects & teacher assignments"
        @close="emit('close')"
    >
        <form @submit.prevent="save">
            <div class="form-grid">
                <label>
                    Class
                    <input
                        v-model="form.class"
                        required
                    />
                </label>
                <label>
                    Subject
                    <input
                        v-model="form.subject"
                        required
                    />
                </label>
                <label>
                    Assigned teacher
                    <input
                        v-model="form.teacher"
                        required
                    />
                </label>
                <label>
                    Academic term
                    <input
                        v-model="form.term"
                        required
                    />
                </label>
            </div>
            <div class="modal-actions">
                <button
                    type="button"
                    class="button secondary"
                    @click="emit('close')"
                >
                    Done
                </button>
                <button class="button primary">Save assignment</button>
            </div>
        </form>
        <div
            v-for="subject in school.records.subjects || []"
            :key="subject.id"
            class="history-row"
        >
            <span>
                {{ subject.subject }}
                <small>{{ subject.class }} · {{ subject.term }}</small>
            </span>
            <strong>{{ subject.teacher }}</strong>
        </div>
    </BaseModal>
</template>

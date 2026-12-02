<script setup>
    import { reactive } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { school, money, announce } from '@/shared/model/school';
    const emit = defineEmits(['close']);
    const form = reactive({
        class: 'Grade 4',
        term: '2026 / 27 · Term 1',
        tuition: 2400,
        feeding: 600
    });
    function save() {
        school.records.feePlans ||= [];
        const existing = school.records.feePlans.find(
            (row) => row.class === form.class && row.term === form.term
        );
        if (existing) {
            Object.assign(existing, form);
        } else {
            school.records.feePlans.push({ ...form, id: crypto.randomUUID() });
        }
        announce(
            'Fee plan saved. New matching accounts use these fees. Existing accounts retain their charges.'
        );
    }
</script>

<template>
    <BaseModal
        title="Class & term fee plans"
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
                    Academic term
                    <input
                        v-model="form.term"
                        required
                    />
                </label>
                <label>
                    Tuition fee (GHS)
                    <input
                        v-model.number="form.tuition"
                        type="number"
                        min="0"
                        step="0.01"
                        required
                    />
                </label>
                <label>
                    Feeding fee (GHS)
                    <input
                        v-model.number="form.feeding"
                        type="number"
                        min="0"
                        step="0.01"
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
                <button class="button primary">Save fee plan</button>
            </div>
        </form>
        <div
            v-for="plan in school.records.feePlans || []"
            :key="plan.id"
            class="history-row"
        >
            <span>
                {{ plan.class }}
                <small>{{ plan.term }}</small>
            </span>
            <span>
                Tuition {{ money(plan.tuition) }}
                <small>Feeding {{ money(plan.feeding) }}</small>
            </span>
        </div>
    </BaseModal>
</template>

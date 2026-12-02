<script setup>
    import { ref } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { school } from '@/shared/model/school';
    import { categoryName } from '@/features/budgets/model';
    const emit = defineEmits(['close', 'created']);
    const name = ref('');
    const error = ref('');
    function save() {
        if (school.role !== 'admin') {
            return;
        }
        try {
            const normalized = categoryName(name.value, school.records.expenseCategories);
            school.records.expenseCategories.push(normalized);
            emit('created', normalized);
        } catch (issue) {
            error.value = issue.message;
        }
    }
</script>
<template>
    <BaseModal
        title="Create expense category"
        @close="emit('close')"
    >
        <form @submit.prevent="save">
            <label class="auth-field">
                Category name
                <input
                    v-model="name"
                    required
                    maxlength="80"
                    placeholder="For example, Transport"
                />
            </label>
            <p class="helper">
                This category will be available for expenses and budget allocations.
            </p>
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
                <button class="button primary">Create category</button>
            </div>
        </form>
    </BaseModal>
</template>

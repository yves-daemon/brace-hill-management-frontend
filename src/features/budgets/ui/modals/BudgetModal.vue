<script setup>
    import { reactive, ref } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import ExpenseCategoryModal from '@/features/expenses/ui/modals/ExpenseCategoryModal.vue';
    import { school } from '@/shared/model/school';
    const props = defineProps({ record: Object, error: String });
    const emit = defineEmits(['close', 'save']);
    const categoryOpen = ref(false);
    const form = reactive({
        category: props.record?.category || school.records.expenseCategories[0] || '',
        month: props.record?.month || new Date().toISOString().slice(0, 7),
        allocation: props.record?.allocation ?? '',
        notes: props.record?.notes || ''
    });
    function created(name) {
        form.category = name;
        categoryOpen.value = false;
    }
</script>
<template>
    <BaseModal
        v-if="!categoryOpen"
        :title="record ? 'Edit budget' : 'Create budget'"
        @close="emit('close')"
    >
        <form @submit.prevent="emit('save', { ...form, allocation: Number(form.allocation) })">
            <div class="form-grid">
                <div class="full-width">
                    <label for="budget-category">Category</label>
                    <div class="category-select-row">
                        <select
                            id="budget-category"
                            v-model="form.category"
                            required
                        >
                            <option
                                v-for="category in school.records.expenseCategories"
                                :key="category"
                            >
                                {{ category }}
                            </option>
                        </select>
                        <button
                            type="button"
                            class="button secondary category-add-button"
                            aria-label="Create expense category"
                            @click="categoryOpen = true"
                        >
                            <i class="pi pi-plus" />
                        </button>
                    </div>
                </div>
                <label>
                    Budget month
                    <input
                        v-model="form.month"
                        type="month"
                        required
                    />
                </label>
                <label>
                    Allocated amount (GHS)
                    <input
                        v-model="form.allocation"
                        type="number"
                        min="0.01"
                        step="0.01"
                        required
                    />
                </label>
                <label class="full-width">
                    Notes
                    <textarea
                        v-model.trim="form.notes"
                        rows="3"
                        maxlength="500"
                    />
                </label>
            </div>
            <p class="helper">
                Each category has one budget per month. Approved expenses in that category and month
                reduce the remaining budget.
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
                <button class="button primary">Save budget</button>
            </div>
        </form>
    </BaseModal>
    <ExpenseCategoryModal
        v-else
        @close="categoryOpen = false"
        @created="created"
    />
</template>

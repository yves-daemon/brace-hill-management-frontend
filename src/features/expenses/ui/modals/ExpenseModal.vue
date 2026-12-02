<script setup>
    import { reactive, ref } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import ExpenseCategoryModal from './ExpenseCategoryModal.vue';
    import { school } from '@/shared/model/school';
    const props = defineProps({ record: Object, error: String });
    const emit = defineEmits(['close', 'save']);
    const categoryOpen = ref(false);
    const form = reactive({
        name: props.record?.name || '',
        category: props.record?.category || school.records.expenseCategories[0] || '',
        amount: props.record?.amount ?? '',
        date: props.record?.date || new Date().toISOString().slice(0, 10),
        requestedBy: props.record?.requestedBy || school.userName
    });
    function categoryCreated(name) {
        form.category = name;
        categoryOpen.value = false;
    }
</script>
<template>
    <BaseModal
        v-if="!categoryOpen"
        :title="record ? 'Edit expense' : 'Record expense'"
        @close="emit('close')"
    >
        <form @submit.prevent="emit('save', { ...form, amount: Number(form.amount) })">
            <div class="form-grid">
                <label class="full-width">
                    Expense description
                    <input
                        v-model.trim="form.name"
                        required
                        maxlength="140"
                    />
                </label>
                <div class="full-width">
                    <label for="expense-category">Expense category</label>
                    <div class="category-select-row">
                        <select
                            id="expense-category"
                            v-model="form.category"
                            required
                        >
                            <option
                                v-for="category in school.records.expenseCategories"
                                :key="category"
                                :value="category"
                            >
                                {{ category }}
                            </option>
                        </select>
                        <button
                            type="button"
                            class="button secondary category-add-button"
                            aria-label="Create expense category"
                            title="Create expense category"
                            @click="categoryOpen = true"
                        >
                            <i
                                class="pi pi-plus"
                                aria-hidden="true"
                            />
                        </button>
                    </div>
                </div>
                <label>
                    Amount (GHS)
                    <input
                        v-model="form.amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        required
                    />
                </label>
                <label>
                    Expense date
                    <input
                        v-model="form.date"
                        type="date"
                        required
                    />
                </label>
                <label class="full-width">
                    Requested by
                    <input
                        v-model.trim="form.requestedBy"
                        required
                        maxlength="80"
                    />
                </label>
            </div>
            <p class="helper">
                Expenses of GHS 5,000 or more require administrator approval. Budget allocations are
                managed on the Budgets page.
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
                <button class="button primary">Save expense</button>
            </div>
        </form>
    </BaseModal>
    <ExpenseCategoryModal
        v-else
        @close="categoryOpen = false"
        @created="categoryCreated"
    />
</template>

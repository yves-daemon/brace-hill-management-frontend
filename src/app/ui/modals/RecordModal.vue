<script setup>
    import { reactive, watch } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { school } from '@/shared/model/school';
    const props = defineProps({ module: Object, record: Object, error: String });
    const emit = defineEmits(['close', 'save']);
    const form = reactive(
        Object.fromEntries(
            props.module.fields.map((field) => [
                field.key,
                props.record?.[field.key] ??
                    field.default ??
                    (field.type === 'number' && props.module.key !== 'academics'
                        ? 0
                        : field.options?.[0] || '')
            ])
        )
    );
    watch(
        () => [form.class, form.term, form.subject],
        () => {
            if (props.module.key === 'fees' && !props.record) {
                const plan = (school.records.feePlans || []).find(
                    (item) => item.class === form.class && item.term === form.term
                );
                if (plan) {
                    if (!props.module.feeType || props.module.feeType.charge === 'tuition') {
                        form.tuition = plan.tuition;
                    }
                    if (!props.module.feeType || props.module.feeType.charge === 'feeding') {
                        form.feeding = plan.feeding;
                    }
                }
            }
            if (props.module.key === 'academics') {
                const assignment = (school.records.subjects || []).find(
                    (item) =>
                        item.class === form.class &&
                        item.term === form.term &&
                        item.subject === form.subject
                );
                if (assignment) {
                    form.teacher = assignment.teacher;
                }
            }
        },
        { immediate: true }
    );
</script>

<template>
    <BaseModal
        :title="record ? `Edit ${module.singular}` : module.action"
        @close="emit('close')"
    >
        <form @submit.prevent="emit('save', { ...form })">
            <div class="form-grid">
                <label
                    v-for="field in module.fields"
                    :key="field.key"
                    :class="{ 'full-width': field.type === 'textarea' }"
                >
                    {{ field.label }}
                    <span
                        v-if="field.required"
                        class="required-mark"
                    >
                        *
                    </span>
                    <select
                        v-if="field.options"
                        v-model="form[field.key]"
                        :required="field.required"
                    >
                        <option
                            v-if="field.placeholder"
                            value=""
                            disabled
                        >
                            {{ field.placeholder }}
                        </option>
                        <option
                            v-for="option in field.options"
                            :key="option"
                        >
                            {{ option }}
                        </option>
                    </select>
                    <span
                        class="helper"
                        v-if="field.emptyMessage && !field.options?.length"
                    >
                        {{ field.emptyMessage }}
                    </span>
                    <textarea
                        v-if="!field.options && field.type === 'textarea'"
                        v-model="form[field.key]"
                        :required="field.required"
                        rows="5"
                    />
                    <input
                        v-else-if="!field.options"
                        v-model="form[field.key]"
                        :type="field.type || 'text'"
                        :required="field.required"
                        :min="field.type === 'number' ? 0 : undefined"
                        :max="field.max"
                        :step="field.type === 'number' ? '0.01' : undefined"
                    />
                </label>
            </div>
            <p
                v-if="module.key === 'students'"
                class="helper"
            >
                A permanent ID is assigned on registration and preserved through promotions.
            </p>
            <p
                v-if="module.key === 'budgets'"
                class="helper"
            >
                Expenses of GHS 5,000 or more require administrator approval.
            </p>
            <p
                v-if="module.key === 'salaries'"
                class="helper"
            >
                Payment tracking only. Deductions are manually agreed amounts.
            </p>
            <div class="modal-actions">
                <p
                    v-if="error"
                    class="form-error"
                    role="alert"
                >
                    {{ error }}
                </p>
                <button
                    type="button"
                    class="button secondary"
                    @click="emit('close')"
                >
                    Cancel
                </button>
                <button
                    class="button primary"
                    type="submit"
                >
                    Save {{ module.singular }}
                </button>
            </div>
        </form>
    </BaseModal>
</template>

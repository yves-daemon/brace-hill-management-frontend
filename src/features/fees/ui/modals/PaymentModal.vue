<script setup>
    import { ref } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { money } from '@/shared/model/school';
    const props = defineProps({ record: Object, balance: Number, category: String });
    const emit = defineEmits(['close', 'save']);
    const amount = ref('');
    const kind = ref(props.category || 'Tuition');
</script>

<template>
    <BaseModal
        title="Record payment"
        @close="emit('close')"
    >
        <p>{{ record.name }} · Balance {{ money(balance) }}</p>
        <form @submit.prevent="emit('save', { amount: Number(amount), kind })">
            <div class="form-grid">
                <label>
                    Payment amount (GHS)
                    <input
                        v-model="amount"
                        type="number"
                        min="0.01"
                        :max="balance"
                        step="0.01"
                        required
                    />
                </label>
                <label>
                    Payment category
                    <select
                        v-model="kind"
                        :disabled="Boolean(category)"
                    >
                        <option>Tuition</option>
                        <option>Feeding</option>
                    </select>
                </label>
            </div>
            <p class="helper">A receipt is added to this account's payment history.</p>
            <div class="modal-actions">
                <button
                    type="button"
                    class="button secondary"
                    @click="emit('close')"
                >
                    Cancel
                </button>
                <button class="button primary">Record payment</button>
            </div>
        </form>
    </BaseModal>
</template>

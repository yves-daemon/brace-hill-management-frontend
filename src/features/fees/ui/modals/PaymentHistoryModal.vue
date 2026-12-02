<script setup>
    import ActionButton from '@/shared/ui/ActionButton.vue';
    import { computed } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { money } from '@/shared/model/school';
    const props = defineProps({ record: Object, category: String });
    const payments = computed(() =>
        (props.record.history || []).filter(
            (payment) => !props.category || payment.kind === props.category
        )
    );
    const opening = computed(() =>
        props.category
            ? Number(props.record.openingAllocation?.[props.category] || 0)
            : Number(props.record.paid || 0) -
              (props.record.history || []).reduce((sum, payment) => sum + Number(payment.amount), 0)
    );
    const emit = defineEmits(['close']);
    function download(record, payment) {
        const text = `BRACE HILL ACADEMY\nPAYMENT RECEIPT ${payment.id}\nStudent: ${record.name}\nStudent ID: ${record.studentId}\nTerm: ${record.term}\nDate: ${payment.date}\nCategory: ${payment.kind}\nReceived: ${money(payment.amount)}\nDemo receipt`;
        const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `${payment.id}.txt`;
        link.click();
        URL.revokeObjectURL(url);
    }
</script>

<template>
    <BaseModal
        title="Payment history & receipts"
        @close="emit('close')"
    >
        <p>{{ record.name }} · {{ record.studentId }}</p>
        <p class="helper">
            Opening paid balance:
            {{ money(opening) }}{{ category ? ` · ${category}` : '' }}. Receipts are available for
            payments recorded in this demo.
        </p>
        <div
            v-for="payment in payments"
            :key="payment.id"
            class="history-row"
        >
            <span>
                {{ payment.date }}
                <small>{{ payment.kind }} · {{ payment.id }}</small>
            </span>
            <strong>{{ money(payment.amount) }}</strong>
            <ActionButton
                label="Download receipt"
                icon="pi-download"
                @click="download(record, payment)"
            />
        </div>
        <p
            v-if="!payments.length"
            class="empty-state"
        >
            No new payments recorded yet.
        </p>
        <div class="modal-actions">
            <button
                class="button primary"
                @click="emit('close')"
            >
                Done
            </button>
        </div>
    </BaseModal>
</template>

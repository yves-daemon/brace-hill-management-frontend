<script setup>
    import { ref } from 'vue';
    import BaseModal from '@/shared/ui/modals/BaseModal.vue';
    import { announce } from '@/shared/model/school';
    const props = defineProps({ record: Object });
    const emit = defineEmits(['close', 'save']);
    const type = ref('Purchase');
    const quantity = ref(1);
    const location = ref(props.record.location);
    const custodian = ref(props.record.custodian);
    const note = ref('');
    function save() {
        const delta =
            type.value === 'Purchase'
                ? Number(quantity.value)
                : type.value === 'Stock out'
                  ? -Number(quantity.value)
                  : 0;
        if (Number(props.record.quantity) + delta < 0) {
            announce('Stock out cannot exceed available quantity.');
            return;
        }
        const movement = {
            id: crypto.randomUUID(),
            date: new Date().toISOString().slice(0, 10),
            type: type.value,
            quantity: Number(quantity.value),
            from: props.record.location,
            to: location.value,
            custodian: custodian.value,
            note: note.value
        };
        emit('save', {
            movements: [movement, ...(props.record.movements || [])],
            quantity: Number(props.record.quantity) + delta,
            location: location.value,
            custodian: custodian.value,
            status: type.value === 'Damage' ? 'Damaged' : props.record.status
        });
    }
</script>

<template>
    <BaseModal
        title="Asset movements & custody"
        @close="emit('close')"
    >
        <p>{{ record.name }} · {{ record.quantity }} available</p>
        <form @submit.prevent="save">
            <div class="form-grid">
                <label>
                    Movement type
                    <select v-model="type">
                        <option>Purchase</option>
                        <option>Stock out</option>
                        <option>Transfer</option>
                        <option>Damage</option>
                    </select>
                </label>
                <label>
                    Quantity
                    <input
                        v-model.number="quantity"
                        type="number"
                        min="1"
                        :max="type === 'Purchase' ? undefined : record.quantity"
                        step="1"
                        required
                    />
                </label>
                <label>
                    Location
                    <input
                        v-model="location"
                        required
                    />
                </label>
                <label>
                    Staff custodian
                    <input
                        v-model="custodian"
                        required
                    />
                </label>
                <label class="full-width">
                    Movement note
                    <input
                        v-model="note"
                        required
                    />
                </label>
            </div>
            <p class="helper">
                Transfers change custody of this asset record. Purchases add stock; stock out
                reduces it. Damage flags the asset for review.
            </p>
            <div class="modal-actions">
                <button
                    type="button"
                    class="button secondary"
                    @click="emit('close')"
                >
                    Cancel
                </button>
                <button class="button primary">Record movement</button>
            </div>
        </form>
        <h3>Movement history</h3>
        <div
            v-for="movement in record.movements || []"
            :key="movement.id"
            class="history-row"
        >
            <span>
                {{ movement.type }} · {{ movement.quantity }}
                <small>
                    {{ movement.date }} · {{ movement.from }} → {{ movement.to }} ·
                    {{ movement.custodian }}
                </small>
                <small>{{ movement.note }}</small>
            </span>
        </div>
        <p
            v-if="!record.movements?.length"
            class="helper"
        >
            No stock movements recorded yet.
        </p>
    </BaseModal>
</template>

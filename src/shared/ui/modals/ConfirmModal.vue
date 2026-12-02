<script setup>
    import BaseModal from './BaseModal.vue';
    defineProps({
        title: String,
        message: String,
        action: { type: String, default: 'Confirm' },
        destructive: Boolean
    });
    const emit = defineEmits(['close', 'confirm']);
</script>

<template>
    <BaseModal
        :title="title"
        @close="emit('close')"
    >
        <p class="confirmation-message">{{ message }}</p>
        <div class="modal-actions">
            <button
                class="button secondary"
                @click="emit('close')"
            >
                Cancel
            </button>
            <button
                :class="['button', destructive ? 'danger' : 'primary']"
                @click="emit('confirm')"
            >
                {{ action }}
            </button>
        </div>
    </BaseModal>
</template>

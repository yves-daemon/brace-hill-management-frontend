<script setup>
    import { RouterLink } from 'vue-router';
    defineProps({
        label: { type: String, required: true },
        icon: { type: String, required: true },
        to: String,
        disabled: Boolean,
        destructive: Boolean
    });
</script>

<template>
    <component
        :is="to && !disabled ? RouterLink : 'button'"
        :to="to && !disabled ? to : undefined"
        :type="to && !disabled ? undefined : 'button'"
        :class="['row-action-button', { 'is-destructive': destructive }]"
        :aria-label="label"
        :title="label"
        :disabled="disabled || undefined"
    >
        <i
            :class="['pi', icon]"
            aria-hidden="true"
        />
    </component>
</template>

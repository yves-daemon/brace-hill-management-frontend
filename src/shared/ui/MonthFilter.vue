<script setup>
    defineProps({ modelValue: String });
    const emit = defineEmits(['update:modelValue']);
</script>

<template>
    <label :class="['month-filter', { 'is-empty': !modelValue }]">
        <input
            :value="modelValue"
            type="month"
            aria-label="Filter by month"
            @input="emit('update:modelValue', $event.target.value)"
        />
        <span
            v-if="!modelValue"
            class="month-filter-placeholder"
            aria-hidden="true"
        >
            Month
        </span>
    </label>
</template>

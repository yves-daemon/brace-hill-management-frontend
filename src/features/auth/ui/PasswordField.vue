<script setup>
    import { ref } from 'vue';
    defineProps({
        modelValue: String,
        label: { type: String, default: 'Password' },
        autocomplete: { type: String, default: 'current-password' }
    });
    const emit = defineEmits(['update:modelValue']);
    const visible = ref(false);
</script>
<template>
    <label class="auth-field">
        {{ label }}
        <span class="password-field">
            <input
                :value="modelValue"
                :type="visible ? 'text' : 'password'"
                :autocomplete="autocomplete"
                required
                :aria-label="label"
                @input="emit('update:modelValue', $event.target.value)"
            />
            <button
                type="button"
                class="icon-button"
                :aria-label="
                    visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`
                "
                @click="visible = !visible"
            >
                <i :class="['pi', visible ? 'pi-eye-slash' : 'pi-eye']" />
            </button>
        </span>
    </label>
</template>

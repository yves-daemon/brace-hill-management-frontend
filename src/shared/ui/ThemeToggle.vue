<script setup>
    import { useTheme } from '@/shared/model/theme';
    const { isDark, toggleTheme } = useTheme();
</script>
<template>
    <button
        type="button"
        class="theme-toggle"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        :aria-pressed="isDark"
        @click="toggleTheme"
    >
        <i
            :class="['pi', isDark ? 'pi-sun' : 'pi-moon']"
            aria-hidden="true"
        />
    </button>
</template>

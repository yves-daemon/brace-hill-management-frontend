<script setup>
    import { ref } from 'vue';
    import { useRoute } from 'vue-router';
    import UserMenu from '@/app/ui/UserMenu.vue';
    import NotificationBell from '@/features/notifications/ui/NotificationBell.vue';
    import ThemeToggle from '@/shared/ui/ThemeToggle.vue';

    defineProps({ mobileOpen: Boolean });
    const emit = defineEmits(['open', 'logout', 'tour']);
    const route = useRoute();
    const element = ref(null);
    defineExpose({ element });
</script>

<template>
    <header class="topbar">
        <button
            ref="element"
            class="icon-button mobile-menu-button"
            aria-label="Open navigation"
            :aria-expanded="mobileOpen"
            aria-controls="workspace-navigation"
            @click="emit('open')"
        >
            <i class="pi pi-bars" />
        </button>
        <div class="breadcrumb">
            Workspace
            <i class="pi pi-angle-right" />
            <strong>{{ route.meta.title }}</strong>
        </div>
        <div class="topbar-actions">
            <ThemeToggle />
            <!-- <NotificationBell /> -->
            <UserMenu @logout="emit('logout')" @tour="emit('tour')" />
        </div>
    </header>
</template>

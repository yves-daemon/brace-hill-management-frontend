<script setup>
    import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
    import { useRoute } from 'vue-router';
    import { useNotifications, notificationDate } from '../model/notifications';
    const { items, unreadCount, setRead, markAllRead } = useNotifications();
    const root = ref(null);
    const trigger = ref(null);
    const open = ref(false);
    const route = useRoute();
    function close(focus = false) {
        open.value = false;
        if (focus) {
            trigger.value?.focus();
        }
    }
    async function toggle() {
        open.value = !open.value;
        if (open.value) {
            await nextTick();
            root.value.querySelector('.notification-panel')?.focus();
        }
    }
    function outside(event) {
        if (!root.value?.contains(event.target)) {
            close();
        }
    }
    watch(
        () => route.fullPath,
        () => close()
    );
    onMounted(() => document.addEventListener('pointerdown', outside));
    onBeforeUnmount(() => document.removeEventListener('pointerdown', outside));
</script>
<template>
    <div
        ref="root"
        class="notification-menu"
        @keydown.esc.stop.prevent="close(true)"
    >
        <button
            ref="trigger"
            class="notification-trigger"
            :aria-label="`Notifications, ${unreadCount} unread`"
            :aria-expanded="open"
            aria-controls="notification-preview"
            @click="toggle"
        >
            <i
                class="pi pi-bell"
                aria-hidden="true"
            />
            <span
                v-if="unreadCount"
                class="notification-count"
                aria-hidden="true"
            >
                {{ unreadCount > 9 ? '9+' : unreadCount }}
            </span>
        </button>
        <section
            v-if="open"
            id="notification-preview"
            class="notification-panel"
            tabindex="-1"
            aria-label="Notifications"
        >
            <header class="notification-panel-header">
                <h2>
                    Notifications
                    <span class="count-chip">{{ unreadCount }} unread</span>
                </h2>
                <button
                    class="icon-button"
                    aria-label="Close notifications"
                    @click="close(true)"
                >
                    <i class="pi pi-times" />
                </button>
            </header>
            <div class="notification-panel-toolbar">
                <span>Recent school updates</span>
                <button
                    class="text-button"
                    :disabled="!unreadCount"
                    @click="markAllRead"
                >
                    Mark all as read
                </button>
            </div>
            <div class="notification-preview-list">
                <RouterLink
                    v-for="item in items.slice(0, 4)"
                    :key="item.id"
                    :to="item.path"
                    :class="['notification-preview-item', { 'is-unread': !item.read }]"
                    @click="setRead(item.id)"
                >
                    <span class="notification-type-icon"><i :class="['pi', item.icon]" /></span>
                    <span>
                        <strong>{{ item.title }}</strong>
                        <small>{{ item.message }}</small>
                        <time :datetime="item.date">{{ notificationDate(item.date) }}</time>
                    </span>
                    <span
                        v-if="!item.read"
                        class="notification-unread-dot"
                        aria-label="Unread"
                    />
                </RouterLink>
                <p
                    v-if="!items.length"
                    class="empty-state"
                >
                    No notifications yet.
                </p>
            </div>
            <RouterLink
                to="/notifications"
                class="notification-view-all"
            >
                View all notifications
                <i class="pi pi-arrow-right" />
            </RouterLink>
        </section>
    </div>
</template>

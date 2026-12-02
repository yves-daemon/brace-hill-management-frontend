<script setup>
    import { computed, ref } from 'vue';
    import ActionButton from '@/shared/ui/ActionButton.vue';
    import { useNotifications, notificationDate } from '../model/notifications';
    const { items, unreadCount, setRead, markAllRead } = useNotifications();
    const search = ref('');
    const status = ref('All notifications');
    const category = ref('All categories');
    const categories = computed(() => [...new Set(items.value.map((item) => item.category))]);
    const visible = computed(() =>
        items.value.filter(
            (item) =>
                (status.value === 'All notifications' ||
                    (status.value === 'Unread' ? !item.read : item.read)) &&
                (category.value === 'All categories' || item.category === category.value) &&
                `${item.title} ${item.message}`.toLowerCase().includes(search.value.toLowerCase())
        )
    );
    function clearFilters() {
        search.value = '';
        status.value = 'All notifications';
        category.value = 'All categories';
    }
</script>
<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">STAY IN THE LOOP</p>
                <h1>Notifications</h1>
                <p class="subtitle">
                    Your school updates, reminders and items that need attention.
                </p>
            </div>
            <button
                class="button primary"
                :disabled="!unreadCount"
                @click="markAllRead"
            >
                <i class="pi pi-check-circle" />
                Mark all as read
            </button>
        </div>
        <div class="resource-stats">
            <article class="mini-stat">
                <span>Total notifications</span>
                <strong>{{ items.length }}</strong>
            </article>
            <article class="mini-stat">
                <span>Unread</span>
                <strong>{{ unreadCount }}</strong>
            </article>
            <article class="mini-stat">
                <span>Read</span>
                <strong>{{ items.length - unreadCount }}</strong>
            </article>
        </div>
        <div class="info-banner">
            Sample notifications for your account role. Read status is saved separately for each
            account in this browser.
        </div>
        <section class="panel">
            <div class="panel-header">
                <h2>
                    School inbox
                    <span class="count-chip">{{ visible.length }}</span>
                </h2>
                <div class="notification-page-filters">
                    <label class="search-box">
                        <i class="pi pi-search" />
                        <input
                            v-model="search"
                            type="search"
                            placeholder="Search notifications…"
                            aria-label="Search notifications"
                        />
                    </label>
                    <select
                        v-model="status"
                        aria-label="Filter notifications by read status"
                    >
                        <option>All notifications</option>
                        <option>Unread</option>
                        <option>Read</option>
                    </select>
                    <select
                        v-model="category"
                        aria-label="Filter notification category"
                    >
                        <option>All categories</option>
                        <option
                            v-for="item in categories"
                            :key="item"
                        >
                            {{ item }}
                        </option>
                    </select>
                </div>
            </div>
            <ul class="notification-page-list">
                <li
                    v-for="item in visible"
                    :key="item.id"
                    :class="['notification-page-item', { 'is-unread': !item.read }]"
                >
                    <span class="notification-type-icon"><i :class="['pi', item.icon]" /></span>
                    <article>
                        <div class="notification-item-heading">
                            <h2>{{ item.title }}</h2>
                            <span
                                v-if="!item.read"
                                class="badge success"
                            >
                                Unread
                            </span>
                        </div>
                        <div class="notification-metadata">
                            <span>{{ item.category }}</span>
                            <time :datetime="item.date">{{ notificationDate(item.date) }}</time>
                        </div>
                        <p>{{ item.message }}</p>
                        <div class="notification-item-actions">
                            <ActionButton
                                :to="item.path"
                                :label="item.action"
                                icon="pi-arrow-up-right"
                                @click="setRead(item.id)"
                            />
                            <ActionButton
                                :label="item.read ? 'Mark as unread' : 'Mark as read'"
                                :icon="item.read ? 'pi-envelope' : 'pi-check-circle'"
                                @click="setRead(item.id, !item.read)"
                            />
                        </div>
                    </article>
                </li>
            </ul>
            <div
                v-if="!visible.length"
                class="empty-state"
            >
                <i class="pi pi-bell" />
                <h2>
                    {{
                        status === 'Unread' ? 'You’re all caught up.' : 'No matching notifications.'
                    }}
                </h2>
                <p>Try another filter or check back for new school updates.</p>
                <button
                    class="button secondary"
                    @click="clearFilters"
                >
                    Clear filters
                </button>
            </div>
        </section>
    </section>
</template>

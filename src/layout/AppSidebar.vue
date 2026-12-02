<script setup>
    import { computed, onMounted, ref } from 'vue';
    import { useRoute } from 'vue-router';
    import { apiAuthEnabled, auth } from '@/features/auth/model/auth';
    import { loadTerms } from '@/features/academics/setupApi';
    import { activeTermFromDates } from '@/features/academics/terms';
    import { school } from '@/shared/model/school';
    import AppMenu from './AppMenu.vue';

    defineProps({ isMobile: Boolean, mobileOpen: Boolean });
    const emit = defineEmits(['close', 'shown']);
    const element = ref(null);
    defineExpose({ element });
    const route = useRoute();
    const activeTerm = computed(() => {
        if (apiAuthEnabled) return school.activeTerm;
        const terms = school.records.academicTerms || [];
        const name = activeTermFromDates(terms);
        return terms.find((term) => term.name === name) || null;
    });
    const termLabel = computed(() => {
        const name = activeTerm.value?.name;
        if (!name) return null;
        const [year, ...label] = name.split(' · ');
        return label.length ? { year, name: label.join(' · ') } : { name };
    });
    const dateFormatter = new Intl.DateTimeFormat('en-GB', {
        dateStyle: 'medium',
        timeZone: 'UTC'
    });
    const termDates = computed(() => {
        const { start, end } = activeTerm.value || {};
        if (!start || !end) return '';
        return dateFormatter.formatRange(new Date(start), new Date(end));
    });
    onMounted(async () => {
        const path = route.path;
        // The dashboard and academic workspace already load this information.
        if (!apiAuthEnabled || ['/dashboard', '/students'].includes(path) ||
            path.startsWith('/academics')) return;
        try {
            const terms = await loadTerms();
            if (route.path === path) school.activeTerm = terms.find((term) => term.isActive) || null;
        } catch {
            if (route.path === path) school.activeTerm = undefined;
        }
    });
    const initials = computed(() =>
        (auth.user.value?.name || '')
            .split(' ')
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
    );
</script>

<template>
    <aside
        ref="element"
        id="workspace-navigation"
        :class="['sidebar', { 'is-open': mobileOpen }]"
        :role="isMobile ? 'dialog' : 'complementary'"
        :aria-modal="isMobile && mobileOpen ? true : undefined"
        aria-label="Workspace navigation"
        :inert="isMobile && !mobileOpen"
        @transitionend.self="emit('shown')"
    >
        <div class="drawer-header">
            <RouterLink
                to="/dashboard"
                class="brand"
            >
                <span class="brand-mark"><i class="pi pi-graduation-cap" /></span>
                <span>
                    Brace Hill Academy
                    <span class="brand-caption">SCHOOL MANAGEMENT</span>
                </span>
            </RouterLink>
            <button
                class="icon-button drawer-close"
                aria-label="Close navigation"
                @click="emit('close')"
            >
                <i class="pi pi-times" />
            </button>
        </div>
        <div class="school-card">
            <span class="school-avatar">BH</span>
            <span>
                Brace Hill Academy
                <small>School workspace</small>
            </span>
            <i class="pi pi-angle-down" />
        </div>
        <p class="nav-label">WORKSPACE</p>
        <AppMenu />
        <div class="sidebar-bottom">
            <div class="term-card">
                <template v-if="termLabel">
                    <span class="status-dot" />
                    {{ termLabel.year ? `Academic year ${termLabel.year}` : termLabel.name }}
                    <small v-if="termLabel.year || termDates">
                        {{ [termLabel.year && termLabel.name, termDates].filter(Boolean).join(' · ') }}
                    </small>
                </template>
                <template v-else>
                    {{ activeTerm === null ? 'No active term' : 'Active term unavailable' }}
                </template>
            </div>
            <div class="profile-card">
                <span class="avatar">{{ initials }}</span>
                <span>
                    {{ auth.user.value?.name }}
                    <small>
                        {{ school.role === 'admin' ? 'School administrator' : 'Teacher' }}
                    </small>
                </span>
            </div>
        </div>
    </aside>
</template>

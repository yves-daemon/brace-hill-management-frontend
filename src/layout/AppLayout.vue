<script setup>
    import { watch, ref, nextTick, onMounted, onBeforeUnmount } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { announce, school } from '@/shared/model/school';
    import { auth } from '@/features/auth/model/auth';
    import PortalTour from '@/features/onboarding/PortalTour.vue';
    import AppSidebar from './AppSidebar.vue';
    import AppTopbar from './AppTopbar.vue';
    import AppFooter from './AppFooter.vue';

    const route = useRoute();
    const router = useRouter();
    const mobileOpen = ref(false);
    const tourOpen = ref(false);
    const tourKey = () => {
        const user = auth.user.value;
        return user?.email ? `brace-hill-portal-tour-v1:${user.email.toLowerCase()}` : '';
    };
    const sidebar = ref(null);
    const topbar = ref(null);
    const media = window.matchMedia('(max-width: 1024px)');
    const isMobile = ref(media.matches);
    function onResize(event) {
        isMobile.value = event.matches;
        mobileOpen.value = false;
    }
    function onKey(event) {
        const drawer = sidebar.value?.element;
        if (!mobileOpen.value || !drawer) {
            return;
        }
        if (event.key === 'Escape') {
            mobileOpen.value = false;
        }
        if (event.key === 'Tab') {
            const elements = [...drawer.querySelectorAll('a, button, select')].filter(
                (element) => element.getClientRects().length && !element.disabled
            );
            const first = elements[0];
            const last = elements[elements.length - 1];
            if (!first) return;
            if (!drawer.contains(document.activeElement)) {
                event.preventDefault();
                first.focus();
                return;
            }
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    }
    function focusDrawer() {
        if (mobileOpen.value) {
            sidebar.value?.element?.querySelector('button[aria-label="Close navigation"]')?.focus();
        }
    }
    watch(mobileOpen, async (open) => {
        document.body.classList.toggle('navigation-open', open);
        await nextTick();
        if (open) {
            window.requestAnimationFrame(() =>
                sidebar.value?.element?.querySelector('button[aria-label="Close navigation"]')?.focus()
            );
        } else if (isMobile.value) {
            topbar.value?.element?.focus();
        }
    });
    onMounted(() => {
        media.addEventListener('change', onResize);
        document.addEventListener('keydown', onKey);
        const key = tourKey();
        if (key) {
            try {
                tourOpen.value = !localStorage.getItem(key);
            } catch {
                tourOpen.value = true;
            }
        }
    });
    function closeTour() {
        tourOpen.value = false;
        const key = tourKey();
        if (key) {
            try {
                localStorage.setItem(key, 'seen');
            } catch {
                // The tour remains available from the account menu.
            }
        }
    }
    onBeforeUnmount(() => {
        media.removeEventListener('change', onResize);
        document.removeEventListener('keydown', onKey);
        document.body.classList.remove('navigation-open');
    });
    async function logout() {
        mobileOpen.value = false;
        try {
            await auth.logout();
            await router.replace('/auth/login');
        } catch (error) {
            announce(error.message);
        }
    }
    watch(() => route.path, () => { mobileOpen.value = false; });
</script>

<template>
    <div class="school-shell" :inert="tourOpen">
        <button
            v-if="isMobile && mobileOpen"
            class="sidebar-backdrop"
            aria-label="Close navigation backdrop"
            tabindex="-1"
            @click="mobileOpen = false"
        />
        <AppSidebar
            ref="sidebar"
            :is-mobile="isMobile"
            :mobile-open="mobileOpen"
            @close="mobileOpen = false"
            @shown="focusDrawer"
        />
        <div
            class="main-shell"
            :inert="isMobile && mobileOpen"
        >
            <AppTopbar
                ref="topbar"
                :mobile-open="mobileOpen"
                @open="mobileOpen = true"
                @logout="logout"
                @tour="tourOpen = true"
            />
            <div
                v-if="school.notice"
                class="notice"
                role="status"
            >
                <span>{{ school.notice }}</span>
                <button
                    aria-label="Dismiss notification"
                    @click="school.notice = ''"
                >
                    <i class="pi pi-times" />
                </button>
            </div>
            <main><RouterView :key="route.path" /></main>
            <AppFooter />
        </div>
    </div>
    <PortalTour v-if="tourOpen" :role="school.role" @close="closeTour" />
</template>

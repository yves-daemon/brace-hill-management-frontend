<script setup>
    import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
    import { useRoute } from 'vue-router';
    const emit = defineEmits(['logout', 'tour']);
    const route = useRoute();
    const open = ref(false);
    const root = ref(null);
    const trigger = ref(null);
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
            root.value.querySelector('[role="menuitem"]')?.focus();
        }
    }
    function outside(event) {
        if (!root.value?.contains(event.target)) {
            close();
        }
    }
    function keydown(event) {
        if (!open.value) {
            return;
        }
        if (event.key === 'Escape') {
            event.preventDefault();
            close(true);
        }
        if (event.key === 'Tab') {
            close();
        }
        if (['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
            event.preventDefault();
            const links = [...root.value.querySelectorAll('[role="menuitem"]')];
            const index = links.indexOf(document.activeElement);
            const next =
                event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? links.length - 1
                      : (index + (event.key === 'ArrowUp' ? -1 : 1) + links.length) % links.length;
            links[next].focus();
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
        class="user-menu"
        @keydown="keydown"
    >
        <button
            ref="trigger"
            class="user-menu-trigger"
            aria-label="Open user menu"
            aria-haspopup="menu"
            :aria-expanded="open"
            aria-controls="user-account-menu"
            @click="toggle"
            @keydown.down.prevent.stop="!open && toggle()"
        >
            <i
                class="pi pi-user"
                aria-hidden="true"
            />
        </button>
        <div
            v-if="open"
            id="user-account-menu"
            class="user-menu-panel"
            role="menu"
            aria-label="User account"
        >
            <RouterLink
                to="/profile"
                role="menuitem"
                class="user-menu-item"
            >
                <i class="pi pi-user" />
                Profile Settings
            </RouterLink>
            <button
                role="menuitem"
                class="user-menu-item"
                @click="
                    close(true);
                    emit('tour');
                "
            >
                <i class="pi pi-question-circle" />
                Portal tour
            </button>
            <button
                role="menuitem"
                class="user-menu-item"
                @click="
                    close();
                    emit('logout');
                "
            >
                <i class="pi pi-sign-out" />
                Logout
            </button>
        </div>
    </div>
</template>

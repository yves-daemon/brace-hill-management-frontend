<script setup>
    import { ref } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { auth, passwordError, safeRedirect } from '../model/auth';
    import PasswordField from './PasswordField.vue';

    const route = useRoute();
    const router = useRouter();
    const password = ref('');
    const confirmation = ref('');
    const error = ref('');
    const busy = ref(false);

    async function changePassword() {
        error.value = passwordError(password.value, confirmation.value);
        if (error.value || busy.value) return;
        busy.value = true;
        try {
            await auth.changePassword(password.value);
            await router.replace(safeRedirect(route.query.redirect));
        } catch (issue) {
            error.value = issue.message;
        } finally {
            busy.value = false;
        }
    }

    async function signOut() {
        busy.value = true;
        try {
            await auth.logout();
            await router.replace('/auth/login');
        } catch (issue) {
            error.value = issue.message;
        } finally {
            busy.value = false;
        }
    }
</script>

<template>
    <section>
        <p class="eyebrow">STAFF PORTAL</p>
        <h1>Change your temporary password</h1>
        <p class="auth-intro">Set a personal password to continue to your school workspace.</p>
        <form
            class="auth-form"
            @submit.prevent="changePassword"
        >
            <PasswordField
                v-model="password"
                label="New password"
                autocomplete="new-password"
            />
            <PasswordField
                v-model="confirmation"
                label="Confirm new password"
                autocomplete="new-password"
            />
            <small>Use at least 10 characters, including a letter and a number.</small>
            <p
                v-if="error"
                class="form-error"
                role="alert"
            >
                {{ error }}
            </p>
            <button
                class="button primary auth-submit"
                type="submit"
                :disabled="busy"
            >
                {{ busy ? 'Please wait…' : 'Change password and continue' }}
            </button>
            <button
                class="button secondary"
                type="button"
                :disabled="busy"
                @click="signOut"
            >
                Sign out
            </button>
        </form>
    </section>
</template>

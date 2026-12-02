<script setup>
    import { computed, ref } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { auth, passwordError } from '../model/auth';
    import PasswordField from './PasswordField.vue';
    const route = useRoute();
    const router = useRouter();
    const password = ref('');
    const confirmation = ref('');
    const error = ref('');
    const busy = ref(false);
    const valid = computed(() => auth.validFlow('reset', route.query.token));
    async function submit() {
        error.value = passwordError(password.value, confirmation.value);
        if (error.value) {
            return;
        }
        busy.value = true;
        try {
            await auth.resetPassword(route.query.token, password.value);
            await router.replace('/auth/login?reset=1');
        } catch (issue) {
            error.value = issue.message;
        } finally {
            busy.value = false;
        }
    }
</script>
<template>
    <section>
        <p class="eyebrow">A FRESH START</p>
        <h1>Set a new password.</h1>
        <p class="auth-intro">Choose a password for this browser's demo account.</p>
        <form
            v-if="valid"
            class="auth-form"
            @submit.prevent="submit"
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
            <small>At least 10 characters, including a letter and a number.</small>
            <p
                v-if="error"
                class="form-error"
                role="alert"
            >
                {{ error }}
            </p>
            <button
                class="button primary auth-submit"
                :disabled="busy"
            >
                {{ busy ? 'Updating password…' : 'Update password' }}
            </button>
        </form>
        <div v-else>
            <p
                class="form-error"
                role="alert"
            >
                This reset link is invalid, expired or already used.
            </p>
            <RouterLink
                to="/auth/forgot-password"
                class="button primary"
            >
                Request a new link
            </RouterLink>
        </div>
    </section>
</template>

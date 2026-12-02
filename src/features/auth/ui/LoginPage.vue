<script setup>
    import { ref } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { apiAuthEnabled, auth, safeRedirect } from '../model/auth';
    import PasswordField from './PasswordField.vue';
    const route = useRoute();
    const router = useRouter();
    const email = ref('');
    const password = ref('');
    const error = ref('');
    const busy = ref(false);
    async function submit() {
        error.value = '';
        busy.value = true;
        try {
            await auth.login(email.value, password.value);
            await router.replace(safeRedirect(route.query.redirect));
        } catch (issue) {
            error.value = issue.message;
        } finally {
            busy.value = false;
        }
    }
    function fillDemo(role) {
        email.value = role === 'admin' ? 'admin@evergreen.school' : 'teacher@evergreen.school';
        password.value = role === 'admin' ? 'Evergreen2026!' : 'Teach2026!';
        error.value = '';
    }
</script>
<template>
    <section>
        <p class="eyebrow">STAFF PORTAL</p>
        <h1>Welcome back.</h1>
        <p class="auth-intro">Sign in to your school workspace.</p>
        <p
            v-if="route.query.reset"
            class="info-banner"
            role="status"
        >
            Password updated. Sign in with your new password.
        </p>
        <p
            v-if="route.query.verified"
            class="info-banner"
            role="status"
        >
            Email verified. Your demo teacher account is ready.
        </p>
        <form
            class="auth-form"
            @submit.prevent="submit"
        >
            <label class="auth-field">
                Email address
                <input
                    v-model="email"
                    type="email"
                    autocomplete="username"
                    placeholder="School email address"
                    required
                />
            </label>
            <PasswordField v-model="password" />
            <RouterLink
                v-if="!apiAuthEnabled"
                to="/auth/forgot-password"
                class="auth-forgot"
            >
                Forgot password?
            </RouterLink>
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
                {{ busy ? 'Signing in…' : 'Sign in' }}
                <i class="pi pi-arrow-right" />
            </button>
        </form>
        <div
            v-if="!apiAuthEnabled"
            class="demo-login"
        >
            <span>Explore with a sample account</span>
            <div>
                <button
                    class="button secondary"
                    @click="fillDemo('admin')"
                >
                    Fill admin demo
                </button>
                <button
                    class="button secondary"
                    @click="fillDemo('teacher')"
                >
                    Fill teacher demo
                </button>
            </div>
            <small>Admin and teacher accounts have separate school permissions.</small>
        </div>
        <p
            v-if="!apiAuthEnabled"
            class="auth-bottom"
        >
            New staff member?
            <RouterLink to="/auth/register">Create a demo account</RouterLink>
        </p>
        <p
            v-else
            class="auth-bottom"
        >
            Need an account or a new password? Contact the school administrator.
        </p>
    </section>
</template>

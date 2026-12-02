<script setup>
    import { reactive, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import { auth, passwordError } from '../model/auth';
    import PasswordField from './PasswordField.vue';
    const router = useRouter();
    const form = reactive({ name: '', email: '', password: '', confirmation: '' });
    const error = ref('');
    const busy = ref(false);
    async function submit() {
        error.value = passwordError(form.password, form.confirmation);
        if (error.value) {
            return;
        }
        busy.value = true;
        try {
            await auth.register(form);
            await router.push('/auth/check-email?flow=verify');
        } catch (issue) {
            error.value = issue.message;
        } finally {
            busy.value = false;
        }
    }
</script>
<template>
    <section>
        <p class="eyebrow">JOIN YOUR SCHOOL WORKSPACE</p>
        <h1>Create your account.</h1>
        <p class="auth-intro">
            Demo staff accounts are created with the teacher role. Administrator access is managed
            by the school.
        </p>
        <form
            class="auth-form"
            @submit.prevent="submit"
        >
            <label class="auth-field">
                Full name
                <input
                    v-model.trim="form.name"
                    autocomplete="name"
                    required
                    maxlength="80"
                />
            </label>
            <label class="auth-field">
                Email address
                <input
                    v-model="form.email"
                    type="email"
                    autocomplete="email"
                    required
                />
            </label>
            <PasswordField
                v-model="form.password"
                autocomplete="new-password"
            />
            <PasswordField
                v-model="form.confirmation"
                label="Confirm password"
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
                {{ busy ? 'Creating account…' : 'Create teacher account' }}
            </button>
        </form>
        <p class="auth-bottom">
            Already have an account?
            <RouterLink to="/auth/login">Sign in</RouterLink>
        </p>
    </section>
</template>

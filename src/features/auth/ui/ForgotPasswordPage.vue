<script setup>
    import { ref } from 'vue';
    import { useRouter } from 'vue-router';
    import { auth } from '../model/auth';
    const email = ref('');
    const router = useRouter();
    const error = ref('');
    function submit() {
        try {
            auth.requestReset(email.value);
            router.push('/auth/check-email?flow=reset');
        } catch {
            error.value = 'Unable to prepare password recovery. Please try again.';
        }
    }
</script>
<template>
    <section>
        <p class="eyebrow">ACCOUNT RECOVERY</p>
        <h1>Forgot your password?</h1>
        <p class="auth-intro">
            Enter your staff email and we'll prepare a demo password reset link.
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
                    autocomplete="email"
                    required
                />
            </label>
            <p
                v-if="error"
                class="form-error"
                role="alert"
            >
                {{ error }}
            </p>
            <button class="button primary auth-submit">Request reset link</button>
        </form>
        <p class="auth-bottom"><RouterLink to="/auth/login">Back to sign in</RouterLink></p>
    </section>
</template>

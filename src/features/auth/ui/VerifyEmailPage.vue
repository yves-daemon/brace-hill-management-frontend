<script setup>
    import { ref } from 'vue';
    import { useRoute } from 'vue-router';
    import { auth } from '../model/auth';
    const route = useRoute();
    const verified = ref(false);
    const error = ref('');
    function verify() {
        try {
            auth.verify(route.query.token);
            verified.value = true;
        } catch (issue) {
            error.value = issue.message;
        }
    }
</script>
<template>
    <section>
        <span class="auth-success-icon">
            <i :class="['pi', verified ? 'pi-check' : 'pi-envelope']" />
        </span>
        <p class="eyebrow">EMAIL VERIFICATION</p>
        <h1>{{ verified ? 'You’re all set.' : 'Confirm your email.' }}</h1>
        <p class="auth-intro">
            {{
                verified
                    ? 'Your demo teacher account is ready. Sign in to your workspace.'
                    : 'Activate your account to join the school workspace.'
            }}
        </p>
        <RouterLink
            v-if="verified"
            to="/auth/login?verified=1"
            class="button primary auth-submit"
        >
            Continue to sign in
        </RouterLink>
        <button
            v-else-if="!error"
            class="button primary auth-submit"
            @click="verify"
        >
            Verify demo email
        </button>
        <template v-else>
            <p
                class="form-error"
                role="alert"
            >
                {{ error }}
            </p>
            <RouterLink
                to="/auth/check-email?flow=verify"
                class="button secondary"
            >
                Request a fresh verification link
            </RouterLink>
        </template>
    </section>
</template>

<script setup>
    import { computed, ref } from 'vue';
    import { useRoute } from 'vue-router';
    import { auth } from '../model/auth';
    const route = useRoute();
    const flow = ref(auth.flow());
    const error = ref('');
    const verifying = computed(() => route.query.flow === 'verify');
    const demoLink = computed(() =>
        flow.value && flow.value.type === (verifying.value ? 'verify' : 'reset')
            ? `/auth/${verifying.value ? 'verify-email' : 'reset-password'}?token=${flow.value.token}`
            : null
    );
    function resend() {
        try {
            flow.value = auth.resendVerification();
            error.value = '';
        } catch (issue) {
            error.value = issue.message;
        }
    }
</script>
<template>
    <section>
        <span class="auth-success-icon"><i class="pi pi-envelope" /></span>
        <p class="eyebrow">{{ verifying ? 'ONE MORE STEP' : 'PASSWORD RECOVERY' }}</p>
        <h1>{{ verifying ? 'Verify your email.' : 'Check your email.' }}</h1>
        <p class="auth-intro">
            {{
                verifying
                    ? 'Verify your email to activate your demo teacher account.'
                    : 'If an account exists for that address, a reset link is ready.'
            }}
        </p>
        <div class="auth-demo-panel">
            <strong>Preview the email step</strong>
            <p>
                This frontend demo does not send emails. Use the local link below to continue. Links
                expire after 15 minutes and work once.
            </p>
            <RouterLink
                v-if="demoLink"
                :to="demoLink"
                class="button primary"
            >
                {{ verifying ? 'Open demo verification link' : 'Open demo reset link' }}
            </RouterLink>
            <p v-else>No local link is available. Check the address or try a sample account.</p>
        </div>
        <button
            v-if="verifying"
            class="text-button"
            @click="resend"
        >
            Generate a fresh verification link
        </button>
        <p
            v-if="error"
            class="form-error"
            role="alert"
        >
            {{ error }}
        </p>
        <p class="auth-bottom">
            <RouterLink :to="verifying ? '/auth/register' : '/auth/forgot-password'">
                {{ verifying ? 'Use another email' : 'Try another email' }}
            </RouterLink>
            ·
            <RouterLink to="/auth/login">Back to sign in</RouterLink>
        </p>
    </section>
</template>

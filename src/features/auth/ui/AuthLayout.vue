<script setup>
    import { apiAuthEnabled } from '../model/auth';
</script>

<template>
    <div class="auth-shell">
        <main class="auth-main">
            <img
                class="auth-crest"
                src="/images/brace-hill-crest.png"
                width="96"
                height="96"
                alt="Brace Hill Academy crest"
            />
            <div class="auth-card"><RouterView /></div>
            <p v-if="!apiAuthEnabled" class="auth-demo-note">
                <i class="pi pi-info-circle" />
                Local demo authentication. No email is sent. Use sample credentials only.
            </p>
        </main>
    </div>
</template>


<script setup>
    import { auth } from '@/features/auth/model/auth';
</script>
<template>
    <header class="public-header">
        <div class="brand">
            <span class="brand-mark"><i class="pi pi-graduation-cap" /></span>
            <span>Brace Hill Academy</span>
        </div>
        <nav class="public-navigation" aria-label="School website">
            <RouterLink
                :to="auth.isAuthenticated.value ? '/dashboard' : '/auth/login'"
                class="button primary"
            >
                Staff portal
                <i class="pi pi-arrow-up-right" />
            </RouterLink>
        </nav>
    </header>
</template>

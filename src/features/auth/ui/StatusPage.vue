<script setup>
    import { useRoute } from 'vue-router';
    const route = useRoute();
</script>
<template>
    <section>
        <span class="auth-success-icon"><i class="pi pi-lock" /></span>
        <p class="eyebrow">{{ route.meta.denied ? 'ACCESS RESTRICTED' : 'PAGE NOT FOUND' }}</p>
        <h1>
            {{
                route.meta.denied ? 'This page needs admin access.' : 'Let’s get you back on track.'
            }}
        </h1>
        <p class="auth-intro">
            {{
                route.meta.denied
                    ? 'Your teacher account cannot access this area. Contact your school administrator if you need help.'
                    : 'The page you’re looking for has moved or does not exist.'
            }}
        </p>
        <RouterLink
            to="/dashboard"
            class="button primary"
        >
            Go to workspace
        </RouterLink>
    </section>
</template>

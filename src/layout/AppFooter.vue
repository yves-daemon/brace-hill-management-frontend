<script setup>
    import { apiAuthEnabled } from '@/features/auth/model/auth';
</script>

<template>
    <footer>
        Brace Hill Academy
        <span>Thoughtfully connected. Better managed.</span>
        <span v-if="!apiAuthEnabled">Demo data · Local browser storage</span>
    </footer>
</template>

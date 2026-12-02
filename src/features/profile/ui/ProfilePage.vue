<script setup>
    import { computed, reactive, ref } from 'vue';
    import { auth } from '@/features/auth/model/auth';
    const saved = auth.profile();
    const form = reactive({
        name: auth.user.value.name,
        phone: saved.phone || '',
        bio: saved.bio || ''
    });
    const error = ref('');
    const success = ref('');
    const initials = computed(() =>
        (auth.user.value?.name || '')
            .split(/\s+/)
            .map((part) => part[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()
    );
    async function save() {
        try {
            await auth.updateProfile(form);
            error.value = '';
            success.value = 'Your profile has been updated.';
        } catch (issue) {
            error.value = issue.message;
            success.value = '';
        }
    }
</script>
<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">YOUR ACCOUNT</p>
                <h1>My profile</h1>
                <p class="subtitle">Manage your personal details and see your school access.</p>
            </div>
        </div>
        <div class="profile-page-grid">
            <aside class="panel settings-panel profile-summary">
                <span class="avatar profile-large-avatar">{{ initials }}</span>
                <h2>{{ auth.user.value?.name }}</h2>
                <p>{{ auth.user.value.email }}</p>
                <span class="badge success">
                    {{ auth.user.value.role === 'admin' ? 'School administrator' : 'Teacher' }}
                </span>
                <p class="helper">
                    Brace Hill Academy
                    <br />
                    Staff workspace
                </p>
                <RouterLink
                    to="/"
                    class="text-button"
                >
                    Visit school website
                    <i class="pi pi-arrow-up-right" />
                </RouterLink>
            </aside>
            <section class="panel settings-panel">
                <h2>Personal information</h2>
                <p class="helper">
                    Changes are saved to your local demo profile. Email and permissions are managed
                    by the school.
                </p>
                <form @submit.prevent="save">
                    <div class="form-grid">
                        <label>
                            Full name
                            <input
                                v-model.trim="form.name"
                                autocomplete="name"
                                required
                                maxlength="80"
                            />
                        </label>
                        <label>
                            Phone number
                            <input
                                v-model.trim="form.phone"
                                type="tel"
                                autocomplete="tel"
                                maxlength="30"
                            />
                        </label>
                        <label>
                            Email address
                            <input
                                :value="auth.user.value.email"
                                type="email"
                                readonly
                            />
                        </label>
                        <label>
                            Account role
                            <input
                                :value="
                                    auth.user.value.role === 'admin' ? 'Administrator' : 'Teacher'
                                "
                                readonly
                            />
                        </label>
                        <label class="full-width">
                            About me
                            <textarea
                                v-model.trim="form.bio"
                                rows="4"
                                maxlength="500"
                                placeholder="A short introduction…"
                            />
                        </label>
                    </div>
                    <p
                        v-if="error"
                        class="form-error"
                        role="alert"
                    >
                        {{ error }}
                    </p>
                    <p
                        v-if="success"
                        class="info-banner profile-feedback"
                        role="status"
                    >
                        {{ success }}
                    </p>
                    <div class="modal-actions">
                        <button class="button primary">Save profile</button>
                    </div>
                </form>
            </section>
        </div>
    </section>
</template>

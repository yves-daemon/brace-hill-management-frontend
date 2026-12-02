<script setup>
    import { onMounted, reactive, ref } from 'vue';
    import { auth, passwordError } from '../model/auth';

    const accounts = ref([]);
    const form = reactive({ name: '', email: '', password: '', role: 'teacher' });
    const loading = ref(true);
    const saving = ref(false);
    const error = ref('');
    const success = ref('');

    onMounted(async () => {
        try {
            accounts.value = await auth.listUsers();
        } catch (issue) {
            error.value = issue.message;
        } finally {
            loading.value = false;
        }
    });

    async function save() {
        success.value = '';
        error.value = form.role === 'admin' ? passwordError(form.password, form.password) : '';
        if (error.value || saving.value) return;
        saving.value = true;
        try {
            const { name, email, password, role } = form;
            accounts.value.push(
                await auth.createUser({
                    name,
                    email,
                    role,
                    ...(role === 'admin' && { password })
                })
            );
            Object.assign(form, { name: '', email: '', password: '', role: 'teacher' });
            success.value = 'Staff account created.';
        } catch (issue) {
            error.value = issue.message;
        } finally {
            saving.value = false;
        }
    }
</script>

<template>
    <section>
        <div class="page-heading">
            <div>
                <p class="eyebrow">ADMINISTRATION</p>
                <h1>Staff accounts</h1>
                <p class="subtitle">Create sign-in accounts for teachers and administrators.</p>
            </div>
        </div>
        <div class="academic-page-grid">
            <section class="panel settings-panel">
                <h2>Staff directory</h2>
                <p
                    v-if="loading"
                    role="status"
                >
                    Loading accounts…
                </p>
                <div
                    v-else
                    class="table-scroll"
                >
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="account in accounts"
                                :key="account.id"
                            >
                                <td>{{ account.name }}</td>
                                <td>{{ account.email }}</td>
                                <td>{{ account.role }}</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </section>
            <form
                class="panel settings-panel"
                @submit.prevent="save"
            >
                <h2>Create staff account</h2>
                <div class="form-grid">
                    <label>
                        Full name
                        <input
                            v-model="form.name"
                            maxlength="80"
                            required
                        />
                    </label>
                    <label>
                        School email
                        <input
                            v-model="form.email"
                            type="email"
                            maxlength="254"
                            required
                        />
                    </label>
                    <label>
                        Role
                        <select v-model="form.role">
                            <option value="teacher">Teacher</option>
                            <option value="admin">Administrator</option>
                        </select>
                    </label>
                    <label v-if="form.role === 'admin'">
                        Initial password
                        <input
                            v-model="form.password"
                            type="password"
                            autocomplete="new-password"
                            minlength="10"
                            maxlength="72"
                            required
                        />
                    </label>
                </div>
                <p
                    v-if="form.role === 'teacher'"
                    class="helper"
                >
                    Teacher accounts use the initial password configured on the server.
                </p>
                <p
                    v-if="error"
                    class="form-error"
                    role="alert"
                >
                    {{ error }}
                </p>
                <p
                    v-if="success"
                    class="helper"
                    role="status"
                >
                    {{ success }}
                </p>
                <div class="modal-actions">
                    <button
                        type="submit"
                        :disabled="saving"
                        class="button primary"
                    >
                        Create account
                    </button>
                </div>
            </form>
        </div>
    </section>
</template>

import { computed, ref } from 'vue';
import { school } from '@/shared/model/school';
import { apiFetch, getSessionToken, setSessionToken } from '@/shared/api';

const user = ref(null);
let restoration;

function setUser(account) {
    user.value = account;
    school.role = account?.role || 'guest';
    school.userName = account?.name || '';
    school.userEmail = account?.email || '';
    school.teacherName = account?.name || '';
}

async function request(path, { method = 'GET', body } = {}) {
    let response;
    try {
        response = await apiFetch(`auth${path}`, {
            method,
            signal: AbortSignal.timeout(8000),
            ...(method !== 'GET' && {
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body || {})
            })
        });
    } catch {
        throw new Error('Could not reach the school sign-in server.');
    }
    if (response.status === 204) return null;
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
        const error = new Error(
            data?.message || 'The school sign-in server did not respond as expected.'
        );
        error.status = response.status;
        throw error;
    }
    return data;
}

export const apiAuth = {
    user: computed(() => user.value),
    isAuthenticated: computed(() => Boolean(user.value)),
    async restore() {
        if (!getSessionToken()) {
            setUser(null);
            return;
        }
        restoration ||= request('/me')
            .then(({ user: account }) => setUser(account))
            .catch((error) => {
                setUser(null);
                if (error.status === 401) setSessionToken(null);
            })
            .finally(() => {
                restoration = undefined;
            });
        await restoration;
    },
    async login(email, password) {
        const { user: account, token } = await request('/login', {
            method: 'POST',
            body: { email, password }
        });
        setSessionToken(token);
        setUser(account);
    },
    async logout() {
        await request('/logout', { method: 'POST' });
        setSessionToken(null);
        setUser(null);
        school.notice = '';
    },
    async changePassword(password) {
        const { user: account, token } = await request('/change-password', {
            method: 'POST',
            body: { password }
        });
        setSessionToken(token);
        setUser(account);
    },
    profile() {
        return user.value || {};
    },
    async updateProfile(form) {
        const { user: account } = await request('/me', { method: 'PATCH', body: { ...form } });
        setUser(account);
    },
    async listUsers() {
        const { users } = await request('/users');
        return users;
    },
    async createUser(form) {
        const { user: account } = await request('/users', { method: 'POST', body: { ...form } });
        return account;
    }
};

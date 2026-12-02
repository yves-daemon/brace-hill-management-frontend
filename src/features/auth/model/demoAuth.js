import { computed, reactive } from 'vue';
import { school } from '@/shared/model/school';

const sessionKey = 'evergreen-auth-session';
const accountsKey = 'evergreen-demo-accounts';
const flowKey = 'evergreen-demo-auth-flow';
function read(storage, key, fallback) {
    try {
        return JSON.parse(storage.getItem(key)) || fallback;
    } catch {
        return fallback;
    }
}
const demoMode = import.meta.env.SSR || import.meta.env.VITE_AUTH_MODE === 'demo';
const state = reactive({ user: demoMode ? read(sessionStorage, sessionKey, null) : null });
const demos = [
    {
        email: 'admin@evergreen.school',
        password: 'Evergreen2026!',
        role: 'admin',
        name: 'Alex Morgan'
    },
    {
        email: 'teacher@evergreen.school',
        password: 'Teach2026!',
        role: 'teacher',
        name: 'Sarah Owusu'
    }
];
function persist(user) {
    state.user = user;
    if (user) {
        sessionStorage.setItem(sessionKey, JSON.stringify(user));
        school.role = user.role;
        school.userName = user.name;
        school.userEmail = user.email;
        school.teacherName = user.teacherIdentity || user.name;
    } else {
        sessionStorage.removeItem(sessionKey);
        school.role = 'admin';
        school.userName = 'Alex Morgan';
        school.userEmail = '';
        school.notice = '';
    }
}
if (state.user) {
    school.role = state.user.role;
    school.userName = state.user.name;
    school.userEmail = state.user.email;
    school.teacherName = state.user.teacherIdentity || state.user.name;
}
export const auth = {
    user: computed(() => state.user),
    isAuthenticated: computed(() => Boolean(state.user)),
    async login(email, password) {
        const normalized = email.trim().toLowerCase();
        const accounts = read(localStorage, accountsKey, []);
        const local = accounts.find((account) => account.email === normalized);
        let account;
        if (local) {
            if ((await digest(password, local.salt)) !== local.hash) {
                throw new Error('Email or password is incorrect.');
            }
            if (!local.verified) {
                throw new Error('Verify your demo email before signing in.');
            }
            account = local;
        } else {
            account = demos.find((demo) => demo.email === normalized && demo.password === password);
        }
        if (!account) {
            throw new Error('Email or password is incorrect.');
        }
        persist({
            email: account.email,
            role: account.role,
            name: read(localStorage, 'evergreen-profiles', {})[account.email]?.name || account.name,
            teacherIdentity: account.name,
            isDemo: demos.some((demo) => demo.email === account.email)
        });
    },
    logout() {
        persist(null);
    },
    profile() {
        return read(localStorage, 'evergreen-profiles', {})[state.user?.email] || {};
    },
    updateProfile({ name, phone, bio }) {
        if (!state.user) {
            throw new Error('Sign in to update your profile.');
        }
        if (!name.trim() || name.length > 80) {
            throw new Error('Enter a name of 1 to 80 characters.');
        }
        const profiles = read(localStorage, 'evergreen-profiles', {});
        profiles[state.user.email] = { name: name.trim(), phone, bio };
        localStorage.setItem('evergreen-profiles', JSON.stringify(profiles));
        persist({
            ...state.user,
            teacherIdentity: state.user.teacherIdentity || state.user.name,
            name: name.trim()
        });
    },
    async register({ name, email, password }) {
        const normalized = email.trim().toLowerCase();
        const accounts = read(localStorage, accountsKey, []);
        if (
            accounts.some((account) => account.email === normalized) ||
            demos.some((demo) => demo.email === normalized)
        ) {
            throw new Error('An account already exists for this email. Please sign in.');
        }
        const salt = crypto.randomUUID();
        accounts.push({
            email: normalized,
            name: name.trim(),
            salt,
            hash: await digest(password, salt),
            role: 'teacher',
            verified: false
        });
        localStorage.setItem(accountsKey, JSON.stringify(accounts));
        return createFlow('verify', normalized);
    },
    requestReset(email) {
        const normalized = email.trim().toLowerCase();
        const exists =
            demos.some((demo) => demo.email === normalized) ||
            read(localStorage, accountsKey, []).some((account) => account.email === normalized);
        sessionStorage.removeItem(flowKey);
        if (exists) {
            createFlow('reset', normalized);
        }
    },
    flow() {
        return read(sessionStorage, flowKey, null);
    },
    validFlow(type, token) {
        const flow = this.flow();
        return Boolean(
            flow && flow.type === type && flow.token === token && flow.expires > Date.now()
        );
    },
    verify(token) {
        if (!this.validFlow('verify', token)) {
            throw new Error('This verification link is invalid or expired.');
        }
        const flow = this.flow();
        const accounts = read(localStorage, accountsKey, []);
        const account = accounts.find((item) => item.email === flow.email);
        if (!account) {
            throw new Error('Account not found. Create a new demo account.');
        }
        account.verified = true;
        localStorage.setItem(accountsKey, JSON.stringify(accounts));
        sessionStorage.removeItem(flowKey);
    },
    resendVerification() {
        const flow = this.flow();
        if (!flow || flow.type !== 'verify') {
            throw new Error('Create an account to start email verification.');
        }
        return createFlow('verify', flow.email);
    },
    async resetPassword(token, password) {
        if (!this.validFlow('reset', token)) {
            throw new Error('This reset link is invalid or expired. Request another link.');
        }
        const flow = this.flow();
        const accounts = read(localStorage, accountsKey, []);
        let account = accounts.find((item) => item.email === flow.email);
        if (!account) {
            const demo = demos.find((item) => item.email === flow.email);
            if (!demo) {
                throw new Error('Account not found.');
            }
            account = { email: demo.email, role: demo.role, name: demo.name, verified: true };
            accounts.push(account);
        }
        account.salt = crypto.randomUUID();
        account.hash = await digest(password, account.salt);
        localStorage.setItem(accountsKey, JSON.stringify(accounts));
        sessionStorage.removeItem(flowKey);
        persist(null);
    }
};
function createFlow(type, email) {
    const flow = { type, email, token: crypto.randomUUID(), expires: Date.now() + 15 * 60 * 1000 };
    sessionStorage.setItem(flowKey, JSON.stringify(flow));
    return flow;
}
async function digest(password, salt) {
    const key = await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(password),
        'PBKDF2',
        false,
        ['deriveBits']
    );
    const bytes = await crypto.subtle.deriveBits(
        {
            name: 'PBKDF2',
            salt: new TextEncoder().encode(salt),
            iterations: 100000,
            hash: 'SHA-256'
        },
        key,
        256
    );
    return [...new Uint8Array(bytes)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}
export function passwordError(password, confirmation) {
    if (password.length < 10) {
        return 'Use at least 10 characters.';
    }
    if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
        return 'Include at least one letter and one number.';
    }
    if (password !== confirmation) {
        return 'Passwords do not match.';
    }
    return '';
}
export function safeRedirect(value) {
    return typeof value === 'string' &&
        value.startsWith('/') &&
        !value.startsWith('//') &&
        !value.includes('\\') &&
        !value.startsWith('/auth') &&
        value !== '/'
        ? value
        : '/dashboard';
}

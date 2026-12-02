const base = import.meta.env.VITE_AUTH_API_URL.trim().replace(/\/+$/, '');
const sessionKey = 'brace-hill-session';

export function apiUrl(path) {
    return `${base}/api/${path}`;
}

export function getSessionToken() {
    return localStorage.getItem(sessionKey);
}

export function setSessionToken(token) {
    if (token) localStorage.setItem(sessionKey, token);
    else localStorage.removeItem(sessionKey);
}

export function apiFetch(path, options = {}) {
    const headers = new Headers(options.headers);
    const token = getSessionToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
    return fetch(apiUrl(path), { ...options, headers, credentials: 'omit' });
}

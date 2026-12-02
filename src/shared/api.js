const base = import.meta.env.VITE_AUTH_API_URL.trim().replace(/\/+$/, '');

export function apiUrl(path) {
    return `${base}/api/${path}`;
}

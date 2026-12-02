import { computed, ref } from 'vue';
import { resolveTheme } from './themePreference';

const storageKey = 'brace-hill-color-mode';
function savedPreference() {
    try {
        return localStorage.getItem(storageKey);
    } catch {
        return null;
    }
}
const mode = ref(resolveTheme(savedPreference()));
let initialized = false;
function apply() {
    document.documentElement.dataset.theme = mode.value;
}
function storageChanged(event) {
    if (event.key === storageKey || event.key === null) {
        mode.value = resolveTheme(savedPreference());
        apply();
    }
}
export function initializeTheme() {
    if (initialized) {
        return;
    }
    initialized = true;
    apply();
    window.addEventListener('storage', storageChanged);
}
export function useTheme() {
    function toggleTheme() {
        mode.value = mode.value === 'dark' ? 'light' : 'dark';
        apply();
        try {
            localStorage.setItem(storageKey, mode.value);
        } catch {
            // Keep the selected mode for this session when browser storage is unavailable.
        }
    }
    return {
        mode: computed(() => mode.value),
        isDark: computed(() => mode.value === 'dark'),
        toggleTheme
    };
}
if (import.meta.hot) {
    import.meta.hot.dispose(() => {
        window.removeEventListener('storage', storageChanged);
    });
}

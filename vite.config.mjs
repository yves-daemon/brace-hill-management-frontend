import { fileURLToPath, URL } from 'node:url';

import { PrimeVueResolver } from '@primevue/auto-import-resolver';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import Components from 'unplugin-vue-components/vite';
import { defineConfig, loadEnv } from 'vite';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
    const { VITE_AUTH_API_URL } = loadEnv(mode, process.cwd(), 'VITE_');
    try {
        const base = new URL(VITE_AUTH_API_URL);
        if (!['http:', 'https:'].includes(base.protocol) || base.pathname !== '/' ||
            base.search || base.hash || base.username || base.password) throw new Error();
    } catch {
        throw new Error('Set VITE_AUTH_API_URL to the backend origin, for example http://127.0.0.1:5000.');
    }
    return {
        server: {
            host: '127.0.0.1'
        },
        optimizeDeps: {
            noDiscovery: true
        },
        plugins: [
            vue(),
            tailwindcss(),
            Components({
                resolvers: [PrimeVueResolver()]
            })
        ],
        resolve: {
            alias: {
                '@': fileURLToPath(new URL('./src', import.meta.url))
            }
        },
        css: {
            preprocessorOptions: {
                scss: {
                    api: 'modern-compiler'
                }
            }
        }
    };
});

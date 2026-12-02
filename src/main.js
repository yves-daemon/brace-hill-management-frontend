import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import { initializeTheme } from './shared/model/theme';
import 'primeicons/primeicons.css';
import './shared/styles/theme.css';
import './shared/styles/platform.css';
import '@/shared/styles/auth.css';
import '@/shared/styles/landing.css';

initializeTheme();
createApp(App).use(router).mount('#app');

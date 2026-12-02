import { auth as demoAuth } from './demoAuth';
import { apiAuth } from './apiAuth';

export { passwordError, safeRedirect } from './demoAuth';

export const apiAuthEnabled = !import.meta.env.SSR && import.meta.env.VITE_AUTH_MODE !== 'demo';
export const auth = apiAuthEnabled ? apiAuth : demoAuth;

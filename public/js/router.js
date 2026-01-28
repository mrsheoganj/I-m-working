import { renderPublic } from './ui-public.js';
import { renderAdmin, renderLogin } from './ui-admin.js';
import { getState } from './state.js';

export function initRouter() {
    window.addEventListener('hashchange', handleRoute);
    handleRoute(); // Initial load
}

export function navigate(hash) {
    window.location.hash = hash;
}

export function handleRoute() {
    const hash = window.location.hash;
    const app = document.getElementById('app');
    const state = getState();

    // If auth hasn't determined user status yet, show loading
    // We only block rendering for protected routes or if we want to ensure "user" state is known everywhere.
    // For public site, maybe we don't care? But public site might show "Edit" buttons if logged in.
    // So better to wait.
    if (!state.authReady) {
        app.innerHTML = '<div class="flex items-center justify-center h-screen bg-slate-900 text-slate-400 font-sans">Loading...</div>';
        return;
    }

    // Hidden admin route
    if (hash.startsWith('#pkadmin') || hash.startsWith('#admin')) {
        if (!state.user) {
            console.log("Redirecting to login because no user");
            window.location.hash = '#login';
            return;
        }
        renderAdmin(app, hash);
    } else if (hash === '#login') {
        if (state.user) {
            window.location.hash = '#pkadmin'; // Default to pkadmin
            return;
        }
        renderLogin(app);
    } else {
        // Default to public site
        renderPublic(app);
    }
}

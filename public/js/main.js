import { initFirebase } from './firebase-config.js';
import { initAuth } from './auth.js';
import { initRouter, handleRoute } from './router.js';
import { subscribe } from './state.js';

async function main() {
    console.log("Starting app...");

    // Initialize services
    await initFirebase();
    initAuth();

    // Import DB dynamically to avoid circular deps if needed,
    // but better just import top level and call init
    const { initDb } = await import('./db.js');
    initDb();

    // Initialize Router
    initRouter();

    // Listen to state changes to update UI when data arrives or auth changes
    subscribe((state) => {
        // console.log("State updated:", state);
        // Re-render the current view with new state
        handleRoute();
    });
}

document.addEventListener('DOMContentLoaded', main);

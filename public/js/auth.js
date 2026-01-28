import { auth } from './firebase-config.js';
import { setState, getState } from './state.js';

export function initAuth() {
    const { onAuthStateChanged } = window.firebaseModules;

    if (auth) {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                console.log("User signed in:", user.email);
                setState({ user: user, authReady: true });
            } else {
                console.log("User signed out");
                setState({ user: null, authReady: true });
            }
        });
    } else {
        // Demo mode: Check localStorage for fake session
        const demoUser = localStorage.getItem('demo_user');
        if (demoUser) {
            setState({ user: JSON.parse(demoUser), authReady: true });
        } else {
            setState({ authReady: true });
        }
    }
}

export async function login(email, password) {
    const { signInWithEmailAndPassword } = window.firebaseModules;

    if (auth) {
        try {
            await signInWithEmailAndPassword(auth, email, password);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    } else {
        // Demo Login
        if (email === 'admin@example.com' && password === 'password') {
            const user = { email: 'admin@example.com', uid: 'demo123', isAnonymous: false };
            localStorage.setItem('demo_user', JSON.stringify(user));
            setState({ user });
            return { success: true };
        } else {
            return { success: false, error: 'Invalid demo credentials (use admin@example.com / password)' };
        }
    }
}

export async function logout() {
    const { signOut } = window.firebaseModules;

    if (auth) {
        await signOut(auth);
    } else {
        localStorage.removeItem('demo_user');
        setState({ user: null });
    }
    // Refresh page to clear state cleanly or just route
    window.location.hash = '';
}

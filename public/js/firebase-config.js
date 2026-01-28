// public/js/firebase-config.js

// CONFIGURATION: Replace this object with your own Firebase project configuration
// You can find this in your Firebase Console -> Project Settings -> General -> Your apps
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_SENDER_ID",
    appId: "YOUR_APP_ID"
};

let app;
let auth;
let db;

export async function initFirebase() {
    const { initializeApp, getAuth, getFirestore } = window.firebaseModules;

    try {
        // Check if config is still default placeholders
        if (firebaseConfig.apiKey === "YOUR_API_KEY") {
            console.warn("Firebase config is missing. App will run in DEMO MODE.");
            return false;
        }

        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);

        console.log("Firebase initialized successfully");
        return true;
    } catch (error) {
        console.error("Error initializing Firebase:", error);
        return false;
    }
}

export { app, auth, db };

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBKI1fMyefIcFhH-PxUpXEuGRzPnL1eGJc",
  authDomain: "pkdesign-2026.firebaseapp.com",
  projectId: "pkdesign-2026",
  storageBucket: "pkdesign-2026.firebasestorage.app",
  messagingSenderId: "815625733208",
  appId: "1:815625733208:web:686a3f99c5d69e7950362d",
  measurementId: "G-LYJZQXQE19"
};

let app, auth, db, storage, analytics;

export async function initFirebase() {
    // Wait for the window.firebaseModules to be available (loaded from index.html)
    if (!window.firebaseModules) {
        console.error("Firebase modules not loaded from index.html");
        return;
    }

    const { initializeApp, getAuth, getFirestore, getStorage, getAnalytics } = window.firebaseModules;

    try {
        app = initializeApp(firebaseConfig);
        auth = getAuth(app);
        db = getFirestore(app);
        storage = getStorage(app);
        analytics = getAnalytics(app);
        console.log("Firebase initialized successfully");
    } catch (error) {
        console.error("Error initializing Firebase:", error);
        // Fallback to nulls, app handles this as "Demo Mode" check failure or explicit error
    }
}

export { app, auth, db, storage, analytics };

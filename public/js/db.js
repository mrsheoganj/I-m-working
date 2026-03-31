import { db, storage } from './firebase-config.js';
import { setState } from './state.js';
import { generateId } from './utils.js';

// Demo Data (Fallback)
const demoData = {
    siteContent: {
        heroTitle: "Creative Developer",
        heroSubtitle: "Building digital experiences that matter.",
        ctaText: "View Work",
        ctaLink: "#portfolio",
        aboutText: "I am a passionate developer with a keen eye for design. I build clean, accessible, and performant web applications.",
        aboutImageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&auto=format&fit=crop&q=60",
        stats: [
            { label: "Years Experience", value: "5+" },
            { label: "Projects Completed", value: "50+" },
            { label: "Happy Clients", value: "30+" }
        ],
        socials: {
            twitter: "https://twitter.com",
            linkedin: "https://linkedin.com",
            email: "hello@example.com"
        }
    },
    projects: [
        { id: '1', title: 'E-Commerce Platform', description: 'A full-featured online store.', imageUrl: 'https://images.unsplash.com/photo-1557821552-17105176677c?w=800&auto=format&fit=crop&q=60', toolsUsed: 'Next.js, Stripe', category: 'Web App', order: 1 },
        { id: '2', title: 'Portfolio Site', description: 'Minimalist personal website.', imageUrl: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60', toolsUsed: 'HTML, CSS', category: 'Website', order: 2 },
    ],
    gallery: [
        { id: '1', title: 'Mountain View', imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&auto=format&fit=crop&q=60', category: 'Nature', order: 1 },
        { id: '2', title: 'City Lights', imageUrl: 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=800&auto=format&fit=crop&q=60', category: 'Urban', order: 2 },
    ],
    messages: []
};

export function initDb() {
    const { onSnapshot, doc, collection, query, orderBy } = window.firebaseModules;

    if (db) {
        // Subscribe to Site Content
        onSnapshot(doc(db, "siteContent", "general"), (doc) => {
            if (doc.exists()) {
                setState({ siteContent: doc.data(), isLoading: false });
            } else {
                // Initialize if missing (first run)
                // We won't auto-create here to avoid permission errors if rules are strict
                console.log("No site content found.");
                setState({ siteContent: null, isLoading: false });
            }
        }, (error) => {
            console.error("Error fetching site content:", error);
            // Fallback to demo data on permission error to ensure site is visible
            setState({ siteContent: demoData.siteContent, isLoading: false });
        });

        // Subscribe to Projects
        const qProjects = query(collection(db, "projects"), orderBy("createdAt", "desc"));
        onSnapshot(qProjects, (snapshot) => {
            const projects = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
            setState({ projects });
        }, (error) => {
            console.log("Error fetching projects (using demo):", error);
            setState({ projects: demoData.projects });
        });

        // Subscribe to Gallery
        const qGallery = query(collection(db, "gallery"), orderBy("createdAt", "desc"));
        onSnapshot(qGallery, (snapshot) => {
            const gallery = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
            setState({ gallery });
        }, (error) => {
            console.log("Error fetching gallery (using demo):", error);
            setState({ gallery: demoData.gallery });
        });

    } else {
        console.log("Running in Demo Mode (Using in-memory data)");
        setState({
            siteContent: demoData.siteContent,
            projects: demoData.projects,
            gallery: demoData.gallery,
            isLoading: false
        });
    }
}

// Helper to upload file
export async function uploadFile(file, path = 'uploads') {
    const { ref, uploadBytes, getDownloadURL } = window.firebaseModules;

    if (storage) {
        try {
            const storageRef = ref(storage, `${path}/${Date.now()}_${file.name}`);
            const snapshot = await uploadBytes(storageRef, file);
            const url = await getDownloadURL(snapshot.ref);
            return url;
        } catch (error) {
            console.error("Upload failed:", error);
            throw error;
        }
    } else {
        // Demo Mode: Create a temporary object URL
        console.log("Demo Mode: Simulating upload for", file.name);
        return URL.createObjectURL(file);
    }
}

// CRUD Operations

export async function updateSiteContent(data) {
    const { doc, setDoc } = window.firebaseModules;
    if (db) {
        await setDoc(doc(db, "siteContent", "general"), data, { merge: true });
    } else {
        demoData.siteContent = { ...demoData.siteContent, ...data };
        setState({ siteContent: demoData.siteContent });
    }
}

export async function addProject(project) {
    const { collection, addDoc, serverTimestamp } = window.firebaseModules;
    if (db) {
        await addDoc(collection(db, "projects"), {
            ...project,
            createdAt: serverTimestamp()
        });
    } else {
        const newProject = { ...project, id: generateId(), createdAt: new Date() };
        demoData.projects.unshift(newProject); // Add to top
        setState({ projects: [...demoData.projects] });
    }
}

export async function updateProject(id, data) {
    const { doc, updateDoc, serverTimestamp } = window.firebaseModules;
    if (db) {
        await updateDoc(doc(db, "projects", id), {
            ...data,
            updatedAt: serverTimestamp()
        });
    } else {
        const index = demoData.projects.findIndex(p => p.id === id);
        if (index !== -1) {
            demoData.projects[index] = { ...demoData.projects[index], ...data };
            setState({ projects: [...demoData.projects] });
        }
    }
}

export async function deleteProject(id) {
    const { doc, deleteDoc } = window.firebaseModules;
    if (db) {
        await deleteDoc(doc(db, "projects", id));
    } else {
        demoData.projects = demoData.projects.filter(p => p.id !== id);
        setState({ projects: [...demoData.projects] });
    }
}

export async function addGalleryImage(image) {
    const { collection, addDoc, serverTimestamp } = window.firebaseModules;
    if (db) {
        await addDoc(collection(db, "gallery"), {
            ...image,
            createdAt: serverTimestamp()
        });
    } else {
        const newImage = { ...image, id: generateId(), createdAt: new Date() };
        demoData.gallery.unshift(newImage);
        setState({ gallery: [...demoData.gallery] });
    }
}

export async function deleteGalleryImage(id) {
    const { doc, deleteDoc } = window.firebaseModules;
    if (db) {
        await deleteDoc(doc(db, "gallery", id));
    } else {
        demoData.gallery = demoData.gallery.filter(p => p.id !== id);
        setState({ gallery: [...demoData.gallery] });
    }
}

export async function submitContactForm(data) {
    const { collection, addDoc, serverTimestamp } = window.firebaseModules;
    if (db) {
        await addDoc(collection(db, "messages"), {
            ...data,
            timestamp: serverTimestamp(),
            isRead: false
        });
        return true;
    } else {
        console.log("Demo: Message submitted", data);
        demoData.messages.push({ ...data, id: generateId(), timestamp: new Date(), isRead: false });
        // We don't verify listeners here as this is public side
        return true;
    }
}

// Admin Message Handling
let unsubscribeMessages = null;

export function subscribeMessages(callback) {
    const { collection, query, orderBy, onSnapshot } = window.firebaseModules;

    if (db) {
        const q = query(collection(db, "messages"), orderBy("timestamp", "desc"));
        unsubscribeMessages = onSnapshot(q, (snapshot) => {
            const messages = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
            callback(messages);
        });
    } else {
        // Demo mode
        callback(demoData.messages);
        // No real subscription, so updates won't happen unless we fake them
    }
}

export function unsubscribeMessagesListener() {
    if (unsubscribeMessages) {
        unsubscribeMessages();
        unsubscribeMessages = null;
    }
}

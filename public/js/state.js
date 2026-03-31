const state = {
    user: null,
    authReady: false, // New flag to track if Auth has initialized
    siteContent: null,
    projects: [],
    gallery: [],
    categories: [],
    projectCategories: [],
    galleryCategories: [],
    isLoading: true,
    listeners: [],
};

export const getState = () => state;

export const setState = (newState) => {
    Object.assign(state, newState);
    notifyListeners();
};

export const subscribe = (listener) => {
    state.listeners.push(listener);
    return () => {
        state.listeners = state.listeners.filter(l => l !== listener);
    };
};

const notifyListeners = () => {
    state.listeners.forEach(listener => listener(state));
};

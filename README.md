# Portfolio Website (Vanilla JS + Firebase)

This is a complete rebuild of the portfolio website using **Vanilla HTML, CSS, and JavaScript**. It uses **Firebase** for the backend (Authentication and Database) and is designed to be hosted on **Firebase Hosting** (free tier).

## Features

- **Single Page Application (SPA)** feel using lightweight hash-based routing.
- **Admin Dashboard** (`/index.html#admin`) to manage content, projects, and gallery.
- **Public Site** (`/index.html`) with Hero, About, Gallery, Portfolio, and Contact sections.
- **Demo Mode**: Works out-of-the-box with in-memory data if Firebase is not configured.
- **Responsive Design**: Uses Tailwind CSS (via CDN) to match the original "Apple-style" aesthetic.

## Setup Instructions

### 1. Firebase Configuration

To make the data persistent and the login real, you need to connect your own Firebase project.

1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Create a new project.
3.  Enable **Authentication** (Email/Password provider).
4.  Enable **Firestore Database** (Create database in test mode or production mode).
5.  Go to Project Settings -> General -> "Your apps" -> Add Web App.
6.  Copy the `firebaseConfig` object.
7.  Open `public/js/firebase-config.js` and replace the placeholder object with your config.

### 2. Hosting

You can host this for free on Firebase Hosting or GitHub Pages.

**Firebase Hosting:**
1.  Install Firebase CLI: `npm install -g firebase-tools`
2.  Login: `firebase login`
3.  Initialize: `firebase init`
    - Select **Hosting**.
    - Select your project.
    - Public directory: `public`
    - Configure as a single-page app? **No** (It's an SPA but purely client-side hash routing, so standard serving is fine. If you say Yes, it creates a rewrite, which is also fine).
4.  Deploy: `firebase deploy`

**Local Testing:**
You can just serve the `public` folder with any static server.
- Python: `cd public && python3 -m http.server`
- VS Code: Use "Live Server" extension on `public/index.html`.

## Admin Access

1.  Navigate to `/#login` or click "Admin" in the footer/header.
2.  **Demo Mode:** Log in with `admin@example.com` / `password`.
3.  **Real Mode:** Create a user in your Firebase Auth console, or implement a signup form (currently only Login is provided for security).

## Customization

- **Styles**: `public/css/styles.css` contains the CSS variables for colors.
- **Content**: Edit the content directly via the Admin Dashboard.

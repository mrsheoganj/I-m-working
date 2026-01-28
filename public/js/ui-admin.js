import { getState } from './state.js';
import { formatDate, escapeHtml, generateId } from './utils.js';
import { login, logout } from './auth.js';
import { updateSiteContent, addProject, updateProject, deleteProject, addGalleryImage, deleteGalleryImage } from './db.js';

export function renderLogin(container) {
    container.innerHTML = `
        <div class="flex min-h-screen items-center justify-center bg-muted/40 px-4">
            <div class="mx-auto w-full max-w-sm space-y-6 rounded-lg border bg-background p-6 shadow-lg">
                <div class="space-y-2 text-center">
                    <h1 class="text-3xl font-bold">Admin Login</h1>
                    <p class="text-muted-foreground">Enter your credentials to access the dashboard.</p>
                </div>
                <form id="login-form" class="space-y-4">
                    <div class="space-y-2">
                        <label class="text-sm font-medium" for="email">Email</label>
                        <input id="email" type="email" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" placeholder="admin@example.com" required>
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-medium" for="password">Password</label>
                        <input id="password" type="password" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" required>
                    </div>
                    <button type="submit" class="inline-flex h-10 w-full items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
                        Sign In
                    </button>
                    <p id="login-error" class="text-sm text-red-500 text-center hidden"></p>
                </form>
                <div class="text-center text-xs text-muted-foreground">
                    <p>Demo: admin@example.com / password</p>
                </div>
            </div>
        </div>
    `;

    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const btn = e.target.querySelector('button');
        const err = document.getElementById('login-error');

        btn.disabled = true;
        btn.innerText = "Signing in...";
        err.classList.add('hidden');

        const result = await login(email, password);

        if (result.success) {
            window.location.hash = '#admin';
        } else {
            err.textContent = result.error;
            err.classList.remove('hidden');
            btn.disabled = false;
            btn.innerText = "Sign In";
        }
    });
}

export function renderAdmin(container, route) {
    const state = getState();
    // Re-initialize icons if needed, but usually done by layout render

    // Parse sub-route
    // #admin, #admin/projects, #admin/gallery, #admin/settings
    let contentHtml = '';
    const subRoute = route.replace('#admin', '');

    if (subRoute === '' || subRoute === '/') {
        contentHtml = renderDashboardHome(state);
    } else if (subRoute.startsWith('/projects')) {
        contentHtml = renderProjectManager(state);
    } else if (subRoute.startsWith('/gallery')) {
        contentHtml = renderGalleryManager(state);
    } else if (subRoute.startsWith('/settings')) {
        contentHtml = renderSettings(state);
    }

    container.innerHTML = `
        <div class="flex min-h-screen w-full flex-col bg-muted/40 lg:flex-row">
            <!-- Sidebar -->
            ${renderSidebar(subRoute)}

            <!-- Main Content -->
            <div class="flex flex-col flex-1 gap-4 p-4 lg:gap-6 lg:p-6 min-w-0 overflow-auto">
                ${contentHtml}
            </div>
        </div>
    `;

    if (window.lucide) window.lucide.createIcons();
    attachAdminListeners(container, subRoute);
}

function renderSidebar(currentRoute) {
    const isActive = (path) => (currentRoute === path || (path === '/' && currentRoute === '')) ? 'bg-muted text-primary' : 'text-muted-foreground hover:text-primary';

    return `
    <aside class="hidden border-r bg-background lg:block lg:w-64 lg:shrink-0 lg:h-screen lg:sticky lg:top-0">
        <div class="flex h-14 items-center border-b px-6 lg:h-[60px]">
            <a class="flex items-center gap-2 font-semibold" href="#">
                <i data-lucide="package-2" class="h-6 w-6"></i>
                <span class="">Admin Panel</span>
            </a>
        </div>
        <nav class="grid items-start px-4 text-sm font-medium lg:px-6 py-4 gap-2">
            <a href="#admin" class="flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${isActive('/')}">
                <i data-lucide="home" class="h-4 w-4"></i>
                Dashboard
            </a>
            <a href="#admin/projects" class="flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${isActive('/projects')}">
                <i data-lucide="folder" class="h-4 w-4"></i>
                Projects
            </a>
            <a href="#admin/gallery" class="flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${isActive('/gallery')}">
                <i data-lucide="image" class="h-4 w-4"></i>
                Gallery
            </a>
            <a href="#admin/settings" class="flex items-center gap-3 rounded-lg px-3 py-2 transition-all ${isActive('/settings')}">
                <i data-lucide="settings" class="h-4 w-4"></i>
                Settings
            </a>
            <button id="logout-btn" class="flex items-center gap-3 rounded-lg px-3 py-2 transition-all text-muted-foreground hover:text-red-500 mt-auto">
                <i data-lucide="log-out" class="h-4 w-4"></i>
                Logout
            </button>
        </nav>
    </aside>
    <!-- Mobile Nav (simplified) -->
    <div class="lg:hidden p-4 border-b bg-background flex justify-between items-center">
        <span class="font-bold">Admin Panel</span>
        <div class="flex gap-4 text-sm">
             <a href="#admin">Home</a>
             <a href="#admin/projects">Proj</a>
             <a href="#admin/gallery">Gal</a>
             <a href="#admin/settings">Set</a>
             <a href="#" id="logout-btn-mobile" class="text-red-500">Out</a>
        </div>
    </div>
    `;
}

function renderDashboardHome(state) {
    return `
    <div class="flex items-center">
        <h1 class="text-lg font-semibold md:text-2xl">Dashboard</h1>
    </div>
    <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div class="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
            <div class="flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 class="tracking-tight text-sm font-medium">Total Projects</h3>
                <i data-lucide="folder" class="h-4 w-4 text-muted-foreground"></i>
            </div>
            <div class="text-2xl font-bold">${state.projects.length}</div>
        </div>
        <div class="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
            <div class="flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 class="tracking-tight text-sm font-medium">Gallery Images</h3>
                <i data-lucide="image" class="h-4 w-4 text-muted-foreground"></i>
            </div>
            <div class="text-2xl font-bold">${state.gallery.length}</div>
        </div>
    </div>
    <div class="rounded-xl border bg-card text-card-foreground shadow-sm mt-4 p-6">
        <h3 class="font-semibold leading-none tracking-tight mb-4">Quick Actions</h3>
        <div class="flex gap-4">
            <a href="#admin/projects" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2">
                Manage Projects
            </a>
            <a href="#" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2">
                View Site
            </a>
        </div>
    </div>
    `;
}

function renderSettings(state) {
    const content = state.siteContent || {};
    return `
    <div class="flex items-center justify-between">
        <h1 class="text-lg font-semibold md:text-2xl">Site Settings</h1>
        <button id="save-settings" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2">
            Save Changes
        </button>
    </div>
    <div class="grid gap-6">
        <div class="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
            <h3 class="text-lg font-semibold mb-4">Hero Section</h3>
            <div class="grid gap-4">
                <div class="grid gap-2">
                    <label class="text-sm font-medium">Title</label>
                    <input id="set-heroTitle" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value="${escapeHtml(content.heroTitle || '')}">
                </div>
                <div class="grid gap-2">
                    <label class="text-sm font-medium">Subtitle</label>
                    <input id="set-heroSubtitle" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value="${escapeHtml(content.heroSubtitle || '')}">
                </div>
                <div class="grid gap-2">
                    <label class="text-sm font-medium">CTA Link</label>
                    <input id="set-ctaLink" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value="${escapeHtml(content.ctaLink || '')}">
                </div>
            </div>
        </div>
        <div class="rounded-xl border bg-card text-card-foreground shadow-sm p-6">
            <h3 class="text-lg font-semibold mb-4">About Section</h3>
            <div class="grid gap-4">
                <div class="grid gap-2">
                    <label class="text-sm font-medium">About Text</label>
                    <textarea id="set-aboutText" class="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm">${escapeHtml(content.aboutText || '')}</textarea>
                </div>
                <div class="grid gap-2">
                    <label class="text-sm font-medium">Image URL</label>
                    <input id="set-aboutImageUrl" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value="${escapeHtml(content.aboutImageUrl || '')}">
                </div>
            </div>
        </div>
    </div>
    `;
}

function renderGalleryManager(state) {
    return `
    <div class="flex items-center justify-between">
        <h1 class="text-lg font-semibold md:text-2xl">Gallery Manager</h1>
        <button id="add-image-btn" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2">
            <i data-lucide="plus" class="mr-2 h-4 w-4"></i> Add Image
        </button>
    </div>

    <!-- Add Form (Hidden) -->
    <div id="add-gallery-form" class="hidden rounded-xl border bg-card text-card-foreground shadow-sm p-6 mb-6">
        <h3 class="font-semibold mb-4">New Image</h3>
        <form class="grid gap-4">
            <input id="new-img-title" placeholder="Image Title" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
            <input id="new-img-url" placeholder="Image URL (https://...)" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
            <div class="flex gap-2">
                <button type="submit" class="bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 rounded-md text-sm font-medium">Add</button>
                <button type="button" id="cancel-gallery" class="border border-input hover:bg-accent h-9 px-4 py-2 rounded-md text-sm font-medium">Cancel</button>
            </div>
        </form>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        ${state.gallery.map(img => `
            <div class="relative group rounded-lg overflow-hidden border bg-muted aspect-square">
                <img src="${img.imageUrl}" class="object-cover w-full h-full">
                <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button class="delete-img-btn text-white hover:text-red-400" data-id="${img.id}">
                        <i data-lucide="trash-2" class="h-6 w-6"></i>
                    </button>
                </div>
                <div class="absolute bottom-0 left-0 right-0 p-2 bg-black/50 text-white text-xs truncate">
                    ${escapeHtml(img.title)}
                </div>
            </div>
        `).join('')}
    </div>
    `;
}

function renderProjectManager(state) {
    return `
    <div class="flex items-center justify-between">
        <h1 class="text-lg font-semibold md:text-2xl">Projects</h1>
        <button id="add-project-btn" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2">
            <i data-lucide="plus" class="mr-2 h-4 w-4"></i> New Project
        </button>
    </div>

    <!-- Project Form (Hidden by default, used for both Add and Edit) -->
    <div id="project-form-container" class="hidden rounded-xl border bg-card text-card-foreground shadow-sm p-6 mb-6">
        <h3 id="project-form-title" class="font-semibold mb-4">Add/Edit Project</h3>
        <form id="project-form" class="grid gap-4">
            <input type="hidden" id="p-id">
            <div class="grid gap-2">
                <label class="text-sm font-medium">Title</label>
                <input id="p-title" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
            </div>
            <div class="grid gap-2">
                <label class="text-sm font-medium">Description</label>
                <textarea id="p-desc" class="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required></textarea>
            </div>
            <div class="grid md:grid-cols-2 gap-4">
                <div class="grid gap-2">
                    <label class="text-sm font-medium">Image URL</label>
                    <input id="p-img" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" required>
                </div>
                <div class="grid gap-2">
                    <label class="text-sm font-medium">Tools (comma separated)</label>
                    <input id="p-tools" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                </div>
            </div>
            <div class="grid gap-2">
                <label class="text-sm font-medium">Problem</label>
                <textarea id="p-prob" class="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
            </div>
             <div class="grid gap-2">
                <label class="text-sm font-medium">Solution</label>
                <textarea id="p-sol" class="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"></textarea>
            </div>
            <div class="flex gap-2 justify-end">
                <button type="button" id="cancel-project" class="border border-input hover:bg-accent h-9 px-4 py-2 rounded-md text-sm font-medium">Cancel</button>
                <button type="submit" class="bg-primary text-primary-foreground hover:bg-primary/90 h-9 px-4 py-2 rounded-md text-sm font-medium">Save Project</button>
            </div>
        </form>
    </div>

    <div class="rounded-md border">
        <div class="relative w-full overflow-auto">
            <table class="w-full caption-bottom text-sm text-left">
                <thead class="[&_tr]:border-b">
                    <tr class="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                        <th class="h-12 px-4 align-middle font-medium text-muted-foreground">Title</th>
                        <th class="h-12 px-4 align-middle font-medium text-muted-foreground">Tools</th>
                        <th class="h-12 px-4 align-middle font-medium text-muted-foreground text-right">Actions</th>
                    </tr>
                </thead>
                <tbody class="[&_tr:last-child]:border-0">
                    ${state.projects.map(p => `
                        <tr class="border-b transition-colors hover:bg-muted/50">
                            <td class="p-4 align-middle font-medium">${escapeHtml(p.title)}</td>
                            <td class="p-4 align-middle">${escapeHtml(p.toolsUsed || '')}</td>
                            <td class="p-4 align-middle text-right">
                                <button class="edit-project-btn inline-flex items-center justify-center rounded-md text-sm font-medium h-8 w-8 hover:bg-accent hover:text-accent-foreground" data-id="${p.id}">
                                    <i data-lucide="pencil" class="h-4 w-4"></i>
                                </button>
                                <button class="delete-project-btn inline-flex items-center justify-center rounded-md text-sm font-medium h-8 w-8 hover:bg-accent hover:text-destructive" data-id="${p.id}">
                                    <i data-lucide="trash" class="h-4 w-4"></i>
                                </button>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>
    `;
}

function attachAdminListeners(container, subRoute) {
    // Logout
    const logoutBtn = container.querySelector('#logout-btn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);
    const logoutBtnMobile = container.querySelector('#logout-btn-mobile');
    if (logoutBtnMobile) logoutBtnMobile.addEventListener('click', logout);

    // Settings Save
    const saveSettingsBtn = container.querySelector('#save-settings');
    if (saveSettingsBtn) {
        saveSettingsBtn.addEventListener('click', async () => {
            saveSettingsBtn.innerText = 'Saving...';
            saveSettingsBtn.disabled = true;

            const data = {
                heroTitle: document.getElementById('set-heroTitle').value,
                heroSubtitle: document.getElementById('set-heroSubtitle').value,
                ctaLink: document.getElementById('set-ctaLink').value,
                aboutText: document.getElementById('set-aboutText').value,
                aboutImageUrl: document.getElementById('set-aboutImageUrl').value,
            };

            await updateSiteContent(data);

            saveSettingsBtn.innerText = 'Saved!';
            setTimeout(() => {
                saveSettingsBtn.innerText = 'Save Changes';
                saveSettingsBtn.disabled = false;
            }, 2000);
        });
    }

    // Gallery Actions
    const addImgBtn = container.querySelector('#add-image-btn');
    const addGalleryForm = container.querySelector('#add-gallery-form');
    const cancelGallery = container.querySelector('#cancel-gallery');

    if (addImgBtn) {
        addImgBtn.addEventListener('click', () => {
            addGalleryForm.classList.remove('hidden');
        });
    }
    if (cancelGallery) {
        cancelGallery.addEventListener('click', () => {
            addGalleryForm.classList.add('hidden');
        });
    }

    const galleryForm = addGalleryForm?.querySelector('form');
    if (galleryForm) {
        galleryForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const title = document.getElementById('new-img-title').value;
            const url = document.getElementById('new-img-url').value;
            if(title && url) {
                await addGalleryImage({ title, imageUrl: url, order: Date.now() });
                // Form clears and closes? Or just clears.
                addGalleryForm.classList.add('hidden');
            }
        });
    }

    const deleteImgBtns = container.querySelectorAll('.delete-img-btn');
    deleteImgBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            if(confirm('Delete this image?')) {
                await deleteGalleryImage(btn.dataset.id);
            }
        });
    });

    // Project Actions
    const addProjectBtn = container.querySelector('#add-project-btn');
    const projectFormContainer = container.querySelector('#project-form-container');
    const projectForm = container.querySelector('#project-form');
    const cancelProject = container.querySelector('#cancel-project');
    const formTitle = container.querySelector('#project-form-title');

    // Helper to open form
    const openProjectForm = (project = null) => {
        projectFormContainer.classList.remove('hidden');
        if (project) {
            formTitle.textContent = "Edit Project";
            document.getElementById('p-id').value = project.id;
            document.getElementById('p-title').value = project.title;
            document.getElementById('p-desc').value = project.description;
            document.getElementById('p-img').value = project.imageUrl;
            document.getElementById('p-tools').value = project.toolsUsed || '';
            document.getElementById('p-prob').value = project.problem || '';
            document.getElementById('p-sol').value = project.solution || '';
        } else {
            formTitle.textContent = "New Project";
            projectForm.reset();
            document.getElementById('p-id').value = '';
        }
    };

    if (addProjectBtn) {
        addProjectBtn.addEventListener('click', () => openProjectForm());
    }
    if (cancelProject) {
        cancelProject.addEventListener('click', () => {
            projectFormContainer.classList.add('hidden');
        });
    }

    if (projectForm) {
        projectForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const id = document.getElementById('p-id').value;
            const data = {
                title: document.getElementById('p-title').value,
                description: document.getElementById('p-desc').value,
                imageUrl: document.getElementById('p-img').value,
                toolsUsed: document.getElementById('p-tools').value,
                problem: document.getElementById('p-prob').value,
                solution: document.getElementById('p-sol').value,
            };

            if (id) {
                await updateProject(id, data);
            } else {
                await addProject({ ...data, order: Date.now() });
            }
            projectFormContainer.classList.add('hidden');
        });
    }

    const editProjectBtns = container.querySelectorAll('.edit-project-btn');
    editProjectBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const state = getState();
            const project = state.projects.find(p => p.id === btn.dataset.id);
            if (project) openProjectForm(project);
        });
    });

    const deleteProjectBtns = container.querySelectorAll('.delete-project-btn');
    deleteProjectBtns.forEach(btn => {
        btn.addEventListener('click', async () => {
            if(confirm('Delete this project?')) {
                await deleteProject(btn.dataset.id);
            }
        });
    });
}

import { getState } from './state.js';
import { logout } from './auth.js';
import {
    addProject, updateProject, deleteProject,
    addGalleryImage, deleteGalleryImage,
    updateSiteContent, subscribeMessages, uploadFile
} from './db.js';
import { renderIcons, escapeHtml, formatDate } from './utils.js';

let activeTab = 'dashboard';
let editingId = null; // ID of item being edited (or null for new)

export function renderLogin(container) {
    container.innerHTML = `
        <div class="flex min-h-screen items-center justify-center bg-background">
            <div class="w-full max-w-sm space-y-6 p-6 border rounded-xl bg-card shadow-lg animate-fade-in-up">
                <div class="space-y-2 text-center">
                    <div class="inline-flex items-center justify-center rounded-lg bg-primary/10 p-3 mb-2">
                        <i data-lucide="lock" class="h-6 w-6 text-primary"></i>
                    </div>
                    <h1 class="text-2xl font-bold tracking-tight">Admin Access</h1>
                    <p class="text-muted-foreground text-sm">Enter your credentials to manage your portfolio.</p>
                </div>
                <form id="login-form" class="space-y-4">
                    <div class="space-y-2">
                        <label class="text-sm font-medium">Email</label>
                        <input type="email" id="email" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="admin@example.com" required>
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-medium">Password</label>
                        <input type="password" id="password" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" placeholder="••••••••" required>
                    </div>
                    <button type="submit" class="w-full inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring">
                        Sign In
                    </button>
                    <p id="login-error" class="text-sm text-destructive text-center hidden"></p>
                    <div class="text-center text-xs text-muted-foreground mt-4">
                        Demo: admin@example.com / password
                    </div>
                </form>
            </div>
        </div>
    `;

    // Attach Login Listener
    import('./auth.js').then(({ login }) => {
        document.getElementById('login-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const btn = e.target.querySelector('button');
            const errorEl = document.getElementById('login-error');

            btn.disabled = true;
            btn.innerHTML = `<i data-lucide="loader-2" class="animate-spin mr-2"></i> Signing in...`;
            renderIcons();

            const result = await login(email, password);
            if (!result.success) {
                errorEl.textContent = result.error;
                errorEl.classList.remove('hidden');
                btn.disabled = false;
                btn.textContent = 'Sign In';
            }
            // If success, router will handle redirect based on state change
        });
    });
    renderIcons();
}

export function renderAdmin(container) {
    // Layout
    container.innerHTML = `
        <div class="flex min-h-screen bg-muted/10">
            <!-- Sidebar -->
            <aside class="hidden md:flex w-64 flex-col border-r bg-card text-card-foreground">
                <div class="p-6 border-b flex items-center gap-2">
                    <i data-lucide="layout-dashboard" class="h-6 w-6 text-primary"></i>
                    <span class="font-bold text-lg">Admin Panel</span>
                </div>
                <nav class="flex-1 p-4 space-y-1">
                    ${renderSidebarItem('dashboard', 'layout-grid', 'Dashboard')}
                    ${renderSidebarItem('projects', 'briefcase', 'Projects')}
                    ${renderSidebarItem('gallery', 'image', 'Gallery')}
                    ${renderSidebarItem('content', 'file-text', 'Site Content')}
                    ${renderSidebarItem('settings', 'settings', 'Settings')}
                </nav>
                <div class="p-4 border-t">
                    <button id="logout-btn" class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
                        <i data-lucide="log-out" class="h-4 w-4"></i>
                        Logout
                    </button>
                </div>
            </aside>

            <!-- Main Content -->
            <main class="flex-1 flex flex-col h-screen overflow-hidden">
                <!-- Mobile Header -->
                <header class="md:hidden h-16 border-b flex items-center justify-between px-4 bg-card">
                    <span class="font-bold">Admin Panel</span>
                    <button id="mobile-menu-btn" class="p-2">
                        <i data-lucide="menu" class="h-6 w-6"></i>
                    </button>
                </header>

                <div class="flex-1 overflow-y-auto p-4 md:p-8" id="admin-content-area">
                    <!-- Dynamic Content -->
                </div>
            </main>
        </div>
    `;

    renderContent();
    attachGlobalListeners();
    renderIcons();
}

function renderSidebarItem(id, icon, label) {
    const isActive = activeTab === id;
    return `
        <button class="nav-item flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all ${isActive ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}" data-tab="${id}">
            <i data-lucide="${icon}" class="h-4 w-4"></i>
            ${label}
        </button>
    `;
}

function renderContent() {
    const container = document.getElementById('admin-content-area');
    if (!container) return;

    const state = getState();

    switch(activeTab) {
        case 'dashboard':
            container.innerHTML = renderDashboard(state);
            break;
        case 'projects':
            container.innerHTML = renderProjects(state);
            break;
        case 'gallery':
            container.innerHTML = renderGallery(state);
            break;
        case 'content':
            container.innerHTML = renderContentForm(state);
            break;
        case 'settings':
            container.innerHTML = renderSettings(state);
            break;
    }
    attachContentListeners();
    renderIcons();
}

// --- View Renderers ---

function renderDashboard(state) {
    const projectCount = state.projects?.length || 0;
    const galleryCount = state.gallery?.length || 0;

    // We need to fetch messages for stats
    // Ideally we subscribe, but for now we just show placeholders or demo

    return `
        <div class="space-y-8 animate-fade-in-up">
            <div>
                <h2 class="text-3xl font-bold tracking-tight">Dashboard</h2>
                <p class="text-muted-foreground">Overview of your portfolio activity.</p>
            </div>

            <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <div class="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div class="flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 class="tracking-tight text-sm font-medium">Total Projects</h3>
                        <i data-lucide="folder" class="h-4 w-4 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${projectCount}</div>
                </div>
                <div class="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div class="flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 class="tracking-tight text-sm font-medium">Gallery Images</h3>
                        <i data-lucide="image" class="h-4 w-4 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold">${galleryCount}</div>
                </div>
                 <div class="rounded-xl border bg-card text-card-foreground shadow p-6">
                    <div class="flex flex-row items-center justify-between space-y-0 pb-2">
                        <h3 class="tracking-tight text-sm font-medium">Messages</h3>
                        <i data-lucide="mail" class="h-4 w-4 text-muted-foreground"></i>
                    </div>
                    <div class="text-2xl font-bold" id="msg-count">-</div>
                </div>
            </div>

            <div class="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
                <div class="col-span-4 rounded-xl border bg-card text-card-foreground shadow">
                    <div class="p-6">
                         <h3 class="font-semibold leading-none tracking-tight">Recent Messages</h3>
                         <p class="text-sm text-muted-foreground mt-2">Latest inquiries from your contact form.</p>
                    </div>
                    <div class="p-6 pt-0" id="recent-messages-list">
                        <div class="text-sm text-muted-foreground">Loading messages...</div>
                    </div>
                </div>
                 <div class="col-span-3 rounded-xl border bg-card text-card-foreground shadow p-6">
                    <h3 class="font-semibold mb-4">Quick Actions</h3>
                    <div class="space-y-2">
                        <button class="w-full justify-start text-left bg-primary/10 hover:bg-primary/20 text-primary px-4 py-2 rounded-md transition-colors" onclick="document.querySelector('[data-tab=projects]').click()">
                            Add New Project
                        </button>
                        <button class="w-full justify-start text-left bg-secondary hover:bg-secondary/80 px-4 py-2 rounded-md transition-colors" onclick="window.open('#', '_blank')">
                            View Live Site
                        </button>
                    </div>
                 </div>
            </div>
        </div>
    `;
}

function renderProjects(state) {
    if (editingId) {
        const project = editingId === 'new' ? {} : state.projects.find(p => p.id === editingId);
        return renderProjectForm(project);
    }

    return `
        <div class="space-y-6 animate-fade-in-up">
            <div class="flex items-center justify-between">
                <div>
                    <h2 class="text-3xl font-bold tracking-tight">Projects</h2>
                    <p class="text-muted-foreground">Manage your case studies and work.</p>
                </div>
                <button id="add-project-btn" class="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90">
                    <i data-lucide="plus" class="mr-2 h-4 w-4"></i> Add New
                </button>
            </div>

            <div class="rounded-md border bg-card">
                <div class="relative w-full overflow-auto">
                    <table class="w-full caption-bottom text-sm">
                        <thead class="[&_tr]:border-b">
                            <tr class="border-b transition-colors hover:bg-muted/50 data-[state=selected]:bg-muted">
                                <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Image</th>
                                <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Title</th>
                                <th class="h-12 px-4 text-left align-middle font-medium text-muted-foreground">Category</th>
                                <th class="h-12 px-4 text-right align-middle font-medium text-muted-foreground">Actions</th>
                            </tr>
                        </thead>
                        <tbody class="[&_tr:last-child]:border-0">
                            ${state.projects.map(p => `
                                <tr class="border-b transition-colors hover:bg-muted/50">
                                    <td class="p-4 align-middle">
                                        <img src="${p.imageUrl}" class="h-10 w-16 object-cover rounded-md bg-muted">
                                    </td>
                                    <td class="p-4 align-middle font-medium">${escapeHtml(p.title)}</td>
                                    <td class="p-4 align-middle">${escapeHtml(p.category)}</td>
                                    <td class="p-4 align-middle text-right">
                                        <button class="edit-btn p-2 hover:bg-muted rounded-md" data-id="${p.id}"><i data-lucide="pencil" class="h-4 w-4"></i></button>
                                        <button class="delete-btn p-2 hover:bg-destructive/10 hover:text-destructive rounded-md" data-id="${p.id}"><i data-lucide="trash-2" class="h-4 w-4"></i></button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                    ${state.projects.length === 0 ? '<div class="p-8 text-center text-muted-foreground">No projects yet.</div>' : ''}
                </div>
            </div>
        </div>
    `;
}

function renderProjectForm(project = {}) {
    const isNew = !project.id;
    return `
        <div class="space-y-6 animate-fade-in-up max-w-3xl mx-auto">
            <div class="flex items-center gap-4">
                <button id="cancel-edit-btn" class="p-2 hover:bg-muted rounded-full">
                    <i data-lucide="arrow-left" class="h-5 w-5"></i>
                </button>
                <h2 class="text-2xl font-bold tracking-tight">${isNew ? 'New Project' : 'Edit Project'}</h2>
            </div>

            <form id="project-form" class="space-y-8">
                <div class="rounded-xl border bg-card text-card-foreground shadow p-6 space-y-6">
                    <div class="grid gap-4 md:grid-cols-2">
                        <div class="space-y-2">
                            <label class="text-sm font-medium">Title</label>
                            <input type="text" name="title" value="${escapeHtml(project.title || '')}" required class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">Category</label>
                            <input type="text" name="category" value="${escapeHtml(project.category || '')}" placeholder="e.g. Web App" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        </div>
                    </div>

                    <!-- Image Input with Tabs -->
                    <div class="space-y-2">
                        <label class="text-sm font-medium">Project Image</label>
                        <div class="tabs flex gap-4 border-b mb-4">
                            <button type="button" class="img-tab-btn pb-2 border-b-2 border-primary font-medium text-primary" data-mode="url">Image URL</button>
                            <button type="button" class="img-tab-btn pb-2 border-b-2 border-transparent text-muted-foreground" data-mode="upload">Upload</button>
                        </div>

                        <div id="img-input-url">
                            <input type="url" name="imageUrl" value="${escapeHtml(project.imageUrl || '')}" placeholder="https://..." class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        </div>
                        <div id="img-input-upload" class="hidden">
                            <input type="file" id="file-upload" accept="image/*" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90">
                            <p class="text-xs text-muted-foreground mt-1">File will be uploaded upon saving.</p>
                        </div>
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-medium">Description</label>
                        <textarea name="description" rows="3" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm">${escapeHtml(project.description || '')}</textarea>
                    </div>

                    <div class="space-y-2">
                        <label class="text-sm font-medium">Tools Used</label>
                        <input type="text" name="toolsUsed" value="${escapeHtml(project.toolsUsed || '')}" placeholder="React, Node.js, etc." class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    </div>
                </div>

                <!-- Case Study Details -->
                <div class="rounded-xl border bg-card text-card-foreground shadow p-6 space-y-6">
                    <div class="flex items-center justify-between">
                         <h3 class="font-semibold">Case Study Details</h3>
                         <button type="button" class="text-sm text-primary flex items-center gap-1 hover:underline">
                            <i data-lucide="sparkles" class="h-3 w-3"></i> Generate with AI
                         </button>
                    </div>

                    <div class="space-y-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium">The Problem</label>
                            <textarea name="problem" rows="3" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm">${escapeHtml(project.problem || '')}</textarea>
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">The Solution</label>
                            <textarea name="solution" rows="3" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm">${escapeHtml(project.solution || '')}</textarea>
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">The Outcome</label>
                            <textarea name="outcome" rows="3" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm">${escapeHtml(project.outcome || '')}</textarea>
                        </div>
                    </div>
                </div>

                <div class="flex justify-end gap-4">
                    <button type="button" id="cancel-form-btn" class="px-4 py-2 text-sm font-medium hover:bg-muted rounded-md">Cancel</button>
                    <button type="submit" class="inline-flex items-center justify-center rounded-md bg-primary px-8 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90">
                        Save Project
                    </button>
                </div>
            </form>
        </div>
    `;
}

function renderGallery(state) {
    // Similar to projects list but for gallery
    // Simplified for brevity, same pattern as Projects
     if (editingId) {
        // Assume gallery edit form is needed, but for now lets keep it simple: Add/Delete only, no edit for gallery images often needed except title
        // I'll skip full edit form for gallery unless requested, usually just upload.
        // Let's make "Add" a simple modal or use the same form pattern.
        // Actually, let's reuse the form pattern but simpler.
        return renderGalleryForm(editingId === 'new' ? {} : state.gallery.find(g => g.id === editingId));
    }

    return `
        <div class="space-y-6 animate-fade-in-up">
            <div class="flex items-center justify-between">
                <div>
                    <h2 class="text-3xl font-bold tracking-tight">Gallery</h2>
                    <p class="text-muted-foreground">Manage your photo collection.</p>
                </div>
                <button id="add-gallery-btn" class="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90">
                    <i data-lucide="plus" class="mr-2 h-4 w-4"></i> Add Image
                </button>
            </div>

            <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
                ${state.gallery.map(img => `
                    <div class="group relative rounded-lg overflow-hidden border bg-background aspect-square">
                        <img src="${img.imageUrl}" class="w-full h-full object-cover transition-transform group-hover:scale-105">
                        <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                             <span class="text-white text-sm font-medium px-2 text-center">${escapeHtml(img.title || 'Untitled')}</span>
                             <button class="delete-gallery-btn p-2 bg-destructive text-white rounded-full hover:bg-destructive/90" data-id="${img.id}">
                                <i data-lucide="trash-2" class="h-4 w-4"></i>
                             </button>
                        </div>
                    </div>
                `).join('')}
            </div>
             ${state.gallery.length === 0 ? '<div class="p-8 text-center text-muted-foreground">No images yet.</div>' : ''}
        </div>
    `;
}

function renderGalleryForm(image = {}) {
     return `
        <div class="space-y-6 animate-fade-in-up max-w-xl mx-auto">
            <div class="flex items-center gap-4">
                <button id="cancel-edit-btn" class="p-2 hover:bg-muted rounded-full">
                    <i data-lucide="arrow-left" class="h-5 w-5"></i>
                </button>
                <h2 class="text-2xl font-bold tracking-tight">Add Image</h2>
            </div>

            <form id="gallery-form" class="space-y-6 rounded-xl border bg-card text-card-foreground shadow p-6">
                <div class="space-y-2">
                    <label class="text-sm font-medium">Title</label>
                    <input type="text" name="title" required class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                </div>
                 <div class="space-y-2">
                    <label class="text-sm font-medium">Category</label>
                    <input type="text" name="category" placeholder="Nature, Urban, etc." class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                </div>

                 <div class="space-y-2">
                    <label class="text-sm font-medium">Image Source</label>
                    <div class="tabs flex gap-4 border-b mb-4">
                        <button type="button" class="img-tab-btn pb-2 border-b-2 border-primary font-medium text-primary" data-mode="url">Image URL</button>
                        <button type="button" class="img-tab-btn pb-2 border-b-2 border-transparent text-muted-foreground" data-mode="upload">Upload</button>
                    </div>
                    <div id="img-input-url">
                        <input type="url" name="imageUrl" placeholder="https://..." class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    </div>
                    <div id="img-input-upload" class="hidden">
                        <input type="file" id="file-upload" accept="image/*" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm file:mr-4 file:py-1 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90">
                    </div>
                </div>

                <div class="flex justify-end gap-4">
                    <button type="submit" class="w-full inline-flex items-center justify-center rounded-md bg-primary px-8 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90">
                        Add to Gallery
                    </button>
                </div>
            </form>
        </div>
    `;
}

function renderContentForm(state) {
    const content = state.siteContent || {};
    return `
         <div class="space-y-6 animate-fade-in-up max-w-3xl mx-auto">
            <h2 class="text-3xl font-bold tracking-tight">Site Content</h2>
            <form id="content-form" class="space-y-8">
                 <div class="rounded-xl border bg-card text-card-foreground shadow p-6 space-y-6">
                    <h3 class="font-semibold border-b pb-2">Hero Section</h3>
                    <div class="grid gap-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium">Hero Title</label>
                            <input type="text" name="heroTitle" value="${escapeHtml(content.heroTitle || '')}" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium">Subtitle</label>
                            <input type="text" name="heroSubtitle" value="${escapeHtml(content.heroSubtitle || '')}" class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                        </div>
                    </div>
                 </div>

                 <div class="rounded-xl border bg-card text-card-foreground shadow p-6 space-y-6">
                    <h3 class="font-semibold border-b pb-2">About Section</h3>
                    <div class="space-y-2">
                        <label class="text-sm font-medium">Bio Text</label>
                        <textarea name="aboutText" rows="4" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm">${escapeHtml(content.aboutText || '')}</textarea>
                    </div>
                 </div>

                 <div class="flex justify-end">
                    <button type="submit" class="inline-flex items-center justify-center rounded-md bg-primary px-8 py-2 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90">
                        Save Changes
                    </button>
                 </div>
            </form>
         </div>
    `;
}

function renderSettings(state) {
    return `
        <div class="space-y-6 animate-fade-in-up max-w-3xl mx-auto">
             <h2 class="text-3xl font-bold tracking-tight">Settings</h2>

             <div class="rounded-xl border bg-card text-card-foreground shadow p-6 space-y-6">
                <div class="flex items-center justify-between">
                    <div class="space-y-0.5">
                        <h3 class="font-medium">Maintenance Mode</h3>
                        <p class="text-sm text-muted-foreground">Disable public access to the site.</p>
                    </div>
                    <div class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-input">
                        <span class="pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform duration-200 ease-in-out translate-x-0"></span>
                    </div>
                </div>
                 <div class="flex items-center justify-between">
                    <div class="space-y-0.5">
                        <h3 class="font-medium">Dark Mode Default</h3>
                        <p class="text-sm text-muted-foreground">Set default theme for new visitors.</p>
                    </div>
                    <div class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 bg-primary">
                        <span class="pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform duration-200 ease-in-out translate-x-5"></span>
                    </div>
                </div>
             </div>
        </div>
    `;
}


// --- Logic / Listeners ---

function attachGlobalListeners() {
    // Sidebar Navigation
    document.querySelectorAll('.nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            activeTab = btn.dataset.tab;
            editingId = null; // Reset edit state when switching tabs
            renderContent();

            // Update sidebar active state
            document.querySelectorAll('.nav-item').forEach(b => {
                b.classList.remove('bg-primary', 'text-primary-foreground');
                b.classList.add('text-muted-foreground');
            });
            btn.classList.add('bg-primary', 'text-primary-foreground');
            btn.classList.remove('text-muted-foreground');
        });
    });

    // Logout
    document.getElementById('logout-btn')?.addEventListener('click', async () => {
        await logout();
        // Router will handle redirect
    });

    // Mobile Menu
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const sidebar = document.querySelector('aside');
    if (mobileBtn && sidebar) {
        mobileBtn.addEventListener('click', () => {
            sidebar.classList.toggle('hidden');
            sidebar.classList.toggle('absolute');
            sidebar.classList.toggle('z-50');
            sidebar.classList.toggle('h-full');
            // Simple toggle for now, could be better animated
        });
    }
}

function attachContentListeners() {
    // Dashboard Logic
    if (activeTab === 'dashboard') {
         subscribeMessages((messages) => {
             const countEl = document.getElementById('msg-count');
             const listEl = document.getElementById('recent-messages-list');

             if (countEl) countEl.textContent = messages.length;
             if (listEl) {
                 if (messages.length === 0) {
                     listEl.innerHTML = '<div class="text-sm text-muted-foreground">No messages.</div>';
                 } else {
                     listEl.innerHTML = messages.slice(0, 5).map(m => `
                        <div class="mb-4 grid grid-cols-[25px_1fr] items-start pb-4 last:mb-0 last:pb-0 border-b last:border-0">
                            <span class="flex h-2 w-2 translate-y-1.5 rounded-full bg-sky-500"></span>
                            <div class="space-y-1">
                                <p class="text-sm font-medium leading-none">${escapeHtml(m.name)}</p>
                                <p class="text-sm text-muted-foreground">${escapeHtml(m.message).substring(0, 40)}...</p>
                                <p class="text-xs text-muted-foreground">${formatDate(m.timestamp)}</p>
                            </div>
                        </div>
                     `).join('');
                 }
             }
         });
    }

    // Projects Logic
    if (activeTab === 'projects') {
        document.getElementById('add-project-btn')?.addEventListener('click', () => {
            editingId = 'new';
            renderContent();
        });

        document.querySelectorAll('.edit-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                editingId = btn.dataset.id;
                renderContent();
            });
        });

        document.querySelectorAll('.delete-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if(confirm('Are you sure?')) {
                    await deleteProject(btn.dataset.id);
                }
            });
        });

        const form = document.getElementById('project-form');
        if (form) {
            attachFormListeners(form, async (data, file) => {
                if (file) {
                    const url = await uploadFile(file, 'projects');
                    data.imageUrl = url;
                }

                if (editingId === 'new') {
                    await addProject(data);
                } else {
                    await updateProject(editingId, data);
                }
                editingId = null;
                renderContent();
            });
        }

        document.getElementById('cancel-edit-btn')?.addEventListener('click', () => {
            editingId = null;
            renderContent();
        });
        document.getElementById('cancel-form-btn')?.addEventListener('click', () => {
             editingId = null;
             renderContent();
        });
    }

    // Gallery Logic
    if (activeTab === 'gallery') {
         document.getElementById('add-gallery-btn')?.addEventListener('click', () => {
            editingId = 'new';
            renderContent();
        });

         document.querySelectorAll('.delete-gallery-btn').forEach(btn => {
            btn.addEventListener('click', async () => {
                if(confirm('Delete this image?')) {
                    await deleteGalleryImage(btn.dataset.id);
                }
            });
        });

        const form = document.getElementById('gallery-form');
        if (form) {
             attachFormListeners(form, async (data, file) => {
                if (file) {
                    const url = await uploadFile(file, 'gallery');
                    data.imageUrl = url;
                }
                await addGalleryImage(data);
                editingId = null;
                renderContent();
             });
        }
        document.getElementById('cancel-edit-btn')?.addEventListener('click', () => {
            editingId = null;
            renderContent();
        });
    }

    // Content Form Logic
    const contentForm = document.getElementById('content-form');
    if (contentForm) {
        contentForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(contentForm);
            const data = Object.fromEntries(formData.entries());
            const btn = contentForm.querySelector('button[type=submit]');

            btn.disabled = true;
            btn.textContent = 'Saving...';
            await updateSiteContent(data);
            btn.textContent = 'Saved!';
            setTimeout(() => { btn.disabled = false; btn.textContent = 'Save Changes'; }, 1000);
        });
    }
}

function attachFormListeners(form, submitCallback) {
    // Tab Switching (URL vs Upload)
    const urlTab = form.querySelector('[data-mode="url"]');
    const uploadTab = form.querySelector('[data-mode="upload"]');
    const urlInput = form.querySelector('#img-input-url');
    const uploadInput = form.querySelector('#img-input-upload');

    if (urlTab && uploadTab) {
        urlTab.addEventListener('click', () => {
            urlTab.classList.add('border-primary', 'text-primary');
            urlTab.classList.remove('border-transparent', 'text-muted-foreground');
            uploadTab.classList.remove('border-primary', 'text-primary');
            uploadTab.classList.add('border-transparent', 'text-muted-foreground');

            urlInput.classList.remove('hidden');
            uploadInput.classList.add('hidden');
        });

        uploadTab.addEventListener('click', () => {
            uploadTab.classList.add('border-primary', 'text-primary');
            uploadTab.classList.remove('border-transparent', 'text-muted-foreground');
            urlTab.classList.remove('border-primary', 'text-primary');
            urlTab.classList.add('border-transparent', 'text-muted-foreground');

            uploadInput.classList.remove('hidden');
            urlInput.classList.add('hidden');
        });
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());

        // Check for file
        const fileInput = form.querySelector('#file-upload');
        const file = (fileInput && !fileInput.parentElement.classList.contains('hidden') && fileInput.files[0]) ? fileInput.files[0] : null;

        const btn = form.querySelector('button[type=submit]');
        const originalText = btn.textContent;
        btn.disabled = true;
        btn.textContent = 'Saving...';

        try {
            await submitCallback(data, file);
        } catch (error) {
            console.error(error);
            alert('Error saving');
            btn.disabled = false;
            btn.textContent = originalText;
        }
    });
}

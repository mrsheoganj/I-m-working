import { getState } from './state.js';
import { renderIcons, escapeHtml, cn } from './utils.js';
import { submitContactForm } from './db.js';

export function renderPublic(container) {
    const state = getState();
    const content = state.siteContent || {};

    // Initial Loading State
    if (state.isLoading && !content.heroTitle) {
        container.innerHTML = `
            <div class="flex items-center justify-center min-h-screen bg-background text-primary">
                <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>`;
        return;
    }

    container.innerHTML = `
        ${renderNavbar()}
        <main class="flex-1 w-full flex flex-col items-center">
            ${renderHero(content)}
            ${renderStats(content)}
            ${renderAbout(content)}
            ${renderGallery(state.gallery, content)}
            ${renderPortfolio(state.projects, content)}
            ${renderContact(content)}
        </main>
        ${renderFooter(content)}

        <!-- Modal Container -->
        <div id="project-modal" class="fixed inset-0 z-50 hidden bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div class="bg-card text-card-foreground w-full max-w-3xl rounded-xl shadow-2xl overflow-hidden border border-border relative max-h-[90vh] flex flex-col animate-fade-in-up">
                <!-- Content injected here -->
            </div>
        </div>
    `;

    attachPublicListeners(container);
    renderIcons();
}

function renderNavbar() {
    return `
        <header class="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div class="container mx-auto px-4 h-16 flex items-center justify-between">
                <div class="font-bold text-xl tracking-tight">Portfolio</div>
                <nav class="hidden md:flex gap-6 text-sm font-medium">
                    <a href="#about" class="hover:text-primary transition-colors">About</a>
                    <a href="#gallery" class="hover:text-primary transition-colors">Gallery</a>
                    <a href="#portfolio" class="hover:text-primary transition-colors">Work</a>
                    <a href="#contact" class="hover:text-primary transition-colors">Contact</a>
                </nav>
                <div class="flex items-center gap-4">
                    <a href="#admin" class="text-xs font-medium bg-secondary text-secondary-foreground px-3 py-1.5 rounded-md hover:bg-secondary/80 transition-colors">
                        Admin
                    </a>
                </div>
            </div>
        </header>
    `;
}

function renderHero(content) {
    return `
        <section class="w-full py-24 md:py-32 lg:py-40 px-4 text-center space-y-8 max-w-4xl mx-auto">
            <div class="space-y-4 animate-fade-in-up">
                <h1 class="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter text-foreground">
                    ${escapeHtml(content.heroTitle || "Creative Developer")}
                </h1>
                <p class="text-xl md:text-2xl text-muted-foreground max-w-[700px] mx-auto">
                    ${escapeHtml(content.heroSubtitle || "Building digital experiences that matter.")}
                </p>
            </div>
            <div class="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up animation-delay-300">
                <a href="${content.ctaLink || '#portfolio'}" class="inline-flex h-11 items-center justify-center rounded-md bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
                    ${escapeHtml(content.ctaText || "View Work")}
                </a>
                <a href="#contact" class="inline-flex h-11 items-center justify-center rounded-md border border-input bg-background px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
                    Contact Me
                </a>
            </div>
        </section>
    `;
}

function renderStats(content) {
    const stats = content.stats || [];
    if (!stats.length) return '';

    return `
        <section class="w-full py-12 border-y bg-muted/40">
            <div class="container mx-auto px-4 grid grid-cols-2 md:grid-cols-3 gap-8 text-center">
                ${stats.map(stat => `
                    <div class="space-y-2">
                        <div class="text-3xl md:text-4xl font-bold text-primary">${escapeHtml(stat.value)}</div>
                        <div class="text-sm font-medium text-muted-foreground uppercase tracking-wide">${escapeHtml(stat.label)}</div>
                    </div>
                `).join('')}
            </div>
        </section>
    `;
}

function renderAbout(content) {
    return `
        <section id="about" class="w-full py-24 px-4 bg-background">
            <div class="container mx-auto max-w-5xl">
                <div class="grid md:grid-cols-2 gap-12 items-center">
                    <div class="relative aspect-square rounded-2xl overflow-hidden bg-muted">
                        ${content.aboutImageUrl ?
                            `<img src="${content.aboutImageUrl}" alt="Profile" class="object-cover w-full h-full hover:scale-105 transition-transform duration-500">` :
                            `<div class="flex items-center justify-center h-full text-muted-foreground"><i data-lucide="user" class="w-16 h-16"></i></div>`
                        }
                    </div>
                    <div class="space-y-6">
                        <h2 class="text-3xl font-bold tracking-tight">About Me</h2>
                        <div class="prose prose-slate dark:prose-invert text-muted-foreground">
                            <p class="leading-relaxed text-lg">
                                ${escapeHtml(content.aboutText || "I am a passionate developer with a keen eye for design. I build clean, accessible, and performant web applications.")}
                            </p>
                        </div>
                        <div class="flex gap-4 pt-4">
                            ${content.socials?.twitter ? `<a href="${content.socials.twitter}" target="_blank" class="text-muted-foreground hover:text-primary transition-colors"><i data-lucide="twitter" class="w-6 h-6"></i></a>` : ''}
                            ${content.socials?.linkedin ? `<a href="${content.socials.linkedin}" target="_blank" class="text-muted-foreground hover:text-primary transition-colors"><i data-lucide="linkedin" class="w-6 h-6"></i></a>` : ''}
                            ${content.socials?.email ? `<a href="mailto:${content.socials.email}" class="text-muted-foreground hover:text-primary transition-colors"><i data-lucide="mail" class="w-6 h-6"></i></a>` : ''}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    `;
}

function renderGallery(gallery, content) {
    if (!gallery || gallery.length === 0) return '';

    // Extract unique categories
    const categories = ['All', ...new Set(gallery.map(item => item.category).filter(Boolean))];

    return `
        <section id="gallery" class="w-full py-24 px-4 bg-muted/30">
            <div class="container mx-auto space-y-12">
                <div class="text-center space-y-4">
                    <h2 class="text-3xl font-bold tracking-tight">Gallery</h2>
                    <p class="text-muted-foreground max-w-[600px] mx-auto">A visual collection of moments and creations.</p>
                </div>

                <div class="flex justify-center gap-2 flex-wrap" id="gallery-filters">
                    ${categories.map(cat => `
                        <button class="gallery-filter px-4 py-2 rounded-full text-sm font-medium transition-all ${cat === 'All' ? 'bg-primary text-primary-foreground' : 'bg-background hover:bg-muted text-muted-foreground'}" data-category="${cat}">
                            ${cat}
                        </button>
                    `).join('')}
                </div>

                <div class="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4" id="gallery-grid">
                    ${renderGalleryGrid(gallery, 'All')}
                </div>
            </div>
        </section>
    `;
}

function renderGalleryGrid(items, filter) {
    return items
        .filter(item => filter === 'All' || item.category === filter)
        .map(item => `
            <div class="break-inside-avoid relative group rounded-xl overflow-hidden bg-background border shadow-sm mb-4">
                <img src="${item.imageUrl}" alt="${escapeHtml(item.title)}" class="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-105">
                <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <p class="text-white font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform">${escapeHtml(item.title)}</p>
                </div>
            </div>
        `).join('');
}

function renderPortfolio(projects, content) {
    if (!projects || projects.length === 0) return '';

    const categories = ['All', ...new Set(projects.map(item => item.category).filter(Boolean))];

    return `
        <section id="portfolio" class="w-full py-24 px-4 bg-background">
            <div class="container mx-auto space-y-12">
                <div class="text-center space-y-4">
                    <h2 class="text-3xl font-bold tracking-tight">Selected Work</h2>
                    <p class="text-muted-foreground max-w-[600px] mx-auto">Recent projects and case studies.</p>
                </div>

                <div class="flex justify-center gap-2 flex-wrap" id="project-filters">
                    ${categories.map(cat => `
                        <button class="project-filter px-4 py-2 rounded-full text-sm font-medium transition-all ${cat === 'All' ? 'bg-primary text-primary-foreground' : 'bg-muted/50 hover:bg-muted text-muted-foreground'}" data-category="${cat}">
                            ${cat}
                        </button>
                    `).join('')}
                </div>

                <div class="grid md:grid-cols-2 gap-8" id="project-grid">
                    ${renderProjectGrid(projects, 'All')}
                </div>
            </div>
        </section>
    `;
}

function renderProjectGrid(projects, filter) {
    return projects
        .filter(p => filter === 'All' || p.category === filter)
        .map(project => `
            <div class="group relative rounded-xl overflow-hidden border bg-card text-card-foreground shadow transition-all hover:shadow-lg cursor-pointer project-card" data-id="${project.id}">
                <div class="aspect-video w-full overflow-hidden bg-muted">
                    <img src="${project.imageUrl}" alt="${escapeHtml(project.title)}" class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105">
                </div>
                <div class="p-6 space-y-2">
                    <div class="flex justify-between items-start">
                        <h3 class="font-semibold text-xl tracking-tight group-hover:text-primary transition-colors">${escapeHtml(project.title)}</h3>
                        <span class="text-xs font-medium bg-secondary text-secondary-foreground px-2 py-1 rounded-full">${escapeHtml(project.category || 'Project')}</span>
                    </div>
                    <p class="text-muted-foreground text-sm line-clamp-2">${escapeHtml(project.description)}</p>
                </div>
            </div>
        `).join('');
}

function renderContact(content) {
    return `
        <section id="contact" class="w-full py-24 px-4 bg-muted/30">
            <div class="container mx-auto max-w-xl text-center space-y-8">
                <div class="space-y-4">
                    <h2 class="text-3xl font-bold tracking-tight">Get in Touch</h2>
                    <p class="text-muted-foreground">Have a project in mind? Let's talk.</p>
                </div>

                <form id="contact-form" class="space-y-4 text-left">
                    <div class="grid md:grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <label class="text-sm font-medium leading-none">Name</label>
                            <input type="text" name="name" required class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                        </div>
                        <div class="space-y-2">
                            <label class="text-sm font-medium leading-none">Email</label>
                            <input type="email" name="email" required class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2">
                        </div>
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-medium leading-none">Message</label>
                        <textarea name="message" required rows="5" class="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"></textarea>
                    </div>
                    <button type="submit" class="w-full inline-flex items-center justify-center rounded-md bg-primary px-8 py-2.5 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
                        Send Message
                    </button>
                </form>
            </div>
        </section>
    `;
}

function renderFooter(content) {
    return `
        <footer class="w-full py-6 border-t bg-background">
            <div class="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-muted-foreground">
                <p>&copy; ${new Date().getFullYear()} ${escapeHtml(content.heroTitle || "Portfolio")}. All rights reserved.</p>
                <div class="flex gap-4">
                    ${content.socials?.twitter ? `<a href="${content.socials.twitter}" class="hover:text-foreground">Twitter</a>` : ''}
                    ${content.socials?.linkedin ? `<a href="${content.socials.linkedin}" class="hover:text-foreground">LinkedIn</a>` : ''}
                </div>
            </div>
        </footer>
    `;
}

function attachPublicListeners(container) {
    const state = getState();

    // Gallery Filters
    const galleryButtons = container.querySelectorAll('.gallery-filter');
    galleryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active state
            galleryButtons.forEach(b => {
                b.classList.remove('bg-primary', 'text-primary-foreground');
                b.classList.add('bg-background', 'text-muted-foreground');
            });
            btn.classList.remove('bg-background', 'text-muted-foreground');
            btn.classList.add('bg-primary', 'text-primary-foreground');

            // Re-render grid
            const category = btn.dataset.category;
            const grid = document.getElementById('gallery-grid');
            if(grid) grid.innerHTML = renderGalleryGrid(state.gallery, category);
        });
    });

    // Project Filters
    const projectButtons = container.querySelectorAll('.project-filter');
    projectButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            projectButtons.forEach(b => {
                b.classList.remove('bg-primary', 'text-primary-foreground');
                b.classList.add('bg-muted/50', 'text-muted-foreground');
            });
            btn.classList.remove('bg-muted/50', 'text-muted-foreground');
            btn.classList.add('bg-primary', 'text-primary-foreground');

            const category = btn.dataset.category;
            const grid = document.getElementById('project-grid');
            if(grid) {
                grid.innerHTML = renderProjectGrid(state.projects, category);
                // Re-attach listeners for new cards
                attachProjectCardListeners(container, state.projects);
            }
        });
    });

    // Project Modal Trigger
    attachProjectCardListeners(container, state.projects);

    // Modal Close
    const modal = document.getElementById('project-modal');
    modal.addEventListener('click', (e) => {
        if (e.target === modal || e.target.closest('.close-modal')) {
            modal.classList.add('hidden');
        }
    });

    // Contact Form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(contactForm);
            const data = Object.fromEntries(formData.entries());

            const btn = contactForm.querySelector('button');
            const originalText = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = `<i data-lucide="loader-2" class="animate-spin mr-2"></i> Sending...`;
            renderIcons();

            try {
                await submitContactForm(data);
                btn.innerHTML = `<i data-lucide="check" class="mr-2"></i> Sent!`;
                renderIcons();
                contactForm.reset();
                setTimeout(() => {
                    btn.disabled = false;
                    btn.innerHTML = originalText;
                }, 2000);
            } catch (error) {
                console.error(error);
                btn.innerHTML = "Error";
                btn.disabled = false;
            }
        });
    }
}

function attachProjectCardListeners(container, projects) {
    const cards = container.querySelectorAll('.project-card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const id = card.dataset.id;
            const project = projects.find(p => p.id === id);
            if (project) {
                openProjectModal(project);
            }
        });
    });
}

function openProjectModal(project) {
    const modal = document.getElementById('project-modal');
    const content = modal.querySelector('div'); // The inner card

    // Populate modal content
    content.innerHTML = `
        <div class="relative h-[300px] bg-muted w-full">
            <img src="${project.imageUrl}" class="w-full h-full object-cover">
            <button class="close-modal absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors">
                <i data-lucide="x" class="w-5 h-5"></i>
            </button>
        </div>
        <div class="p-6 md:p-8 overflow-y-auto max-h-[calc(90vh-300px)]">
            <div class="space-y-6">
                <div>
                    <div class="flex items-center gap-2 mb-2">
                        <span class="text-xs font-medium bg-secondary text-secondary-foreground px-2 py-1 rounded-full">${escapeHtml(project.category || 'Project')}</span>
                        <span class="text-xs text-muted-foreground">${escapeHtml(project.toolsUsed || '')}</span>
                    </div>
                    <h2 class="text-3xl font-bold tracking-tight">${escapeHtml(project.title)}</h2>
                </div>

                <div class="prose prose-slate dark:prose-invert max-w-none">
                    <p class="text-lg text-muted-foreground">${escapeHtml(project.description)}</p>

                    ${project.problem ? `
                        <h3 class="text-xl font-semibold mt-6 mb-2">The Problem</h3>
                        <p>${escapeHtml(project.problem)}</p>
                    ` : ''}

                    ${project.solution ? `
                        <h3 class="text-xl font-semibold mt-6 mb-2">The Solution</h3>
                        <p>${escapeHtml(project.solution)}</p>
                    ` : ''}

                    ${project.outcome ? `
                        <h3 class="text-xl font-semibold mt-6 mb-2">The Outcome</h3>
                        <p>${escapeHtml(project.outcome)}</p>
                    ` : ''}
                </div>
            </div>
        </div>
    `;

    modal.classList.remove('hidden');
    renderIcons();
}

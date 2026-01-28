import { getState } from './state.js';
import { formatDate, escapeHtml } from './utils.js';
import { submitContactForm } from './db.js';

export function renderPublic(container) {
    const state = getState();

    // If loading
    if (!state.siteContent && state.isLoading) {
        container.innerHTML = `
            <div class="flex items-center justify-center min-h-screen">
                <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        `;
        return;
    }

    const content = state.siteContent || {};

    container.innerHTML = `
        ${renderHeader(content)}
        <main class="flex-1">
            ${renderHero(content)}
            ${renderAbout(content)}
            ${renderGallery(state.gallery)}
            ${renderPortfolio(state.projects)}
            ${renderStats(content)}
            ${renderContact(content)}
        </main>
        ${renderFooter(content)}

        <!-- Modals -->
        <div id="project-modal" class="fixed inset-0 z-50 hidden bg-background/80 backdrop-blur-sm">
            <div class="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 sm:rounded-lg">
                <button id="close-project-modal" class="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">
                    <i data-lucide="x" class="h-4 w-4"></i>
                    <span class="sr-only">Close</span>
                </button>
                <div id="project-modal-content"></div>
            </div>
        </div>

        <div id="gallery-modal" class="fixed inset-0 z-50 hidden bg-black/90 backdrop-blur-sm flex items-center justify-center p-4">
             <button id="close-gallery-modal" class="absolute right-4 top-4 z-50 text-white opacity-70 hover:opacity-100">
                <i data-lucide="x" class="h-8 w-8"></i>
            </button>
            <img id="gallery-modal-image" src="" alt="" class="max-h-full max-w-full object-contain rounded-md" />
            <p id="gallery-modal-caption" class="absolute bottom-4 left-0 right-0 text-center text-white/90 font-medium p-4 bg-black/50"></p>
        </div>
    `;

    // Initialize Icons
    if (window.lucide) {
        window.lucide.createIcons();
    }

    // Attach Event Listeners
    attachEventListeners(container, state);
}

function renderHeader(content) {
    return `
    <header class="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div class="container flex h-14 items-center justify-between mx-auto px-4">
            <div class="mr-4 flex">
                <a class="mr-6 flex items-center space-x-2 font-bold" href="#">
                    <span>${escapeHtml(content.siteName || "Portfolio")}</span>
                </a>
                <nav class="hidden md:flex items-center space-x-6 text-sm font-medium">
                    <a href="#about" class="transition-colors hover:text-foreground/80 text-foreground/60">About</a>
                    <a href="#gallery" class="transition-colors hover:text-foreground/80 text-foreground/60">Gallery</a>
                    <a href="#portfolio" class="transition-colors hover:text-foreground/80 text-foreground/60">Projects</a>
                    <a href="#contact" class="transition-colors hover:text-foreground/80 text-foreground/60">Contact</a>
                </nav>
            </div>
            <div class="flex items-center space-x-2">
                <a href="#admin" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 rounded-md px-3">
                    Admin
                </a>
            </div>
        </div>
    </header>
    `;
}

function renderHero(content) {
    return `
    <section id="hero" class="container grid items-center gap-6 pb-8 pt-6 md:py-10 mx-auto px-4 min-h-[60vh]">
        <div class="flex max-w-[980px] flex-col items-start gap-2">
            <h1 class="text-3xl font-extrabold leading-tight tracking-tighter md:text-5xl lg:text-6xl animate-fade-in-up">
                ${escapeHtml(content.heroTitle || "Hero Title")}
            </h1>
            <p class="max-w-[700px] text-lg text-muted-foreground animate-fade-in-up animation-delay-300">
                ${escapeHtml(content.heroSubtitle || "Hero Subtitle")}
            </p>
        </div>
        <div class="flex gap-4 animate-fade-in-up animation-delay-600">
            <a href="${content.ctaLink || '#portfolio'}" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2">
                ${escapeHtml(content.ctaText || "Check out my work")}
            </a>
            <a href="#contact" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                Contact Me
            </a>
        </div>
    </section>
    `;
}

function renderAbout(content) {
    if (content.isAboutSectionVisible === false) return '';
    return `
    <section id="about" class="container py-12 md:py-24 lg:py-32 mx-auto px-4 border-t">
        <div class="grid gap-12 lg:grid-cols-2 lg:gap-16 items-center">
            <div class="space-y-4">
                <h2 class="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">About Me</h2>
                <p class="text-muted-foreground text-lg leading-relaxed">
                    ${escapeHtml(content.aboutText || "About text goes here.").replace(/\n/g, '<br>')}
                </p>
            </div>
            ${content.aboutImageUrl ? `
            <div class="relative aspect-square overflow-hidden rounded-xl border bg-muted shadow-xl">
                <img src="${content.aboutImageUrl}" alt="About" class="object-cover w-full h-full transition-transform hover:scale-105 duration-500" loading="lazy" />
            </div>
            ` : ''}
        </div>
    </section>
    `;
}

function renderGallery(gallery) {
    if (!gallery || gallery.length === 0) return '';
    return `
    <section id="gallery" class="container py-12 md:py-24 lg:py-32 mx-auto px-4 border-t">
        <div class="flex flex-col gap-4 mb-8">
            <h2 class="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Gallery</h2>
            <p class="text-muted-foreground">A collection of my visual work.</p>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            ${gallery.map(item => `
                <div class="group relative aspect-[4/3] overflow-hidden rounded-lg border bg-muted cursor-pointer gallery-item" data-id="${item.id}">
                    <img src="${item.imageUrl}" alt="${escapeHtml(item.title)}" class="object-cover w-full h-full transition-transform duration-300 group-hover:scale-110" loading="lazy" />
                    <div class="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                        <h3 class="text-white font-medium truncate">${escapeHtml(item.title)}</h3>
                    </div>
                </div>
            `).join('')}
        </div>
    </section>
    `;
}

function renderPortfolio(projects) {
    if (!projects || projects.length === 0) return '';
    return `
    <section id="portfolio" class="container py-12 md:py-24 lg:py-32 mx-auto px-4 border-t bg-slate-50/50 dark:bg-slate-950/50">
        <div class="flex flex-col gap-4 mb-8">
            <h2 class="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Featured Projects</h2>
            <p class="text-muted-foreground">Selected works and case studies.</p>
        </div>
        <div class="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            ${projects.map(project => `
                <div class="rounded-lg border bg-card text-card-foreground shadow-sm overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow">
                    <div class="aspect-video w-full overflow-hidden bg-muted relative">
                        <img src="${project.imageUrl}" alt="${escapeHtml(project.title)}" class="object-cover w-full h-full" loading="lazy" />
                    </div>
                    <div class="p-6 flex flex-col flex-1">
                        <h3 class="text-2xl font-semibold leading-none tracking-tight mb-2">${escapeHtml(project.title)}</h3>
                        <p class="text-sm text-muted-foreground line-clamp-2 mb-4 flex-1">${escapeHtml(project.description)}</p>
                        <div class="flex flex-wrap gap-2 mb-4">
                            ${project.toolsUsed ? project.toolsUsed.split(',').map(tool => `
                                <span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80">
                                    ${escapeHtml(tool.trim())}
                                </span>
                            `).join('') : ''}
                        </div>
                        <button class="project-btn inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3 w-full" data-id="${project.id}">
                            View Details
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>
    </section>
    `;
}

function renderStats(content) {
    if (!content.stats || content.stats.length === 0) return '';
    if (content.isStatsSectionVisible === false) return '';
    return `
    <section class="container py-12 md:py-16 mx-auto px-4 border-t">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            ${content.stats.map(stat => `
                <div class="space-y-2">
                    <h3 class="text-4xl font-bold tracking-tighter">${escapeHtml(stat.value)}</h3>
                    <p class="text-sm text-muted-foreground uppercase tracking-wider">${escapeHtml(stat.label)}</p>
                </div>
            `).join('')}
        </div>
    </section>
    `;
}

function renderContact(content) {
    return `
    <section id="contact" class="container py-12 md:py-24 lg:py-32 mx-auto px-4 border-t">
        <div class="grid gap-8 lg:grid-cols-2">
            <div class="space-y-4">
                <h2 class="text-3xl font-bold tracking-tighter sm:text-4xl md:text-5xl">Get in Touch</h2>
                <p class="text-muted-foreground">
                    Interested in working together? Fill out the form or reach out via social media.
                </p>
                ${content.socials ? `
                <div class="flex gap-4 pt-4">
                    ${content.socials.twitter ? `<a href="${content.socials.twitter}" target="_blank" class="text-muted-foreground hover:text-foreground"><i data-lucide="twitter"></i></a>` : ''}
                    ${content.socials.linkedin ? `<a href="${content.socials.linkedin}" target="_blank" class="text-muted-foreground hover:text-foreground"><i data-lucide="linkedin"></i></a>` : ''}
                    ${content.socials.email ? `<a href="mailto:${content.socials.email}" class="text-muted-foreground hover:text-foreground"><i data-lucide="mail"></i></a>` : ''}
                </div>
                ` : ''}
            </div>
            <div class="rounded-lg border bg-card text-card-foreground shadow-sm p-6">
                <form id="contact-form" class="space-y-4">
                    <div class="space-y-2">
                        <label class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" for="name">Name</label>
                        <input class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" id="name" placeholder="Your name" required>
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" for="email">Email</label>
                        <input class="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" id="email" type="email" placeholder="m@example.com" required>
                    </div>
                    <div class="space-y-2">
                        <label class="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" for="message">Message</label>
                        <textarea class="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" id="message" placeholder="Your message..." required></textarea>
                    </div>
                    <button type="submit" class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 w-full">
                        Send Message
                    </button>
                </form>
            </div>
        </div>
    </section>
    `;
}

function renderFooter(content) {
    return `
    <footer class="py-6 md:px-8 md:py-0 border-t">
        <div class="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row mx-auto px-4">
            <p class="text-center text-sm leading-loose text-muted-foreground md:text-left">
                Built with Vanilla HTML, CSS, JS & Firebase.
            </p>
        </div>
    </footer>
    `;
}

function attachEventListeners(container, state) {
    // Project Modals
    const projectBtns = container.querySelectorAll('.project-btn');
    const projectModal = document.getElementById('project-modal');
    const projectModalContent = document.getElementById('project-modal-content');
    const closeProjectModal = document.getElementById('close-project-modal');

    projectBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const projectId = btn.dataset.id;
            const project = state.projects.find(p => p.id === projectId);
            if (project) {
                projectModalContent.innerHTML = `
                    <div class="flex flex-col gap-4">
                        <div class="aspect-video w-full overflow-hidden rounded-md bg-muted relative">
                             <img src="${project.imageUrl}" alt="${escapeHtml(project.title)}" class="object-cover w-full h-full" />
                        </div>
                        <div class="space-y-2">
                            <h3 class="text-2xl font-bold tracking-tight">${escapeHtml(project.title)}</h3>
                            <p class="text-muted-foreground">${escapeHtml(project.description)}</p>
                        </div>
                        <div class="space-y-4 text-sm text-muted-foreground">
                            ${project.problem ? `<p><strong class="text-foreground">Problem:</strong> ${escapeHtml(project.problem)}</p>` : ''}
                            ${project.solution ? `<p><strong class="text-foreground">Solution:</strong> ${escapeHtml(project.solution)}</p>` : ''}
                            ${project.outcome ? `<p><strong class="text-foreground">Outcome:</strong> ${escapeHtml(project.outcome)}</p>` : ''}
                        </div>
                         <div class="flex flex-wrap gap-2">
                            ${project.toolsUsed ? project.toolsUsed.split(',').map(tool => `
                                <span class="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold border-transparent bg-secondary text-secondary-foreground">
                                    ${escapeHtml(tool.trim())}
                                </span>
                            `).join('') : ''}
                        </div>
                    </div>
                `;
                projectModal.classList.remove('hidden');
            }
        });
    });

    if (closeProjectModal) {
        closeProjectModal.addEventListener('click', () => {
            projectModal.classList.add('hidden');
        });
    }

    // Gallery Modal (Lightbox)
    const galleryItems = container.querySelectorAll('.gallery-item');
    const galleryModal = document.getElementById('gallery-modal');
    const galleryImage = document.getElementById('gallery-modal-image');
    const galleryCaption = document.getElementById('gallery-modal-caption');
    const closeGallery = document.getElementById('close-gallery-modal');

    galleryItems.forEach(item => {
        item.addEventListener('click', () => {
            const id = item.dataset.id;
            const img = state.gallery.find(i => i.id === id);
            if (img) {
                galleryImage.src = img.imageUrl;
                galleryCaption.textContent = img.title;
                galleryModal.classList.remove('hidden');
            }
        });
    });

    if (closeGallery) {
        closeGallery.addEventListener('click', () => {
            galleryModal.classList.add('hidden');
        });
    }

    // Contact Form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = contactForm.querySelector('button[type="submit"]');
            const originalText = btn.innerText;
            btn.disabled = true;
            btn.innerText = "Sending...";

            const data = {
                name: document.getElementById('name').value,
                email: document.getElementById('email').value,
                message: document.getElementById('message').value
            };

            const success = await submitContactForm(data);
            if (success) {
                btn.innerText = "Sent!";
                contactForm.reset();
                setTimeout(() => {
                    btn.disabled = false;
                    btn.innerText = originalText;
                }, 3000);
            } else {
                btn.innerText = "Error";
                btn.disabled = false;
            }
        });
    }
}

// ============================================================
// PORTFOLIO ENGINE
// ============================================================

// --- Config ---
const GITHUB_USERNAME = 'Salah-Ahamed';
const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=12`;
const PROJECTS_JSON_URL = 'projects/projects.json';

// --- DOM References ---
const featuredGrid = document.getElementById('featured-grid');
const reposGrid = document.getElementById('repos-grid');
const galleryModal = document.getElementById('gallery-modal');
const galleryImage = document.getElementById('gallery-image');
const galleryTitle = document.getElementById('gallery-title');
const galleryCounter = document.getElementById('gallery-counter');
const galleryDots = document.getElementById('gallery-dots');
const galleryThumbnails = document.getElementById('gallery-thumbnails');
const galleryPrev = document.getElementById('gallery-prev');
const galleryNext = document.getElementById('gallery-next');
const galleryClose = document.getElementById('gallery-close');

// --- State ---
let galleryImages = [];
let galleryCurrentIndex = 0;
let projectsData = [];

// ============================================================
// FEATURED PROJECTS (from projects.json)
// ============================================================
async function fetchFeaturedProjects() {
    try {
        const response = await fetch(PROJECTS_JSON_URL);
        if (!response.ok) throw new Error(`Failed to load projects.json: ${response.status}`);
        projectsData = await response.json();

        featuredGrid.innerHTML = '';

        projectsData.forEach((project, index) => {
            const card = document.createElement('article');
            card.className = 'featured-card';
            card.style.transitionDelay = `${index * 0.1}s`;

            // Pick 3 images for the hero preview (first, middle, last third)
            const previewIndices = getPreviewIndices(project.images.length);
            const imageBasePath = `projects/${project.imageFolder}/`;

            const previewImagesHTML = previewIndices.map(i =>
                `<img class="featured-hero-img" src="${imageBasePath}${project.images[i]}" alt="${project.title} screenshot" loading="lazy">`
            ).join('');

            const techHTML = project.tech.map(t =>
                `<span class="featured-tech-tag">${t}</span>`
            ).join('');

            card.innerHTML = `
                <div class="featured-card-images">
                    ${previewImagesHTML}
                    <span class="featured-image-count">
                        <i class="fa-regular fa-images"></i>
                        ${project.images.length} screenshots
                    </span>
                </div>
                <div class="featured-card-content">
                    <p class="featured-card-subtitle">${project.subtitle}</p>
                    <h3 class="featured-card-title">${project.title}</h3>
                    <p class="featured-card-desc">${project.description}</p>
                    <div class="featured-card-tech">${techHTML}</div>
                    <div class="featured-card-actions">
                        <button class="featured-action-btn gallery-trigger" data-project-id="${project.id}">
                            <i class="fa-regular fa-images"></i> View Screenshots
                        </button>
                        ${project.github ? `
                            <a href="${project.github}" target="_blank" class="featured-action-btn" onclick="event.stopPropagation();">
                                <i class="fa-brands fa-github"></i> Source
                            </a>
                        ` : ''}
                    </div>
                </div>
            `;

            // Click entire card to open gallery
            card.addEventListener('click', (e) => {
                // Don't open gallery if clicking the GitHub link
                if (e.target.closest('a[href]')) return;
                openGallery(project.id);
            });

            featuredGrid.appendChild(card);
        });

        // Initialize scroll animations for featured cards
        observeElements('.featured-card');

    } catch (error) {
        console.error('Error loading featured projects:', error);
        featuredGrid.innerHTML = `
            <div class="error-state">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p>Failed to load featured projects.</p>
            </div>
        `;
    }
}

function getPreviewIndices(total) {
    if (total <= 1) return [0];
    if (total <= 2) return [0, 1];
    const mid = Math.floor(total / 2);
    return [0, mid, total - 1];
}

// ============================================================
// GALLERY / LIGHTBOX
// ============================================================
function openGallery(projectId) {
    const project = projectsData.find(p => p.id === projectId);
    if (!project) return;

    const basePath = `projects/${project.imageFolder}/`;
    galleryImages = project.images.map(img => basePath + img);
    galleryCurrentIndex = 0;

    galleryTitle.textContent = project.title;

    // Build dots
    galleryDots.innerHTML = galleryImages.map((_, i) =>
        `<button class="gallery-dot ${i === 0 ? 'active' : ''}" data-index="${i}" aria-label="Go to image ${i + 1}"></button>`
    ).join('');

    // Build thumbnails
    galleryThumbnails.innerHTML = galleryImages.map((src, i) =>
        `<img class="gallery-thumb ${i === 0 ? 'active' : ''}" src="${src}" data-index="${i}" alt="Thumbnail ${i + 1}" loading="lazy">`
    ).join('');

    updateGalleryImage();
    galleryModal.classList.add('active');
    galleryModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('gallery-open');
}

function closeGallery() {
    galleryModal.classList.remove('active');
    galleryModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('gallery-open');
}

function updateGalleryImage() {
    const img = galleryImage;
    img.classList.add('loading');
    img.src = galleryImages[galleryCurrentIndex];
    img.onload = () => img.classList.remove('loading');

    galleryCounter.textContent = `${galleryCurrentIndex + 1} / ${galleryImages.length}`;

    // Update dots
    galleryDots.querySelectorAll('.gallery-dot').forEach((dot, i) => {
        dot.classList.toggle('active', i === galleryCurrentIndex);
    });

    // Update thumbnails
    galleryThumbnails.querySelectorAll('.gallery-thumb').forEach((thumb, i) => {
        thumb.classList.toggle('active', i === galleryCurrentIndex);
        if (i === galleryCurrentIndex) {
            thumb.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    });
}

function galleryGoTo(index) {
    galleryCurrentIndex = ((index % galleryImages.length) + galleryImages.length) % galleryImages.length;
    updateGalleryImage();
}

function galleryPrevImage() { galleryGoTo(galleryCurrentIndex - 1); }
function galleryNextImage() { galleryGoTo(galleryCurrentIndex + 1); }

// Gallery event listeners
galleryClose.addEventListener('click', closeGallery);
galleryPrev.addEventListener('click', galleryPrevImage);
galleryNext.addEventListener('click', galleryNextImage);

galleryDots.addEventListener('click', (e) => {
    const dot = e.target.closest('.gallery-dot');
    if (dot) galleryGoTo(parseInt(dot.dataset.index));
});

galleryThumbnails.addEventListener('click', (e) => {
    const thumb = e.target.closest('.gallery-thumb');
    if (thumb) galleryGoTo(parseInt(thumb.dataset.index));
});

// Click backdrop to close
document.querySelector('.gallery-backdrop').addEventListener('click', closeGallery);

// Keyboard navigation
document.addEventListener('keydown', (e) => {
    if (!galleryModal.classList.contains('active')) return;
    if (e.key === 'Escape') closeGallery();
    if (e.key === 'ArrowLeft') galleryPrevImage();
    if (e.key === 'ArrowRight') galleryNextImage();
});

// Touch/swipe support for mobile gallery
let touchStartX = 0;
let touchEndX = 0;

galleryModal.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

galleryModal.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const diff = touchStartX - touchEndX;
    if (Math.abs(diff) > 60) {
        if (diff > 0) galleryNextImage();
        else galleryPrevImage();
    }
}, { passive: true });

// ============================================================
// GITHUB REPOS (from API)
// ============================================================
async function fetchGitHubRepos() {
    try {
        const response = await fetch(GITHUB_API_URL);
        if (!response.ok) throw new Error('GitHub API error');
        const repos = await response.json();

        reposGrid.innerHTML = '';

        // Get the list of featured project repo names to exclude from GitHub repos
        const featuredRepoNames = projectsData.map(p => {
            // Extract repo name from github URL
            if (!p.github) return null;
            const parts = p.github.split('/');
            return parts[parts.length - 1]?.toLowerCase();
        }).filter(Boolean);

        // Repos to hide from the portfolio (still on GitHub, just not shown here)
        const hiddenRepos = [
            'salah_portfolio',
            'salah-ahamed',
            'salah-ahamed.github.io',
            'wells-fargo-task-2',
        ];

        repos.forEach((repo, index) => {
            if (repo.fork && !repo.description) return;

            // Skip repos that are already featured
            if (featuredRepoNames.includes(repo.name.toLowerCase())) return;

            // Skip hidden repos
            if (hiddenRepos.includes(repo.name.toLowerCase())) return;

            const card = document.createElement('article');
            card.className = 'repo-card';
            card.style.transitionDelay = `${index * 0.05}s`;

            const updateDate = new Date(repo.updated_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            card.innerHTML = `
                <div class="repo-header">
                    <i class="fa-regular fa-folder repo-icon"></i>
                    <div class="repo-links">
                        ${repo.homepage ? `<a href="${repo.homepage}" target="_blank" title="Live Demo"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
                        <a href="${repo.html_url}" target="_blank" title="Source Code"><i class="fa-brands fa-github"></i></a>
                    </div>
                </div>
                <h3 class="repo-title">${formatTitle(repo.name)}</h3>
                <p class="repo-desc">${repo.description || 'A project currently under development.'}</p>
                <div class="repo-footer">
                    ${repo.language ? `<span class="repo-stat"><i class="fa-solid fa-circle"></i> ${repo.language}</span>` : ''}
                    ${repo.stargazers_count > 0 ? `<span class="repo-stat"><i class="fa-regular fa-star"></i> ${repo.stargazers_count}</span>` : ''}
                    <span class="repo-stat" style="margin-left: auto;">
                        <i class="fa-regular fa-clock"></i> ${updateDate}
                    </span>
                </div>
            `;

            reposGrid.appendChild(card);
        });

        observeElements('.repo-card');

    } catch (error) {
        console.error('Error fetching repos:', error);
        reposGrid.innerHTML = `
            <div class="error-state">
                <i class="fa-solid fa-triangle-exclamation"></i>
                <p>Failed to load GitHub repos. Please try again later.</p>
            </div>
        `;
    }
}

// ============================================================
// UTILITIES
// ============================================================
function formatTitle(str) {
    return str
        .replace(/[-_]/g, ' ')
        .replace(/(^\w{1})|(\s+\w{1})/g, letter => letter.toUpperCase());
}

// ============================================================
// SCROLL ANIMATIONS (IntersectionObserver)
// ============================================================
function observeElements(selector) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('anim-visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -40px 0px'
    });

    document.querySelectorAll(selector).forEach(el => observer.observe(el));
}

// ============================================================
// NAV SCROLL EFFECT
// ============================================================
function initNavScrollEffect() {
    const nav = document.getElementById('navbar');
    if (!nav) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            requestAnimationFrame(() => {
                nav.classList.toggle('scrolled', window.scrollY > 50);
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });
}

// ============================================================
// INITIALIZE
// ============================================================
document.addEventListener('DOMContentLoaded', async () => {
    // Set year
    document.getElementById('year').textContent = new Date().getFullYear();

    // Nav scroll effect
    initNavScrollEffect();

    // Observe initial animated elements (hero, section headers)
    observeElements('.anim-target');

    // Load featured projects first, then GitHub repos
    await fetchFeaturedProjects();
    fetchGitHubRepos();
});

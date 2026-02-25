// Set current year in footer
document.getElementById('year').textContent = new Date().getFullYear();

// GitHub Username targeting
const username = 'Salah-Ahamed';
const apiUrl = `https://api.github.com/users/${username}/repos?sort=updated&per_page=10`;

// Setup grid container
const projectsGrid = document.getElementById('projects-grid');

// Fetch user repositories
async function fetchProjects() {
    try {
        const response = await fetch(apiUrl);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();

        // Filter out empty or irrelevant repos if necessary
        // In this case, removing forks or empty description repos could be done, 
        // but we'll show all public repos focused on his profile.

        // Clear loading state
        projectsGrid.innerHTML = '';

        // Render project cards
        data.forEach(repo => {
            // Exclude empty forks if it doesn't represent his core work
            if (repo.fork && !repo.description) return;

            const card = document.createElement('article');
            card.className = 'project-card';

            const languagesUrl = repo.languages_url;

            // Format dates
            const updateDate = new Date(repo.updated_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric'
            });

            card.innerHTML = `
                <div class="project-header">
                    <i class="fa-regular fa-folder folder-icon"></i>
                    <div class="project-links">
                        ${repo.homepage ? `<a href="${repo.homepage}" target="_blank" title="Live Demo"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}
                        <a href="${repo.html_url}" target="_blank" title="Source Code"><i class="fa-brands fa-github"></i></a>
                    </div>
                </div>
                <h3 class="project-title">${formatTitle(repo.name)}</h3>
                <p class="project-desc">${repo.description || 'A fascinating project currently under development.'}</p>
                <div class="project-footer">
                    ${repo.language ? `<span class="project-stat"><i class="fa-solid fa-code"></i> ${repo.language}</span>` : ''}
                    <span class="project-stat" style="margin-left: auto;">
                        <i class="fa-regular fa-clock"></i> ${updateDate}
                    </span>
                </div>
            `;

            projectsGrid.appendChild(card);
        });

        // Add hover 3D effect to cards
        init3DCardEffect();

    } catch (error) {
        console.error('Error fetching projects:', error);
        projectsGrid.innerHTML = `
            <div class="loading-state" style="color: #ef4444;">
                <i class="fa-solid fa-triangle-exclamation" style="font-size: 2rem; margin-bottom: 1rem;"></i>
                <p>Failed to load projects. Please try again later.</p>
            </div>
        `;
    }
}

// Helper to format repo names (e.g. from discord-mic-record to Discord Mic Record)
function formatTitle(str) {
    return str.replace(/-/g, ' ').replace(/(^\w{1})|(\s+\w{1})/g, letter => letter.toUpperCase());
}

// 3D Hover Effect for Project Cards
function init3DCardEffect() {
    const cards = document.querySelectorAll('.project-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;

            const multiplier = 20; // smaller = more rotation
            const yRotation = multiplier * x / rect.width;
            const xRotation = -multiplier * y / rect.height;

            const string = `
                perspective(500px)
                scale(1.02)
                rotateX(${xRotation}deg)
                rotateY(${yRotation}deg)
            `;
            card.style.transform = string;
        });

        card.addEventListener('mouseout', () => {
            card.style.transform = `
                perspective(500px)
                scale(1)
                rotateX(0)
                rotateY(0)
            `;
        });
    });
}

// Initialize
document.addEventListener('DOMContentLoaded', fetchProjects);

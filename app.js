// DevVault is a secure, local-first GitHub repository and code snippet manager.

document.addEventListener('DOMContentLoaded', () => {

    let savedRepos = JSON.parse(localStorage.getItem('devvault_saved_repos')) || [];

    let paginationState = {
        search: { page: 1, query: '' },
        trending: { page: 1 },
        starred: { page: 1 },
        'explore-langs': { page: 1, query: 'language:python' },
        apps: { page: 1 },
        websites: { page: 1 },
        'my-repos': { page: 1 },
        'ai-ml': { page: 1 },
        'first-issues': { page: 1 },
        'cli-tools': { page: 1 }
    };

    let fetchTimers = {};

    const colorConfig = {
        violet: { border: 'hover:border-violet-500/60', shadow: 'hover:shadow-[0_0_20px_rgba(139,92,246,0.15)]', icon: 'text-violet-500' },
        emerald: { border: 'hover:border-emerald-500/60', shadow: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]', icon: 'text-emerald-500' },
        yellow: { border: 'hover:border-yellow-500/60', shadow: 'hover:shadow-[0_0_20px_rgba(234,179,8,0.15)]', icon: 'text-yellow-500' },
        blue: { border: 'hover:border-blue-500/60', shadow: 'hover:shadow-[0_0_20px_rgba(59,130,246,0.15)]', icon: 'text-blue-500' },
        cyan: { border: 'hover:border-cyan-400/60', shadow: 'hover:shadow-[0_0_20px_rgba(34,211,238,0.15)]', icon: 'text-cyan-400' },
        pink: { border: 'hover:border-pink-400/60', shadow: 'hover:shadow-[0_0_20px_rgba(244,114,182,0.15)]', icon: 'text-pink-400' },
        orange: { border: 'hover:border-orange-500/60', shadow: 'hover:shadow-[0_0_20px_rgba(249,115,22,0.15)]', icon: 'text-orange-500' },
        teal: { border: 'hover:border-teal-500/60', shadow: 'hover:shadow-[0_0_20px_rgba(20,184,166,0.15)]', icon: 'text-teal-500' },
        rose: { border: 'hover:border-rose-500/60', shadow: 'hover:shadow-[0_0_20px_rgba(244,63,94,0.15)]', icon: 'text-rose-500' },
        indigo: { border: 'hover:border-indigo-500/60', shadow: 'hover:shadow-[0_0_20px_rgba(99,102,241,0.15)]', icon: 'text-indigo-500' },
        white: { border: 'hover:border-zinc-300/60', shadow: 'hover:shadow-[0_0_20px_rgba(255,255,255,0.1)]', icon: 'text-zinc-100' }
    };

    const langColors = {
        'JavaScript': 'bg-yellow-400', 'TypeScript': 'bg-blue-500', 'Python': 'bg-blue-600',
        'Java': 'bg-red-500', 'C++': 'bg-pink-600', 'Ruby': 'bg-red-600', 'Go': 'bg-cyan-500',
        'Rust': 'bg-orange-600', 'Dart': 'bg-cyan-400', 'PHP': 'bg-indigo-400',
        'HTML': 'bg-orange-500', 'CSS': 'bg-blue-400'
    };

    function getLangColorClass(lang) { return langColors[lang] || 'bg-zinc-500'; }

    function timeAgo(dateString) {
        if (!dateString) return 'Unknown';
        const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);
        let interval = seconds / 31536000;
        if (interval > 1) return Math.floor(interval) + "y ago";
        interval = seconds / 2592000;
        if (interval > 1) return Math.floor(interval) + "mo ago";
        interval = seconds / 86400;
        if (interval > 1) return Math.floor(interval) + "d ago";
        interval = seconds / 3600;
        if (interval > 1) return Math.floor(interval) + "h ago";
        interval = seconds / 60;
        if (interval > 1) return Math.floor(interval) + "m ago";
        return Math.floor(seconds) + "s ago";
    }

    setInterval(() => {
        Object.keys(fetchTimers).forEach(type => {
            const el = document.getElementById(`time-${type}`);
            if(el) el.textContent = `Last fetched: ${timeAgo(fetchTimers[type])}`;
        });
    }, 10000);

    function saveToLocalStorage() { localStorage.setItem('devvault_saved_repos', JSON.stringify(savedRepos)); }
    function isSaved(repoId) { return savedRepos.some(r => r.id === repoId); }

    // --- 2. API Fetching (Direct, Valid GitHub Qualifiers) ---
    async function fetchGitHubData(type, page = 1, searchQuery = '') {
        try {
            let url = '';
            const perPage = 6;

            switch(type) {
                case 'trending':
                    const date = new Date();
                    date.setDate(date.getDate() - 7);
                    const queryDate = date.toISOString().split('T')[0];
                    url = `https://api.github.com/search/repositories?q=created:>${queryDate}&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'starred':
                    url = `https://api.github.com/search/repositories?q=stars:>50000&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'ai-ml':
                    // Clean single-topic qualifier
                    url = `https://api.github.com/search/repositories?q=topic:machine-learning&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'first-issues':
                    url = `https://api.github.com/search/repositories?q=good-first-issues:>5&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'cli-tools':
                    // Clean single-topic qualifier
                    url = `https://api.github.com/search/repositories?q=topic:cli&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'explore-langs':
                    url = `https://api.github.com/search/repositories?q=${encodeURIComponent(searchQuery)}&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'apps':
                    url = `https://api.github.com/search/repositories?q=topic:app&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'websites':
                    url = `https://api.github.com/search/repositories?q=topic:portfolio&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'search':
                    url = `https://api.github.com/search/repositories?q=${encodeURIComponent(searchQuery)}&sort=stars&order=desc&per_page=${perPage}&page=${page}`;
                    break;
                case 'my-repos':
                    url = `https://api.github.com/user/repos?sort=updated&per_page=${perPage}&page=${page}`;
                    break;
            }

            const headers = { 'Accept': 'application/vnd.github.v3+json' };
            const token = localStorage.getItem('devvault_github_token');

            if (token && token !== 'null' && token !== 'undefined') {
                headers['Authorization'] = `Bearer ${token}`;
            } else if (type === 'my-repos') {
                throw new Error("Unauthorized");
            }

            const response = await fetch(url, { headers });

            if (!response.ok) {
                if (response.status === 403) throw new Error("RateLimit");
                if (response.status === 401) throw new Error("Unauthorized");
                if (response.status === 422) throw new Error("Unprocessable");
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            return Array.isArray(data) ? data : (data.items || []);
        } catch (error) {
            return error.message;
        }
    }

    // --- 3. UI Card Rendering ---
    function createRepoCardHTML(repo, themeName) {
        const theme = colorConfig[themeName] || colorConfig.white;
        const saved = isSaved(repo.id);
        const bookmarkIcon = saved ? `ph-fill ph-bookmark-simple ${theme.icon}` : `ph ph-bookmark-simple text-zinc-400 hover:${theme.icon}`;
        const langColor = getLangColorClass(repo.language);

        const safeRepoObj = JSON.stringify({
            id: repo.id, full_name: repo.full_name, description: repo.description,
            stargazers_count: repo.stargazers_count, language: repo.language,
            forks_count: repo.forks_count, html_url: repo.html_url, updated_at: repo.updated_at
        }).replace(/"/g, '&quot;');

        return `
            <div class="repo-card bg-[#09090b] border border-zinc-800 p-6 rounded-xl transition-all flex flex-col group cursor-pointer ${theme.border} ${theme.shadow}" onclick="window.open('${repo.html_url}', '_blank')">
                <div class="flex justify-between items-start mb-3">
                    <h3 class="text-zinc-100 font-semibold text-lg group-hover:${theme.icon} transition-colors flex items-center truncate pr-2">
                        ${repo.full_name.split('/')[0]} / ${repo.full_name.split('/')[1] || ''}
                    </h3>
                    <div class="flex items-center space-x-3 shrink-0">
                        <div class="flex items-center ${theme.icon} text-sm bg-zinc-900 px-2 py-1 rounded border border-zinc-800">
                            <i class="ph-fill ph-star mr-1.5"></i> ${(repo.stargazers_count / 1000 || 0).toFixed(1)}k
                        </div>
                        <button class="p-1.5 hover:bg-zinc-800 rounded-md transition-colors" onclick="event.stopPropagation(); toggleRepoSave(this, ${safeRepoObj}, '${themeName}')">
                            <i class="${bookmarkIcon} text-lg transition-colors"></i>
                        </button>
                    </div>
                </div>
                <p class="text-zinc-500 text-sm mb-5 line-clamp-2 flex-grow">${repo.description || 'No description provided.'}</p>
                <div class="flex items-center justify-between mt-auto">
                    <div class="flex items-center space-x-4">
                        <span class="flex items-center text-xs text-zinc-300 font-medium"><span class="w-2.5 h-2.5 rounded-full ${langColor} mr-2"></span> ${repo.language || 'Mixed'}</span>
                        <span class="flex items-center text-xs text-zinc-500"><i class="ph ph-git-fork mr-1"></i> ${repo.forks_count || 0}</span>
                    </div>
                    <span class="text-[10px] text-zinc-500 font-mono tracking-wider">Updated ${timeAgo(repo.updated_at)}</span>
                </div>
            </div>
        `;
    }

    window.toggleRepoSave = function(btnElement, repoObj, themeName) {
        const existsIndex = savedRepos.findIndex(r => r.id === repoObj.id);
        if (existsIndex > -1) savedRepos.splice(existsIndex, 1);
        else savedRepos.push(repoObj);

        saveToLocalStorage();

        const theme = colorConfig[themeName] || colorConfig.white;
        const icon = btnElement.querySelector('i');

        if(isSaved(repoObj.id)) icon.className = `ph-fill ph-bookmark-simple ${theme.icon} text-lg transition-colors`;
        else icon.className = `ph ph-bookmark-simple text-zinc-400 hover:${theme.icon} text-lg transition-colors`;

        if(document.getElementById('view-saved').classList.contains('block')) renderSavedRepos();
    };

    function renderSavedRepos() {
        const container = document.getElementById('saved-container');
        if (!container) return;
        if (savedRepos.length === 0) {
            container.innerHTML = `<div class="col-span-full text-center py-10 text-zinc-500 border border-dashed border-zinc-800 rounded-xl">No saved repositories yet. Search or browse to add some!</div>`;
            return;
        }
        container.innerHTML = savedRepos.map(repo => createRepoCardHTML(repo, 'violet')).join('');
    }

    async function loadSectionData(type, themeName, isAppend = false) {
        const container = document.getElementById(`${type}-container`);
        const wrapper = document.getElementById(`${type}-load-more-wrapper`);
        const timeEl = document.getElementById(`time-${type}`);

        if (!isAppend) {
            container.innerHTML = `<div class="col-span-full text-center py-10 text-zinc-500"><i class="ph ph-spinner animate-spin text-2xl mb-2"></i><br>Fetching live data from GitHub...</div>`;
            if (wrapper) wrapper.classList.add('hidden');
            if(timeEl) timeEl.textContent = 'Updating...';
        }

        const page = paginationState[type].page;
        const query = paginationState[type].query || '';

        const repos = await fetchGitHubData(type, page, query);

        if (!isAppend) container.innerHTML = '';

        if (typeof repos === 'string') {
            if(timeEl) timeEl.textContent = 'Failed';
            if (repos === "RateLimit") {
                container.innerHTML = `<div class="col-span-full text-center py-10 text-red-400"><i class="ph ph-warning-circle text-3xl mb-2"></i><br>GitHub API rate limit exceeded.</div>`;
            } else if (repos === "Unauthorized") {
                container.innerHTML = `<div class="col-span-full text-center py-10 text-red-400"><i class="ph ph-lock-key text-3xl mb-2"></i><br>Requires GitHub Login. Please authenticate.</div>`;
            } else {
                container.innerHTML = `<div class="col-span-full text-center py-10 text-red-400"><i class="ph ph-warning text-3xl mb-2"></i><br>Failed to fetch data (${repos}).</div>`;
            }
            return;
        }

        if (repos && repos.length > 0) {
            const html = repos.map(repo => createRepoCardHTML(repo, themeName)).join('');
            container.insertAdjacentHTML('beforeend', html);
            if (wrapper) wrapper.classList.remove('hidden');

            fetchTimers[type] = new Date().toISOString();
            if(timeEl) timeEl.textContent = `Last fetched: just now`;
        } else if (!isAppend) {
            container.innerHTML = `<div class="col-span-full text-center py-10 text-zinc-500">No results found.</div>`;
            if(timeEl) timeEl.textContent = 'No results';
        }
    }

    // --- 4. Navigation & View State Management ---
    const navBtns = document.querySelectorAll('.nav-btn');
    const views = document.querySelectorAll('.dashboard-view');
    let activeViewId = localStorage.getItem('devvault_active_view') || 'view-saved';

    function switchToView(targetId, colorStr, iconName, btnElement) {
        localStorage.setItem('devvault_active_view', targetId);

        navBtns.forEach(b => {
            const bIcon = b.dataset.icon;
            const bColor = b.dataset.color || 'white';
            const iconEl = b.querySelector('i');

            b.className = "nav-btn w-full flex items-center space-x-3 px-3 py-2 text-zinc-400 hover:text-zinc-100 hover:bg-[#121214] rounded-lg transition-colors group";
            if (iconEl) iconEl.className = `ph ${bIcon} text-lg group-hover:text-${bColor === 'white' ? 'zinc-100' : bColor + '-500'} transition-colors`;
        });

        views.forEach(view => {
            view.classList.add('hidden');
            view.classList.remove('block');
        });

        const targetView = document.getElementById(targetId);
        if(targetView) {
            targetView.classList.remove('hidden');
            targetView.classList.add('block');
        }

        if(btnElement) {
            const tailwindColor = colorStr === 'white' ? 'zinc-100' : `${colorStr}-500`;
            btnElement.className = `nav-btn w-full flex items-center space-x-3 px-3 py-2 bg-[#121214] text-${tailwindColor} rounded-lg border border-zinc-800 font-medium transition-colors group active-nav`;

            const activeIcon = btnElement.querySelector('i');
            if (activeIcon) activeIcon.className = `ph-fill ${iconName} text-lg text-${tailwindColor}`;
        }

        if(targetId === 'view-profile') {
            const name = localStorage.getItem('devvault_user_name') || 'Guest Developer';
            const avatar = localStorage.getItem('devvault_user_avatar') || 'https://via.placeholder.com/150';
            document.getElementById('profile-name').textContent = name;
            document.getElementById('profile-avatar').src = avatar;
        }
    }

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const color = btn.getAttribute('data-color') || 'white';
            const icon = btn.getAttribute('data-icon');

            switchToView(targetId, color, icon, btn);

            const stateKeyMap = {
                'view-trending': 'trending',
                'view-starred': 'starred',
                'view-explore-langs': 'explore-langs',
                'view-apps': 'apps',
                'view-websites': 'websites',
                'view-my-repos': 'my-repos',
                'view-ai-ml': 'ai-ml',
                'view-first-issues': 'first-issues',
                'view-cli-tools': 'cli-tools'
            };
            const stateKey = stateKeyMap[targetId];
            if(stateKey && paginationState[stateKey].page === 1 && !fetchTimers[stateKey]) {
                loadSectionData(stateKey, color);
            }
        });
    });

    // --- 5. Refresh Buttons ---
    document.querySelectorAll('.refresh-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = e.currentTarget.getAttribute('data-target');
            const themeMap = {
                trending: 'emerald',
                starred: 'yellow',
                'explore-langs': 'orange',
                apps: 'cyan',
                websites: 'pink',
                search: 'white',
                'my-repos': 'blue',
                'ai-ml': 'teal',
                'first-issues': 'rose',
                'cli-tools': 'indigo'
            };

            if(paginationState[type]) paginationState[type].page = 1;
            loadSectionData(type, themeMap[type] || 'white', false);
        });
    });

    // --- 6. Tech Stack Explorer Filters ---
    const langPills = document.querySelectorAll('.lang-pill');
    langPills.forEach(pill => {
        pill.addEventListener('click', (e) => {
            langPills.forEach(p => p.className = "lang-pill px-4 py-1.5 rounded-full text-sm font-medium transition-colors bg-[#121214] text-zinc-400 border border-zinc-800 hover:text-zinc-200");
            e.target.className = "lang-pill px-4 py-1.5 rounded-full text-sm font-medium transition-colors bg-orange-500/20 text-orange-400 border border-orange-500/50";

            const query = e.target.getAttribute('data-query');
            paginationState['explore-langs'].page = 1;
            paginationState['explore-langs'].query = query;
            loadSectionData('explore-langs', 'orange', false);
        });
    });

    // --- 7. Search & Load More ---
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const query = e.target.value.trim();
                if (query) {
                    paginationState.search.page = 1;
                    paginationState.search.query = query;
                    document.getElementById('search-query-display').textContent = `"${query}"`;
                    switchToView('view-search', 'white', '', null);
                    loadSectionData('search', 'white', false);
                }
            }
        });
    }

    document.querySelectorAll('.load-more-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const type = e.target.getAttribute('data-target');
            paginationState[type].page += 1;

            const themeMap = {
                trending: 'emerald',
                starred: 'yellow',
                'explore-langs': 'orange',
                apps: 'cyan',
                websites: 'pink',
                search: 'white',
                'my-repos': 'blue',
                'ai-ml': 'teal',
                'first-issues': 'rose',
                'cli-tools': 'indigo'
            };

            const originalText = e.target.textContent;
            e.target.innerHTML = '<i class="ph ph-spinner animate-spin"></i> Loading...';

            loadSectionData(type, themeMap[type], true).then(() => {
                e.target.textContent = originalText;
            });
        });
    });

    // --- 8. System Controls ---
    const btnLogout = document.getElementById('btn-logout');
    if (btnLogout) {
        btnLogout.addEventListener('click', () => {
            localStorage.clear();
            window.location.href = 'index.html';
        });
    }

    document.getElementById('clear-cache-btn')?.addEventListener('click', () => {
        if(confirm("Are you sure? This will delete all saved repos!")) {
            localStorage.removeItem('devvault_saved_repos');
            savedRepos = [];
            renderSavedRepos();
            alert("Local storage wiped.");
        }
    });

    // --- INIT APP ---
    renderSavedRepos();

    const activeBtn = document.querySelector(`.nav-btn[data-target="${activeViewId}"]`);
    if(activeBtn) {
        activeBtn.click();
    } else {
        switchToView('view-saved', 'violet', 'ph-bookmark-simple', document.querySelector('.nav-btn[data-target="view-saved"]'));
    }
});
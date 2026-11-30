/* ============================================
   个人学术主页 — 主逻辑
   Academic Homepage — Main Logic
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initLanguage();
    initProgressBar();
    initRevealObserver();
    initBackToTop();
    renderNews();
    renderAwards();
    renderExperience();
    renderEducation();
    renderPublications();
    renderResearchInterests();
    renderStats();
    renderPersonalInfo();
    initNavigation();
    initPubFilters();
    addRevealClasses();
});

/* ============================================
   语言切换 / Language Toggle
   ============================================ */
function initLanguage() {
    currentLang = localStorage.getItem('lang') || 'en';
    applyLanguage();

    const toggle = document.getElementById('lang-toggle');
    if (toggle) {
        toggle.addEventListener('click', () => {
            currentLang = currentLang === 'en' ? 'zh' : 'en';
            localStorage.setItem('lang', currentLang);
            applyLanguage();
            renderNews();
            renderAwards();
            renderExperience();
            renderEducation();
            renderPublications(getActiveFilter(), getActiveYear());
            renderResearchInterests();
            renderPersonalInfo();
            updateLangToggleUI();
        });
    }
}

function applyLanguage() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (i18n[key] && i18n[key][currentLang]) {
            const text = i18n[key][currentLang];
            el.innerHTML = text.includes('<') ? text : escapeHtml(text);
        }
    });

    const riLabel = document.getElementById('ri-label');
    if (riLabel) {
        riLabel.textContent = currentLang === 'zh' ? '研究方向' : 'Research Interests';
    }

    const pubLegend = document.getElementById('pub-legend');
    if (pubLegend) {
        pubLegend.textContent = currentLang === 'zh'
            ? '注：† 共同第一作者 · ‡ 项目负责人 · * 通讯作者'
            : '† Equal contribution · ‡ Project lead · * Corresponding author';
    }

    document.documentElement.lang = currentLang === 'zh' ? 'zh-CN' : 'en';
    document.title = 'Xi Yu | 余玺';
    updateLangToggleUI();
}

function updateLangToggleUI() {
    const toggle = document.getElementById('lang-toggle');
    if (toggle) {
        const label = toggle.querySelector('.lang-label');
        if (label) label.textContent = currentLang === 'en' ? '中' : 'EN';
        toggle.title = currentLang === 'en' ? '切换到中文' : 'Switch to English';
    }
}

function getActiveFilter() {
    const active = document.querySelector('.pub-filter.active');
    return active ? active.dataset.filter : 'all';
}

function getActiveYear() {
    const active = document.querySelector('.pub-year-btn.active');
    return active ? active.dataset.year : 'all';
}

/* ============================================
   暗色模式 / Dark Mode
   ============================================ */
function initTheme() {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);

    const toggle = document.getElementById('theme-toggle');
    if (toggle) {
        toggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
        });
    }

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
            document.documentElement.setAttribute('data-theme', e.matches ? 'dark' : 'light');
        }
    });
}

/* ============================================
   返回顶部按钮 / Back to Top
   ============================================ */
function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    const toggle = () => {
        btn.classList.toggle('visible', window.scrollY > 360);
    };

    window.addEventListener('scroll', toggle, { passive: true });
    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* ============================================
   渲染研究方向 / Render Research Interests
   ============================================ */
function renderResearchInterests() {
    const container = document.getElementById('ri-tags');
    if (!container) return;

    container.innerHTML = researchInterests.map(ri => {
        const text = currentLang === 'zh' ? ri.zh : ri.en;
        return `<span class="ri-tag">${escapeHtml(text)}</span>`;
    }).join('');
}

/* ============================================
   滚动进度条 / Scroll Progress Bar
   ============================================ */
function initProgressBar() {
    const bar = document.createElement('div');
    bar.className = 'scroll-progress';
    bar.id = 'scroll-progress';
    document.body.prepend(bar);

    window.addEventListener('scroll', () => {
        const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
        const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const progress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
        bar.style.width = progress + '%';
    }, { passive: true });
}

/* ============================================
   滚动揭示 / Scroll Reveal
   ============================================ */
let revealObserver = null;

function initRevealObserver() {
    refreshRevealObserver();
}

function addRevealClasses() {
    const heroContent = document.querySelector('.hero-content');
    if (heroContent) {
        heroContent.classList.add('reveal', 'revealed');
    }

    document.querySelectorAll('.section-title, .about-content, .stat-card').forEach(el => {
        el.classList.add('reveal');
    });

    refreshRevealObserver();
}

function refreshRevealObserver() {
    if (!revealObserver) {
        revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.08,
            rootMargin: '0px 0px -24px 0px'
        });
    }

    document.querySelectorAll('.reveal:not(.revealed)').forEach(el => {
        revealObserver.observe(el);
    });
}

/* ============================================
   渲染个人信息 / Render Personal Info
   ============================================ */
function renderPersonalInfo() {
    const emailLink = document.getElementById('email-link');
    const emailText = document.getElementById('email-text');
    if (emailLink && personalInfo.email) emailLink.href = `mailto:${personalInfo.email}`;
    if (emailText && personalInfo.email) emailText.textContent = personalInfo.email;

    const bioEl = document.getElementById('hero-bio');
    if (bioEl) {
        const bioText = currentLang === 'zh' ? personalInfo.bioZh : personalInfo.bioEn;
        bioEl.innerHTML = bioText
            .split('\n')
            .map(line => `<span class="hero-bio-line">${escapeHtml(line)}</span>`)
            .join('');
    }

    const aboutPara = document.getElementById('about-paragraph');
    if (aboutPara) {
        aboutPara.innerHTML = currentLang === 'zh'
            ? `我是<strong>深圳技术大学未来技术学院</strong>2025级本科生，现于<strong>IID-个性化智能实验室</strong>担任本科生研究助理（指导教师：何秀强教授、唐兴副教授）。我的研究兴趣主要聚焦于<span class="hl">大模型智能体（Agent）</span>、<span class="hl">智能体记忆（Memory）</span>、<span class="hl">个性化智能</span>以及<span class="hl">机器学习</span>相关方法。`
            : `I am an undergraduate student (Class of 2025) at the <strong>Future Technology School, Shenzhen Technology University</strong>, and an Undergraduate Research Assistant at the <strong>IID — Personalized Intelligence Lab</strong> under the supervision of Prof. Xiuqiang He and Assoc. Prof. Xing Tang. My research focuses on <span class="hl">LLM agents</span>, <span class="hl">agent memory</span>, <span class="hl">personalization</span>, and <span class="hl">machine learning</span>.`;
    }

    const links = document.querySelectorAll('.hero-link');
    links.forEach(link => {
        const title = link.getAttribute('title');
        if (title === 'Google Scholar') link.href = personalInfo.googleScholar;
        if (title === 'GitHub') link.href = personalInfo.github;
        if (title === 'ORCID') link.href = personalInfo.orcid;
    });
}

/* ============================================
   渲染新闻动态 / Render News
   ============================================ */
function renderNews() {
    const list = document.getElementById('news-list');
    const empty = document.getElementById('news-empty');
    if (!list) return;

    if (!news || news.length === 0) {
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';

    const sorted = [...news].sort((a, b) => b.date.localeCompare(a.date));

    list.innerHTML = sorted.map(item => {
        const [y, m, day] = item.date.split('-');
        const dateStr = day ? `${y}.${m.padStart(2, '0')}.${day.padStart(2, '0')}` : `${y}.${m.padStart(2, '0')}`;

        return `
            <div class="news-item reveal">
                <span class="news-date">${dateStr}</span>
                <span class="news-content">${currentLang === 'zh' ? item.contentZh : item.contentEn}</span>
            </div>
        `;
    }).join('');

    refreshRevealObserver();
}

/* ============================================
   渲染社会经历 / Render Experience
   ============================================ */
function renderExperience() {
    const list = document.getElementById('experience-list');
    const empty = document.getElementById('experience-empty');
    if (!list) return;

    if (!experiences || experiences.length === 0) {
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';

    const sortedExp = [...experiences].sort((a, b) => {
        const parse = (p) => {
            const isOngoing = p.includes('至今') || p.includes('Present');
            const parts = p.replace(/[^\d.]/g, ' ').trim().split(/\s+/);
            const start = parseFloat(parts[0]) || 0;
            const end = isOngoing ? 9999.99 : (parseFloat(parts[1]) || 0);
            return { isOngoing, start, end };
        };
        const pa = parse(a.periodZh);
        const pb = parse(b.periodZh);
        if (pa.isOngoing && !pb.isOngoing) return -1;
        if (!pa.isOngoing && pb.isOngoing) return 1;
        if (pa.isOngoing && pb.isOngoing) return pb.start - pa.start;
        return pb.end - pa.end;
    });

    list.innerHTML = sortedExp.map(item => `
        <div class="news-item reveal">
            <span class="news-date">${escapeHtml(currentLang === 'zh' ? item.periodZh : item.periodEn)}</span>
            <span class="news-content">
                <strong>${escapeHtml(currentLang === 'zh' ? item.titleZh : item.titleEn)}</strong>
                — ${escapeHtml(currentLang === 'zh' ? item.orgZh : item.orgEn)}
            </span>
        </div>
    `).join('');

    refreshRevealObserver();
}

/* ============================================
   渲染获奖经历 / Render Awards
   ============================================ */
function renderAwards() {
    const list = document.getElementById('awards-list');
    const empty = document.getElementById('awards-empty');
    if (!list) return;

    if (!awards || awards.length === 0) {
        if (empty) empty.style.display = 'block';
        return;
    }
    if (empty) empty.style.display = 'none';

    const sorted = [...awards].sort((a, b) => b.date.localeCompare(a.date));

    list.innerHTML = sorted.map(item => {
        const [y, m] = item.date.split('-');
        const dateStr = `${y}.${m.padStart(2, '0')}`;

        return `
            <div class="news-item reveal">
                <span class="news-date">${dateStr}</span>
                <span class="news-content">${currentLang === 'zh' ? item.titleZh : item.titleEn}</span>
            </div>
        `;
    }).join('');

    refreshRevealObserver();
}

/* ============================================
   渲染教育背景 / Render Education
   ============================================ */
function renderEducation() {
    const timeline = document.getElementById('timeline');
    if (!timeline) return;

    timeline.innerHTML = education.map(item => `
        <div class="edu-card reveal">
            ${item.logo ? `<div class="edu-logo"><img src="${item.logo}" alt=""></div>` : ''}
            <div class="edu-body">
                <div class="edu-title">
                    <strong>${escapeHtml(currentLang === 'zh' ? item.degreeZh : item.degreeEn)}</strong>
                    · ${escapeHtml(currentLang === 'zh' ? item.schoolZh : item.schoolEn)},
                    ${escapeHtml(currentLang === 'zh' ? item.departmentZh : item.departmentEn)}
                </div>
                <div class="edu-meta">
                    <span class="edu-period">${escapeHtml(currentLang === 'zh' ? item.periodZh : item.periodEn)}</span>
                    ${item.gpa ? `<span class="edu-gpa">GPA ${item.gpa} (${escapeHtml(currentLang === 'zh' ? item.gpaNoteZh : item.gpaNoteEn)})</span>` : ''}
                </div>
            </div>
        </div>
    `).join('');

    refreshRevealObserver();
}

/* ============================================
   渲染统计数据 / Render Stats
   ============================================ */
function renderStats() {
    const pubCount = document.getElementById('pub-count');
    const citationCount = document.getElementById('citation-count');
    const scholarLink = document.getElementById('scholar-link');
    const statCitations = document.getElementById('stat-citations');

    if (pubCount) pubCount.textContent = publications.length;
    if (citationCount) {
        citationCount.textContent = personalInfo.citationCount !== null
            ? personalInfo.citationCount
            : '—';
    }
    if (scholarLink && personalInfo.googleScholar && personalInfo.googleScholar !== '#') {
        scholarLink.href = personalInfo.googleScholar;
        scholarLink.style.display = 'inline-block';
    } else if (scholarLink) {
        scholarLink.style.display = 'none';
    }
    if (statCitations && personalInfo.citationCount === null && (!personalInfo.googleScholar || personalInfo.googleScholar === '#')) {
        statCitations.style.display = 'none';
    }
}

/* ============================================
   渲染论文列表 / Render Publications
   ============================================ */
function renderPublications(filterType, filterYear) {
    if (typeof filterType === 'undefined') filterType = 'all';
    if (typeof filterYear === 'undefined') filterYear = 'all';

    const list = document.getElementById('pub-list');
    const empty = document.getElementById('pub-empty');
    const yearNav = document.getElementById('pub-year-nav');
    if (!list) return;

    const type = filterType || 'all';
    const year = filterYear || 'all';

    let filtered = publications;
    if (type !== 'all') filtered = filtered.filter(p => p.type === type);
    if (year !== 'all') filtered = filtered.filter(p => p.year === parseInt(year));

    const sorted = [...filtered].sort((a, b) => b.year - a.year);

    if (sorted.length === 0) {
        list.innerHTML = '';
        if (empty) empty.style.display = 'block';
        setEmptyMessage();
        return;
    }
    if (empty) empty.style.display = 'none';

    if (yearNav) {
        const years = [...new Set(publications.map(p => p.year))].sort((a, b) => b - a);
        const yearAllLabel = currentLang === 'zh' ? '全部' : 'All';
        yearNav.innerHTML = `
            <button class="pub-year-btn ${year === 'all' ? 'active' : ''}" data-year="all">${yearAllLabel}</button>
            ${years.map(y => `
                <button class="pub-year-btn ${year === String(y) ? 'active' : ''}" data-year="${y}">${y}</button>
            `).join('')}
        `;
        yearNav.querySelectorAll('.pub-year-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                renderPublications(type, btn.dataset.year);
            });
        });
    }

    list.innerHTML = sorted.map((pub, i) => `
        <div class="pub-item reveal">
            <div class="pub-thumb ${pub.teaser ? 'has-thumb' : ''}">
                ${pub.teaser ? `<img src="${pub.teaser}" alt="Teaser" loading="lazy">` : ''}
            </div>
            <div class="pub-body">
                <div class="pub-title">${escapeHtml(pub.title)}</div>
                <div class="pub-authors">${pub.authors}</div>
                <div class="pub-venue">
                    <span>${escapeHtml(pub.venue)}, ${pub.year}</span>
                    <span class="pub-badge">${t('pubs.type.' + pub.type)}</span>
                    ${pub.note ? `<span class="pub-note">${escapeHtml(pub.note)}</span>` : ''}
                </div>
                <div class="pub-links">
                    ${pub.links && pub.links.paper ? `<a href="${pub.links.paper}" class="pub-link" target="_blank" rel="noopener noreferrer">Paper</a>` : ''}
                    ${pub.links && pub.links.pdf ? `<a href="${pub.links.pdf}" class="pub-link" target="_blank" rel="noopener noreferrer">PDF</a>` : ''}
                    ${pub.links && pub.links.code ? `<a href="${pub.links.code}" class="pub-link" target="_blank" rel="noopener noreferrer">Code</a>` : ''}
                    ${pub.links && pub.links.doi ? `<a href="${pub.links.doi}" class="pub-link" target="_blank" rel="noopener noreferrer">DOI</a>` : ''}
                    ${pub.links && pub.links.slides ? `<a href="${pub.links.slides}" class="pub-link" target="_blank" rel="noopener noreferrer">Slides</a>` : ''}
                    ${pub.bibtex ? `<button type="button" class="pub-link bibtex-toggle" data-bib-idx="${i}">BibTeX</button>` : ''}
                </div>
                ${pub.bibtex ? `<pre class="pub-bibtex" id="bib-${i}">${escapeHtml(pub.bibtex)}</pre>` : ''}
            </div>
        </div>
    `).join('');

    document.querySelectorAll('.pub-authors').forEach(el => {
        el.innerHTML = el.innerHTML
            .replace(/&lt;me&gt;(.+?)&lt;\/me&gt;/g, '<span class="me">$1</span>')
            .replace(/<me>(.+?)<\/me>/g, '<span class="me">$1</span>');
    });

    list.querySelectorAll('.bibtex-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const box = document.getElementById(`bib-${btn.dataset.bibIdx}`);
            if (box) box.classList.toggle('open');
        });
    });

    refreshRevealObserver();
}

function setEmptyMessage() {
    const emptyEl = document.getElementById('pub-empty');
    if (emptyEl) {
        const p = emptyEl.querySelector('p');
        if (p) {
            const key = 'pubs.empty';
            if (i18n[key] && i18n[key][currentLang]) {
                p.innerHTML = i18n[key][currentLang];
            }
        }
    }
}

/* ============================================
   论文筛选按钮 / Pub Filters
   ============================================ */
function initPubFilters() {
    const filters = document.querySelectorAll('.pub-filter');
    filters.forEach(btn => {
        btn.addEventListener('click', () => {
            filters.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            renderPublications(btn.dataset.filter, getActiveYear());
        });
    });
}

/* ============================================
   导航 / Navigation
   ============================================ */
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.getElementById('nav-links');
    const linkItems = navLinks?.querySelectorAll('a');

    window.addEventListener('scroll', () => {
        navbar?.classList.toggle('scrolled', window.scrollY > 10);
        updateActiveNav();
    }, { passive: true });

    navToggle?.addEventListener('click', () => {
        const isOpen = navLinks?.classList.toggle('open');
        navToggle?.classList.toggle('open', isOpen);
    });

    linkItems?.forEach(link => {
        link.addEventListener('click', () => {
            navLinks?.classList.remove('open');
            navToggle?.classList.remove('open');
        });
    });

    updateActiveNav();
}

function updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const links = document.querySelectorAll('.nav-links a');
    let current = '';

    sections.forEach(section => {
        const top = section.offsetTop - 100;
        if (window.scrollY >= top) {
            current = section.getAttribute('id');
        }
    });

    links.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
}

/* ============================================
   快捷翻译 / Quick Translation
   ============================================ */
function t(key) {
    if (i18n[key] && i18n[key][currentLang]) {
        return i18n[key][currentLang];
    }
    return key;
}

/* ============================================
   工具函数 / Utils
   ============================================ */
function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

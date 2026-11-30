// ===== THEME TOGGLE =====
const themeToggle = document.getElementById('themeToggle');
const root = document.documentElement;

function setTheme(theme) {
  root.setAttribute('data-theme', theme);
  themeToggle.textContent = theme === 'light' ? '☀️' : '🌙';
  try {
    localStorage.setItem('mathverse-theme', theme);
  } catch {
    // Ignore storage access restrictions
  }
}

themeToggle.addEventListener('click', () => {
  const current = root.getAttribute('data-theme');
  setTheme(current === 'light' ? 'dark' : 'light');
});

try {
  const saved = localStorage.getItem('mathverse-theme');
  if (saved === 'light' || saved === 'dark') {
    setTheme(saved);
  }
} catch {
  // Ignore storage access restrictions
}

// ===== MOBILE MENU =====
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mobileNav = document.getElementById('mobileNav');
const closeMobile = document.getElementById('closeMobile');

function toggleMobileMenu(open) {
  mobileNav.classList.toggle('active', open);
  mobileNav.setAttribute('aria-hidden', String(!open));
}

mobileMenuBtn.addEventListener('click', () => toggleMobileMenu(true));
closeMobile.addEventListener('click', () => toggleMobileMenu(false));
mobileNav.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => toggleMobileMenu(false));
});

// ===== DYNAMIC STATS =====
const allSubjectCards = Array.from(document.querySelectorAll('.subject-card'));
const allLevelSections = Array.from(document.querySelectorAll('.level-section'));

const subjectCountStat = document.getElementById('subjectCountStat');
const levelCountStat = document.getElementById('levelCountStat');

if (subjectCountStat) {
  subjectCountStat.dataset.count = String(allSubjectCards.length);
}
if (levelCountStat) {
  levelCountStat.dataset.count = String(allLevelSections.length);
}

function animateCounters() {
  const counters = document.querySelectorAll('.stat-num');
  counters.forEach((counter) => {
    const target = Number.parseInt(counter.dataset.count || '0', 10);
    const duration = 900;
    const start = performance.now();

    function update(now) {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = String(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  });
}

const heroSection = document.getElementById('hero');
if (heroSection && 'IntersectionObserver' in window) {
  const heroObserver = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      animateCounters();
      heroObserver.disconnect();
    }
  }, { threshold: 0.25 });
  heroObserver.observe(heroSection);
} else {
  animateCounters();
}

// ===== SCROLL REVEAL =====
const revealItems = document.querySelectorAll('.subject-card, .roadmap-item');
if ('IntersectionObserver' in window) {
  revealItems.forEach((el) => el.classList.add('reveal-pending'));

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const siblings = Array.from(el.parentElement.children);
        const idx = siblings.indexOf(el);
        const delayMs = Math.min(idx, 8) * 45;
        el.style.transitionDelay = `${delayMs}ms`;
        el.classList.remove('reveal-pending');
        el.classList.add('visible');
        // Clear entrance delay quickly so hover responds immediately
        setTimeout(() => {
          el.style.transitionDelay = '';
        }, delayMs + 480);
        revealObserver.unobserve(el);
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
  );

  revealItems.forEach((el) => revealObserver.observe(el));
}

// ===== SEARCH & LEVEL FILTER =====
const searchInput = document.getElementById('subjectSearch');
const filterPills = Array.from(document.querySelectorAll('.filter-pill'));
const emptyState = document.getElementById('emptyState');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');

let activeLevelFilter = 'all';

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  let totalVisible = 0;

  allLevelSections.forEach((section) => {
    const level = section.dataset.level;
    const levelMatches = activeLevelFilter === 'all' || activeLevelFilter === level;
    const cards = section.querySelectorAll('.subject-card');
    let sectionVisibleCount = 0;

    cards.forEach((card) => {
      const name = card.querySelector('h3').textContent.toLowerCase();
      const matches = levelMatches && (!query || name.includes(query));
      card.hidden = !matches;
      if (matches) {
        sectionVisibleCount += 1;
        totalVisible += 1;
        card.classList.remove('reveal-pending');
        card.classList.add('visible');
      }
    });

    section.hidden = sectionVisibleCount === 0;
  });

  if (emptyState) {
    emptyState.hidden = totalVisible > 0;
  }
}

filterPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    activeLevelFilter = pill.dataset.filter || 'all';
    filterPills.forEach((p) => p.classList.toggle('active', p === pill));
    applyFilters();
  });
});

searchInput.addEventListener('input', applyFilters);

if (resetFiltersBtn) {
  resetFiltersBtn.addEventListener('click', () => {
    searchInput.value = '';
    activeLevelFilter = 'all';
    filterPills.forEach((p) => p.classList.toggle('active', p.dataset.filter === 'all'));
    applyFilters();
  });
}

// ===== TOAST NOTIFICATION ON SUBJECT CLICK =====
const toast = document.getElementById('toast');
let toastTimer = null;

function showToast(message) {
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}

allSubjectCards.forEach((card) => {
  card.addEventListener('click', () => {
    const name = card.querySelector('h3').textContent;
    showToast(`${name} — lessons coming soon`);
  });
});

// ===== ROADMAP CLICK =====
document.querySelectorAll('.roadmap-item').forEach((item) => {
  item.addEventListener('click', () => {
    const targetId = item.dataset.target;
    if (!targetId) return;

    // Ensure target level is visible if filtered out
    const targetSection = document.getElementById(targetId);
    if (targetSection && targetSection.hidden) {
      activeLevelFilter = 'all';
      searchInput.value = '';
      filterPills.forEach((p) => p.classList.toggle('active', p.dataset.filter === 'all'));
      applyFilters();
    }

    if (targetSection) {
      targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ===== NAVBAR SCROLL EFFECT =====
const navbar = document.querySelector('.navbar');
window.addEventListener(
  'scroll',
  () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
  },
  { passive: true }
);

// ===== SMOOTH SCROLL FOR ANCHOR LINKS =====
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

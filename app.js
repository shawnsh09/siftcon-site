// Siftcon — Tactile Motion, Ripples, Circular Theme Wipe, Scroll Reveals & Live Releases

const GITHUB_REPO = 'shawnsh09/NouTube';
const RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

// 1. Custom Material 3 Ink Ripple on Pointer Down (replaces ugly browser tap flash)
function attachRipples() {
  document.querySelectorAll('.ripple-host').forEach((el) => {
    el.addEventListener('pointerdown', (e) => {
      const rect = el.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement('span');
      ripple.className = 'm3-ripple';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      el.appendChild(ripple);
      ripple.addEventListener('animationend', () => ripple.remove(), { once: true });
    });
  });
}
attachRipples();

// 2. Silky Circular View-Transition Theme Toggle
const themeToggle = document.getElementById('themeToggle');
const themeLabel = document.getElementById('themeLabel');

function syncThemeMeta() {
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  if (themeLabel) themeLabel.textContent = current === 'dark' ? 'Light' : 'Dark';
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', current === 'dark' ? '#0F0E0D' : '#FAF8F5');
}
syncThemeMeta();

if (themeToggle) {
  themeToggle.addEventListener('click', (e) => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';

    const applyTheme = () => {
      document.documentElement.setAttribute('data-theme', next);
      syncThemeMeta();
      try {
        localStorage.setItem('siftcon-theme', next);
      } catch (_) {}
    };

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reducedMotion) {
      applyTheme();
      return;
    }

    const rect = themeToggle.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(applyTheme);
    transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${endRadius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          pseudoElement: '::view-transition-new(root)',
        }
      );
    });
  });
}

// 3. Smooth Scroll Reveal via IntersectionObserver
const revealEls = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window && revealEls.length) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -32px 0px' }
  );
  revealEls.forEach((el) => io.observe(el));
} else {
  revealEls.forEach((el) => el.classList.add('is-visible'));
}

// 4. Hairline Scroll Progress Bar
const scrollProgress = document.getElementById('scrollProgress');
if (scrollProgress) {
  let ticking = false;
  const updateProgress = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
    scrollProgress.style.transform = `scaleX(${ratio})`;
    ticking = false;
  };
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(updateProgress);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateProgress();
}

// 5. Tactile Download Toast Feedback
const toastEl = document.getElementById('m3Toast');
let toastTimer = null;

function showToast(message) {
  if (!toastEl) return;
  toastEl.textContent = message;
  toastEl.setAttribute('aria-hidden', 'false');
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove('show');
    toastEl.setAttribute('aria-hidden', 'true');
  }, 2800);
}

document.querySelectorAll('[data-download-label]').forEach((link) => {
  link.addEventListener('click', () => {
    const file = link.getAttribute('data-download-label');
    showToast(`Downloading ${file}…`);
  });
});

// 6. Live GitHub Releases Sync
function formatMB(bytes) {
  if (!bytes || isNaN(bytes)) return '';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderNotes(body) {
  if (!body || !body.trim()) return null;
  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  if (!lines.length) return null;
  if (lines.length === 1) return `<p>${escapeHtml(lines[0])}</p>`;
  return `<ul>${lines.slice(0, 8).map((l) => `<li>${escapeHtml(l.replace(/^[-*•]\s*/, ''))}</li>`).join('')}</ul>`;
}

async function syncLatestRelease() {
  try {
    const res = await fetch(RELEASES_API, {
      headers: { Accept: 'application/vnd.github+json' },
    });
    if (!res.ok) return;
    const release = await res.json();

    const tag = release.tag_name || 'v0.7.12';
    const cleanVer = tag.replace(/^v/i, '');
    const assets = Array.isArray(release.assets) ? release.assets : [];

    const arm64 = assets.find((a) => /arm64-v8a.*\.apk$/i.test(a.name)) || assets.find((a) => /\.apk$/i.test(a.name));
    const armv7 = assets.find((a) => /armeabi-v7a.*\.apk$/i.test(a.name));

    const heroVersion = document.getElementById('heroVersion');
    const releaseTag = document.getElementById('releaseTag');
    const releaseDate = document.getElementById('releaseDate');
    const aboutVersion = document.getElementById('aboutVersion');

    if (heroVersion) heroVersion.textContent = tag.toUpperCase();
    if (releaseTag) releaseTag.textContent = tag;
    if (aboutVersion) aboutVersion.textContent = cleanVer;

    if (releaseDate && release.published_at) {
      releaseDate.textContent = new Date(release.published_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }

    if (arm64) {
      const sz = formatMB(arm64.size);
      const primaryBtn = document.getElementById('primaryDownloadBtn');
      const primaryMeta = document.getElementById('primaryMeta');
      const arm64Link = document.getElementById('arm64Link');
      const arm64Size = document.getElementById('arm64Size');

      if (primaryBtn) primaryBtn.href = arm64.browser_download_url;
      if (primaryMeta && sz) primaryMeta.textContent = `arm64 · ${sz}`;
      if (arm64Link) arm64Link.href = arm64.browser_download_url;
      if (arm64Size && sz) arm64Size.textContent = sz;
    }

    if (armv7) {
      const sz = formatMB(armv7.size);
      const armv7HeroLink = document.getElementById('armv7HeroLink');
      const armv7HeroSize = document.getElementById('armv7HeroSize');
      const armv7Link = document.getElementById('armv7Link');
      const armv7Size = document.getElementById('armv7Size');

      if (armv7HeroLink) armv7HeroLink.href = armv7.browser_download_url;
      if (armv7HeroSize && sz) armv7HeroSize.textContent = sz;
      if (armv7Link) armv7Link.href = armv7.browser_download_url;
      if (armv7Size && sz) armv7Size.textContent = sz;
    }

    const notesHtml = renderNotes(release.body);
    const releaseNotes = document.getElementById('releaseNotes');
    if (notesHtml && releaseNotes) {
      releaseNotes.innerHTML = notesHtml;
    }
  } catch (_) {}
}

syncLatestRelease();

// Siftcon — Full-Page Smooth Navigation, Theme Toggle & Live Release Sync

const GITHUB_REPO = 'shawnsh09/NouTube';
const RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

// 1. Instant Zero-Lag Theme Toggle
const themeToggle = document.getElementById('themeToggle');
function syncThemeMeta() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0A0A0A' : '#FFFFFF');
}
syncThemeMeta();

if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    syncThemeMeta();
    try { localStorage.setItem('siftcon-theme', next); } catch (_) {}
  });
}

// 2. Full-Page Smooth Navigation (Home <-> About Siftcon)
const homeView = document.getElementById('homeView');
const aboutView = document.getElementById('aboutView');
const brandHomeBtn = document.getElementById('brandHomeBtn');
const backToHomeBtn = document.getElementById('backToHomeBtn');
const aboutOpenBtn = document.getElementById('aboutOpenBtn');
const aboutFooterBtn = document.getElementById('aboutFooterBtn');
const footerHomeBtn = document.getElementById('footerHomeBtn');

let currentView = 'home';

function showView(target, animate) {
  if (!homeView || !aboutView) return;
  if (target === currentView && animate) return;

  const goingAbout = target === 'about';
  currentView = target;

  homeView.classList.remove('view-enter-left', 'view-enter-right');
  aboutView.classList.remove('view-enter-left', 'view-enter-right');

  if (goingAbout) {
    homeView.hidden = true;
    aboutView.hidden = false;
    if (animate) aboutView.classList.add('view-enter-right');
    if (brandHomeBtn) brandHomeBtn.hidden = true;
    if (backToHomeBtn) backToHomeBtn.hidden = false;
    if (aboutOpenBtn) aboutOpenBtn.hidden = true;
    document.title = 'About Siftcon — Siftcon';
  } else {
    aboutView.hidden = true;
    homeView.hidden = false;
    if (animate) homeView.classList.add('view-enter-left');
    if (brandHomeBtn) brandHomeBtn.hidden = false;
    if (backToHomeBtn) backToHomeBtn.hidden = true;
    if (aboutOpenBtn) aboutOpenBtn.hidden = false;
    document.title = 'Siftcon';
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function navigateTo(target) {
  const hash = target === 'about' ? '#about' : '#home';
  if (window.location.hash !== hash) {
    history.pushState({ view: target }, '', hash);
  }
  showView(target, true);
}

if (aboutOpenBtn) aboutOpenBtn.addEventListener('click', () => navigateTo('about'));
if (aboutFooterBtn) aboutFooterBtn.addEventListener('click', () => navigateTo('about'));
if (backToHomeBtn) backToHomeBtn.addEventListener('click', () => navigateTo('home'));
if (footerHomeBtn) footerHomeBtn.addEventListener('click', () => navigateTo('home'));
if (brandHomeBtn) {
  brandHomeBtn.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo('home');
  });
}

window.addEventListener('popstate', () => {
  const target = window.location.hash === '#about' ? 'about' : 'home';
  showView(target, true);
});

// Initial route on load
if (window.location.hash === '#about') {
  showView('about', false);
}

// 3. Detect In-App WebView (Instagram / Facebook / etc.)
const ua = navigator.userAgent || '';
if (/Instagram|FBAN|FBAV|Snapchat|Line/i.test(ua)) {
  const notice = document.getElementById('inAppNotice');
  if (notice) notice.hidden = false;
}

// 4. Auto-Sync Latest arm64-v8a Release from GitHub Releases
function fmtMB(bytes) {
  return bytes ? (bytes / (1024 * 1024)).toFixed(1) + ' MB' : '';
}

(async function syncRelease() {
  try {
    const res = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const rel = await res.json();
    const tag = rel.tag_name || 'v2.16';
    const assets = Array.isArray(rel.assets) ? rel.assets : [];

    const arm64 = assets.find((a) => /arm64-v8a.*\.apk$/i.test(a.name)) || assets.find((a) => /\.apk$/i.test(a.name));

    const vEl = document.getElementById('versionLabel');
    const avLine = document.getElementById('aboutVersionLine');
    const avTable = document.getElementById('aboutTableVersion');
    if (vEl) vEl.textContent = tag;
    if (avLine) avLine.textContent = `${tag} • Free for everyone`;
    if (avTable) avTable.textContent = tag;
    const coreEl = document.getElementById('aboutCoreVersion');
    if (coreEl && rel.body) {
      const m = rel.body.match(/NouTube\s+v?[0-9.]+/i);
      if (m) coreEl.textContent = m[0];
    }

    if (arm64) {
      const sz = fmtMB(arm64.size);
      const btn1 = document.getElementById('primaryDownloadBtn');
      const s1 = document.getElementById('sizeLabel');
      if (btn1) btn1.href = arm64.browser_download_url;
      if (s1 && sz) s1.textContent = sz;
    }
  } catch (_) {}
})();

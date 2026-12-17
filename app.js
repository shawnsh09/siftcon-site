// Siftcon — Ripples, Circular Theme Wipe, Bottom Sheet & Live GitHub Releases

const GITHUB_REPO = 'shawnsh09/NouTube';
const RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

// 1. Custom M3 Touch Ripple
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

// 2. Silky Circular Theme Toggle
const themeToggle = document.getElementById('themeToggle');
function syncThemeColor() {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#0E0D0D' : '#FBF9F7');
}
syncThemeColor();

if (themeToggle) {
  themeToggle.addEventListener('click', (e) => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    const apply = () => {
      document.documentElement.setAttribute('data-theme', next);
      syncThemeColor();
      try { localStorage.setItem('siftcon-theme', next); } catch (_) {}
    };

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!document.startViewTransition || reduced) {
      apply();
      return;
    }

    const rect = themeToggle.getBoundingClientRect();
    const x = e.clientX || rect.left + rect.width / 2;
    const y = e.clientY || rect.top + rect.height / 2;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    const t = document.startViewTransition(apply);
    t.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        { duration: 480, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    });
  });
}

// 3. Smooth Other Versions Accordion
const archToggle = document.getElementById('archToggle');
const archPanel = document.getElementById('archPanel');
if (archToggle && archPanel) {
  archToggle.addEventListener('click', () => {
    const open = archPanel.classList.toggle('open');
    archToggle.setAttribute('aria-expanded', String(open));
    archPanel.setAttribute('aria-hidden', String(!open));
  });
}

// 4. About Siftcon Bottom Sheet
const aboutSheet = document.getElementById('aboutSheet');
const openBtns = [document.getElementById('aboutOpenBtn'), document.getElementById('aboutFooterBtn')];
const closeBtn = document.getElementById('aboutCloseBtn');

function setSheet(open) {
  if (!aboutSheet) return;
  aboutSheet.classList.toggle('open', open);
  aboutSheet.setAttribute('aria-hidden', String(!open));
}

openBtns.forEach((b) => b && b.addEventListener('click', () => setSheet(true)));
if (closeBtn) closeBtn.addEventListener('click', () => setSheet(false));
if (aboutSheet) {
  aboutSheet.addEventListener('click', (e) => {
    if (e.target === aboutSheet) setSheet(false);
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setSheet(false);
});

// 5. Download Toast
const toast = document.getElementById('toast');
let toastTimer;
document.querySelectorAll('[data-file]').forEach((a) => {
  a.addEventListener('click', () => {
    if (!toast) return;
    toast.textContent = `Downloading ${a.getAttribute('data-file')}`;
    toast.classList.add('show');
    toast.setAttribute('aria-hidden', 'false');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      toast.setAttribute('aria-hidden', 'true');
    }, 2600);
  });
});

// 6. Auto-Sync Latest Version & APK Links from GitHub Releases
function fmtMB(bytes) {
  return bytes ? (bytes / (1024 * 1024)).toFixed(1) + ' MB' : '';
}

(async function syncRelease() {
  try {
    const res = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
    if (!res.ok) return;
    const rel = await res.json();
    const tag = rel.tag_name || 'v0.7.12';
    const assets = Array.isArray(rel.assets) ? rel.assets : [];

    const arm64 = assets.find((a) => /arm64-v8a.*\.apk$/i.test(a.name)) || assets.find((a) => /\.apk$/i.test(a.name));
    const armv7 = assets.find((a) => /armeabi-v7a.*\.apk$/i.test(a.name));

    const vEl = document.getElementById('versionLabel');
    const svEl = document.getElementById('sheetVersion');
    if (vEl) vEl.textContent = tag;
    if (svEl) svEl.textContent = tag;

    if (arm64) {
      const sz = fmtMB(arm64.size);
      const btn = document.getElementById('primaryDownloadBtn');
      const link = document.getElementById('arm64Link');
      const sz1 = document.getElementById('sizeLabel');
      const sz2 = document.getElementById('arm64Size');
      if (btn) btn.href = arm64.browser_download_url;
      if (link) link.href = arm64.browser_download_url;
      if (sz1 && sz) sz1.textContent = sz;
      if (sz2 && sz) sz2.textContent = sz;
    }

    if (armv7) {
      const sz = fmtMB(armv7.size);
      const link = document.getElementById('armv7Link');
      const szEl = document.getElementById('armv7Size');
      if (link) link.href = armv7.browser_download_url;
      if (szEl && sz) szEl.textContent = sz;
    }
  } catch (_) {}
})();

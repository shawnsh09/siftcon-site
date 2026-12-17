// Siftcon — Instant Theme Toggle, About Modal, In-App Browser Notice & Live Releases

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

// 2. About Siftcon Modal
const modal = document.getElementById('aboutModal');
const openBtns = [document.getElementById('aboutOpenBtn'), document.getElementById('aboutFooterBtn')];
const closeBtn = document.getElementById('aboutCloseBtn');

function setModal(open) {
  if (!modal) return;
  modal.classList.toggle('open', open);
  modal.setAttribute('aria-hidden', String(!open));
}

openBtns.forEach((btn) => btn && btn.addEventListener('click', () => setModal(true)));
if (closeBtn) closeBtn.addEventListener('click', () => setModal(false));
if (modal) {
  modal.addEventListener('click', (e) => {
    if (e.target === modal) setModal(false);
  });
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setModal(false);
});

// 3. Detect Instagram / Facebook In-App WebView (which blocks direct APK downloads)
const ua = navigator.userAgent || '';
if (/Instagram|FBAN|FBAV|Snapchat|Line/i.test(ua)) {
  const notice = document.getElementById('inAppNotice');
  if (notice) notice.hidden = false;
}

// 4. Auto-Sync Latest Release from GitHub Releases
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
    const mvEl = document.getElementById('modalVersion');
    if (vEl) vEl.textContent = tag;
    if (mvEl) mvEl.textContent = tag;

    if (arm64) {
      const sz = fmtMB(arm64.size);
      const btn = document.getElementById('primaryDownloadBtn');
      const link = document.getElementById('arm64Link');
      const s1 = document.getElementById('sizeLabel');
      const s2 = document.getElementById('arm64Size');
      if (btn) btn.href = arm64.browser_download_url;
      if (link) link.href = arm64.browser_download_url;
      if (s1 && sz) s1.textContent = sz;
      if (s2 && sz) s2.textContent = sz;
    }

    if (armv7) {
      const sz = fmtMB(armv7.size);
      const link = document.getElementById('armv7Link');
      const s = document.getElementById('armv7Size');
      if (link) link.href = armv7.browser_download_url;
      if (s && sz) s.textContent = sz;
    }
  } catch (_) {}
})();

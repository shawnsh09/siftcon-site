// Siftcon Website — Theme Toggle, Architecture Drawer & Live GitHub Releases Sync

const GITHUB_REPO = 'shawnsh09/NouTube';
const RELEASES_API = `https://api.github.com/repos/${GITHUB_REPO}/releases/latest`;

// 1. Light / Dark Theme Toggle
const themeToggle = document.getElementById('themeToggle');
if (themeToggle) {
  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('siftcon-theme', next);
    } catch (_) {}
  });
}

// 2. Expandable "Other devices" Architecture Drawer
const openVersionsBtn = document.getElementById('openVersionsBtn');
const archDrawer = document.getElementById('archDrawer');
if (openVersionsBtn && archDrawer) {
  openVersionsBtn.addEventListener('click', () => {
    const isHidden = archDrawer.hasAttribute('hidden');
    if (isHidden) {
      archDrawer.removeAttribute('hidden');
      openVersionsBtn.setAttribute('aria-expanded', 'true');
    } else {
      archDrawer.setAttribute('hidden', '');
      openVersionsBtn.setAttribute('aria-expanded', 'false');
    }
  });
}

// 3. Auto-sync Latest Release & Direct APK Links from GitHub Releases
function formatBytes(bytes) {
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

function renderReleaseNotes(body) {
  if (!body || !body.trim()) return null;
  const lines = body
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0 && !l.startsWith('#'));

  if (!lines.length) return null;
  const items = lines
    .slice(0, 8)
    .map((l) => `<li>${escapeHtml(l.replace(/^[-*•]\s*/, ''))}</li>`)
    .join('');
  return `<ul>${items}</ul>`;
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

    const heroVersionText = document.getElementById('heroVersionText');
    const releaseTag = document.getElementById('releaseTag');
    const releaseTitle = document.getElementById('releaseTitle');
    const aboutVersion = document.getElementById('aboutVersion');
    const releaseDate = document.getElementById('releaseDate');

    if (heroVersionText) heroVersionText.textContent = `${tag} • Latest`;
    if (releaseTag) releaseTag.textContent = tag;
    if (releaseTitle) releaseTitle.textContent = release.name || `Siftcon ${tag}`;
    if (aboutVersion) aboutVersion.textContent = `Version ${cleanVer}`;

    if (releaseDate && release.published_at) {
      const dt = new Date(release.published_at);
      releaseDate.textContent = dt.toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }

    if (arm64) {
      const sizeStr = formatBytes(arm64.size);
      const primaryBtn = document.getElementById('primaryDownloadBtn');
      const primarySize = document.getElementById('primaryApkSize');
      const arm64Link = document.getElementById('arm64DownloadLink');
      const arm64SizeLabel = document.getElementById('arm64SizeLabel');
      const releaseCardBtn = document.getElementById('releaseCardDownloadBtn');

      if (primaryBtn) primaryBtn.href = arm64.browser_download_url;
      if (primarySize && sizeStr) primarySize.textContent = `arm64 • ${sizeStr}`;
      if (arm64Link) arm64Link.href = arm64.browser_download_url;
      if (arm64SizeLabel && sizeStr) arm64SizeLabel.textContent = sizeStr;
      if (releaseCardBtn) releaseCardBtn.href = arm64.browser_download_url;
    }

    if (armv7) {
      const sizeStr = formatBytes(armv7.size);
      const armv7Link = document.getElementById('armv7DownloadLink');
      const armv7SizeLabel = document.getElementById('armv7SizeLabel');
      if (armv7Link) armv7Link.href = armv7.browser_download_url;
      if (armv7SizeLabel && sizeStr) armv7SizeLabel.textContent = sizeStr;
    }

    const notesHtml = renderReleaseNotes(release.body);
    const releaseNotes = document.getElementById('releaseNotes');
    if (notesHtml && releaseNotes) {
      releaseNotes.innerHTML = notesHtml;
    }
  } catch (_) {
    // Fallback links already point to /releases/latest/download/
  }
}

syncLatestRelease();

# Siftcon Website

Clean Material 3 Expressive download site for **Siftcon** (by ShawnSh under Sift Horizon Interactive).

## 1. Upload APKs to GitHub Releases (Termux)
Run this from the folder containing `Siftcon-arm64-v8a.apk` and `Siftcon-armeabi-v7a.apk`:

```bash
gh release create v0.7.12 \
  Siftcon-arm64-v8a.apk \
  Siftcon-armeabi-v7a.apk \
  --repo shawnsh09/NouTube \
  --title "Siftcon v0.7.12" \
  --notes "Initial Siftcon release — ad-free YouTube & YouTube Music with background play."
```

## 2. Deploy Website to Cloudflare Pages
1. Push this folder to a new GitHub repo (e.g. `shawnsh09/siftcon-site`).
2. Open https://dash.cloudflare.com -> Workers & Pages -> Create -> Pages -> Connect to Git -> select `siftcon-site`.
3. Build command: *(leave empty)*, Build output directory: `/` -> Save and Deploy.

## 3. Future App Updates (Zero Website Edits!)
Whenever you build a newer version (e.g. `v0.7.13`), just run:

```bash
gh release create v0.7.13 \
  Siftcon-arm64-v8a.apk \
  Siftcon-armeabi-v7a.apk \
  --repo shawnsh09/NouTube \
  --title "Siftcon v0.7.13" \
  --notes "Bug fixes and latest updates."
```

The website automatically fetches the latest release version, file sizes, changelog, and direct download links!

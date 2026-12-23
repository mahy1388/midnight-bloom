# Midnight Bloom

A procedural 3D flower garden. No build step, no CDN: the library and Persian font are included.

## Files
- `index.html`, `css/style.css`
- `js/`: scene (petals), petals (flowers), garden (layout), particles, post (bloom, depth, CRT), main (camera, loop, message)
- `lib/` Three.js r128, `assets/` Markazi Text font (licenses included)

## Run locally
1. Unzip and open a terminal in the `midnight-bloom` folder.
2. Run `python3 -m http.server 8000` (Windows: `py -m http.server 8000`).
3. Open http://localhost:8000. On a phone on the same Wi-Fi: `http://YOUR-COMPUTER-IP:8000`.

Opening `index.html` directly may block the font, so use the server.

## Deploy free
**GitHub Pages:** create a public repository, upload the *contents* of this folder (keeping subfolders), then Settings → Pages → Deploy from a branch → `main`, `/ (root)` → Save. Share `https://USERNAME.github.io/REPOSITORY/`.

**Netlify Drop:** drag this folder onto https://app.netlify.com/drop.

A public repository exposes the message in its source.

## Use
Drag to look around. Tap to toggle CRT. The message appears about 11 seconds after loading.

## Testing
Headless Chromium with software WebGL, at 390×844 and 960×540: no console errors or failed requests, font loaded, no page overflow.
Not tested: real iPhone or Android devices, Safari, Firefox, touch gestures, frame rate.

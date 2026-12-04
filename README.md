# Vertexmonk Studio — animated one-page site

A pitch demo for Vertexmonk Studio, built from the studio's Figma frames and build brief.
Plain HTML, CSS and vanilla JS. GSAP 3.13 (ScrollTrigger, Flip, SplitText) and Lenis 1.1 load from jsDelivr, pinned to those versions. There's no build step.

## Run it

Any static server works. From the repo root:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173. Opening `index.html` straight from disk mostly works too, but the map dots are loaded with `fetch`, so use a server.

## Where to edit content

Everything data-driven is in **`js/data.js`**:

| What | Key |
|---|---|
| Process stages (name, image, tool, output, time, bar %, description) | `VM.data.stages` |
| Portfolio rows (title, year, studio, card status, image) | `VM.data.portfolio` |
| Detail-view placeholder paragraph | `VM.data.portfolioBlurb` |
| Base Intel rows | `VM.data.intel` |
| Stat chips (11+, 12, 03) | `VM.data.stats` |

The static copy (hero paragraph, drop texts, contact texts) lives in `index.html`.

## Files

```
index.html          markup; the small SVGs (frame, birds, routes, triangles) are inline
css/base.css        tokens, fonts, reset, shared pieces (bracket box, angled tag, torn edge, cursor, grain)
css/sections.css    one block per section + mobile (<900px) + reduced-motion rules
js/data.js          editable content
js/util.js          helpers: char split, text scramble, bracket-box decoration, torn edges, scroll reveals
js/main.js          Lenis + GSAP setup, loader, compact nav, custom cursor, gsap.matchMedia wiring
js/sections/*.js    hero, drop, process, portfolio, map, contact
assets/             WebP images (@1x/@2x), SVGs, map/dots.json (dot centres extracted from dots.svg)
```

Layout uses `--u` = one Figma pixel (`100vw / 1440`), so desktop scales with the window. The pinned process section uses `min(100vw/1440, 100vh/1028)` so it always fits the screen.

## Placeholders: replace before launch

- **Portfolio images.** Every row uses `assets/portfolio/preview-placeholder*`. Real Call of Duty artwork is Activision's IP and must not go live without permission.
- **Process times and percentages** in `data.js` are placeholders.
- **Modern Warfare 4 (2026)** credit: confirm it can be shown. Its card reads "PENDING CLEARANCE".
- **"Our projects" slider.** It repeats the same image four times.
- **Contact form has no backend.** Submitting only plays the animation and shows a note that nothing was sent. See the `TODO` in `index.html` and `js/sections/contact.js` for wiring up Formspree or similar.
- **Portfolio detail paragraph** is generic placeholder copy.

## Notes on decisions

- **Map background.** The brief calls section 5 black, but the Figma frame is white with black text and markers. The build follows the Figma. For the black version, add `class="map map--dark"` to the section; the colours switch through CSS variables.
- The Figma "SILOHOUETTE" typo and the copy-pasted Base Intel rows are corrected, as the brief asks.
- The Figma's "lorem ipsum" lines under the stat chips are left out.
- Lenis does the process-section snapping. ScrollTrigger's built-in `snap` fights Lenis's smoothing, so it's only used as a fallback when Lenis isn't running.
- **Reduced motion.** No loader, no smooth scroll, no pinning or falling ninja. Process stages are stacked and all text shows at once.
- **Mobile (<900px).** Stacked layouts, process stages stacked, and portfolio rows expand on tap to show their image.

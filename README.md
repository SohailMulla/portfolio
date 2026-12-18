# sohailmulla/portfolio

Personal portfolio site for Sohail Mulla. Static HTML, CSS and JavaScript — no framework, no build step, no dependencies.

## Run it

Open `index.html` directly, or serve the folder:

```bash
python3 -m http.server 8000
# http://localhost:8000
```

## What is in here

| File | Purpose |
| --- | --- |
| `index.html` | All content: hero, selected work, games, about, experience, education, contact |
| `styles.css` | Design system, layout, responsive breakpoints, reduced-motion fallbacks |
| `main.js` | Layered parallax, scroll reveals, nav state, scroll progress |
| `avatar.jpg` | Portrait |
| `sohail-mulla-cv.pdf` | R&eacute;sum&eacute; linked from the hero |

## Design notes

- **Parallax**: decorative layers carry a `data-speed` attribute. `main.js` writes a single `--py` custom property per frame; each layer composes that with its own transform in CSS, so tilts and centring survive.
- **Type**: Anton for display, Instrument Serif italic for accents, JetBrains Mono for labels, Inter for body.
- **Motion**: everything is `transform`/`opacity` only. `prefers-reduced-motion` turns parallax, reveals and the ticker off.
- **Responsive**: single-column below 900px, tighter type scale below 640px. No horizontal overflow down to 320px.

## Content source

Every fact on the page comes from the CV in `assets/`, plus the public GitHub repositories linked from each project card. No invented metrics.

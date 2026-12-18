# sohailmulla/portfolio

Personal portfolio for **Sohail Mulla** — Next.js (App Router), TypeScript, and a real three.js scene in the hero.

Live: https://sohailmulla-portfolio.vercel.app/

## Stack

- **Next.js 15** App Router, statically prerendered
- **TypeScript** throughout, no `any` in app code
- **three.js** — the hero lattice is real WebGL geometry with its own render loop, not CSS parallax
- Hand-written CSS: layered parallax, scroll reveals, oversized display type

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
```

```bash
npm run build && npm start
```

## Where things live

| Path | What |
| --- | --- |
| `app/page.tsx` | The page: hero, work, games, about, experience, contact |
| `app/layout.tsx` | Fonts (Anton, Instrument Serif, JetBrains Mono, Inter), metadata |
| `app/globals.css` | All styling, including the responsive rules |
| `components/HeroScene.tsx` | three.js scene: icosahedron lattice, orbit rings, dust |
| `components/AvatarMark.tsx` | Generated SM monogram avatar, inline SVG in the hero's gold wireframe style |
| `components/Motion.tsx` | `Parallax` and `Reveal` scroll primitives |
| `components/SiteNav.tsx` | Fixed nav + scroll progress bar |
| `lib/content.ts` | Every fact on the page, taken from the CV |
| `public/` | The CV PDF |

## Performance and motion

- The scene pauses when it scrolls out of view or the tab is hidden, caps device pixel ratio at 1.75, and drops its dust count on narrow screens.
- `Parallax` writes a single `--py` custom property on scroll; each layer composes its own transform, so nothing forces layout.
- `prefers-reduced-motion` turns off the parallax, reveals, ticker and the scene's animation loop.

## Contact

sohailmulla901@gmail.com · [github.com/SohailMulla](https://github.com/SohailMulla)

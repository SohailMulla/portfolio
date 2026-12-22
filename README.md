<div align="center">
  <img src="assets/portfolio-banner.png" alt="Portfolio" width="100%" />
</div>

# sohailmulla/portfolio

Personal portfolio for **Sohail Mulla** — Next.js (App Router), TypeScript, and a real three.js scene in the hero.

Live: https://sohailmulla-portfolio.vercel.app/

![The portfolio hero: three.js icosahedron, SM monogram, gold on black](assets/portfolio-shot.png)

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
| `app/page.tsx` | The page: hero, work, games, live GitHub, about, experience, contact |
| `app/layout.tsx` | Fonts (Anton, Instrument Serif, JetBrains Mono, Inter), metadata |
| `app/globals.css` | All styling, including the responsive rules |
| `components/HeroScene.tsx` | three.js scene: icosahedron lattice, orbit rings, dust |
| `components/AvatarMark.tsx` | Generated SM monogram avatar, inline SVG in the hero's gold wireframe style |
| `components/GitHubLive.tsx` | The "Live from GitHub" section: contribution grid, streaks, repos, languages |
| `lib/github.ts` | Server-only GitHub fetches and the calendar parsing that feeds that section |
| `components/Motion.tsx` | `Parallax` and `Reveal` scroll primitives |
| `components/SiteNav.tsx` | Fixed nav + scroll progress bar |
| `lib/content.ts` | Every fact on the page, taken from the CV |
| `public/` | The CV PDF |

## The live GitHub section

`#github` shows the contribution calendar, current and longest streak, the latest public repositories, total stars and a language breakdown. Nothing there is hardcoded: it comes from GitHub at build time and then refreshes on its own.

- **Revalidation.** `app/page.tsx` sets `revalidate = 3600`, and every GitHub request is cached with `next: { revalidate: 10800 }`, so the section refetches every three hours without a rebuild or a deploy.
- **No token in the browser.** All fetching happens in `lib/github.ts`, which only the server component imports. Nothing GitHub-related is sent to the client.
- **Contribution calendar.** GitHub's REST API has no contribution calendar. The section reads GitHub's public contribution fragment and parses it into the site's own grid, falling back to a public JSON mirror of the same calendar if that fragment fails.
- **Rate limits and failures.** Responses are checked for `ok`; a failed background revalidation keeps the last good cached copy on screen. If there is no good copy at all, the section hides itself instead of rendering empty boxes.
- **Optional token.** Set `GITHUB_TOKEN` in the Vercel project to raise the API rate limit from 60 to 5,000 requests an hour. It is read server-side only; the section works without it.

## Performance and motion

- The scene pauses when it scrolls out of view or the tab is hidden, caps device pixel ratio at 1.75, and drops its dust count on narrow screens.
- `Parallax` writes a single `--py` custom property on scroll; each layer composes its own transform, so nothing forces layout.
- `prefers-reduced-motion` turns off the parallax, reveals, ticker and the scene's animation loop.

## Contact

sohailmulla901@gmail.com · [github.com/SohailMulla](https://github.com/SohailMulla)

# sisyfuz.com

My website. I build it myself instead of using WordPress, so I decide how my
work is shown and I can move it to any host I like.

- **Made with:** Vite, React, Tailwind.
- **Text and pictures:** come from Sanity (the CMS, in the `sisyfuzcms` project).
- **Hosting:** GitHub Pages. The domain is at Porkbun.
- **One small server part:** a Cloudflare Worker that counts presses of the press button.

## Everyday commands

| Command | What it does |
| --- | --- |
| `npm install` | Downloads the packages. Run once, and again after pulling changes. |
| `npm run dev` | Starts the site on your computer at http://localhost:5173. It reloads when you save. |
| `npm run check` | Runs everything that must pass before going live: lint, tests, build. |
| `npm run preview` | Shows the built site (after `npm run build`), exactly as it will go online. |

Needs Node 22 or newer.

## Where things are

| Path | What it is |
| --- | --- |
| `src/sections.js` | **The one list of pages.** Menu, phone dock, URLs and search-engine pages all read it. |
| `src/pages/` | One file per page: `WorkPage.jsx`, `AboutPage.jsx`, ... |
| `src/layout/` | The frame around every page: header, search box, footer, phone dock. |
| `src/components/` | Building blocks pages share (ASCII media, accessibility toolbar, error screens). |
| `src/context/`, `src/hooks/` | Shared state and behaviour (accessibility settings, disco mode, the character grid). |
| `src/utils/` | Small helpers: URL reading, search commands, Sanity connection, text cleaning. |
| `src/index.css` | Global styles and the terminal character grid. |
| `index.html` | The single HTML page. Also holds the security policy (CSP). |
| `public/` | Files copied to the site as they are (favicon, `CNAME`, `robots.txt`, `404.html`). |
| `scripts/seo/` | Runs during `npm run build`: makes a real HTML file per page and the sitemap. |
| `worker/` | The Cloudflare Worker for the press counter. Deployed separately. |
| `test/` | Automatic checks. `npm test` runs them. |
| `design/` | The design system: tokens and the style guide. Reference only. |

Every file starts with a short comment saying what it is and when to edit it.

## How do I...

**Change text or pictures of a project?** In Sanity, not here.

**Change fixed text on a page?** Open that page's file in `src/pages/`.

**Add a page?**
1. Create `src/pages/SomethingPage.jsx` (copy `ContactPage.jsx` as a start).
2. Add one entry to `src/sections.js`.

**Remove a page?** Delete its entry in `src/sections.js` and its file.

**Load something from a new website (font, video, API)?** Add that address to
the Content-Security-Policy in `index.html`, or the browser blocks it.

## Checking and going live

1. `npm run check` must end without errors.
2. Look at it yourself: `npm run dev`, click through every page, also at phone width.
3. Commit and push to `main`. GitHub runs the same checks and puts the site
   online (see the Actions tab on GitHub; `.github/workflows/deploy.yml`).

The worker only needs a deploy when `worker/` changed:
`cd worker && npx wrangler deploy`.

## Design rule

The site is a strict terminal grid: every cell is 1 character wide and 1 line
high. No CSS borders, lines or fractional widths; edges are characters
(`│`, `░`, `-`) and widths are whole `ch`.

## Moved out of this project (2026-11-23)

- The live page and the companion app are parked in `../sisyfuz-live-parked`
  (its README explains how to bring them back).
- The private calendar is its own project.

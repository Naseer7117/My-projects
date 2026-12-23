# Naseeruddin Shaik — Portfolio Website

A personal portfolio site built with **React 19 + TypeScript + Framer Motion**.
Dark, animated, "premium" look — particle background, custom cursor, a
full-screen intro loader, scroll reveals, page transitions, and a roaming
animated robot mascot ("Maska Bhai") that walks around the site.

Written so **anyone new to the project can understand how it's organised and
how to change things.**

> **Continuing development / picking up as a coding agent?** Read
> [`HANDOFF.md`](./HANDOFF.md) first. It's the full technical briefing: the
> mascot architecture and its do-not-break invariants, the animation-clip
> pipeline, the verification playbook, and the live work queue. This README is
> the human-facing overview; HANDOFF.md is the deep detail.

---

## Table of contents

1. [The big picture](#1-the-big-picture)
2. [Tech stack](#2-tech-stack)
3. [Run it locally](#3-run-it-locally)
4. [⭐ The one file you edit most: content](#4--the-one-file-you-edit-most-content)
5. [Folder & file map](#5-folder--file-map)
6. [How the app works (data flow)](#6-how-the-app-works-data-flow)
7. [The effects layer](#7-the-effects-layer)
8. [Maska Bhai — the mascot](#8-maska-bhai--the-mascot)
9. ["How do I…?" recipes](#9-how-do-i-recipes)
10. [Accessibility & performance](#10-accessibility--performance)
11. [Commands](#11-commands)
12. [Deployment](#12-deployment)

---

## 1. The big picture

A **single-page website** (SPA): one HTML page, and JavaScript swaps the visible
content when you click a menu item (Home, About, Skills, Projects, Contact). The
URL changes to `#about` etc., but the page never fully reloads (a tiny custom
hash router, `useHashRoute` — no router library).

Two ideas keep it easy to reason about:

- **Content is separated from code.** Every word on the site lives in **one
  file**: `src/content/portfolio.ts`. Components just *display* what's in it.
- **Look lives in CSS; behaviour lives in hooks.** Styling is in
  `src/app/App.css`. The interactive animation logic is split into small focused
  hooks under `src/hooks/`.

---

## 2. Tech stack

| Tool | What it is | Why it's here |
|------|-----------|---------------|
| **React 19** | UI library, components. | Pages built as small reusable pieces. |
| **TypeScript** | JS + type checking. | Catches field typos before the site runs. |
| **Create React App** | Bundler/dev server (react-scripts). | `npm start` (dev) and `npm run build` (prod). |
| **Framer Motion** | Animation library. | Page transitions, and all of the mascot's spring-based motion. Used via `LazyMotion` strict mode — components are `m.*`, never `motion.*`. |
| **Bootstrap 5 (CSS)** | Responsive grid. | Layout only; colours/styling come from our `App.css`. |
| **Canvas + CSS** | Hand-written effects. | Particle background, cursor, reveals. |

---

## 3. Run it locally

Needs **Node.js 18+**. From the `portfolio-app` folder:

```bash
npm install     # first time only
npm start       # dev mode at http://localhost:3000 (auto-reloads on save)
```

Production build:

```bash
npm run build   # outputs a static "build/" folder ready to host
```

---

## 4. ⭐ The one file you edit most: content

**`src/content/portfolio.ts`** holds *every piece of text* on the site, grouped
by page, plus the nav items:

```ts
export const portfolioData = {
  hero:     { … },  // Home (name, tagline, intro, photo)
  about:    { … },  // biography + career timeline
  skills:   { … },  // skill groups
  projects: { … },  // Google Play apps, project cards (+ optional preview), labs
  contact:  { … },  // email, socials
  socialMedia: [ … ],
};
export const navItems = [ … ];
```

Change your tagline? Edit `hero.tagline`. Add a job? Add to `about.timeline`.
**You never touch layout code to change words.**

`src/types/index.ts` describes the *shape* each object must have — add a field
the type doesn't know about and TypeScript warns you.

---

## 5. Folder & file map

```
portfolio-app/
├── vercel.json               Response headers on Vercel: security headers on every
│                             path, year-long cache for hashed /static/ files.
├── public/
│   ├── index.html            The single HTML page (meta, Open Graph, canonical, JSON-LD).
│   ├── robots.txt, sitemap.xml  Crawl rules + the one indexable URL (routes are #hashes).
│   └── assets/mascot/         Maska Bhai's animation clips (transparent WebP).
├── src/
│   ├── index.tsx             Renders <App> into the page.
│   ├── index.css             Global base styles.
│   ├── app/
│   │   ├── App.tsx           ROOT component: routing, chrome (navbar/footer/
│   │   │                     background), intro, and mounts the mascot.
│   │   ├── App.css           ALL styling and CSS animations (labelled sections).
│   │   └── routes.tsx        Route registry: maps a route → its page component.
│   ├── content/
│   │   └── portfolio.ts       ⭐ ALL website text lives here. Edit this.
│   ├── types/index.ts        TypeScript shapes for the content (see §4).
│   ├── features/             One folder per page; each renders its slice of data.
│   │   ├── home/  about/  skills/  projects/  contact/
│   ├── components/
│   │   ├── layout/            Navbar, Footer.
│   │   ├── effects/           Intro, PageScan, BackgroundFx, HeroTicker,
│   │   │                      PageTransition, and the mascot:
│   │   │                      CompanionCharacter + AnimatedMascotPlayer.
│   │   └── ErrorBoundary.tsx  One broken page can't blank the whole site.
│   ├── hooks/
│   │   ├── useHashRoute.ts     URL-hash → route value.
│   │   ├── useInteractions.ts  Wires up the general effects per route.
│   │   └── interactions/       Focused hooks: cursor FX, tilt, magnetic, scroll
│   │                           reveal/progress, portrait slideshow, intro
│   │                           narration, and the mascot's brain
│   │                           (useCompanionBehavior + friends).
│   ├── lib/                   Shared constants & helpers (companionConfig,
│   │                          companionZones, companionPerch, constants, env).
│   └── images/               Portrait photos; images/projects/ = app icons,
│                             app screenshots and project previews (WebP).
├── scripts/                  Python clip tools (convert, normalize_clips.py,
│                             downscale_clips.py, slow_clips.py), og-image.js
│                             (renders public/og-image.jpg), and scripts/verify/:
│                             cross-browser.js (5 engines × phones/tablets/desktops
│                             + a 320px→4K viewport sweep), qa.js (resume downloads,
│                             nav, theme, keyboard), a11y.js (axe, every page ×
│                             both themes), lighthouse.js, serve.js, CDP templates.
├── HANDOFF.md                Deep technical briefing for the next developer/agent.
└── package.json
```

---

## 6. How the app works (data flow)

```
portfolio.ts   →   App.tsx   →   routes.tsx   →   the current page   →   screen
(the content)      (routing)     (registry)       (features/*)
```

1. **`index.tsx`** renders `<App />`.
2. **`App.tsx`** reads the URL hash via `useHashRoute` → a `route` like `"projects"`.
3. **`routes.tsx`** maps that route to one page component, handed the matching
   slice of `portfolioData`, rendered inside an `ErrorBoundary` and a
   `PageTransition` (fade/lift between pages).
4. Each **page** (under `features/`) loops over its data and renders cards/lists.
   It holds no text of its own.
5. **`useInteractions(route)`** wires the general animations; the mascot runs
   independently from its own hooks.

---

## 7. The effects layer

- **Visuals** are HTML + CSS: full-screen layers in `App.tsx`
  (`<canvas className="particles">`, background FX, cursor dots), styled/animated
  in `App.css`.
- **Behaviour** is split into small hooks under `src/hooks/interactions/`:
  particle cursor field, scroll reveals, 3D card tilt, magnetic buttons,
  scroll-progress bar, portrait slideshow, and the "Play Intro" narration.

**Scroll reveals:** any element with `data-reveal` in the JSX fades/slides in as
you scroll to it (`data-tilt` for 3D cards). The **intro loader** (`Intro.tsx`)
shows on load, then reveals the site.

---

## 8. Maska Bhai — the mascot

A roaming animated robot ("Maska Bhai", NS01 design: white ceramic body, LED
visor, gold trim, navy cape, "NS" chest badge) that lives across the whole site.
Every pose is a **video-derived transparent WebP** in `public/assets/mascot/`.
On real spring physics (never teleports), he:

- **walks on the page content** — the tops of cards, section headings, and the
  big "Hi, I am…" hero heading — pacing across wide ones step by step;
- **auto-shrinks to fit** a tight element so he's never too big to stand on it,
  feet always planted on the border;
- **stands on the bottom edge** (like a taskbar) and roams the bottom band;
- **reacts to your cursor** (walks over, waves / high-fives);
- **peeks** from screen edges, and **dozes off** after ~22s idle, waking with a
  stretch when you move;
- cycles a fair-shuffle of idle moves (stretch, dance, think, doze, …).

He's **disabled under reduced-motion** and is a smaller fixed-corner buddy on
mobile.

He's the main focus of ongoing work. **Full architecture, the do-not-break
invariants, the animation-clip conversion pipeline, and the verification
playbook are all in [`HANDOFF.md`](./HANDOFF.md)** — start there before changing
anything mascot-related. Quick pointers:

- **Sizes/zones:** `src/lib/companionConfig.ts`, `companionZones.ts`, `companionPerch.ts`.
- **Brain (state machine):** `src/hooks/interactions/useCompanionBehavior.ts`.
- **Renderer + clips:** `src/components/effects/CompanionCharacter.tsx` and `AnimatedMascotPlayer.tsx`.
- **Tunables:** `src/lib/constants.ts` (`COMPANION_*`).
- **New clips** must go through `scripts/normalize_clips.py` (keeps him a
  consistent size), then `scripts/downscale_clips.py` (sizes them for display)
  — see HANDOFF §4.

He's disabled entirely under reduced-motion, and sits in a fixed corner on
mobile instead of roaming.

---

## 9. "How do I…?" recipes

| I want to… | Do this |
|------------|---------|
| **Change any text** | Edit `src/content/portfolio.ts`. |
| **Add a project card** | Add an object to `projects.featured` in the content file. Give it an `image` (src/alt/width/height) and it renders as a full-width spotlight card; give it `flows` (labelled rows of steps, drawn as chips joined by arrows) and it gets a half-width card; otherwise it sits in the 3-column grid. `tag` sets the badge text (default "Featured"); `codeNote` replaces "View code" when the repo is private. |
| **Update the link-preview card** | The image LinkedIn / WhatsApp show when the site is shared is `public/og-image.jpg` (wired in `public/index.html`). Edit the text in `scripts/og-image.js`, start the isolated Chrome on port 9333, run `node scripts/og-image.js`. Keep the `ld+json` block in `index.html` in step with the content file. |
| **Update the resume** | Replace `public/docs/Naseeruddin-Shaik-CV.pdf` with the new PDF, keeping that file name so links already shared keep working. Visitors download it as `Naseeruddin_Shaik_Resume.pdf` (`RESUME_FILE` in the content file); the navbar, hero and Contact page all point at `RESUME_URL`. If the CV's phone or email change, update `PHONE` / `EMAIL` in the content file (and the expectations at the top of `scripts/verify/qa.js`). |
| **Check every browser before going live** | `npm run build`, then `node scripts/verify/cross-browser.js build` (or pass the live URL). Runs Chrome, Edge, Brave, Firefox and WebKit (Safari engine) on desktops, iPhones, iPad and Android phones, plus a 19-size viewport sweep (320px → 4K / ultrawide, portrait + landscape; filter `"^vp-"`) — scroll, every section/component, images, reveals, overflow, overlapping or clipped elements, stretched images, light theme, nav pages, console errors; prints PASS/FAIL per config and saves screenshots to `scripts/out/cross-browser/`. Then `node scripts/verify/qa.js build` (resume downloads, nav, theme, skip link, mobile menu) and `node scripts/verify/a11y.js build` (axe, 0 violations expected). Needs `playwright-core` + `npx playwright install firefox webkit` (set `PLAYWRIGHT_CORE`); `a11y.js` also needs `AXE_CORE` (path to an `axe.min.js`). None are project dependencies. Production deploys from `main` (Vercel). |
| **Measure Lighthouse** | `node scripts/verify/lighthouse.js build 3` with `LIGHTHOUSE_CLI` pointing at a Lighthouse install's `cli/index.js`. Serves the build like the live host (compressed) and prints the MEDIAN of 3 runs for mobile and desktop — single runs swing by 10+ points. Run it on an idle machine. |
| **Add / update a Google Play app** | Edit `projects.apps` (icon, screenshot, store URL, release line, features, "how it's built"). Images go in `src/images/projects/` as WebP; keep the `release` line in step with each store update. |
| **Add a timeline job** | Add an object to `about.timeline`. |
| **Change the colours** | Edit the CSS variables at the top of `src/app/App.css` (`--accent`, `--bg`, …). |
| **Add a page** | Add a renderer in `src/app/routes.tsx`, a `navItems` entry, and extend the `RouteKey` type. |
| **Change mascot behaviour** | Read `HANDOFF.md` first, then tune `src/lib/constants.ts` (`COMPANION_*`). |
| **Add a mascot animation** | Convert/normalize the clip (`scripts/normalize_clips.py`), drop it in `public/assets/mascot/`, run `scripts/downscale_clips.py` (shrinks any 260×360 clip to 195×270, keeping its timing), add its `POSES` line — see HANDOFF §4. |

---

## 10. Accessibility & performance

- **Reduced motion:** with OS "reduce motion" on, the heavy effects and the
  mascot are switched off (`prefers-reduced-motion` in `App.css` + hook checks).
- **Touch devices:** the custom cursor, particle field, and mascot roaming are
  skipped/simplified on phones and tablets.
- **Resilience:** an `ErrorBoundary` keeps one broken page from blanking the site.
- **Keyboard & screen readers:** a "Skip to content" button is the first Tab
  stop; every page has one `<h1>` and its own tab title; text colours meet WCAG
  AA contrast (4.5:1) in both themes; touch targets are at least 24px. The axe
  audit (`scripts/verify/a11y.js`) finds 0 violations on every page, desktop and
  mobile, dark and light.
- **Performance:** effects pause when the tab is hidden; the mascot's animation
  clips preload in tiers (essentials first, the rest at browser idle, skipped
  under Save-Data) and are sized for their display (5 MB for all 18). Nothing
  shifts while the page loads (CLS ≈ 0): the cinematic's space is reserved before
  its code arrives, and the load-time scan overlay moves with transforms only.
  Lighthouse (median of 3, Dec 2026): desktop 92 performance / 100 accessibility
  / 100 best practices / 100 SEO; mobile 54 / 100 / 100 / 100 (before: 57 and 30,
  accessibility 92) — the mobile score is held back by the heavy animated intro
  (see HANDOFF §7 for the measured causes).

---

## 11. Commands

| Command | What it does |
|---------|--------------|
| `npm start` | Run locally at http://localhost:3000 with auto-reload. |
| `npm run build` | Build the optimized production version into `build/`. |
| `npm test -- --watchAll=false` | Run the test suite once (CI mode). |
| `npx tsc --noEmit` | Type-check without building. |
| `npx eslint src --ext .ts,.tsx --max-warnings=0` | Lint. |

The definition of "done" for any change: all of the above green, plus a visual
check for anything user-facing (see HANDOFF's verification playbook).

---

## 12. Deployment

The live site, https://naseeruddin-shaik.vercel.app, is on **Vercel**, which
builds **Production from the `main` branch** (`npm run build` → `build/`); a push
to `master` only gets a Preview deployment. Routing is hash-based, so no SPA
redirect rules are needed. Pushing to `main` is a live deploy. (`netlify.toml` at
the monorepo root is left over from an earlier setup and does not serve the site.)

- **CI.** `.github/workflows/portfolio-ci.yml` (repo root) runs the release gates
  (`npm ci`, `tsc`, ESLint, tests, `npm run build` with `CI=true`, so warnings fail)
  on every push or pull request that touches `portfolio-app/`. A red run means
  don't merge to `main`.
- **Headers.** `vercel.json` adds `X-Content-Type-Options`, `Referrer-Policy`,
  `X-Frame-Options: DENY` and a `Permissions-Policy`, and gives `/static/*` (hashed
  file names) a one-year immutable cache. Vercel already forces HTTPS and sends
  HSTS. Check after a deploy:
  `curl -sI https://naseeruddin-shaik.vercel.app/ | grep -iE "x-frame|referrer|nosniff|permissions"`.
- **Rollback.** Vercel dashboard → the project → *Deployments* → the last good
  Production deployment → **⋯ → Instant Rollback** (takes seconds, no rebuild). Then
  fix forward on `master`, or `git revert <bad commit>` and push to `main`, so the
  next deploy doesn't bring the problem back.
- **After every deploy:** the site and the CV link return 200
  (`curl -s -o /dev/null -w "%{http_code}" <url>`). Paste the home URL into
  LinkedIn's Post Inspector (linkedin.com/post-inspector) to refresh the share
  preview: the first LinkedIn fetch sometimes fails and needs a retry.
- **Not set up (needs an account, your choice):** error reporting (e.g. Sentry's
  free tier, or Vercel Observability) and an uptime monitor (e.g. UptimeRobot,
  5-minute checks of the home URL and the CV PDF). The site has no backend, so a
  failed deploy or a bad build is the main risk, and the CI run plus Instant
  Rollback cover that.

# DESIGN_SPEC.md — Ndemy Frontend Redesign

**Identity:** Editorial Atelier / Technical Monograph  
**Target:** High-density learning platform (Udemy/Coursera/Khan Academy competitor)  
**Status:** Authoritative specification — implementation-ready. Zero application source modified in this pass.

---

## 1. REPOSITORY AUDIT SUMMARY (Phase 1)

### 1.1 Framework & tooling (client/)
| Item | Finding |
|------|---------|
| Monorepo root | `/home/niloykumarmohonta/repositories/edemy` (client + server + supabase) |
| Client framework | Next.js 14.2.20 (App Router only — no `pages/` directory), React 18.3.1 |
| Styling | Tailwind CSS 3.4.16, PostCSS 8, `tailwind.config.js` at client root, `darkMode: 'class'` |
| Language | TypeScript 5.7.2, `strict: false`, `@/*` path alias → `./src/*` |
| Animation | `framer-motion` 11.11.17 (installed), `gsap` 3.12.5 (installed, unused in audit scope) |
| Icons | `lucide-react` 0.468.0 (installed) |
| HTTP client | `axios` 1.7.9 |
| Smooth-scroll lib | **absent** — `lenis` not installed (required by MOTION_SPEC) |
| Fonts | `next/font/google` used in `layout.tsx`: `Plus_Jakarta_Sans`, `Inter`, `JetBrains_Mono` |
| Theme library | **absent** — no `next-themes`; dark class toggled manually in `Navbar.tsx` |
| E2E | Playwright 1.61.1, `client/playwright.config.ts` (Desktop Chrome only, no mobile project) |
| Build target | `client/vercel.json` present — Vercel Hobby compatible |

### 1.2 Routes & layouts (all under `client/src/app/`)
| Route | File | Notes |
|-------|------|-------|
| `/` | `page.tsx` | Client home page — imports `BackendStatusBanner`, `Navbar`, `CourseCard` ×18, `ScrollReveal`, `StickyEnrollmentBanner`, `PricingAndFAQ`, etc. |
| `/courses` | `page.tsx` + `CoursesPageClient.tsx` | Server-side course list via `getCoursesWithStatusServerSide('all')` |
| `/courses/[id]` | `page.tsx` + `CourseDetailsPageClient.tsx` | Course detail |
| `/auth/login`, `/auth/register` | `page.tsx` | Auth pages |
| `/live-classes`, `/workshops`, `/chat` | `page.tsx` | Static pages |
| `/dashboard/{admin,parent,student,tutor}` | `page.tsx` | Role-based dashboards |
| `/dashboard/tutor/create-course`, `/dashboard/tutor/edit-course/[id]` | `page.tsx` | Tutor course management |
| `/dashboard-preview`, `/profile`, `/instructors/[id]` | `page.tsx` | Sandbox / profile / instructor |
| Root layout | `layout.tsx` | Imports `globals.css`, 3 google fonts, `AuthProvider`, `MotionProvider`; sets html font vars + hardcoded body hex classes |
| Global CSS | `globals.css` | 445 lines — Tailwind layers + component CSS (`.card`, `.btn-*`, `.badge-*`, `.course-card`, `.progress-bar`, `.error-banner`, `.skeleton`) |
| Shell | `template.tsx`, `loading.tsx` | Present |

### 1.3 Data layer
| Source | File | Content |
|--------|------|---------|
| Course catalog (seed) | `client/src/data/coursesData.ts` | `SEED_COURSES` — **18 courses** (business, design, AI, data science, security, mobile, devops, languages, etc.); `SEED_LIVE_CLASSES` — 4 live cohorts; `SEED_WORKSHOPS` — 4 in-person workshops; `ALL_COURSES` (combined export) |
| Course service | `client/src/data/coursesService.ts` | `mapRemoteCourse()`, `getCoursesWithStatusServerSide()`, `getCourseByIdOrSlugServerSide()`; falls back to seed when backend unavailable |
| API routes (Next) | `client/src/app/api/courses/route.ts` | Returns seed data by type (`online`/`offline`/`featured`/`all`) |
| Health route | `client/src/app/api/health/route.ts` | Probes remote `NEXT_PUBLIC_API_URL`/health; statuses `demo`/`connected`/`paused`/`offline` |
| Backend (not wired) | `server/` | NestJS 10 + TypeORM + PostgreSQL + Stripe + Cloudinary; `NEXT_PUBLIC_API_URL` is **not set** in client env → frontend runs in `demo` mode with seed data |
| Auth state | `client/src/context/AuthContext.tsx` | `user`/`token` persisted in `localStorage` keys `edemy_token` / `edemy_user`; local progress in `ndemy_local_progress_v1`; roles student/teacher/parent/admin; demo login shortcuts |
| Media fallback | `client/src/lib/courseMedia.ts` | `getCategoryFallbackCover()` → `/images/courses/{business,design,technology,science,growth,default}.svg` (6 SVGs exist in `public/images/courses/`) |

### 1.4 Where the amber banner originates
**File:** `client/src/components/BackendStatusBanner.tsx`  
Rendered at `client/src/app/page.tsx` line 172 (`<BackendStatusBanner />`), immediately after `<Navbar />`.

Trigger: `AuthContext` `backendStatus` becomes `'paused'` or `'offline'` (health probe against `NEXT_PUBLIC_API_URL` fails or returns 502/503/504). Visuals: `bg-[#FFFBEB] dark:bg-[#1C170D] border-[#FDE68A] dark:border-[#78350F]/60 text-[#78350F] dark:text-[#FCD34D]` — an amber degraded-service strip with a "Retry connection" button calling `retryConnection()` → `probeHealth()` → `GET /api/health`.

Removal rule: the banner UI component may be removed from `page.tsx`, but `AuthContext` health probing, `backendStatus` state, `reportBackendDegraded`, and the `/api/health` route handler must remain intact so API error handling and demo-mode fallback keep working.

### 1.5 Theme persistence & hydration flash (BLOCKER)
- `tailwind.config.js`: `darkMode: 'class'`
- `globals.css`: `.dark { ... }` overrides CSS custom properties
- `layout.tsx`: `<body className="... dark:bg-[#0D0F12] dark:text-[#F4F5F7] ...">` — note: `dark:` modifiers are used but **no `dark` class is ever applied to `<html>` server-side**
- `Navbar.tsx` lines 66–76: reads `localStorage.getItem('theme')` + `window.matchMedia(...)` inside `useEffect`, then `document.documentElement.classList.add/remove('dark')`
- **Result:** classic hydration flash — server renders light, client applies dark after mount on returning dark-mode users. No inline blocking `<script>` exists in `layout.tsx` to read `localStorage` before hydration. Must be fixed per Section 3.1.

### 1.6 Broken patterns inventory
1. **Hardcoded colors:** hex literals throughout `globals.css`, `page.tsx`, `Navbar.tsx`, `CourseCard.tsx`, `PricingAndFAQ.tsx`, `SyllabusAccordion.tsx`, `HeroPlayerMockup.tsx`, `StickyEnrollmentBanner.tsx` (e.g. `#1D4ED8`, `#FAF9F6`, `#0D0F12`, `#F3F1EC`, `#FFFBEB`, amber/emerald glows). No single source of truth for the new palette.
2. **Missing responsive breakpoints:** hero grid jumps 1-col → 12-col with no intermediate; topic filter rail is `overflow-x-auto` with no snap; pricing grid `lg:grid-cols-3` only (2-col tablet missing).
3. **Non-accessible contrast:** several muted text pairs (`#6B7280` on `#FAF9F6` ≈ 3.6:1, fails WCAG AA at small sizes); small badge text below 44px touch targets.
4. **Heavy external Unsplash URLs:** every one of the 18 courses uses `images.unsplash.com/...?w=800&auto=format&fit=crop&q=80` thumbnails + instructor avatars; `next.config.mjs` whitelists `images.unsplash.com`, `images.pexels.com`, `api.dicebear.com`. No width/height on `CourseCard` images → layout shift; third-party dependency and privacy leakage.
5. **Layout shift risks:** `CourseCard` `` without explicit dimensions; `AnimatePresence` exit animations (`y: -6`, `opacity: 0`) reflow the grid on filter changes; `BackendStatusBanner` `pt-16` pushes content on appear/dismiss.
6. **Blur/shadow bloat:** `backdrop-blur-md` on `Navbar` and `StickyEnrollmentBanner`; `rounded-2xl` + `shadow-lg` cards on pricing tiers; neon emerald/amber glows (`bg-emerald-50 dark:bg-emerald-950/35 border-emerald-200`).
7. **Pill tag clouds:** `rounded-full` badges used for categories, levels, status chips.
8. **Motion anti-trap:** `ScrollReveal.tsx` uses `whileInView={{ opacity: 1, y: 0 }}` with `initial={{ opacity: 0, y: 20 }}` — if `useInView` never fires on short/fast viewports, content stays invisible (`opacity: 0` trap). Forbidden by MOTION_SPEC Section 4.
9. **Touch targets:** `<Heart>` wishlist button is `w-9 h-9` (36px) — below 44px mobile minimum; small copy/clear buttons (`px-2.5 py-1`) also below 44px.

---

## 2. DESIGN TOKENS (Editorial Atelier / Technical Monograph)

All values are CSS custom properties. Add to `client/src/app/globals.css` under `:root` and `[data-theme="dark"]` (see Section 3.1 for the exact migration from `.dark`).

### 2.1 Color palette

| Token | Light ("Archival Vellum") | Dark ("Obsidian Study") | Usage |
|-------|---------------------------|-------------------------|-------|
| `--canvas` | `#F7F5F0` | `#111110` | Page background |
| `--surface` | `#FFFFFF` | `#1A1917` | Cards, panels, sheets |
| `--surface-subtle` | `#F3F1EC` | `#242220` | Hovered surfaces, inputs |
| `--hairline` | `#DDD8CE` | `#2B2926` | Borders, dividers, rules |
| `--ink` (primary) | `#161513` | `#F3F0E8` | Headlines, body text |
| `--muted` | `#57534E` | `#A6A096` | Secondary metadata, captions |
| `--accent` | `#B83B14` | `#F06438` | Interactive accent, buttons |
| `--accent-text` | `#FFFFFF` | `#111110` | Text on accent (dark bg on light buttons for AA+) |
| `--signal` | `#115E59` | `#34D399` | Success, verified, "free preview" |

**Accessibility contract:**  
- `--accent` on `--canvas`: `#B83B14` on `#F7F5F0` ≈ 4.6:1 (AA). `--accent` on `--surface` dark mode: `#F06438` on `#111110` ≈ 5.3:1 (AA).  
- Button text on accent: `#FFFFFF` (light) / `#111110` (dark) → AA+ on solid accent fills.  
- `--muted` on `--canvas`: `#57534E` on `#F7F5F0` ≈ 4.5:1 at 16px+ only; never use `--muted` below 14px.  
- All small text/captions must use `--ink` or `--surface-subtle` contrasts ≥ 4.5:1.

### 2.2 Typography (via `next/font/google` in `layout.tsx`)

| Face | Variant | Variable | Use cases |
|------|---------|----------|-----------|
| `Newsreader` | display/italic (weights 400–800, italics) | `--font-display` | Section headlines, course titles, editorial pull-quotes, display figures |
| `Plus Jakarta Sans` | UI/body (weights 400–800) | `--font-sans` | Body copy, navigation, labels, buttons, metadata |
| `JetBrains Mono` | `tabular-nums` (weights 400–600) | `--font-mono` | Prices `$149`, durations `18h 30m`, ratings `4.95`, indices `01`, `02`, years, course codes `ND-101` |

**Scale:** h1 `clamp(2.5rem, 5vw, 4rem)`, h2 `clamp(2rem, 4vw, 3rem)`, h3 `1.25rem`, body `1rem` / leading `1.65`, small `0.875rem`. Letter-spacing `-0.02em` on display, `0` on body.

---

## 3. THEME SYSTEM (Zero-Flash Dual Theme)

### 3.1 CSS custom properties (`client/src/app/globals.css`)

Replace the current `:root` / `.dark` blocks with:

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --canvas: #F7F5F0;
  --surface: #FFFFFF;
  --surface-subtle: #F3F1EC;
  --hairline: #DDD8CE;
  --ink: #161513;
  --muted: #57534E;
  --accent: #B83B14;
  --accent-text: #FFFFFF;
  --signal: #115E59;
  --font-display: var(--font-newsreader);
  --font-sans: var(--font-plus-jakarta);
  --font-mono: var(--font-jetbrains);
}

[data-theme="dark"] {
  --canvas: #111110;
  --surface: #1A1917;
  --surface-subtle: #242220;
  --hairline: #2B2926;
  --ink: #F3F0E8;
  --muted: #A6A096;
  --accent: #F06438;
  --accent-text: #111110;
  --signal: #34D399;
}

html {
  color-scheme: light;
  scroll-behavior: smooth;
  overflow-x: clip;
}

[data-theme="dark"] {
  color-scheme: dark;
}

body {
  background-color: var(--canvas);
  color: var(--ink);
  font-family: var(--font-sans), system-ui, sans-serif;
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}

@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 3.2 Blocking theme script (`client/src/app/layout.tsx`)

Insert an inline, blocking script in `<head>` that runs **before** React hydration so the theme attribute is set server-adjacent:

```tsx
<script
  id="theme-init"
  dangerouslySetInnerHTML={{
    __html: `
      (function(){
        var STORAGE_KEY = 'ndemy_theme';
        var html = document.documentElement;
        var stored = localStorage.getItem(STORAGE_KEY);
        var systemDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        var theme = stored === 'dark' || (stored === null && systemDark) ? 'dark' : 'light';
        html.setAttribute('data-theme', theme);
        if (theme === 'dark') html.classList.add('dark');
        else html.classList.remove('dark');
      })();
    `,
  }}
/>
```

- `layout.tsx` must drop all `dark:` body utility classes and instead use `data-theme`-aware CSS variables (or Tailwind arbitrary values mapped to variables).
- `Navbar.tsx` theme toggle: replace `localStorage.getItem('theme')` / `document.documentElement.classList` logic with `data-theme` + `localStorage.setItem('ndemy_theme', ...)` and dispatch a `theme-change` custom event if cross-tab sync is needed.
- Tailwind `darkMode: 'class'` stays, but the class lives on `<html>` via `data-theme` ↔ `dark` sync script; components using `dark:` utilities continue to work.

### 3.3 Navbar & layout cleanup
- Remove hardcoded body hex classes (`bg-[#FAF9F6] dark:bg-[#0D0F12] ...`) from `layout.tsx` `<body>`.
- Keep `plusJakarta.variable inter.variable jetbrainsMono.variable` on `<html>`; rename variables to `--font-newsreader` / `--font-plus-jakarta` / `--font-jetbrains` to match spec (or keep existing variable names and map them in CSS — do not break font loading).

---

## 4. INFORMATION ARCHITECTURE & ANTI-SLOP RULES

### 4.1 Homepage section stack (replaces the 18-card dump)

| Order | Section | Component (new/existing) | Treatment |
|-------|---------|--------------------------|-----------|
| 1 | Hero | New `HeroEditorial` + `<SyllabusPreviewInstrument />` (scroll-linked progress spine) | Living syllabus mastery preview; no stock photos |
| 2 | Compact Editorial Metrics Strip | New `EditorialMetricsStrip` | Typographic hairlines, no boxes, `tabular-nums` |
| 3 | Curated Catalog | New `CuratedCatalog` | 1 Flagship Track (`ND-101` Business Strategy) + 6 courses; category filter; "View all 18 courses → /courses" |
| 4 | Interactive Curriculum Explorer | Adapt `SyllabusAccordion.tsx` | Asymmetric hairline ledger |
| 5 | Editorial 3-Step Mastery Rail | New `MasteryRail` | Asymmetric hairline ledger — **not** 3 identical boxes |
| 6 | Learner Outcomes | New `LearnerOutcomes` | Editorial pull-quotes + filterable discipline tabs |
| 7 | Transparent Tuition/Pricing Ledger | Adapt `PricingAndFAQ.tsx` | Hairline table/ledger, no `rounded-2xl` boxes |
| 8 | Clean Hairline FAQ | Adapt FAQ from `PricingAndFAQ.tsx` | Hairline separators, no card boxes |
| 9 | Minimal Architectural Footer | Adapt footer from `page.tsx` | Hairline rules, minimal ink |

### 4.2 Removal rules
- **Remove** the amber `BackendStatusBanner` from `page.tsx` (keep `BackendStatusBanner.tsx` file and `AuthContext` health logic untouched — error handling must keep working; the banner can be conditionally rendered only on `/courses` or behind a flag if product requires).
- **Remove** all `images.unsplash.com` / `images.pexels.com` thumbnail references from course data and components.
- **Remove** `backdrop-blur` overuse (Navbar, StickyEnrollmentBanner).
- **Remove** `rounded-2xl` + shadow card bloat (PricingAndFAQ tiers).
- **Remove** neon glows (emerald/amber `bg-*/50` glow classes).
- **Remove** pill tag clouds (`rounded-full` status/category chips).
- **Remove** emoji icons (none present; enforce going forward).
- **Enforce:** `>= 44px` touch targets on mobile; `$0` Vercel Hobby compliance (no paid APIs, no external image services).

### 4.3 Course cover component (`<CourseMonographCover />`)
- **New file:** `client/src/components/course/CourseMonographCover.tsx`
- Deterministic SVG cover keyed by `slug` / `category` / catalog code (`ND-101`, `ND-102`, …). Assign catalog codes to the 18 seed courses in `coursesData.ts` (add `catalogCode: 'ND-101'` field).
- SVG: hairline border (`--hairline`), monospace catalog code at top-left (`JetBrains Mono`, `tabular-nums`), thin rule, course title set in `Newsreader` italic, category chip in `Plus Jakarta Sans`, subtle monogram pattern generated from slug hash (no external assets, no randomness — `hashCode(slug)` seeded geometry).
- Fallback chain: `course.coverSvg` (inline string) → `CourseMonographCover` deterministic SVG → `/images/courses/{category}.svg` existing static SVGs.
- No `next/image` external Unsplash URLs; remove `images.unsplash.com` from `next.config.mjs` `remotePatterns` (keep `localhost`/self only).

---

## 5. STRICT CONSTRAINTS

| Constraint | Rule |
|------------|------|
| Blur | No `backdrop-blur` anywhere |
| Radii | Max `8px` (`rounded-lg`); no `rounded-2xl`, no `rounded-full` on buttons/cards (pills banned) |
| Shadows | No `shadow-lg` / glow utilities; only 1px hairline borders |
| Neon | No `bg-emerald-50`, `border-emerald-200`, `text-amber-400` glow patterns |
| Pills | No `rounded-full` tags/chips/badges |
| Emoji | No emoji icons anywhere |
| Touch targets | Minimum 44×44px on mobile (wishlist heart, copy, clear, tab buttons) |
| Budget | `$0` Vercel Hobby — no external image APIs, no paid fonts, no third-party motion services |
| Fonts | Self-hosted via `next/font/google` (Newsreader, Plus Jakarta Sans, JetBrains Mono) |

---

## 6. FILE-BY-FILE REFACTORING MAP

| File | Action | Details |
|------|--------|---------|
| `client/src/app/globals.css` | Rewrite tokens | Replace `:root`/`.dark` blocks with Section 2.1 variables; add `[data-theme="dark"]`; keep `.dark` class for Tailwind compat |
| `client/src/app/layout.tsx` | Theme script + fonts | Add blocking inline theme script (Section 3.2); rename font vars to `--font-newsreader` / `--font-plus-jakarta` / `--font-jetbrains`; remove hardcoded body hex classes |
| `client/src/app/page.tsx` | Restructure homepage | Remove `<BackendStatusBanner />`; replace 18-card grid with Sections 4.1 stack; add `<CourseMonographCover />` |
| `client/src/app/courses/page.tsx` | Keep server side | Preserves `getCoursesWithStatusServerSide`; no change needed |
| `client/src/app/courses/CoursesPageClient.tsx` | Adapt catalog | Curated + full-list views; category filter; deterministic covers |
| `client/src/app/courses/[id]/page.tsx` + `CourseDetailsPageClient.tsx` | Detail page | Hairline layout; monograph cover; syllabus explorer |
| `client/src/components/Navbar.tsx` | Theme fix | `data-theme` + `ndemy_theme` localStorage key; remove client-side flash |
| `client/src/components/BackendStatusBanner.tsx` | Preserve logic | Keep file + health logic; remove from home page unless product requires |
| `client/src/components/CourseCard.tsx` | Replace | Replace with hairline course item + `<CourseMonographCover />`; 44px touch targets |
| `client/src/components/CourseMonographCover.tsx` | **Create** | Deterministic SVG cover keyed by slug/category/catalog code |
| `client/src/components/SyllabusAccordion.tsx` | Adapt | Curriculum explorer; asymmetric hairline ledger; remove pill badges |
| `client/src/components/PricingAndFAQ.tsx` | Adapt | Tuition ledger + hairline FAQ; remove `rounded-2xl` boxes and neon |
| `client/src/components/StickyEnrollmentBanner.tsx` | Remove backdrop-blur | Replace with hairline strip; 44px buttons |
| `client/src/components/ScrollReveal.tsx` | Replace | Per MOTION_SPEC `<Reveal>` wrapper (no `whileInView` opacity trap) |
| `client/src/components/MotionProvider.tsx` | Extend | Add Lenis integration + `prefers-reduced-motion` gate |
| `client/src/components/HeroPlayerMockup.tsx` | Replace | Hero editorial instrument + scroll-linked syllabus spine |
| `client/src/context/AuthContext.tsx` | No change | Keep health probing, statuses, localStorage session keys |
| `client/src/data/coursesData.ts` | Extend | Add `catalogCode` (`ND-101`…), remove `thumbnailUrl` Unsplash strings, keep all 18 courses + curriculum |
| `client/src/data/coursesService.ts` | Minor | `mapRemoteCourse` handle missing thumbnail → `CourseMonographCover` fallback |
| `client/src/lib/courseMedia.ts` | Minor | Keep SVG fallback map; add catalog-code → cover mapping |
| `client/src/lib/apiConfig.ts` | No change | Keep `normalizeRemoteApiBase`, `classifyApiError` |
| `client/next.config.mjs` | Tighten | Remove `images.unsplash.com`, `images.pexels.com`, `api.dicebear.com` remotePatterns |
| `client/tailwind.config.js` | Align tokens | Map Tailwind colors to CSS variables; remove glow/pill extensions |

---

## 7. QA CRITERIA (design)

- Build: `next build` passes with zero type errors (`tsc --noEmit`)
- Theme toggles with zero flash in Light → Dark → Light on full reload
- No element below 44×44px touch target at 390px width
- Zero horizontal overflow at 390×844 and 1440×900
- No Unsplash/pexels/dicebear URLs remain in source
- CLS == 0 on homepage (Playwright)
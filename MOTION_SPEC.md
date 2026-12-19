# MOTION_SPEC.md — Ndemy Frontend Motion Design

**Identity:** Editorial Atelier / Technical Monograph  
**Stack:** `motion/react` (framer-motion 11.11.17 already installed) + `lenis` (must be added — currently absent)  
**Status:** Authoritative specification — implementation-ready. Zero application source modified in this pass.

---

## 1. PRINCIPLES

1. **Motion is editorial, not decorative.** Every animation communicates structure, progress, or hierarchy — never pure eye candy.
2. **60fps mobile first.** All choreography specified at `390×844` (iPhone 12/13/14/15 class) AND validated at `1440×900` (desktop).
3. **Reduced motion is a first-class citizen.** `prefers-reduced-motion: reduce` → instant state changes, zero spatial travel, zero scroll-jacking.
4. **No invisible-content traps.** No element may start `opacity: 0` and rely solely on a scroll observer to become visible (see Anti-Trap Reveal Rule, Section 4).
5. **$0 Vercel Hobby.** Lenis (npm), framer-motion (already installed) — no paid motion services.

---

## 2. SMOOTH SCROLL (LENIS)

### 2.1 Integration file
**Create:** `client/src/components/motion/LenisProvider.tsx`  
**Wire into:** `client/src/app/layout.tsx` (wrap `{children}` inside `AuthProvider`, outside `MotionProvider` or alongside it — order: `MotionProvider` > `AuthProvider` > `LenisProvider` > children).

### 2.2 Implementation contract

```tsx
'use client';

import { useEffect, useRef } from 'react';
import Lenis from 'lenis';

export default function LenisProvider({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    // Reduced motion: disable Lenis entirely, use native scrolling
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // smooth expo-out
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,       // respect native touch momentum on mobile
      touchMultiplier: 2,
      infinite: false,
    });

    lenisRef.current = lenis;

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => {
      lenis.destroy();
    };
  }, []);

  return <div data-lenis-wrapper>{children}</div>;
}
```

### 2.3 Behavioral rules
| Condition | Behavior |
|-----------|----------|
| `prefers-reduced-motion: reduce` | Lenis **not instantiated**; native scroll, no smooth-scroll jacking, no scroll-linked transforms |
| Mobile (touch) | `smoothTouch: false` — native momentum scrolling preserved; Lenis only smoothes wheel/trackpad |
| Desktop wheel/trackpad | Lenis smooth scrolling, `duration: 1.2`, expo-out easing |
| `data-lenis-wrapper` | Required on the wrapping element so Lenis can sync scroll position |
| `lenis.scrollTo(target)` | Exposed via context for internal navigation (category tabs, curriculum anchors) |

---

## 3. MOBILE-FIRST 60FPS CHOREOGRAPHY

All variants use `ease: [0.23, 1, 0.32, 1]` (custom cubic-bezier, editorial feel) or springs `{ type: 'spring', stiffness: 420, damping: 34 }` for gliding indicators. Durations: `0.22s` standard, `0.38s` for section reveals, `0.12s` for tactile tap feedback.

### 3.1 Scroll-linked hero & section progress
- **Hero cover parallax:** the monograph cover / editorial instrument moves at `0.4×` scroll rate via `useScroll` + `useTransform` (y range `[-40, 0]` on mobile, `[-80, 0]` on desktop). `useSpring` with `stiffness: 300, damping: 30` to damp jitter.
- **Syllabus progress spine:** a vertical hairline in the hero / curriculum explorer fills proportionally to scroll progress within the curriculum section (`useTransform(scroll, [start, end], [0, 1])` mapped to a `height` or `scaleY` on a `div` with `--hairline` background). Updates on every frame via Lenis/Raf — must use `useMotionValue` + `useTransform` (framer-motion), not raw React state, to avoid re-renders.
- **Section progress:** each major section gets a top hairline progress indicator (0→1 as section crosses viewport). Implemented with `useScroll`/`useTransform` per section, read via `useMotionValue`.

### 3.2 `layoutId` gliding indicators
| Element | `layoutId` | Trigger | Spring |
|---------|-----------|---------|--------|
| Category filter active pill | `catalog-category-pill` | Category click | stiffness 420, damping 34 |
| Curriculum tab active state | `syllabus-tab-active` | Tab switch | stiffness 420, damping 34 |
| Pricing billing toggle (monthly/annual) | `pricing-billing-toggle` | Toggle click | stiffness 420, damping 34 |
| Navbar active pill (existing) | `navbar-active-pill` | Route change | stiffness 420, damping 34 |

All `layoutId` elements must share the same DOM node type and parent tree constraints required by framer-motion layout animations; where layout animations can't run (cross-section), fall back to opacity + scale cross-fade.

### 3.3 Mobile (< 640px) patterns

**A. Horizontal snap-physics course filmstrip**
- Container: `overflow-x-scroll snap-x snap-mandatory`, scroll-snap-align `start` on each course card.
- Motion: `motion.div` with `animate={{ scrollX: ... }}` driven by `useScroll` + `useTransform` when tapping category chips; or native CSS scroll-snap with `motion` for the active indicator (`layoutId` gliding pill above filmstrip).
- Cards: full-width minus 1rem gutters, `min-w-[312px]` (390 − 2×16 − 8 gap), `>= 44px` touch targets on all interactive areas.

**B. Full-height curtain mobile navigation drawer**
- Trigger: hamburger button (44×44px).
- Enter: `y: '100%'` → `y: 0`, `duration: 0.28`, ease `[0.23, 1, 0.32, 1]`; backdrop is a hairline border-top only (no blur).
- Exit: reverse. Trap focus inside drawer; `Escape` closes.

**C. Bottom-sheet drawers (course quick-preview / filters)**
- Enter from bottom: `y: '100%'` → `y: 0`, `duration: 0.3`, spring `{ damping: 28, stiffness: 320 }`.
- Backdrop: subtle opacity overlay (`#000/20` light, `#000/40` dark), tap-to-dismiss.
- `whileTap`: `scale: 0.97` on all sheet buttons (tactile feedback).

### 3.4 Desktop (1440×900) patterns
- Section reveals: vertical fade-up `y: 16 → 0`, `duration: 0.4`, `amount: 'some'`, `once: true`.
- Curriculum explorer: module toggle expands with `grid-template-rows` height animation (existing pattern in `SyllabusAccordion.tsx`, keep but route through `<Reveal>`).
- Pricing ledger: row highlight on hover via border-color only (no scale, no shadow).

---

## 4. ANTI-TRAP REVEAL RULE (MANDATORY)

**Forbidden:** `whileInView={{ opacity: 1, y: 0 }}` paired with `initial={{ opacity: 0, y: 20 }}` (the pattern currently in `ScrollReveal.tsx`). If the viewport is short or the user scrolls fast, the IntersectionObserver may never fire and the element stays `opacity: 0` forever — invisible content.

**Required replacement:** Create **`client/src/components/motion/Reveal.tsx`**:

```tsx
'use client';

import { useEffect, useRef } from 'react';
import { motion, useInView, useMotionValue, useTransform } from 'framer-motion';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  once?: boolean;
  amount?: 'some' | 'all' | number;
  y?: number; // default 16 mobile / 24 desktop
}

export function Reveal({ children, className = '', once = true, amount = 'some', y = 16 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once, amount, margin: '-10% 0px -10% 0px' });
  const progress = useMotionValue(isInView ? 1 : 0);

  // Viewport-top failsafe: elements already in view at mount render visible immediately
  useEffect(() => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom >= 0) {
      progress.set(1);
    }
  }, []);

  const style = {
    opacity: useTransform(progress, [0, 1], [0, 1]),
    translateY: useTransform(progress, [0, 1], [y, 0]),
  };

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      style={style}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
```

**Behavior under `prefers-reduced-motion: reduce`:** `Reveal` renders children immediately with `opacity: 1`, `translateY: 0` — no animation, no observer dependency.

**Migration:** Replace every `<ScrollReveal>` usage in `page.tsx` (SyllabusAccordion, ProjectShowcase, PricingAndFAQ) with `<Reveal>`. Delete or repurpose `ScrollReveal.tsx`.

---

## 5. `PREFERS-REDUCED-MOTION` FALLBACK

- Global CSS (in `globals.css`): all `animation` and `transition` durations forced to `0.01ms`, `scroll-behavior: auto` (already present; keep).
- Framer-motion: `MotionProvider` already sets `reducedMotion="user"`; keep and extend to disable Lenis (Section 2.2).
- Lenis: not instantiated (Section 2.2).
- All `whileTap`, `layoutId`, `useScroll`/`useTransform` effects: guard with `useReducedMotion()` hook — return instant values (`opacity: 1`, no spatial travel).
- Custom hook (create `client/src/lib/motion.ts`):

```ts
export function useReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
```

---

## 6. EXACT PLAYWRIGHT QA CHECKLIST

**Viewports:** `1440×900` (desktop) and `390×844` (mobile)  
**Themes:** Light (`data-theme="light"`) + Dark (`data-theme="dark"`)  
**Motion:** Default + `prefers-reduced-motion: reduce`

| # | Check | 1440×900 | 390×844 | Light | Dark | Reduced |
|---|-------|----------|---------|-------|------|---------|
| 1 | Homepage loads, CLS === 0 | ✓ | ✓ | ✓ | ✓ | ✓ |
| 2 | Theme toggle: no flash on reload | ✓ | ✓ | ✓ | ✓ | — |
| 3 | Lenis smooth scroll (wheel) | ✓ | — | ✓ | ✓ | — |
| 4 | Native momentum on mobile touch | — | ✓ | ✓ | ✓ | — |
| 5 | Lenis disabled under reduced motion | — | — | — | — | ✓ |
| 6 | Scroll-linked syllabus spine fills smoothly | ✓ | ✓ | ✓ | ✓ | instant |
| 7 | Cover parallax (0.4× rate) | ✓ | ✓ | ✓ | ✓ | none |
| 8 | Category pill `layoutId` glide | ✓ | ✓ | ✓ | ✓ | instant |
| 9 | Curriculum tab `layoutId` glide | ✓ | ✓ | ✓ | ✓ | instant |
| 10 | Pricing billing toggle `layoutId` | ✓ | ✓ | ✓ | ✓ | instant |
| 11 | Mobile filmstrip snap-physics | — | ✓ | ✓ | ✓ | snap only |
| 12 | Mobile curtain drawer open/close | — | ✓ | ✓ | ✓ | instant |
| 13 | Bottom-sheet drawer + `whileTap` tactile | — | ✓ | ✓ | ✓ | instant |
| 14 | `<Reveal>` failsafe: no `opacity: 0` stuck content after fast scroll | ✓ | ✓ | ✓ | ✓ | ✓ |
| 15 | No horizontal overflow (`overflow-x: clip`) | ✓ | ✓ | ✓ | ✓ | ✓ |
| 16 | Zero console errors (hydration, 404 images) | ✓ | ✓ | ✓ | ✓ | ✓ |
| 17 | All touch targets ≥ 44×44px | — | ✓ | ✓ | ✓ | ✓ |
| 18 | `next build` passes, zero type errors | ✓ | ✓ | ✓ | ✓ | ✓ |

**Test files to extend:** `client/tests/` — add `motion-spec.spec.ts` covering checklist items 1–18 with Playwright `expect(page).toHaveScreenshot()` for both viewports × both themes, and `page.evaluate(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)` toggling via `emulateMedia`.

---

## 7. FILE MAP (motion-related)

| File | Action |
|------|--------|
| `client/src/components/motion/LenisProvider.tsx` | **Create** — Lenis integration (Section 2) |
| `client/src/components/motion/Reveal.tsx` | **Create** — anti-trap reveal wrapper (Section 4) |
| `client/src/lib/motion.ts` | **Create** — `useReducedMotion` hook (Section 5) |
| `client/src/components/MotionProvider.tsx` | Extend — keep `reducedMotion="user"`, expose reduced-motion context |
| `client/src/app/layout.tsx` | Wire `LenisProvider` + `MotionProvider` + `AuthProvider` order |
| `client/src/components/ScrollReveal.tsx` | Replace usages with `<Reveal>`; deprecate file |
| `client/tests/motion-spec.spec.ts` | **Create** — Playwright QA checklist (Section 6) |
| `package.json` (client) | Add `lenis` dependency |

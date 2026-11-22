# NDEMY UI/UX DESIGN SYSTEM

## 1. Domain & Surface Hierarchy (60-30-10 Palette)
- **60% Dominant Surface**: Clean neutral off-white (`#fafafa`) in light mode and deep zinc (`#09090b`) in dark mode.
- **30% Structural Surfaces & Borders**: Crisp elevated surfaces (`#ffffff` / `#121215`) separated by hairline dividers (`#e4e4e7` / `#27272a`) and accessible secondary copy (`#52525b` / `#a1a1aa`).
- **10% Primary Accent & Semantic States**: High-contrast emerald (`#10b981` / `#059669`) for primary learning progress, pass states, and key highlights; amber (`#f59e0b`) for active track callouts; rose (`#ef4444`) for live/destructive states. Zero purple/indigo mesh gradients, neon glows, or floating blobs.
- **Contrast**: WCAG AA enforced (`>= 4.5:1` for body copy and controls, `>= 3:1` for headings and UI borders).

## 2. Typography & Spacing Discipline
- **Font Pairing**: `Inter` for crisp UI & editorial copy + `JetBrains Mono` for CLI terminal output, syllabus timestamps, lesson indices, and tabular metrics.
- **Tabular Numerals**: Strict `tabular-nums` applied to prices, ratings, course counts, lesson durations, timers, and pagination.
- **Spacing & Radius**: 4px/8px spatial scale with consistent border radii (`rounded-md` 6px controls, `rounded-lg` 8px cards, `rounded-xl` 12px studio containers).

## 3. Motion, Transitions & Accessibility
- **Global Reduced Motion**: Root wrapped in `<MotionConfig reducedMotion="user">` paired with `@media (prefers-reduced-motion: reduce)` CSS rules.
- **Route Transitions**: App Router `template.tsx` keyed by `usePathname()` using crisp deceleration `[0.22, 1, 0.36, 1]` (`300ms`).
- **Tabs, Accordions & Reveals**: Shared-element `layoutId` indicators + `<AnimatePresence mode="wait">` on tab/filter switches; smooth height + chevron transitions (`220ms–240ms`) on all accordions; subtle top scroll-progress bar (`useScroll` + `useSpring`) and safe `overflow-x: clip` scroll reveals.
- **Keyboard & Focus**: Global `focus-visible` emerald rings, full `Escape` + backdrop dismissal on all modals and drawers.

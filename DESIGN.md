# NDEMY UI/UX DESIGN SYSTEM

## 1. Domain & Surface Hierarchy (60-30-10 Calm Editorial Palette)
- **60% Dominant Canvas**: Warm alabaster (`#FAF9F6`) in light mode and calm charcoal-slate (`#0D0F12`) in dark mode.
- **30% Elevated Sheets & Hairlines**: Crisp `#FFFFFF` / `#14171D` sheets separated by `1px` warm borders (`#E7E5E0` / `#242933`), subtle secondary surface (`#F3F1EC` / `#1D212B`), primary ink (`#111318` / `#F4F5F7`), and secondary ink (`#4B5563` / `#9CA3AF`).
- **10% Disciplined Accent & Semantic States**: Deep editorial indigo (`#1D4ED8` light / `#3B82F6` dark) for primary actions and active states; forest emerald (`#059669` / `#10B981`) for course progress and completion; warm amber (`#B45309` / `#F59E0B`) for backend-paused notices. Zero purple neon glows or radial blobs.
- **Contrast**: WCAG AA enforced (`>= 4.5:1` for body copy and controls, `>= 3:1` for headings and UI borders).

## 2. Typography & Generous Rhythm
- **Font Pairing**: `Plus Jakarta Sans` (`--font-display`) for display headings with tight `-0.025em` tracking, `Inter` (`--font-sans`) for crisp editorial body copy (`1.6–1.7` line-height, `62–68ch` measure), and `JetBrains Mono` (`--font-mono`) strictly for durations, module counts, codes, and tabular metrics.
- **Tabular Numerals**: Strict `tabular-nums` applied to prices, ratings, course counts, lesson durations, timers, and pagination.
- **Progressive Disclosure**: Course cards show only essential at-a-glance metadata (Category · Level, Title, 1-line summary, Modules · Duration, Rating, Price + CTA), moving deep syllabi and instructor bios into slide-over drawers, accordions, and the Course Studio.

## 3. Motion, Transitions & Accessibility
- **Global Reduced Motion**: Root wrapped in `<MotionConfig reducedMotion="user">` paired with `@media (prefers-reduced-motion: reduce)` CSS rules.
- **GPU-First Choreography**: Animate only `transform` and `opacity` (plus CSS Grid `grid-template-rows` for accordions) using `[0.23, 1, 0.32, 1]` deceleration (`180ms–280ms`).
- **Keyboard & Focus**: Global `focus-visible` indigo rings (`#1D4ED8`), full `Escape` + backdrop dismissal on all modals and drawers.

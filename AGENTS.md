# AGENTS.md

## Ndemy Platform Architecture & Operating Guidelines

### System Identity
Ndemy is a high-density, general-purpose online learning platform and LMS competing with Udemy, Coursera, and Khan Academy. It supports self-paced video courses, audio deep-dives, downloadable PDFs and study guides, interactive knowledge checks, live online classes, and in-person workshops across all disciplines (business, technology, design, science, languages, and personal growth).

### Tech Stack
- **Client**: Next.js 14 App Router, TypeScript 5, Tailwind CSS 3.4, Framer Motion, Lucide Icons.
- **Design System**: Clean high-contrast zinc palette (`#09090b` / `#18181b`), crisp metadata (`tabular-nums`), emerald/amber status accents.
- **Backend Services**: Express / NestJS API backend (`server/`), Supabase / MongoDB data layers.

### UI Principles & Component Guidelines
1. **High Information Density**: Present meaningful course telemetry (hours, modules, projects, ratings, instructor credentials) instead of sparse cards.
2. **Zero Dead Voids**: Every section has concrete educational content (interactive lesson studio, syllabus previews, structured learning methods, learner outcomes).
3. **Responsive Reliability**: Flawless visual hierarchy across 390px mobile, 768px tablet, and 1440px desktop viewports.
4. **Performance & Stability**: Client components are isolated, builds pass with zero type errors, and interactive accordions run with high frame rates.

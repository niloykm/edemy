# AGENTS.md

## Ndemy Platform Architecture & Operating Guidelines

### System Identity
Ndemy is a high-density, production-grade e-learning workstation and LMS tailored for software engineers, systems practitioners, and tech leaders. It combines structured self-pacing with live cohort mentorship, downloadable architecture blueprints, and hands-on coding labs.

### Tech Stack
- **Client**: Next.js 14 App Router, TypeScript 5, Tailwind CSS 3.4, Framer Motion, Lucide Icons.
- **Design System**: Developer-first zinc palette (`#09090b` / `#18181b`), monospace metadata (`tabular-nums`), emerald/amber status accents.
- **Backend Services**: Express / NestJS API backend (`server/`), Supabase / MongoDB data layers.

### UI Principles & Component Guidelines
1. **High Information Density**: Present meaningful course telemetry (hours, modules, capstone deliverables, tech stack icons) instead of sparse cards.
2. **Zero Dead Voids**: Every section has concrete educational content (interactive mockups, code sandboxes, syllabus previews, outcomes).
3. **Responsive Reliability**: Flawless visual hierarchy across 390px mobile, 768px tablet, and 1440px desktop viewports.
4. **Performance & Stability**: Client components are isolated, builds pass with zero type errors, and interactive accordions run with high frame rates.

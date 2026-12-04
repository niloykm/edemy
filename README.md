# Ndemy — Full-Stack Learning Management System

Ndemy is a full-stack Learning Management System (LMS) supporting self-paced video courses, audio deep-dives, downloadable study guides, interactive knowledge checks, live online sessions, and in-person workshops across multiple disciplines.

- **Live Frontend:** [https://ndemy-frontend.vercel.app/](https://ndemy-frontend.vercel.app/)
- **Live Backend API:** [https://lms-backend-chi-orcin.vercel.app/](https://lms-backend-chi-orcin.vercel.app/)
- **Repository:** [https://github.com/niloykm/edemy](https://github.com/niloykm/edemy)

## Architecture

This monorepo is organized into three applications:

- **`client/`** — Learner, Instructor, and Parent web app built with **Next.js 14 (App Router)**, **React 18**, **TypeScript 5**, **Tailwind CSS 3.4**, **Framer Motion**, and **Lucide Icons**.
- **`admin/`** — Dedicated Administration portal built with **Next.js 14 (App Router)**, **TypeScript 5**, **Tailwind CSS 3.4**, and **Axios** for managing users, course blueprints, lessons, and purchases.
- **`server/`** — Modular REST API built with **NestJS 10**, **TypeORM**, and **PostgreSQL** (`@vercel/node` serverless entrypoint at `server/api/index.js`).

## Key Features

- **Authentication & RBAC:**
  - Email/password registration and login with `bcryptjs` password hashing and JWT bearer authentication.
  - Server-side Google ID token verification via `google-auth-library` (`GOOGLE_CLIENT_ID`).
  - Role-based access control (`student`, `teacher`, `parent`, `admin`) enforced across controllers via `JwtAuthGuard` and `RolesGuard`.
- **Multi-Format Course Catalog & Lesson Studio:**
  - Courses support video classes, audio deep-dives, PDFs, engineering docs, external web links, live Google Meet sessions, and in-person workshop schedules.
  - Batch-loaded TypeORM queries for courses, lessons, and ratings.
- **Lesson-Completion Tracking & Portals:**
  - Per-lesson progress persisted in PostgreSQL (`progress` table) with automatic course completion calculation.
  - Dedicated dashboards for students, tutors/instructors, parents (linked student progress & purchases), and admins.
- **Payments & Media:**
  - Server-derived Stripe Checkout pricing from PostgreSQL course prices and discounts, with raw-body webhook signature verification (`POST /api/purchases/webhook`).
  - Cloudinary media upload integration for course images and lesson videos.

## Installation and Local Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/niloykm/edemy.git
   cd edemy
   ```

2. **Install dependencies:**

   ```bash
   cd server && npm install
   cd ../client && npm install
   cd ../admin && npm install
   ```

3. **Configure environment variables:**

   Create `.env` in `server/` (see `server/.env.example`) and `.env.local` in `client/` and `admin/` as needed.

4. **Start the development servers:**

   ```bash
   # Terminal 1 — NestJS API (default port 5000)
   cd server && npm run dev

   # Terminal 2 — Student/Instructor/Parent Next.js Client (port 3000)
   cd client && npm run dev

   # Terminal 3 — Admin Next.js Portal (port 3001)
   cd admin && npm run dev
   ```

## Environment Variables

### Server (`server/.env`)

```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/edemy
JWT_SECRET=replace_with_a_long_random_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id.apps.googleusercontent.com
CORS_ORIGINS=https://ndemy-frontend.vercel.app,http://localhost:3000,http://localhost:3001
FRONTEND_URL=http://localhost:3000
ADMIN_URL=http://localhost:3001
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
PORT=5000
NODE_ENV=development
```

### Client (`client/.env.local`) & Admin (`admin/.env.local`)

```env
# Client
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_ADMIN_URL=http://localhost:3001

# Admin
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## Core API Endpoints

- **Auth (`/api/auth`):**
  - `POST /api/auth/register` — Register a student account (`bcrypt` hashed password)
  - `POST /api/auth/login` — Authenticate with email & password
  - `POST /api/auth/google` — Verify Google ID token server-side and issue JWT
- **Users (`/api/users`):**
  - `GET /api/users/profile` / `PUT /api/users/profile` — Read or update authenticated user profile
  - `GET /api/users` / `PUT /api/users/:id` / `DELETE /api/users/:id` — Owner/Admin-guarded user operations
  - `POST /api/users/wishlist` — Toggle course wishlist
  - `GET /api/users/parent/students` / `POST /api/users/link-student` — Parent-student linking
- **Courses (`/api/courses`):**
  - `GET /api/courses` / `GET /api/courses/:id` — List and inspect published courses, lessons, and ratings
  - `POST /api/courses` / `PUT /api/courses/:id` / `DELETE /api/courses/:id` — Tutor/Admin course management
  - `POST /api/courses/:id/enroll` / `POST /api/courses/:id/rate` — Enrollment & ratings
  - `GET /api/courses/:id/progress` / `POST /api/courses/:id/progress` — Lesson-completion tracking
  - `GET /api/courses/tutor/schedule` / `GET /api/courses/tutor/analytics` — Instructor schedule & analytics
- **Purchases (`/api/purchases`):**
  - `POST /api/purchases` — Create Stripe Checkout session using server-derived DB pricing (or enroll directly for free courses)
  - `POST /api/purchases/webhook` — Stripe webhook handler (raw body verified)
  - `GET /api/purchases` / `GET /api/purchases/all` — User, parent, and admin purchase records
- **Chat & Uploads:**
  - `POST /api/chat` / `GET /api/chat/history` / `GET /api/chat/contacts`
  - `POST /api/upload/image` / `POST /api/upload/video`

## Deployment

- **`client/` & `admin/`:** Deployed to Vercel as Next.js 14 projects (`vercel.json`).
- **`server/`:** Compiled with `npm run build` (`nest build`) and served via `server/api/index.js` on Vercel (`@vercel/node`). Set `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS`, `FRONTEND_URL`, `GOOGLE_CLIENT_ID`, and `STRIPE_*` in the Vercel project environment variables.

## License

This project is licensed under the MIT License — see [LICENSE](LICENSE) for details.

# Memory Capsule

**Memory Capsule** is a full-stack digital time capsule web application built with **Next.js (App Router)**, **Cloudflare Workers**, **Cloudflare D1 (SQLite Edge Database)**, and **Google OAuth 2.0**.

Write messages to your future self, tag your mood, attach photos, and lock them until a scheduled date. Keep capsules private in your personal **Time-Warp Timeline** or publish them to the **Community Feed** so others can watch the countdown with you.

---

## What This Web App Can Do

- **Product Showcase Homepage (`/`)** — Full-featured landing page introducing Memory Capsule, live interactive countdown preview, locked vs. unlocked comparison, feature highlights, how-it-works guide, and FAQ.
- **Google-Only Authentication (`/login`)** — Passwordless sign-in via Google OAuth 2.0 with HTTP-only session cookies persisted in Cloudflare D1.
- **Create Time-Locked Capsules** — Set a title, message, mood (`Happy`, `Sad`, `Excited`, `Calm`, `Angry`, `Tired`), optional cover image, visibility (`Private` or `Public`), and future unlock date/time.
- **True Server-Side Time-Locking** — Capsule message content is redacted on the server (`content: null`) until `unlock_at <= now`.
- **Community Feed & Popular Memories (`/home`)** — Browse public capsules with infinite scroll, view counts, live countdowns, comments, and a top Popular Memories carousel.
- **Real-Time Search (`/search`)** — Search public capsules stored in Cloudflare D1 by title, creator name, or mood.
- **Saved Bookmarks (`/saved`)** — Bookmark any capsule to revisit when it unlocks, persisted per user in D1.
- **Profile & Time-Warp Timeline (`/profile`, `/profile/edit`)** — View your personal capsules plotted chronologically across years on an interactive timeline, delete capsules, and edit your username, bio/tagline, and avatar.
- **Notifications** — Receive database-backed notifications (e.g., welcome alert, new comments on your capsules) with unread badge count.

---

## Project Structure

```text
time-capsule-app-v1/
├── migrations/
│   └── 0001_init.sql                # Cloudflare D1 schema (users, sessions, capsules, bookmarks, comments, notifications)
├── public/                          # Static assets & app logo
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/                # Google OAuth (/google, /google/callback, /me, /logout)
│   │   │   ├── bookmarks/           # GET saved capsules, POST toggle bookmark
│   │   │   ├── capsules/            # GET feed/search, POST create, /mine, /[id], /[id]/comments
│   │   │   ├── notifications/       # GET notifications, PATCH mark as read
│   │   │   └── profile/             # GET & PATCH user profile
│   │   ├── home/page.tsx            # Community Feed & Popular Memories
│   │   ├── login/page.tsx           # Google-only Sign-In page
│   │   ├── profile/
│   │   │   ├── page.tsx             # User Profile & Time-Warp Timeline
│   │   │   └── edit/page.tsx        # Edit Profile page
│   │   ├── saved/page.tsx           # Saved Bookmarks page
│   │   ├── search/page.tsx          # Search Capsules page
│   │   ├── layout.tsx               # Root layout with AuthProvider & CapsuleProvider
│   │   └── page.tsx                 # Full Product Showcase Homepage
│   ├── components/                  # Reusable UI components (Navbar, CreateCapsuleForm, Cards, Avatars)
│   ├── context/                     # AuthContext & CapsuleContext
│   ├── lib/                         # Cloudflare D1 helper (db.ts), OAuth/Session (auth.ts), Mapper
│   ├── types/                       # Shared TypeScript interfaces & mood options
│   └── utils/                       # Formatting utilities (countdown, views)
├── .env.example                     # Environment variable template
├── next.config.ts                   # Next.js + OpenNext Cloudflare dev bridge
├── open-next.config.ts              # OpenNext Cloudflare adapter config
└── wrangler.jsonc                   # Cloudflare Workers & D1 database binding
```

---

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Google OAuth

1. Go to [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials).
2. Create an **OAuth 2.0 Client ID** (Web application).
3. Add authorized redirect URI:
   - Local: `http://localhost:3000/api/auth/google/callback`
   - Production: `https://<your-domain>/api/auth/google/callback`
4. Copy `.env.example` to `.env.local` and fill in your credentials:

```env
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Initialize Cloudflare D1 Database

**Local development:**

```bash
npm run db:migrate:local
npm run dev
```

**Production (Cloudflare Workers + D1):**

1. Log in to Cloudflare:
   ```bash
   npx wrangler login
   ```
2. Create the D1 database and paste the returned `database_id` into `wrangler.jsonc`:
   ```bash
   npx wrangler d1 create memory-capsule-db
   ```
3. Apply migrations to remote D1:
   ```bash
   npm run db:migrate:remote
   ```
4. Set production secrets in Cloudflare:
   ```bash
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put GOOGLE_CLIENT_SECRET
   ```
5. Build and deploy:
   ```bash
   npm run cf:deploy
   ```

---

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Database:** Cloudflare D1 (Serverless SQLite at the Edge)
- **Authentication:** Google OAuth 2.0 + HTTP-only Session Cookies
- **Deployment:** Cloudflare Workers via `@opennextjs/cloudflare`

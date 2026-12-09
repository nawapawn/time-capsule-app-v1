<div align="center">
  <img src="./public/export-removebg-preview.png" alt="Memory Capsule Logo" width="110" />
  <h1>Memory Capsule</h1>
  <p><strong>Seal today's memories for your future self.</strong></p>
  <p>
    A full-stack digital time capsule web application powered by <strong>Next.js 15 (App Router)</strong>,
    <strong>Cloudflare D1</strong>, and <strong>Google OAuth 2.0</strong>.
  </p>

  <p>
    <a href="https://memorycapsule.vercel.app"><strong>🌐 Live Demo: memorycapsule.vercel.app</strong></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/Cloudflare-D1%20SQLite-F38020?style=flat-square&logo=cloudflare&logoColor=white" alt="Cloudflare D1" />
    <img src="https://img.shields.io/badge/Auth-Google%20OAuth%202.0-4285F4?style=flat-square&logo=google&logoColor=white" alt="Google OAuth" />
    <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  </p>
</div>

---

## 📸 Product Showcase

### 1. Product Landing Page & Interactive User Guide (`/`)
<p align="center">
  <img src="./public/screenshots/landing.png" alt="Memory Capsule Landing Page" width="100%" />
</p>

### 2. Community Feed (`/feed`) & Real-Time Search (`/search`)
| Community Feed & Mood Filters | Search & Discovery |
| :---: | :---: |
| <img src="./public/screenshots/feed.png" alt="Community Feed" width="100%" /> | <img src="./public/screenshots/search.png" alt="Search Capsules" width="100%" /> |

### 3. Google-Only Sign In (`/login`) & Saved Bookmarks (`/saved`)
| Google OAuth 2.0 Sign In | Saved Bookmarks |
| :---: | :---: |
| <img src="./public/screenshots/login.png" alt="Google Sign In" width="100%" /> | <img src="./public/screenshots/saved.png" alt="Saved Capsules" width="100%" /> |

### 4. Personal Profile, Dashboard & Time-Warp Timeline (`/profile`)
<p align="center">
  <img src="./public/screenshots/profile.png" alt="Profile & Time-Warp Timeline" width="100%" />
</p>

---

## ✨ What Memory Capsule Can Do

- **🔒 True Server-Side Time-Locking** — Capsule messages are redacted on the server (`content: null`) until the exact `unlock_at` timestamp arrives.
- **🎉 Confetti Reveal Animation (`/capsule/[id]`)** — Opening an unlocked capsule for the first time triggers an interactive reveal + Canvas confetti burst.
- **🗓️ Custom Clean Light Calendar & Time Picker** — Hand-crafted calendar, hour/minute/AM-PM selector, and live unlock summary with `#7657E8` lavender accents.
- **🖼️ Multi-Image & Instagram Aspect Ratios + Interactive Cropper** — Attach up to 4 auto-compressed photos, choose `1:1`, `4:5`, `3:4`, `1.91:1`, or `9:16`, and drag/zoom to crop both post photos and your circular profile avatar.
- **😄 Preset & Custom Moods** — Pick from 6 preset moods or create your own custom emoji + mood label.
- **✏️ Edit Locked Capsules / Archive Opened Capsules** — Edit locked capsules before they open, toggle opened capsules between Public and Private, or delete capsules with confirmation.
- **❤️ Social Feed, Likes, Comments & Bookmarks** — Filter by Mood, Locked/Unlocked status, and Latest/Popular; like, comment, bookmark, and share direct `/capsule/[id]` links.
- **📊 Personal Dashboard & Time-Warp Timeline** — Track Total, Locked, Unlocked capsules, Total Views, Next Capsule Opening countdown, and your chronological timeline.
- **📱 Full Mobile Responsive + Light/Dark Mode + Local Persistence** — Mobile bottom navigation, slide-in drawer, Light/Dark mode toggle, and `localStorage` caching + auto-saved drafts so refreshing never loses your work.

---

## 🗺️ Route Map

| Route | Description |
| :--- | :--- |
| `/` | Product Showcase Homepage & Interactive 5-Step User Guide |
| `/login` | Passwordless Google OAuth 2.0 Sign-In |
| `/feed` | Community Feed, Popular Memories & Mood/Status Filters (`/home` redirects here) |
| `/search` | Real-time Cloudflare D1 Search with Filters |
| `/saved` | Saved Bookmarks |
| `/profile` | Personal Dashboard, Stats & Time-Warp Timeline |
| `/profile/edit` | Edit Profile with Interactive Circular Avatar Cropper |
| `/capsule/[id]` | Full Capsule Detail Page with Confetti Reveal, Likes & Comments |

---

## 🧠 Tech Stack, Tools & AI Workflow (What We Used & Why)

### 1. Frontend & UI Engineering
| Technology | Why We Chose It |
| :--- | :--- |
| **Next.js 15 (App Router)** | Combines React frontend and serverless API Routes (`/api/*`) in one unified project with fast routing and automatic code splitting. |
| **React 19 + TypeScript** | Strict type safety across API responses, database mappers, and UI components to prevent runtime bugs. |
| **Tailwind CSS v4** | Rapid, consistent Clean Light & Dark UI styling with responsive breakpoints (`360px`–`1280px+`) and zero unused CSS bloat. |
| **Framer Motion** | Smooth, lightweight micro-interactions (modal transitions, capsule reveal animations, mobile menu drawer). |
| **Lucide React** | Crisp, tree-shakeable vector icons that stay consistent across Desktop and Mobile. |
| **React Hook Form + Zod** | Fast, zero-re-render form handling with strict schema validation shared between client forms and server APIs. |
| **React Dropzone + HTML5 Canvas** | Drag-and-drop multi-image uploads with automatic client-side compression & interactive drag/zoom cropping (Instagram ratios + circular avatar) so images stay sharp yet lightweight for D1. |

### 2. Backend, Database, Auth & Performance
| Technology | Why We Chose It |
| :--- | :--- |
| **Cloudflare D1 (SQLite Edge DB)** | Serverless relational SQL database with zero cold-start server management, ideal for structured tables (`users`, `sessions`, `capsules`, `likes`, `bookmarks`, `comments`, `notifications`). |
| **Google OAuth 2.0 (Google-Only)** | Passwordless, industry-standard authentication—no password storage risks and one-click onboarding for users. |
| **Vercel Hosting & Edge CDN** | Automatic CI/CD deployments from GitHub with `Cache-Control` (`s-maxage` + `stale-while-revalidate`) for fast feed loading. |
| **LocalStorage Stale-While-Revalidate Cache** | Caches user session, feed, saved capsules, profile capsules, and form drafts locally so page refreshes feel instant and never lose work. |

### 3. AI-Assisted Design & Development Workflow
| Tool / Model | Role in This Project | Why We Used It |
| :--- | :--- | :--- |
| **ChatGPT (GPT)** | UI/UX critique & visual mockup generation (Clean Light Calendar, Create Capsule modal, Privacy Dropdown, Mobile Login, 8-screen Mobile Design Board) | Enables rapid visual exploration and UX auditing through reference images before writing production code. |
| **Google Antigravity (AGY)** + **Gemini 4 Neon** | Agentic software engineering — converting visual mockups into React/TypeScript code, building Cloudflare D1 APIs, running remote SQL migrations, capturing live screenshots via headless Chrome, typechecking (`tsc`), and automating Git commits/pushes | Bridges design-to-code end-to-end inside the real workspace with direct terminal, database, and repository control. |

---

## 🛠️ Project Structure

```text
time-capsule-app-v1/
├── migrations/
│   ├── 0001_init.sql                # users, sessions, capsules, bookmarks, comments, notifications
│   ├── 0002_likes.sql               # likes table & index
│   └── 0003_capsule_media.sql       # multi-image JSON & Instagram aspect ratio columns
├── public/
│   ├── export-removebg-preview.png  # Memory Capsule rocket logo
│   └── screenshots/                 # Live app screenshots for Homepage Guide & README
├── src/
│   ├── app/
│   │   ├── api/                     # Auth (Google OAuth), Capsules, Likes, Comments, Bookmarks, Profile, Notifications
│   │   ├── capsule/[id]/page.tsx    # Capsule Detail & Confetti Reveal
│   │   ├── feed/page.tsx            # Community Feed
│   │   ├── login/page.tsx           # Google-only Sign In
│   │   ├── profile/                 # Profile Dashboard, Timeline & Edit Profile
│   │   ├── saved/page.tsx           # Saved Bookmarks
│   │   ├── search/page.tsx          # Real-Time Search
│   │   └── page.tsx                 # Product Landing Page & User Guide
│   ├── components/                  # Navbar, CreateCapsuleForm, DateTimePicker, PrivacyDropdown, Croppers, Cards
│   ├── context/                     # AuthContext, CapsuleContext, ThemeContext
│   ├── lib/                         # Cloudflare D1 HTTP client (db.ts), Auth helpers, Capsule mapper
│   └── types/                       # Shared TypeScript types & mood helpers
├── .env.example                     # Environment variables template
└── wrangler.jsonc                   # Cloudflare D1 configuration
```

---

## 🚀 Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Google OAuth & Cloudflare D1 credentials:

```env
GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your-google-client-secret
NEXT_PUBLIC_APP_URL=http://localhost:3000

CLOUDFLARE_ACCOUNT_ID=your-cloudflare-account-id
CLOUDFLARE_D1_DATABASE_ID=your-d1-database-id
CLOUDFLARE_API_TOKEN=your-cloudflare-api-token-with-d1-edit
```

### 3. Run Locally
```bash
npm run dev
```

---

<div align="center">
  <p>Built with 💜 using Next.js, Tailwind CSS, Google OAuth & Cloudflare D1.</p>
</div>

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

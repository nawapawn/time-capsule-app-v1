<div align="center">
  <img src="public/export-removebg-preview.png" alt="Memory Capsule Logo" width="96" />
  <h1>Memory Capsule</h1>
  <p><strong>Seal today's memories for your future self.</strong></p>
  <p>
    A full-stack digital time capsule web application powered by
    <strong>Next.js 15</strong>, <strong>Cloudflare D1</strong>, and <strong>Google OAuth 2.0</strong>.
  </p>
  <p>
    <a href="https://memorycapsule.vercel.app/"><strong>🌐 Live Demo: memorycapsule.vercel.app</strong></a>
  </p>
</div>

---

## 📸 Screenshots & Visual Tour

### 🏠 Product Showcase Homepage (`/`)
<p align="center">
  <img src="public/screenshots/landing.png" alt="Memory Capsule Landing Page" width="100%" />
</p>

### 🔐 Google-Only Sign In (`/login`) & 🌍 Community Feed (`/feed`)
<table>
  <tr>
    <td align="center" width="50%">
      <img src="public/screenshots/login.png" alt="Google OAuth Login" width="100%" /><br/>
      <sub><strong>Sign In with Google OAuth 2.0</strong></sub>
    </td>
    <td align="center" width="50%">
      <img src="public/screenshots/home.png" alt="Community Feed & Popular Memories" width="100%" /><br/>
      <sub><strong>Community Feed, Popular Memories & Smart Filters</strong></sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="50%">
      <img src="public/screenshots/search.png" alt="Search Capsules" width="100%" /><br/>
      <sub><strong>Real-Time Search + Mood & Status Filters</strong></sub>
    </td>
    <td align="center" width="50%">
      <img src="public/screenshots/saved.png" alt="Saved Capsules" width="100%" /><br/>
      <sub><strong>Saved Bookmarks</strong></sub>
    </td>
  </tr>
</table>

### 👤 Personal Dashboard & Time-Warp Timeline (`/profile`)
<p align="center">
  <img src="public/screenshots/profile.png" alt="Profile & Time-Warp Timeline" width="100%" />
</p>

---

## ✨ What This Web App Can Do

- **Product Showcase & Interactive Guide (`/`)** — Full-featured landing page with live countdown preview, step-by-step visual walkthrough, locked vs. unlocked preview, and FAQ.
- **Google-Only Authentication (`/login`)** — Passwordless sign-in via Google OAuth 2.0 with HTTP-only session cookies persisted in Cloudflare D1.
- **Create & Edit Time-Locked Capsules**
  - Custom **Clean Light UI Date & Time Picker** (calendar + hour/minute + AM/PM + live unlock summary).
  - **Custom Moods** — Choose from 6 presets or create your own custom emoji + mood label.
  - **Multi-Image Upload (up to 4 photos)** with **Instagram Aspect Ratios** (`1:1`, `4:5`, `3:4`, `1.91:1`, `9:16`) and an **Interactive Drag & Zoom Image Cropper**.
  - **Edit / Archive / Delete** — Edit locked capsules before they open, archive opened capsules as Private/Public, or permanently delete your own capsules.
- **True Server-Side Time-Locking & Confetti Reveal (`/capsule/[id]`)** — Capsule content is redacted on the server until `unlock_at <= now`. Opening an unlocked capsule triggers a celebratory **Confetti Burst + Reveal Animation**.
- **Community Feed, Search & Bookmarks (`/feed`, `/search`, `/saved`)** — Filter by Mood, Locked/Unlocked status, and sort by Latest/Popular; like, comment, bookmark, and share direct `/capsule/[id]` links.
- **Profile Dashboard, Avatar Cropper & Time-Warp Timeline (`/profile`, `/profile/edit`)** — Track Total/Locked/Unlocked/Views stats, Next Capsule Opening countdown, chronological timeline, and interactive circular avatar cropping.
- **Mobile-First Experience & Local Persistence** — Fixed 5-item Mobile Bottom Navigation, Slide-in Drawer, Light/Dark Mode, 4px minimal lavender scrollbars, and `localStorage` caching + auto-saved capsule drafts.

---

## 🗺️ Route Map

| Route | Purpose |
| :--- | :--- |
| `/` | Product Showcase Homepage & Interactive User Guide |
| `/login` | Google-Only OAuth Sign-In |
| `/feed` | Community Feed, Popular Memories & Filters (`/home` redirects here) |
| `/search` | Real-Time Search with Mood & Locked/Unlocked Filters |
| `/saved` | Saved Bookmarks |
| `/profile` | Personal Stats Dashboard, Time-Warp Timeline & My Capsules |
| `/profile/edit` | Edit Profile with Interactive Circular Avatar Cropper |
| `/capsule/[id]` | Full Capsule Detail Page with Confetti Reveal, Likes & Comments |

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

### 3. Apply Cloudflare D1 Migrations
Run the SQL files in `migrations/` (`0001_init.sql`, `0002_likes.sql`, `0003_capsule_media.sql`) in your Cloudflare D1 Console.

### 4. Run Locally
```bash
npm run dev
```

---

## 🛠️ Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, Lucide Icons
- **Database:** Cloudflare D1 (Serverless SQLite at the Edge via HTTP API)
- **Authentication:** Google OAuth 2.0 + HTTP-only Session Cookies
- **Hosting:** Vercel

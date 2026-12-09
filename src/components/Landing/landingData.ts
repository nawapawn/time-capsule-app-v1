// src/components/Landing/landingData.ts
// ข้อมูลคงที่สำหรับหน้า Landing Page (ฟีเจอร์หลัก, คู่มือการใช้งาน 6 ขั้นตอน และคำถามที่พบบ่อย)
import {
  Lock,
  CalendarDays,
  Sparkles,
  Globe,
  ShieldCheck,
  Bookmark,
  Heart,
  Search,
  User,
  LogIn,
} from "lucide-react";

/** รายการฟีเจอร์เด่นของ Memory Capsule */
export const FEATURES = [
  {
    icon: Lock,
    title: "True Server-Side Time-Lock",
    description:
      "Capsule contents stay sealed on Cloudflare D1 until the exact unlock timestamp arrives—no peeking early.",
    accent: "bg-violet-100 text-violet-700 dark:bg-violet-950/70 dark:text-violet-300",
  },
  {
    icon: Sparkles,
    title: "Cinematic SVG Unlock & Sound",
    description:
      "Tap your unlocked Glowing Purple Lock Badge for a pure-SVG unlock dissolve, confetti burst, and Web Audio crystalline chime.",
    accent: "bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300",
  },
  {
    icon: CalendarDays,
    title: "Mood Insights & Time-Warp Timeline",
    description:
      "Track Total, Locked, Unlocked capsules, Memory Wrapped Mood Insights, Public Profiles, and your Time-Warp Timeline.",
    accent: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300",
  },
  {
    icon: Globe,
    title: "Instagram Feed & Dark Starfield",
    description:
      "Browse public capsules with mouse-wheel Popular Memories carousel, Mood filters, and a twinkling starfield in Dark Mode.",
    accent: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
  },
  {
    icon: Heart,
    title: "Nested Replies, Likes & Translation",
    description:
      "Instagram-style threaded comments with Swipe-to-Reply, one-tap translation, delete confirmation, bookmarks, and Public Profiles.",
    accent: "bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300",
  },
  {
    icon: ShieldCheck,
    title: "Google OAuth & Auto Image Compression",
    description:
      "Passwordless Google Sign-In only, Light/Dark Mode support, and automatic photo compression before saving to D1.",
    accent: "bg-sky-100 text-sky-700 dark:bg-sky-950/70 dark:text-sky-300",
  },
];

/** ขั้นตอนคู่มือการใช้งานแบบ Interactive (6 ขั้นตอนพร้อมภาพหน้าจอจริง) */
export const GUIDE_STEPS = [
  {
    id: "login",
    step: "Step 1",
    title: "Sign In with Google",
    subtitle: "เข้าสู่ระบบอย่างปลอดภัยด้วยบัญชี Google",
    image: "/screenshots/login.png",
    href: "/login",
    icon: LogIn,
    points: [
      "กดปุ่ม 'Continue with Google' เพื่อเข้าสู่ระบบแบบไม่ต้องจำรหัสผ่าน",
      "ระบบสร้างบัญชีและ Session อัตโนมัติบนฐานข้อมูล Cloudflare D1",
      "รองรับเฉพาะ Google OAuth 2.0 เพื่อความปลอดภัยสูงสุด",
    ],
  },
  {
    id: "home",
    step: "Step 2",
    title: "Explore Feed & Create Capsules",
    subtitle: "สำรวจฟีดแบบ Instagram กรองอารมณ์ และสร้างแคปซูลใหม่",
    image: "/screenshots/feed.png",
    href: "/feed",
    icon: Globe,
    points: [
      "กดปุ่ม '+' เพื่อสร้างแคปซูล พร้อมปฏิทิน Clean Light, เลือกหรือคัสตอมอารมณ์เอง และแนบรูปได้สูงสุด 4 ใบ (เลือกสัดส่วนแบบ IG 1:1, 4:5, 3:4, 1.91:1, 9:16 + ลากครอปรูปได้)",
      "ใช้แถบ Filter กรองตาม Mood, สถานะ All / Locked / Unlocked และเรียงตาม Latest หรือ Popular",
      "กดหัวใจ (Like), คอมเมนต์, บันทึก (Bookmark) หรือกดเมนู '•••' เพื่อแก้ไข/จัดเก็บ Private/ลบแคปซูลได้ทันที",
    ],
  },
  {
    id: "search",
    step: "Step 3",
    title: "Search & Discover",
    subtitle: "ค้นหาความทรงจำจากชื่อเรื่อง ผู้สร้าง หรืออารมณ์",
    image: "/screenshots/search.png",
    href: "/search",
    icon: Search,
    points: [
      "พิมพ์คำค้นหาในช่อง Search เพื่อค้นหาจากฐานข้อมูล Cloudflare D1 แบบเรียลไทม์",
      "จับคู่การค้นหากับตัวกรอง Mood และ Locked/Unlocked เพื่อหาแคปซูลที่ต้องการได้ทันที",
      "คลิกที่การ์ดแคปซูลเพื่อเข้าสู่หน้าเต็มและร่วมนับถอยหลังหรือเปิดอ่านพร้อม Confetti",
    ],
  },
  {
    id: "saved",
    step: "Step 4",
    title: "Saved Bookmarks",
    subtitle: "รวมแคปซูลที่คุณบันทึกไว้รอวันเปิด",
    image: "/screenshots/saved.png",
    href: "/saved",
    icon: Bookmark,
    points: [
      "แคปซูลทุกอันที่คุณกดไอคอน Bookmark จะถูกบันทึกผูกกับบัญชี Google ของคุณใน D1",
      "กลับมาติดตามเวลานับถอยหลังได้ง่ายๆ ในหน้า Saved Capsules",
      "กดซ้ำที่ไอคอน Bookmark เพื่อนำออกจากรายการที่บันทึกได้ทุกเมื่อ",
    ],
  },
  {
    id: "profile",
    step: "Step 5",
    title: "Profile, Mood Insights & Timeline",
    subtitle: "แดชบอร์ดส่วนตัว, Memory Wrapped และเส้นเวลาแคปซูล",
    image: "/screenshots/profile.png",
    href: "/profile",
    icon: User,
    points: [
      "ดูสถิติส่วนตัว (Total Capsules, Locked, Unlocked, Total Views) และกราฟ Memory Wrapped · Mood Insights",
      "ดูแคปซูลทั้งหมดของคุณเรียงตามปีบน Time-Warp Timeline และกดดูโปรไฟล์สาธารณะของคนอื่นได้ (/profile/[userId])",
      "จัดการแคปซูลส่วนตัว (Private) เปิดอ่านพร้อมเอฟเฟกต์ปลดล็อก SVG + Confetti + เสียงกระดิ่ง หรือแก้ไขโปรไฟล์",
    ],
  },
  {
    id: "dark-starfield",
    step: "Step 6",
    title: "Dark Mode Starfield & Nested Comments",
    subtitle: "โหมดมืดดาวระยิบระยับ + คอมเมนต์และตอบกลับแบบ Instagram",
    image: "/screenshots/feed-dark.png",
    href: "/feed",
    icon: Sparkles,
    points: [
      "สลับเป็น Dark Mode เพื่อชมพื้นหลังดาวระยิบระยับคู่กับ Glowing Purple Lock Badge ที่ยืดหดตามขนาดรูปโพสต์",
      "คอมเมนต์และตอบกลับแบบ Nested Replies (View/Hide replies) พร้อมปัดเพื่อตอบกลับ (Swipe-to-Reply), แปลภาษา และลบคอมเมนต์ตัวเองได้",
      "ตั้งค่าเสียงปลดล็อก (Unlock Sound Effects) ค่าเริ่มต้น Privacy และสัดส่วนรูปภาพได้ที่หน้า /settings",
    ],
  },
];

/** คำถามที่พบบ่อย (FAQ) */
export const FAQS = [
  {
    q: "Can anyone read my private capsule before it unlocks?",
    a: "No. Private capsules are only visible to your authenticated Google account, and locked capsule content is redacted on the server until the unlock date passes.",
  },
  {
    q: "Where is my data stored?",
    a: "All users, sessions, capsules, likes, bookmarks, comments, and notifications are stored in Cloudflare D1—Cloudflare's serverless SQL database at the edge.",
  },
  {
    q: "How do I open a capsule when the countdown finishes?",
    a: "Click any unlocked capsule to open its /capsule/[id] detail page and tap the Glowing Lock Badge to trigger the Cinematic SVG Unlock, Confetti, and crystalline chime.",
  },
  {
    q: "Can I switch between Light Mode and Dark Mode?",
    a: "Yes! Click the Sun/Moon icon in the top header or app Navbar at any time—your preference is saved automatically.",
  },
];

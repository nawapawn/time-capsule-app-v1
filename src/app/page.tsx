// src/app/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
  Lock,
  Unlock,
  Clock,
  CalendarDays,
  Sparkles,
  Globe,
  ShieldCheck,
  Bookmark,
  MessageCircle,
  ArrowRight,
  ChevronDown,
  Database,
  Rocket,
  CheckCircle2,
  Sun,
  Moon,
  Heart,
  Search,
  User,
  LogIn,
  BookOpen,
  Menu,
  X,
  Code2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";

const FEATURES = [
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

const GUIDE_STEPS = [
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

const FAQS = [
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
    a: "Click any unlocked capsule to open its /capsule/[id] detail page and tap 'Open Capsule' to trigger the celebratory Confetti & Reveal animation.",
  },
  {
    q: "Can I switch between Light Mode and Dark Mode?",
    a: "Yes! Click the Sun/Moon icon in the top header or app Navbar at any time—your preference is saved automatically.",
  },
];

export default function ProductLandingPage() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeGuideIdx, setActiveGuideIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewMode, setPreviewMode] = useState<"locked" | "unlocked">("locked");
  const [demoSeconds, setDemoSeconds] = useState(
    365 * 86400 + 14 * 3600 + 27 * 60 + 42
  );

  useEffect(() => {
    const t = setInterval(() => {
      setDemoSeconds((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, []);

  const days = Math.floor(demoSeconds / 86400);
  const hours = Math.floor((demoSeconds % 86400) / 3600);
  const mins = Math.floor((demoSeconds % 3600) / 60);
  const secs = demoSeconds % 60;

  const activeGuide = GUIDE_STEPS[activeGuideIdx];

  return (
    <div className="min-h-screen overflow-x-clip bg-white dark:bg-neutral-950 text-gray-900 dark:text-neutral-100 font-sans selection:bg-violet-200 dark:selection:bg-violet-900 transition-colors">
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-50 bg-white/85 dark:bg-neutral-950/85 backdrop-blur-md border-b border-gray-100 dark:border-neutral-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <Image
              src="/export-removebg-preview.png"
              alt="Memory Capsule Logo"
              width={36}
              height={36}
              className="object-contain"
            />
            <span className="font-extrabold text-lg tracking-tight text-gray-900 dark:text-white">
              Memory Capsule
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600 dark:text-neutral-300">
            <a href="#guide" className="hover:text-gray-900 dark:hover:text-white transition">
              User Guide
            </a>
            <a href="#features" className="hover:text-gray-900 dark:hover:text-white transition">
              Features
            </a>
            <a href="#preview" className="hover:text-gray-900 dark:hover:text-white transition">
              Preview
            </a>
            <a href="#faq" className="hover:text-gray-900 dark:hover:text-white transition">
              FAQ
            </a>
          </nav>

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:text-neutral-300 dark:hover:bg-neutral-800 transition"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            <Link
              href="/feed"
              className="inline-flex text-sm font-semibold text-gray-700 dark:text-neutral-200 hover:text-gray-900 dark:hover:text-white px-3 py-2 transition"
            >
              Explore Feed
            </Link>
            <Link
              href={user ? "/feed" : "/login"}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold hover:opacity-90 transition shadow-sm"
            >
              {user ? "Open App" : "Sign In"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Hamburger & Theme */}
          <div className="flex md:hidden items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle theme"
              className="p-2.5 rounded-xl text-gray-600 dark:text-neutral-300 hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
            >
              {theme === "dark" ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="p-2.5 rounded-xl text-gray-700 dark:text-neutral-200 hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden overflow-hidden border-t border-gray-100 dark:border-neutral-800 bg-white dark:bg-neutral-950"
            >
              <div className="px-4 py-4 flex flex-col gap-2">
                {[
                  { label: "User Guide", href: "#guide" },
                  { label: "Features", href: "#features" },
                  { label: "Preview", href: "#preview" },
                  { label: "FAQ", href: "#faq" },
                ].map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900 transition"
                  >
                    {link.label}
                  </a>
                ))}
                <Link
                  href="/feed"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-3 py-2.5 rounded-xl text-sm font-semibold text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900 transition"
                >
                  Explore Feed
                </Link>
                <Link
                  href={user ? "/feed" : "/login"}
                  onClick={() => setMobileMenuOpen(false)}
                  className="mt-2 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold"
                >
                  {user ? "Open App" : "Sign In with Google"}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[radial-gradient(at_80%_20%,_#EDE9FE_0px,_transparent_50%),radial-gradient(at_15%_80%,_#FCE7F3_0px,_transparent_50%)] dark:bg-[radial-gradient(at_80%_20%,_#2e1065_0px,_transparent_50%),radial-gradient(at_15%_80%,_#4c0519_0px,_transparent_50%)] pt-16 pb-24 sm:pt-24 sm:pb-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-neutral-900/90 border border-violet-200 dark:border-violet-800 text-violet-700 dark:text-violet-300 text-xs font-semibold shadow-sm mb-6"
            >
              <Database className="w-3.5 h-3.5" />
              Powered by Cloudflare D1 & Google OAuth
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="text-[clamp(2rem,8.5vw,3.75rem)] font-extrabold tracking-tight text-gray-900 dark:text-white leading-[1.1]"
            >
              Seal today&apos;s memories for{" "}
              <span className="bg-gradient-to-r from-violet-600 to-fuchsia-600 bg-clip-text text-transparent">
                your future self.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="mt-5 text-base sm:text-lg text-gray-600 dark:text-neutral-300 leading-relaxed max-w-xl"
            >
              Memory Capsule lets you write messages, capture moods, attach photos,
              and lock them until a future date. Keep them private in your personal
              Time-Warp Timeline or share the countdown with the community.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-7 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4"
            >
              <Link
                href={user ? "/profile" : "/login"}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 font-semibold text-base hover:opacity-90 transition shadow-lg"
              >
                <Rocket className="w-5 h-5" />
                {user ? "Create a Capsule" : "Start Free with Google"}
              </Link>
              <a
                href="#guide"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white dark:bg-neutral-900 text-gray-800 dark:text-neutral-100 font-semibold text-base border border-gray-200 dark:border-neutral-700 hover:bg-gray-50 dark:hover:bg-neutral-800 transition shadow-sm"
              >
                <BookOpen className="w-4 h-4" />
                View Full Guide
              </a>
            </motion.div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-gray-500 dark:text-neutral-400 font-medium">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Free to use
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Google Sign-In only
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Real-time D1 database
              </span>
            </div>
          </div>

          {/* Hero Live Countdown Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="relative"
          >
            <div className="bg-white/90 dark:bg-neutral-900/90 backdrop-blur-md rounded-3xl shadow-2xl shadow-violet-900/10 border border-gray-100 dark:border-neutral-800 p-6 sm:p-8">
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 text-xs font-semibold">
                  <Lock className="w-3.5 h-3.5" /> Time-Locked Capsule
                </span>
                <span className="px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold">
                  😄 Happy
                </span>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-violet-600 via-indigo-600 to-fuchsia-600 p-6 text-white text-center">
                <p className="text-xs uppercase tracking-widest opacity-80 font-semibold">
                  Opening Countdown
                </p>
                <div className="grid grid-cols-4 gap-2 mt-4">
                  {[
                    { label: "Days", val: days },
                    { label: "Hours", val: hours },
                    { label: "Mins", val: mins },
                    { label: "Secs", val: secs },
                  ].map((unit) => (
                    <div
                      key={unit.label}
                      className="bg-white/15 backdrop-blur-sm rounded-xl py-3"
                    >
                      <div className="text-2xl sm:text-3xl font-extrabold tabular-nums">
                        {String(unit.val).padStart(2, "0")}
                      </div>
                      <div className="text-[11px] opacity-80 mt-0.5">
                        {unit.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-5">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  Letter to Myself Next Year
                </h3>
                <p className="text-sm text-gray-500 dark:text-neutral-400 mt-1">
                  Sealed securely until the countdown reaches zero.
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 dark:border-neutral-800 flex items-center justify-between text-xs text-gray-400">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-violet-500" /> Auto-unlocks on schedule
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MessageCircle className="w-4 h-4" /> Community ready
                </span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Complete Interactive Visual User Guide with Real Screenshots */}
      <section
        id="guide"
        className="py-20 sm:py-28 bg-gray-50/70 dark:bg-neutral-900/40 border-y border-gray-100 dark:border-neutral-800"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider">
              Interactive User Guide
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
              วิธีการใช้งาน Memory Capsule แบบเต็มรูปแบบ
            </h2>
            <p className="mt-3 text-gray-500 dark:text-neutral-400 text-sm sm:text-base">
              เลือกดูทีละขั้นตอนพร้อมภาพหน้าจอจริงจากระบบ เพื่อเริ่มสร้างและแชร์แคปซูลความทรงจำของคุณ
            </p>
          </div>

          {/* Step Tabs (Horizontal Scroll on Mobile, Wrapped on Desktop) */}
          <div className="mt-8 sm:mt-10 flex flex-nowrap sm:flex-wrap sm:justify-center gap-2 overflow-x-auto pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
            {GUIDE_STEPS.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === activeGuideIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveGuideIdx(idx)}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                    active
                      ? "bg-violet-600 text-white shadow-md shadow-violet-600/20"
                      : "bg-white dark:bg-neutral-900 text-gray-600 dark:text-neutral-300 border border-gray-200 dark:border-neutral-800 hover:border-violet-300"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.step}: {item.title}</span>
                </button>
              );
            })}
          </div>

          {/* Active Step Showcase */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeGuide.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="mt-10 grid lg:grid-cols-12 gap-8 items-center bg-white dark:bg-neutral-900 rounded-3xl border border-gray-200 dark:border-neutral-800 p-6 sm:p-8 shadow-xl"
            >
              {/* Browser Frame with Real Screenshot */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl overflow-hidden border border-gray-200 dark:border-neutral-700 shadow-lg bg-gray-100 dark:bg-neutral-950">
                  <div className="h-8 bg-gray-100 dark:bg-neutral-800 border-b border-gray-200 dark:border-neutral-700 flex items-center gap-1.5 px-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="ml-2 text-[11px] text-gray-400 font-mono truncate">
                      https://memorycapsule.vercel.app{activeGuide.href}
                    </span>
                  </div>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeGuide.image}
                    alt={activeGuide.title}
                    className="w-full h-auto object-cover"
                  />
                </div>
              </div>

              {/* Step Instructions */}
              <div className="lg:col-span-5 space-y-5">
                <span className="inline-block px-3 py-1 rounded-full bg-violet-100 dark:bg-violet-950/70 text-violet-700 dark:text-violet-300 text-xs font-bold">
                  {activeGuide.step} / {GUIDE_STEPS.length}
                </span>

                <div>
                  <h3 className="text-2xl font-extrabold text-gray-900 dark:text-white">
                    {activeGuide.title}
                  </h3>
                  <p className="text-sm text-violet-600 dark:text-violet-400 font-medium mt-1">
                    {activeGuide.subtitle}
                  </p>
                </div>

                <ul className="space-y-3">
                  {activeGuide.points.map((pt, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-gray-600 dark:text-neutral-300 leading-relaxed"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-2 flex items-center gap-3">
                  <Link
                    href={activeGuide.href}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold hover:opacity-90 transition"
                  >
                    ลองใช้งานหน้านี้
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  {activeGuideIdx < GUIDE_STEPS.length - 1 && (
                    <button
                      type="button"
                      onClick={() => setActiveGuideIdx((i) => i + 1)}
                      className="px-4 py-2.5 rounded-xl border border-gray-200 dark:border-neutral-700 text-sm font-semibold text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800 transition"
                    >
                      ขั้นตอนถัดไป →
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* Features Bento Grid */}
      <section id="features" className="py-20 sm:py-28 bg-white dark:bg-neutral-950">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider">
              Features
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
              Everything you need to preserve moments
            </h2>
            <p className="mt-3 text-gray-500 dark:text-neutral-400">
              Built from the ground up with real Google authentication, Cloudflare D1
              persistence, and genuine server-side time-locking.
            </p>
          </div>

          <div className="mt-12 sm:mt-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-5 sm:p-6 rounded-2xl border border-gray-100 dark:border-neutral-800 bg-gray-50/60 dark:bg-neutral-900/60 hover:bg-white dark:hover:bg-neutral-900 hover:shadow-lg transition-all flex sm:block items-start gap-4"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${feat.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="sm:mt-4 text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 sm:mt-2 text-sm text-gray-600 dark:text-neutral-400 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive Locked vs Unlocked Preview */}
      <section
        id="preview"
        className="py-20 sm:py-28 bg-gray-50 dark:bg-neutral-900/40 border-y border-gray-100 dark:border-neutral-800"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider">
              Interactive Preview
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
              See how time-locking protects your story
            </h2>

            <div className="mt-6 inline-flex p-1 rounded-xl bg-gray-200/70 dark:bg-neutral-800">
              <button
                type="button"
                onClick={() => setPreviewMode("locked")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  previewMode === "locked"
                    ? "bg-white dark:bg-neutral-950 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-neutral-400"
                }`}
              >
                <Lock className="w-4 h-4 inline mr-1.5" />
                Before Unlock Date
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode("unlocked")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  previewMode === "unlocked"
                    ? "bg-white dark:bg-neutral-950 text-gray-900 dark:text-white shadow-sm"
                    : "text-gray-500 dark:text-neutral-400"
                }`}
              >
                <Unlock className="w-4 h-4 inline mr-1.5" />
                After Unlock Date
              </button>
            </div>
          </div>

          <div className="mt-10 bg-white dark:bg-neutral-900 rounded-3xl border border-gray-200 dark:border-neutral-800 shadow-xl overflow-hidden">
            {previewMode === "locked" ? (
              <div className="p-10 sm:p-14 text-center bg-gradient-to-br from-slate-900 to-violet-950 text-white">
                <Lock className="w-12 h-12 mx-auto text-violet-300 mb-4" />
                <h3 className="text-2xl font-bold">Graduation Day Promise</h3>
                <p className="text-violet-200 text-sm mt-2 max-w-md mx-auto">
                  This capsule&apos;s content is hidden on the server until its
                  scheduled unlock date. Even inspecting the API returns no
                  message body while locked.
                </p>
                <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-xs font-semibold">
                  <Clock className="w-4 h-4" /> Opening in {days}d {hours}h {mins}m
                </div>
              </div>
            ) : (
              <div className="p-8 sm:p-12 bg-gradient-to-br from-emerald-50/70 to-white dark:from-emerald-950/30 dark:to-neutral-900">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-semibold">
                    <Unlock className="w-3.5 h-3.5" /> Unlocked Memory
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold">
                    🤩 Excited
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Graduation Day Promise
                </h3>
                <p className="mt-4 text-gray-700 dark:text-neutral-300 leading-relaxed">
                  “Hey future me! If you&apos;re reading this, we finally made it
                  through every late-night project and exam. I hope you&apos;re
                  still curious, kind, and building things you&apos;re proud of.”
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20 sm:py-28 bg-white dark:bg-neutral-950">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-gray-50/70 dark:bg-neutral-900 rounded-2xl border border-gray-200 dark:border-neutral-800 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between font-semibold text-gray-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-gray-600 dark:text-neutral-400 leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 px-4 sm:px-6 bg-white dark:bg-neutral-950">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gray-900 dark:bg-violet-950/60 border border-gray-800 dark:border-violet-800/60 text-white p-10 sm:p-16 text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            Ready to seal your first memory?
          </h2>
          <p className="mt-4 text-gray-300 max-w-xl mx-auto">
            Sign in with Google in seconds and send a message to your future self
            on Cloudflare&apos;s global edge network.
          </p>
          <div className="mt-8 flex justify-center gap-4 flex-wrap">
            <Link
              href={user ? "/feed" : "/login"}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-gray-900 font-bold hover:bg-gray-100 transition"
            >
              {user ? "Go to My Feed" : "Continue with Google"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Open Source / GitHub Repo Section */}
      <section
        id="contact"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-[#F8F9FC] dark:bg-neutral-900/40 border-t border-[#E9E7F2] dark:border-neutral-800"
      >
        <div className="max-w-3xl mx-auto bg-white dark:bg-neutral-900 rounded-3xl border border-[#E9E7F2] dark:border-neutral-800 shadow-[0_12px_36px_-12px_rgba(118,87,232,0.12)] px-6 py-10 sm:px-10 sm:py-12 text-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F1EDFF] dark:bg-violet-950/70 text-[#7657E8] dark:text-violet-300 text-xs font-bold tracking-wider uppercase">
            <Code2 className="w-3.5 h-3.5" />
            Team Project · 4 Members
          </span>

          <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-white tracking-tight">
            คณะผู้พัฒนา Memory Capsule
          </h2>
          <div className="w-16 h-1 rounded-full bg-[#7657E8]/80 mx-auto mt-3" />

          <p className="mt-4 text-sm sm:text-base font-medium text-[#111827] dark:text-neutral-200 max-w-xl mx-auto leading-relaxed">
            นักศึกษาชั้นปีที่ 2 ปีการศึกษา 2568
            <br />
            สาขาวิทยาการคอมพิวเตอร์ คณะวิทยาศาสตร์ มหาวิทยาลัยแม่โจ้
          </p>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
            {[
              { id: "6704101341", name: "นวพร อินธิแสง", contactLabel: "Portfolio / Contact", href: "" },
              { id: "6704101356", name: "สมาชิกคนที่ 2", contactLabel: "Portfolio / Contact", href: "" },
              { id: "6704101393", name: "สมาชิกคนที่ 3", contactLabel: "Portfolio / Contact", href: "" },
              { id: "6704101406", name: "สมาชิกคนที่ 4", contactLabel: "Portfolio / Contact", href: "" },
            ].map((member) => (
              <div
                key={member.id}
                className="p-4 rounded-2xl bg-[#FAFAFD] dark:bg-neutral-800/60 border border-[#E9E7F2] dark:border-neutral-800 flex flex-col justify-between gap-2"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#F1EDFF] dark:bg-violet-950/70 text-[#7657E8] dark:text-violet-300 text-xs font-bold tabular-nums">
                    {member.id}
                  </span>
                  <p className="text-sm font-bold text-[#111827] dark:text-white mt-2">
                    {member.name}
                  </p>
                </div>
                {member.href ? (
                  <a
                    href={member.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-[#7657E8] hover:underline"
                  >
                    {member.contactLabel} →
                  </a>
                ) : (
                  <span className="text-xs text-[#6B7280] dark:text-neutral-400">
                    {member.contactLabel}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 dark:border-neutral-800 py-10 px-4 sm:px-6 bg-white dark:bg-neutral-950">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500 dark:text-neutral-400">
          <div className="flex items-center gap-2">
            <Image
              src="/export-removebg-preview.png"
              alt="Memory Capsule"
              width={24}
              height={24}
            />
            <span className="font-semibold text-gray-800 dark:text-neutral-200">
              Memory Capsule
            </span>
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-sm">
            <a
              href="https://github.com/nawapawn/time-capsule-app-v1"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium hover:text-[#7657E8] transition"
            >
              GitHub Repo
            </a>
            <span className="text-gray-300 dark:text-neutral-700">·</span>
            <p>© {new Date().getFullYear()} Memory Capsule</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

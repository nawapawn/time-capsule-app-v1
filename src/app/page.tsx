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
  Phone,
  ExternalLink,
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
    title: "Confetti Reveal Animation",
    description:
      "When an unlocked capsule is opened for the first time, enjoy a celebratory confetti burst and smooth reveal.",
    accent: "bg-amber-100 text-amber-700 dark:bg-amber-950/70 dark:text-amber-300",
  },
  {
    icon: CalendarDays,
    title: "Personal Dashboard & Timeline",
    description:
      "Track Total, Locked, Unlocked capsules, total views, next opening countdown, and your Time-Warp Timeline.",
    accent: "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300",
  },
  {
    icon: Globe,
    title: "Smart Feed & Mood Filters",
    description:
      "Browse public capsules, filter by Mood (Happy, Calm, Excited...) or Locked/Unlocked status, and sort by Popular.",
    accent: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300",
  },
  {
    icon: Heart,
    title: "Likes, Comments & Bookmarks",
    description:
      "Like favorite capsules, leave comments, bookmark memories to revisit later, and share direct /capsule/[id] links.",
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
    title: "Profile, Stats & Time-Warp Timeline",
    subtitle: "แดชบอร์ดส่วนตัวและเส้นเวลาแคปซูลของคุณ",
    image: "/screenshots/profile.png",
    href: "/profile",
    icon: User,
    points: [
      "ดูสถิติส่วนตัว (Total Capsules, Locked, Unlocked, Total Views) และการ์ด Next Capsule Opening",
      "ดูแคปซูลทั้งหมดของคุณเรียงตามปีบน Time-Warp Timeline แบบอินเทอร์แอกทีฟ",
      "จัดการแคปซูลส่วนตัว (Private) เปิดอ่านเมื่อครบกำหนด ลบแคปซูล หรือแก้ไขโปรไฟล์ได้ที่ Edit Profile",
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

      {/* Premium Developer & Contact Section */}
      <section
        id="contact"
        className="py-16 sm:py-20 px-4 sm:px-6 bg-[#F8F9FC] dark:bg-neutral-900/40 border-t border-[#E9E7F2] dark:border-neutral-800"
      >
        <div className="max-w-5xl mx-auto bg-white dark:bg-neutral-900 rounded-3xl border border-[#E9E7F2] dark:border-neutral-800 shadow-[0_12px_36px_-12px_rgba(118,87,232,0.12)] px-6 py-10 sm:px-10 sm:py-12 text-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F1EDFF] dark:bg-violet-950/70 text-[#7657E8] dark:text-violet-300 text-xs font-bold tracking-wider uppercase">
            <Code2 className="w-3.5 h-3.5" />
            Developer &amp; Contact
          </span>

          <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#111827] dark:text-white tracking-tight">
            นวพร อินธิแสง{" "}
            <span className="font-bold text-[#111827] dark:text-neutral-200 whitespace-nowrap">
              (Nawapawn Inthisang)
            </span>
          </h2>
          <div className="w-16 h-1 rounded-full bg-[#7657E8]/80 mx-auto mt-3" />

          <p className="mt-4 text-sm text-[#6B7280] dark:text-neutral-400 max-w-xl mx-auto leading-relaxed">
            ผู้พัฒนาและดูแล Memory Capsule หากมีข้อเสนอแนะ สอบถาม หรือดูซอร์สโค้ดโปรเจกต์ สามารถติดต่อได้ที่ช่องทางด้านล่าง
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {/* GitHub */}
            <a
              href="https://github.com/nawapawn/time-capsule-app-v1"
              target="_blank"
              rel="noopener noreferrer"
              className="group min-h-[60px] px-4 py-3 rounded-2xl border border-[#E9E7F2] dark:border-neutral-800 bg-[#FAFAFD] dark:bg-neutral-800/60 hover:border-[#7657E8] hover:bg-[#F1EDFF]/60 dark:hover:bg-violet-950/40 shadow-sm hover:shadow-md transition flex items-center justify-between gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <svg
                  className="w-5 h-5 text-[#111827] dark:text-white shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                </svg>
                <span className="text-sm font-semibold text-[#111827] dark:text-white truncate">
                  GitHub Repo
                </span>
              </div>
              <ExternalLink className="w-4 h-4 text-[#6B7280] group-hover:text-[#7657E8] shrink-0 transition" />
            </a>

            {/* Facebook */}
            <a
              href="https://www.facebook.com/nawapawn.inthisang?locale=th_TH"
              target="_blank"
              rel="noopener noreferrer"
              className="group min-h-[60px] px-4 py-3 rounded-2xl border border-[#E9E7F2] dark:border-neutral-800 bg-[#FAFAFD] dark:bg-neutral-800/60 hover:border-[#7657E8] hover:bg-[#F1EDFF]/60 dark:hover:bg-violet-950/40 shadow-sm hover:shadow-md transition flex items-center justify-between gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <svg
                  className="w-5 h-5 text-[#1877F2] shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#6B7280] leading-none">
                    Facebook
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#111827] dark:text-white truncate mt-1">
                    นวพร อินธิแสง
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-[#6B7280] group-hover:text-[#7657E8] shrink-0 transition" />
            </a>

            {/* Instagram */}
            <a
              href="https://www.instagram.com/chominnn/"
              target="_blank"
              rel="noopener noreferrer"
              className="group min-h-[60px] px-4 py-3 rounded-2xl border border-[#E9E7F2] dark:border-neutral-800 bg-[#FAFAFD] dark:bg-neutral-800/60 hover:border-[#7657E8] hover:bg-[#F1EDFF]/60 dark:hover:bg-violet-950/40 shadow-sm hover:shadow-md transition flex items-center justify-between gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <svg
                  className="w-5 h-5 text-[#E1306C] shrink-0"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                </svg>
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-[#6B7280] leading-none">
                    Instagram
                  </p>
                  <p className="text-xs sm:text-sm font-semibold text-[#111827] dark:text-white truncate mt-1">
                    @chominnn
                  </p>
                </div>
              </div>
              <ExternalLink className="w-4 h-4 text-[#6B7280] group-hover:text-[#7657E8] shrink-0 transition" />
            </a>

            {/* Phone */}
            <a
              href="tel:0991747968"
              className="group min-h-[60px] px-4 py-3 rounded-2xl border border-[#E9E7F2] dark:border-neutral-800 bg-[#FAFAFD] dark:bg-neutral-800/60 hover:border-[#7657E8] hover:bg-[#F1EDFF]/60 dark:hover:bg-violet-950/40 shadow-sm hover:shadow-md transition flex items-center justify-between gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8]"
            >
              <div className="flex items-center gap-3 min-w-0">
                <Phone className="w-5 h-5 text-emerald-500 shrink-0" />
                <span className="text-sm font-semibold text-[#111827] dark:text-white whitespace-nowrap tabular-nums">
                  099-174-7968
                </span>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 dark:border-neutral-800 py-10 px-4 sm:px-6 bg-white dark:bg-neutral-950">
        <div className="max-w-6xl mx-auto flex flex-col gap-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500 dark:text-neutral-400">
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

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs sm:text-sm font-medium">
              <a
                href="https://github.com/nawapawn/time-capsule-app-v1"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#7657E8] transition"
              >
                GitHub
              </a>
              <a
                href="https://www.facebook.com/nawapawn.inthisang?locale=th_TH"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#7657E8] transition"
              >
                Facebook: นวพร อินธิแสง
              </a>
              <a
                href="https://www.instagram.com/chominnn/"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#7657E8] transition"
              >
                IG: @chominnn
              </a>
              <a
                href="tel:0991747968"
                className="hover:text-[#7657E8] transition"
              >
                Tel: 099-174-7968
              </a>
            </div>
          </div>

          <p className="text-center sm:text-left text-xs text-gray-400 dark:text-neutral-500">
            © {new Date().getFullYear()} Memory Capsule · Developed by นวพร อินธิแสง. Built with Next.js &amp; Cloudflare D1.
          </p>
        </div>
      </footer>
    </div>
  );
}

// src/app/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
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
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

const FEATURES = [
  {
    icon: Lock,
    title: "True Server-Side Time-Lock",
    description:
      "Capsule contents stay sealed on Cloudflare D1 until the exact unlock timestamp arrives—no peeking early.",
    accent: "bg-violet-100 text-violet-700",
  },
  {
    icon: CalendarDays,
    title: "Time-Warp Timeline",
    description:
      "Visualize every memory you have sealed across years on an interactive chronological timeline on your profile.",
    accent: "bg-indigo-100 text-indigo-700",
  },
  {
    icon: Sparkles,
    title: "Mood & Photo Capsules",
    description:
      "Tag your capsule with how you felt in the moment—Happy, Calm, Excited—and attach a cover photo.",
    accent: "bg-amber-100 text-amber-700",
  },
  {
    icon: Globe,
    title: "Public Community Feed",
    description:
      "Share public countdowns with explorers worldwide, discover trending memories, and celebrate when they unlock.",
    accent: "bg-emerald-100 text-emerald-700",
  },
  {
    icon: Bookmark,
    title: "Bookmarks & Comments",
    description:
      "Save capsules you want to revisit when they open, leave comments, and receive real-time notifications.",
    accent: "bg-pink-100 text-pink-700",
  },
  {
    icon: ShieldCheck,
    title: "Google OAuth & Private Vaults",
    description:
      "Sign in securely with Google only. Keep personal letters strictly private or publish them to the feed.",
    accent: "bg-sky-100 text-sky-700",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Sign in with Google",
    description:
      "One-click Google OAuth creates your personal Memory Capsule vault instantly—no passwords to remember.",
  },
  {
    step: "02",
    title: "Seal Your Memory",
    description:
      "Write a letter to your future self, pick a mood, upload a photo, choose Private or Public, and set the unlock date.",
  },
  {
    step: "03",
    title: "Countdown & Relive",
    description:
      "Watch the live countdown tick down. When the date arrives, your capsule unlocks automatically for you to relive.",
  },
];

const FAQS = [
  {
    q: "Can anyone read my private capsule before it unlocks?",
    a: "No. Private capsules are only visible to your authenticated Google account, and locked capsule content is redacted on the server until the unlock date passes.",
  },
  {
    q: "Where is my data stored?",
    a: "All users, capsules, bookmarks, comments, and notifications are stored in Cloudflare D1—Cloudflare's serverless SQL database running at the edge.",
  },
  {
    q: "Why does Memory Capsule use Google Sign-In only?",
    a: "Google OAuth 2.0 provides fast, passwordless, industry-standard authentication without storing sensitive passwords.",
  },
  {
    q: "Can I share a capsule with friends?",
    a: "Yes! Set your capsule visibility to Public and click the Share button to copy a direct link for anyone to watch the countdown.",
  },
];

export default function ProductLandingPage() {
  const { user } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [previewMode, setPreviewMode] = useState<"locked" | "unlocked">("locked");
  const [demoSeconds, setDemoSeconds] = useState(365 * 86400 + 14 * 3600 + 27 * 60 + 42);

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

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans selection:bg-violet-200">
      {/* Sticky Top Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <Image
              src="/export-removebg-preview.png"
              alt="Memory Capsule Logo"
              width={36}
              height={36}
              className="object-contain"
            />
            <span className="font-extrabold text-lg tracking-tight text-gray-900">
              Memory Capsule
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
            <a href="#features" className="hover:text-gray-900 transition">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-gray-900 transition">
              How It Works
            </a>
            <a href="#preview" className="hover:text-gray-900 transition">
              Preview
            </a>
            <a href="#faq" className="hover:text-gray-900 transition">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/home"
              className="hidden sm:inline-flex text-sm font-semibold text-gray-700 hover:text-gray-900 px-3 py-2 transition"
            >
              Explore Feed
            </Link>
            <Link
              href={user ? "/home" : "/login"}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-black transition shadow-sm"
            >
              {user ? "Open App" : "Sign In"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-[radial-gradient(at_80%_20%,_#EDE9FE_0px,_transparent_50%),radial-gradient(at_15%_80%,_#FCE7F3_0px,_transparent_50%)] pt-16 pb-24 sm:pt-24 sm:pb-32">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-violet-200 text-violet-700 text-xs font-semibold shadow-sm mb-6"
            >
              <Database className="w-3.5 h-3.5" />
              Powered by Cloudflare D1 & Google OAuth
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-gray-900 leading-[1.1]"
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
              className="mt-6 text-lg text-gray-600 leading-relaxed max-w-xl"
            >
              Memory Capsule lets you write messages, capture moods, attach photos,
              and lock them until a future date. Keep them private in your personal
              Time-Warp Timeline or share the countdown with the community.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15 }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Link
                href={user ? "/profile" : "/login"}
                className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-gray-900 text-white font-semibold text-base hover:bg-black transition shadow-lg shadow-gray-900/15"
              >
                <Rocket className="w-5 h-5" />
                {user ? "Create a Capsule" : "Start Free with Google"}
              </Link>
              <Link
                href="/home"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white text-gray-800 font-semibold text-base border border-gray-200 hover:bg-gray-50 transition shadow-sm"
              >
                Explore Community Feed
              </Link>
            </motion.div>

            <div className="mt-8 flex flex-wrap items-center gap-6 text-xs text-gray-500 font-medium">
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
            <div className="bg-white rounded-3xl shadow-2xl shadow-violet-900/10 border border-gray-100 p-6 sm:p-8">
              <div className="flex items-center justify-between mb-5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-100 text-violet-700 text-xs font-semibold">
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
                <h3 className="text-lg font-bold text-gray-900">
                  Letter to Myself Next Year
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Sealed securely until the countdown reaches zero.
                </p>
              </div>

              <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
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

      {/* Features Bento Grid */}
      <section id="features" className="py-20 sm:py-28 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-violet-600 uppercase tracking-wider">
              Features
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900">
              Everything you need to preserve moments
            </h2>
            <p className="mt-3 text-gray-500">
              Built from the ground up with real authentication, real database
              persistence, and genuine server-side time-locking.
            </p>
          </div>

          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="p-6 rounded-2xl border border-gray-100 bg-gray-50/60 hover:bg-white hover:shadow-lg hover:border-gray-200 transition-all"
                >
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center ${feat.accent}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-gray-900">
                    {feat.title}
                  </h3>
                  <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 sm:py-28 bg-gray-50 border-y border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-violet-600 uppercase tracking-wider">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900">
              Three simple steps to send a message through time
            </h2>
          </div>

          <div className="mt-14 grid md:grid-cols-3 gap-8">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative"
              >
                <span className="text-4xl font-black text-violet-100">
                  {item.step}
                </span>
                <h3 className="mt-3 text-xl font-bold text-gray-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Locked vs Unlocked Preview */}
      <section id="preview" className="py-20 sm:py-28 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <p className="text-sm font-semibold text-violet-600 uppercase tracking-wider">
              Interactive Preview
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900">
              See how time-locking protects your story
            </h2>

            <div className="mt-6 inline-flex p-1 rounded-xl bg-gray-100">
              <button
                type="button"
                onClick={() => setPreviewMode("locked")}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition ${
                  previewMode === "locked"
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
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
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-800"
                }`}
              >
                <Unlock className="w-4 h-4 inline mr-1.5" />
                After Unlock Date
              </button>
            </div>
          </div>

          <div className="mt-10 bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden">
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
              <div className="p-8 sm:p-12 bg-gradient-to-br from-emerald-50/70 to-white">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
                    <Unlock className="w-3.5 h-3.5" /> Unlocked Memory
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-yellow-100 text-yellow-700 text-xs font-semibold">
                    🤩 Excited
                  </span>
                </div>
                <h3 className="text-2xl font-bold text-gray-900">
                  Graduation Day Promise
                </h3>
                <p className="mt-4 text-gray-700 leading-relaxed">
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
      <section id="faq" className="py-20 sm:py-28 bg-gray-50 border-t border-gray-100">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-12">
            <p className="text-sm font-semibold text-violet-600 uppercase tracking-wider">
              FAQ
            </p>
            <h2 className="mt-2 text-3xl sm:text-4xl font-extrabold text-gray-900">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-2xl border border-gray-200 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between font-semibold text-gray-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-gray-600 leading-relaxed">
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
      <section className="py-20 px-4 sm:px-6 bg-white">
        <div className="max-w-5xl mx-auto rounded-3xl bg-gray-900 text-white p-10 sm:p-16 text-center relative overflow-hidden">
          <h2 className="text-3xl sm:text-4xl font-extrabold">
            Ready to seal your first memory?
          </h2>
          <p className="mt-4 text-gray-300 max-w-xl mx-auto">
            Sign in with Google in seconds and send a message to your future self
            on Cloudflare&apos;s global edge network.
          </p>
          <div className="mt-8 flex justify-center gap-4 flex-wrap">
            <Link
              href={user ? "/home" : "/login"}
              className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-white text-gray-900 font-bold hover:bg-gray-100 transition"
            >
              {user ? "Go to My Feed" : "Continue with Google"}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-10 px-4 sm:px-6 bg-white">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <div className="flex items-center gap-2">
            <Image
              src="/export-removebg-preview.png"
              alt="Memory Capsule"
              width={24}
              height={24}
            />
            <span className="font-semibold text-gray-800">Memory Capsule</span>
          </div>
          <p>© {new Date().getFullYear()} Memory Capsule. Built with Next.js & Cloudflare D1.</p>
        </div>
      </footer>
    </div>
  );
}

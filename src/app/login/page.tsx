// src/app/login/page.tsx
"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck, Lock, Zap, Users } from "lucide-react";

const ERROR_MESSAGES: Record<string, string> = {
  oauth_not_configured:
    "Google OAuth is not configured yet. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in your environment.",
  google_cancelled: "Google sign-in was cancelled. Please try again.",
  invalid_state: "Security verification failed. Please try signing in again.",
  oauth_failed: "Unable to complete Google sign-in. Please try again.",
};

function LoginContent() {
  const searchParams = useSearchParams();
  const errorKey = searchParams.get("error");
  const [loading, setLoading] = useState(false);

  const errorMessage = errorKey
    ? ERROR_MESSAGES[errorKey] || "Authentication failed. Please try again."
    : null;

  const handleGoogleSignIn = () => {
    setLoading(true);
    window.location.href = "/api/auth/google";
  };

  return (
    <div className="min-h-screen flex flex-col md:grid md:grid-cols-2 font-sans bg-white bg-[radial-gradient(at_83%_91%,_#E0E0FF_0px,_transparent_55%),radial-gradient(at_31%_0%,_#FFF2F5_0px,_transparent_55%)]">
      {/* Left Panel (Desktop Only) */}
      <div className="hidden md:flex flex-col justify-between p-12 lg:p-20 text-gray-900">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F1EDFF]/80 text-sm font-medium text-gray-700 hover:bg-[#F1EDFF] hover:text-gray-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        <div className="max-w-xl">
          <Image
            src="/export-removebg-preview.png"
            alt="Memory Capsule Logo"
            width={116}
            height={116}
            className="mb-6 animate-float"
            priority
          />
          <h1 className="text-5xl font-extrabold mb-4 tracking-tight text-[#111827]">
            Memory Capsule
          </h1>
          <p className="text-xl text-gray-600 leading-relaxed">
            Sign in with your Google account to seal time-locked memories,
            track your Time-Warp Timeline, and share moments worth waiting for
            with the community.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <ShieldCheck className="w-4 h-4 text-[#7657E8]" />
          <span>Secured with Google OAuth 2.0 &amp; Cloudflare D1</span>
        </div>
      </div>

      {/* Right Panel (Mobile Full + Desktop Card) */}
      <div className="flex flex-col justify-between md:justify-center items-center flex-grow px-5 py-6 sm:p-12">
        {/* Mobile Top Back Pill */}
        <div className="md:hidden w-full max-w-md mb-4">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F1EDFF]/90 text-xs font-semibold text-[#111827] hover:bg-[#F1EDFF] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="w-full max-w-md my-auto">
          {/* Mobile Brand Header */}
          <div className="md:hidden flex flex-col items-center mb-7 text-center">
            <Image
              src="/export-removebg-preview.png"
              alt="Memory Capsule Logo"
              width={104}
              height={104}
              className="mb-3 animate-float"
              priority
            />
            <h1 className="text-3xl font-extrabold tracking-tight text-[#111827]">
              Memory Capsule
            </h1>
            <p className="text-sm text-[#6B7280] mt-2 max-w-xs leading-relaxed">
              Countdown to open your capsule and discover memories worth waiting for.
            </p>
          </div>

          {/* Sign In Card */}
          <div className="p-7 sm:p-10 rounded-3xl w-full bg-white shadow-[0_20px_45px_-15px_rgba(118,87,232,0.16)] border border-[#E9E7F2]">
            <div className="text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
                Sign In
              </h2>
              <div className="w-12 h-1 rounded-full bg-[#7657E8] mx-auto mt-2.5" />
              <p className="text-[#6B7280] mt-4 text-sm leading-relaxed">
                Continue with your Google account to access your capsules.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full h-[52px] px-5 font-semibold rounded-2xl transition duration-200 transform active:scale-[0.99] focus:outline-none focus:ring-4 focus:ring-[#7657E8]/30 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed text-base bg-[#111827] hover:bg-black text-white shadow-md"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                />
              </svg>
              <span>
                {loading ? "Redirecting to Google..." : "Continue with Google"}
              </span>
            </button>

            {errorMessage && (
              <div className="mt-5 p-3.5 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-700 text-sm font-medium">{errorMessage}</p>
              </div>
            )}

            {/* 3 Feature Highlights */}
            <div className="mt-7 pt-5 border-t border-[#F3F2F8] grid grid-cols-3 divide-x divide-[#F3F2F8] text-center">
              <div className="flex flex-col items-center gap-1.5 px-1">
                <Lock className="w-4 h-4 text-[#7657E8]" />
                <span className="text-[11px] font-semibold text-[#111827] leading-tight">
                  Private &amp; Secure
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5 px-1">
                <Zap className="w-4 h-4 text-[#7657E8]" />
                <span className="text-[11px] font-semibold text-[#111827] leading-tight">
                  Time-Locked
                </span>
              </div>
              <div className="flex flex-col items-center gap-1.5 px-1">
                <Users className="w-4 h-4 text-[#7657E8]" />
                <span className="text-[11px] font-semibold text-[#111827] leading-tight">
                  Community
                </span>
              </div>
            </div>
          </div>

          {/* Security Footer Note */}
          <div className="mt-6 flex items-start justify-center gap-2 px-3 text-xs text-[#6B7280] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-[#7657E8] shrink-0 mt-0.5" />
            <p>
              Only Google Sign-In is supported. Your private capsules remain
              strictly locked until their scheduled unlock date.
            </p>
          </div>
        </div>

        <div className="md:hidden h-4" />
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white" />}>
      <LoginContent />
    </Suspense>
  );
}

// src/app/login/page.tsx
"use client";

import React, { Suspense, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";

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
    <div className="min-h-screen flex flex-col md:grid md:grid-cols-2 font-sans bg-white bg-[radial-gradient(at_83%_91%,_#E0E0FF_0px,_transparent_50%),radial-gradient(at_31%_0%,_#FFF2F5_0px,_transparent_50%)]">
      {/* Left Panel (Desktop) */}
      <div className="hidden md:flex flex-col justify-between p-12 lg:p-20 text-gray-900">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-gray-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>

        <div className="max-w-xl">
          <Image
            src="/export-removebg-preview.png"
            alt="Memory Capsule Logo"
            width={110}
            height={110}
            className="mb-6 animate-float"
            priority
          />
          <h1 className="text-5xl font-extrabold mb-4 tracking-tight text-gray-900">
            Memory Capsule
          </h1>
          <p className="text-xl text-gray-700 leading-relaxed">
            Sign in with your Google account to seal time-locked memories,
            track your Time-Warp Timeline, and share moments worth waiting for
            with the community.
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-500">
          <ShieldCheck className="w-4 h-4 text-violet-600" />
          <span>Secured with Google OAuth 2.0 & Cloudflare D1</span>
        </div>
      </div>

      {/* Right Panel (Sign In Card) */}
      <div className="flex flex-col justify-center items-center flex-grow p-6 sm:p-12">
        <div className="w-full max-w-md">
          {/* Mobile Header */}
          <div className="md:hidden flex flex-col items-center mb-6 text-center">
            <Link
              href="/"
              className="self-start inline-flex items-center gap-1.5 text-sm text-gray-600 mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>
            <Image
              src="/export-removebg-preview.png"
              alt="Memory Capsule Logo"
              width={76}
              height={76}
              className="mb-3 animate-float"
              priority
            />
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900">
              Memory Capsule
            </h1>
            <p className="text-sm text-gray-600 mt-2 max-w-xs">
              Countdown to open your capsule and discover moments worth waiting for.
            </p>
          </div>

          <div className="p-8 sm:p-10 rounded-3xl w-full bg-white shadow-[0_20px_40px_-15px_rgba(15,23,42,0.12)] border border-gray-100">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Sign In</h2>
              <p className="text-gray-500 mt-2 text-sm">
                Continue with your Google account to access your capsules
              </p>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-3.5 px-5 font-semibold rounded-xl transition duration-200 transform hover:scale-[1.01] focus:outline-none focus:ring-4 focus:ring-violet-200 flex items-center justify-center gap-3 disabled:opacity-60 disabled:cursor-not-allowed text-base bg-white text-gray-800 border border-gray-300 hover:bg-gray-50 shadow-sm hover:shadow-md"
            >
              {/* Inline Google G SVG */}
              <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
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
              <span>{loading ? "Redirecting to Google..." : "Continue with Google"}</span>
            </button>

            {errorMessage && (
              <div className="mt-6 p-3.5 bg-red-50 border border-red-200 rounded-xl">
                <p className="text-red-700 text-sm font-medium">{errorMessage}</p>
              </div>
            )}

            <p className="mt-6 text-center text-xs text-gray-400">
              Only Google Sign-In is supported. Your private capsules remain
              strictly locked until their scheduled unlock date.
            </p>
          </div>
        </div>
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

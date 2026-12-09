// src/app/layout.tsx
"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { MotionConfig } from "framer-motion";
import Navbar from "@/components/Navbar";
import CreateCapsuleForm from "@/components/CreateCapsuleForm";
import { AuthProvider } from "@/context/AuthContext";
import { CapsuleProvider } from "@/context/CapsuleContext";
import { ThemeProvider } from "@/context/ThemeContext";
import DarkStarfield from "@/components/DarkStarfield";
import RouteProgressBar from "@/components/RouteProgressBar";
import PageTransition from "@/components/PageTransition";
import "./globals.css";

const NO_NAVBAR_PATHS = ["/", "/login", "/signup"];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [showCreateCapsule, setShowCreateCapsule] = useState(false);

  const shouldShowNavbar = !NO_NAVBAR_PATHS.includes(pathname);

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="icon" href="/export-removebg-preview.png" type="image/png" />
        <link rel="shortcut icon" href="/export-removebg-preview.png" type="image/png" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>memory capsule</title>
      </head>
      <body className="antialiased bg-white dark:bg-neutral-950 text-gray-900 dark:text-neutral-100 transition-colors duration-200">
        <MotionConfig reducedMotion="user">
          <ThemeProvider>
            <RouteProgressBar />
            <DarkStarfield />
            <AuthProvider>
              <CapsuleProvider>
                {shouldShowNavbar && (
                  <Navbar onOpenCreateCapsule={() => setShowCreateCapsule(true)} />
                )}

                <PageTransition>{children}</PageTransition>

                {showCreateCapsule && (
                  <CreateCapsuleForm onClose={() => setShowCreateCapsule(false)} />
                )}
              </CapsuleProvider>
            </AuthProvider>
          </ThemeProvider>
        </MotionConfig>
      </body>
    </html>
  );
}

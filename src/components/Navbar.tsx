// src/components/Navbar.tsx
"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  Search,
  PlusCircle,
  Bookmark,
  User,
  Menu,
  LogOut,
  Bell,
  X,
  LogIn,
  Sun,
  Moon,
  Settings,
} from "lucide-react";
import ProfileAvatar from "./ProfileAvatar";
import { useAuth } from "@/context/AuthContext";
import { useTheme } from "@/context/ThemeContext";
import type { AppNotification } from "@/types";
import BrandLogo from "./Navigation/BrandLogo";
import NotificationDrawer from "./Navigation/NotificationDrawer";

interface NavbarProps {
  onOpenCreateCapsule?: () => void;
}

interface NavItem {
  name: string;
  icon: typeof Home;
  href?: string;
}

const TAB_ROUTES = ["/feed", "/search", "/saved", "/profile"];

const Navbar = ({ onOpenCreateCapsule }: NavbarProps) => {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  // Mobile Swipe Gestures: Left-edge Swipe Drawer + Swipe Between Tabs
  useEffect(() => {
    const onTouchStart = (e: TouchEvent) => {
      if (window.innerWidth >= 768) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, button, [data-no-tab-swipe]")) {
        touchStartRef.current = null;
        return;
      }
      const t = e.touches[0];
      touchStartRef.current = { x: t.clientX, y: t.clientY };
    };

    const onTouchEnd = (e: TouchEvent) => {
      if (!touchStartRef.current || window.innerWidth >= 768) return;
      const t = e.changedTouches[0];
      const start = touchStartRef.current;
      touchStartRef.current = null;

      const dx = t.clientX - start.x;
      const dy = t.clientY - start.y;
      if (Math.abs(dy) > 45) return; // vertical scroll, ignore

      // 1. Swipe left to close open drawer
      if (menuOpen && dx < -55) {
        setMenuOpen(false);
        return;
      }

      // 2. Swipe right from left screen edge to open drawer
      if (!menuOpen && start.x <= 28 && dx > 60) {
        setMenuOpen(true);
        return;
      }

      // 3. Swipe between main tabs (Feed <-> Search <-> Saved <-> Profile)
      if (!menuOpen && Math.abs(dx) > 85) {
        const currentIdx = TAB_ROUTES.indexOf(pathname);
        if (currentIdx === -1) return;
        if (dx < 0 && currentIdx < TAB_ROUTES.length - 1) {
          router.push(TAB_ROUTES[currentIdx + 1]);
        } else if (dx > 0 && currentIdx > 0) {
          router.push(TAB_ROUTES[currentIdx - 1]);
        }
      }
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [menuOpen, pathname, router]);

  const fetchNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      return;
    }
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { notifications: AppNotification[] };
        setNotifications(data.notifications || []);
      }
    } catch {
      // ignore
    }
  }, [user]);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleOpenNotifications = async () => {
    setModalOpen(true);
    if (unreadCount > 0) {
      try {
        await fetch("/api/notifications", { method: "PATCH" });
        setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      } catch {
        // ignore
      }
    }
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
  };

  const navItems: NavItem[] = [
    { name: "Feed", icon: Home, href: "/feed" },
    { name: "Search", icon: Search, href: "/search" },
    { name: "Create", icon: PlusCircle },
    { name: "Saved", icon: Bookmark, href: "/saved" },
    { name: "Profile", icon: User, href: "/profile" },
  ];

  const navLinkClass = (href?: string) => `
    flex flex-col items-center justify-center p-2.5 rounded-full min-w-[44px] min-h-[44px]
    ${
      pathname === href
        ? "text-[var(--nav-accent)] bg-[var(--nav-accent-bg)]"
        : "text-[var(--nav-icon)] hover:bg-[var(--nav-icon-hover-bg)] hover:text-[var(--nav-icon-hover)]"
    }
    transition-all duration-150 ease-in-out
  `;

  const iconClass = (href?: string) => `
    w-6 h-6 md:w-7 md:h-7
    ${pathname === href ? "scale-105" : "hover:scale-105"}
  `;

  const headerButtonClass =
    "p-2 rounded-full transition-colors duration-150 text-[var(--nav-icon)] hover:bg-[var(--nav-icon-hover-bg)] hover:text-[var(--nav-icon-hover)] relative";

  const handleCreateClick = () => {
    if (!user) {
      window.location.href = "/login";
      return;
    }
    onOpenCreateCapsule?.();
  };

  return (
    <>
      {/* Top Header */}
      <header className="fixed top-0 left-0 w-full h-14 z-40 flex items-center justify-between px-4 md:px-6 bg-[var(--nav-top-bg)] border-b border-[var(--nav-border)] backdrop-blur-md md:bg-transparent md:border-b-0 md:backdrop-blur-none md:pointer-events-none transition-colors duration-200">
        {/* Mobile Left */}
        <div className="md:hidden flex items-center gap-2">
          <button
            className={headerButtonClass}
            aria-label="Notifications"
            onClick={handleOpenNotifications}
          >
            <Bell className="w-6 h-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] font-bold flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>
          {user && pathname !== "/profile" && (
            <ProfileAvatar src={user.avatarUrl} size={28} />
          )}
        </div>

        {/* Mobile Center Logo */}
        <div className="md:hidden flex-1 flex justify-center absolute left-1/2 transform -translate-x-1/2">
          <BrandLogo />
        </div>

        {/* Desktop Right */}
        <div className="hidden md:flex items-center gap-3 ml-auto md:pointer-events-auto">
          <button
            type="button"
            onClick={toggleTheme}
            className={headerButtonClass}
            aria-label="Toggle dark mode"
            title={theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {theme === "dark" ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
          </button>
          {user ? (
            <>
              <button
                className={headerButtonClass}
                aria-label="Notifications"
                onClick={handleOpenNotifications}
              >
                <Bell className="w-6 h-6" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white rounded-full w-4 h-4 text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {pathname !== "/profile" && (
                <Link href="/profile" title={user.name} className="shrink-0">
                  <ProfileAvatar
                    src={user.avatarUrl}
                    alt={user.name}
                    size={38}
                    className="hover:ring-2 hover:ring-violet-400 transition"
                  />
                </Link>
              )}
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-gray-900 dark:bg-white text-white dark:text-neutral-900 text-sm font-medium hover:bg-black dark:hover:bg-neutral-200 transition"
            >
              <LogIn className="w-4 h-4" />
              Sign In
            </Link>
          )}
        </div>

        {/* Mobile Hamburger */}
        <div className="md:hidden">
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className={headerButtonClass}
            aria-label="Menu"
          >
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Desktop Left Sidebar */}
      <nav className="hidden md:flex flex-col fixed top-0 left-0 h-screen w-[72px] z-40 border-r border-[var(--nav-border)] bg-[var(--nav-sidebar-bg)] backdrop-blur-md transition-colors duration-200">
        <div className="pt-4 pb-8 flex justify-center items-center">
          <BrandLogo />
        </div>
        <div className="flex flex-col gap-7 items-center justify-center flex-1">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return item.name === "Create" ? (
              <button
                key={item.name}
                onClick={handleCreateClick}
                className={navLinkClass()}
                aria-label={item.name}
                title="Create Capsule"
              >
                <IconComponent className={iconClass()} />
              </button>
            ) : (
              <Link
                key={item.name}
                href={item.href || "#"}
                className={navLinkClass(item.href)}
                aria-label={item.name}
                title={item.name}
              >
                <IconComponent className={iconClass(item.href)} />
              </Link>
            );
          })}
        </div>
        <div className="mb-6 mx-auto flex flex-col items-center gap-3">
          <Link
            href="/settings"
            className={navLinkClass("/settings")}
            aria-label="Settings"
            title="Settings"
          >
            <Settings className="w-6 h-6" />
          </Link>
          {user ? (
            <button
              onClick={handleLogout}
              className="flex items-center justify-center p-2 rounded-full text-red-500 hover:bg-red-50 transition"
              aria-label="Log Out"
              title="Log Out"
            >
              <LogOut className="w-6 h-6" />
            </button>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-center p-2 rounded-full text-gray-600 hover:bg-gray-100 transition"
              aria-label="Sign In"
              title="Sign In"
            >
              <LogIn className="w-6 h-6" />
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Bottom Nav (5 items, balanced purple Create button, safe-area support) */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 left-0 w-full z-40 md:hidden bg-[var(--nav-bottom-bg)] backdrop-blur-md border-t border-[var(--nav-border)] pb-[env(safe-area-inset-bottom)] transition-colors duration-200"
      >
        <div className="flex justify-around items-center h-16 max-w-lg mx-auto px-2">
          {navItems.map((item) => {
            const IconComponent = item.icon;
            return item.name === "Create" ? (
              <button
                key={item.name}
                type="button"
                onClick={handleCreateClick}
                className="w-10 h-10 rounded-full bg-[#7657E8] hover:bg-[#6546D6] dark:bg-[#7657E8]/90 dark:hover:bg-[#7657E8] active:scale-95 text-white flex items-center justify-center shadow-sm shadow-violet-500/20 dark:shadow-black/40 ring-1 ring-black/5 dark:ring-white/10 transition"
                aria-label="Create Capsule"
              >
                <IconComponent className="w-5 h-5" />
              </button>
            ) : (
              <Link
                key={item.name}
                href={item.href || "#"}
                className={navLinkClass(item.href)}
                aria-label={item.name}
              >
                <IconComponent className="w-5 h-5" />
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Slide-in Drawer */}
      <div
        className={`fixed inset-0 bg-black/40 z-50 md:hidden transition-opacity duration-200 ${
          menuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setMenuOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={`fixed top-0 right-0 h-full w-72 max-w-[82vw] z-50 md:hidden bg-white dark:bg-neutral-950 border-l border-[#E9E7F2] dark:border-neutral-800 shadow-2xl p-5 flex flex-col justify-between transform transition-transform duration-250 ${
          menuOpen ? "translate-x-0" : "translate-x-full"
        }`}
        role="dialog"
        aria-label="Mobile menu drawer"
      >
        <div>
          <div className="flex items-center justify-between pb-4 border-b border-[#F3F2F8] dark:border-neutral-800">
            <div className="flex items-center gap-2">
              <BrandLogo />
              <span className="font-bold text-gray-900 dark:text-white text-base">
                Memory Capsule
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              aria-label="Close menu"
              className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-neutral-800"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 flex flex-col gap-1">
            {[
              { name: "Home (Landing)", href: "/" },
              { name: "Explore Feed", href: "/feed" },
              { name: "Search Capsules", href: "/search" },
              { name: "Saved Capsules", href: "/saved" },
              { name: "My Profile", href: "/profile" },
              { name: "Settings", href: "/settings" },
              { name: "User Guide", href: "/#guide" },
              { name: "FAQ", href: "/#faq" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={`px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                  pathname === link.href
                    ? "bg-[var(--nav-accent-bg)] text-[var(--nav-accent)] font-semibold"
                    : "text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-[#F3F2F8] dark:border-neutral-800 space-y-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center justify-between w-full px-3.5 py-2.5 rounded-xl text-sm font-medium text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-900"
          >
            <span>{theme === "dark" ? "Light Mode" : "Dark Mode"}</span>
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {user ? (
            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 p-3 rounded-xl w-full text-red-600 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 transition text-sm font-semibold"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          ) : (
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="flex items-center justify-center gap-2 p-3 rounded-xl w-full bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-semibold"
            >
              <LogIn className="w-4 h-4" />
              Sign In with Google
            </Link>
          )}
        </div>
      </aside>

      <NotificationDrawer
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        notifications={notifications}
      />
    </>
  );
};

export default Navbar;

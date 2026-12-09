"use client";

import React from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { AppNotification } from "@/types";

interface NotificationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: AppNotification[];
}

/**
 * NotificationDrawer — Slide-over panel showing real-time user notifications from Cloudflare D1.
 */
export default function NotificationDrawer({
  isOpen,
  onClose,
  notifications,
}: NotificationDrawerProps) {
  return (
    <>
      <div
        className={`fixed inset-0 bg-black/50 z-40 transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-full bg-white dark:bg-neutral-900 shadow-2xl z-50 p-6 flex flex-col transition-transform duration-300 ease-in-out ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-neutral-800 pb-4 mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">
            Notifications
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close notifications"
            className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {notifications.length === 0 ? (
          <div className="flex-1 flex items-center justify-center text-center text-sm text-gray-400">
            No notifications yet.
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="p-3.5 rounded-2xl bg-[#F8F9FC] dark:bg-neutral-800/70 border border-[#E9E7F2] dark:border-neutral-800"
              >
                {n.href ? (
                  <Link href={n.href} onClick={onClose} className="block">
                    <p className="text-xs font-bold text-[#7657E8] dark:text-violet-300">
                      {n.title}
                    </p>
                    <p className="text-xs text-gray-700 dark:text-neutral-200 mt-0.5">
                      {n.description}
                    </p>
                  </Link>
                ) : (
                  <>
                    <p className="text-xs font-bold text-[#7657E8] dark:text-violet-300">
                      {n.title}
                    </p>
                    <p className="text-xs text-gray-700 dark:text-neutral-200 mt-0.5">
                      {n.description}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

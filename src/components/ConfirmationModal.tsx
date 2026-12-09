// src/components/ConfirmationModal.tsx
"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, X, Loader2 } from "lucide-react";

interface ConfirmationModalProps {
  isOpen: boolean;
  title?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
}

export default function ConfirmationModal({
  isOpen,
  title = "Delete this Capsule?",
  description = "Are you sure you want to permanently delete this memory? This action cannot be undone.",
  confirmLabel = "Delete Capsule",
  cancelLabel = "Cancel",
  loading = false,
  error = null,
  onCancel,
  onConfirm,
}: ConfirmationModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) {
        onCancel();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, loading, onCancel]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/45 backdrop-blur-[2px] p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={() => {
            if (!loading) onCancel();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <motion.div
            className="w-full max-w-[400px] bg-white rounded-[20px] border border-[#E9E7F2] shadow-2xl overflow-hidden relative text-center"
            initial={{ opacity: 0, scale: 0.94, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              disabled={loading}
              onClick={onCancel}
              aria-label="Close"
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-[#F1EDFF]/80 hover:bg-[#F1EDFF] text-[#6B7280] hover:text-[#111827] flex items-center justify-center transition disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Top Content */}
            <div className="px-6 pt-8 pb-6 flex flex-col items-center">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-100 text-rose-500 flex items-center justify-center shadow-sm mb-4">
                <Trash2 className="w-7 h-7" />
              </div>

              <h3
                id="confirm-modal-title"
                className="text-xl font-extrabold text-[#111827] tracking-tight"
              >
                {title}
              </h3>

              <p className="text-sm text-[#6B7280] mt-2 leading-relaxed max-w-xs">
                {description}
              </p>

              {error && (
                <div className="mt-4 w-full px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-xs font-medium text-rose-600">
                  {error}
                </div>
              )}
            </div>

            {/* Bottom Action Bar */}
            <div className="px-6 py-4 bg-[#F8F6FF] border-t border-[#F1EDFF] flex items-center gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={onCancel}
                className="flex-1 py-2.5 px-4 rounded-xl bg-white border border-[#E9E7F2] hover:bg-[#F7F6FC] text-sm font-semibold text-[#111827] transition disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7657E8]"
              >
                {cancelLabel}
              </button>

              <button
                type="button"
                disabled={loading}
                onClick={onConfirm}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#F43F5E] hover:bg-[#E11D48] text-white text-sm font-semibold shadow-sm transition inline-flex items-center justify-center gap-2 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
                <span>{loading ? "Deleting..." : confirmLabel}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// src/components/CreateCapsuleForm/index.tsx
"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast, { Toaster } from "react-hot-toast";
import {
  Loader2,
  Send,
  Image as ImgIcon,
  X,
  Calendar,
  Clock,
  ChevronDown,
  Lock,
  Globe,
  Plus,
} from "lucide-react";
import DateTimePicker from "./DateTimePicker";
import { moodOptions, type Capsule } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { useCapsule } from "@/context/CapsuleContext";

const MAX_MESSAGE_LENGTH = 3000;

const capsuleSchema = z.object({
  title: z.string().trim().min(1, "Please enter the capsule title.").max(150),
  content: z
    .string()
    .trim()
    .min(1, "Please write a message to your future self.")
    .max(MAX_MESSAGE_LENGTH),
});

type CapsuleFormValues = z.infer<typeof capsuleSchema>;

interface CreateCapsuleFormProps {
  onCreate?: (capsule: Capsule) => void;
  onClose?: () => void;
}

function compressImageToDataUrl(
  file: File,
  maxWidth = 1200,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const scale = Math.min(1, maxWidth / img.width);
      const width = Math.round(img.width * scale);
      const height = Math.round(img.height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas not supported"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to read image file"));
    };
    img.src = objectUrl;
  });
}

function getDefaultUnlockDate(): Date {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setSeconds(0, 0);
  return d;
}

export default function CreateCapsuleForm({
  onCreate,
  onClose,
}: CreateCapsuleFormProps) {
  const { setFeedData } = useCapsule();
  const [isPrivate, setIsPrivate] = useState(true);
  const [mood, setMood] = useState<string>(moodOptions[0].name);
  const [unlockDate, setUnlockDate] = useState<Date>(() =>
    getDefaultUnlockDate()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateError, setDateError] = useState<string | undefined>(undefined);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<CapsuleFormValues>({
    resolver: zodResolver(capsuleSchema),
    defaultValues: { title: "", content: "" },
  });

  const messageValue = watch("content") || "";

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setUploadError(null);
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.size > 10 * 1024 * 1024) {
        setUploadError("Image must be smaller than 10 MB.");
        return;
      }
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  const handleDateChange = (next: Date) => {
    setUnlockDate(next);
    if (next.getTime() > Date.now()) {
      setDateError(undefined);
    }
  };

  const formattedDate = useMemo(
    () =>
      unlockDate.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    [unlockDate]
  );

  const formattedTime = useMemo(() => {
    const h24 = unlockDate.getHours();
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const mm = String(unlockDate.getMinutes()).padStart(2, "0");
    const period = h24 >= 12 ? "PM" : "AM";
    return `${String(h12).padStart(2, "0")} : ${mm} ${period}`;
  }, [unlockDate]);

  const onSubmit = async (data: CapsuleFormValues) => {
    if (isLoading) return;
    if (unlockDate.getTime() <= Date.now()) {
      setDateError("The unlock date and time must be in the future.");
      setShowDatePicker(true);
      return;
    }
    setDateError(undefined);
    setIsLoading(true);
    try {
      const imageUrl = imageFile ? await compressImageToDataUrl(imageFile) : "";

      const res = await fetch("/api/capsules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title,
          content: data.content,
          mood,
          visibility: isPrivate ? "private" : "public",
          unlockAt: unlockDate.toISOString(),
          imageUrl,
        }),
      });

      if (res.status === 401) {
        toast.error("Please sign in with Google first.");
        window.location.href = "/login";
        return;
      }

      const json = (await res.json()) as { capsule?: Capsule; error?: string };
      if (!res.ok || !json.capsule) {
        throw new Error(json.error || "Failed to create capsule");
      }

      if (json.capsule.visibility === "public") {
        setFeedData((prev) => [json.capsule!, ...prev]);
      }

      onCreate?.(json.capsule);
      toast.success("Your Time Capsule has been sealed!");

      reset();
      setMood(moodOptions[0].name);
      setIsPrivate(true);
      setUnlockDate(getDefaultUnlockDate());
      setImageFile(null);
      setPreviewUrl(null);
      onClose?.();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to create capsule";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-3 sm:p-5"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <Toaster position="top-center" />
        <motion.div
          className="w-full max-w-[720px] max-h-[92vh] bg-[#FFFFFF] rounded-3xl border border-[#E9E7F2] shadow-xl flex flex-col overflow-hidden text-[#111827]"
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, transition: { duration: 0.2 } }}
          exit={{ scale: 0.95, opacity: 0, transition: { duration: 0.15 } }}
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-4 px-6 pt-6 pb-4 border-b border-[#F3F2F8] shrink-0">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-[#F1EDFF] flex items-center justify-center shrink-0 p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/export-removebg-preview.png"
                  alt="Memory Capsule"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#111827] leading-tight">
                  Create Time Capsule
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                  Seal a message, photo, or memory for your future self.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F1EDFF] hover:text-[#111827] transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Scrollable Form Content */}
          <form
            id="create-capsule-form"
            onSubmit={handleSubmit(onSubmit)}
            className="flex-1 overflow-y-auto mc-modal-scroll px-6 py-5 space-y-5"
            noValidate
          >
            {/* 1. Capsule Title */}
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Capsule Title <span className="text-rose-500">*</span>
              </label>
              <input
                {...register("title")}
                placeholder="e.g., A letter to my future self"
                className="w-full px-3.5 py-2.5 border border-[#E9E7F2] rounded-xl bg-[#FFFFFF] text-[#111827] placeholder-[#B8B6C5] focus:ring-2 focus:ring-[#7657E8]/25 focus:border-[#7657E8] focus:outline-none text-sm transition"
              />
              {errors.title && (
                <p className="text-xs text-rose-500 mt-1">
                  {errors.title.message}
                </p>
              )}
            </div>

            {/* 2. Message + Character Counter */}
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Message <span className="text-rose-500">*</span>
              </label>
              <textarea
                {...register("content")}
                rows={4}
                placeholder="Write something meaningful to your future self..."
                maxLength={MAX_MESSAGE_LENGTH}
                className="w-full px-3.5 py-2.5 border border-[#E9E7F2] rounded-xl bg-[#FFFFFF] text-[#111827] placeholder-[#B8B6C5] focus:ring-2 focus:ring-[#7657E8]/25 focus:border-[#7657E8] focus:outline-none resize-none text-sm transition"
              />
              <div className="flex items-center justify-between mt-1">
                {errors.content ? (
                  <p className="text-xs text-rose-500">
                    {errors.content.message}
                  </p>
                ) : (
                  <span />
                )}
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {messageValue.length.toLocaleString()} /{" "}
                  {MAX_MESSAGE_LENGTH.toLocaleString()}
                </span>
              </div>
            </div>

            {/* 3. Privacy Settings */}
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Privacy
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPrivate(true)}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition ${
                    isPrivate
                      ? "border-[#7657E8] bg-[#F1EDFF]/60"
                      : "border-[#E9E7F2] bg-[#FFFFFF] hover:border-[#7657E8]/40"
                  }`}
                >
                  <Lock
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      isPrivate ? "text-[#7657E8]" : "text-[#6B7280]"
                    }`}
                  />
                  <div>
                    <p
                      className={`text-xs font-bold ${
                        isPrivate ? "text-[#7657E8]" : "text-[#111827]"
                      }`}
                    >
                      Private
                    </p>
                    <p className="text-[11px] text-[#6B7280] mt-0.5">
                      Only visible on your personal profile
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setIsPrivate(false)}
                  className={`flex items-start gap-2.5 p-3 rounded-xl border text-left transition ${
                    !isPrivate
                      ? "border-[#7657E8] bg-[#F1EDFF]/60"
                      : "border-[#E9E7F2] bg-[#FFFFFF] hover:border-[#7657E8]/40"
                  }`}
                >
                  <Globe
                    className={`w-4 h-4 mt-0.5 shrink-0 ${
                      !isPrivate ? "text-[#7657E8]" : "text-[#6B7280]"
                    }`}
                  />
                  <div>
                    <p
                      className={`text-xs font-bold ${
                        !isPrivate ? "text-[#7657E8]" : "text-[#111827]"
                      }`}
                    >
                      Public
                    </p>
                    <p className="text-[11px] text-[#6B7280] mt-0.5">
                      Shared on the Community Feed
                    </p>
                  </div>
                </button>
              </div>
            </div>

            {/* 4. Mood Selector */}
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Mood
              </label>
              <div className="flex flex-wrap gap-2">
                {moodOptions.map((m) => {
                  const selected = mood === m.name;
                  return (
                    <button
                      key={m.name}
                      type="button"
                      onClick={() => setMood(m.name)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                        selected
                          ? "border-[#7657E8] bg-[#F1EDFF] text-[#7657E8]"
                          : "border-[#E9E7F2] bg-[#FFFFFF] text-[#111827] hover:border-[#7657E8]/40"
                      }`}
                    >
                      {m.emoji} {m.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Unlock Date & Time */}
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Unlock Date &amp; Time <span className="text-rose-500">*</span>
              </label>

              <button
                type="button"
                onClick={() => setShowDatePicker((prev) => !prev)}
                className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#E9E7F2] bg-[#FFFFFF] hover:border-[#7657E8]/60 transition text-left"
              >
                <div className="flex items-center gap-3 sm:gap-5 flex-wrap text-sm font-medium text-[#111827]">
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-[#7657E8]" />
                    {formattedDate}
                  </span>
                  <span className="hidden sm:inline text-[#E9E7F2]">|</span>
                  <span className="inline-flex items-center gap-2">
                    <Clock className="w-4 h-4 text-[#7657E8]" />
                    {formattedTime}
                  </span>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#6B7280] shrink-0 transition-transform ${
                    showDatePicker ? "rotate-180" : ""
                  }`}
                />
              </button>

              {dateError && !showDatePicker && (
                <p className="text-xs text-rose-500 mt-1">{dateError}</p>
              )}

              <AnimatePresence>
                {showDatePicker && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden mt-3"
                  >
                    <DateTimePicker
                      value={unlockDate}
                      onChange={handleDateChange}
                      error={dateError}
                    />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 6. Attachment (Optional) */}
            <div>
              <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                Attachment{" "}
                <span className="font-normal text-[#6B7280]">(Optional)</span>
              </label>

              <div
                {...getRootProps()}
                className={`rounded-2xl border border-dashed p-5 transition cursor-pointer ${
                  isDragActive
                    ? "border-[#7657E8] bg-[#F1EDFF]/60"
                    : "border-[#E9E7F2] bg-[#FAFAFD] hover:border-[#7657E8]/50"
                }`}
              >
                <input {...getInputProps()} />

                <div className="flex flex-col items-center text-center gap-1">
                  <div className="w-9 h-9 rounded-xl bg-[#F1EDFF] text-[#7657E8] flex items-center justify-center mb-1">
                    <ImgIcon className="w-5 h-5" />
                  </div>
                  <p className="text-sm font-semibold text-[#111827]">
                    Drop image here or click to upload
                  </p>
                  <p className="text-xs text-[#6B7280]">
                    JPG, PNG, WebP (max 10 MB, auto-compressed)
                  </p>
                </div>

                {previewUrl && (
                  <div
                    className="mt-4 flex items-center gap-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden border border-[#E9E7F2] shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={previewUrl}
                        alt="Attachment preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setPreviewUrl(null);
                        }}
                        aria-label="Remove attachment"
                        className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#111827]/80 text-white flex items-center justify-center hover:bg-rose-600 transition"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>

                    <div
                      {...getRootProps()}
                      className="w-20 h-20 rounded-xl bg-[#F1EDFF]/60 border border-[#E9E7F2] flex items-center justify-center text-[#7657E8] hover:bg-[#F1EDFF] transition cursor-pointer"
                      title="Replace image"
                    >
                      <Plus className="w-5 h-5" />
                    </div>
                  </div>
                )}
              </div>

              {uploadError && (
                <p className="text-xs text-rose-500 mt-1">{uploadError}</p>
              )}
            </div>
          </form>

          {/* Pinned Footer */}
          <div className="flex items-center gap-3 px-6 py-4 border-t border-[#F3F2F8] bg-[#FFFFFF] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-xl border border-[#E9E7F2] bg-[#FFFFFF] text-[#111827] text-sm font-semibold hover:bg-[#F7F6FC] transition"
            >
              Cancel
            </button>

            <button
              type="submit"
              form="create-capsule-form"
              disabled={isLoading}
              className="flex-1 flex justify-center items-center gap-2 px-5 py-3 rounded-xl bg-[#7657E8] hover:bg-[#6546D6] active:scale-[0.99] text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="animate-spin w-4 h-4" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {isLoading ? "Sealing Capsule..." : "Seal Capsule"}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

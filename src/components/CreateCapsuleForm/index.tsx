// src/components/CreateCapsuleForm/index.tsx
"use client";

import React, { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast, { Toaster } from "react-hot-toast";
import { Loader2, Send, Image as ImgIcon, Trash2, X } from "lucide-react";
import CapsuleToolbar from "./CapsuleToolbar";
import DateTimePicker from "./DateTimePicker";
import { moodOptions, type Capsule } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { useCapsule } from "@/context/CapsuleContext";

const capsuleSchema = z.object({
  title: z.string().trim().min(1, "Please enter the capsule title."),
  content: z
    .string()
    .trim()
    .min(1, "Please write a message to your future self."),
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
  const [dateError, setDateError] = useState<string | undefined>(undefined);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CapsuleFormValues>({
    resolver: zodResolver(capsuleSchema),
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Image must be smaller than 10 MB.");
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

  const onSubmit = async (data: CapsuleFormValues) => {
    if (unlockDate.getTime() <= Date.now()) {
      setDateError("The unlock date and time must be in the future.");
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
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 p-4"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <Toaster position="top-center" />
        <motion.div
          className="w-full sm:max-w-2xl bg-[#FFFFFF] rounded-3xl border border-[#E9E7F2] p-6 sm:p-7 flex flex-col gap-5 shadow-xl relative max-h-[92vh] overflow-y-auto text-[#111827]"
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, transition: { duration: 0.2 } }}
          exit={{ scale: 0.94, opacity: 0, transition: { duration: 0.15 } }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-5 right-5 p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F1EDFF] hover:text-[#111827] transition"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-xl font-bold text-[#111827]">
            Create Time Capsule
          </h2>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <div>
              <input
                {...register("title")}
                placeholder="Capsule Title"
                className="w-full p-3 border border-[#E9E7F2] rounded-xl bg-[#FFFFFF] text-[#111827] placeholder-[#B8B6C5] focus:ring-2 focus:ring-[#7657E8]/30 focus:border-[#7657E8] focus:outline-none text-sm"
              />
              {errors.title && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div>
              <textarea
                {...register("content")}
                rows={3}
                placeholder="Write something meaningful to your future self..."
                maxLength={5000}
                className="w-full p-3 border border-[#E9E7F2] rounded-xl bg-[#FFFFFF] text-[#111827] placeholder-[#B8B6C5] focus:ring-2 focus:ring-[#7657E8]/30 focus:border-[#7657E8] focus:outline-none resize-none text-sm"
              />
              {errors.content && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.content.message}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {moodOptions.map((m) => (
                  <button
                    key={m.name}
                    type="button"
                    onClick={() => setMood(m.name)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                      mood === m.name
                        ? "bg-[#7657E8] text-white"
                        : "bg-[#F7F6FC] text-[#6B7280] hover:bg-[#F1EDFF] hover:text-[#111827]"
                    }`}
                  >
                    {m.emoji} {m.name}
                  </button>
                ))}
              </div>

              <CapsuleToolbar
                isPrivate={isPrivate}
                onPrivacyToggle={setIsPrivate}
              />
            </div>

            {/* Clean Light UI Date & Time Picker */}
            <DateTimePicker
              value={unlockDate}
              onChange={handleDateChange}
              error={dateError}
            />

            {/* Image Upload */}
            <div
              {...getRootProps()}
              className={`flex items-center gap-3 p-3 border border-dashed rounded-xl cursor-pointer transition-colors ${
                isDragActive
                  ? "border-[#7657E8] bg-[#F1EDFF]"
                  : "border-[#E9E7F2] bg-[#FAFAFD] hover:border-[#7657E8]/50"
              }`}
            >
              <input {...getInputProps()} />
              <ImgIcon className="w-4 h-4 text-[#7657E8]" />
              <span className="text-xs sm:text-sm text-[#6B7280] truncate">
                {imageFile
                  ? imageFile.name
                  : "Drag & drop a cover image (optional, auto-compressed)"}
              </span>
              {imageFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageFile(null);
                    setPreviewUrl(null);
                  }}
                  className="ml-auto p-1 rounded-full hover:bg-red-50 transition"
                  aria-label="Remove image"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              )}
            </div>

            {previewUrl && (
              <div className="w-full h-40 relative rounded-xl overflow-hidden border border-[#E9E7F2]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            {/* Seal Capsule Button */}
            <button
              type="submit"
              className="w-full flex justify-center items-center gap-2 px-4 py-3.5 rounded-xl bg-[#7657E8] hover:bg-[#6546D6] active:scale-[0.99] text-white font-semibold text-sm transition disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="animate-spin w-4 h-4" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {isLoading ? "Sealing Capsule..." : "Seal Capsule"}
            </button>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

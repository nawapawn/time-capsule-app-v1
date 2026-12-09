// src/components/CreateCapsuleForm/index.tsx
"use client";

import React, { useState, useCallback } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast, { Toaster } from "react-hot-toast";
import { Loader2, Send, Image as ImgIcon, Trash2, X } from "lucide-react";
import CapsuleToolbar from "./CapsuleToolbar";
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
  openDate: z
    .string()
    .min(1, "Please select an unlock date and time.")
    .refine(
      (val) => typeof window === "undefined" || new Date(val) > new Date(),
      "The unlock date and time must be in the future."
    ),
});

type CapsuleFormValues = z.infer<typeof capsuleSchema>;

interface CreateCapsuleFormProps {
  onCreate?: (capsule: Capsule) => void;
  onClose?: () => void;
}

function compressImageToDataUrl(file: File, maxWidth = 1200, quality = 0.78): Promise<string> {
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

export default function CreateCapsuleForm({
  onCreate,
  onClose,
}: CreateCapsuleFormProps) {
  const { setFeedData } = useCapsule();
  const [isPrivate, setIsPrivate] = useState(true);
  const [mood, setMood] = useState<string>(moodOptions[0].name);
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

  const onSubmit = async (data: CapsuleFormValues) => {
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
          unlockAt: new Date(data.openDate).toISOString(),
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
      setImageFile(null);
      setPreviewUrl(null);
      onClose?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to create capsule";
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <Toaster position="top-center" />
        <motion.div
          className="w-full sm:max-w-lg bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 p-6 sm:p-8 flex flex-col gap-5 shadow-xl relative max-h-[90vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, transition: { duration: 0.2 } }}
          exit={{ scale: 0.92, opacity: 0, transition: { duration: 0.15 } }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-100 transition"
          >
            <X className="w-5 h-5" />
          </button>

          <h2 className="text-xl font-bold text-center text-neutral-900 dark:text-neutral-100">
            Create Time Capsule
          </h2>

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
            noValidate
          >
            <input
              {...register("title")}
              placeholder="Capsule Title"
              className="w-full p-3 border border-neutral-200 dark:border-neutral-700 rounded-xl bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:ring-2 focus:ring-violet-400 focus:outline-none"
            />
            {errors.title && (
              <p className="text-xs text-red-500">{errors.title.message}</p>
            )}

            <textarea
              {...register("content")}
              rows={4}
              placeholder="Write something meaningful to your future self..."
              maxLength={5000}
              className="w-full p-3 border border-neutral-200 dark:border-neutral-700 rounded-xl bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 placeholder-neutral-400 focus:ring-2 focus:ring-violet-400 focus:outline-none resize-none"
            />
            {errors.content && (
              <p className="text-xs text-red-500">{errors.content.message}</p>
            )}

            <CapsuleToolbar
              isPrivate={isPrivate}
              onPrivacyToggle={setIsPrivate}
            />

            <div className="flex flex-wrap gap-2 mt-1">
              {moodOptions.map((m) => (
                <button
                  key={m.name}
                  type="button"
                  onClick={() => setMood(m.name)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                    mood === m.name
                      ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
                      : "bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-200 hover:bg-neutral-200"
                  }`}
                >
                  {m.emoji} {m.name}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-500 mb-1">
                Unlock Date & Time
              </label>
              <input
                {...register("openDate")}
                type="datetime-local"
                className="w-full p-3 border border-neutral-200 dark:border-neutral-700 rounded-xl bg-neutral-50 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 focus:ring-2 focus:ring-violet-400 focus:outline-none"
              />
              {errors.openDate && (
                <p className="text-xs text-red-500 mt-1">
                  {errors.openDate.message}
                </p>
              )}
            </div>

            <div
              {...getRootProps()}
              className={`flex items-center gap-3 p-3 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                isDragActive
                  ? "border-violet-400 bg-violet-50"
                  : "border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800"
              }`}
            >
              <input {...getInputProps()} />
              <ImgIcon className="w-5 h-5 text-neutral-500" />
              <span className="text-sm text-neutral-600 dark:text-neutral-300">
                {imageFile
                  ? imageFile.name
                  : "Drag & drop a cover image (optional, max 1.5MB)"}
              </span>
              {imageFile && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setImageFile(null);
                    setPreviewUrl(null);
                  }}
                  className="ml-auto p-1 rounded-full hover:bg-red-100 transition"
                  aria-label="Remove image"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </button>
              )}
            </div>

            {previewUrl && (
              <div className="w-full h-44 relative rounded-xl overflow-hidden border border-neutral-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full flex justify-center items-center gap-2 px-4 py-3 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-semibold hover:opacity-90 transition disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="animate-spin w-5 h-5" />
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

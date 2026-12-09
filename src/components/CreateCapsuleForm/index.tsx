// src/components/CreateCapsuleForm/index.tsx
"use client";

import React, { useState, useCallback, useMemo, useEffect } from "react";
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
  Plus,
  Save,
  Crop,
} from "lucide-react";
import DateTimePicker from "./DateTimePicker";
import PrivacyDropdown from "./PrivacyDropdown";
import ImageCropperModal from "../ImageCropperModal";
import { moodOptions, type Capsule, type ImageSizeOption } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { useDropzone } from "react-dropzone";
import { useCapsule } from "@/context/CapsuleContext";

const MAX_MESSAGE_LENGTH = 3000;
const MAX_IMAGES = 4;
const DRAFT_KEY = "mc_capsule_draft";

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
  editCapsuleId?: string;
  onCreate?: (capsule: Capsule) => void;
  onUpdate?: (capsule: Capsule) => void;
  onClose?: () => void;
}

function compressImageToDataUrl(
  file: File,
  maxWidth = 1080,
  quality = 0.84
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

const IMAGE_SIZE_OPTIONS: { value: ImageSizeOption; label: string }[] = [
  { value: "1:1", label: "1:1" },
  { value: "4:5", label: "4:5" },
  { value: "3:4", label: "3:4" },
  { value: "1.91:1", label: "1.91:1" },
  { value: "9:16", label: "9:16" },
];

const QUICK_CUSTOM_EMOJIS = ["✨", "🥹", "💜", "🔥", "🌿", "🎉", "🌙", "☕"];

const EMOJI_CATEGORIES: Record<string, string[]> = {
  Mood: ["😄", "🥹", "🥰", "😌", "🤩", "😎", "🥳", "🥺", "😢", "😭", "😴", "🤯", "🤔", "🫠", "🫶", "🙏"],
  Hearts: ["💜", "💖", "💗", "💓", "❤️", "🤍", "🖤", "🧡", "💛", "💚", "💙", "💕", "✨", "💫", "⭐", "🌟"],
  Vibes: ["🌙", "☀️", "🌈", "🌸", "🌿", "🍀", "🌊", "🔥", "⚡", "❄️", "☁️", "🌻", "🦋", "🕊️", "🌌", "🎇"],
  Life: ["☕", "🍵", "🎂", "🍰", "🎵", "🎧", "📸", "🎓", "✈️", "🚗", "🏡", "📚", "💻", "🎨", "🎉", "🚀"],
};

export default function CreateCapsuleForm({
  editCapsuleId,
  onCreate,
  onUpdate,
  onClose,
}: CreateCapsuleFormProps) {
  const isEditMode = Boolean(editCapsuleId);
  const { setFeedData } = useCapsule();

  const [loadingInitial, setLoadingInitial] = useState(isEditMode);
  const [isPrivate, setIsPrivate] = useState(true);
  const [mood, setMood] = useState<string>(moodOptions[0].name);
  const [isCustomMood, setIsCustomMood] = useState(false);
  const [customEmoji, setCustomEmoji] = useState("✨");
  const [customMoodText, setCustomMoodText] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [emojiTab, setEmojiTab] = useState<string>("Mood");
  const [unlockDate, setUnlockDate] = useState<Date>(() =>
    getDefaultUnlockDate()
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateError, setDateError] = useState<string | undefined>(undefined);
  const [images, setImages] = useState<string[]>([]);
  const [croppingIdx, setCroppingIdx] = useState<number | null>(null);
  const [imageSize, setImageSize] = useState<ImageSizeOption>("1:1");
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

  useEffect(() => {
    if (!editCapsuleId) return;
    let active = true;
    setLoadingInitial(true);
    fetch(`/api/capsules/${editCapsuleId}?edit=1`, { cache: "no-store" })
      .then((res) => res.json())
      .then((json: { capsule?: Capsule }) => {
        if (!active || !json.capsule) return;
        const c = json.capsule;
        reset({ title: c.title, content: c.content || "" });
        setIsPrivate(c.visibility === "private");
        const matchedPreset = moodOptions.find(
          (m) => m.name.toLowerCase() === (c.mood?.name || "").toLowerCase()
        );
        if (matchedPreset) {
          setIsCustomMood(false);
          setMood(matchedPreset.name);
        } else if (c.mood?.name) {
          setIsCustomMood(true);
          setCustomEmoji(c.mood.emoji || "✨");
          setCustomMoodText(c.mood.name);
        }
        setUnlockDate(new Date(c.unlockAt));
        setImages(c.images || []);
        setImageSize(c.imageSize || "1:1");
      })
      .catch(() => toast.error("Failed to load capsule for editing"))
      .finally(() => {
        if (active) setLoadingInitial(false);
      });
    return () => {
      active = false;
    };
  }, [editCapsuleId, reset]);

  const titleValue = watch("title") || "";
  const messageValue = watch("content") || "";

  // Hydrate defaults from Settings + draft from localStorage in Create mode
  useEffect(() => {
    if (isEditMode) return;
    try {
      const settingsRaw = localStorage.getItem("mc_settings");
      if (settingsRaw) {
        const s = JSON.parse(settingsRaw) as {
          defaultPrivate?: boolean;
          defaultImageSize?: ImageSizeOption;
        };
        if (typeof s.defaultPrivate === "boolean") setIsPrivate(s.defaultPrivate);
        if (s.defaultImageSize) setImageSize(s.defaultImageSize);
      }
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as {
        title?: string;
        content?: string;
        mood?: string;
        isPrivate?: boolean;
        imageSize?: ImageSizeOption;
      };
      if (draft.title || draft.content) {
        reset({ title: draft.title || "", content: draft.content || "" });
      }
      if (draft.mood) setMood(draft.mood);
      if (typeof draft.isPrivate === "boolean") setIsPrivate(draft.isPrivate);
      if (draft.imageSize) setImageSize(draft.imageSize);
    } catch {
      // ignore
    }
  }, [isEditMode, reset]);

  // Auto-save draft to localStorage in Create mode
  useEffect(() => {
    if (isEditMode) return;
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          title: titleValue,
          content: messageValue,
          mood,
          isPrivate,
          imageSize,
        })
      );
    } catch {
      // ignore
    }
  }, [isEditMode, titleValue, messageValue, mood, isPrivate, imageSize]);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setUploadError(null);
      if (!acceptedFiles.length) return;

      const remaining = MAX_IMAGES - images.length;
      if (remaining <= 0) {
        setUploadError(`You can attach up to ${MAX_IMAGES} images.`);
        return;
      }

      const toProcess = acceptedFiles.slice(0, remaining);
      const compressed: string[] = [];

      for (const file of toProcess) {
        if (file.size > 10 * 1024 * 1024) {
          setUploadError("Each image must be smaller than 10 MB.");
          continue;
        }
        try {
          const dataUrl = await compressImageToDataUrl(file);
          compressed.push(dataUrl);
        } catch {
          setUploadError("Failed to process one of the images.");
        }
      }

      if (compressed.length > 0) {
        setImages((prev) => [...prev, ...compressed].slice(0, MAX_IMAGES));
      }
    },
    [images.length]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: true,
    maxFiles: MAX_IMAGES,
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
      const resolvedMood =
        isCustomMood && customMoodText.trim()
          ? `${customEmoji.trim() || "✨"}|${customMoodText.trim().slice(0, 24)}`
          : mood;

      const payload = {
        title: data.title,
        content: data.content,
        mood: resolvedMood,
        visibility: isPrivate ? "private" : "public",
        unlockAt: unlockDate.toISOString(),
        imageUrls: images,
        imageSize,
      };

      const res = await fetch(
        isEditMode ? `/api/capsules/${editCapsuleId}` : "/api/capsules",
        {
          method: isEditMode ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (res.status === 401) {
        toast.error("Please sign in with Google first.");
        window.location.href = "/login";
        return;
      }

      const json = (await res.json()) as { capsule?: Capsule; error?: string };
      if (!res.ok || !json.capsule) {
        throw new Error(json.error || "Failed to save capsule");
      }

      if (isEditMode) {
        onUpdate?.(json.capsule);
        toast.success("Capsule updated!");
      } else {
        if (json.capsule.visibility === "public") {
          setFeedData((prev) => [json.capsule!, ...prev]);
        }
        onCreate?.(json.capsule);
        toast.success("Your Time Capsule has been sealed!");
      }

      reset();
      try {
        if (!isEditMode) localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
      setMood(moodOptions[0].name);
      setIsPrivate(true);
      setUnlockDate(getDefaultUnlockDate());
      setImages([]);
      setImageSize("1:1");
      onClose?.();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save capsule";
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
                  {isEditMode ? "Edit Time Capsule" : "Create Time Capsule"}
                </h2>
                <p className="text-xs sm:text-sm text-[#6B7280] mt-0.5">
                  {isEditMode
                    ? "Update your sealed capsule before its unlock date."
                    : "Seal a message, photo, or memory for your future self."}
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
          {loadingInitial ? (
            <div className="flex-1 flex items-center justify-center py-20 text-sm text-[#6B7280]">
              <Loader2 className="w-5 h-5 animate-spin mr-2 text-[#7657E8]" />
              Loading capsule...
            </div>
          ) : (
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

              {/* 3. Privacy Settings (Compact Dropdown) */}
              <PrivacyDropdown isPrivate={isPrivate} onChange={setIsPrivate} />

              {/* 4. Mood Selector + Custom Mood */}
              <div>
                <label className="block text-sm font-semibold text-[#111827] mb-1.5">
                  Mood
                </label>
                <div className="flex flex-wrap gap-2">
                  {moodOptions.map((m) => {
                    const selected = !isCustomMood && mood === m.name;
                    return (
                      <button
                        key={m.name}
                        type="button"
                        onClick={() => {
                          setIsCustomMood(false);
                          setMood(m.name);
                        }}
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

                  <button
                    type="button"
                    onClick={() => setIsCustomMood(true)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                      isCustomMood
                        ? "border-[#7657E8] bg-[#F1EDFF] text-[#7657E8]"
                        : "border-dashed border-[#C9BDF5] bg-[#FAFAFD] text-[#7657E8] hover:bg-[#F1EDFF]/60"
                    }`}
                  >
                    + Custom
                  </button>
                </div>

                {isCustomMood && (
                  <div className="mt-3 p-3 rounded-xl bg-[#FAFAFD] border border-[#E9E7F2] space-y-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                        title="Choose emoji"
                        aria-label="Choose custom mood emoji"
                        className="w-12 h-10 rounded-xl border border-[#E9E7F2] hover:border-[#7657E8] bg-[#FFFFFF] text-lg flex items-center justify-center transition shrink-0"
                      >
                        {customEmoji || "✨"}
                      </button>
                      <input
                        type="text"
                        value={customMoodText}
                        onChange={(e) => setCustomMoodText(e.target.value.slice(0, 24))}
                        placeholder="Type your mood (e.g., Nostalgic, คิดถึง)..."
                        className="flex-1 px-3 py-2 rounded-xl border border-[#E9E7F2] bg-[#FFFFFF] text-xs sm:text-sm text-[#111827] placeholder-[#B8B6C5] focus:outline-none focus:border-[#7657E8]"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-1 flex-wrap">
                        <span className="text-[11px] text-[#6B7280] mr-1">Quick:</span>
                        {QUICK_CUSTOM_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => setCustomEmoji(em)}
                            className={`w-7 h-7 rounded-lg text-sm flex items-center justify-center transition ${
                              customEmoji === em
                                ? "bg-[#F1EDFF] ring-1 ring-[#7657E8]"
                                : "hover:bg-[#F1EDFF]/60"
                            }`}
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowEmojiPicker((prev) => !prev)}
                        className="text-[11px] font-semibold text-[#7657E8] hover:underline"
                      >
                        {showEmojiPicker ? "Hide emojis" : "More emojis ▾"}
                      </button>
                    </div>

                    {showEmojiPicker && (
                      <div className="p-2.5 rounded-xl bg-white border border-[#E9E7F2] space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1">
                            {Object.keys(EMOJI_CATEGORIES).map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => setEmojiTab(cat)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                                  emojiTab === cat
                                    ? "bg-[#7657E8] text-white"
                                    : "text-[#6B7280] hover:bg-[#F1EDFF]"
                                }`}
                              >
                                {cat}
                              </button>
                            ))}
                          </div>
                          <input
                            type="text"
                            value={customEmoji}
                            onChange={(e) => setCustomEmoji(e.target.value.slice(0, 4))}
                            placeholder="Any"
                            aria-label="Type any emoji"
                            className="w-12 text-center py-1 rounded-lg border border-[#E9E7F2] text-sm focus:outline-none focus:border-[#7657E8]"
                          />
                        </div>
                        <div className="grid grid-cols-8 gap-1">
                          {(EMOJI_CATEGORIES[emojiTab] || []).map((em) => (
                            <button
                              key={em}
                              type="button"
                              onClick={() => {
                                setCustomEmoji(em);
                                setShowEmojiPicker(false);
                              }}
                              className={`h-8 rounded-lg text-base flex items-center justify-center transition ${
                                customEmoji === em
                                  ? "bg-[#F1EDFF] ring-1 ring-[#7657E8]"
                                  : "hover:bg-[#F5F2FF]"
                              }`}
                            >
                              {em}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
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

              {/* 6. Multi-Image Attachment + Display Size Selector */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <label className="block text-sm font-semibold text-[#111827]">
                    Photos{" "}
                    <span className="font-normal text-[#6B7280]">
                      ({images.length}/{MAX_IMAGES}, optional)
                    </span>
                  </label>

                  {/* Image Display Size Selector */}
                  <div className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-[#F7F6FC] border border-[#E9E7F2]">
                    <span className="text-[11px] font-medium text-[#6B7280] px-2">
                      Size:
                    </span>
                    {IMAGE_SIZE_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setImageSize(opt.value)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                          imageSize === opt.value
                            ? "bg-[#7657E8] text-white"
                            : "text-[#6B7280] hover:text-[#111827]"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  {...getRootProps()}
                  className={`rounded-2xl border border-dashed p-4 transition cursor-pointer ${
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
                      Drop up to {MAX_IMAGES} images or click to upload
                    </p>
                    <p className="text-xs text-[#6B7280]">
                      JPG, PNG, WebP (auto-compressed for fast loading)
                    </p>
                  </div>

                  {images.length > 0 && (
                    <div
                      className="mt-4 flex items-center gap-2.5 flex-wrap"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {images.map((src, idx) => (
                        <div
                          key={idx}
                          className="relative w-16 h-16 rounded-xl overflow-hidden border border-[#E9E7F2] shrink-0 group"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt={`Photo ${idx + 1}`}
                            onClick={() => setCroppingIdx(idx)}
                            className="w-full h-full object-cover cursor-pointer"
                            title="Click to crop / reposition"
                          />
                          <button
                            type="button"
                            onClick={() => setCroppingIdx(idx)}
                            aria-label="Crop photo"
                            title="Crop / Reposition"
                            className="absolute bottom-1 left-1 w-5 h-5 rounded-full bg-[#7657E8]/90 text-white flex items-center justify-center hover:bg-[#6546D6] transition"
                          >
                            <Crop className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setImages((prev) =>
                                prev.filter((_, i) => i !== idx)
                              )
                            }
                            aria-label="Remove photo"
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#111827]/80 text-white flex items-center justify-center hover:bg-rose-600 transition"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}

                      {images.length < MAX_IMAGES && (
                        <div
                          {...getRootProps()}
                          className="w-16 h-16 rounded-xl bg-[#F1EDFF]/60 border border-[#E9E7F2] flex items-center justify-center text-[#7657E8] hover:bg-[#F1EDFF] transition cursor-pointer"
                          title="Add another image"
                        >
                          <Plus className="w-5 h-5" />
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {uploadError && (
                  <p className="text-xs text-rose-500">{uploadError}</p>
                )}
              </div>
            </form>
          )}

          {/* Pinned Footer */}
          {croppingIdx !== null && images[croppingIdx] && (
            <ImageCropperModal
              imageSrc={images[croppingIdx]}
              aspectRatio={imageSize}
              onCancel={() => setCroppingIdx(null)}
              onCropComplete={(cropped) => {
                setImages((prev) =>
                  prev.map((img, i) => (i === croppingIdx ? cropped : img))
                );
                setCroppingIdx(null);
              }}
            />
          )}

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
              disabled={isLoading || loadingInitial}
              className="flex-1 flex justify-center items-center gap-2 px-5 py-3 rounded-xl bg-[#7657E8] hover:bg-[#6546D6] active:scale-[0.99] text-white font-semibold text-sm transition disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="animate-spin w-4 h-4" />
              ) : isEditMode ? (
                <Save className="w-4 h-4" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {isLoading
                ? "Saving..."
                : isEditMode
                ? "Save Changes"
                : "Seal Capsule"}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

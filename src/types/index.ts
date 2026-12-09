// src/types/index.ts

export interface MoodOption {
  name: string;
  emoji: string;
  color: string;
}

export const moodOptions: MoodOption[] = [
  { name: "Happy", emoji: "😄", color: "text-yellow-700 bg-yellow-100" },
  { name: "Sad", emoji: "😢", color: "text-blue-700 bg-blue-100" },
  { name: "Excited", emoji: "🤩", color: "text-red-700 bg-red-100" },
  { name: "Calm", emoji: "😌", color: "text-green-700 bg-green-100" },
  { name: "Angry", emoji: "😡", color: "text-rose-700 bg-rose-100" },
  { name: "Tired", emoji: "😴", color: "text-gray-700 bg-gray-100" },
];

export function getMoodByName(raw: string): MoodOption {
  const trimmed = (raw || "").trim();
  if (!trimmed) return moodOptions[0];

  const preset = moodOptions.find(
    (m) => m.name.toLowerCase() === trimmed.toLowerCase()
  );
  if (preset) return preset;

  // Custom mood format: "<emoji>|<label>" or plain custom label
  if (trimmed.includes("|")) {
    const [emojiPart, ...nameParts] = trimmed.split("|");
    const name = nameParts.join("|").trim() || "Custom";
    const emoji = emojiPart.trim() || "✨";
    return {
      name,
      emoji,
      color: "text-[#7657E8] bg-[#F1EDFF]",
    };
  }

  return {
    name: trimmed,
    emoji: "✨",
    color: "text-[#7657E8] bg-[#F1EDFF]",
  };
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  tagline: string;
  avatarUrl: string;
  createdAt?: string;
}

export type ImageSizeOption = "1:1" | "4:5" | "3:4" | "1.91:1" | "9:16";

export interface Capsule {
  id: string;
  userId: string;
  title: string;
  content: string | null; // null when time-locked
  description?: string;
  creator: string;
  creatorAvatar: string;
  imageSrc?: string;
  images: string[];
  imageSize: ImageSizeOption;
  mood: MoodOption;
  unlockAt: string; // ISO string
  visibility: "private" | "public";
  views: number;
  likesCount: number;
  liked: boolean;
  bookmarked: boolean;
  isLocked: boolean;
  commentCount?: number;
  createdAt: string;
}

export interface CapsuleComment {
  id: string;
  capsuleId: string;
  userId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  parentId?: string | null;
  likesCount?: number;
  liked?: boolean;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  description: string;
  href?: string | null;
  isRead: boolean;
  createdAt: string;
}

// src/utils/capsuleUtils.ts
export { moodOptions, getMoodByName } from "@/types";
export type { Capsule as CapsuleType, MoodOption } from "@/types";

export function formatViews(views: number): string {
  if (views >= 1_000_000) return `${(views / 1_000_000).toFixed(1)}M`;
  if (views >= 1_000) return `${(views / 1_000).toFixed(1)}K`;
  return String(views);
}

export function formatCountdown(unlockAt: string | Date): string {
  const target = typeof unlockAt === "string" ? new Date(unlockAt) : unlockAt;
  const diff = target.getTime() - Date.now();
  if (diff <= 0) return "Opened";

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  return `${minutes}m ${seconds}s`;
}

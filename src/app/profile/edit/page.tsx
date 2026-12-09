// src/app/profile/edit/page.tsx
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Mail, Tag, Save, X, Upload, Loader2, Crop } from "lucide-react";
import Avatar from "@/components/Avatar";
import AvatarCropper from "@/components/AvatarCropper";
import { useAuth } from "@/context/AuthContext";
import toast, { Toaster } from "react-hot-toast";

export default function EditProfilePage() {
  const router = useRouter();
  const { user, loading: authLoading, refreshUser } = useAuth();

  const [name, setName] = useState("");
  const [tagline, setTagline] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [cropSource, setCropSource] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setTagline(user.tagline || "");
      setAvatarUrl(user.avatarUrl || "");
    }
  }, [user]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Avatar image must be smaller than 10 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setCropSource(String(reader.result || ""));
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Username cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          tagline: tagline.trim(),
          avatarUrl,
        }),
      });

      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        throw new Error(err.error || "Failed to update profile");
      }

      await refreshUser();
      toast.success("Profile updated!");
      router.push("/profile");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (authLoading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-400">Loading...</p>
      </main>
    );
  }

  if (!user) {
    router.push("/login");
    return null;
  }

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center px-4 pt-20 pb-12">
      <Toaster position="top-center" />
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-3xl shadow-lg border border-gray-100 p-8 space-y-5"
      >
        <div className="flex flex-col items-center gap-3">
          <div className="w-28 h-28 rounded-full overflow-hidden border border-gray-200 flex items-center justify-center bg-gray-50">
            <Avatar name={name || user.name} size={112} avatarUrl={avatarUrl} />
          </div>

          <div className="flex items-center gap-2">
            <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-900 text-white text-xs font-semibold hover:bg-black transition">
              <Upload className="w-3.5 h-3.5" />
              Upload Avatar
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </label>

            {avatarUrl && (
              <button
                type="button"
                onClick={() => setCropSource(avatarUrl)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#E9E7F2] bg-[#F1EDFF] text-[#7657E8] text-xs font-semibold hover:bg-[#E5DDFF] transition"
              >
                <Crop className="w-3.5 h-3.5" />
                Crop
              </button>
            )}
          </div>
        </div>

        {cropSource && (
          <AvatarCropper
            imageSrc={cropSource}
            onCancel={() => setCropSource(null)}
            onCropComplete={(cropped) => {
              setAvatarUrl(cropped);
              setCropSource(null);
            }}
          />
        )}

        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
            <User className="w-3.5 h-3.5" /> Username
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 text-sm"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
            <Mail className="w-3.5 h-3.5" /> Email (Google Account)
          </label>
          <input
            type="email"
            value={user.email}
            disabled
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-gray-500 text-sm cursor-not-allowed"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium text-gray-600 mb-1.5">
            <Tag className="w-3.5 h-3.5" /> Bio / Tagline
          </label>
          <textarea
            rows={3}
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            maxLength={200}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-violet-400 text-sm resize-none"
          />
        </div>

        <div className="flex items-center justify-between pt-2 gap-3">
          <button
            type="button"
            onClick={() => router.push("/profile")}
            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-[#E9E7F2] text-sm font-semibold text-[#111827] hover:bg-[#F7F6FC] transition"
          >
            <X className="w-4 h-4" /> Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#7657E8] hover:bg-[#6546D6] text-white text-sm font-semibold transition disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            Save Changes
          </button>
        </div>
      </form>
    </main>
  );
}

// src/components/Home/ShareButton.tsx
"use client";

import React, { useEffect } from "react";
import toast from "react-hot-toast";

interface Props {
  capsuleId: string;
  onDone?: () => void;
}

const ShareButton: React.FC<Props> = ({ capsuleId, onDone }) => {
  useEffect(() => {
    const url = `${window.location.origin}/home?capsule=${encodeURIComponent(capsuleId)}`;
    navigator.clipboard
      .writeText(url)
      .then(() => toast.success("Capsule link copied!"))
      .catch(() => toast.error("Could not copy link"))
      .finally(() => onDone?.());
  }, [capsuleId, onDone]);

  return null;
};

export default ShareButton;

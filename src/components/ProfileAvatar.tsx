// src/components/ProfileAvatar.tsx
"use client";

import React, { useState, useEffect } from "react";

const DEFAULT_AVATAR = "/export-removebg-preview.png";

interface ProfileAvatarProps {
  src?: string;
  alt?: string;
  size?: number;
  className?: string;
}

const ProfileAvatar: React.FC<ProfileAvatarProps> = ({
  src,
  alt = "User Avatar",
  size = 36,
  className = "",
}) => {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [src]);

  const imgSrc =
    src && src.trim().length > 0 && !imgError ? src : DEFAULT_AVATAR;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={alt}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`rounded-full border border-[var(--nav-avatar-border)] bg-[var(--nav-avatar-bg)] object-cover object-center shrink-0 select-none ${className}`}
      onError={() => setImgError(true)}
    />
  );
};

export default ProfileAvatar;

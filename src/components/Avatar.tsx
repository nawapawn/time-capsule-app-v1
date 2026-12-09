// src/components/Avatar.tsx
"use client";

import React, { useState, useEffect } from "react";

const DEFAULT_AVATAR = "/export-removebg-preview.png";

type Props = {
  name?: string;
  size?: number;
  avatarUrl?: string;
  className?: string;
};

export default function Avatar({
  name,
  size = 56,
  avatarUrl,
  className = "",
}: Props) {
  const safeName = name && name.trim().length > 0 ? name : "User";
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarUrl]);

  const imgSrc =
    avatarUrl && avatarUrl.trim().length > 0 && !imgError
      ? avatarUrl
      : DEFAULT_AVATAR;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={`${safeName} Avatar`}
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={`rounded-full object-cover object-center shrink-0 select-none ${className}`}
      onError={() => setImgError(true)}
    />
  );
}

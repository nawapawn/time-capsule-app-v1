// src/components/ImageCropperModal.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { ZoomIn, RotateCcw, Check, X, Move } from "lucide-react";
import type { ImageSizeOption } from "@/types";

interface ImageCropperModalProps {
  imageSrc: string;
  aspectRatio: ImageSizeOption;
  onCancel: () => void;
  onCropComplete: (croppedDataUrl: string) => void;
}

const RATIO_DIMS: Record<
  ImageSizeOption,
  { vw: number; vh: number; outW: number; outH: number }
> = {
  "1:1": { vw: 260, vh: 260, outW: 1080, outH: 1080 },
  "4:5": { vw: 240, vh: 300, outW: 864, outH: 1080 },
  "3:4": { vw: 225, vh: 300, outW: 810, outH: 1080 },
  "1.91:1": { vw: 320, vh: 168, outW: 1080, outH: 566 },
  "9:16": { vw: 180, vh: 320, outW: 608, outH: 1080 },
};

export default function ImageCropperModal({
  imageSrc,
  aspectRatio,
  onCancel,
  onCropComplete,
}: ImageCropperModalProps) {
  const { vw, vh, outW, outH } = RATIO_DIMS[aspectRatio] || RATIO_DIMS["1:1"];

  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [naturalSize, setNaturalSize] = useState({ w: 1, h: 1 });

  const dragStartRef = useRef({ x: 0, y: 0, origX: 0, origY: 0 });
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      setNaturalSize({ w: img.naturalWidth || 1, h: img.naturalHeight || 1 });
      setOffset({ x: 0, y: 0 });
      setZoom(1);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const baseScale = Math.max(vw / naturalSize.w, vh / naturalSize.h);
  const displayWidth = naturalSize.w * baseScale * zoom;
  const displayHeight = naturalSize.h * baseScale * zoom;

  const clampOffset = (x: number, y: number, currentZoom: number) => {
    const w = naturalSize.w * baseScale * currentZoom;
    const h = naturalSize.h * baseScale * currentZoom;
    const maxX = Math.max(0, (w - vw) / 2);
    const maxY = Math.max(0, (h - vh) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setOffset(
      clampOffset(
        dragStartRef.current.origX + dx,
        dragStartRef.current.origY + dy,
        zoom
      )
    );
  };

  const handlePointerUp = () => setDragging(false);

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleApply = () => {
    const img = imgRef.current;
    if (!img) return;

    const canvas = document.createElement("canvas");
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratioX = outW / vw;
    const ratioY = outH / vh;
    const drawW = displayWidth * ratioX;
    const drawH = displayHeight * ratioY;
    const drawX = (outW - drawW) / 2 + offset.x * ratioX;
    const drawY = (outH - drawH) / 2 + offset.y * ratioY;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, outW, outH);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    onCropComplete(canvas.toDataURL("image/jpeg", 0.85));
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/55 p-4"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="w-full max-w-md bg-white rounded-3xl border border-[#E9E7F2] shadow-2xl p-6 space-y-5 text-[#111827]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">
              Crop Photo ({aspectRatio})
            </h3>
            <p className="text-xs text-[#6B7280] flex items-center gap-1 mt-0.5">
              <Move className="w-3 h-3" /> Drag to reposition, slide to zoom
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close cropper"
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F1EDFF] transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Interactive Rectangular Crop Viewport */}
        <div className="flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: vw, height: vh }}
            className={`relative rounded-2xl overflow-hidden border-2 border-[#7657E8] bg-gray-100 select-none touch-none ${
              dragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={imgRef}
              src={imageSrc}
              alt="Crop preview"
              draggable={false}
              style={{
                width: displayWidth,
                height: displayHeight,
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
              }}
              className="absolute top-1/2 left-1/2 max-w-none pointer-events-none select-none"
            />
          </div>
        </div>

        {/* Zoom Slider */}
        <div className="flex items-center gap-3">
          <ZoomIn className="w-4 h-4 text-[#7657E8] shrink-0" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={(e) => handleZoomChange(parseFloat(e.target.value))}
            aria-label="Zoom"
            className="flex-1 accent-[#7657E8] cursor-pointer"
          />
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            title="Reset position"
            className="p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F1EDFF] hover:text-[#7657E8] transition"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2.5 pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 py-2.5 rounded-xl border border-[#E9E7F2] text-sm font-semibold text-[#111827] hover:bg-[#F7F6FC] transition"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-[#7657E8] hover:bg-[#6546D6] text-white text-sm font-semibold transition"
          >
            <Check className="w-4 h-4" /> Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}

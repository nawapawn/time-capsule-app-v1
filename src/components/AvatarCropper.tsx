// src/components/AvatarCropper.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { ZoomIn, RotateCcw, Check, X, Move } from "lucide-react";

interface AvatarCropperProps {
  imageSrc: string;
  onCancel: () => void;
  onCropComplete: (croppedDataUrl: string) => void;
}

const VIEWPORT_SIZE = 220;
const OUTPUT_SIZE = 256;

export default function AvatarCropper({
  imageSrc,
  onCancel,
  onCropComplete,
}: AvatarCropperProps) {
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

  // Base cover scale so the image always fills the circular viewport at zoom=1
  const baseScale = Math.max(
    VIEWPORT_SIZE / naturalSize.w,
    VIEWPORT_SIZE / naturalSize.h
  );
  const displayWidth = naturalSize.w * baseScale * zoom;
  const displayHeight = naturalSize.h * baseScale * zoom;

  const clampOffset = (x: number, y: number, currentZoom: number) => {
    const w = naturalSize.w * baseScale * currentZoom;
    const h = naturalSize.h * baseScale * currentZoom;
    const maxX = Math.max(0, (w - VIEWPORT_SIZE) / 2);
    const maxY = Math.max(0, (h - VIEWPORT_SIZE) / 2);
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

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleZoomChange = (nextZoom: number) => {
    setZoom(nextZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, nextZoom));
  };

  const handleApply = () => {
    const img = imgRef.current;
    if (!img) return;

    const canvas = document.createElement("canvas");
    canvas.width = OUTPUT_SIZE;
    canvas.height = OUTPUT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const ratio = OUTPUT_SIZE / VIEWPORT_SIZE;
    const drawW = displayWidth * ratio;
    const drawH = displayHeight * ratio;
    const drawX = (OUTPUT_SIZE - drawW) / 2 + offset.x * ratio;
    const drawY = (OUTPUT_SIZE - drawH) / 2 + offset.y * ratio;

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, OUTPUT_SIZE, OUTPUT_SIZE);
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    onCropComplete(canvas.toDataURL("image/jpeg", 0.85));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-white rounded-3xl border border-[#E9E7F2] shadow-2xl p-6 space-y-5 text-[#111827]">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold">Adjust Profile Photo</h3>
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

        {/* Circular Interactive Crop Area */}
        <div className="flex justify-center">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ width: VIEWPORT_SIZE, height: VIEWPORT_SIZE }}
            className={`relative rounded-full overflow-hidden border-4 border-[#7657E8] bg-gray-100 select-none touch-none ${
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

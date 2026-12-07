"use client";

import {
  Move,
  RotateCcw,
  Trash2,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";

import { removeAvatarAction, uploadAvatarAction } from "@/app/profile/actions";
import { Button } from "@/components/ui/button";

const PREVIEW_SIZE = 240;
const EXPORT_SIZE = 512;
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

interface AvatarEditorModalProps {
  isOpen: boolean;
  currentAvatarUrl: string | null;
  initials: string;
  avatarBgClass: string;
  onClose: () => void;
  onSaved: (nextAvatarUrl: string | null) => void;
}

export function AvatarEditorModal({
  isOpen,
  currentAvatarUrl,
  initials,
  avatarBgClass,
  onClose,
  onSaved,
}: AvatarEditorModalProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(
    null
  );
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, startSaveTransition] = useTransition();
  const [isRemoving, startRemoveTransition] = useTransition();

  const dragStartRef = useRef<{ x: number; y: number; ox: number; oy: number } | null>(
    null
  );
  const imageElementRef = useRef<HTMLImageElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    return () => {
      if (imageSrc) {
        URL.revokeObjectURL(imageSrc);
      }
    };
  }, [imageSrc]);

  useEffect(() => {
    if (!isOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  function getDisplayedDimensions(z: number) {
    if (!naturalSize) {
      return { width: PREVIEW_SIZE, height: PREVIEW_SIZE };
    }
    const baseScale = Math.max(
      PREVIEW_SIZE / naturalSize.w,
      PREVIEW_SIZE / naturalSize.h
    );
    return {
      width: naturalSize.w * baseScale * z,
      height: naturalSize.h * baseScale * z,
    };
  }

  function clampOffset(x: number, y: number, z: number) {
    const { width, height } = getDisplayedDimensions(z);
    const maxX = Math.max(0, (width - PREVIEW_SIZE) / 2);
    const maxY = Math.max(0, (height - PREVIEW_SIZE) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, x)),
      y: Math.min(maxY, Math.max(-maxY, y)),
    };
  }

  function handleFileSelect(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setError(null);
    if (!file) return;

    if (!ALLOWED_TYPES.has(file.type)) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }

    if (file.size > MAX_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    if (imageSrc) {
      URL.revokeObjectURL(imageSrc);
    }

    const objectUrl = URL.createObjectURL(file);
    setImageSrc(objectUrl);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function handleImageLoad(event: React.SyntheticEvent<HTMLImageElement>) {
    const img = event.currentTarget;
    imageElementRef.current = img;
    setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function handleZoomChange(nextZoom: number) {
    const clampedZoom = Math.min(3, Math.max(1, Number(nextZoom.toFixed(2))));
    setZoom(clampedZoom);
    setOffset((prev) => clampOffset(prev.x, prev.y, clampedZoom));
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!imageSrc || !naturalSize) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging || !dragStartRef.current) return;
    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;
    setOffset(
      clampOffset(
        dragStartRef.current.ox + dx,
        dragStartRef.current.oy + dy,
        zoom
      )
    );
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsDragging(false);
    dragStartRef.current = null;
  }

  function handleReset() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  async function renderCroppedBlob(): Promise<Blob | null> {
    const img = imageElementRef.current;
    if (!img || !naturalSize) return null;

    const canvas = document.createElement("canvas");
    canvas.width = EXPORT_SIZE;
    canvas.height = EXPORT_SIZE;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    const ratio = EXPORT_SIZE / PREVIEW_SIZE;
    const { width, height } = getDisplayedDimensions(zoom);
    const drawW = width * ratio;
    const drawH = height * ratio;
    const drawX = (EXPORT_SIZE - drawW) / 2 + offset.x * ratio;
    const drawY = (EXPORT_SIZE - drawH) / 2 + offset.y * ratio;

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, drawX, drawY, drawW, drawH);

    return new Promise<Blob | null>((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            canvas.toBlob((fallback) => resolve(fallback), "image/png");
          }
        },
        "image/webp",
        0.9
      );
    });
  }

  function handleSave() {
    if (!imageSrc || !naturalSize) {
      setError("Choose a photo first.");
      return;
    }
    setError(null);

    startSaveTransition(async () => {
      const blob = await renderCroppedBlob();
      if (!blob) {
        setError("Could not process image. Please try another photo.");
        return;
      }

      const ext = blob.type === "image/png" ? "png" : "webp";
      const file = new File([blob], `avatar.${ext}`, { type: blob.type });
      const formData = new FormData();
      formData.append("avatar", file);

      const result = await uploadAvatarAction(formData);
      if (result.status === "error") {
        setError(result.message ?? "Upload failed.");
        return;
      }

      onSaved(result.avatarUrl ?? null);
      onClose();
    });
  }

  function handleRemove() {
    setError(null);
    startRemoveTransition(async () => {
      const result = await removeAvatarAction();
      if (result.status === "error") {
        setError(result.message ?? "Could not remove photo.");
        return;
      }
      if (imageSrc) {
        URL.revokeObjectURL(imageSrc);
        setImageSrc(null);
      }
      setNaturalSize(null);
      onSaved(null);
      onClose();
    });
  }

  const displayed = getDisplayedDimensions(zoom);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sticker-card animate-fade-up w-full max-w-md overflow-hidden bg-surface">
        {/* Header */}
        <div className="flex items-center justify-between border-b-2 border-ink bg-cream px-6 py-4">
          <div>
            <h2
              id="avatar-modal-title"
              className="text-lg font-extrabold tracking-[-0.02em] text-ink"
            >
              Profile photo
            </h2>
            <p className="text-xs font-medium text-muted-foreground">
              JPG, PNG, or WebP · Max 5 MB
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-coral-soft cursor-pointer"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          {error ? (
            <div
              role="alert"
              className="rounded-2xl border-2 border-ink bg-coral-soft px-3.5 py-2.5 text-xs font-bold text-ink"
            >
              {error}
            </div>
          ) : null}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileSelect}
            className="sr-only"
          />

          {/* Interactive Circular Crop Stage */}
          <div className="flex flex-col items-center gap-3">
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              style={{ width: PREVIEW_SIZE, height: PREVIEW_SIZE }}
              className={`relative overflow-hidden rounded-full border-[3px] border-ink shadow-[4px_4px_0_#141414] select-none touch-none ${
                imageSrc
                  ? isDragging
                    ? "cursor-grabbing bg-charcoal"
                    : "cursor-grab bg-charcoal"
                  : avatarBgClass
              }`}
            >
              {imageSrc ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={imageSrc}
                  alt="Profile photo preview"
                  onLoad={handleImageLoad}
                  draggable={false}
                  style={{
                    width: displayed.width,
                    height: displayed.height,
                    transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px)`,
                  }}
                  className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
                />
              ) : currentAvatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={currentAvatarUrl}
                  alt="Current profile photo"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-5xl font-extrabold">
                  {initials}
                </div>
              )}
            </div>

            {imageSrc ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
                <Move className="h-3.5 w-3.5" />
                Drag photo to adjust position
              </p>
            ) : (
              <p className="text-xs font-medium text-muted-foreground">
                Choose a photo to preview, zoom, and reposition it
              </p>
            )}
          </div>

          {/* Zoom & Position Controls (active once a new image is picked) */}
          {imageSrc ? (
            <div className="space-y-2.5 rounded-2xl border-2 border-ink bg-background p-4">
              <div className="flex items-center justify-between text-xs font-extrabold text-ink">
                <span>Size / Zoom</span>
                <span className="font-mono">{zoom.toFixed(1)}×</span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Zoom out"
                  onClick={() => handleZoomChange(zoom - 0.15)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-cream cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5 stroke-[2.5]" />
                </button>

                <input
                  type="range"
                  aria-label="Zoom level"
                  min={1}
                  max={3}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => handleZoomChange(Number(e.target.value))}
                  className="h-2 flex-1 accent-ink cursor-pointer"
                />

                <button
                  type="button"
                  aria-label="Zoom in"
                  onClick={() => handleZoomChange(zoom + 0.15)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-cream cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5 stroke-[2.5]" />
                </button>

                <button
                  type="button"
                  aria-label="Reset position and zoom"
                  title="Reset"
                  onClick={handleReset}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-cream cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5 stroke-[2.5]" />
                </button>
              </div>
            </div>
          ) : null}

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={isSaving || isRemoving}
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>{imageSrc ? "Change file" : "Choose photo"}</span>
              </Button>

              {currentAvatarUrl ? (
                <button
                  type="button"
                  disabled={isSaving || isRemoving}
                  onClick={handleRemove}
                  aria-label="Remove current photo"
                  className="sticker-pill inline-flex h-9 items-center gap-1.5 bg-coral-soft px-3 text-xs font-extrabold text-ink cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>{isRemoving ? "..." : "Remove"}</span>
                </button>
              ) : null}
            </div>

            {imageSrc ? (
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={isSaving}
                loadingText="Saving..."
                onClick={handleSave}
              >
                Save photo
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

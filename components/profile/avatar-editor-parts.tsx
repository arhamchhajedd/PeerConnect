"use client";

/**
 * Interactive crop stage and zoom controls for AvatarEditorModal.
 */

import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import Image from "next/image";
import type { ReactElement } from "react";

import type { AvatarCropperController } from "@/hooks/use-avatar-cropper";
import { AVATAR_CROP_CONFIG } from "@/lib/profile/avatar-crop";

export function StageVisual({
  cropper,
  currentAvatarUrl,
  initials,
}: {
  cropper: AvatarCropperController;
  currentAvatarUrl: string | null;
  initials: string;
}): ReactElement {
  if (cropper.imageSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- interactive Canvas cropper requires direct HTMLImageElement ref and local ObjectURL
      <img
        src={cropper.imageSrc}
        alt="Profile photo preview"
        onLoad={cropper.handleImageLoad}
        draggable={false}
        style={{
          width: cropper.displayed.width,
          height: cropper.displayed.height,
          transform: `translate(-50%, -50%) translate(${cropper.offset.x}px, ${cropper.offset.y}px)`,
        }}
        className="pointer-events-none absolute top-1/2 left-1/2 max-w-none"
      />
    );
  }

  if (currentAvatarUrl) {
    return (
      <Image
        src={currentAvatarUrl}
        alt="Current profile photo"
        width={AVATAR_CROP_CONFIG.previewSize}
        height={AVATAR_CROP_CONFIG.previewSize}
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center text-5xl font-extrabold">
      {initials}
    </div>
  );
}

export function ZoomControlsBar({
  zoom,
  onZoomChange,
  onReset,
}: {
  zoom: number;
  onZoomChange: (nextZoom: number) => void;
  onReset: () => void;
}): ReactElement {
  const { minZoom, maxZoom, zoomStep, zoomButtonDelta } = AVATAR_CROP_CONFIG;

  return (
    <div className="space-y-2.5 rounded-2xl border-2 border-ink bg-background p-4">
      <div className="flex items-center justify-between text-xs font-extrabold text-ink">
        <span>Size / Zoom</span>
        <span className="font-mono">{zoom.toFixed(1)}×</span>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Zoom out"
          onClick={() => onZoomChange(zoom - zoomButtonDelta)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-cream cursor-pointer"
        >
          <ZoomOut className="h-3.5 w-3.5 stroke-[2.5]" />
        </button>

        <input
          type="range"
          aria-label="Zoom level"
          min={minZoom}
          max={maxZoom}
          step={zoomStep}
          value={zoom}
          onChange={(event) => onZoomChange(Number(event.target.value))}
          className="h-2 flex-1 accent-ink cursor-pointer"
        />

        <button
          type="button"
          aria-label="Zoom in"
          onClick={() => onZoomChange(zoom + zoomButtonDelta)}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-cream cursor-pointer"
        >
          <ZoomIn className="h-3.5 w-3.5 stroke-[2.5]" />
        </button>

        <button
          type="button"
          aria-label="Reset position and zoom"
          title="Reset"
          onClick={onReset}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 border-ink bg-surface text-ink hover:bg-cream cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
}

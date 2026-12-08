"use client";

/**
 * Client state hook driving the interactive drag/zoom avatar editor modal.
 */

import {
  useEffect,
  useRef,
  useState,
  useTransition,
  type ChangeEvent,
  type PointerEvent,
  type SyntheticEvent,
} from "react";

import { removeAvatarAction, uploadAvatarAction } from "@/app/profile/actions";
import {
  AVATAR_CROP_CONFIG,
  clampAvatarZoom,
  clampCropOffset,
  computeDisplayedDimensions,
  renderCroppedAvatarBlob,
  type CropOffset,
  type ImageDimensions,
} from "@/lib/profile/avatar-crop";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_UPLOAD_BYTES,
} from "@/lib/validation/common";

interface UseAvatarCropperOptions {
  isOpen: boolean;
  onClose: () => void;
  onSaved: (nextAvatarUrl: string | null) => void;
}

export interface AvatarCropperController {
  imageSrc: string | null;
  zoom: number;
  offset: CropOffset;
  displayed: ImageDimensions;
  error: string | null;
  isDragging: boolean;
  isSaving: boolean;
  isRemoving: boolean;
  handleFileSelect: (event: ChangeEvent<HTMLInputElement>) => void;
  handleImageLoad: (event: SyntheticEvent<HTMLImageElement>) => void;
  handleZoomChange: (nextZoom: number) => void;
  handlePointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  handlePointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  handlePointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  handleReset: () => void;
  handleSave: () => void;
  handleRemove: () => void;
}

/**
 * Manages file validation, pointer drag/zoom state, canvas export, and Server Actions.
 */
export function useAvatarCropper({
  isOpen,
  onClose,
  onSaved,
}: UseAvatarCropperOptions): AvatarCropperController {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<ImageDimensions | null>(null);
  const [zoom, setZoom] = useState<number>(AVATAR_CROP_CONFIG.minZoom);
  const [offset, setOffset] = useState<CropOffset>({ x: 0, y: 0 });
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSaving, startSaveTransition] = useTransition();
  const [isRemoving, startRemoveTransition] = useTransition();

  const dragStartRef = useRef<{
    x: number;
    y: number;
    ox: number;
    oy: number;
  } | null>(null);
  const imageElementRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    return () => {
      if (imageSrc) {
        URL.revokeObjectURL(imageSrc);
      }
    };
  }, [imageSrc]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  function handleFileSelect(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0];
    setError(null);
    if (!file) {
      return;
    }
    if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
      setError("Please choose a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }
    if (imageSrc) {
      URL.revokeObjectURL(imageSrc);
    }
    setImageSrc(URL.createObjectURL(file));
    setZoom(AVATAR_CROP_CONFIG.minZoom);
    setOffset({ x: 0, y: 0 });
  }

  function handleImageLoad(event: SyntheticEvent<HTMLImageElement>): void {
    const img = event.currentTarget;
    imageElementRef.current = img;
    setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
    setZoom(AVATAR_CROP_CONFIG.minZoom);
    setOffset({ x: 0, y: 0 });
  }

  function handleZoomChange(nextZoom: number): void {
    const clampedZoom = clampAvatarZoom(nextZoom);
    setZoom(clampedZoom);
    setOffset((prev) => clampCropOffset(prev, naturalSize, clampedZoom));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>): void {
    if (!imageSrc || !naturalSize) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      x: event.clientX,
      y: event.clientY,
      ox: offset.x,
      oy: offset.y,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>): void {
    if (!isDragging || !dragStartRef.current) {
      return;
    }
    const dx = event.clientX - dragStartRef.current.x;
    const dy = event.clientY - dragStartRef.current.y;
    setOffset(
      clampCropOffset(
        { x: dragStartRef.current.ox + dx, y: dragStartRef.current.oy + dy },
        naturalSize,
        zoom
      )
    );
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>): void {
    if (!isDragging) {
      return;
    }
    event.currentTarget.releasePointerCapture(event.pointerId);
    setIsDragging(false);
    dragStartRef.current = null;
  }

  function handleSave(): void {
    const img = imageElementRef.current;
    if (!imageSrc || !naturalSize || !img) {
      setError("Choose a photo first.");
      return;
    }
    setError(null);
    startSaveTransition(async () => {
      const blob = await renderCroppedAvatarBlob(img, naturalSize, zoom, offset);
      if (!blob) {
        setError("Could not process image. Please try another photo.");
        return;
      }
      const ext = blob.type === "image/png" ? "png" : "webp";
      const formData = new FormData();
      formData.append("avatar", new File([blob], `avatar.${ext}`, { type: blob.type }));
      const result = await uploadAvatarAction(formData);
      if (result.status === "error") {
        setError(result.message ?? "Upload failed.");
        return;
      }
      onSaved(result.avatarUrl ?? null);
      onClose();
    });
  }

  function handleRemove(): void {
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

  return {
    imageSrc,
    zoom,
    offset,
    displayed: computeDisplayedDimensions(naturalSize, zoom),
    error,
    isDragging,
    isSaving,
    isRemoving,
    handleFileSelect,
    handleImageLoad,
    handleZoomChange,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handleReset: () => {
      setZoom(AVATAR_CROP_CONFIG.minZoom);
      setOffset({ x: 0, y: 0 });
    },
    handleSave,
    handleRemove,
  };
}

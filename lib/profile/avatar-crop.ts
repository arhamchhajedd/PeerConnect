/**
 * Pure geometry and canvas-export utilities for the circular avatar cropper.
 */

export const AVATAR_CROP_CONFIG = {
  previewSize: 240,
  exportSize: 512,
  minZoom: 1,
  maxZoom: 3,
  zoomStep: 0.05,
  zoomButtonDelta: 0.15,
  zoomPrecisionDigits: 2,
  webpQuality: 0.9,
} as const;

export interface ImageDimensions {
  width: number;
  height: number;
}

export interface CropOffset {
  x: number;
  y: number;
}

/**
 * Computes scaled image dimensions filling the circular preview viewport at a given zoom.
 */
export function computeDisplayedDimensions(
  naturalSize: ImageDimensions | null,
  zoom: number
): ImageDimensions {
  const { previewSize } = AVATAR_CROP_CONFIG;
  if (!naturalSize) {
    return { width: previewSize, height: previewSize };
  }

  const baseScale = Math.max(
    previewSize / naturalSize.width,
    previewSize / naturalSize.height
  );

  return {
    width: naturalSize.width * baseScale * zoom,
    height: naturalSize.height * baseScale * zoom,
  };
}

/**
 * Clamps pan offsets so the cropped circle always stays covered by the image.
 */
export function clampCropOffset(
  offset: CropOffset,
  naturalSize: ImageDimensions | null,
  zoom: number
): CropOffset {
  const { width, height } = computeDisplayedDimensions(naturalSize, zoom);
  const maxX = Math.max(0, (width - AVATAR_CROP_CONFIG.previewSize) / 2);
  const maxY = Math.max(0, (height - AVATAR_CROP_CONFIG.previewSize) / 2);

  return {
    x: Math.min(maxX, Math.max(-maxX, offset.x)) || 0,
    y: Math.min(maxY, Math.max(-maxY, offset.y)) || 0,
  };
}

/**
 * Clamps and rounds a candidate zoom value within allowed bounds.
 */
export function clampAvatarZoom(nextZoom: number): number {
  const rounded = Number(
    nextZoom.toFixed(AVATAR_CROP_CONFIG.zoomPrecisionDigits)
  );
  return Math.min(
    AVATAR_CROP_CONFIG.maxZoom,
    Math.max(AVATAR_CROP_CONFIG.minZoom, rounded)
  );
}

/**
 * Draws the current crop viewport onto an offscreen 512x512 canvas and exports a WebP/PNG Blob.
 */
export async function renderCroppedAvatarBlob(
  image: HTMLImageElement,
  naturalSize: ImageDimensions,
  zoom: number,
  offset: CropOffset
): Promise<Blob | null> {
  const { exportSize, previewSize, webpQuality } = AVATAR_CROP_CONFIG;
  const canvas = document.createElement("canvas");
  canvas.width = exportSize;
  canvas.height = exportSize;
  const ctx = canvas.getContext("2d");

  if (!ctx) {
    return null;
  }

  const ratio = exportSize / previewSize;
  const { width, height } = computeDisplayedDimensions(naturalSize, zoom);
  const drawW = width * ratio;
  const drawH = height * ratio;
  const drawX = (exportSize - drawW) / 2 + offset.x * ratio;
  const drawY = (exportSize - drawH) / 2 + offset.y * ratio;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, drawX, drawY, drawW, drawH);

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
      webpQuality
    );
  });
}

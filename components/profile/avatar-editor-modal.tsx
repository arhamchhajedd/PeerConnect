"use client";

/**
 * Interactive circular avatar cropper and uploader modal.
 */

import { Move, Trash2, Upload, X } from "lucide-react";
import { useRef, type ReactElement } from "react";

import { StageVisual, ZoomControlsBar } from "@/components/profile/avatar-editor-parts";
import { Button } from "@/components/ui/button";
import { useAvatarCropper } from "@/hooks/use-avatar-cropper";
import { AVATAR_CROP_CONFIG } from "@/lib/profile/avatar-crop";

interface AvatarEditorModalProps {
  isOpen: boolean;
  currentAvatarUrl: string | null;
  initials: string;
  avatarBgClass: string;
  onClose: () => void;
  onSaved: (nextAvatarUrl: string | null) => void;
}

function getStageCursorClass(
  imageSrc: string | null,
  isDragging: boolean,
  avatarBgClass: string
): string {
  if (!imageSrc) {
    return avatarBgClass;
  }
  return isDragging ? "cursor-grabbing bg-charcoal" : "cursor-grab bg-charcoal";
}

function ModalActionsBar({
  hasImageSrc,
  hasCurrentAvatar,
  isSaving,
  isRemoving,
  onChooseFile,
  onRemove,
  onSave,
}: {
  hasImageSrc: boolean;
  hasCurrentAvatar: boolean;
  isSaving: boolean;
  isRemoving: boolean;
  onChooseFile: () => void;
  onRemove: () => void;
  onSave: () => void;
}): ReactElement {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={isSaving || isRemoving}
          onClick={onChooseFile}
        >
          <Upload className="h-3.5 w-3.5 stroke-[2.5]" />
          <span>{hasImageSrc ? "Change file" : "Choose photo"}</span>
        </Button>
        {hasCurrentAvatar ? (
          <button
            type="button"
            disabled={isSaving || isRemoving}
            onClick={onRemove}
            aria-label="Remove current photo"
            className="sticker-pill inline-flex h-9 items-center gap-1.5 bg-coral-soft px-3 text-xs font-extrabold text-ink cursor-pointer disabled:opacity-50"
          >
            <Trash2 className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>{isRemoving ? "..." : "Remove"}</span>
          </button>
        ) : null}
      </div>
      {hasImageSrc ? (
        <Button
          type="button"
          variant="primary"
          size="sm"
          isLoading={isSaving}
          loadingText="Saving..."
          onClick={onSave}
        >
          Save photo
        </Button>
      ) : null}
    </div>
  );
}

/**
 * Renders the profile photo upload, drag/zoom cropper, and delete dialog.
 */
export function AvatarEditorModal({
  isOpen,
  currentAvatarUrl,
  initials,
  avatarBgClass,
  onClose,
  onSaved,
}: AvatarEditorModalProps): ReactElement | null {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cropper = useAvatarCropper({ isOpen, onClose, onSaved });
  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="sticker-card animate-fade-up w-full max-w-md overflow-hidden bg-surface">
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

        <div className="space-y-5 p-6">
          {cropper.error ? (
            <div
              role="alert"
              className="rounded-2xl border-2 border-ink bg-coral-soft px-3.5 py-2.5 text-xs font-bold text-ink"
            >
              {cropper.error}
            </div>
          ) : null}

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={cropper.handleFileSelect}
            className="sr-only"
          />

          <div className="flex flex-col items-center gap-3">
            <div
              onPointerDown={cropper.handlePointerDown}
              onPointerMove={cropper.handlePointerMove}
              onPointerUp={cropper.handlePointerUp}
              style={{
                width: AVATAR_CROP_CONFIG.previewSize,
                height: AVATAR_CROP_CONFIG.previewSize,
              }}
              className={`relative overflow-hidden rounded-full border-[3px] border-ink shadow-[4px_4px_0_#141414] select-none touch-none ${getStageCursorClass(cropper.imageSrc, cropper.isDragging, avatarBgClass)}`}
            >
              <StageVisual
                cropper={cropper}
                currentAvatarUrl={currentAvatarUrl}
                initials={initials}
              />
            </div>

            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              {cropper.imageSrc ? <Move className="h-3.5 w-3.5" /> : null}
              <span>
                {cropper.imageSrc
                  ? "Drag photo to adjust position"
                  : "Choose a photo to preview, zoom, and reposition it"}
              </span>
            </p>
          </div>

          {cropper.imageSrc ? (
            <ZoomControlsBar
              zoom={cropper.zoom}
              onZoomChange={cropper.handleZoomChange}
              onReset={cropper.handleReset}
            />
          ) : null}

          <ModalActionsBar
            hasImageSrc={Boolean(cropper.imageSrc)}
            hasCurrentAvatar={Boolean(currentAvatarUrl)}
            isSaving={cropper.isSaving}
            isRemoving={cropper.isRemoving}
            onChooseFile={() => fileInputRef.current?.click()}
            onRemove={cropper.handleRemove}
            onSave={cropper.handleSave}
          />
        </div>
      </div>
    </div>
  );
}

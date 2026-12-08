"use client";

/**
 * Private college ID card upload dropzone with local blob preview.
 */

import { CheckCircle2, IdCard, Upload } from "lucide-react";
import { useRef, type ChangeEvent, type ReactElement } from "react";

import { Button } from "@/components/ui/button";

export interface IdCardUploadFieldProps {
  idPreviewUrl: string | null;
  selectedFileName: string | null;
  savedIdCardPath: string | null;
  disabled: boolean;
  error?: string;
  onFileChange: (event: ChangeEvent<HTMLInputElement>) => void;
}

function getIdCardTitle(
  selectedFileName: string | null,
  savedIdCardPath: string | null
): string {
  if (selectedFileName) {
    return selectedFileName;
  }
  if (savedIdCardPath) {
    return "College ID card uploaded";
  }
  return "Upload a clear photo of your ID card";
}

function IdCardThumbnail({ previewUrl }: { previewUrl: string | null }): ReactElement {
  if (previewUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- local ObjectURL blob preview cannot use next/image optimizer
      <img
        src={previewUrl}
        alt="Selected college ID card preview"
        className="h-16 w-24 shrink-0 rounded-xl border-2 border-ink object-cover shadow-[2px_2px_0_#141414]"
      />
    );
  }
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[18px] border-2 border-ink bg-surface text-ink shadow-[2px_2px_0_#141414]">
      <IdCard className="h-6 w-6 stroke-[2.2]" />
    </span>
  );
}

/**
 * Renders the college ID card file selector and live local preview.
 */
export function IdCardUploadField({
  idPreviewUrl,
  selectedFileName,
  savedIdCardPath,
  disabled,
  error,
  onFileChange,
}: IdCardUploadFieldProps): ReactElement {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const title = getIdCardTitle(selectedFileName, savedIdCardPath);
  const hasPhoto = Boolean(selectedFileName || savedIdCardPath);

  return (
    <div className="space-y-2">
      <label
        htmlFor="onboarding-id-card"
        className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
      >
        College ID card photo
      </label>

      <div
        className={`rounded-[22px] border-2 border-dashed p-5 transition-colors ${
          error ? "border-coral bg-coral-soft/40" : "border-ink bg-cream/70"
        }`}
      >
        <input
          ref={fileInputRef}
          id="onboarding-id-card"
          name="idCardPhoto"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={onFileChange}
          disabled={disabled}
          className="sr-only"
        />

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5">
            <IdCardThumbnail previewUrl={idPreviewUrl} />
            <div className="space-y-0.5">
              <p className="text-sm font-extrabold text-ink">{title}</p>
              <p className="text-xs font-medium text-muted-foreground">
                JPG, PNG, or WebP · Max 5 MB · Stored privately
              </p>
              {savedIdCardPath && !selectedFileName ? (
                <p className="inline-flex items-center gap-1 text-xs font-extrabold text-teal">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Saved securely — you can replace it anytime
                </p>
              ) : null}
            </div>
          </div>

          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled}
            onClick={() => fileInputRef.current?.click()}
            className="shrink-0"
          >
            <Upload className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>{hasPhoto ? "Change photo" : "Choose photo"}</span>
          </Button>
        </div>
      </div>

      {error ? (
        <p role="alert" className="text-xs font-bold text-coral">
          {error}
        </p>
      ) : null}
    </div>
  );
}

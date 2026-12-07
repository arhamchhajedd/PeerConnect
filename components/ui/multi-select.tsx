"use client";

import { Check, ChevronDown, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface StickerMultiSelectProps {
  id: string;
  label: string;
  placeholder: string;
  options: readonly string[];
  selected: string[];
  onChange: (nextSelected: string[]) => void;
  disabled?: boolean;
  error?: string;
  pillColorClass?: string;
  emptyMessage?: string;
}

export function StickerMultiSelect({
  id,
  label,
  placeholder,
  options,
  selected,
  onChange,
  disabled = false,
  error,
  pillColorClass = "bg-teal-soft",
  emptyMessage = "No skills available to select.",
}: StickerMultiSelectProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handleOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function toggleOption(option: string) {
    if (disabled) return;
    if (selected.includes(option)) {
      onChange(selected.filter((item) => item !== option));
    } else {
      onChange([...selected, option]);
    }
  }

  function removeOption(
    event: React.MouseEvent<HTMLSpanElement>,
    option: string
  ) {
    event.stopPropagation();
    if (disabled) return;
    onChange(selected.filter((item) => item !== option));
  }

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
      >
        {label}
      </label>

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl border-2 bg-surface px-3.5 py-2 text-left text-sm transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${
          error
            ? "border-coral shadow-[3px_3px_0_#f26a7a]"
            : open
              ? "border-ink shadow-[3px_3px_0_#141414]"
              : "border-ink hover:bg-cream/40"
        }`}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {selected.length === 0 ? (
            <span className="font-normal text-muted-foreground/50">
              {placeholder}
            </span>
          ) : (
            selected.map((item) => (
              <span
                key={item}
                className={`inline-flex items-center gap-1 rounded-full border border-ink ${pillColorClass} px-2.5 py-0.5 text-xs font-extrabold text-ink`}
              >
                <span>{item}</span>
                <span
                  role="button"
                  tabIndex={0}
                  aria-label={`Remove ${item}`}
                  onClick={(e) => removeOption(e, item)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      e.stopPropagation();
                      if (!disabled) {
                        onChange(selected.filter((s) => s !== item));
                      }
                    }
                  }}
                  className="rounded-full p-0.5 hover:bg-ink/10"
                >
                  <X className="h-3 w-3 stroke-[2.5]" />
                </span>
              </span>
            ))
          )}
        </div>

        <ChevronDown
          className={`h-4 w-4 shrink-0 stroke-[2.5] text-ink transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-multiselectable="true"
          aria-label={label}
          className="absolute top-full left-0 z-50 mt-2 w-full overflow-hidden rounded-[20px] border-2 border-ink bg-surface shadow-[4px_4px_0_#141414]"
        >
          <ul className="max-h-52 overflow-y-auto p-1.5">
            {options.length === 0 ? (
              <li className="px-3 py-2.5 text-xs font-medium text-muted-foreground">
                {emptyMessage}
              </li>
            ) : (
              options.map((option) => {
                const isSelected = selected.includes(option);
                return (
                  <li key={option}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => toggleOption(option)}
                      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-lavender text-ink"
                          : "text-ink hover:bg-cream"
                      }`}
                    >
                      <span className="truncate">{option}</span>
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 border-ink ${
                          isSelected ? "bg-charcoal text-white" : "bg-surface"
                        }`}
                      >
                        {isSelected ? (
                          <Check className="h-3 w-3 stroke-[3]" />
                        ) : null}
                      </span>
                    </button>
                  </li>
                );
              })
            )}
          </ul>
        </div>
      ) : null}

      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-bold text-coral">
          {error}
        </p>
      ) : null}
    </div>
  );
}

"use client";

import { Check, ChevronDown, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export interface StickerSelectProps {
  id: string;
  name: string;
  label: string;
  placeholder: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  error?: string;
}

export function StickerSelect({
  id,
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
  disabled = false,
  error,
}: StickerSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = query.trim()
    ? options.filter((opt) =>
        opt.toLowerCase().includes(query.trim().toLowerCase())
      )
    : options;

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        setQuery("");
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        setQuery("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleToggle() {
    if (disabled) return;
    setOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => searchInputRef.current?.focus(), 0);
      } else {
        setQuery("");
      }
      return next;
    });
  }

  function handleSelect(option: string) {
    onChange(option);
    setOpen(false);
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-bold uppercase tracking-[0.06em] text-ink"
      >
        {label}
      </label>

      <input type="hidden" name={name} value={value} />

      <button
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={handleToggle}
        className={`flex h-12 w-full items-center justify-between gap-2 rounded-2xl border-2 bg-surface px-4 text-left text-sm transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${
          error
            ? "border-coral shadow-[3px_3px_0_#f26a7a]"
            : open
              ? "border-ink shadow-[3px_3px_0_#141414]"
              : "border-ink hover:bg-cream/40"
        }`}
      >
        <span
          className={
            value
              ? "truncate font-semibold text-ink"
              : "truncate font-normal text-muted-foreground/50"
          }
        >
          {value || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 stroke-[2.5] text-ink transition-transform ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {open ? (
        <div
          role="listbox"
          aria-label={label}
          className="absolute top-full left-0 z-50 mt-2 w-full overflow-hidden rounded-[20px] border-2 border-ink bg-surface shadow-[4px_4px_0_#141414]"
        >
          <div className="flex items-center gap-2 border-b-2 border-ink/15 bg-cream/60 px-3 py-2">
            <Search className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            <input
              ref={searchInputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search state..."
              className="w-full bg-transparent text-xs font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/60 focus:outline-none"
            />
          </div>

          <ul className="max-h-52 overflow-y-auto p-1.5">
            {filtered.length === 0 ? (
              <li className="px-3 py-2 text-xs font-medium text-muted-foreground">
                No matching state found
              </li>
            ) : (
              filtered.map((option) => {
                const isSelected = value === option;
                return (
                  <li key={option}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => handleSelect(option)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-lavender text-ink"
                          : "text-ink hover:bg-cream"
                      }`}
                    >
                      <span className="truncate">{option}</span>
                      {isSelected ? (
                        <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
                      ) : null}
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

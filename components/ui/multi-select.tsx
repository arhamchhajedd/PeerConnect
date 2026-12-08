"use client";

/**
 * Multi-select sticker combobox for picking skills strictly from curated option lists.
 */

import { Check, ChevronDown, X } from "lucide-react";
import {
  useCallback,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
} from "react";

import { useDismissableLayer } from "@/hooks/use-dismissable-layer";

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

function getTriggerStateClasses(error: string | undefined, isOpen: boolean): string {
  if (error) {
    return "border-coral shadow-[3px_3px_0_#f26a7a]";
  }
  if (isOpen) {
    return "border-ink shadow-[3px_3px_0_#141414]";
  }
  return "border-ink hover:bg-cream/40";
}

function RemovablePill({
  item,
  pillColorClass,
  disabled,
  onRemove,
}: {
  item: string;
  pillColorClass: string;
  disabled: boolean;
  onRemove: (option: string) => void;
}): ReactElement {
  function handleClick(event: MouseEvent<HTMLSpanElement>): void {
    event.stopPropagation();
    if (!disabled) {
      onRemove(item);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLSpanElement>): void {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      event.stopPropagation();
      if (!disabled) {
        onRemove(item);
      }
    }
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border border-ink ${pillColorClass} px-2.5 py-0.5 text-xs font-extrabold text-ink`}
    >
      <span>{item}</span>
      <span
        role="button"
        tabIndex={0}
        aria-label={`Remove ${item}`}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        className="rounded-full p-0.5 hover:bg-ink/10"
      >
        <X className="h-3 w-3 stroke-[2.5]" />
      </span>
    </span>
  );
}

function MultiSelectOptionRow({
  option,
  isSelected,
  onToggle,
}: {
  option: string;
  isSelected: boolean;
  onToggle: (option: string) => void;
}): ReactElement {
  return (
    <li>
      <button
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={() => onToggle(option)}
        className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
          isSelected ? "bg-lavender text-ink" : "text-ink hover:bg-cream"
        }`}
      >
        <span className="truncate">{option}</span>
        <span
          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border-2 border-ink ${
            isSelected ? "bg-charcoal text-white" : "bg-surface"
          }`}
        >
          {isSelected ? <Check className="h-3 w-3 stroke-[3]" /> : null}
        </span>
      </button>
    </li>
  );
}

function MultiSelectListbox({
  label,
  options,
  selected,
  emptyMessage,
  onToggle,
}: {
  label: string;
  options: readonly string[];
  selected: readonly string[];
  emptyMessage: string;
  onToggle: (option: string) => void;
}): ReactElement {
  return (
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
          options.map((option) => (
            <MultiSelectOptionRow
              key={option}
              option={option}
              isSelected={selected.includes(option)}
              onToggle={onToggle}
            />
          ))
        )}
      </ul>
    </div>
  );
}

/**
 * Renders a multi-select dropdown with removable selected skill pills.
 */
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
}: StickerMultiSelectProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const closeMenu = useCallback(() => setIsOpen(false), []);

  useDismissableLayer(containerRef, isOpen, closeMenu);

  function toggleOption(option: string): void {
    if (disabled) {
      return;
    }
    const next = selected.includes(option)
      ? selected.filter((item) => item !== option)
      : [...selected, option];
    onChange(next);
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
        aria-expanded={isOpen}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex min-h-12 w-full items-center justify-between gap-2 rounded-2xl border-2 bg-surface px-3.5 py-2 text-left text-sm transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${getTriggerStateClasses(error, isOpen)}`}
      >
        <div className="flex flex-1 flex-wrap items-center gap-1.5">
          {selected.length === 0 ? (
            <span className="font-normal text-muted-foreground/50">{placeholder}</span>
          ) : (
            selected.map((item) => (
              <RemovablePill
                key={item}
                item={item}
                pillColorClass={pillColorClass}
                disabled={disabled}
                onRemove={(opt) => onChange(selected.filter((s) => s !== opt))}
              />
            ))
          )}
        </div>
        <ChevronDown
          className={`h-4 w-4 shrink-0 stroke-[2.5] text-ink transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {isOpen ? (
        <MultiSelectListbox
          label={label}
          options={options}
          selected={selected}
          emptyMessage={emptyMessage}
          onToggle={toggleOption}
        />
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs font-bold text-coral">
          {error}
        </p>
      ) : null}
    </div>
  );
}

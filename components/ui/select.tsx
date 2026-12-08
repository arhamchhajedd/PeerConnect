"use client";

/**
 * Searchable sticker-styled single-select listbox with keyboard Escape and outside-click dismissal.
 */

import { Check, ChevronDown, Search } from "lucide-react";
import {
  useCallback,
  useRef,
  useState,
  type ReactElement,
  type RefObject,
} from "react";

import { useDismissableLayer } from "@/hooks/use-dismissable-layer";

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

function getTriggerStateClasses(error: string | undefined, isOpen: boolean): string {
  if (error) {
    return "border-coral shadow-[3px_3px_0_#f26a7a]";
  }
  if (isOpen) {
    return "border-ink shadow-[3px_3px_0_#141414]";
  }
  return "border-ink hover:bg-cream/40";
}

function SelectOptionItem({
  option,
  isSelected,
  onSelect,
}: {
  option: string;
  isSelected: boolean;
  onSelect: (option: string) => void;
}): ReactElement {
  return (
    <li>
      <button
        type="button"
        role="option"
        aria-selected={isSelected}
        onClick={() => onSelect(option)}
        className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer ${
          isSelected ? "bg-lavender text-ink" : "text-ink hover:bg-cream"
        }`}
      >
        <span className="truncate">{option}</span>
        {isSelected ? <Check className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" /> : null}
      </button>
    </li>
  );
}

function SelectListbox({
  label,
  query,
  filtered,
  selectedValue,
  searchInputRef,
  onQueryChange,
  onSelect,
}: {
  label: string;
  query: string;
  filtered: readonly string[];
  selectedValue: string;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onQueryChange: (value: string) => void;
  onSelect: (option: string) => void;
}): ReactElement {
  return (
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
          onChange={(event) => onQueryChange(event.target.value)}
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
          filtered.map((option) => (
            <SelectOptionItem
              key={option}
              option={option}
              isSelected={selectedValue === option}
              onSelect={onSelect}
            />
          ))
        )}
      </ul>
    </div>
  );
}

function SelectTriggerButton({
  id,
  value,
  placeholder,
  disabled,
  isOpen,
  error,
  onToggle,
}: {
  id: string;
  value: string;
  placeholder: string;
  disabled: boolean;
  isOpen: boolean;
  error?: string;
  onToggle: () => void;
}): ReactElement {
  return (
    <button
      id={id}
      type="button"
      disabled={disabled}
      aria-haspopup="listbox"
      aria-expanded={isOpen}
      aria-describedby={error ? `${id}-error` : undefined}
      onClick={onToggle}
      className={`flex h-12 w-full items-center justify-between gap-2 rounded-2xl border-2 bg-surface px-4 text-left text-sm transition-all cursor-pointer disabled:cursor-not-allowed disabled:opacity-55 ${getTriggerStateClasses(error, isOpen)}`}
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
          isOpen ? "rotate-180" : ""
        }`}
      />
    </button>
  );
}

/**
 * Renders a searchable single-select dropdown bound to a hidden native form input.
 */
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
}: StickerSelectProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const closeMenu = useCallback(() => {
    setIsOpen(false);
    setQuery("");
  }, []);

  useDismissableLayer(containerRef, isOpen, closeMenu);

  const normalizedQuery = query.trim().toLowerCase();
  const filtered = normalizedQuery
    ? options.filter((opt) => opt.toLowerCase().includes(normalizedQuery))
    : options;

  function handleToggle(): void {
    if (disabled) {
      return;
    }
    setIsOpen((prev) => {
      const next = !prev;
      if (next) {
        setTimeout(() => searchInputRef.current?.focus(), 0);
      } else {
        setQuery("");
      }
      return next;
    });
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
      <SelectTriggerButton
        id={id}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        isOpen={isOpen}
        error={error}
        onToggle={handleToggle}
      />
      {isOpen ? (
        <SelectListbox
          label={label}
          query={query}
          filtered={filtered}
          selectedValue={value}
          searchInputRef={searchInputRef}
          onQueryChange={setQuery}
          onSelect={(option) => {
            onChange(option);
            closeMenu();
          }}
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

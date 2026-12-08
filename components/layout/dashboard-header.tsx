"use client";

import {
  ArrowLeftRight,
  ChevronDown,
  Home,
  LogOut,
  MessageCircle,
  UserRound,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { signOutAction } from "@/app/auth/actions";

interface DashboardHeaderProps {
  displayName: string;
  campusName: string;
  initials: string;
  avatarUrl?: string | null;
  activeTab?: "dashboard" | "swaps" | "messages" | "profile";
  incomingSwapsCount?: number;
}

export function DashboardHeader({
  displayName,
  campusName,
  initials,
  avatarUrl,
  activeTab = "dashboard",
  incomingSwapsCount = 0,
}: DashboardHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-ink bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-15 w-full max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
        {/* Left: Logo Only */}
        <Link
          href="/dashboard"
          className="group inline-flex min-w-0 shrink-0 items-center gap-2 text-base font-extrabold tracking-[-0.03em] text-ink sm:gap-2.5 sm:text-lg"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414] transition-transform group-hover:-rotate-6"
          >
            <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
          </span>
          <span className="truncate">PeerConnect</span>
        </Link>

        {/* Center (md+): Home, Swaps, Messages */}
        <nav
          aria-label="App navigation"
          className="hidden items-center gap-2 md:flex"
        >
          <Link
            href="/dashboard"
            aria-current={activeTab === "dashboard" ? "page" : undefined}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-colors ${
              activeTab === "dashboard"
                ? "border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
                : "text-muted-foreground hover:bg-cream hover:text-ink"
            }`}
          >
            <Home className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Home</span>
          </Link>

          <Link
            href="/swaps"
            aria-current={activeTab === "swaps" ? "page" : undefined}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-colors ${
              activeTab === "swaps"
                ? "border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
                : "text-muted-foreground hover:bg-cream hover:text-ink"
            }`}
          >
            <ArrowLeftRight className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Swaps</span>
            {incomingSwapsCount > 0 ? (
              <span className="ml-0.5 rounded-full border border-ink bg-coral px-1.5 font-mono text-[10px] font-extrabold text-ink">
                {incomingSwapsCount}
              </span>
            ) : null}
          </Link>

          <Link
            href="/messages"
            aria-current={activeTab === "messages" ? "page" : undefined}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-colors ${
              activeTab === "messages"
                ? "border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
                : "text-muted-foreground hover:bg-cream hover:text-ink"
            }`}
          >
            <MessageCircle className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Messages</span>
          </Link>
        </nav>

        {/* Right: Profile Avatar Dropdown (Profile + Log out) */}
        <div ref={menuRef} className="relative shrink-0">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Open account menu"
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-background p-1 pr-2.5 transition-all cursor-pointer ${
              menuOpen || activeTab === "profile"
                ? "bg-cream shadow-[2px_2px_0_#141414]"
                : "hover:bg-cream"
            }`}
          >
            <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-mustard text-xs font-extrabold text-ink">
              {avatarUrl ? (
                <Image
                  src={avatarUrl}
                  alt={displayName}
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 stroke-[2.5] text-ink transition-transform ${
                menuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {menuOpen ? (
            <div
              role="menu"
              aria-label="Account options"
              className="absolute right-0 z-50 mt-2 w-56 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[20px] border-2 border-ink bg-surface shadow-[4px_4px_0_#141414]"
            >
              <div className="border-b-2 border-ink/10 bg-cream px-4 py-3">
                <p className="truncate text-sm font-extrabold text-ink">
                  {displayName}
                </p>
                <p className="truncate text-[11px] font-semibold text-muted-foreground">
                  {campusName}
                </p>
              </div>

              <div className="space-y-1 p-2">
                <Link
                  href="/profile"
                  role="menuitem"
                  onClick={() => setMenuOpen(false)}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${
                    activeTab === "profile"
                      ? "bg-lavender text-ink"
                      : "text-ink hover:bg-cream"
                  }`}
                >
                  <UserRound className="h-4 w-4 stroke-[2.5]" />
                  <span>Profile</span>
                </Link>

                <form action={signOutAction}>
                  <button
                    type="submit"
                    role="menuitem"
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-extrabold text-ink transition-colors hover:bg-coral-soft cursor-pointer"
                  >
                    <LogOut className="h-4 w-4 stroke-[2.5]" />
                    <span>Log out</span>
                  </button>
                </form>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Mobile Navigation Strip (< md): Full-width 3-tab grid, zero horizontal scroll */}
      <nav
        aria-label="Mobile navigation"
        className="grid grid-cols-3 gap-1.5 border-t-2 border-ink/10 bg-surface px-3 py-2 md:hidden"
      >
        <Link
          href="/dashboard"
          aria-current={activeTab === "dashboard" ? "page" : undefined}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-extrabold transition-colors ${
            activeTab === "dashboard"
              ? "border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
              : "text-muted-foreground hover:bg-cream hover:text-ink"
          }`}
        >
          <Home className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
          <span className="truncate">Home</span>
        </Link>

        <Link
          href="/swaps"
          aria-current={activeTab === "swaps" ? "page" : undefined}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-extrabold transition-colors ${
            activeTab === "swaps"
              ? "border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
              : "text-muted-foreground hover:bg-cream hover:text-ink"
          }`}
        >
          <ArrowLeftRight className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
          <span className="truncate">Swaps</span>
          {incomingSwapsCount > 0 ? (
            <span className="shrink-0 rounded-full border border-ink bg-coral px-1.5 font-mono text-[10px] font-extrabold text-ink">
              {incomingSwapsCount}
            </span>
          ) : null}
        </Link>

        <Link
          href="/messages"
          aria-current={activeTab === "messages" ? "page" : undefined}
          className={`inline-flex h-9 items-center justify-center gap-1.5 rounded-full px-2 text-xs font-extrabold transition-colors ${
            activeTab === "messages"
              ? "border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
              : "text-muted-foreground hover:bg-cream hover:text-ink"
          }`}
        >
          <MessageCircle className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
          <span className="truncate">Messages</span>
        </Link>
      </nav>
    </header>
  );
}

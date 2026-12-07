import {
  ArrowLeftRight,
  Compass,
  GraduationCap,
  LogOut,
  UserRound,
} from "lucide-react";
import Link from "next/link";

import { signOutAction } from "@/app/auth/actions";

interface DashboardHeaderProps {
  displayName: string;
  campusName: string;
  initials: string;
  avatarUrl?: string | null;
  activeTab?: "dashboard" | "swaps" | "profile";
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
  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: App Brand + Campus Pill */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/dashboard"
            className="group inline-flex shrink-0 items-center gap-2.5 text-base font-extrabold tracking-[-0.03em] text-ink sm:text-lg"
          >
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-[12px] border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414] transition-transform group-hover:-rotate-6"
            >
              <ArrowLeftRight className="h-4 w-4 stroke-[2.5]" />
            </span>
            <span>PeerConnect</span>
          </Link>

          <span className="hidden items-center gap-1.5 truncate rounded-full border-2 border-ink bg-cream px-3 py-1 text-xs font-extrabold text-ink md:inline-flex">
            <GraduationCap className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
            <span className="max-w-[180px] truncate">{campusName}</span>
          </span>
        </div>

        {/* Center: App Navigation */}
        <nav
          aria-label="Dashboard navigation"
          className="hidden items-center gap-2 sm:flex"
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
            <Compass className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Explore peers</span>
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
              <span className="ml-0.5 rounded-full border border-ink bg-coral px-1.5 py-0.2 font-mono text-[10px] font-extrabold text-white">
                {incomingSwapsCount}
              </span>
            ) : null}
          </Link>
          <Link
            href="/profile"
            aria-current={activeTab === "profile" ? "page" : undefined}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-xs font-extrabold transition-colors ${
              activeTab === "profile"
                ? "border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
                : "text-muted-foreground hover:bg-cream hover:text-ink"
            }`}
          >
            <UserRound className="h-3.5 w-3.5 stroke-[2.5]" />
            <span>Profile</span>
          </Link>
        </nav>

        {/* Right: Clickable User Pill + Log out */}
        <div className="flex shrink-0 items-center gap-2.5">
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
              <span className="ml-0.5 rounded-full border border-ink bg-coral px-1.5 py-0.2 font-mono text-[10px] font-extrabold text-white">
                {incomingSwapsCount}
              </span>
            ) : null}
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-background py-1 pr-3 pl-1 transition-colors hover:bg-cream"
          >
            <span className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-mustard text-[11px] font-extrabold text-ink">
              {avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                initials
              )}
            </span>
            <span className="hidden max-w-[130px] truncate text-xs font-extrabold text-ink lg:inline">
              {displayName}
            </span>
          </Link>

          <form action={signOutAction}>
            <button
              type="submit"
              className="sticker-pill inline-flex h-9 items-center gap-1.5 bg-surface px-3.5 text-xs font-extrabold text-ink cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 stroke-[2.5]" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}

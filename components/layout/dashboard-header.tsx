"use client";

/**
 * Sticky authenticated app header with desktop navigation, mobile tab strip,
 * and accessible account dropdown menu.
 */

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
import { useCallback, useRef, useState, type ReactElement } from "react";

import { signOutAction } from "@/app/auth/actions";
import { useDismissableLayer } from "@/hooks/use-dismissable-layer";

const AVATAR_IMAGE_SIZE = 36;

type ActiveHeaderTab = "dashboard" | "swaps" | "messages" | "profile";

interface DashboardHeaderProps {
  displayName: string;
  campusName: string;
  initials: string;
  avatarUrl?: string | null;
  activeTab?: ActiveHeaderTab;
  incomingSwapsCount?: number;
}

const NAV_ITEMS = [
  { key: "dashboard" as const, href: "/dashboard", label: "Home", icon: Home },
  {
    key: "swaps" as const,
    href: "/swaps",
    label: "Swaps",
    icon: ArrowLeftRight,
  },
  {
    key: "messages" as const,
    href: "/messages",
    label: "Messages",
    icon: MessageCircle,
  },
];

function NavLinks({
  activeTab,
  incomingSwapsCount,
  isMobile,
}: {
  activeTab: ActiveHeaderTab;
  incomingSwapsCount: number;
  isMobile: boolean;
}): ReactElement {
  return (
    <>
      {NAV_ITEMS.map(({ key, href, label, icon: Icon }) => {
        const isActive = activeTab === key;
        const sizeClass = isMobile ? "justify-center px-2" : "px-4";
        const stateClass = isActive
          ? "border-2 border-ink bg-lavender text-ink shadow-[2px_2px_0_#141414]"
          : "text-muted-foreground hover:bg-cream hover:text-ink";

        return (
          <Link
            key={key}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full text-xs font-extrabold transition-colors ${sizeClass} ${stateClass}`}
          >
            <Icon className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
            <span className={isMobile ? "truncate" : undefined}>{label}</span>
            {key === "swaps" && incomingSwapsCount > 0 ? (
              <span
                className={`${isMobile ? "shrink-0" : "ml-0.5"} rounded-full border border-ink bg-coral px-1.5 font-mono text-[10px] font-extrabold text-ink`}
              >
                {incomingSwapsCount}
              </span>
            ) : null}
          </Link>
        );
      })}
    </>
  );
}

function AccountMenu({
  displayName,
  campusName,
  activeTab,
  onClose,
}: {
  displayName: string;
  campusName: string;
  activeTab: ActiveHeaderTab;
  onClose: () => void;
}): ReactElement {
  const profileLinkClass =
    activeTab === "profile" ? "bg-lavender text-ink" : "text-ink hover:bg-cream";

  return (
    <div
      role="menu"
      aria-label="Account options"
      className="absolute right-0 z-50 mt-2 w-56 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[20px] border-2 border-ink bg-surface shadow-[4px_4px_0_#141414]"
    >
      <div className="border-b-2 border-ink/10 bg-cream px-4 py-3">
        <p className="truncate text-sm font-extrabold text-ink">{displayName}</p>
        <p className="truncate text-[11px] font-semibold text-muted-foreground">
          {campusName}
        </p>
      </div>
      <div className="space-y-1 p-2">
        <Link
          href="/profile"
          role="menuitem"
          onClick={onClose}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-extrabold transition-colors ${profileLinkClass}`}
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
  );
}

function AccountAvatarButton({
  displayName,
  initials,
  avatarUrl,
  isMenuOpen,
  isProfileActive,
  onToggle,
}: {
  displayName: string;
  initials: string;
  avatarUrl?: string | null;
  isMenuOpen: boolean;
  isProfileActive: boolean;
  onToggle: () => void;
}): ReactElement {
  const activeClass =
    isMenuOpen || isProfileActive
      ? "bg-cream shadow-[2px_2px_0_#141414]"
      : "hover:bg-cream";

  return (
    <button
      type="button"
      aria-haspopup="menu"
      aria-expanded={isMenuOpen}
      aria-label="Open account menu"
      onClick={onToggle}
      className={`inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-background p-1 pr-2.5 transition-all cursor-pointer ${activeClass}`}
    >
      <span className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full border-2 border-ink bg-mustard text-xs font-extrabold text-ink">
        {avatarUrl ? (
          <Image
            src={avatarUrl}
            alt={displayName}
            width={AVATAR_IMAGE_SIZE}
            height={AVATAR_IMAGE_SIZE}
            className="h-full w-full object-cover"
          />
        ) : (
          initials
        )}
      </span>
      <ChevronDown
        className={`h-3.5 w-3.5 stroke-[2.5] text-ink transition-transform ${isMenuOpen ? "rotate-180" : ""}`}
      />
    </button>
  );
}

/**
 * Renders the top navigation bar shared across all authenticated PeerConnect routes.
 */
export function DashboardHeader({
  displayName,
  campusName,
  initials,
  avatarUrl,
  activeTab = "dashboard",
  incomingSwapsCount = 0,
}: DashboardHeaderProps): ReactElement {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const closeMenu = useCallback(() => setIsMenuOpen(false), []);

  useDismissableLayer(menuRef, isMenuOpen, closeMenu);

  return (
    <header className="sticky top-0 z-40 w-full border-b-2 border-ink bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-15 w-full max-w-7xl items-center justify-between gap-2 px-3 sm:h-16 sm:gap-4 sm:px-6 lg:px-8">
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

        <nav aria-label="App navigation" className="hidden items-center gap-2 md:flex">
          <NavLinks
            activeTab={activeTab}
            incomingSwapsCount={incomingSwapsCount}
            isMobile={false}
          />
        </nav>

        <div ref={menuRef} className="relative shrink-0">
          <AccountAvatarButton
            displayName={displayName}
            initials={initials}
            avatarUrl={avatarUrl}
            isMenuOpen={isMenuOpen}
            isProfileActive={activeTab === "profile"}
            onToggle={() => setIsMenuOpen((prev) => !prev)}
          />
          {isMenuOpen ? (
            <AccountMenu
              displayName={displayName}
              campusName={campusName}
              activeTab={activeTab}
              onClose={closeMenu}
            />
          ) : null}
        </div>
      </div>

      <nav
        aria-label="Mobile navigation"
        className="grid grid-cols-3 gap-1.5 border-t-2 border-ink/10 bg-surface px-3 py-2 md:hidden"
      >
        <NavLinks
          activeTab={activeTab}
          incomingSwapsCount={incomingSwapsCount}
          isMobile
        />
      </nav>
    </header>
  );
}

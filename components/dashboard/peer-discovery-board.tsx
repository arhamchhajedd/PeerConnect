"use client";

import {
  ArrowLeftRight,
  Atom,
  BookOpen,
  Briefcase,
  Calculator,
  Check,
  Code2,
  Globe,
  GraduationCap,
  Loader2,
  Mic,
  Palette,
  RefreshCw,
  Search,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";

import { updatePeerPreferenceAction } from "@/app/dashboard/actions";
import { RequestSwapModal } from "@/components/swaps/request-swap-modal";
import {
  DASHBOARD_CATEGORIES,
  inferSkillCategory,
  type DashboardCategoryFilter,
} from "@/lib/skills/categories";
import type {
  CampusPeerItem,
  PreferredPeerGender,
  SkillType,
  SwapStatus,
  SwapUsageLimits,
  UserSkill,
} from "@/types/database";

type DashboardMode = "learn" | "teach";

const PAGE_SIZE = 12;

const CATEGORY_ICONS: Record<
  DashboardCategoryFilter,
  React.ComponentType<{ className?: string }>
> = {
  All: Sparkles,
  Coding: Code2,
  Maths: Calculator,
  English: BookOpen,
  Science: Atom,
  Design: Palette,
  Communication: Mic,
  Business: Briefcase,
  Languages: Globe,
  Other: Shapes,
};

const AVATAR_COLORS = [
  "bg-lavender text-ink",
  "bg-mustard text-ink",
  "bg-coral text-ink",
  "bg-teal text-white",
  "bg-peach text-ink",
] as const;

const PREFERENCE_OPTIONS: {
  value: PreferredPeerGender;
  label: string;
  description: string;
}[] = [
  {
    value: "all",
    label: "Everyone",
    description: "Show all students",
  },
  {
    value: "female",
    label: "Female students only",
    description: "Safety filter: female peers only",
  },
  {
    value: "male",
    label: "Male students only",
    description: "Safety filter: male peers only",
  },
];

function getAvatarStyle(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface FeedState {
  items: CampusPeerItem[];
  hasMore: boolean;
  nextOffset: number;
  loadingInitial: boolean;
  loadingMore: boolean;
  error: string | null;
}

interface PeerDiscoveryBoardProps {
  displayName: string;
  campusName: string;
  hasIdCard: boolean;
  myTeachSkills: UserSkill[];
  myLearnSkills: UserSkill[];
  initialPreferredGender: PreferredPeerGender;
  initialSwapLimits: SwapUsageLimits;
  initialPeerSwapStatuses: Record<string, SwapStatus>;
  initialLearnItems: CampusPeerItem[];
  initialLearnHasMore: boolean;
  initialTeachItems: CampusPeerItem[];
  initialTeachHasMore: boolean;
  initialError?: string | null;
}

export function PeerDiscoveryBoard({
  displayName,
  campusName,
  hasIdCard,
  myTeachSkills,
  myLearnSkills,
  initialPreferredGender,
  initialSwapLimits,
  initialPeerSwapStatuses,
  initialLearnItems,
  initialLearnHasMore,
  initialTeachItems,
  initialTeachHasMore,
  initialError = null,
}: PeerDiscoveryBoardProps) {
  // "learn" mode = I want to learn -> show peers who CAN TEACH ("teach" feed)
  // "teach" mode = I want to teach -> show peers who WANT TO LEARN ("learn" feed)
  const [mode, setMode] = useState<DashboardMode>("learn");
  const [selectedCategory, setSelectedCategory] =
    useState<DashboardCategoryFilter>("All");
  const [selectedScope, setSelectedScope] = useState<"all" | "campus">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [preferredGender, setPreferredGender] = useState<PreferredPeerGender>(
    initialPreferredGender
  );
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [prefError, setPrefError] = useState<string | null>(null);
  const [isUpdatingPref, startPrefTransition] = useTransition();
  const [activeSwapPeer, setActiveSwapPeer] = useState<CampusPeerItem | null>(
    null
  );
  const [swapLimits, setSwapLimits] =
    useState<SwapUsageLimits>(initialSwapLimits);
  const [peerSwapStatuses, setPeerSwapStatuses] = useState<
    Record<string, SwapStatus>
  >(initialPeerSwapStatuses);

  const [teachFeed, setTeachFeed] = useState<FeedState>({
    items: initialTeachItems,
    hasMore: initialTeachHasMore,
    nextOffset: initialTeachItems.length,
    loadingInitial: false,
    loadingMore: false,
    error: initialError,
  });

  const [learnFeed, setLearnFeed] = useState<FeedState>({
    items: initialLearnItems,
    hasMore: initialLearnHasMore,
    nextOffset: initialLearnItems.length,
    loadingInitial: false,
    loadingMore: false,
    error: initialError,
  });

  const abortRef = useRef<AbortController | null>(null);
  const settingsRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const isLearningMode = mode === "learn";
  const activeFeedType: SkillType = isLearningMode ? "teach" : "learn";
  const activeFeed = isLearningMode ? teachFeed : learnFeed;

  // Sets of user's own normalized skill names for real Smart Match detection
  const myLearnSkillSet = useMemo(
    () => new Set(myLearnSkills.map((s) => s.skill_name.trim().toLowerCase())),
    [myLearnSkills]
  );
  const myTeachSkillSet = useMemo(
    () => new Set(myTeachSkills.map((s) => s.skill_name.trim().toLowerCase())),
    [myTeachSkills]
  );

  // Close settings popover on outside click / Escape
  useEffect(() => {
    if (!settingsOpen) return;
    function handleOutside(event: MouseEvent) {
      if (
        settingsRef.current &&
        !settingsRef.current.contains(event.target as Node)
      ) {
        setSettingsOpen(false);
      }
    }
    function handleEsc(event: KeyboardEvent) {
      if (event.key === "Escape") setSettingsOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, [settingsOpen]);

  const fetchFeed = useCallback(
    async (
      type: SkillType,
      category: DashboardCategoryFilter,
      scope: "all" | "campus",
      offset: number,
      append: boolean,
      signal?: AbortSignal
    ) => {
      const setState = type === "teach" ? setTeachFeed : setLearnFeed;

      setState((prev) => ({
        ...prev,
        loadingInitial: !append,
        loadingMore: append,
        error: null,
      }));

      try {
        const params = new URLSearchParams({
          type,
          category,
          scope,
          offset: String(offset),
          limit: String(PAGE_SIZE),
        });

        const res = await fetch(`/api/peers?${params.toString()}`, {
          method: "GET",
          signal,
        });

        if (!res.ok) {
          const payload = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          throw new Error(payload?.error ?? "Unable to load students.");
        }

        const data = (await res.json()) as {
          items: CampusPeerItem[];
          hasMore: boolean;
          nextOffset: number;
        };

        setState((prev) => ({
          items: append
            ? [
                ...prev.items,
                ...data.items.filter(
                  (incoming) =>
                    !prev.items.some(
                      (existing) => existing.user_id === incoming.user_id
                    )
                ),
              ]
            : data.items,
          hasMore: data.hasMore,
          nextOffset: data.nextOffset,
          loadingInitial: false,
          loadingMore: false,
          error: null,
        }));
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        const message =
          err instanceof Error ? err.message : "Unable to load students.";
        setState((prev) => ({
          ...prev,
          loadingInitial: false,
          loadingMore: false,
          error: message,
        }));
      }
    },
    []
  );

  const refreshBothFeeds = useCallback(
    (category: DashboardCategoryFilter, scope: "all" | "campus") => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      void Promise.all([
        fetchFeed("teach", category, scope, 0, false, controller.signal),
        fetchFeed("learn", category, scope, 0, false, controller.signal),
      ]);
    },
    [fetchFeed]
  );

  function handleSelectCategory(category: DashboardCategoryFilter) {
    if (category === selectedCategory) return;
    setSelectedCategory(category);
    refreshBothFeeds(category, selectedScope);
  }

  function handleSelectScope(scope: "all" | "campus") {
    if (scope === selectedScope) return;
    setSelectedScope(scope);
    refreshBothFeeds(selectedCategory, scope);
  }

  function handleSelectPreferredGender(nextPref: PreferredPeerGender) {
    if (nextPref === preferredGender) {
      setSettingsOpen(false);
      return;
    }
    setPrefError(null);

    startPrefTransition(async () => {
      const result = await updatePeerPreferenceAction(nextPref);
      if (result.status === "error") {
        setPrefError(result.message ?? "Could not save safety preference.");
        return;
      }

      setPreferredGender(nextPref);
      setSettingsOpen(false);
      refreshBothFeeds(selectedCategory, selectedScope);
    });
  }

  const handleLoadMore = useCallback(() => {
    if (activeFeed.loadingMore || !activeFeed.hasMore) return;
    void fetchFeed(
      activeFeedType,
      selectedCategory,
      selectedScope,
      activeFeed.nextOffset,
      true
    );
  }, [
    fetchFeed,
    activeFeedType,
    selectedCategory,
    selectedScope,
    activeFeed.loadingMore,
    activeFeed.hasMore,
    activeFeed.nextOffset,
  ]);

  // Full-page infinite scroll observer
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (
      !sentinel ||
      !activeFeed.hasMore ||
      activeFeed.loadingInitial ||
      activeFeed.loadingMore ||
      activeFeed.error
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          handleLoadMore();
        }
      },
      { rootMargin: "200px", threshold: 0.1 }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    activeFeed.hasMore,
    activeFeed.loadingInitial,
    activeFeed.loadingMore,
    activeFeed.error,
    handleLoadMore,
  ]);

  // Filter visible cards by search query and sort real skill matches first
  const visiblePeers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchSet = isLearningMode ? myLearnSkillSet : myTeachSkillSet;

    const filtered = q
      ? activeFeed.items.filter((peer) => {
          const skillsText = (peer.skills ?? [])
            .map((s) => `${s.skill_name} ${s.category}`)
            .join(" ")
            .toLowerCase();
          return (
            peer.display_name.toLowerCase().includes(q) ||
            (peer.department ?? "").toLowerCase().includes(q) ||
            peer.campus_name.toLowerCase().includes(q) ||
            skillsText.includes(q)
          );
        })
      : activeFeed.items;

    return [...filtered].sort((a, b) => {
      const aMatch = (a.skills ?? []).some((s) =>
        matchSet.has(s.skill_name.trim().toLowerCase())
      );
      const bMatch = (b.skills ?? []).some((s) =>
        matchSet.has(s.skill_name.trim().toLowerCase())
      );
      if (aMatch === bMatch) return 0;
      return aMatch ? -1 : 1;
    });
  }, [
    activeFeed.items,
    searchQuery,
    isLearningMode,
    myLearnSkillSet,
    myTeachSkillSet,
  ]);

  const userActiveSkills = isLearningMode ? myLearnSkills : myTeachSkills;

  return (
    <div className="space-y-7">
      {/* Mode Switcher + Mode-Themed Hero Banner */}
      <section
        aria-label="Dashboard mode and overview"
        className={`sticker-card overflow-hidden transition-colors duration-200 ${
          isLearningMode ? "bg-teal-soft" : "bg-peach"
        }`}
      >
        <div className="p-5 sm:p-7">
          {/* Top Row: Mode Switcher + Status Badges */}
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            {/* Tactile Mode Switcher */}
            <div
              role="tablist"
              aria-label="Switch dashboard mode between Learning and Teaching"
              className="inline-grid w-full grid-cols-2 gap-1.5 rounded-full border-2 border-ink bg-surface p-1.5 shadow-[3px_3px_0_#141414] sm:w-auto"
            >
              <button
                type="button"
                role="tab"
                id="tab-learning-mode"
                aria-selected={isLearningMode}
                aria-controls="peer-feed-panel"
                onClick={() => setMode("learn")}
                className={`inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-extrabold transition-all cursor-pointer sm:gap-2 sm:px-5 sm:text-sm ${
                  isLearningMode
                    ? "border-2 border-ink bg-teal text-white shadow-[2px_2px_0_#141414]"
                    : "text-muted-foreground hover:text-ink"
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0 stroke-[2.5]" />
                <span className="truncate">Learning mode</span>
              </button>

              <button
                type="button"
                role="tab"
                id="tab-teaching-mode"
                aria-selected={!isLearningMode}
                aria-controls="peer-feed-panel"
                onClick={() => setMode("teach")}
                className={`inline-flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-extrabold transition-all cursor-pointer sm:gap-2 sm:px-5 sm:text-sm ${
                  !isLearningMode
                    ? "border-2 border-ink bg-coral text-ink shadow-[2px_2px_0_#141414]"
                    : "text-muted-foreground hover:text-ink"
                }`}
              >
                <Sparkles className="h-4 w-4 shrink-0 stroke-[2.5]" />
                <span className="truncate">Teaching mode</span>
              </button>
            </div>

            {/* Campus & Verification Badges */}
            <div className="flex max-w-full flex-wrap items-center gap-2">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border-2 border-ink bg-surface px-3.5 py-1 text-xs font-extrabold text-ink">
                <GraduationCap className="h-3.5 w-3.5 shrink-0 stroke-[2.5]" />
                <span className="truncate">{campusName}</span>
              </span>
              {hasIdCard ? (
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-mint px-3 py-1 text-xs font-extrabold text-ink">
                  <ShieldCheck className="h-3.5 w-3.5 stroke-[2.5]" />
                  ID uploaded
                </span>
              ) : null}
              {preferredGender !== "all" ? (
                <span className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-cream px-3 py-1 text-xs font-extrabold text-ink">
                  <ShieldCheck className="h-3.5 w-3.5 stroke-[2.5] text-teal" />
                  {preferredGender === "female" ? "Female only" : "Male only"}
                </span>
              ) : null}
            </div>
          </div>

          {/* Mode Headline + Personal Quick-Filter Skills */}
          <div className="mt-6 grid items-end gap-6 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-7">
              <p className="font-mono text-[11px] font-extrabold uppercase tracking-[0.12em] text-ink/75">
                {isLearningMode
                  ? `Learning hub · Hey ${displayName}`
                  : `Teaching hub · Hey ${displayName}`}
              </p>
              <h1 className="text-2xl font-extrabold tracking-[-0.03em] text-ink sm:text-3xl lg:text-4xl">
                {isLearningMode
                  ? "Find a peer who can teach you"
                  : "Help a peer learn what you know"}
              </h1>
              <p className="max-w-xl text-sm font-semibold text-ink/80">
                {isLearningMode
                  ? "Showing students who can teach skills you want to master — free on campus."
                  : "Showing students looking for help in subjects you are confident teaching."}
              </p>
            </div>

            {/* Your Relevant Skills for Current Mode */}
            <div className="rounded-[22px] border-2 border-ink bg-surface p-4 shadow-[3px_3px_0_#141414] lg:col-span-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-extrabold uppercase tracking-[0.06em] text-muted-foreground">
                  {isLearningMode
                    ? "Your learning goals"
                    : "Your teaching strengths"}
                </span>
                <Link
                  href="/profile"
                  className="text-[11px] font-extrabold text-ink underline underline-offset-4"
                >
                  Edit skills
                </Link>
              </div>
              {userActiveSkills.length === 0 ? (
                <p className="mt-2 text-xs font-medium text-muted-foreground">
                  Add skills in your profile to highlight smart matches.
                </p>
              ) : (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {userActiveSkills.map((skill) => (
                    <button
                      key={skill.id}
                      type="button"
                      onClick={() =>
                        handleSelectCategory(
                          skill.category ?? inferSkillCategory(skill.skill_name)
                        )
                      }
                      title={`Filter by ${skill.category ?? inferSkillCategory(skill.skill_name)}`}
                      className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold text-ink transition-transform hover:-translate-y-0.5 cursor-pointer ${
                        isLearningMode ? "bg-peach" : "bg-teal-soft"
                      }`}
                    >
                      {skill.skill_name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Filter Toolbar: Search + Scope + Safety Preferences + Categories */}
      <section aria-label="Filter and search controls" className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 md:max-w-md">
            <label htmlFor="dashboard-peer-search" className="sr-only">
              Search students by name, skill, or department
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 stroke-[2.5] text-muted-foreground"
            />
            <input
              id="dashboard-peer-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                isLearningMode
                  ? "Search teachers by skill, name, or major..."
                  : "Search learners by skill, name, or major..."
              }
              className="h-11 w-full rounded-full border-2 border-ink bg-surface pr-10 pl-11 text-sm font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/55 focus:shadow-[3px_3px_0_#141414]"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => setSearchQuery("")}
                className="absolute top-1/2 right-3 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full bg-surface-muted text-ink hover:bg-coral-soft cursor-pointer"
              >
                <X className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
            ) : null}
          </div>

          {/* Scope Toggle + Safety Preferences */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 rounded-full border-2 border-ink bg-surface p-1">
              <button
                type="button"
                aria-pressed={selectedScope === "all"}
                onClick={() => handleSelectScope("all")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  selectedScope === "all"
                    ? "bg-charcoal text-white"
                    : "text-muted-foreground hover:text-ink"
                }`}
              >
                All campuses
              </button>
              <button
                type="button"
                aria-pressed={selectedScope === "campus"}
                onClick={() => handleSelectScope("campus")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold transition-colors cursor-pointer ${
                  selectedScope === "campus"
                    ? "bg-charcoal text-white"
                    : "text-muted-foreground hover:text-ink"
                }`}
              >
                My campus
              </button>
            </div>

            {/* Safety Preferences Popover */}
            <div ref={settingsRef} className="relative">
              <button
                type="button"
                aria-expanded={settingsOpen}
                aria-haspopup="menu"
                onClick={() => {
                  setPrefError(null);
                  setSettingsOpen((prev) => !prev);
                }}
                className={`sticker-pill inline-flex h-10 items-center gap-2 px-4 text-xs font-extrabold cursor-pointer ${
                  preferredGender !== "all"
                    ? "bg-mint text-ink"
                    : "bg-surface text-ink"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>Safety preferences</span>
              </button>

              {settingsOpen ? (
                <div
                  role="menu"
                  aria-label="Safety and peer visibility preferences"
                  className="absolute right-0 z-50 mt-2 w-72 overflow-hidden rounded-[22px] border-2 border-ink bg-surface shadow-[4px_4px_0_#141414]"
                >
                  <div className="border-b-2 border-ink/15 bg-cream px-4 py-3">
                    <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-ink">
                      <ShieldCheck className="h-4 w-4 stroke-[2.5] text-teal" />
                      Safety preferences
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-muted-foreground">
                      Choose which students appear on your dashboard.
                    </p>
                  </div>

                  <div className="space-y-1.5 p-2.5">
                    {prefError ? (
                      <p
                        role="alert"
                        className="rounded-xl border border-coral bg-coral-soft px-3 py-2 text-[11px] font-bold text-ink"
                      >
                        {prefError}
                      </p>
                    ) : null}

                    {PREFERENCE_OPTIONS.map((option) => {
                      const active = preferredGender === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="menuitemradio"
                          aria-checked={active}
                          disabled={isUpdatingPref}
                          onClick={() =>
                            handleSelectPreferredGender(option.value)
                          }
                          className={`flex w-full items-center justify-between gap-2 rounded-2xl border-2 px-3 py-2.5 text-left transition-colors cursor-pointer disabled:opacity-55 ${
                            active
                              ? "border-ink bg-lavender text-ink"
                              : "border-transparent bg-surface text-ink hover:bg-cream/70"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-extrabold">
                              {option.label}
                            </p>
                            <p className="text-[11px] font-medium opacity-75">
                              {option.description}
                            </p>
                          </div>
                          {active ? (
                            <Check className="h-4 w-4 shrink-0 stroke-[2.5]" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Category Pill Strip */}
        <div
          role="tablist"
          aria-label="Filter by skill category"
          className="flex snap-x snap-mandatory gap-2.5 overflow-x-auto pb-2"
        >
          {DASHBOARD_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category];
            const isActive = selectedCategory === category;

            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCategory(category)}
                className={`sticker-pill snap-start inline-flex shrink-0 items-center gap-2 px-4 py-2 text-xs font-extrabold cursor-pointer ${
                  isActive
                    ? isLearningMode
                      ? "bg-teal text-white"
                      : "bg-coral text-ink"
                    : "bg-surface text-ink hover:bg-cream"
                }`}
              >
                <Icon className="h-3.5 w-3.5 stroke-[2.5]" />
                <span>{category}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Active Mode Peer Grid */}
      <section
        id="peer-feed-panel"
        role="tabpanel"
        aria-labelledby={
          isLearningMode ? "tab-learning-mode" : "tab-teaching-mode"
        }
        aria-live="polite"
        className="space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-9 w-9 items-center justify-center rounded-[12px] border-2 border-ink shadow-[2px_2px_0_#141414] ${
                isLearningMode
                  ? "bg-teal text-white"
                  : "bg-coral text-ink"
              }`}
            >
              <Users className="h-4 w-4 stroke-[2.5]" />
            </span>
            <div>
              <h2 className="text-lg font-extrabold tracking-[-0.02em] text-ink">
                {isLearningMode
                  ? "Students who can teach you"
                  : "Students looking to learn"}
              </h2>
              <p className="text-xs font-semibold text-muted-foreground">
                {selectedCategory === "All"
                  ? "Showing all categories"
                  : `Filtered by ${selectedCategory}`}{" "}
                · {selectedScope === "campus" ? campusName : "All campuses"}
              </p>
            </div>
          </div>

          <span className="rounded-full border-2 border-ink bg-surface px-3.5 py-1 font-mono text-xs font-extrabold text-ink">
            {visiblePeers.length}
            {activeFeed.hasMore ? "+" : ""} students
          </span>
        </div>

        {/* Loading Skeletons */}
        {activeFeed.loadingInitial ? (
          <div
            aria-busy="true"
            aria-label="Loading students"
            className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3"
          >
            {[0, 1, 2, 3, 4, 5].map((idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-[26px] border-2 border-ink/20 bg-surface p-5"
              >
                <div className="flex items-center gap-3.5">
                  <div className="h-14 w-14 rounded-[18px] bg-ink/10" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 w-32 rounded-full bg-ink/10" />
                    <div className="h-3 w-44 rounded-full bg-ink/10" />
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <div className="h-7 w-24 rounded-full bg-ink/10" />
                  <div className="h-7 w-20 rounded-full bg-ink/10" />
                </div>
              </div>
            ))}
          </div>
        ) : activeFeed.error && activeFeed.items.length === 0 ? (
          <div
            role="alert"
            className="sticker-card-sm flex flex-col items-center justify-center bg-coral-soft/60 px-6 py-12 text-center"
          >
            <p className="text-sm font-extrabold text-ink">{activeFeed.error}</p>
            <button
              type="button"
              onClick={() =>
                void fetchFeed(
                  activeFeedType,
                  selectedCategory,
                  selectedScope,
                  0,
                  false
                )
              }
              className="sticker-pill mt-4 inline-flex h-10 items-center gap-2 bg-surface px-5 text-xs font-extrabold text-ink cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5 stroke-[2.5]" />
              <span>Retry</span>
            </button>
          </div>
        ) : visiblePeers.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[28px] border-2 border-dashed border-ink/35 bg-surface px-6 py-16 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-[18px] border-2 border-ink bg-cream text-ink shadow-[2px_2px_0_#141414]">
              <GraduationCap className="h-7 w-7 stroke-[2.2]" />
            </span>
            <h3 className="mt-4 text-base font-extrabold text-ink">
              No students match this filter yet
            </h3>
            <p className="mt-1.5 max-w-md text-xs font-medium leading-relaxed text-muted-foreground">
              {searchQuery
                ? `No students matched "${searchQuery}". Try clearing your search or switching category.`
                : isLearningMode
                  ? "No peers are currently listed as teaching in this filter. Try switching to All categories or All campuses."
                  : "No peers are currently looking to learn in this filter. Try switching to All categories or All campuses."}
            </p>
            {selectedCategory !== "All" ||
            searchQuery ||
            selectedScope === "campus" ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("All");
                  setSelectedScope("all");
                  refreshBothFeeds("All", "all");
                }}
                className="sticker-pill mt-5 inline-flex h-10 items-center bg-cream px-5 text-xs font-extrabold text-ink cursor-pointer"
              >
                Reset filters
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visiblePeers.map((peer) => {
                const peerSkills = Array.isArray(peer.skills) ? peer.skills : [];
                const matchSet = isLearningMode
                  ? myLearnSkillSet
                  : myTeachSkillSet;
                const matchedSkill = peerSkills.find((s) =>
                  matchSet.has(s.skill_name.trim().toLowerCase())
                );

                return (
                  <article
                    key={peer.user_id}
                    className="sticker-card sticker-press flex flex-col justify-between overflow-hidden bg-surface"
                  >
                    <div className="p-5">
                      {/* Card Header — Clickable link to student's profile */}
                      <div className="flex items-start gap-3.5">
                        <Link
                          href={`/students/${peer.user_id}`}
                          className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-[18px] border-2 border-ink text-base font-extrabold shadow-[2px_2px_0_#141414] transition-transform hover:scale-105 ${getAvatarStyle(
                            peer.user_id
                          )}`}
                        >
                          {peer.avatar_url ? (
                            <Image
                              src={peer.avatar_url}
                              alt={peer.display_name}
                              width={52}
                              height={52}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(peer.display_name)
                          )}
                        </Link>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Link
                              href={`/students/${peer.user_id}`}
                              className="truncate text-base font-extrabold text-ink hover:underline"
                            >
                              {peer.display_name}
                            </Link>
                            {peer.has_id_card ? (
                              <span
                                title="College ID uploaded"
                                className="inline-flex items-center gap-0.5 rounded-full border border-ink bg-mint px-2 py-0.5 text-[10px] font-extrabold text-ink"
                              >
                                <ShieldCheck className="h-3 w-3 stroke-[2.5]" />
                                ID
                              </span>
                            ) : null}
                          </div>

                          <p className="mt-0.5 truncate text-xs font-bold text-muted-foreground">
                            {[
                              peer.department,
                              peer.year_of_study
                                ? `Year ${peer.year_of_study}`
                                : null,
                            ]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                          <p className="truncate text-[11px] font-semibold text-muted-foreground/80">
                            {peer.campus_name}
                          </p>
                        </div>
                      </div>

                      {/* Smart Match Banner if this peer directly matches user's own skills */}
                      {matchedSkill ? (
                        <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-cream px-3 py-1 text-[11px] font-extrabold text-ink">
                          <Sparkles className="h-3 w-3 stroke-[2.5]" />
                          <span>
                            {isLearningMode
                              ? `Teaches ${matchedSkill.skill_name} (your goal!)`
                              : `Wants to learn ${matchedSkill.skill_name}!`}
                          </span>
                        </div>
                      ) : null}

                      {/* Skills List */}
                      <div className="mt-4">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
                          {isLearningMode ? "Can teach" : "Wants to learn"}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {peerSkills.map((skill) => (
                            <span
                              key={skill.id}
                              className={`inline-flex items-center gap-1 rounded-full border-2 border-ink px-3 py-1 text-xs font-extrabold text-ink ${
                                isLearningMode ? "bg-teal-soft" : "bg-peach"
                              }`}
                            >
                              <span>{skill.skill_name}</span>
                              <span className="text-[10px] font-bold opacity-70">
                                · {skill.proficiency}
                              </span>
                            </span>
                          ))}
                        </div>
                      </div>

                      {peer.bio ? (
                        <p className="mt-3.5 line-clamp-2 text-xs font-medium leading-relaxed text-muted-foreground">
                          {peer.bio}
                        </p>
                      ) : null}
                    </div>

                    {/* Card Footer Strip with Request Swap Action */}
                    <div
                      className={`flex items-center justify-between gap-2 border-t-2 border-ink px-5 py-3 text-xs font-extrabold text-ink ${
                        isLearningMode ? "bg-teal-soft/60" : "bg-peach/60"
                      }`}
                    >
                      <span className="text-[11px] text-ink/75">
                        {peerSkills.length}{" "}
                        {peerSkills.length === 1 ? "skill" : "skills"}
                      </span>

                      {peerSwapStatuses[peer.user_id] === "pending" ? (
                        <Link
                          href="/swaps"
                          className="inline-flex h-8 items-center gap-1 rounded-full border-2 border-ink bg-cream px-3.5 text-[11px] font-extrabold text-ink"
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          <span>Pending</span>
                        </Link>
                      ) : peerSwapStatuses[peer.user_id] === "accepted" ? (
                        <Link
                          href="/swaps"
                          className="inline-flex h-8 items-center gap-1 rounded-full border-2 border-ink bg-mint px-3.5 text-[11px] font-extrabold text-ink"
                        >
                          <Check className="h-3.5 w-3.5 stroke-[2.5]" />
                          <span>Active swap</span>
                        </Link>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setActiveSwapPeer(peer)}
                          className="sticker-pill inline-flex h-8 items-center gap-1.5 bg-charcoal px-3.5 text-[11px] font-extrabold text-white cursor-pointer"
                        >
                          <ArrowLeftRight className="h-3 w-3 stroke-[2.5]" />
                          <span>Request swap</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Full-Page Infinite Scroll Sentinel */}
            <div ref={sentinelRef} className="pt-4 text-center">
              {activeFeed.loadingMore ? (
                <div className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-cream px-5 py-2 text-xs font-extrabold text-ink">
                  <Loader2 className="h-4 w-4 animate-spin stroke-[2.5]" />
                  <span>Loading more students...</span>
                </div>
              ) : activeFeed.error ? (
                <button
                  type="button"
                  onClick={handleLoadMore}
                  className="sticker-pill inline-flex h-10 items-center gap-2 bg-coral-soft px-5 text-xs font-extrabold text-ink cursor-pointer"
                >
                  <RefreshCw className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>Retry loading more</span>
                </button>
              ) : activeFeed.hasMore ? (
                <button
                  type="button"
                  onClick={handleLoadMore}
                  className="sticker-pill inline-flex h-10 items-center bg-surface px-6 text-xs font-extrabold text-ink cursor-pointer"
                >
                  Load more students
                </button>
              ) : (
                <p className="py-2 text-xs font-bold uppercase tracking-[0.08em] text-muted-foreground">
                  You&apos;ve seen everyone in this view
                </p>
              )}
            </div>
          </>
        )}
      </section>
      <RequestSwapModal
        key={activeSwapPeer?.user_id ?? "closed"}
        peer={activeSwapPeer}
        mode={mode}
        myTeachSkills={myTeachSkills}
        myLearnSkills={myLearnSkills}
        limits={swapLimits}
        onClose={() => setActiveSwapPeer(null)}
        onSent={(peerUserId) => {
          setPeerSwapStatuses((prev) => ({ ...prev, [peerUserId]: "pending" }));
          setSwapLimits((prev) => ({
            ...prev,
            dailyUsed: prev.dailyUsed + 1,
            pendingUsed: prev.pendingUsed + 1,
          }));
        }}
      />
    </div>
  );
}

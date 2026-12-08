"use client";

/**
 * Left-hand searchable conversations list for the split-pane Messages workspace.
 */

import { Search } from "lucide-react";
import Image from "next/image";
import type { ReactElement } from "react";

import { getInitialsFromName } from "@/lib/profile/identity";
import type { SwapRequestWithPeer } from "@/types/database";

const CONVERSATION_AVATAR_SIZE = 44;

export interface ConversationsSidebarProps {
  totalCount: number;
  conversations: readonly SwapRequestWithPeer[];
  selectedId: string | null;
  searchQuery: string;
  mobileShowThread: boolean;
  onSearchChange: (query: string) => void;
  onSelectConversation: (swapId: string) => void;
}

function ConversationRow({
  conv,
  isSelected,
  onSelect,
}: {
  conv: SwapRequestWithPeer;
  isSelected: boolean;
  onSelect: () => void;
}): ReactElement {
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        className={`flex w-full items-center gap-3 rounded-[20px] border-2 p-3 text-left transition-all cursor-pointer ${
          isSelected
            ? "border-ink bg-lavender shadow-[3px_3px_0_#141414]"
            : "border-transparent bg-surface hover:border-ink/40"
        }`}
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-[14px] border-2 border-ink bg-mustard text-xs font-extrabold text-ink">
          {conv.peer_avatar_url ? (
            <Image
              src={conv.peer_avatar_url}
              alt={conv.peer_name}
              width={CONVERSATION_AVATAR_SIZE}
              height={CONVERSATION_AVATAR_SIZE}
              className="h-full w-full object-cover"
            />
          ) : (
            getInitialsFromName(conv.peer_name)
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-extrabold text-ink">
              {conv.peer_name}
            </p>
            <span
              className={`shrink-0 rounded-full border border-ink px-2 py-0.2 text-[9px] font-extrabold uppercase ${
                conv.status === "accepted"
                  ? "bg-mint text-ink"
                  : "bg-surface-muted text-muted-foreground"
              }`}
            >
              {conv.status === "accepted" ? "Active" : "Done"}
            </span>
          </div>

          <p className="mt-0.5 truncate text-[11px] font-bold text-ink/75">
            {conv.offered_skill} ⇄ {conv.requested_skill}
          </p>
        </div>
      </button>
    </li>
  );
}

/**
 * Renders the left sidebar of accepted and completed swap conversations.
 */
export function ConversationsSidebar({
  totalCount,
  conversations,
  selectedId,
  searchQuery,
  mobileShowThread,
  onSearchChange,
  onSelectConversation,
}: ConversationsSidebarProps): ReactElement {
  return (
    <aside
      aria-label="Conversations list"
      className={`flex w-full shrink-0 flex-col border-ink bg-cream/55 lg:w-[340px] lg:border-r-2 xl:w-[370px] ${
        mobileShowThread ? "hidden lg:flex" : "flex"
      }`}
    >
      <div className="space-y-3 border-b-2 border-ink bg-cream px-4 py-4">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-extrabold tracking-[-0.02em] text-ink">
            Messages
          </h1>
          <span className="rounded-full border-2 border-ink bg-surface px-2.5 py-0.5 font-mono text-xs font-extrabold text-ink">
            {totalCount}
          </span>
        </div>

        <div className="relative">
          <label htmlFor="messages-search" className="sr-only">
            Search conversations
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 stroke-[2.5] text-muted-foreground"
          />
          <input
            id="messages-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search peers or skills..."
            className="h-9 w-full rounded-full border-2 border-ink bg-surface pr-3 pl-9 text-xs font-semibold text-ink placeholder:font-normal placeholder:text-muted-foreground/55"
          />
        </div>
      </div>

      <ul className="flex-1 space-y-2 overflow-y-auto p-3">
        {conversations.length === 0 ? (
          <li className="px-3 py-8 text-center text-xs font-semibold text-muted-foreground">
            No matching conversations
          </li>
        ) : (
          conversations.map((conv) => (
            <ConversationRow
              key={conv.id}
              conv={conv}
              isSelected={conv.id === selectedId}
              onSelect={() => onSelectConversation(conv.id)}
            />
          ))
        )}
      </ul>
    </aside>
  );
}

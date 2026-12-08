"use client";

import type { ReactNode } from "react";
import { Bell, BellOff, Hash, Info, Search, X } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import type { Conversation, User } from "@/types/chat";

interface ChannelHeaderProps {
  conversation: Conversation;
  dmUser?: User;
  members: User[];
  muted: boolean;
  onToggleMute: () => void;
  detailsOpen: boolean;
  onToggleDetails: () => void;
  search: string | null;
  onSearchChange: (value: string | null) => void;
  resultCount: number;
}

export function ChannelHeader({
  conversation,
  dmUser,
  members,
  muted,
  onToggleMute,
  detailsOpen,
  onToggleDetails,
  search,
  onSearchChange,
  resultCount,
}: ChannelHeaderProps) {
  const isChannel = conversation.kind === "channel";

  return (
    <header className="flex h-[49px] shrink-0 items-center gap-3 border-b border-gray-200 px-4">
      <button
        type="button"
        onClick={onToggleDetails}
        className="flex min-w-0 shrink-0 items-center gap-1.5 rounded-md px-1.5 py-1 -ml-1.5 hover:bg-gray-100"
        title="View details"
      >
        {isChannel ? (
          <Hash className="size-[18px] text-gray-700" strokeWidth={2.5} />
        ) : (
          dmUser && <Avatar user={dmUser} size="sm" showStatus />
        )}
        <h1 className="truncate text-[17px] font-black text-gray-900">{conversation.name}</h1>
      </button>

      <p className="hidden min-w-0 flex-1 truncate text-[13px] text-gray-500 md:block" title={conversation.description}>
        {conversation.description}
      </p>
      <span className="flex-1 md:hidden" />

      <div className="flex shrink-0 items-center gap-1">
        {isChannel && (
          <button
            type="button"
            onClick={onToggleDetails}
            className="mr-1 hidden items-center gap-1 rounded-md border border-gray-200 py-0.5 pr-2 pl-0.5 hover:bg-gray-50 lg:flex"
            title={`${members.length} members`}
          >
            <span className="flex -space-x-1">
              {members.slice(0, 3).map((m) => (
                <span key={m.id} className="rounded-md ring-2 ring-white">
                  <Avatar user={m} size="sm" />
                </span>
              ))}
            </span>
            <span className="pl-1 text-[13px] font-bold text-gray-700">{members.length}</span>
          </button>
        )}

        {search !== null ? (
          <div className="flex h-8 w-56 items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
            <Search className="size-4 shrink-0 text-gray-500" />
            <input
              autoFocus
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => e.key === "Escape" && onSearchChange(null)}
              placeholder={`Search ${isChannel ? `#${conversation.name}` : conversation.name}`}
              className="min-w-0 flex-1 bg-transparent text-sm focus:outline-none"
            />
            {search && <span className="shrink-0 text-[11px] text-gray-500">{resultCount}</span>}
            <button type="button" onClick={() => onSearchChange(null)} aria-label="Close search" className="text-gray-500 hover:text-gray-900">
              <X className="size-4" />
            </button>
          </div>
        ) : (
          <HeaderButton label="Search in conversation" onClick={() => onSearchChange("")}>
            <Search className="size-[18px]" />
          </HeaderButton>
        )}
        <HeaderButton label={muted ? "Unmute notifications" : "Mute notifications"} active={muted} onClick={onToggleMute}>
          {muted ? <BellOff className="size-[18px]" /> : <Bell className="size-[18px]" />}
        </HeaderButton>
        <HeaderButton label="Conversation details" active={detailsOpen} onClick={onToggleDetails}>
          <Info className="size-[18px]" />
        </HeaderButton>
      </div>
    </header>
  );
}

function HeaderButton({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={active}
      className={`flex size-8 items-center justify-center rounded-md transition ${
        active ? "bg-plum-100 text-plum-800" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      }`}
    >
      {children}
    </button>
  );
}

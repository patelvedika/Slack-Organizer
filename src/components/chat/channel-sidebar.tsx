"use client";

import { type ReactNode, useState } from "react";
import { AtSign, BellOff, ChevronDown, Hash, MessageSquareText, RotateCcw, Search, Settings } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { MenuDivider, MenuItem, Popover } from "@/components/ui/popover";
import { WORKSPACE } from "@/data/mock-data";
import type { ActivityItem, ChatController } from "@/hooks/use-chat";
import { formatListTimestamp } from "@/lib/chat/format";
import type { Conversation, Message } from "@/types/chat";
import type { NavView } from "./workspace-rail";

interface ChannelSidebarProps {
  chat: ChatController;
  view: NavView;
  onSelectConversation: (id: string) => void;
  onOpenActivity: (item: ActivityItem) => void;
}

/** Strip lightweight markdown so previews read as plain text. */
function plain(text: string) {
  return text.replace(/[*_`]/g, "").replace(/\s+/g, " ");
}

export function ChannelSidebar({ chat, view, onSelectConversation, onOpenActivity }: ChannelSidebarProps) {
  return (
    <aside className="flex w-[272px] shrink-0 flex-col border-r border-white/10 bg-plum-800 text-plum-200">
      {view === "home" && <HomeList chat={chat} onSelect={onSelectConversation} />}
      {view === "dms" && <DirectMessageList chat={chat} onSelect={onSelectConversation} />}
      {view === "activity" && <ActivityList chat={chat} onOpen={onOpenActivity} />}
    </aside>
  );
}

/* ------------------------------------------------------------------ */
/* Home: channels + direct messages                                    */
/* ------------------------------------------------------------------ */

function HomeList({ chat, onSelect }: { chat: ChatController; onSelect: (id: string) => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filter, setFilter] = useState("");

  const q = filter.trim().toLowerCase();
  const matches = (c: Conversation) => !q || c.name.toLowerCase().includes(q);
  const channels = chat.conversations.filter((c) => c.kind === "channel" && matches(c));
  const dms = chat.conversations.filter((c) => c.kind === "dm" && matches(c));

  return (
    <>
      <header className="flex h-[49px] shrink-0 items-center gap-0.5 border-b border-white/10 pr-2 pl-4">
        <div className="relative min-w-0 flex-1">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            className="flex max-w-full items-center gap-0.5 rounded-md px-1.5 py-1 -ml-1.5 text-[16px] font-black text-white hover:bg-white/10"
          >
            <span className="truncate">{WORKSPACE.name}</span>
            <ChevronDown className="size-4 shrink-0" />
          </button>
          <Popover open={menuOpen} onClose={() => setMenuOpen(false)} className="top-10 left-0 w-64">
            <div className="px-4 py-2">
              <p className="font-bold">{WORKSPACE.name}</p>
              <p className="text-xs text-gray-500">{WORKSPACE.domain}.slackorganizer.app</p>
            </div>
            <MenuDivider />
            <MenuItem disabled hint="Soon">Invite people</MenuItem>
            <MenuItem disabled hint="Soon">Workspace settings</MenuItem>
            <MenuDivider />
            <MenuItem
              icon={<RotateCcw className="size-4" />}
              onClick={() => {
                setMenuOpen(false);
                void chat.resetDemo();
              }}
            >
              Reset demo data
            </MenuItem>
          </Popover>
        </div>
        <IconButton
          label="Find a conversation"
          active={filterOpen}
          onClick={() => {
            setFilterOpen((o) => !o);
            setFilter("");
          }}
        >
          <Search className="size-[18px]" />
        </IconButton>
        <IconButton label="Workspace settings" onClick={() => setMenuOpen(true)}>
          <Settings className="size-[18px]" />
        </IconButton>
      </header>

      {filterOpen && (
        <div className="px-3 pt-3">
          <div className="flex items-center gap-2 rounded-md bg-white/10 px-2 py-1.5 ring-1 ring-white/20 focus-within:ring-white/50">
            <Search className="size-4 shrink-0 text-white/60" />
            <input
              autoFocus
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  setFilterOpen(false);
                  setFilter("");
                }
              }}
              placeholder="Jump to…"
              className="w-full bg-transparent text-sm text-white placeholder:text-white/50 focus:outline-none"
            />
          </div>
        </div>
      )}

      <div className="scroll-thin-dark flex-1 overflow-y-auto py-3">
        <Section
          id="channels"
          title="Channels"
          collapsed={!q && chat.prefs.collapsedSections.includes("channels")}
          onToggle={() => chat.toggleSection("channels")}
          items={channels}
          activeId={chat.activeConversation.id}
          unread={chat.unread}
          render={(c) => (
            <ConversationRow
              key={c.id}
              conversation={c}
              active={c.id === chat.activeConversation.id}
              unread={chat.unread[c.id]}
              muted={chat.prefs.muted.includes(c.id)}
              onClick={() => onSelect(c.id)}
              icon={<Hash className="size-4" strokeWidth={2} />}
            />
          )}
        />
        <div className="h-3" />
        <Section
          id="dms"
          title="Direct messages"
          collapsed={!q && chat.prefs.collapsedSections.includes("dms")}
          onToggle={() => chat.toggleSection("dms")}
          items={dms}
          activeId={chat.activeConversation.id}
          unread={chat.unread}
          render={(c) => {
            const user = chat.usersById.get(c.userId!)!;
            return (
              <ConversationRow
                key={c.id}
                conversation={c}
                active={c.id === chat.activeConversation.id}
                unread={chat.unread[c.id]}
                muted={chat.prefs.muted.includes(c.id)}
                onClick={() => onSelect(c.id)}
                icon={<Avatar user={user} size="xs" showStatus ringClassName="ring-plum-800" />}
              />
            );
          }}
        />
        {q && channels.length === 0 && dms.length === 0 && (
          <p className="px-5 py-2 text-sm text-white/60">No conversations match “{filter}”.</p>
        )}
      </div>
    </>
  );
}

function Section({
  id,
  title,
  collapsed,
  onToggle,
  items,
  activeId,
  unread,
  render,
}: {
  id: string;
  title: string;
  collapsed: boolean;
  onToggle: () => void;
  items: Conversation[];
  activeId: string;
  unread: ChatController["unread"];
  render: (c: Conversation) => ReactNode;
}) {
  // Like Slack: a collapsed section still shows the open conversation and anything unread.
  const visible = collapsed ? items.filter((c) => c.id === activeId || unread[c.id]?.count) : items;
  return (
    <section aria-labelledby={`section-${id}`}>
      <button
        type="button"
        id={`section-${id}`}
        onClick={onToggle}
        aria-expanded={!collapsed}
        className="group mx-2 flex items-center gap-1 rounded-md px-2 py-1 text-[15px] text-plum-200 hover:bg-white/10"
      >
        <ChevronDown className={`size-4 transition-transform ${collapsed ? "-rotate-90" : ""}`} />
        <span className="font-bold">{title}</span>
      </button>
      <ul className="mt-0.5">{visible.map((c) => <li key={c.id}>{render(c)}</li>)}</ul>
    </section>
  );
}

function ConversationRow({
  conversation,
  active,
  unread,
  muted,
  onClick,
  icon,
}: {
  conversation: Conversation;
  active: boolean;
  unread?: { count: number; mentions: number };
  muted: boolean;
  onClick: () => void;
  icon: ReactNode;
}) {
  const isUnread = !muted && !!unread?.count;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`mx-2 flex w-[calc(100%-16px)] items-center gap-2 rounded-md py-[5px] pr-2 pl-4 text-left text-[15px] transition-colors ${
        active
          ? "bg-plum-100 text-plum-900"
          : isUnread
            ? "font-bold text-white hover:bg-white/10"
            : muted
              ? "text-white/40 hover:bg-white/10"
              : "text-plum-200 hover:bg-white/10"
      }`}
    >
      <span className="flex w-5 shrink-0 items-center justify-center opacity-90">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{conversation.name}</span>
      {muted && <BellOff className="size-3.5 shrink-0 opacity-70" />}
      {!active && !muted && !!unread?.mentions && (
        <span className="rounded-full bg-rose-500 px-1.5 text-[11px] leading-[18px] font-bold text-white">{unread.mentions}</span>
      )}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* DMs view                                                            */
/* ------------------------------------------------------------------ */

function DirectMessageList({ chat, onSelect }: { chat: ChatController; onSelect: (id: string) => void }) {
  const rows = chat.conversations
    .filter((c) => c.kind === "dm")
    .map((c) => {
      const list = chat.messagesByConversation.get(c.id) ?? [];
      return { conversation: c, last: list[list.length - 1] as Message | undefined };
    })
    .sort((a, b) => (b.last?.createdAt ?? "").localeCompare(a.last?.createdAt ?? ""));

  return (
    <>
      <PanelHeader title="Direct messages" />
      <ul className="scroll-thin-dark flex-1 overflow-y-auto py-2">
        {rows.map(({ conversation: c, last }) => {
          const user = chat.usersById.get(c.userId!)!;
          const active = c.id === chat.activeConversation.id;
          const isUnread = !!chat.unread[c.id]?.count;
          return (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => onSelect(c.id)}
                className={`flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left transition ${
                  active ? "bg-plum-100 text-plum-900" : "hover:bg-white/10"
                }`}
              >
                <Avatar user={user} size="md" showStatus ringClassName={active ? "ring-plum-100" : "ring-plum-800"} />
                <span className="min-w-0 flex-1">
                  <span className="flex items-baseline gap-2">
                    <span className={`flex-1 truncate font-bold ${active ? "" : "text-white"}`}>{user.name}</span>
                    {last && <span className="shrink-0 text-xs opacity-70">{formatListTimestamp(last.createdAt)}</span>}
                  </span>
                  <span className={`line-clamp-2 text-[13px] ${isUnread && !active ? "font-bold text-white" : "opacity-75"}`}>
                    {last ? `${last.userId === chat.currentUser.id ? "You: " : ""}${plain(last.text) || "Sent an attachment"}` : "No messages yet"}
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Activity view                                                       */
/* ------------------------------------------------------------------ */

function ActivityList({ chat, onOpen }: { chat: ChatController; onOpen: (item: ActivityItem) => void }) {
  return (
    <>
      <PanelHeader title="Activity" />
      {chat.activity.length === 0 ? (
        <p className="px-4 py-6 text-sm text-white/60">Mentions and thread replies will show up here.</p>
      ) : (
        <ul className="scroll-thin-dark flex-1 overflow-y-auto py-2">
          {chat.activity.map((item) => {
            const { message } = item;
            const user = chat.usersById.get(message.userId)!;
            const conversation = chat.conversationsById.get(message.conversationId)!;
            const where = conversation.kind === "channel" ? `#${conversation.name}` : conversation.name;
            return (
              <li key={message.id}>
                <button
                  type="button"
                  onClick={() => onOpen(item)}
                  className="flex w-full items-start gap-3 border-b border-white/5 px-4 py-3 text-left transition hover:bg-white/10"
                >
                  <Avatar user={user} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-xs text-white/60">
                      {item.kind === "mention" ? <AtSign className="size-3.5" /> : <MessageSquareText className="size-3.5" />}
                      <span className="flex-1 truncate">
                        {item.kind === "mention" ? "Mention" : "Thread reply"} in {where}
                      </span>
                      <span className="shrink-0">{formatListTimestamp(message.createdAt)}</span>
                    </span>
                    <span className="block font-bold text-white">{user.name}</span>
                    <span className="line-clamp-2 text-[13px] text-plum-200">{plain(message.text)}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */

function PanelHeader({ title }: { title: string }) {
  return (
    <header className="flex h-[49px] shrink-0 items-center border-b border-white/10 px-4">
      <h2 className="text-[17px] font-black text-white">{title}</h2>
    </header>
  );
}

function IconButton({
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
      className={`flex size-8 items-center justify-center rounded-md text-white/80 transition hover:bg-white/10 hover:text-white ${active ? "bg-white/15 text-white" : ""}`}
    >
      {children}
    </button>
  );
}


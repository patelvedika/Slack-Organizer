"use client";

import { Fragment, type ReactNode, useEffect, useRef } from "react";
import { dayKey, formatDayDivider } from "@/lib/chat/format";
import type { Message, User } from "@/types/chat";
import { MessageItem } from "./message-item";

/** Messages from the same author within this window are visually grouped. */
const GROUP_WINDOW_MS = 5 * 60 * 1000;

interface MessageListProps {
  messages: Message[];
  usersById: Map<string, User>;
  currentUser: User;
  repliesByParent?: Map<string, Message[]>;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onOpenThread?: (messageId: string) => void;
  /** Changes whenever the list should jump to the bottom (new conversation or new message). */
  scrollKey: string;
  /** Rendered above the first message (e.g. channel intro). */
  intro?: ReactNode;
  highlightIds?: Set<string>;
  showDayDividers?: boolean;
}

export function MessageList({
  messages,
  usersById,
  currentUser,
  repliesByParent,
  onToggleReaction,
  onOpenThread,
  scrollKey,
  intro,
  highlightIds,
  showDayDividers = true,
}: MessageListProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const previousKey = useRef<string | null>(null);
  const mentionNames = [...usersById.values()].map((u) => u.name);

  // Jump to the newest message when the conversation opens, and glide there when a message is added.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const sameConversation = previousKey.current?.split("|")[0] === scrollKey.split("|")[0];
    el.scrollTo({ top: el.scrollHeight, behavior: sameConversation ? "smooth" : "instant" });
    previousKey.current = scrollKey;
  }, [scrollKey]);

  return (
    <div ref={scrollRef} className="scroll-thin flex-1 overflow-y-auto" role="log" aria-live="polite">
      <div className="flex min-h-full flex-col justify-end pb-4">
        {intro}
        {messages.map((message, i) => {
          const prev = messages[i - 1];
          const newDay = !prev || dayKey(prev.createdAt) !== dayKey(message.createdAt);
          const compact =
            !newDay &&
            !!prev &&
            prev.userId === message.userId &&
            new Date(message.createdAt).getTime() - new Date(prev.createdAt).getTime() < GROUP_WINDOW_MS;
          const author = usersById.get(message.userId);
          if (!author) return null;
          return (
            <Fragment key={message.id}>
              {showDayDividers && newDay && <DayDivider iso={message.createdAt} />}
              <MessageItem
                message={message}
                author={author}
                compact={compact}
                currentUser={currentUser}
                usersById={usersById}
                mentionNames={mentionNames}
                replies={repliesByParent?.get(message.id)}
                onToggleReaction={onToggleReaction}
                onOpenThread={onOpenThread}
                highlighted={highlightIds?.has(message.id)}
              />
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

function DayDivider({ iso }: { iso: string }) {
  return (
    <div className="sticky top-0 z-[5] my-2 flex items-center" role="separator">
      <div className="h-px flex-1 bg-gray-200" />
      <span className="rounded-full border border-gray-200 bg-white px-4 py-1 text-[13px] font-bold text-gray-800 shadow-xs">
        {formatDayDivider(iso)}
      </span>
      <div className="h-px flex-1 bg-gray-200" />
    </div>
  );
}

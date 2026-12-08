"use client";

import { type ReactNode, memo, useState } from "react";
import { ChevronRight, FaceSlightlySmilingPlus, FileText, MessageSquareText } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { EmojiGrid, QUICK_REACTIONS } from "@/components/ui/emoji-picker";
import { Popover } from "@/components/ui/popover";
import { formatFileSize, formatFullTimestamp, formatGutterTime, formatListTimestamp, formatTime } from "@/lib/chat/format";
import type { Message, User } from "@/types/chat";
import { MessageText } from "./message-text";

export interface MessageItemProps {
  message: Message;
  author: User;
  /** Continuation of the previous message from the same author: hides the avatar and name. */
  compact: boolean;
  currentUser: User;
  usersById: Map<string, User>;
  mentionNames: string[];
  replies?: Message[];
  onToggleReaction: (messageId: string, emoji: string) => void;
  onOpenThread?: (messageId: string) => void;
  highlighted?: boolean;
}

export const MessageItem = memo(function MessageItem({
  message,
  author,
  compact,
  currentUser,
  usersById,
  mentionNames,
  replies = [],
  onToggleReaction,
  onOpenThread,
  highlighted,
}: MessageItemProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const mentionsMe = message.userId !== currentUser.id && message.text.includes(`@${currentUser.name}`);

  return (
    <div
      className={`group relative flex gap-2 px-5 ${compact ? "py-0.5" : "pt-2 pb-1"} ${
        mentionsMe ? "bg-mention/50 hover:bg-mention/70" : highlighted ? "bg-amber-50" : "hover:bg-gray-50"
      } ${pickerOpen ? "bg-gray-50" : ""}`}
    >
      {/* Gutter: avatar or hover time */}
      <div className="w-9 shrink-0">
        {compact ? (
          <time
            dateTime={message.createdAt}
            title={formatFullTimestamp(message.createdAt)}
            className="invisible block pt-[3px] text-right text-[11px] leading-[22px] text-gray-500 group-hover:visible"
          >
            {formatGutterTime(message.createdAt)}
          </time>
        ) : (
          <Avatar user={author} size="md" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        {!compact && (
          <div className="flex items-baseline gap-2">
            <span className="text-[15px] font-black text-gray-900 hover:underline">{author.name}</span>
            <time dateTime={message.createdAt} title={formatFullTimestamp(message.createdAt)} className="text-xs text-gray-500 hover:underline">
              {formatTime(message.createdAt)}
            </time>
          </div>
        )}

        {message.text && (
          <p className="text-[15px] leading-[22px] break-words whitespace-pre-wrap text-gray-900">
            <MessageText text={message.text} mentionNames={mentionNames} currentUserName={currentUser.name} />
          </p>
        )}

        {message.attachments.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-2">
            {message.attachments.map((file) => (
              <div key={file.id} className="flex w-64 items-center gap-3 rounded-lg border border-gray-200 bg-white p-2.5 shadow-xs">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand">
                  <FileText className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold text-gray-900">{file.name}</span>
                  <span className="block text-xs text-gray-500">{formatFileSize(file.size)}</span>
                </span>
              </div>
            ))}
          </div>
        )}

        {message.reactions.length > 0 && (
          <div className="mt-1 flex flex-wrap items-center gap-1">
            {message.reactions.map((r) => {
              const mine = r.userIds.includes(currentUser.id);
              const names = r.userIds.map((id) => (id === currentUser.id ? "You" : (usersById.get(id)?.name ?? "Someone")));
              return (
                <button
                  key={r.emoji}
                  type="button"
                  onClick={() => onToggleReaction(message.id, r.emoji)}
                  title={`${names.join(", ")} reacted with ${r.emoji}`}
                  aria-pressed={mine}
                  className={`flex h-6 items-center gap-1 rounded-full border px-2 text-xs transition ${
                    mine ? "border-sky-500 bg-sky-50 text-sky-800" : "border-transparent bg-gray-100 text-gray-700 hover:border-gray-400 hover:bg-white"
                  }`}
                >
                  <span className="text-sm leading-none">{r.emoji}</span>
                  <span className="font-bold">{r.userIds.length}</span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="flex h-6 items-center rounded-full bg-gray-100 px-2 text-gray-500 opacity-0 transition group-hover:opacity-100 hover:bg-white hover:ring-1 hover:ring-gray-400"
              aria-label="Add reaction"
            >
              <FaceSlightlySmilingPlus className="size-4" />
            </button>
          </div>
        )}

        {onOpenThread && replies.length > 0 && (
          <ThreadSummary replies={replies} usersById={usersById} onOpen={() => onOpenThread(message.id)} />
        )}
      </div>

      {/* Hover toolbar */}
      <div
        className={`absolute -top-4 right-5 z-10 items-center gap-0.5 rounded-lg border border-gray-200 bg-white p-0.5 shadow-sm ${
          pickerOpen ? "flex" : "hidden group-hover:flex"
        }`}
      >
        {QUICK_REACTIONS.map((emoji) => (
          <ToolbarButton key={emoji} label={`React with ${emoji}`} onClick={() => onToggleReaction(message.id, emoji)}>
            <span className="text-base leading-none">{emoji}</span>
          </ToolbarButton>
        ))}
        <div className="relative">
          <ToolbarButton label="Add reaction" onClick={() => setPickerOpen((o) => !o)}>
            <FaceSlightlySmilingPlus className="size-[18px]" />
          </ToolbarButton>
          <Popover open={pickerOpen} onClose={() => setPickerOpen(false)} className="top-9 right-0">
            <EmojiGrid
              onSelect={(emoji) => {
                onToggleReaction(message.id, emoji);
                setPickerOpen(false);
              }}
            />
          </Popover>
        </div>
        {onOpenThread && (
          <ToolbarButton label="Reply in thread" onClick={() => onOpenThread(message.id)}>
            <MessageSquareText className="size-[18px]" />
          </ToolbarButton>
        )}
      </div>
    </div>
  );
});

function ThreadSummary({ replies, usersById, onOpen }: { replies: Message[]; usersById: Map<string, User>; onOpen: () => void }) {
  const participants = [...new Set(replies.map((r) => r.userId))].slice(0, 4);
  const last = replies[replies.length - 1]!;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group/thread mt-1 -ml-1 flex w-full max-w-md items-center gap-2 rounded-md border border-transparent p-1 text-left hover:border-gray-200 hover:bg-white"
    >
      <span className="flex gap-0.5">
        {participants.map((id) => {
          const user = usersById.get(id);
          return user ? <Avatar key={id} user={user} size="sm" /> : null;
        })}
      </span>
      <span className="text-[13px] font-bold text-link hover:underline">
        {replies.length} {replies.length === 1 ? "reply" : "replies"}
      </span>
      <span className="flex-1 text-[13px] text-gray-500">
        <span className="group-hover/thread:hidden">Last reply {formatListTimestamp(last.createdAt)}</span>
        <span className="hidden group-hover/thread:inline">View thread</span>
      </span>
      <ChevronRight className="size-4 text-gray-400 opacity-0 group-hover/thread:opacity-100" />
    </button>
  );
}

function ToolbarButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex size-8 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100 hover:text-gray-900"
    >
      {children}
    </button>
  );
}

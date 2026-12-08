"use client";

import type { ReactNode } from "react";
import { Bell, BellOff, Hash, X } from "lucide-react";
import { Avatar, StatusDot } from "@/components/ui/avatar";
import type { ChatController } from "@/hooks/use-chat";
import type { Conversation, Message } from "@/types/chat";
import { MessageComposer } from "./message-composer";
import { MessageItem } from "./message-item";
import { MessageList } from "./message-list";

function PanelShell({ title, subtitle, onClose, children }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode }) {
  return (
    <aside className="flex w-[360px] shrink-0 flex-col border-l border-gray-200 bg-white xl:w-[400px]">
      <header className="flex h-[49px] shrink-0 items-center gap-2 border-b border-gray-200 px-4">
        <h2 className="text-[17px] font-black text-gray-900">{title}</h2>
        {subtitle && <span className="truncate text-[13px] text-gray-500">{subtitle}</span>}
        <button
          type="button"
          onClick={onClose}
          className="ml-auto flex size-8 items-center justify-center rounded-md text-gray-600 hover:bg-gray-100"
          aria-label="Close panel"
        >
          <X className="size-[18px]" />
        </button>
      </header>
      {children}
    </aside>
  );
}

export function ThreadPanel({ chat, parent, onClose }: { chat: ChatController; parent: Message; onClose: () => void }) {
  const conversation = chat.conversationsById.get(parent.conversationId)!;
  const replies = chat.repliesByParent.get(parent.id) ?? [];
  const author = chat.usersById.get(parent.userId)!;
  const where = conversation.kind === "channel" ? `#${conversation.name}` : conversation.name;
  const mentionNames = chat.users.map((u) => u.name);

  return (
    <PanelShell title="Thread" subtitle={where} onClose={onClose}>
      <MessageList
        messages={replies}
        usersById={chat.usersById}
        currentUser={chat.currentUser}
        onToggleReaction={chat.toggleReaction}
        scrollKey={`${parent.id}|${replies.length}`}
        showDayDividers={false}
        intro={
          <div className="pt-3">
            <MessageItem
              message={parent}
              author={author}
              compact={false}
              currentUser={chat.currentUser}
              usersById={chat.usersById}
              mentionNames={mentionNames}
              onToggleReaction={chat.toggleReaction}
            />
            <div className="flex items-center gap-3 px-5 py-2">
              <span className="text-[13px] text-gray-500">
                {replies.length} {replies.length === 1 ? "reply" : "replies"}
              </span>
              <span className="h-px flex-1 bg-gray-200" />
            </div>
          </div>
        }
      />
      <MessageComposer
        key={parent.id}
        draftKey={`thread:${parent.id}`}
        placeholder="Reply…"
        onSend={({ text, attachments }) =>
          chat.sendMessage({ conversationId: parent.conversationId, parentId: parent.id, text, attachments })
        }
      />
    </PanelShell>
  );
}

export function DetailsPanel({ chat, conversation, onClose }: { chat: ChatController; conversation: Conversation; onClose: () => void }) {
  const members = conversation.memberIds.map((id) => chat.usersById.get(id)!).filter(Boolean);
  const muted = chat.prefs.muted.includes(conversation.id);
  const dmUser = conversation.userId ? chat.usersById.get(conversation.userId) : undefined;
  const messageCount = chat.messages.filter((m) => m.conversationId === conversation.id).length;

  return (
    <PanelShell title={conversation.kind === "channel" ? "Channel details" : "Profile"} onClose={onClose}>
      <div className="scroll-thin flex-1 overflow-y-auto">
        <div className="border-b border-gray-200 px-5 py-5">
          {dmUser ? (
            <div className="flex flex-col items-center text-center">
              <Avatar user={dmUser} size="lg" showStatus />
              <p className="mt-3 text-xl font-black">{dmUser.name}</p>
              <p className="text-sm text-gray-600">{dmUser.title}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                <StatusDot status={dmUser.status} className="size-2" /> {dmUser.status === "active" ? "Active" : "Away"}
              </p>
            </div>
          ) : (
            <>
              <p className="flex items-center gap-1 text-xl font-black">
                <Hash className="size-5" strokeWidth={2.5} />
                {conversation.name}
              </p>
              <p className="mt-1 text-sm text-gray-600">{conversation.description}</p>
            </>
          )}
          <button
            type="button"
            onClick={() => chat.toggleMute(conversation.id)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-md border border-gray-300 py-1.5 text-sm font-bold text-gray-800 hover:bg-gray-50"
          >
            {muted ? <BellOff className="size-4" /> : <Bell className="size-4" />}
            {muted ? "Unmute" : "Mute"} conversation
          </button>
        </div>

        <dl className="grid grid-cols-2 gap-px border-b border-gray-200 bg-gray-200">
          <div className="bg-white px-5 py-3">
            <dt className="text-xs text-gray-500">Messages</dt>
            <dd className="text-lg font-black">{messageCount}</dd>
          </div>
          <div className="bg-white px-5 py-3">
            <dt className="text-xs text-gray-500">Members</dt>
            <dd className="text-lg font-black">{members.length}</dd>
          </div>
        </dl>

        <div className="px-5 py-4">
          <h3 className="mb-2 text-sm font-bold text-gray-900">Members</h3>
          <ul className="space-y-2.5">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-3">
                <Avatar user={m} size="md" showStatus />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-bold">
                    {m.name}
                    {m.id === chat.currentUser.id && <span className="font-normal text-gray-500"> (you)</span>}
                  </span>
                  <span className="block truncate text-xs text-gray-500">{m.title}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PanelShell>
  );
}

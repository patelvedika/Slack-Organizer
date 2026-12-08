"use client";

import { useCallback, useMemo, useState } from "react";
import { Hash, ListChecks } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { type ActivityItem, useChat } from "@/hooks/use-chat";
import { createLocalStorageRepository } from "@/lib/chat/local-storage-repository";
import type { Conversation, User } from "@/types/chat";
import { ChannelHeader } from "./channel-header";
import { ChannelSidebar } from "./channel-sidebar";
import { MessageComposer } from "./message-composer";
import { MessageList } from "./message-list";
import { DetailsPanel, ThreadPanel } from "./side-panels";
import { type NavView, WorkspaceRail } from "./workspace-rail";

type RightPanel = { type: "details" } | { type: "thread"; parentId: string } | null;

export function ChatApp() {
  // Swap this for a Supabase-backed ChatRepository later; nothing else needs to change.
  const [repository] = useState(createLocalStorageRepository);
  const chat = useChat(repository);

  const [view, setView] = useState<NavView>("home");
  const [rightPanel, setRightPanel] = useState<RightPanel>(null);
  const [search, setSearch] = useState<string | null>(null);

  const active = chat.activeConversation;
  const allMessages = chat.messagesByConversation.get(active.id);

  const { visibleMessages, matchIds } = useMemo(() => {
    const list = allMessages ?? [];
    const q = search?.trim().toLowerCase();
    if (!q) return { visibleMessages: list, matchIds: undefined };
    const matches = list.filter((m) => m.text.toLowerCase().includes(q));
    return { visibleMessages: matches, matchIds: new Set(matches.map((m) => m.id)) };
  }, [allMessages, search]);

  const { selectConversation } = chat;
  const openConversation = useCallback(
    (id: string) => {
      selectConversation(id);
      setSearch(null);
      setRightPanel((p) => (p?.type === "thread" ? null : p));
    },
    [selectConversation],
  );

  const openActivity = (item: ActivityItem) => {
    openConversation(item.message.conversationId);
    setRightPanel(item.message.parentId ? { type: "thread", parentId: item.message.parentId } : null);
  };

  const openThread = useCallback((parentId: string) => setRightPanel({ type: "thread", parentId }), []);

  if (!chat.ready) return <LoadingScreen />;

  const dmUser = active.userId ? chat.usersById.get(active.userId) : undefined;
  const members = active.memberIds.map((id) => chat.usersById.get(id)).filter((u): u is User => !!u);
  const threadParent = rightPanel?.type === "thread" ? chat.messages.find((m) => m.id === rightPanel.parentId) : undefined;
  const lastMessage = visibleMessages[visibleMessages.length - 1];

  const badges = {
    dms: chat.conversations.filter((c) => c.kind === "dm" && chat.unread[c.id]?.count).length,
    activity: chat.conversations
      .filter((c) => c.kind === "channel")
      .reduce((sum, c) => sum + (chat.unread[c.id]?.mentions ?? 0), 0),
  };

  return (
    <div className="flex h-dvh min-w-[900px] bg-plum-900">
      <WorkspaceRail
        view={view}
        onViewChange={setView}
        currentUser={chat.currentUser}
        onStatusChange={chat.setStatus}
        onResetDemo={() => {
          setRightPanel(null);
          setSearch(null);
          void chat.resetDemo();
        }}
        badges={badges}
      />

      <div className="my-2 mr-2 flex min-w-0 flex-1 overflow-hidden rounded-lg border border-white/10 shadow-2xl">
        <ChannelSidebar chat={chat} view={view} onSelectConversation={openConversation} onOpenActivity={openActivity} />

        <main className="flex min-w-0 flex-1 flex-col bg-white">
          <ChannelHeader
            conversation={active}
            dmUser={dmUser}
            members={members}
            muted={chat.prefs.muted.includes(active.id)}
            onToggleMute={() => chat.toggleMute(active.id)}
            detailsOpen={rightPanel?.type === "details"}
            onToggleDetails={() => setRightPanel((p) => (p?.type === "details" ? null : { type: "details" }))}
            search={search}
            onSearchChange={setSearch}
            resultCount={visibleMessages.length}
          />

          <MessageList
            key={`list:${active.id}`}
            messages={visibleMessages}
            usersById={chat.usersById}
            currentUser={chat.currentUser}
            repliesByParent={chat.repliesByParent}
            onToggleReaction={chat.toggleReaction}
            onOpenThread={openThread}
            scrollKey={`${active.id}|${lastMessage?.id ?? "empty"}`}
            highlightIds={matchIds}
            intro={
              matchIds ? (
                visibleMessages.length === 0 && (
                  <p className="px-5 py-10 text-center text-sm text-gray-500">No messages match “{search}”.</p>
                )
              ) : (
                <ConversationIntro conversation={active} dmUser={dmUser} />
              )
            }
          />

          <MessageComposer
            key={`composer:${active.id}`}
            draftKey={active.id}
            placeholder={active.kind === "channel" ? `Message #${active.name}` : `Message ${active.name}`}
            onSend={({ text, attachments }) =>
              chat.sendMessage({ conversationId: active.id, parentId: null, text, attachments })
            }
          />
        </main>

        {threadParent && <ThreadPanel chat={chat} parent={threadParent} onClose={() => setRightPanel(null)} />}
        {rightPanel?.type === "details" && <DetailsPanel chat={chat} conversation={active} onClose={() => setRightPanel(null)} />}
      </div>
    </div>
  );
}

function ConversationIntro({ conversation, dmUser }: { conversation: Conversation; dmUser?: User }) {
  if (conversation.kind === "dm" && dmUser) {
    return (
      <div className="px-5 pt-10 pb-4">
        <Avatar user={dmUser} size="lg" />
        <p className="mt-3 text-xl font-black text-gray-900">{dmUser.name}</p>
        <p className="text-sm text-gray-600">{dmUser.title}</p>
        <p className="mt-3 text-[15px] text-gray-700">
          This conversation is just between you and <span className="rounded bg-sky-100/70 px-0.5 text-link">@{dmUser.name}</span>.
        </p>
      </div>
    );
  }
  return (
    <div className="px-5 pt-10 pb-4">
      <span className="flex size-14 items-center justify-center rounded-xl bg-plum-100 text-plum-700">
        <Hash className="size-7" strokeWidth={2.5} />
      </span>
      <p className="mt-3 text-[26px] font-black text-gray-900">#{conversation.name}</p>
      <p className="mt-1 text-[15px] text-gray-700">
        This is the very beginning of the <b>#{conversation.name}</b> channel. {conversation.description.replace(/\.?$/, ".")}
      </p>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-4 bg-plum-900 text-white">
      <div className="flex size-14 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-br from-fuchsia-400 to-violet-600 shadow-lg">
        <ListChecks className="size-7" strokeWidth={2.5} />
      </div>
      <p className="text-sm font-bold tracking-wide text-white/80">Slack Organizer</p>
    </div>
  );
}

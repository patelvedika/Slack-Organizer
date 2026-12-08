"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CONVERSATIONS,
  CURRENT_USER_ID,
  DEFAULT_CONVERSATION_ID,
  USERS,
  buildSeedLastRead,
} from "@/data/mock-data";
import { createId } from "@/lib/chat/format";
import { type ChatPreferences, clearPreferences, loadPreferences, savePreferences } from "@/lib/chat/preferences";
import type { ChatRepository } from "@/lib/chat/repository";
import type { Conversation, Message, NewMessageInput, PresenceStatus, User } from "@/types/chat";

const DEFAULT_PREFERENCES: ChatPreferences = {
  activeConversationId: DEFAULT_CONVERSATION_ID,
  lastRead: {},
  muted: [],
  collapsedSections: [],
  status: "active",
};

function freshPreferences(stored: Partial<ChatPreferences> | null): ChatPreferences {
  const now = new Date().toISOString();
  const prefs: ChatPreferences = {
    ...DEFAULT_PREFERENCES,
    lastRead: buildSeedLastRead(),
    ...stored,
  };
  if (!CONVERSATIONS.some((c) => c.id === prefs.activeConversationId)) {
    prefs.activeConversationId = DEFAULT_CONVERSATION_ID;
  }
  // Whatever is open on load counts as read.
  prefs.lastRead = { ...prefs.lastRead, [prefs.activeConversationId]: now };
  return prefs;
}

function withReactionToggled(message: Message, emoji: string, userId: string): Message {
  const existing = message.reactions.find((r) => r.emoji === emoji);
  let reactions;
  if (!existing) {
    reactions = [...message.reactions, { emoji, userIds: [userId] }];
  } else {
    const hasReacted = existing.userIds.includes(userId);
    reactions = message.reactions
      .map((r) =>
        r.emoji !== emoji
          ? r
          : { ...r, userIds: hasReacted ? r.userIds.filter((id) => id !== userId) : [...r.userIds, userId] },
      )
      .filter((r) => r.userIds.length > 0);
  }
  return { ...message, reactions };
}

export interface ActivityItem {
  message: Message;
  kind: "mention" | "reply";
}

export function useChat(repository: ChatRepository) {
  const [ready, setReady] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [prefs, setPrefs] = useState<ChatPreferences>(DEFAULT_PREFERENCES);

  // Initial load. Runs only on the client, so server and client markup never disagree.
  useEffect(() => {
    let cancelled = false;
    repository.listMessages().then((loaded) => {
      if (cancelled) return;
      setMessages(loaded);
      setPrefs(freshPreferences(loadPreferences()));
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [repository]);

  useEffect(() => {
    if (ready) savePreferences(prefs);
  }, [prefs, ready]);

  // Realtime updates from other clients (used once a Supabase repository exists).
  useEffect(() => {
    if (!repository.subscribe) return;
    return repository.subscribe((incoming) => {
      setMessages((prev) =>
        prev.some((m) => m.id === incoming.id)
          ? prev.map((m) => (m.id === incoming.id ? incoming : m))
          : [...prev, incoming],
      );
    });
  }, [repository]);

  const usersById = useMemo(
    () =>
      new Map<string, User>(
        USERS.map((u) => [u.id, u.id === CURRENT_USER_ID ? { ...u, status: prefs.status } : u]),
      ),
    [prefs.status],
  );
  const users = useMemo(() => [...usersById.values()], [usersById]);
  const currentUser = usersById.get(CURRENT_USER_ID)!;

  const conversationsById = useMemo(
    () => new Map<string, Conversation>(CONVERSATIONS.map((c) => [c.id, c])),
    [],
  );
  const activeConversation = conversationsById.get(prefs.activeConversationId)!;

  /** Top-level (non-thread) messages grouped by conversation, oldest first. */
  const messagesByConversation = useMemo(() => {
    const map = new Map<string, Message[]>();
    for (const m of messages) {
      if (m.parentId) continue;
      const list = map.get(m.conversationId) ?? [];
      list.push(m);
      map.set(m.conversationId, list);
    }
    return map;
  }, [messages]);

  /** Thread replies grouped by parent message id, oldest first. */
  const repliesByParent = useMemo(() => {
    const map = new Map<string, Message[]>();
    for (const m of messages) {
      if (!m.parentId) continue;
      const list = map.get(m.parentId) ?? [];
      list.push(m);
      map.set(m.parentId, list);
    }
    return map;
  }, [messages]);

  const mentionToken = `@${currentUser.name}`;

  const unread = useMemo(() => {
    const counts: Record<string, { count: number; mentions: number }> = {};
    for (const c of CONVERSATIONS) {
      if (c.id === prefs.activeConversationId) {
        counts[c.id] = { count: 0, mentions: 0 };
        continue;
      }
      const lastRead = prefs.lastRead[c.id] ?? "";
      const fresh = (messagesByConversation.get(c.id) ?? []).filter(
        (m) => m.userId !== CURRENT_USER_ID && m.createdAt > lastRead,
      );
      counts[c.id] = {
        count: fresh.length,
        mentions: c.kind === "dm" ? fresh.length : fresh.filter((m) => m.text.includes(mentionToken)).length,
      };
    }
    return counts;
  }, [messagesByConversation, prefs.lastRead, prefs.activeConversationId, mentionToken]);

  const activity = useMemo<ActivityItem[]>(() => {
    const mine = new Set(messages.filter((m) => m.userId === CURRENT_USER_ID).map((m) => m.id));
    const threadsImIn = new Set(
      messages.filter((m) => m.userId === CURRENT_USER_ID && m.parentId).map((m) => m.parentId!),
    );
    const items: ActivityItem[] = [];
    for (const m of messages) {
      if (m.userId === CURRENT_USER_ID) continue;
      if (m.text.includes(mentionToken)) items.push({ message: m, kind: "mention" });
      else if (m.parentId && (mine.has(m.parentId) || threadsImIn.has(m.parentId)))
        items.push({ message: m, kind: "reply" });
    }
    return items.sort((a, b) => b.message.createdAt.localeCompare(a.message.createdAt));
  }, [messages, mentionToken]);

  /* ------------------------------ actions ------------------------------ */

  const selectConversation = useCallback((conversationId: string) => {
    const now = new Date().toISOString();
    setPrefs((p) => ({
      ...p,
      activeConversationId: conversationId,
      // Mark both the conversation we are leaving and the one we are opening as read.
      lastRead: { ...p.lastRead, [p.activeConversationId]: now, [conversationId]: now },
    }));
  }, []);

  const sendMessage = useCallback(
    (input: NewMessageInput) => {
      const text = input.text.trim();
      if (!text && input.attachments.length === 0) return;
      const message: Message = {
        id: createId("m"),
        conversationId: input.conversationId,
        parentId: input.parentId,
        userId: CURRENT_USER_ID,
        text,
        createdAt: new Date().toISOString(),
        reactions: [],
        attachments: input.attachments,
      };
      setMessages((prev) => [...prev, message]);
      void repository.createMessage(message);
    },
    [repository],
  );

  const toggleReaction = useCallback(
    (messageId: string, emoji: string) => {
      const target = messages.find((m) => m.id === messageId);
      if (!target) return;
      const updated = withReactionToggled(target, emoji, CURRENT_USER_ID);
      setMessages((prev) => prev.map((m) => (m.id === messageId ? updated : m)));
      void repository.updateMessage(updated);
    },
    [messages, repository],
  );

  const toggleMute = useCallback((conversationId: string) => {
    setPrefs((p) => ({
      ...p,
      muted: p.muted.includes(conversationId)
        ? p.muted.filter((id) => id !== conversationId)
        : [...p.muted, conversationId],
    }));
  }, []);

  const toggleSection = useCallback((sectionId: string) => {
    setPrefs((p) => ({
      ...p,
      collapsedSections: p.collapsedSections.includes(sectionId)
        ? p.collapsedSections.filter((id) => id !== sectionId)
        : [...p.collapsedSections, sectionId],
    }));
  }, []);

  const setStatus = useCallback((status: PresenceStatus) => {
    setPrefs((p) => ({ ...p, status }));
  }, []);

  const resetDemo = useCallback(async () => {
    const seeded = await repository.reset();
    clearPreferences();
    setMessages(seeded);
    setPrefs(freshPreferences(null));
  }, [repository]);

  return {
    ready,
    currentUser,
    users,
    usersById,
    conversations: CONVERSATIONS,
    conversationsById,
    activeConversation,
    messagesByConversation,
    repliesByParent,
    messages,
    unread,
    activity,
    prefs,
    selectConversation,
    sendMessage,
    toggleReaction,
    toggleMute,
    toggleSection,
    setStatus,
    resetDemo,
  };
}

export type ChatController = ReturnType<typeof useChat>;

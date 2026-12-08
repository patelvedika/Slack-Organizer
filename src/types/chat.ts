/**
 * Core domain types for the messaging experience.
 *
 * These are shaped to map cleanly onto database tables later
 * (users, conversations, messages, reactions), so swapping the
 * mock/localStorage layer for Supabase should not require UI changes.
 */

export type PresenceStatus = "active" | "away";

export interface User {
  id: string;
  name: string;
  title: string;
  /** Tailwind-independent hex color used for the avatar background. */
  color: string;
  status: PresenceStatus;
}

export type ConversationKind = "channel" | "dm";

export interface Conversation {
  id: string;
  kind: ConversationKind;
  /** Channel name ("engineering") or, for DMs, the other person's name. */
  name: string;
  description: string;
  memberIds: string[];
  /** For DMs: the other participant. */
  userId?: string;
}

export interface Reaction {
  emoji: string;
  userIds: string[];
}

export interface Attachment {
  id: string;
  name: string;
  size: number;
  mimeType: string;
}

export interface Message {
  id: string;
  conversationId: string;
  userId: string;
  text: string;
  /** ISO 8601 timestamp. */
  createdAt: string;
  /** Set when this message is a reply inside a thread. */
  parentId: string | null;
  reactions: Reaction[];
  attachments: Attachment[];
}

export type NewMessageInput = Pick<Message, "conversationId" | "text" | "parentId" | "attachments">;

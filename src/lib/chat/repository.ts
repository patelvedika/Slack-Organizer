import type { Message } from "@/types/chat";

/**
 * Persistence boundary for messages.
 *
 * The UI only talks to this interface (through `useChat`). Today it is backed by
 * localStorage; a Supabase implementation can be dropped in later by implementing
 * the same methods against `messages` / `reactions` tables and passing it to
 * `useChat`. Realtime updates can be added with `subscribe`.
 */
export interface ChatRepository {
  /** Load every message the current user can see. */
  listMessages(): Promise<Message[]>;
  /** Persist a newly created message. Returns the stored message. */
  createMessage(message: Message): Promise<Message>;
  /** Persist changes to an existing message (e.g. reactions). */
  updateMessage(message: Message): Promise<Message>;
  /** Restore the demo data set (mock-only; a no-op for real backends). */
  reset(): Promise<Message[]>;
  /** Optional realtime hook for messages created by other clients. */
  subscribe?(onChange: (message: Message) => void): () => void;
}

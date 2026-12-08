import { buildSeedMessages } from "@/data/mock-data";
import type { Message } from "@/types/chat";
import type { ChatRepository } from "./repository";

const STORAGE_KEY = "slack-organizer:messages:v1";

function read(): Message[] | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Message[]) : null;
  } catch {
    return null;
  }
}

function write(messages: Message[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
  } catch {
    // Storage full or unavailable (e.g. private mode). The in-memory state still works.
  }
}

/** Mock backend: keeps all messages in localStorage, seeded with demo data. */
export function createLocalStorageRepository(): ChatRepository {
  return {
    async listMessages() {
      const existing = read();
      if (existing) return existing;
      const seeded = buildSeedMessages();
      write(seeded);
      return seeded;
    },
    async createMessage(message) {
      write([...(read() ?? []), message]);
      return message;
    },
    async updateMessage(message) {
      write((read() ?? []).map((m) => (m.id === message.id ? message : m)));
      return message;
    },
    async reset() {
      const seeded = buildSeedMessages();
      write(seeded);
      return seeded;
    },
  };
}

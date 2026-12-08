import type { PresenceStatus } from "@/types/chat";

/** Per-user UI preferences. Kept client-side even once messages move to Supabase. */
export interface ChatPreferences {
  activeConversationId: string;
  /** conversationId -> ISO timestamp of the last time it was viewed. */
  lastRead: Record<string, string>;
  muted: string[];
  collapsedSections: string[];
  status: PresenceStatus;
}

const STORAGE_KEY = "slack-organizer:preferences:v1";

export function loadPreferences(): Partial<ChatPreferences> | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<ChatPreferences>) : null;
  } catch {
    return null;
  }
}

export function savePreferences(prefs: ChatPreferences) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage failures.
  }
}

export function clearPreferences() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

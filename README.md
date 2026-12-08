# Slack Organizer

A team messaging app with built-in organization. This phase covers the messaging interface only. AI extraction of tasks, deadlines and meetings comes later.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## What works

- Switch between channels and direct messages, each with its own history
- Send messages with **Enter** (Shift + Enter for a new line) or the send button
- Lightweight formatting: `*bold*`, `_italic_`, `~strike~`, `` `code` ``, bullet lists, `@mentions`, links
- Emoji picker, file attachments (metadata only for now), reactions, and threaded replies
- Unread state, mentions, mute, per-conversation search, channel details and member list
- DMs and Activity (mentions and thread replies) views in the left rail
- Everything persists in `localStorage`. Use **More → Reset demo data** to restore the sample conversations.

## Project structure

```
src/
  app/                      Next.js App Router entry (layout, page, global styles)
  components/chat/          Rail, sidebar, header, message list/item, composer, thread & details panels
  components/ui/            Avatar, popover/menu, emoji picker
  data/mock-data.ts         Users, channels, DMs and seed conversations
  hooks/use-chat.ts         All chat state and actions used by the UI
  lib/chat/repository.ts    ChatRepository interface (the persistence boundary)
  lib/chat/local-storage-repository.ts   Current mock implementation
  types/chat.ts             Domain types (User, Conversation, Message, Reaction, Attachment)
```

## Moving to Supabase

The UI reads and writes messages only through the `ChatRepository` interface. To switch to Supabase:

1. Create `users`, `conversations`, `messages` (with `parent_id` for threads) and `reactions` tables to match `src/types/chat.ts`.
2. Implement `ChatRepository` with the Supabase client, and implement `subscribe` with Realtime so messages from other people appear live.
3. Pass that repository to `useChat` in `src/components/chat/chat-app.tsx` in place of `createLocalStorageRepository`.

Users and conversations are still static mock data in `src/data/mock-data.ts` and will need the same treatment.

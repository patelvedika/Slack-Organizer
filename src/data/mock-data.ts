import type { Conversation, Message, User } from "@/types/chat";

/** The signed-in user. Will come from Supabase auth later. */
export const CURRENT_USER_ID = "u-taylor";

export const WORKSPACE = {
  id: "ws-nexus",
  name: "Nexus Workspace",
  domain: "nexus-hq",
};

export const USERS: User[] = [
  { id: CURRENT_USER_ID, name: "Taylor Brooks", title: "Product Designer", color: "#7c3aed", status: "active" },
  { id: "u-alex", name: "Alex Morgan", title: "Senior Software Engineer", color: "#0e7490", status: "active" },
  { id: "u-sarah", name: "Sarah Chen", title: "Engineering Manager", color: "#be185d", status: "active" },
  { id: "u-james", name: "James Wilson", title: "DevOps Engineer", color: "#b45309", status: "away" },
  { id: "u-emily", name: "Emily Davis", title: "Marketing Lead", color: "#15803d", status: "active" },
  { id: "u-priya", name: "Priya Patel", title: "Product Manager", color: "#4338ca", status: "active" },
  { id: "u-marcus", name: "Marcus Lee", title: "Head of Operations", color: "#9f1239", status: "away" },
];

const everyone = USERS.map((u) => u.id);

export const CHANNELS: Conversation[] = [
  { id: "c-general", kind: "channel", name: "general", description: "Company-wide announcements and work-based matters", memberIds: everyone },
  { id: "c-announcements", kind: "channel", name: "announcements", description: "Official updates from leadership. Please keep threads on-topic.", memberIds: everyone },
  { id: "c-engineering", kind: "channel", name: "engineering", description: "Builds, deploys, code reviews and technical discussion", memberIds: ["u-taylor", "u-alex", "u-sarah", "u-james", "u-priya"] },
  { id: "c-product", kind: "channel", name: "product", description: "Roadmap, specs and customer feedback", memberIds: ["u-taylor", "u-sarah", "u-priya", "u-emily", "u-alex"] },
  { id: "c-marketing", kind: "channel", name: "marketing", description: "Campaigns, launches and brand", memberIds: ["u-taylor", "u-emily", "u-priya", "u-marcus"] },
  { id: "c-random", kind: "channel", name: "random", description: "Non-work banter and water cooler conversation", memberIds: everyone },
];

const dm = (userId: string): Conversation => {
  const user = USERS.find((u) => u.id === userId)!;
  return {
    id: `dm-${userId}`,
    kind: "dm",
    name: user.name,
    description: user.title,
    memberIds: [CURRENT_USER_ID, userId],
    userId,
  };
};

export const DIRECT_MESSAGES: Conversation[] = [dm("u-alex"), dm("u-sarah"), dm("u-james"), dm("u-emily")];

export const CONVERSATIONS: Conversation[] = [...CHANNELS, ...DIRECT_MESSAGES];

export const DEFAULT_CONVERSATION_ID = "c-engineering";

/* ------------------------------------------------------------------ */
/* Seed messages                                                       */
/* ------------------------------------------------------------------ */

type SeedReaction = [emoji: string, userIds: string[]];

interface SeedMessage {
  key: string;
  userId: string;
  text: string;
  /** How many minutes before "now" the message was sent. */
  minutesAgo: number;
  reactions?: SeedReaction[];
  replyTo?: string;
}

const DAY = 60 * 24;

const SEED: Record<string, SeedMessage[]> = {
  "c-general": [
    { key: "g1", userId: "u-marcus", minutesAgo: DAY * 2 + 300, text: "Good morning everyone! Reminder that the office kitchen is getting deep-cleaned on Friday, so please take anything you want to keep out of the fridge by Thursday evening." },
    { key: "g2", userId: "u-emily", minutesAgo: DAY * 2 + 290, text: "Thanks for the heads up Marcus!", reactions: [["👍", ["u-alex", "u-sarah"]]] },
    { key: "g3", userId: "u-priya", minutesAgo: DAY + 240, text: "Welcome to our newest teammates joining the product org this week. Say hi when you see them around 👋", reactions: [["🎉", ["u-alex", "u-sarah", "u-emily", "u-james"]], ["👋", ["u-marcus", "u-taylor"]]] },
    { key: "g4", userId: "u-sarah", minutesAgo: 180, text: "All-hands is moved to *Thursday at 3:00 PM* in the main conference room. The agenda doc is pinned to this channel." },
    { key: "g5", userId: "u-alex", minutesAgo: 175, text: "Will there be a remote option?" },
    { key: "g6", userId: "u-sarah", minutesAgo: 170, text: "Yes — the video link is in the calendar invite.", reactions: [["🙏", ["u-alex"]]] },
  ],
  "c-announcements": [
    { key: "a1", userId: "u-marcus", minutesAgo: DAY * 3 + 120, text: "📣 Q4 planning kickoff: each team lead should submit their priorities by *December 12*. Template is in the shared drive.", reactions: [["✅", ["u-sarah", "u-priya"]]] },
    { key: "a2", userId: "u-marcus", minutesAgo: DAY + 60, text: "Our holiday schedule is now published. The office will be closed *December 24 – January 1*. Please coordinate on-call coverage with your manager.", reactions: [["🎄", ["u-emily", "u-alex", "u-james"]], ["❤️", ["u-priya"]]] },
    { key: "a3", userId: "u-sarah", minutesAgo: 95, text: "We're rolling out the new expense tool next Monday. A short training session is scheduled for *Wednesday at 11 AM* — attendance is optional but recommended." },
    { key: "a4", userId: "u-marcus", minutesAgo: 40, text: "Big congrats to the engineering team for hitting 99.98% uptime this quarter! 🚀", reactions: [["🚀", ["u-sarah", "u-priya", "u-emily"]], ["🔥", ["u-james"]]] },
  ],
  "c-engineering": [
    { key: "e0", userId: "u-james", minutesAgo: DAY + 200, text: "Heads up: staging will be down for ~20 minutes tonight around 9 PM for the database upgrade." },
    { key: "e0b", userId: "u-priya", minutesAgo: DAY + 190, text: "Thanks James. I'll let the QA folks know." },
    { key: "e1", userId: "u-alex", minutesAgo: 150, text: "Hey everyone! I've pushed the latest updates to the development branch.", reactions: [["🙌", ["u-sarah", "u-priya"]]] },
    { key: "e2", userId: "u-sarah", minutesAgo: 147, text: "Thanks! I'll review the changes this afternoon." },
    { key: "e3", userId: "u-james", minutesAgo: 140, text: "Nice. I noticed CI is running a bit slow on that branch — I'll look into caching our dependencies so builds finish faster." },
    { key: "e4", userId: "u-priya", minutesAgo: 120, text: "Quick reminder: the release candidate needs to be ready by *Friday EOD* so QA has the weekend buffer. Sprint planning is Thursday at 10 AM." },
    { key: "e5", userId: "u-alex", minutesAgo: 118, text: "@Taylor Brooks could you send over the final mockups for the settings page before Wednesday? I want to wire up the new layout.", reactions: [["👀", ["u-sarah"]]] },
    { key: "e5r1", userId: CURRENT_USER_ID, minutesAgo: 110, replyTo: "e5", text: "Yep! I'll have them in Figma by tomorrow morning." },
    { key: "e5r2", userId: "u-alex", minutesAgo: 105, replyTo: "e5", text: "Perfect, thank you 🙏" },
    { key: "e6", userId: "u-james", minutesAgo: 35, text: "Dependency caching is live. Average build time went from 11m → 4m 😎", reactions: [["🔥", ["u-alex", "u-sarah", "u-priya"]], ["🎉", ["u-taylor"]]] },
    { key: "e7", userId: "u-sarah", minutesAgo: 30, text: "That's a huge improvement, great work James." },
  ],
  "c-product": [
    { key: "p1", userId: "u-priya", minutesAgo: DAY * 2 + 30, text: "Customer interviews from last week are summarized in the research doc. Top theme: people want a faster way to find action items buried in long threads." },
    { key: "p2", userId: "u-emily", minutesAgo: DAY * 2 + 20, text: "That lines up with what we heard at the conference too." },
    { key: "p3", userId: "u-priya", minutesAgo: 210, text: "Roadmap review with leadership is *next Tuesday at 2 PM*. I'll share a draft deck by Monday for feedback.", reactions: [["👍", ["u-sarah", "u-taylor"]]] },
    { key: "p3r1", userId: "u-sarah", minutesAgo: 200, replyTo: "p3", text: "Can we include the onboarding metrics in the appendix?" },
    { key: "p3r2", userId: "u-priya", minutesAgo: 195, replyTo: "p3", text: "Good call, I'll add them." },
    { key: "p4", userId: "u-alex", minutesAgo: 60, text: "Spec for the notification preferences page looks good to me. Left a few comments on edge cases." },
  ],
  "c-marketing": [
    { key: "m1", userId: "u-emily", minutesAgo: DAY + 400, text: "Launch blog post draft is ready for review. Aiming to publish *Monday, December 14*." },
    { key: "m2", userId: "u-marcus", minutesAgo: DAY + 380, text: "I'll take a pass tonight." },
    { key: "m3", userId: "u-emily", minutesAgo: 90, text: "@Taylor Brooks we need the hero graphic and two social variants by Thursday — can you fit that in?", reactions: [["🙏", ["u-priya"]]] },
    { key: "m4", userId: "u-priya", minutesAgo: 80, text: "Also looping in that the webinar registration page goes live tomorrow at 9 AM." },
  ],
  "c-random": [
    { key: "r1", userId: "u-james", minutesAgo: DAY + 30, text: "Who's up for trivia night on Thursday? 🧠" , reactions: [["🙋", ["u-emily", "u-alex", "u-marcus"]]] },
    { key: "r2", userId: "u-emily", minutesAgo: 70, text: "Someone brought homemade cookies to the 3rd floor kitchen. Highly recommend 🍪", reactions: [["😋", ["u-alex", "u-sarah", "u-james"]], ["🍪", ["u-priya"]]] },
    { key: "r3", userId: "u-alex", minutesAgo: 20, text: "Already had three. No regrets." },
  ],
  "dm-u-alex": [
    { key: "da1", userId: "u-alex", minutesAgo: DAY + 100, text: "Hey Taylor, do you have a minute to look at the empty states for the dashboard?" },
    { key: "da2", userId: CURRENT_USER_ID, minutesAgo: DAY + 95, text: "Sure! Send me the link." },
    { key: "da3", userId: "u-alex", minutesAgo: 25, text: "Thanks again for the quick turnaround on those mockups — the team loved them." },
  ],
  "dm-u-sarah": [
    { key: "ds1", userId: "u-sarah", minutesAgo: 240, text: "Can we move our 1:1 to tomorrow at 10:30? Something came up this afternoon." },
    { key: "ds2", userId: "u-sarah", minutesAgo: 238, text: "Also, please add your self-review to the performance doc before *December 15*." },
  ],
  "dm-u-james": [
    { key: "dj1", userId: CURRENT_USER_ID, minutesAgo: DAY * 2 + 60, text: "Hey James, is the design system Storybook deployed somewhere I can share with marketing?" },
    { key: "dj2", userId: "u-james", minutesAgo: DAY * 2 + 45, text: "Yep — it's on the internal docs site under /storybook. I'll add Emily to the access group." },
  ],
  "dm-u-emily": [
    { key: "de1", userId: "u-emily", minutesAgo: 15, text: "Love the new color palette! Could we use it for the launch email too?" },
  ],
};

/**
 * Conversations that should appear unread on first load, mapped to how many
 * minutes ago the user "last read" them.
 */
const SEED_LAST_READ_MINUTES_AGO: Record<string, number> = {
  "c-announcements": 120,
  "c-random": 80,
  "dm-u-sarah": 300,
  "dm-u-emily": 30,
};

export function buildSeedMessages(now: Date = new Date()): Message[] {
  const nowMs = now.getTime();
  const messages: Message[] = [];
  for (const [conversationId, seeds] of Object.entries(SEED)) {
    for (const s of seeds) {
      messages.push({
        id: `seed-${s.key}`,
        conversationId,
        userId: s.userId,
        text: s.text,
        createdAt: new Date(nowMs - s.minutesAgo * 60_000).toISOString(),
        parentId: s.replyTo ? `seed-${s.replyTo}` : null,
        reactions: (s.reactions ?? []).map(([emoji, userIds]) => ({ emoji, userIds })),
        attachments: [],
      });
    }
  }
  return messages.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function buildSeedLastRead(now: Date = new Date()): Record<string, string> {
  const result: Record<string, string> = {};
  for (const c of CONVERSATIONS) {
    const minutesAgo = SEED_LAST_READ_MINUTES_AGO[c.id] ?? 0;
    result[c.id] = new Date(now.getTime() - minutesAgo * 60_000).toISOString();
  }
  return result;
}

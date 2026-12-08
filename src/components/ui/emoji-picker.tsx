"use client";

export const QUICK_REACTIONS = ["✅", "👀", "🙌"];

export const EMOJIS = [
  "👍", "👎", "😄", "😂", "🥲", "😍", "🤔", "😮",
  "😢", "😎", "🙏", "👏", "🙌", "💪", "👀", "✅",
  "❌", "🔥", "🎉", "🚀", "💯", "❤️", "⭐", "👋",
  "☕", "🍪", "🎄", "📌", "📣", "💡", "⏰", "📅",
];

export function EmojiGrid({ onSelect }: { onSelect: (emoji: string) => void }) {
  return (
    <div className="w-72 px-2">
      <p className="px-1 pb-1.5 text-xs font-bold text-gray-500">Frequently used</p>
      <div className="grid grid-cols-8 gap-0.5">
        {EMOJIS.map((emoji) => (
          <button
            key={emoji}
            type="button"
            onClick={() => onSelect(emoji)}
            className="flex size-8 items-center justify-center rounded-md text-xl hover:bg-gray-100"
            aria-label={`Emoji ${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
}

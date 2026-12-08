import { Fragment, type ReactNode } from "react";

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Renders the lightweight markup the composer produces:
 *   *bold*  _italic_  ~strike~  `code`  @Full Name  https://links
 * Everything else is plain text (React escapes it, so no HTML injection).
 */
export function MessageText({
  text,
  mentionNames,
  currentUserName,
}: {
  text: string;
  mentionNames: string[];
  currentUserName: string;
}) {
  const mentions = [...mentionNames, "here", "channel"].map(escapeRegExp).join("|");
  const pattern = new RegExp(
    [
      "(`[^`\\n]+`)",
      "(\\*[^*\\n]+\\*)",
      "((?<![\\w])_[^_\\n]+_(?![\\w]))",
      "(~[^~\\n]+~)",
      `(@(?:${mentions}))`,
      "(https?:\\/\\/[^\\s<]+[^\\s<.,;:!?)\\]'\"])",
    ].join("|"),
    "g",
  );

  const nodes: ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const match of text.matchAll(pattern)) {
    const [token] = match;
    const start = match.index ?? 0;
    if (start > last) nodes.push(text.slice(last, start));
    const inner = token.slice(1, -1);
    if (match[1]) {
      nodes.push(
        <code key={key++} className="rounded border border-gray-200 bg-gray-50 px-1 py-px font-mono text-[12.5px] text-rose-700">
          {inner}
        </code>,
      );
    } else if (match[2]) {
      nodes.push(<strong key={key++}>{inner}</strong>);
    } else if (match[3]) {
      nodes.push(<em key={key++}>{inner}</em>);
    } else if (match[4]) {
      nodes.push(<s key={key++}>{inner}</s>);
    } else if (match[5]) {
      const isMe = token === `@${currentUserName}`;
      nodes.push(
        <span
          key={key++}
          className={`rounded px-0.5 font-medium ${isMe ? "bg-mention text-mention-text" : "bg-sky-100/70 text-link"}`}
        >
          {token}
        </span>,
      );
    } else if (match[6]) {
      nodes.push(
        <a key={key++} href={token} target="_blank" rel="noreferrer noopener" className="text-link hover:underline">
          {token}
        </a>,
      );
    }
    last = start + token.length;
  }
  if (last < text.length) nodes.push(text.slice(last));

  return <Fragment>{nodes}</Fragment>;
}

"use client";

import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import {
  ALargeSmall,
  AtSign,
  Code,
  FaceSlightlySmiling,
  FileText,
  Italic,
  List,
  Paperclip,
  SendHorizontal,
  Strikethrough,
  X,
} from "lucide-react";
import { EmojiGrid } from "@/components/ui/emoji-picker";
import { Popover } from "@/components/ui/popover";
import { createId, formatFileSize } from "@/lib/chat/format";
import type { Attachment } from "@/types/chat";

/** Unsent text per conversation/thread, kept for the session so switching away doesn't lose it. */
const drafts = new Map<string, string>();

interface MessageComposerProps {
  /** Identifies the draft (conversation id, or thread id). Remount the composer when it changes. */
  draftKey: string;
  placeholder: string;
  onSend: (payload: { text: string; attachments: Attachment[] }) => void;
  autoFocus?: boolean;
}

export function MessageComposer({ draftKey, placeholder, onSend, autoFocus = true }: MessageComposerProps) {
  const [text, setText] = useState(() => drafts.get(draftKey) ?? "");
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [showFormatting, setShowFormatting] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const canSend = text.trim().length > 0 || attachments.length > 0;

  useEffect(() => {
    if (autoFocus) textareaRef.current?.focus();
  }, [autoFocus]);

  // Grow the textarea with its content, up to a limit.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 220)}px`;
  }, [text]);

  const updateText = (value: string) => {
    setText(value);
    drafts.set(draftKey, value);
  };

  const send = () => {
    if (!canSend) return;
    onSend({ text, attachments });
    updateText("");
    setAttachments([]);
    textareaRef.current?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      send();
    }
  };

  /** Insert text at the caret (or replace the selection) and restore focus. */
  const insert = (before: string, after = "", placeholderText = "") => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? text.length;
    const end = el?.selectionEnd ?? text.length;
    const selected = text.slice(start, end) || placeholderText;
    const next = text.slice(0, start) + before + selected + after + text.slice(end);
    updateText(next);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const caretStart = start + before.length;
      el.setSelectionRange(caretStart, caretStart + selected.length);
    });
  };

  const insertListItem = () => {
    const el = textareaRef.current;
    const start = el?.selectionStart ?? text.length;
    const lineStart = text.lastIndexOf("\n", start - 1) + 1;
    const next = text.slice(0, lineStart) + "• " + text.slice(lineStart);
    updateText(next);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(start + 2, start + 2);
    });
  };

  const onFilesSelected = (files: FileList | null) => {
    if (!files?.length) return;
    // Files are not uploaded yet: we only keep metadata until storage (Supabase) is wired up.
    const added = [...files].map<Attachment>((f) => ({
      id: createId("f"),
      name: f.name,
      size: f.size,
      mimeType: f.type || "application/octet-stream",
    }));
    setAttachments((prev) => [...prev, ...added]);
    if (fileInputRef.current) fileInputRef.current.value = "";
    textareaRef.current?.focus();
  };

  return (
    <div className="px-5 pb-5">
      <div className="rounded-lg border border-gray-300 bg-white shadow-xs transition focus-within:border-gray-400 focus-within:shadow-md">
        {showFormatting && (
          <div className="flex items-center gap-0.5 rounded-t-lg border-b border-gray-200 bg-gray-50 px-1.5 py-1">
            <ToolButton label="Bold" onClick={() => insert("*", "*", "bold")}>
              <span className="text-[15px] font-black">B</span>
            </ToolButton>
            <ToolButton label="Italic" onClick={() => insert("_", "_", "italic")}>
              <Italic className="size-4" />
            </ToolButton>
            <ToolButton label="Strikethrough" onClick={() => insert("~", "~", "strike")}>
              <Strikethrough className="size-4" />
            </ToolButton>
            <span className="mx-1 h-5 w-px bg-gray-300" />
            <ToolButton label="Code" onClick={() => insert("`", "`", "code")}>
              <Code className="size-4" />
            </ToolButton>
            <ToolButton label="Bulleted list" onClick={insertListItem}>
              <List className="size-4" />
            </ToolButton>
          </div>
        )}

        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-2 px-3 pt-3">
            {attachments.map((file) => (
              <div key={file.id} className="group relative flex w-56 items-center gap-2.5 rounded-lg border border-gray-200 p-2">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand/10 text-brand">
                  <FileText className="size-4" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-bold">{file.name}</span>
                  <span className="block text-xs text-gray-500">{formatFileSize(file.size)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setAttachments((prev) => prev.filter((a) => a.id !== file.id))}
                  className="absolute -top-2 -right-2 hidden size-5 items-center justify-center rounded-full bg-gray-800 text-white group-hover:flex"
                  aria-label={`Remove ${file.name}`}
                >
                  <X className="size-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => updateText(e.target.value)}
          onKeyDown={onKeyDown}
          rows={1}
          placeholder={placeholder}
          aria-label={placeholder}
          className="block max-h-[220px] w-full resize-none bg-transparent px-3 pt-2.5 pb-1 text-[15px] leading-[22px] text-gray-900 placeholder:text-gray-500 focus:outline-none"
        />

        <div className="flex items-center gap-0.5 px-1.5 pb-1.5">
          <input ref={fileInputRef} type="file" multiple hidden onChange={(e) => onFilesSelected(e.target.files)} />
          <ToolButton label="Attach file" onClick={() => fileInputRef.current?.click()}>
            <Paperclip className="size-[18px]" />
          </ToolButton>
          <ToolButton label={showFormatting ? "Hide formatting" : "Show formatting"} active={showFormatting} onClick={() => setShowFormatting((s) => !s)}>
            <ALargeSmall className="size-[18px]" />
          </ToolButton>
          <div className="relative">
            <ToolButton label="Emoji" active={emojiOpen} onClick={() => setEmojiOpen((o) => !o)}>
              <FaceSlightlySmiling className="size-[18px]" />
            </ToolButton>
            <Popover open={emojiOpen} onClose={() => setEmojiOpen(false)} className="bottom-10 left-0">
              <EmojiGrid
                onSelect={(emoji) => {
                  insert(emoji);
                  setEmojiOpen(false);
                }}
              />
            </Popover>
          </div>
          <ToolButton label="Mention someone" onClick={() => insert("@")}>
            <AtSign className="size-[18px]" />
          </ToolButton>

          <span className="flex-1" />
          <span className={`mr-2 hidden text-[11px] text-gray-500 lg:inline ${canSend ? "visible" : "invisible"}`}>
            <b>Enter</b> to send · <b>Shift + Enter</b> for a new line
          </span>
          <button
            type="button"
            onClick={send}
            disabled={!canSend}
            aria-label="Send message"
            title="Send message"
            className="flex h-8 items-center justify-center rounded-md bg-brand px-2.5 text-white transition hover:bg-brand-hover disabled:bg-transparent disabled:text-gray-400"
          >
            <SendHorizontal className="size-[18px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

function ToolButton({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`flex size-8 items-center justify-center rounded-md transition ${
        active ? "bg-gray-200 text-gray-900" : "text-gray-500 hover:bg-gray-100 hover:text-gray-900"
      }`}
    >
      {children}
    </button>
  );
}

"use client";

import { type ReactNode, useEffect, useRef } from "react";

interface PopoverProps {
  open: boolean;
  onClose: () => void;
  className?: string;
  children: ReactNode;
}

/**
 * Minimal positioned panel that closes on outside click or Escape.
 * Place it inside a `relative` parent and position it with `className`.
 */
export function Popover({ open, onClose, className = "", children }: PopoverProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      const el = ref.current;
      // Ignore clicks inside the panel and on the element that toggles it.
      if (!el || el.contains(e.target as Node) || el.parentElement?.contains(e.target as Node)) return;
      onClose();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      ref={ref}
      className={`absolute z-50 rounded-lg border border-gray-200 bg-white py-1.5 text-sm text-gray-900 shadow-xl ${className}`}
    >
      {children}
    </div>
  );
}

export function MenuItem({
  children,
  onClick,
  disabled,
  icon,
  hint,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  icon?: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-center gap-2.5 px-4 py-1.5 text-left text-[14px] hover:bg-brand hover:text-white disabled:cursor-not-allowed disabled:text-gray-400 disabled:hover:bg-transparent"
    >
      {icon && <span className="flex size-4 items-center justify-center">{icon}</span>}
      <span className="flex-1">{children}</span>
      {hint && <span className="text-xs opacity-70">{hint}</span>}
    </button>
  );
}

export function MenuDivider() {
  return <div className="my-1.5 border-t border-gray-200" />;
}

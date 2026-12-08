import { initials } from "@/lib/chat/format";
import type { User } from "@/types/chat";

const SIZES = {
  xs: "size-5 text-[9px] rounded",
  sm: "size-6 text-[10px] rounded-md",
  md: "size-9 text-sm rounded-lg",
  lg: "size-16 text-xl rounded-xl",
} as const;

const DOT_SIZES = {
  xs: "size-2 -right-0.5 -bottom-0.5 ring-[1.5px]",
  sm: "size-2.5 -right-0.5 -bottom-0.5 ring-2",
  md: "size-3 -right-0.5 -bottom-0.5 ring-2",
  lg: "size-4 right-0 bottom-0 ring-[3px]",
} as const;

interface AvatarProps {
  user: User;
  size?: keyof typeof SIZES;
  showStatus?: boolean;
  /** Color of the ring around the status dot, to blend with the background. */
  ringClassName?: string;
}

export function Avatar({ user, size = "md", showStatus = false, ringClassName = "ring-white" }: AvatarProps) {
  return (
    <span className="relative inline-flex shrink-0">
      <span
        className={`${SIZES[size]} inline-flex items-center justify-center font-bold text-white select-none`}
        style={{ backgroundColor: user.color }}
        aria-hidden
      >
        {initials(user.name)}
      </span>
      {showStatus && <StatusDot status={user.status} className={`absolute ${DOT_SIZES[size]} ${ringClassName}`} />}
    </span>
  );
}

export function StatusDot({ status, className = "" }: { status: User["status"]; className?: string }) {
  return (
    <span
      className={`rounded-full ${status === "active" ? "bg-emerald-500" : "bg-transparent border-[1.5px] border-current text-gray-400"} ${className}`}
      aria-label={status === "active" ? "Active" : "Away"}
    />
  );
}

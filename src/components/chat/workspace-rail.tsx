"use client";

import { useState } from "react";
import {
  Activity,
  Check,
  Ellipsis,
  House,
  ListChecks,
  type LucideIcon,
  MessagesSquare,
  Plus,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { Avatar, StatusDot } from "@/components/ui/avatar";
import { MenuDivider, MenuItem, Popover } from "@/components/ui/popover";
import { WORKSPACE } from "@/data/mock-data";
import type { PresenceStatus, User } from "@/types/chat";

export type NavView = "home" | "dms" | "activity";

interface WorkspaceRailProps {
  view: NavView;
  onViewChange: (view: NavView) => void;
  currentUser: User;
  onStatusChange: (status: PresenceStatus) => void;
  onResetDemo: () => void;
  badges: Partial<Record<NavView, number>>;
}

export function WorkspaceRail({ view, onViewChange, currentUser, onStatusChange, onResetDemo, badges }: WorkspaceRailProps) {
  const [menu, setMenu] = useState<"workspace" | "more" | "profile" | null>(null);
  const close = () => setMenu(null);
  const toggle = (m: NonNullable<typeof menu>) => setMenu((cur) => (cur === m ? null : m));

  return (
    <nav className="flex w-[70px] shrink-0 flex-col items-center gap-1 pt-3 pb-4" aria-label="Workspace navigation">
      {/* Product mark */}
      <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-fuchsia-400 to-violet-600 text-white shadow-md" title="Slack Organizer">
        <ListChecks className="size-5" strokeWidth={2.5} />
      </div>

      {/* Workspace switcher */}
      <div className="relative mb-2">
        <button
          type="button"
          onClick={() => toggle("workspace")}
          className="flex size-9 items-center justify-center rounded-lg bg-white text-[15px] font-black text-plum-900 ring-2 ring-white/40 ring-offset-2 ring-offset-plum-900 transition hover:ring-white/80"
          aria-label="Switch workspace"
          title={WORKSPACE.name}
        >
          N
        </button>
        <Popover open={menu === "workspace"} onClose={close} className="top-0 left-12 w-72">
          <p className="px-4 pt-1 pb-2 text-xs font-bold text-gray-500 uppercase">Workspaces</p>
          <div className="flex items-center gap-3 px-4 py-2">
            <span className="flex size-9 items-center justify-center rounded-lg bg-plum-800 font-black text-white">N</span>
            <span className="flex-1">
              <span className="block font-bold">{WORKSPACE.name}</span>
              <span className="block text-xs text-gray-500">{WORKSPACE.domain}.slackorganizer.app</span>
            </span>
            <Check className="size-4 text-brand" />
          </div>
          <MenuDivider />
          <MenuItem icon={<Plus className="size-4" />} disabled hint="Soon">
            Add a workspace
          </MenuItem>
        </Popover>
      </div>

      <RailButton icon={House} label="Home" active={view === "home"} onClick={() => onViewChange("home")} />
      <RailButton icon={MessagesSquare} label="DMs" active={view === "dms"} badge={badges.dms} onClick={() => onViewChange("dms")} />
      <RailButton icon={Activity} label="Activity" active={view === "activity"} badge={badges.activity} onClick={() => onViewChange("activity")} />

      <div className="relative">
        <RailButton icon={Ellipsis} label="More" active={menu === "more"} onClick={() => toggle("more")} />
        <Popover open={menu === "more"} onClose={close} className="top-0 left-14 w-64">
          <p className="px-4 pt-1 pb-2 text-xs font-bold text-gray-500 uppercase">More</p>
          <MenuItem icon={<Sparkles className="size-4" />} disabled hint="Soon">
            Organizer
          </MenuItem>
          <MenuDivider />
          <MenuItem
            icon={<RotateCcw className="size-4" />}
            onClick={() => {
              close();
              onResetDemo();
            }}
          >
            Reset demo data
          </MenuItem>
        </Popover>
      </div>

      {/* Profile */}
      <div className="relative mt-auto">
        <button type="button" onClick={() => toggle("profile")} className="rounded-lg transition hover:opacity-90" aria-label="Your profile">
          <Avatar user={currentUser} size="md" showStatus ringClassName="ring-plum-900" />
        </button>
        <Popover open={menu === "profile"} onClose={close} className="bottom-0 left-12 w-72">
          <div className="flex items-center gap-3 px-4 py-2">
            <Avatar user={currentUser} size="md" />
            <span>
              <span className="block font-bold">{currentUser.name}</span>
              <span className="flex items-center gap-1.5 text-xs text-gray-500">
                <StatusDot status={currentUser.status} className="size-2" />
                {currentUser.status === "active" ? "Active" : "Away"}
              </span>
            </span>
          </div>
          <MenuDivider />
          <MenuItem
            onClick={() => {
              onStatusChange(currentUser.status === "active" ? "away" : "active");
              close();
            }}
          >
            Set yourself as <b>{currentUser.status === "active" ? "away" : "active"}</b>
          </MenuItem>
        </Popover>
      </div>
    </nav>
  );
}

function RailButton({
  icon: Icon,
  label,
  active,
  badge,
  onClick,
}: {
  icon: LucideIcon;
  label: string;
  active: boolean;
  badge?: number;
  onClick: () => void;
}) {
  return (
    <button type="button" onClick={onClick} className="group flex w-full flex-col items-center gap-0.5 py-1.5" aria-current={active ? "page" : undefined}>
      <span
        className={`relative flex size-9 items-center justify-center rounded-lg transition ${
          active ? "bg-white/20 text-white" : "text-white/80 group-hover:bg-white/10 group-hover:text-white"
        }`}
      >
        <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
        {!!badge && (
          <span className="absolute -top-1 -right-1.5 min-w-[18px] rounded-full bg-rose-500 px-1 text-center text-[11px] leading-[18px] font-bold text-white ring-2 ring-plum-900">
            {badge > 9 ? "9+" : badge}
          </span>
        )}
      </span>
      <span className={`text-[11px] font-bold ${active ? "text-white" : "text-white/80 group-hover:text-white"}`}>{label}</span>
    </button>
  );
}

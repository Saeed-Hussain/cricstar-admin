"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const manage = [
  { href: "/", label: "Dashboard", icon: "◆" },
  { href: "/seasons", label: "Seasons", icon: "◷" },
  { href: "/teams", label: "Teams", icon: "▲" },
  { href: "/players", label: "Players", icon: "●" },
  { href: "/matches", label: "Matches", icon: "◫" },
  { href: "/boosters", label: "Boosters", icon: "✦" },
  { href: "/notifications", label: "Notifications", icon: "🔔" },
];

const view = [
  { href: "/squads", label: "Squads", icon: "▤" },
  { href: "/squad-points", label: "Squad Points", icon: "▥" },
  { href: "/leagues", label: "Leagues", icon: "▦" },
  { href: "/leaderboard", label: "Leaderboard", icon: "▶" },
  { href: "/analysis", label: "Analysis", icon: "▲" },
];

function NavGroup({
  title,
  items,
  pathname,
}: {
  title: string;
  items: { href: string; label: string; icon: string }[];
  pathname: string;
}) {
  return (
    <div className="mb-6">
      <p className="px-3 mb-2 text-[10px] font-semibold tracking-[0.2em] uppercase text-text-muted">
        {title}
      </p>
      <div className="flex flex-col gap-0.5">
        {items.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors",
                active
                  ? "bg-elevated text-text-primary font-medium"
                  : "text-text-secondary hover:bg-elevated hover:text-text-primary"
              )}
            >
              <span
                className={clsx(
                  "w-5 text-center text-xs",
                  active ? "text-pitch" : "text-text-muted"
                )}
                aria-hidden
              >
                {item.icon}
              </span>
              {item.label}
              {active && (
                <span className="ml-auto w-1 h-1 rounded-full bg-pitch" />
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex md:flex-col w-60 shrink-0 border-r border-border-subtle bg-surface/60 h-screen sticky top-0 px-3 py-5">
      <div className="px-2 mb-8">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-pitch" />
          <span className="font-display font-semibold text-text-primary tracking-tight">
            CricStar
          </span>
        </div>
        <p className="text-[11px] text-text-muted mt-1 ml-[18px]">Admin Control Room</p>
      </div>

      <nav className="flex-1 overflow-y-auto">
        <NavGroup title="Manage" items={manage} pathname={pathname} />
        <NavGroup title="View & Analyze" items={view} pathname={pathname} />
      </nav>
    </aside>
  );
}

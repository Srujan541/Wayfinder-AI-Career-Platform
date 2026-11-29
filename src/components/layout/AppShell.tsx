"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bot,
  ClipboardCheck,
  Compass,
  FolderKanban,
  GitCompareArrows,
  LayoutDashboard,
  Map,
  Menu,
  User,
  X,
} from "lucide-react";
import { useCareer } from "@/components/shared/CareerProvider";
import { getCareerById } from "@/data/careers";
import { cn } from "@/lib/utils";
import { UNDECIDED_CAREER_ID } from "@/types/career";

export interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const APP_NAV_ITEMS: NavItem[] = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Explore Careers", href: "/careers", icon: Compass },
  { label: "Skill Assessment", href: "/assessment", icon: ClipboardCheck },
  { label: "Skill Gap Analysis", href: "/skill-gap", icon: GitCompareArrows },
  { label: "My Roadmap", href: "/roadmap", icon: Map },
  { label: "Projects", href: "/projects", icon: FolderKanban },
  { label: "AI Assistant", href: "/assistant", icon: Bot },
  { label: "Profile", href: "/profile", icon: User },
];

// All 8 workspace routes active across Phases 3–5
export const DEFAULT_ACTIVE_ROUTES = [
  "/dashboard",
  "/careers",
  "/assessment",
  "/skill-gap",
  "/roadmap",
  "/projects",
  "/assistant",
  "/profile",
];

interface AppShellProps {
  children: React.ReactNode;
  activeRoutes?: string[];
}

/**
 * Responsive Deep Navy sidebar layout shared across Wayfinder workspace screens.
 */
export function AppShell({
  children,
  activeRoutes = DEFAULT_ACTIVE_ROUTES,
}: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const { state, isHydrated } = useCareer();

  const activeProfile = isHydrated ? state.profile : null;
  const targetCareerTitle = activeProfile
    ? activeProfile.targetCareerId === UNDECIDED_CAREER_ID
      ? "Exploring Paths"
      : getCareerById(activeProfile.targetCareerId)?.title ?? "Career Track"
    : null;

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Primary navigation" className="flex flex-col gap-1 px-3 py-4">
      {APP_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const isActive = pathname === item.href;
        const isEnabled = activeRoutes.includes(item.href);

        if (!isEnabled) {
          return (
            <span
              key={item.href}
              aria-disabled="true"
              className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-slate-500 cursor-not-allowed"
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </span>
              <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">
                Next
              </span>
            </span>
          );
        }

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-amber-500/15 text-amber-400"
                : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
            )}
          >
            <Icon className={cn("h-4 w-4 shrink-0", isActive && "text-amber-400")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  const renderFooterCard = () => (
    <div className="border-t border-slate-800 p-4">
      {activeProfile ? (
        <Link
          href="/profile"
          className="block rounded-lg bg-slate-900/90 border border-slate-800 p-3 hover:border-amber-500/50 transition-colors"
        >
          <div className="text-xs font-semibold text-white truncate">
            {activeProfile.name}
          </div>
          <div className="mt-0.5 text-[11px] text-amber-400 truncate">
            {targetCareerTitle}
          </div>
          <div className="mt-1 text-[11px] font-mono text-slate-400">
            {activeProfile.weeklyHours}h/wk · {activeProfile.durationWeeks}w plan
          </div>
        </Link>
      ) : (
        <Link
          href="/onboarding"
          className="block rounded-lg border border-dashed border-slate-700 p-3 text-xs text-slate-300 hover:border-amber-500 hover:text-white transition-colors"
        >
          Complete onboarding to personalise your workspace &rarr;
        </Link>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 bg-navy text-slate-100 border-r border-slate-800">
        <div className="flex h-16 items-center gap-2.5 px-6 border-b border-slate-800">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-navy">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-white">Wayfinder</span>
          </Link>
        </div>
        <div className="flex-1 overflow-y-auto">{renderNavLinks()}</div>
        {renderFooterCard()}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-64 bg-navy text-slate-100 shadow-xl flex flex-col">
            <div className="flex h-16 items-center justify-between px-5 border-b border-slate-800">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-navy">
                  <Compass className="h-5 w-5" />
                </span>
                <span className="text-lg font-bold tracking-tight text-white">Wayfinder</span>
              </Link>
              <button
                type="button"
                aria-label="Close navigation menu"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {renderNavLinks(() => setMobileOpen(false))}
            </div>
            {renderFooterCard()}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-card px-4 lg:hidden">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500 text-navy">
              <Compass className="h-5 w-5" />
            </span>
            <span className="text-base font-bold tracking-tight">Wayfinder</span>
          </Link>
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileOpen(true)}
            className="rounded-lg border border-border p-2 text-foreground hover:bg-muted"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        <main className="flex-1 p-5 sm:p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}

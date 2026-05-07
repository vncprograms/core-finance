"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import clsx from "clsx";
import {
  Home,
  Receipt,
  TrendingUp,
  Sparkles,
  CreditCard,
  FileText,
  BarChart2,
  Target,
  LogOut,
  Crown,
  Settings,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSubscription } from "@/contexts/SubscriptionContext";

type NavItem =
  | { href: string; label: string; icon: React.ComponentType<{ className?: string }> }
  | { href: null; label: string; icon: React.ComponentType<{ className?: string }>; isAiChat: true };

const overviewItems: NavItem[] = [
  { href: "/", label: "Home", icon: Home },
  { href: "/accounts", label: "Accounts", icon: CreditCard },
];

const moneyItems: NavItem[] = [
  { href: "/transactions", label: "Transactions", icon: Receipt },
  { href: "/budget", label: "Budget", icon: TrendingUp },
  { href: "/bills", label: "Bills", icon: FileText },
];

const intelligenceItems: NavItem[] = [
  { href: "/insights", label: "AI Insights", icon: BarChart2 },
  { href: "/analytics", label: "Analytics", icon: Target },
];

function NavSection({
  title,
  items,
  pathname,
}: {
  title: string;
  items: NavItem[];
  pathname: string;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-3 pb-1 pt-1">
        <span className="h-px flex-1 bg-gradient-to-r from-white/[0.08] to-transparent max-w-[28px]" aria-hidden />
        <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-white/30">
          {title}
        </p>
      </div>
      {items.map((item) => {
        const Icon = item.icon;
        if ("isAiChat" in item && item.isAiChat) {
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent("openAIAssistant"))}
              className="w-full flex items-center gap-3 px-2.5 py-2 rounded-[14px] transition-all duration-200 text-[13px] group text-white/45 hover:text-white/85 hover:bg-white/[0.05]"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/[0.06] bg-white/[0.03] text-white/35 group-hover:border-white/10 group-hover:bg-white/[0.06] group-hover:text-white/55 transition-colors">
                <Icon className="w-[17px] h-[17px]" />
              </span>
              <span className="font-semibold tracking-[-0.01em]">{item.label}</span>
            </button>
          );
        }
        const active = pathname === item.href;
        return (
          <Link
            key={item.label}
            href={item.href!}
            className={clsx(
              "flex items-center gap-3 px-2.5 py-2 rounded-[14px] transition-all duration-200 text-[13px] group relative overflow-hidden",
              active
                ? "text-white shadow-[inset_0_0_0_1px_rgba(129,140,248,0.35),0_0_24px_-8px_rgba(99,102,241,0.55)] bg-gradient-to-r from-indigo-500/[0.14] via-violet-600/[0.08] to-transparent"
                : "text-white/45 hover:text-white/85 hover:bg-white/[0.04]"
            )}
          >
            {active && (
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-7 rounded-r-full bg-gradient-to-b from-sky-400 via-indigo-400 to-violet-500 shadow-[0_0_12px_rgba(129,140,248,0.9)]" />
            )}
            <span
              className={clsx(
                "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200",
                active
                  ? "border-indigo-400/40 bg-gradient-to-br from-indigo-500/35 to-violet-600/25 text-indigo-100 shadow-inner"
                  : "border-white/[0.06] bg-white/[0.03] text-white/30 group-hover:border-white/10 group-hover:bg-white/[0.06] group-hover:text-white/55"
              )}
            >
              <Icon className="w-[17px] h-[17px]" />
            </span>
            <span className="font-semibold tracking-[-0.01em]">{item.label}</span>
          </Link>
        );
      })}
    </div>
  );
}

export function DesktopNav() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { planDisplayName, isActive } = useSubscription();

  const fullName = (user?.user_metadata?.full_name as string | undefined)?.trim();
  const displayName = fullName?.split(" ")[0] || user?.email?.split("@")[0] || "You";
  const initials = fullName
    ? fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : (user?.email?.[0] || "U").toUpperCase();

  return (
    <nav
      className="hidden sm:flex flex-col w-[236px] shrink-0 h-full relative z-10 font-[family-name:var(--font-geist-sans)]"
      style={{
        background: "linear-gradient(165deg, rgba(16,16,28,0.97) 0%, rgba(8,8,16,0.99) 45%, rgba(6,6,12,1) 100%)",
        backdropFilter: "blur(28px)",
        WebkitBackdropFilter: "blur(28px)",
        border: "1px solid rgba(255,255,255,0.06)",
        borderRadius: "20px",
        margin: "8px",
        marginRight: "6px",
        boxShadow: "0 20px 50px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.06), inset 0 -1px 0 rgba(0,0,0,0.35)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 rounded-[20px] opacity-[0.04] bg-[radial-gradient(ellipse_80%_50%_at_50%_-20%,#a5b4fc,transparent)]" aria-hidden />
      <div className="absolute top-0 left-5 right-5 h-px bg-gradient-to-r from-transparent via-indigo-400/35 to-transparent" />

      {}
      <div className="px-4 pt-5 pb-4 flex items-center gap-3 relative">
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20"
          style={{
            background: "linear-gradient(145deg, rgba(129,140,248,0.45) 0%, rgba(99,102,241,0.2) 50%, rgba(139,92,246,0.35) 100%)",
            border: "1px solid rgba(165,180,252,0.45)",
          }}
        >
          <svg width="15" height="15" viewBox="0 0 14 14" fill="none" aria-hidden>
            <path d="M7 1.5L12 4.25V9.75L7 12.5L2 9.75V4.25L7 1.5Z" stroke="#e0e7ff" strokeWidth="1.35" />
            <circle cx="7" cy="7" r="1.65" fill="#e0e7ff" />
          </svg>
        </div>
        <div className="min-w-0">
          <p className="text-[14px] font-bold text-white leading-tight tracking-[-0.03em]">
            Core<span className="text-indigo-300/95 font-bold"> Finance</span>
          </p>
          <p className="text-[10px] text-white/32 mt-0.5 leading-none tracking-wide">Your money, unified</p>
        </div>
      </div>

      {}
      <div className="flex-1 overflow-y-auto px-2.5 space-y-5 py-1">
        <NavSection title="Overview" items={overviewItems} pathname={pathname} />
        <NavSection title="Money" items={moneyItems} pathname={pathname} />
        <NavSection title="Intelligence" items={intelligenceItems} pathname={pathname} />
      </div>

      {}
      <div className="px-3 py-2">
        <button
          type="button"
          onClick={() => window.dispatchEvent(new CustomEvent("openAIAssistant"))}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl transition-all duration-200 group relative overflow-hidden"
          style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.15) 0%, rgba(139,92,246,0.12) 100%)",
            border: "1px solid rgba(99,102,241,0.25)",
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-600/20 to-violet-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-xl" />
          <div className="relative z-10 w-5 h-5 rounded-lg bg-gradient-to-br from-indigo-400 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/30 shrink-0">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
          <div className="relative z-10 flex-1 text-left">
            <p className="text-[12px] font-semibold text-indigo-200 leading-none">Core AI</p>
            <p className="text-[10px] text-indigo-400/60 mt-0.5 leading-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse inline-block" />
              Ask anything
            </p>
          </div>
        </button>
      </div>

      <div className="h-px bg-white/[0.04] mx-3" />

      {}
      <div className="px-2 py-2 space-y-0.5">
        <Link
          href="/settings"
          className={clsx(
            "flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] transition-all duration-150 group",
            pathname === "/settings"
              ? "bg-indigo-500/10 text-white border border-indigo-500/20"
              : "text-white/40 hover:text-white/70 hover:bg-white/[0.04]"
          )}
        >
          <Settings className="w-[15px] h-[15px] shrink-0 text-white/25 group-hover:text-white/50" />
          <span className="font-medium tracking-[0.01em]">Settings</span>
        </Link>
        <button
          onClick={() => signOut()}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-white/35 hover:text-red-400 hover:bg-red-500/[0.06] transition-all duration-150 group"
        >
          <LogOut className="w-[15px] h-[15px] shrink-0 text-white/20 group-hover:text-red-400 transition-colors" />
          <span className="font-medium tracking-[0.01em]">Sign Out</span>
        </button>
      </div>

      {}
      <div className="px-3 pb-4 pt-1">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-xl bg-white/[0.025] border border-white/[0.04]">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500/40 to-violet-500/40 border border-white/10 flex items-center justify-center text-[10px] font-bold text-white shrink-0">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-medium text-white/70 truncate leading-none">{displayName}</p>
            <div className="flex items-center gap-1 mt-0.5">
              {isActive ? (
                <span className="inline-flex items-center gap-0.5 text-[9px] font-semibold text-amber-400 leading-none">
                  <Crown className="w-2.5 h-2.5" /> {planDisplayName}
                </span>
              ) : (
                <Link href="/pricing" className="text-[9px] text-white/30 hover:text-white/50 leading-none transition-colors">
                  Free plan · Upgrade
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

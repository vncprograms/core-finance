"use client";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Home, Wallet, ArrowLeftRight, PiggyBank, Receipt, Lightbulb, Settings, Sparkles } from "lucide-react";

const items = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/accounts', label: 'Accounts', icon: Wallet },
  { href: '/transactions', label: 'Activity', icon: ArrowLeftRight },
  { href: '/budget', label: 'Budget', icon: PiggyBank },
  { href: '/bills', label: 'Bills', icon: Receipt },
  { href: '/insights', label: 'Insights', icon: Lightbulb },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function MobileDock() {
  const pathname = usePathname();

  const openAIAssistant = () => {
    window.dispatchEvent(new CustomEvent('openAIAssistant'));
  };

  return (
    <nav className="sm:hidden fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom)]">
      <div className="mx-3 mb-3 rounded-2xl border border-white/[0.08] bg-zinc-950/75 backdrop-blur-2xl px-1.5 py-1.5 flex justify-around items-center shadow-[0_10px_30px_rgba(0,0,0,0.45)]">
        {items.slice(0, 3).map((i) => {
          const active = pathname === i.href;
          const Icon = i.icon;
          return (
            <a 
              key={i.href} 
              href={i.href} 
              className={clsx(
                "flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 min-w-[44px]",
                active 
                  ? "text-indigo-300 bg-indigo-500/[0.12] shadow-[0_0_0_1px_rgba(99,102,241,0.2)]" 
                  : "text-white/40 hover:text-white/70"
              )}
            >
              <Icon className={clsx("w-[18px] h-[18px]", active && "drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]")} />
              <span className="text-[9px] font-medium leading-none tracking-[0.02em]">{i.label}</span>
              {active && <span className="w-1 h-1 rounded-full bg-indigo-300 mt-0.5" />}
            </a>
          );
        })}
        {}
        <button
          type="button"
          onClick={openAIAssistant}
          className="flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 min-w-[44px] text-indigo-300 bg-indigo-500/20 hover:bg-indigo-500/30 border border-indigo-400/30"
        >
          <Sparkles className="w-[18px] h-[18px] drop-shadow-[0_0_8px_rgba(129,140,248,0.5)]" />
          <span className="text-[9px] font-medium leading-none tracking-[0.02em]">AI</span>
          <span className="w-1 h-1 rounded-full bg-emerald-400 animate-pulse mt-0.5" />
        </button>
        {items.slice(3).map((i) => {
          const active = pathname === i.href;
          const Icon = i.icon;
          return (
            <a 
              key={i.href} 
              href={i.href} 
              className={clsx(
                "flex flex-col items-center gap-0.5 px-2 py-1.5 rounded-xl transition-all duration-200 min-w-[44px]",
                active 
                  ? "text-indigo-300 bg-indigo-500/[0.12] shadow-[0_0_0_1px_rgba(99,102,241,0.2)]" 
                  : "text-white/40 hover:text-white/70"
              )}
            >
              <Icon className={clsx("w-[18px] h-[18px]", active && "drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]")} />
              <span className="text-[9px] font-medium leading-none tracking-[0.02em]">{i.label}</span>
              {active && <span className="w-1 h-1 rounded-full bg-indigo-300 mt-0.5" />}
            </a>
          );
        })}
      </div>
    </nav>
  );
}



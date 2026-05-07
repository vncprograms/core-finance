"use client";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import { Home, Wallet, Receipt, FileText, BarChart2, Settings, LogOut, CreditCard, Crown, Sparkles } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

const items = [
  { href: '/', label: 'Dashboard', icon: Home },
  { href: '/accounts', label: 'Accounts', icon: CreditCard },
  { href: '/transactions', label: 'Transactions', icon: Receipt },
  { href: '/budget', label: 'Budget', icon: Wallet },
  { href: '/bills', label: 'Bills', icon: FileText },
  { href: '/insights', label: 'Insights', icon: BarChart2 },
  { href: '/pricing', label: 'Subscription', icon: Crown },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();

  if (!user) {
    return null;
  }

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Sign out error:', error);
    }
  };

  return (
    <aside className="hidden lg:block w-60 shrink-0 px-3 py-4">
      <div className="sticky top-4 space-y-1">
        {}
        <button
          onClick={() => {
            const event = new CustomEvent('openAIAssistant');
            window.dispatchEvent(event);
          }}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-md transition-all duration-300 font-semibold group relative overflow-hidden bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 border border-purple-500/30 hover:border-purple-400/50 hover:scale-[1.02] hover:shadow-lg hover:shadow-purple-500/20 mb-1"
        >
          {}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-600/30 via-pink-600/30 to-blue-600/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-md" />
          
          {}
          <div className="relative z-10 w-5 h-5 bg-gradient-to-br from-purple-400 via-pink-400 to-blue-400 rounded flex items-center justify-center shadow-md shadow-purple-500/50 group-hover:shadow-purple-400/70 transition-all duration-300 group-hover:scale-110">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
          
          <span className="relative z-10 text-[11px] font-semibold tracking-[0.14em] uppercase text-white bg-gradient-to-r from-purple-100 via-pink-100 to-blue-100 bg-clip-text text-transparent group-hover:from-white group-hover:via-white group-hover:to-white transition-all duration-300">
            AI
          </span>
          
          {}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 rounded-md" />
        </button>

        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <a key={href} href={href} className={clsx(
              "flex items-center gap-2 px-3 py-2 rounded-md",
              active ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white" : "text-white/90 hover:bg-white/5"
            )}>
              <Icon className={clsx("w-4 h-4", active ? "text-white" : "text-white/80")} />
              <span className={clsx("text-sm", active ? "font-semibold" : "")}>{label}</span>
            </a>
          );
        })}
        <div className="pt-4 mt-4 border-t border-white/10">
          <button
            onClick={handleSignOut}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-white/80 hover:bg-white/5 w-full text-left"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Sign Out</span>
          </button>
        </div>
      </div>
    </aside>
  );
}




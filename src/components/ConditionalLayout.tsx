"use client";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { DesktopNav } from "./DesktopNav";
import { MobileDock } from "./MobileDock";
import { useEffect, useState } from "react";
import { AIChatPanel } from "./AIChatPanel";
import { DashboardHeader } from "./DashboardHeader";
import { BeamsBackgroundLayer } from "./ui/beams-background-layer";

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [isClient, setIsClient] = useState(false);
  
  const hideSidebarPages = [
    '/signout',
    '/reset-password',
    '/reset-password-confirm',
    '/email-confirmation'
  ];
  
  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const handleOpenAI = () => {
      window.dispatchEvent(new CustomEvent('openAIAssistant'));
    };

    window.addEventListener('openAI', handleOpenAI);
    return () => window.removeEventListener('openAI', handleOpenAI);
  }, []);
  
  const shouldHideSidebar = !isClient || !user || hideSidebarPages.includes(pathname);

  const isStandalonePage =
    (pathname === "/" && !user) ||
    pathname === "/auth" ||
    pathname?.startsWith("/auth/") ||
    hideSidebarPages.includes(pathname);
  
  const allowRenderDuringLoad = ['/email-confirmation', '/auth'].includes(pathname) || pathname?.startsWith('/auth/') || hideSidebarPages.includes(pathname);
  if (loading && !allowRenderDuringLoad) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#0B0F14' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 border-2 border-blue-500/40 border-t-blue-400 rounded-full animate-spin" />
          <p className="text-xs" style={{ color: '#64748B' }}>Loading...</p>
        </div>
      </div>
    );
  }

  if (isStandalonePage) {
    return <>{children}</>;
  }
  
  return (
    <div className="min-h-screen flex relative" style={{ backgroundColor: '#0B0F14' }}>
      {}
      <BeamsBackgroundLayer intensity="subtle" className="opacity-90" />

      <div className="flex flex-1 min-w-0 relative z-10">
      {}
      {!shouldHideSidebar && <DesktopNav />}
      
      {}
      <div className={`flex-1 flex flex-col ${shouldHideSidebar ? 'mx-auto max-w-5xl m-2 sm:m-5' : 'm-2 sm:m-5 ml-1 sm:ml-2'}`} style={{
        background: 'transparent'
      }}>
        {!shouldHideSidebar && <DashboardHeader />}
        {}
        <main className="flex-1 relative z-10 rounded-2xl rounded-t-none border border-white/[0.04] border-t-0 bg-zinc-950/25 backdrop-blur-[2px] p-2 sm:p-4">
          {children}
        </main>
        
        {}
        <footer className="border-t border-white/[0.06] pb-16 sm:pb-0 relative z-10 mt-2">
          <div className="px-3 sm:px-6 py-3 text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-3 text-white/30">
              <span>© {new Date().getFullYear()} Core Finance</span>
              <span className="hidden sm:inline text-white/10">·</span>
              <a 
                href="mailto:vince@usecorefinance.com" 
                className="text-white/30 hover:text-white/50 transition-colors"
              >
                vince@usecorefinance.com
              </a>
              <span className="hidden sm:inline text-white/10">·</span>
              <div className="flex items-center gap-3">
                <a 
                  href="/privacy" 
                  className="text-white/30 hover:text-white/50 transition-colors"
                >
                  Privacy
                </a>
                <a 
                  href="/terms" 
                  className="text-white/30 hover:text-white/50 transition-colors"
                >
                  Terms
                </a>
              </div>
            </div>
          </div>
        </footer>
      </div>
      
      {}
      {!shouldHideSidebar && <MobileDock />}
      
      {}
      {!shouldHideSidebar && <AIChatPanel />}
      </div>
    </div>
  );
}

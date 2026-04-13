import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CozyCircleShellProps {
  children: ReactNode;
  className?: string;
}

export function CozyCircleShell({ children, className }: CozyCircleShellProps) {
  return (
    <div className={cn("min-h-screen bg-[#F5F3EE]", className)}>
      {children}
    </div>
  );
}

interface CozyHeaderProps {
  circleAvatar?: string | null;
  circleName: string;
  subtitle?: string;
  description?: string;
  badges?: { icon: string; text: string }[];
  actions?: ReactNode;
  variant?: "dark" | "light";
}

export function CozyHeader({ 
  circleName, 
  description,
  variant = "dark"
}: CozyHeaderProps) {
  return (
    <header 
      className="bg-gradient-to-r from-[#050C58] via-[#1a2a8c] to-[#050C58] py-12 px-4"
    >
      <div className="container mx-auto max-w-6xl px-3 sm:px-4">
        <h1 
          className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white uppercase tracking-wide mb-4"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {circleName}
        </h1>
        {description && (
          <p className="text-white/90 text-base md:text-lg max-w-4xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
    </header>
  );
}

interface CozyNavProps {
  tabs: { id: string; label: string; icon?: ReactNode }[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  luminaTabId?: string;
}

export function CozyNav({ tabs, activeTab, onTabChange, luminaTabId = "brain" }: CozyNavProps) {
  return (
    <nav className="bg-white border-b border-[#E8E6E1] shadow-sm overflow-hidden">
      <div className="container mx-auto max-w-6xl px-2 sm:px-4">
        <div className="flex items-center gap-1 py-3 sm:py-4 overflow-x-auto scrollbar-hide" style={{ WebkitOverflowScrolling: 'touch', scrollbarWidth: 'none' }}>
          {tabs.map((tab, index) => {
            const isActive = activeTab === tab.id;
            
            return (
              <div key={tab.id} className="flex items-center">
                <button
                  onClick={() => onTabChange(tab.id)}
                  className={cn(
                    "text-xs md:text-sm font-medium whitespace-nowrap transition-colors uppercase tracking-wide",
                    isActive 
                      ? "text-[#EAAA21]" 
                      : "text-[#050C58] hover:text-[#EAAA21]"
                  )}
                >
                  {tab.label}
                </button>
                {index < tabs.length - 1 && (
                  <span className="text-[#5A5B6A] mx-1 md:mx-2">|</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

interface CozyBodyProps {
  children: ReactNode;
  sidebar?: ReactNode;
  className?: string;
}

export function CozyBody({ children, sidebar, className }: CozyBodyProps) {
  return (
    <main 
      className={cn(
        "container mx-auto max-w-6xl px-4 py-12",
        sidebar ? "grid grid-cols-1 lg:grid-cols-[1.7fr_minmax(260px,0.9fr)] gap-5" : "",
        className
      )}
    >
      <div>{children}</div>
      {sidebar && <aside>{sidebar}</aside>}
    </main>
  );
}

interface CozyCardProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  headerAction?: ReactNode;
}

export function CozyCard({ children, className, title, subtitle, headerAction }: CozyCardProps) {
  return (
    <div 
      className={cn(
        "bg-[#FAF9F7] rounded-lg p-6",
        "shadow-sm",
        "border border-[#E8E6E1]/60",
        className
      )}
    >
      {(title || headerAction) && (
        <div className="flex justify-between items-center gap-2.5 mb-4">
          <div>
            {title && (
              <h3 className="text-sm font-bold text-[#EAAA21] uppercase tracking-[0.15em]">
                {title}
              </h3>
            )}
            {subtitle && <p className="text-sm text-[#5A5B6A] mt-1">{subtitle}</p>}
          </div>
          {headerAction}
        </div>
      )}
      {children}
    </div>
  );
}

export function CozyPill({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span 
      className={cn(
        "px-2 py-1 rounded-full text-xs bg-[#F3F4FB] text-[#5A5B6A]",
        className
      )}
    >
      {children}
    </span>
  );
}

export function CozyComposer({ 
  placeholder = "Share something with the Circle...",
  onSubmit,
  className 
}: { 
  placeholder?: string;
  onSubmit?: (text: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("mt-2.5", className)}>
      <div className="flex items-center justify-between gap-2.5 px-4 py-2.5 rounded-full border border-[#E8E6E1] bg-white shadow-sm">
        <div className="flex items-center gap-2.5 flex-1">
          <div className="w-7 h-7 rounded-full border border-[#D7D9E6] flex items-center justify-center text-lg text-[#555770]">
            💬
          </div>
          <span className="text-sm text-[#A0A3B5]">{placeholder}</span>
        </div>
        <div className="flex items-center gap-3 text-lg text-[#555770]">
          <span className="cursor-pointer hover:text-[#050C58]">📎</span>
          <span className="cursor-pointer hover:text-[#050C58]">😊</span>
        </div>
      </div>
      <p className="mt-1.5 text-xs text-[#5A5B6A] flex items-center gap-1.5">
        <span>✨</span>
        <span>Scout can help summarize or suggest</span>
      </p>
    </div>
  );
}

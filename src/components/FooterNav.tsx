"use client";

import { ScrollText, Home, Plus, Music, Settings } from "lucide-react";

export type FooterTab = "log" | "home" | "new" | "stats" | "settings";

interface FooterNavProps {
  activeTab?: FooterTab;
  onTabPress: (tab: FooterTab) => void;
}

const TABS: { id: FooterTab; icon: typeof Home; label: string; color?: string }[] = [
  { id: "log", icon: ScrollText, label: "דפים", color: "text-red-300" },
  { id: "stats", icon: ScrollText, label: "דפים", color: "text-yellow-300" },
  { id: "new", icon: Plus, label: "", color: "" },
  { id: "home", icon: Music, label: "מוזיקה", color: "text-blue-300" },
  { id: "settings", icon: Settings, label: "הגדרות", color: "text-emerald-300" },
];

export function FooterNav({ activeTab, onTabPress }: FooterNavProps) {
  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 footer-nav">
      <div className="max-w-6xl mx-auto flex items-center justify-around px-3 py-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isCenter = tab.id === "new";

          if (isCenter) {
            return (
              <button
                key={tab.id}
                onClick={() => onTabPress(tab.id)}
                className="
                  w-12 h-12 rounded-full bg-gradient-to-b from-emerald-400 to-emerald-600
                  flex items-center justify-center
                  shadow-lg shadow-emerald-500/30
                  -mt-4 border-2 border-emerald-300/30
                  hover:from-emerald-300 hover:to-emerald-500
                  active:scale-95 transition-all cursor-pointer
                "
              >
                <Plus size={24} className="text-white" strokeWidth={3} />
              </button>
            );
          }

          return (
            <button
              key={tab.id}
              onClick={() => onTabPress(tab.id)}
              className={`
                flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl transition-all cursor-pointer
                ${activeTab === tab.id ? "opacity-100" : "opacity-60 hover:opacity-80"}
              `}
            >
              <Icon size={20} className={tab.color ?? "text-white/60"} strokeWidth={1.8} />
              <span className="text-[9px] font-medium text-white/60">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

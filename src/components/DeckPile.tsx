"use client";

import { Layers } from "lucide-react";

interface DeckPileProps {
  count: number;
}

export function DeckPile({ count }: DeckPileProps) {
  if (count === 0) {
    return (
      <div className="flex flex-col items-center gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1 text-xs sm:text-sm font-bold text-white/30">
          <Layers size={14} className="text-white/30" />
          <span>קופה</span>
        </div>
        <div className="w-[60px] h-[84px] sm:w-[76px] sm:h-[106px] rounded-lg border-2 border-dashed border-white/15 flex items-center justify-center">
          <span className="text-white/20 text-[10px] sm:text-xs">ריקה</span>
        </div>
        <div className="text-[10px] sm:text-xs text-red-300/60 font-medium">הקופה ריקה!</div>
      </div>
    );
  }

  const stackLayers = Math.min(count, 4);

  return (
    <div className="flex flex-col items-center gap-1.5 sm:gap-2 deck-stack">
      <div className="flex items-center gap-1 text-xs sm:text-sm font-bold text-white/60">
        <Layers size={14} className="text-white/50" />
        <span>קופה</span>
      </div>
      <div className="relative w-[68px] sm:w-[88px] h-[96px] sm:h-[126px]">
        {Array.from({ length: stackLayers }).map((_, i) => {
          const isTop = i === stackLayers - 1;
          // Stagger cards visibly
          const shade = isTop ? 0 : 15 + i * 8;
          return (
            <div
              key={i}
              className="absolute rounded-lg overflow-hidden"
              style={{
                width: isTop ? "60px" : "60px",
                height: isTop ? "84px" : "84px",
                bottom: `${i * 3}px`,
                right: `${i * 1.5}px`,
                background: `linear-gradient(145deg,
                  hsl(0, ${isTop ? 50 : 40}%, ${isTop ? 32 : 22 - shade * 0.1}%) 0%,
                  hsl(0, ${isTop ? 55 : 45}%, ${isTop ? 22 : 14 - shade * 0.1}%) 50%,
                  hsl(0, ${isTop ? 50 : 40}%, ${isTop ? 28 : 18 - shade * 0.1}%) 100%)`,
                border: `${isTop ? "2px" : "1.5px"} solid rgba(180,140,80,${isTop ? 0.45 : 0.15 + i * 0.05})`,
                boxShadow: isTop
                  ? "0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,200,150,0.08)"
                  : `0 ${1 + i}px ${2 + i * 2}px rgba(0,0,0,${0.15 + i * 0.05})`,
                zIndex: i,
              }}
            >
              {/* Ornate crosshatch pattern on all cards */}
              <div
                className="w-full h-full flex items-center justify-center"
                style={{
                  backgroundImage: isTop
                    ? `repeating-linear-gradient(45deg, transparent, transparent 4px, rgba(180,140,80,0.06) 4px, rgba(180,140,80,0.06) 5px),
                       repeating-linear-gradient(-45deg, transparent, transparent 4px, rgba(180,140,80,0.06) 4px, rgba(180,140,80,0.06) 5px)`
                    : `repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(180,140,80,0.04) 3px, rgba(180,140,80,0.04) 4px),
                       repeating-linear-gradient(-45deg, transparent, transparent 3px, rgba(180,140,80,0.04) 3px, rgba(180,140,80,0.04) 4px)`,
                }}
              >
                {/* Inner frame on all cards */}
                <div
                  className="absolute rounded"
                  style={{
                    inset: isTop ? "4px" : "3px",
                    border: `1px solid rgba(180,140,80,${isTop ? 0.3 : 0.12})`,
                  }}
                />
                {/* Gold medallion with count on top card */}
                {isTop && (
                  <div className="relative z-10 w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center"
                    style={{
                      border: "2.5px solid rgba(212,168,67,0.5)",
                      background: "radial-gradient(circle, rgba(212,168,67,0.2) 0%, rgba(100,60,20,0.15) 100%)",
                      boxShadow: "0 0 10px rgba(212,168,67,0.15), inset 0 0 6px rgba(212,168,67,0.1)",
                    }}
                  >
                    <span className="text-yellow-300 font-black text-2xl sm:text-3xl drop-shadow-lg">
                      {count}
                    </span>
                  </div>
                )}
                {/* Small R medallion on non-top cards */}
                {!isTop && (
                  <div className="relative z-10 w-4 h-4 sm:w-5 sm:h-5 rounded-full flex items-center justify-center"
                    style={{
                      border: "1px solid rgba(212,168,67,0.25)",
                      background: "radial-gradient(circle, rgba(212,168,67,0.1) 0%, transparent 100%)",
                    }}
                  >
                    <span className="text-yellow-400/30 text-[6px] sm:text-[8px] font-bold">R</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-xs sm:text-sm text-white/60 font-bold">
        נותרו{" "}
        <span className="text-yellow-300/90 font-black">{count}</span>{" "}
        קלפים
      </div>
    </div>
  );
}

"use client";

interface DeckPileProps {
  count: number;
}

export function DeckPile({ count }: DeckPileProps) {
  if (count === 0) {
    return (
      <div className="flex flex-col items-center gap-1.5 sm:gap-2">
        <div className="text-xs sm:text-sm font-bold text-white/30">📦 קופה</div>
        <div className="w-[46px] h-[64px] sm:w-[60px] sm:h-[84px] rounded-lg border-2 border-dashed border-white/15 flex items-center justify-center">
          <span className="text-white/20 text-[10px] sm:text-xs">ריקה</span>
        </div>
        <div className="text-[10px] sm:text-xs text-red-300/60 font-medium">הקופה ריקה!</div>
      </div>
    );
  }

  const stackLayers = Math.min(count, 6);

  return (
    <div className="flex flex-col items-center gap-1.5 sm:gap-2 deck-stack">
      <div className="text-xs sm:text-sm font-bold text-white/50">📦 קופה</div>
      <div className="relative w-[52px] sm:w-[68px] h-[78px] sm:h-[100px]">
        {Array.from({ length: stackLayers }).map((_, i) => (
          <div
            key={i}
            className="absolute rounded-lg w-[46px] h-[64px] sm:w-[60px] sm:h-[84px]"
            style={{
              bottom: `${i * 2}px`,
              right: `${i * 1}px`,
              background: `linear-gradient(135deg,
                ${i === stackLayers - 1 ? "#3b5bdb" : "#2c3e8c"} 0%,
                ${i === stackLayers - 1 ? "#2b4bc7" : "#1a2668"} 50%,
                ${i === stackLayers - 1 ? "#3b5bdb" : "#2c3e8c"} 100%)`,
              border: "1px solid rgba(100,130,255,0.3)",
              boxShadow:
                i === stackLayers - 1
                  ? "0 4px 16px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.1)"
                  : "0 1px 2px rgba(0,0,0,0.2)",
            }}
          >
            {i === stackLayers - 1 && (
              <div className="card-back-pattern w-full h-full rounded-lg flex items-center justify-center">
                <span className="text-white font-black text-2xl sm:text-3xl drop-shadow-lg">
                  {count}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="text-xs sm:text-sm text-white/60 font-bold mt-0.5 sm:mt-1">
        נותרו{" "}
        <span className="text-yellow-300/90">{count}</span>{" "}
        קלפים
      </div>
    </div>
  );
}

"use client";

import { CardBack } from "./Card";
import { CompletedQuartets } from "./CompletedQuartets";

interface OpponentHandProps {
  cardCount: number;
  completedQuartets: string[];
  quartetCount: number;
  categoryName: (categoryId: string) => string;
  isActive: boolean;
  label?: string;
  icon?: string;
  /** Color variant: opponent1 (blue), opponent2 (purple), or default (blue). */
  variant?: "opponent1" | "opponent2";
}

export function OpponentHand({
  cardCount,
  completedQuartets,
  quartetCount,
  categoryName,
  isActive,
  label = "המחשב",
  icon = "🤖",
  variant = "opponent1",
}: OpponentHandProps) {
  const isPurple = variant === "opponent2";

  const activeBg = isPurple ? "bg-purple-500/10" : "bg-blue-500/10";
  const activeBorder = isPurple ? "border-purple-400/30" : "border-blue-400/30";
  const activeZone = isPurple ? "zone-active-opponent2" : "zone-active-computer";
  const badgeColor = isPurple
    ? "bg-purple-500/30 text-purple-200 border-purple-400/30"
    : "bg-blue-500/30 text-blue-200 border-blue-400/30";
  const completedVariant = isPurple ? "opponent2" : "computer";

  return (
    <div
      className={`
        rounded-xl sm:rounded-2xl p-2 sm:p-4 border-2 transition-all duration-500
        ${isActive
          ? `${activeBg} ${activeZone} ${activeBorder}`
          : "bg-black/15 zone-inactive border-white/5"
        }
      `}
    >
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-lg sm:text-2xl">{icon}</span>
          <span className="text-white/90 font-black text-sm sm:text-base">{label}</span>
          {isActive && (
            <span className={`${badgeColor} text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full border turn-pulse`}>
              משחק עכשיו
            </span>
          )}
        </div>
        <span className="bg-white/10 text-white/70 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-black border border-white/10">
          {cardCount} קלפים
        </span>
      </div>

      <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5 mb-2 sm:mb-3">
        {Array.from({ length: Math.min(cardCount, 20) }).map((_, i) => (
          <CardBack key={i} />
        ))}
        {cardCount === 0 && (
          <span className="text-xs text-white/20 py-3 sm:py-4">אין קלפים</span>
        )}
      </div>

      <CompletedQuartets
        quartets={completedQuartets}
        categoryName={categoryName}
        count={quartetCount}
        label="רביעיות"
        variant={completedVariant}
      />
    </div>
  );
}

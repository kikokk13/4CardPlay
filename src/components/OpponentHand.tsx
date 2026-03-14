"use client";

import { Bot, User, Unplug } from "lucide-react";
import { CardBack } from "./Card";
import { CompletedQuartets } from "./CompletedQuartets";
import { OpponentAvatarIcon } from "./icons/AvatarIcon";

interface OpponentHandProps {
  cardCount: number;
  completedQuartets: string[];
  quartetCount: number;
  categoryName: (categoryId: string) => string;
  isActive: boolean;
  label?: string;
  icon?: string;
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
  const isComputer = icon === "🤖";
  const isDisconnected = icon === "🔌";

  const activeZone = isPurple ? "zone-active-opponent2" : "zone-active-computer";
  const badgeColor = isPurple
    ? "bg-purple-500/30 text-purple-200 border-purple-400/30"
    : "bg-blue-500/30 text-blue-200 border-blue-400/30";
  const completedVariant = isPurple ? "opponent2" : "computer";

  return (
    <div
      className={`
        game-section p-2.5 sm:p-4 transition-all duration-500
        ${isActive ? activeZone : "zone-inactive"}
      `}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="bg-white/10 text-white/70 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-black border border-white/10">
            {cardCount} קלפים
          </span>
          {isActive && (
            <span className={`${badgeColor} text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full border turn-pulse`}>
              משחק עכשיו
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-white/90 font-black text-sm sm:text-base">{label}</span>
          {isDisconnected ? (
            <Unplug size={20} className="text-red-400/70" />
          ) : isComputer ? (
            <Bot size={22} className={isPurple ? "text-purple-300" : "text-blue-300"} />
          ) : (
            <OpponentAvatarIcon size={28} connected={!isDisconnected} />
          )}
        </div>
      </div>

      {/* Cards */}
      <div className="flex flex-wrap justify-center gap-1 sm:gap-1.5 mb-2 sm:mb-3">
        {Array.from({ length: Math.min(cardCount, 20) }).map((_, i) => (
          <CardBack key={i} />
        ))}
        {cardCount === 0 && (
          <span className="text-xs text-white/20 py-3 sm:py-4">אין קלפים</span>
        )}
      </div>

      {/* Completed quartets */}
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

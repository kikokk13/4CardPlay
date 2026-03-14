"use client";

import { Trophy } from "lucide-react";
import { AvatarIcon, OpponentAvatarIcon } from "./icons/AvatarIcon";

interface TurnIndicatorProps {
  isHumanTurn: boolean;
  isAIThinking: boolean;
  isGameOver: boolean;
  opponentLabel?: string;
}

export function TurnIndicator({
  isHumanTurn,
  isAIThinking,
  isGameOver,
  opponentLabel = "המחשב",
}: TurnIndicatorProps) {
  if (isGameOver) {
    return (
      <div className="game-section py-3 sm:py-4 px-4 sm:px-6 text-center">
        <Trophy size={32} className="text-yellow-400 mx-auto mb-1" />
        <div className="text-base sm:text-xl font-black text-yellow-200">המשחק הסתיים!</div>
      </div>
    );
  }

  if (!isHumanTurn || isAIThinking) {
    const isComputer = opponentLabel === "המחשב";
    return (
      <div className="game-section py-3 sm:py-4 px-4 sm:px-6 text-center turn-pulse">
        <div className="flex items-center justify-center gap-3">
          <div className="flex-1 text-center">
            <div className="text-base sm:text-lg font-black text-white/90">התור של {opponentLabel}</div>
            {isAIThinking && (
              <div className="text-[10px] sm:text-xs text-white/40 mt-0.5">ממתין...</div>
            )}
            {!isAIThinking && !isComputer && (
              <div className="text-[10px] sm:text-xs text-white/40 mt-0.5">ממתין ל{opponentLabel}...</div>
            )}
          </div>
          <div className="shrink-0">
            {isComputer
              ? <AvatarIcon variant="thinking" size={44} />
              : <OpponentAvatarIcon size={44} />
            }
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="game-section py-3 sm:py-4 px-4 sm:px-6">
      <div className="flex items-center justify-center gap-3">
        <div className="flex-1 text-center">
          <div className="text-base sm:text-lg font-black text-emerald-200">התור שלך</div>
          <div className="text-[10px] sm:text-xs text-white/40 mt-0.5">
            לחץ על קטגוריה ובחר קלף לבקש
          </div>
        </div>
        <div className="shrink-0">
          <AvatarIcon variant="player" size={44} />
        </div>
      </div>
    </div>
  );
}

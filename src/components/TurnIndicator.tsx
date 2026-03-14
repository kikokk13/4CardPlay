"use client";

interface TurnIndicatorProps {
  isHumanTurn: boolean;
  isAIThinking: boolean;
  isGameOver: boolean;
  opponentLabel?: string; // "המחשב" for computer, "היריב" for multiplayer
}

export function TurnIndicator({
  isHumanTurn,
  isAIThinking,
  isGameOver,
  opponentLabel = "המחשב",
}: TurnIndicatorProps) {
  if (isGameOver) {
    return (
      <div className="py-2.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-center bg-yellow-500/25 border-2 border-yellow-400/40">
        <div className="text-2xl sm:text-3xl mb-0.5 sm:mb-1">🏆</div>
        <div className="text-base sm:text-xl font-black text-yellow-200">המשחק הסתיים!</div>
      </div>
    );
  }

  if (!isHumanTurn || isAIThinking) {
    return (
      <div className="py-2.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-center bg-blue-500/20 border-2 border-blue-400/30 turn-pulse">
        <div className="text-xl sm:text-2xl mb-0.5 sm:mb-1">{opponentLabel === "המחשב" ? "🤖" : "👤"}</div>
        <div className="text-base sm:text-xl font-black text-blue-200">התור של {opponentLabel}</div>
        {isAIThinking && (
          <div className="text-[10px] sm:text-xs text-blue-300/60 mt-0.5 sm:mt-1">{opponentLabel} חושב...</div>
        )}
        {!isAIThinking && opponentLabel !== "המחשב" && (
          <div className="text-[10px] sm:text-xs text-blue-300/60 mt-0.5 sm:mt-1">ממתין ל{opponentLabel}...</div>
        )}
      </div>
    );
  }

  return (
    <div className="py-2.5 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl text-center bg-emerald-500/20 border-2 border-emerald-400/30">
      <div className="text-xl sm:text-2xl mb-0.5 sm:mb-1">🧑</div>
      <div className="text-base sm:text-xl font-black text-emerald-200">התור שלך</div>
      <div className="text-[10px] sm:text-xs text-emerald-300/60 mt-0.5 sm:mt-1">
        לחץ על קטגוריה ובחר קלף לבקש
      </div>
    </div>
  );
}

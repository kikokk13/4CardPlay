"use client";

import type { PlayerId } from "@/engine/types";

interface ScoreEntry {
  seat: PlayerId;
  label: string;
  score: number;
}

interface GameOverDialogProps {
  winner: PlayerId | "draw" | null;
  humanScore: number;
  computerScore: number;
  onNewGame: () => void;
  /** Which seat I am — used to determine if I won. */
  mySeat?: PlayerId;
  opponentLabel?: string;
  newGameLabel?: string;
  /** For 3-player: all player scores. If provided, overrides humanScore/computerScore. */
  allScores?: ScoreEntry[];
}

export function GameOverDialog({
  winner,
  humanScore,
  computerScore,
  onNewGame,
  mySeat = "player1",
  opponentLabel = "המחשב",
  newGameLabel = "שחק שוב",
  allScores,
}: GameOverDialogProps) {
  const iWon = winner === mySeat;
  const isDraw = winner === "draw";

  const title = iWon ? "ניצחת!" : isDraw ? "תיקו!" : `${opponentLabel} ניצח`;
  const emoji = iWon ? "🏆" : isDraw ? "🤝" : "😞";

  // Use allScores if provided (3-player), otherwise fall back to 2-player layout
  const showMultiScores = allScores && allScores.length > 2;

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl sm:rounded-3xl overflow-hidden max-w-sm w-full shadow-2xl border border-white/10">
        <div className="text-center py-5 sm:py-8 px-4">
          <div className="text-5xl sm:text-6xl mb-2 sm:mb-3">{emoji}</div>
          <h2 className="text-2xl sm:text-3xl font-black text-white">{title}</h2>
        </div>

        {showMultiScores ? (
          /* 3-player score display */
          <div className="flex justify-center gap-4 sm:gap-6 py-3 sm:py-4 px-4">
            {allScores.map((s, i) => {
              const isWinner = s.seat === winner;
              const isFirst = i === 0; // "me"
              return (
                <div key={s.seat} className="flex flex-col items-center">
                  <span className={`text-3xl sm:text-4xl font-black ${isWinner ? "text-yellow-300" : isFirst ? "text-emerald-300" : "text-blue-300"}`}>
                    {s.score}
                  </span>
                  <span className="text-xs sm:text-sm text-white/50 mt-1">
                    {isFirst ? "🧑" : "👤"} {s.label}
                  </span>
                  {isWinner && !isDraw && (
                    <span className="text-[9px] text-yellow-400/80 font-bold mt-0.5">מנצח</span>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          /* 2-player score display */
          <div className="flex justify-center gap-8 sm:gap-12 py-3 sm:py-4 px-4">
            <div className="flex flex-col items-center">
              <span className="text-4xl sm:text-5xl font-black text-yellow-300">{humanScore}</span>
              <span className="text-xs sm:text-sm text-white/50 mt-1">🧑 אתה</span>
            </div>
            <div className="flex flex-col items-center justify-center">
              <span className="text-xl sm:text-2xl text-white/20 font-bold">vs</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-4xl sm:text-5xl font-black text-blue-300">{computerScore}</span>
              <span className="text-xs sm:text-sm text-white/50 mt-1">
                {opponentLabel === "המחשב" ? "🤖" : "👤"} {opponentLabel}
              </span>
            </div>
          </div>
        )}

        <div className="px-4 sm:px-6 pb-4 sm:pb-6 pt-3 sm:pt-4">
          <button
            onClick={onNewGame}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-900 py-3 sm:py-3.5 rounded-xl font-black text-base sm:text-lg
              hover:from-yellow-400 hover:to-yellow-500 transition-all cursor-pointer shadow-lg hover:shadow-xl
              hover:scale-[1.02] active:scale-[0.98]"
          >
            🔄 {newGameLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

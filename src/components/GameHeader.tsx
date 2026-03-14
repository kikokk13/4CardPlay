"use client";

interface ScoreInfo {
  seat: string;
  label: string;
  score: number;
  isMe?: boolean;
}

interface GameHeaderProps {
  scores: ScoreInfo[];
  roomCode?: string;
  onAction: () => void;
  actionLabel: string;
}

export function GameHeader({ scores, roomCode, onAction, actionLabel }: GameHeaderProps) {
  // Build score string like "2 - 3"
  const scoreDisplay = scores.map((s) => s.score).join(" - ");

  return (
    <header className="flex items-center justify-between px-1 sm:px-2 py-1">
      {/* Left: scores */}
      <div className="text-sm sm:text-base font-black text-white/80 min-w-[40px]">
        {scoreDisplay}
      </div>

      {/* Center: Title + Room code */}
      <div className="flex flex-col items-center">
        <h1 className="text-lg sm:text-2xl font-black text-yellow-300 drop-shadow-lg tracking-tight">
          רביעיות
        </h1>
        {roomCode && (
          <span className="text-[8px] sm:text-[10px] text-white/30 font-mono tracking-widest uppercase">
            {roomCode}
          </span>
        )}
      </div>

      {/* Right: action */}
      <button
        onClick={onAction}
        className="text-[10px] sm:text-xs text-white/30 hover:text-white/60 font-medium cursor-pointer transition-colors min-w-[40px] text-left"
      >
        {actionLabel}
      </button>
    </header>
  );
}

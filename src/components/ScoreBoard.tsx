"use client";

interface ScoreBoardProps {
  humanScore: number;
  computerScore: number;
  totalCategories: number;
}

export function ScoreBoard({
  humanScore,
  computerScore,
  totalCategories,
}: ScoreBoardProps) {
  return (
    <div className="flex items-center justify-center gap-6">
      {/* Human */}
      <div className="flex flex-col items-center">
        <span className="text-4xl font-black text-yellow-300 drop-shadow-lg">
          {humanScore}
        </span>
        <span className="text-[11px] text-white/50 font-medium">🧑 אתה</span>
      </div>

      {/* Center label */}
      <div className="flex flex-col items-center px-5 py-1">
        <span className="text-xs font-bold text-white/30 tracking-wider">
          רביעיות
        </span>
        <span className="text-[10px] text-white/20">מתוך {totalCategories}</span>
      </div>

      {/* Computer */}
      <div className="flex flex-col items-center">
        <span className="text-4xl font-black text-blue-300 drop-shadow-lg">
          {computerScore}
        </span>
        <span className="text-[11px] text-white/50 font-medium">
          🤖 מחשב
        </span>
      </div>
    </div>
  );
}

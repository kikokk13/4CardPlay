"use client";

import type { CategoryId } from "@/engine/types";
import { getCategoryStyle } from "@/lib/categoryColors";

interface CompletedQuartetsProps {
  quartets: readonly CategoryId[];
  categoryName: (id: CategoryId) => string;
  count: number;
  label: string;
  variant: "human" | "computer" | "opponent2";
}

export function CompletedQuartets({
  quartets,
  categoryName,
  count,
  label,
  variant,
}: CompletedQuartetsProps) {
  const labelColor =
    variant === "human"
      ? "text-emerald-300/80"
      : variant === "opponent2"
        ? "text-purple-300/80"
        : "text-blue-300/80";

  const countColor = "text-yellow-300";

  const badgeBg =
    variant === "human"
      ? "bg-emerald-500/15 border-emerald-500/20 text-emerald-200"
      : variant === "opponent2"
        ? "bg-purple-500/15 border-purple-500/20 text-purple-200"
        : "bg-blue-500/15 border-blue-500/20 text-blue-200";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`text-xs font-bold ${labelColor}`}>
        {label}: <span className={`text-base font-black ${countColor}`}>{count}</span>
      </span>

      {quartets.map((catId) => {
        const style = getCategoryStyle(catId);
        return (
          <span
            key={catId}
            className={`${badgeBg} px-2 py-0.5 rounded-lg text-[11px] font-bold border flex items-center gap-1`}
          >
            <span>{style.emoji}</span>
            {categoryName(catId)}
          </span>
        );
      })}

      {count === 0 && (
        <span className="text-[11px] text-white/20">עדיין אין</span>
      )}
    </div>
  );
}

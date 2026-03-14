"use client";

import type { CategoryId } from "@/engine/types";
import { getCategoryStyle } from "@/lib/categoryColors";
import { CategoryIcon } from "./icons/CategoryIcons";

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

  const iconColor =
    variant === "human"
      ? "text-emerald-300"
      : variant === "opponent2"
        ? "text-purple-300"
        : "text-blue-300";

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`text-xs font-bold ${labelColor} flex items-center gap-1`}>
        {label}: <span className={`text-base font-black ${countColor}`}>{count}</span>
      </span>

      {quartets.map((catId) => {
        const style = getCategoryStyle(catId);
        return (
          <span
            key={catId}
            className="quartet-badge"
          >
            <CategoryIcon categoryId={catId} size={13} className={iconColor} />
            <span className="text-white/80">{categoryName(catId)}</span>
          </span>
        );
      })}

      {count === 0 && (
        <span className="text-[11px] text-white/20">עדיין אין</span>
      )}
    </div>
  );
}

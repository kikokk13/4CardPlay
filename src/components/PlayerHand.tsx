"use client";

import { useState } from "react";
import type { CardId, CategoryId } from "@/engine/types";
import { CategoryGroup } from "./CategoryGroup";
import { CompletedQuartets } from "./CompletedQuartets";
import { AvatarIcon } from "./icons/AvatarIcon";

interface PlayerHandProps {
  handGroups: [CategoryId, CardId[]][];
  askableCategories: CategoryId[];
  getMissing: (categoryId: CategoryId) => CardId[];
  cardName: (cardId: CardId) => string;
  categoryName: (categoryId: CategoryId) => string;
  onAskForCard: (cardId: CardId) => void;
  disabled: boolean;
  totalCards: number;
  completedQuartets: string[];
  quartetCount: number;
  isActive: boolean;
}

export function PlayerHand({
  handGroups,
  askableCategories,
  getMissing,
  cardName,
  categoryName,
  onAskForCard,
  disabled,
  totalCards,
  completedQuartets,
  quartetCount,
  isActive,
}: PlayerHandProps) {
  const [expandedCategory, setExpandedCategory] = useState<CategoryId | null>(
    null,
  );

  return (
    <div
      className={`
        game-section p-2.5 sm:p-4 transition-all duration-500
        ${isActive ? "zone-active-human" : "zone-inactive"}
      `}
    >
      {/* Header row */}
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="bg-white/10 text-white/70 px-2.5 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-black border border-white/10">
            {totalCards} קלפים
          </span>
          {isActive && (
            <span className="bg-emerald-500/30 text-emerald-200 text-[9px] sm:text-[10px] font-bold px-1.5 sm:px-2 py-0.5 rounded-full border border-emerald-400/30">
              תורך!
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <span className="text-white/90 font-black text-sm sm:text-base">!השחקן שלך</span>
          <AvatarIcon variant="player" size={28} />
        </div>
      </div>

      {/* Cards */}
      {handGroups.length === 0 ? (
        <div className="text-center text-white/30 py-4 sm:py-6 text-xs sm:text-sm">
          אין קלפים ביד
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 mb-2 sm:mb-3">
          {handGroups.map(([catId, cardIds]) => {
            const canAsk = askableCategories.includes(catId);
            const missing = getMissing(catId);

            return (
              <CategoryGroup
                key={catId}
                categoryId={catId}
                categoryName={categoryName(catId)}
                heldCards={cardIds.map((id) => ({ id, name: cardName(id) }))}
                missingCards={missing.map((id) => ({
                  id,
                  name: cardName(id),
                }))}
                canAsk={canAsk}
                isExpanded={expandedCategory === catId}
                onToggle={() =>
                  setExpandedCategory(
                    expandedCategory === catId ? null : catId,
                  )
                }
                onAskForCard={(cardId) => {
                  onAskForCard(cardId);
                  setExpandedCategory(null);
                }}
                disabled={disabled}
              />
            );
          })}
        </div>
      )}

      {/* Completed quartets */}
      <CompletedQuartets
        quartets={completedQuartets}
        categoryName={categoryName}
        count={quartetCount}
        label="הרביעיות שלך"
        variant="human"
      />
    </div>
  );
}

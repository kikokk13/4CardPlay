"use client";

import type { CardId, CategoryId } from "@/engine/types";
import { cardIndexOf } from "@/engine/deck";
import { Card } from "./Card";
import { getCategoryStyle } from "@/lib/categoryColors";
import { CategoryIcon } from "./icons/CategoryIcons";

interface CategoryGroupProps {
  categoryId: CategoryId;
  categoryName: string;
  heldCards: { id: CardId; name: string }[];
  missingCards: { id: CardId; name: string }[];
  canAsk: boolean;
  isExpanded: boolean;
  onToggle: () => void;
  onAskForCard: (cardId: CardId) => void;
  disabled: boolean;
}

export function CategoryGroup({
  categoryId,
  categoryName,
  heldCards,
  missingCards,
  canAsk,
  isExpanded,
  onToggle,
  onAskForCard,
  disabled,
}: CategoryGroupProps) {
  const progress = heldCards.length;
  const style = getCategoryStyle(categoryId);

  return (
    <div
      className={`
        rounded-lg sm:rounded-xl p-2 sm:p-3 transition-all duration-200
        ${isExpanded
          ? "bg-white/15 ring-1 ring-white/20 shadow-lg"
          : "bg-white/5 hover:bg-white/8"
        }
      `}
    >
      {/* Category header */}
      <button
        onClick={() => canAsk && !disabled && onToggle()}
        disabled={!canAsk || disabled}
        className={`
          w-full flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-medium
          transition-colors rounded-lg px-1.5 sm:px-2 py-1
          ${canAsk && !disabled
            ? "hover:bg-white/10 cursor-pointer"
            : "cursor-default opacity-50"
          }
        `}
      >
        <CategoryIcon categoryId={categoryId} size={16} className="text-white/80" />
        <span className="font-bold text-white/90 text-xs sm:text-sm">{categoryName}</span>
        {/* Progress pips */}
        <span className="flex gap-0.5 sm:gap-1 mr-1">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className={`w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full border transition-all ${
                i < progress
                  ? "border-yellow-400 bg-yellow-400 shadow-sm shadow-yellow-400/30"
                  : "border-white/20 bg-white/5"
              }`}
            />
          ))}
        </span>
        {canAsk && !disabled && (
          <span className="text-[9px] sm:text-[11px] text-yellow-300/80 mr-auto font-normal">
            {isExpanded ? "▲ סגור" : "▼ בחר"}
          </span>
        )}
      </button>

      {/* Cards */}
      <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-1.5 sm:mt-2 justify-center">
        {heldCards.map((card) => (
          <Card
            key={card.id}
            name={card.name}
            categoryId={categoryId}
            categoryName={categoryName}
            cardIndex={cardIndexOf(card.id)}
          />
        ))}

        {isExpanded &&
          missingCards.map((card) => (
            <Card
              key={card.id}
              name={card.name}
              categoryId={categoryId}
              categoryName={categoryName}
              cardIndex={cardIndexOf(card.id)}
              ghost
              onClick={() => onAskForCard(card.id)}
              disabled={disabled}
            />
          ))}
      </div>
    </div>
  );
}

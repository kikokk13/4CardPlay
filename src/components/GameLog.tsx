"use client";

import { useRef, useEffect } from "react";
import type { LogEntry, CardId, CategoryId, PlayerId } from "@/engine/types";
import { categoryOfCard } from "@/engine/deck";

interface GameLogProps {
  log: readonly LogEntry[];
  cardName: (cardId: CardId) => string;
  categoryName: (categoryId: CategoryId) => string;
  /** Which seat the viewing player is — determines 1st/2nd person text. */
  mySeat?: PlayerId;
  opponentLabel?: string;
  /** Player order for 3-player labeling. */
  playerOrder?: PlayerId[];
  /** Map of seat -> display name (from multiplayer). */
  playerNames?: Record<string, string>;
}

/** Get a display label for a player seat relative to the viewer. */
function getPlayerLabel(
  seat: PlayerId,
  mySeat: PlayerId,
  playerOrder?: PlayerId[],
  playerNames?: Record<string, string>,
): string {
  if (seat === mySeat) return "אתה";

  // Use player name if available
  if (playerNames?.[seat]) return playerNames[seat];

  if (!playerOrder || playerOrder.length <= 2) {
    return "המחשב";
  }

  // 3-player: label opponents as "יריב 1", "יריב 2"
  const opponents = playerOrder.filter((p) => p !== mySeat);
  const idx = opponents.indexOf(seat);
  return `יריב ${idx + 1}`;
}

function getPlayerIcon(
  seat: PlayerId,
  mySeat: PlayerId,
  playerOrder?: PlayerId[],
): string {
  if (seat === mySeat) return "🧑";
  if (!playerOrder || playerOrder.length <= 2) return "🤖";
  return "👤";
}

function formatEntry(
  entry: LogEntry,
  cardName: (id: CardId) => string,
  catName: (id: CategoryId) => string,
  mySeat: PlayerId,
  playerOrder?: PlayerId[],
  playerNames?: Record<string, string>,
): { icon: string; text: string } {
  const card = cardName(entry.cardId);
  const category = catName(categoryOfCard(entry.cardId));
  const isMe = entry.player === mySeat;
  const isTargetMe = entry.targetPlayer === mySeat;

  const askerLabel = getPlayerLabel(entry.player, mySeat, playerOrder, playerNames);
  const targetLabel = getPlayerLabel(entry.targetPlayer, mySeat, playerOrder, playerNames);
  const icon = getPlayerIcon(entry.player, mySeat, playerOrder);

  if (isMe) {
    // I asked someone
    if (entry.success) {
      return {
        icon: "✅",
        text: `ביקשת "${card}" (${category}) מ${targetLabel} — נתן לך!`,
      };
    }
    if (entry.drewFromDeck) {
      return {
        icon: "📦",
        text: `ביקשת "${card}" (${category}) מ${targetLabel} — אין! לקחת קלף מהקופה`,
      };
    }
    return { icon: "❌", text: `ביקשת "${card}" (${category}) מ${targetLabel} — אין!` };
  }

  if (isTargetMe) {
    // Someone asked me
    if (entry.success) {
      return {
        icon,
        text: `${askerLabel} ביקש ממך "${card}" (${category}) — נתת לו!`,
      };
    }
    if (entry.drewFromDeck) {
      return {
        icon,
        text: `${askerLabel} ביקש ממך "${card}" (${category}) — אין לך! לקח מהקופה`,
      };
    }
    return {
      icon,
      text: `${askerLabel} ביקש ממך "${card}" (${category}) — אין לך!`,
    };
  }

  // Two other players interacting (3-player case)
  if (entry.success) {
    return {
      icon,
      text: `${askerLabel} ביקש מ${targetLabel} "${card}" (${category}) — קיבל!`,
    };
  }
  if (entry.drewFromDeck) {
    return {
      icon,
      text: `${askerLabel} ביקש מ${targetLabel} "${card}" (${category}) — אין! לקח מהקופה`,
    };
  }
  return {
    icon,
    text: `${askerLabel} ביקש מ${targetLabel} "${card}" (${category}) — אין!`,
  };
}

function formatQuartet(
  entry: LogEntry,
  catName: (id: CategoryId) => string,
  mySeat: PlayerId,
  playerOrder?: PlayerId[],
  playerNames?: Record<string, string>,
): string | null {
  if (!entry.completedQuartet) return null;
  const who = entry.player === mySeat
    ? "השלמת"
    : `${getPlayerLabel(entry.player, mySeat, playerOrder, playerNames)} השלים`;
  return `🎉 ${who} רביעייה: ${catName(entry.completedQuartet)}!`;
}

export function GameLog({
  log,
  cardName,
  categoryName,
  mySeat = "player1",
  playerOrder,
  playerNames,
}: GameLogProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [log.length]);

  if (log.length === 0) {
    return (
      <div className="text-center text-white/25 text-xs sm:text-sm py-4 sm:py-6">
        המשחק התחיל — בחר קטגוריה ובקש קלף
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-0.5 sm:gap-1 max-h-40 sm:max-h-64 overflow-y-auto game-log-scroll">
      {log.map((entry, i) => {
        const { icon, text } = formatEntry(entry, cardName, categoryName, mySeat, playerOrder, playerNames);
        const quartetText = formatQuartet(entry, categoryName, mySeat, playerOrder, playerNames);

        return (
          <div key={i} className="log-entry-appear">
            <div
              className={`
                flex items-start gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-[13px] leading-relaxed
                ${entry.success
                  ? "bg-emerald-500/12 text-emerald-100"
                  : "bg-red-500/10 text-red-200/80"
                }
              `}
            >
              <span className="text-xs sm:text-sm shrink-0 mt-0.5">{icon}</span>
              <span>{text}</span>
            </div>

            {quartetText && (
              <div className="flex items-start gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 rounded-lg text-[11px] sm:text-[13px] leading-relaxed bg-yellow-500/15 text-yellow-200 mt-0.5">
                <span className="text-xs sm:text-sm shrink-0 mt-0.5">⭐</span>
                <span className="font-bold">{quartetText}</span>
              </div>
            )}
          </div>
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
}

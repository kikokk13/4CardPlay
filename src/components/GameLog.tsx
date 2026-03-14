"use client";

import { useRef, useEffect } from "react";
import type { LogEntry, CardId, CategoryId, PlayerId } from "@/engine/types";
import { categoryOfCard } from "@/engine/deck";
import { CheckCircle2, XCircle, Star, ArrowDownToLine, ChevronRight, Menu } from "lucide-react";

interface GameLogProps {
  log: readonly LogEntry[];
  cardName: (cardId: CardId) => string;
  categoryName: (categoryId: CategoryId) => string;
  mySeat?: PlayerId;
  opponentLabel?: string;
  playerOrder?: PlayerId[];
  playerNames?: Record<string, string>;
}

function getPlayerLabel(
  seat: PlayerId,
  mySeat: PlayerId,
  playerOrder?: PlayerId[],
  playerNames?: Record<string, string>,
): string {
  if (seat === mySeat) return "אתה";
  if (playerNames?.[seat]) return playerNames[seat];
  if (!playerOrder || playerOrder.length <= 2) return "המחשב";
  const opponents = playerOrder.filter((p) => p !== mySeat);
  const idx = opponents.indexOf(seat);
  return `יריב ${idx + 1}`;
}

interface FormattedEntry {
  actionLabel: string;
  detail: string;
  success: boolean;
  drewFromDeck: boolean;
}

function formatEntry(
  entry: LogEntry,
  cardName: (id: CardId) => string,
  catName: (id: CategoryId) => string,
  mySeat: PlayerId,
  playerOrder?: PlayerId[],
  playerNames?: Record<string, string>,
): FormattedEntry {
  const card = cardName(entry.cardId);
  const category = catName(categoryOfCard(entry.cardId));
  const isMe = entry.player === mySeat;
  const isTargetMe = entry.targetPlayer === mySeat;
  const askerLabel = getPlayerLabel(entry.player, mySeat, playerOrder, playerNames);
  const targetLabel = getPlayerLabel(entry.targetPlayer, mySeat, playerOrder, playerNames);

  if (isMe) {
    if (entry.success) {
      return { actionLabel: "בקשת", detail: `'${card}' מ${targetLabel} – נתן לך!`, success: true, drewFromDeck: false };
    }
    if (entry.drewFromDeck) {
      return { actionLabel: "בקשת", detail: `'${card}' מ${targetLabel} – אין! לקחת מהקופה`, success: false, drewFromDeck: true };
    }
    return { actionLabel: "בקשת", detail: `'${card}' מ${targetLabel} – אין!`, success: false, drewFromDeck: false };
  }

  if (isTargetMe) {
    if (entry.success) {
      return { actionLabel: `${askerLabel} ביקש`, detail: `ממך '${card}' (${category}) – נתת לו!`, success: true, drewFromDeck: false };
    }
    if (entry.drewFromDeck) {
      return { actionLabel: `${askerLabel} ביקש`, detail: `ממך '${card}' (${category}) – אין! לקח מהקופה`, success: false, drewFromDeck: true };
    }
    return { actionLabel: `${askerLabel} ביקש`, detail: `ממך '${card}' (${category}) – אין!`, success: false, drewFromDeck: false };
  }

  if (entry.success) {
    return { actionLabel: `${askerLabel} ביקש`, detail: `מ${targetLabel} '${card}' (${category}) – קיבל!`, success: true, drewFromDeck: false };
  }
  if (entry.drewFromDeck) {
    return { actionLabel: `${askerLabel} ביקש`, detail: `מ${targetLabel} '${card}' (${category}) – אין! לקח מהקופה`, success: false, drewFromDeck: true };
  }
  return { actionLabel: `${askerLabel} ביקש`, detail: `מ${targetLabel} '${card}' (${category}) – אין!`, success: false, drewFromDeck: false };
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
  return `${who} רביעייה: ${catName(entry.completedQuartet)}!`;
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
    <div className="max-h-48 sm:max-h-64 overflow-y-auto game-log-scroll">
      <div className="flex flex-col gap-1 sm:gap-1.5">
        {log.map((entry, i) => {
          const formatted = formatEntry(entry, cardName, categoryName, mySeat, playerOrder, playerNames);
          const quartetText = formatQuartet(entry, categoryName, mySeat, playerOrder, playerNames);

          return (
            <div key={i} className="log-entry-appear">
              {/* Quartet completion (shown first/above if present) */}
              {quartetText && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] sm:text-[13px] leading-relaxed bg-yellow-500/20 text-yellow-200 mb-1">
                  <Star size={15} className="text-yellow-400 fill-yellow-400 shrink-0" />
                  <span className="font-bold">{quartetText}</span>
                </div>
              )}

              {/* Main entry */}
              <div
                className={`
                  flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] sm:text-[13px] leading-relaxed
                  ${formatted.success
                    ? "bg-emerald-500/15 text-emerald-100"
                    : "bg-white/5 text-white/60"
                  }
                `}
              >
                {/* Status icon */}
                <span className="shrink-0">
                  {formatted.success ? (
                    <CheckCircle2 size={16} className="text-emerald-400" />
                  ) : formatted.drewFromDeck ? (
                    <ArrowDownToLine size={16} className="text-blue-300/70" />
                  ) : (
                    <XCircle size={16} className="text-red-400/60" />
                  )}
                </span>

                {/* Text */}
                <span className="flex-1">
                  <span className="font-bold">{formatted.actionLabel}</span>{" "}
                  {formatted.detail}
                </span>
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

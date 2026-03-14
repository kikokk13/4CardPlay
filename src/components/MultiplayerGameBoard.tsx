"use client";

import { useState, useEffect, useCallback } from "react";
import { useMultiplayerStore } from "@/store/multiplayerStore";
import type { PlayerId, CardId } from "@/engine/types";
import { OpponentHand } from "./OpponentHand";
import { PlayerHand } from "./PlayerHand";
import { DeckPile } from "./DeckPile";
import { GameLog } from "./GameLog";
import { TurnIndicator } from "./TurnIndicator";
import { GameOverDialog } from "./GameOverDialog";

/** Get display name for a seat — uses actual player name from OpponentInfo. */
function getSeatDisplayName(seat: PlayerId, mySeat: PlayerId, opponents: { seat: PlayerId; name?: string }[], myName?: string): string {
  if (seat === mySeat) return myName ?? "אתה";
  const opp = opponents.find((o) => o.seat === seat);
  return opp?.name ?? "יריב";
}

interface MultiplayerGameBoardProps {
  onLeave: () => void;
}

export function MultiplayerGameBoard({ onLeave }: MultiplayerGameBoardProps) {
  const roomId = useMultiplayerStore((s) => s.roomId);
  const mySeat = useMultiplayerStore((s) => s.mySeat);
  const askForCard = useMultiplayerStore((s) => s.askForCard);
  const requestRematch = useMultiplayerStore((s) => s.requestRematch);
  const leave = useMultiplayerStore((s) => s.leave);

  // Subscribe to playerView to trigger re-renders
  const playerView = useMultiplayerStore((s) => s.playerView);
  const error = useMultiplayerStore((s) => s.error);
  const clearError = useMultiplayerStore((s) => s.clearError);
  const leaveMessage = useMultiplayerStore((s) => s.leaveMessage);
  const clearLeaveMessage = useMultiplayerStore((s) => s.clearLeaveMessage);

  const isMyTurn = useMultiplayerStore((s) => s.getIsMyTurn)();
  const isGameOver = useMultiplayerStore((s) => s.getIsGameOver)();
  const myHandGroups = useMultiplayerStore((s) => s.getMyHandGroups)();
  const askableCategories = useMultiplayerStore((s) => s.getAskableCategories)();
  const myScore = useMultiplayerStore((s) => s.getMyScore)();
  const deckCount = useMultiplayerStore((s) => s.getDeckCount)();
  const getCardName = useMultiplayerStore((s) => s.getCardName);
  const getCategoryName = useMultiplayerStore((s) => s.getCategoryName);
  const getMissing = useMultiplayerStore((s) => s.getMissing);
  const log = useMultiplayerStore((s) => s.getLog)();
  const winner = useMultiplayerStore((s) => s.getWinner)();
  const myCardCount = useMultiplayerStore((s) => s.getMyCardCount)();
  const myQuartets = useMultiplayerStore((s) => s.getMyCompletedQuartets)();
  const opponents = useMultiplayerStore((s) => s.getOpponents)();
  const is3Player = useMultiplayerStore((s) => s.getIs3Player)();

  // For 3-player: after picking a card, show target selection popup
  const [pendingCardId, setPendingCardId] = useState<CardId | null>(null);
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);

  // Browser beforeunload warning during active game
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (playerView?.status === "playing") {
        e.preventDefault();
      }
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [playerView?.status]);

  const handleAskForCard = useCallback((cardId: CardId) => {
    if (is3Player) {
      // Show target selection popup
      setPendingCardId(cardId);
    } else {
      // 2-player: ask the only opponent
      askForCard(cardId);
    }
  }, [is3Player, askForCard]);

  const handleSelectTarget = useCallback((targetPlayer: PlayerId) => {
    if (pendingCardId) {
      askForCard(pendingCardId, targetPlayer);
      setPendingCardId(null);
    }
  }, [pendingCardId, askForCard]);

  const handleLeave = () => {
    if (playerView?.status === "playing") {
      setShowLeaveConfirm(true);
    } else {
      leave();
      onLeave();
    }
  };

  const confirmLeave = () => {
    setShowLeaveConfirm(false);
    leave();
    onLeave();
  };

  // Determine whose turn it is for the turn indicator
  const currentTurnSeat = playerView?.currentTurn;
  const isOpponentTurn = !isMyTurn && !isGameOver;
  const myName = playerView?.myName;
  const currentTurnLabel = currentTurnSeat && mySeat
    ? getSeatDisplayName(currentTurnSeat, mySeat, opponents, myName)
    : "היריב";

  // Score display for all players
  const allScores = [
    { seat: mySeat ?? "player1", label: myName ?? "אתה", score: myScore },
    ...opponents.map((opp) => ({
      seat: opp.seat,
      label: opp.name ?? "יריב",
      score: opp.completedQuartets.length,
    })),
  ];

  // For GameOverDialog: pass scores array
  const totalOpponentScore = opponents.reduce((sum, o) => sum + o.completedQuartets.length, 0);

  return (
    <div className="game-table">
      <div className="relative z-10 max-w-6xl mx-auto px-2 py-2 sm:p-4 flex flex-col gap-2 sm:gap-3">
        {/* Title bar */}
        <header className="flex items-center justify-between gap-2">
          <button
            onClick={handleLeave}
            className="text-[10px] sm:text-[11px] text-white/20 hover:text-white/50 underline underline-offset-2 cursor-pointer transition-colors shrink-0"
          >
            עזוב
          </button>
          <div className="text-center min-w-0">
            <h1 className="text-sm sm:text-xl font-black text-yellow-300/80 drop-shadow">
              רביעיות
            </h1>
            <span className="text-[8px] sm:text-[10px] text-white/25 block">
              חדר: {roomId}
            </span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm shrink-0">
            {allScores.map((s, i) => (
              <span key={s.seat} className="flex items-center gap-0.5 sm:gap-1">
                {i > 0 && <span className="text-white/20">-</span>}
                <span className={i === 0 ? "text-emerald-300 font-black" : "text-blue-300 font-black"}>
                  {s.score}
                </span>
              </span>
            ))}
          </div>
        </header>

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 border border-red-400/30 rounded-lg px-3 py-1.5 text-red-200 text-xs sm:text-sm text-center">
            {error}
            <button
              onClick={clearError}
              className="mr-2 text-red-300/60 hover:text-red-200 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Leave message (player left / AI takeover) */}
        {leaveMessage && (
          <div className="bg-orange-500/20 border border-orange-400/30 rounded-lg px-3 py-1.5 text-orange-200 text-xs sm:text-sm text-center">
            {leaveMessage}
            <button
              onClick={clearLeaveMessage}
              className="mr-2 text-orange-300/60 hover:text-orange-200 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Turn Banner */}
        <TurnIndicator
          isHumanTurn={isMyTurn}
          isAIThinking={false}
          isGameOver={isGameOver}
          opponentLabel={currentTurnLabel}
        />

        {/* Opponent Zones */}
        {opponents.map((opp, idx) => {
          const label = opp.name ?? "יריב";
          const isTheirTurn = currentTurnSeat === opp.seat && !isGameOver;

          return (
            <OpponentHand
              key={opp.seat}
              cardCount={opp.cardCount}
              completedQuartets={[...opp.completedQuartets]}
              quartetCount={opp.completedQuartets.length}
              categoryName={getCategoryName}
              isActive={isTheirTurn}
              label={label}
              icon={opp.connected ? "👤" : "🔌"}
              variant={idx === 0 ? "opponent1" : "opponent2"}
            />
          );
        })}

        {/* Deck */}
        <div className="flex items-center justify-center py-0.5 sm:py-2">
          <DeckPile count={deckCount} />
        </div>

        {/* My Zone */}
        <PlayerHand
          handGroups={myHandGroups}
          askableCategories={askableCategories}
          getMissing={getMissing}
          cardName={getCardName}
          categoryName={getCategoryName}
          onAskForCard={handleAskForCard}
          disabled={!isMyTurn || isGameOver}
          totalCards={myCardCount}
          completedQuartets={[...myQuartets]}
          quartetCount={myScore}
          isActive={isMyTurn && !isGameOver}
        />

        {/* Action Log */}
        <div className="bg-black/25 backdrop-blur-sm rounded-lg sm:rounded-2xl p-2 sm:p-4 border border-white/8">
          <div className="flex items-center gap-1.5 mb-1.5 sm:mb-2">
            <span className="text-xs sm:text-base">📋</span>
            <h3 className="text-[10px] sm:text-sm font-black text-white/50">מה קרה?</h3>
          </div>
          <GameLog
            log={log}
            cardName={getCardName}
            categoryName={getCategoryName}
            mySeat={mySeat ?? "player1"}
            opponentLabel="היריב"
            playerOrder={playerView?.playerOrder}
            playerNames={playerView ? Object.fromEntries(
              [{ seat: playerView.mySeat, name: playerView.myName }, ...playerView.opponents].map(p => [p.seat, p.name])
            ) : undefined}
          />
        </div>

        {/* Bottom spacer for safe area */}
        <div className="h-2 sm:h-0" />
      </div>

      {/* Target selection popup for 3-player */}
      {pendingCardId && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl overflow-hidden max-w-xs w-full shadow-2xl border border-white/10">
            <div className="text-center py-4 px-4">
              <div className="text-2xl sm:text-3xl mb-2">🎯</div>
              <h3 className="text-base sm:text-lg font-black text-white mb-1">ממי לבקש?</h3>
              <p className="text-xs sm:text-sm text-white/40 mb-4">
                בחר שחקן לבקש ממנו את הקלף
              </p>
              <div className="flex flex-col gap-2">
                {opponents.map((opp, idx) => {
                  return (
                    <button
                      key={opp.seat}
                      onClick={() => handleSelectTarget(opp.seat)}
                      className={`
                        w-full py-3 rounded-xl font-bold text-sm sm:text-base transition-all cursor-pointer active:scale-95
                        ${idx === 0
                          ? "bg-blue-500/30 border border-blue-400/30 text-blue-200 hover:bg-blue-500/40"
                          : "bg-purple-500/30 border border-purple-400/30 text-purple-200 hover:bg-purple-500/40"
                        }
                      `}
                    >
                      {opp.connected ? "👤" : "🤖"} {opp.name ?? "יריב"} ({opp.cardCount} קלפים)
                    </button>
                  );
                })}
              </div>
              <button
                onClick={() => setPendingCardId(null)}
                className="mt-3 text-xs text-white/30 hover:text-white/60 underline cursor-pointer"
              >
                ביטול
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Leave confirmation dialog */}
      {showLeaveConfirm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-b from-gray-800 to-gray-900 rounded-2xl overflow-hidden max-w-xs w-full shadow-2xl border border-white/10">
            <div className="text-center py-5 px-4">
              <div className="text-3xl mb-2">🚪</div>
              <h3 className="text-lg font-black text-white mb-2">בטוח שברצונך לעזוב?</h3>
              <p className="text-xs sm:text-sm text-white/40 mb-4">
                {is3Player
                  ? "המחשב ישחק במקומך"
                  : "המשחק ייגמר"
                }
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowLeaveConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl bg-white/10 border border-white/15 text-white/70 font-bold text-sm hover:bg-white/15 cursor-pointer transition-all"
                >
                  להישאר
                </button>
                <button
                  onClick={confirmLeave}
                  className="flex-1 py-2.5 rounded-xl bg-red-500/30 border border-red-400/30 text-red-200 font-bold text-sm hover:bg-red-500/40 cursor-pointer transition-all"
                >
                  לעזוב
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Game Over */}
      {isGameOver && (
        <GameOverDialog
          winner={winner}
          humanScore={myScore}
          computerScore={totalOpponentScore}
          onNewGame={requestRematch}
          mySeat={mySeat ?? "player1"}
          opponentLabel="יריבים"
          newGameLabel="משחק נוסף"
          allScores={allScores}
        />
      )}
    </div>
  );
}

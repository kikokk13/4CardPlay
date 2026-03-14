"use client";

import { useGameStore } from "@/store/gameStore";
import { OpponentHand } from "./OpponentHand";
import { PlayerHand } from "./PlayerHand";
import { DeckPile } from "./DeckPile";
import { GameLog } from "./GameLog";
import { TurnIndicator } from "./TurnIndicator";
import { GameOverDialog } from "./GameOverDialog";

export function GameBoard() {
  const gameState = useGameStore((s) => s.gameState);
  const isAIThinking = useGameStore((s) => s.isAIThinking);
  const askForCard = useGameStore((s) => s.askForCard);
  const startNewGame = useGameStore((s) => s.startNewGame);

  const isHumanTurn = useGameStore((s) => s.getIsHumanTurn)();
  const isGameOver = useGameStore((s) => s.getIsGameOver)();
  const humanHandGroups = useGameStore((s) => s.getHumanHandGroups)();
  const askableCategories = useGameStore((s) => s.getAskableCategories)();
  const humanScore = useGameStore((s) => s.getHumanScore)();
  const computerScore = useGameStore((s) => s.getComputerScore)();
  const computerCardCount = useGameStore((s) => s.getComputerCardCount)();
  const deckCount = useGameStore((s) => s.getDeckCount)();
  const getCardName = useGameStore((s) => s.getCardName);
  const getCategoryName = useGameStore((s) => s.getCategoryName);
  const getMissing = useGameStore((s) => s.getMissing);

  const isComputerTurn = !isHumanTurn && !isGameOver;

  return (
    <div className="game-table">
      <div className="relative z-10 max-w-6xl mx-auto px-2 py-2 sm:p-4 flex flex-col gap-2 sm:gap-3">

        {/* Title bar */}
        <header className="flex items-center justify-between gap-2">
          <button
            onClick={startNewGame}
            className="text-[10px] sm:text-[11px] text-white/20 hover:text-white/50 underline underline-offset-2 cursor-pointer transition-colors shrink-0"
          >
            משחק חדש
          </button>
          <h1 className="text-base sm:text-xl font-black text-yellow-300/80 drop-shadow">
            רביעיות
          </h1>
          <div className="flex items-center gap-2 sm:gap-3 text-xs sm:text-sm shrink-0">
            <span className="text-emerald-300 font-black">{humanScore}</span>
            <span className="text-white/20">-</span>
            <span className="text-blue-300 font-black">{computerScore}</span>
          </div>
        </header>

        {/* Turn Banner */}
        <TurnIndicator
          isHumanTurn={isHumanTurn}
          isAIThinking={isAIThinking}
          isGameOver={isGameOver}
        />

        {/* Computer Zone */}
        <OpponentHand
          cardCount={computerCardCount}
          completedQuartets={[...gameState.players.player2.completedQuartets]}
          quartetCount={computerScore}
          categoryName={getCategoryName}
          isActive={isComputerTurn}
        />

        {/* Deck */}
        <div className="flex items-center justify-center py-1 sm:py-2">
          <DeckPile count={deckCount} />
        </div>

        {/* Player Zone */}
        <PlayerHand
          handGroups={humanHandGroups}
          askableCategories={askableCategories}
          getMissing={getMissing}
          cardName={getCardName}
          categoryName={getCategoryName}
          onAskForCard={askForCard}
          disabled={!isHumanTurn || isAIThinking || isGameOver}
          totalCards={gameState.players.player1.hand.length}
          completedQuartets={[...gameState.players.player1.completedQuartets]}
          quartetCount={humanScore}
          isActive={isHumanTurn && !isGameOver}
        />

        {/* Action Log */}
        <div className="bg-black/25 backdrop-blur-sm rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-white/8">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-sm sm:text-base">📋</span>
            <h3 className="text-xs sm:text-sm font-black text-white/50">מה קרה?</h3>
            <span className="text-[9px] sm:text-[10px] text-white/20 mr-auto">
              {gameState.log.length > 0
                ? `${Math.min(gameState.log.length, 10)} אירועים אחרונים`
                : ""}
            </span>
          </div>
          <GameLog
            log={gameState.log}
            cardName={getCardName}
            categoryName={getCategoryName}
            mySeat="player1"
          />
        </div>
      </div>

      {/* Game Over */}
      {isGameOver && (
        <GameOverDialog
          winner={gameState.winner}
          humanScore={humanScore}
          computerScore={computerScore}
          onNewGame={startNewGame}
          mySeat="player1"
        />
      )}
    </div>
  );
}

"use client";

import { useGameStore } from "@/store/gameStore";
import { ScrollText, ChevronRight, Menu } from "lucide-react";
import { OpponentHand } from "./OpponentHand";
import { PlayerHand } from "./PlayerHand";
import { DeckPile } from "./DeckPile";
import { GameLog } from "./GameLog";
import { TurnIndicator } from "./TurnIndicator";
import { GameOverDialog } from "./GameOverDialog";
import { GameHeader } from "./GameHeader";
import { MusicToggle } from "./MusicToggle";

interface GameBoardProps {
  onHome?: () => void;
}

export function GameBoard({ onHome }: GameBoardProps) {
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
      <div className="relative z-10 max-w-6xl mx-auto px-2 py-2 sm:p-4 flex flex-col gap-2.5 sm:gap-3">

        {/* Header */}
        <GameHeader
          scores={[
            { seat: "player1", label: "אתה", score: humanScore, isMe: true },
            { seat: "player2", label: "המחשב", score: computerScore },
          ]}
          onAction={startNewGame}
          actionLabel="משחק חדש"
        />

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
        <div className="log-section p-3 sm:p-4">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <button className="text-white/30 hover:text-white/50 cursor-pointer transition-colors">
                <ChevronRight size={16} />
              </button>
              <button className="text-white/30 hover:text-white/50 cursor-pointer transition-colors">
                <Menu size={14} />
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <h3 className="text-xs sm:text-sm font-black text-white/50">מה קרה?</h3>
              <ScrollText size={14} className="text-white/35" />
            </div>
          </div>
          <GameLog
            log={gameState.log}
            cardName={getCardName}
            categoryName={getCategoryName}
            mySeat="player1"
          />
        </div>

        {/* Bottom spacer */}
        <div className="h-2 sm:h-0" />
      </div>

      {/* Music toggle - floating */}
      <MusicToggle />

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

"use client";

import { create } from "zustand";
import type {
  GameState,
  CardId,
  CategoryId,
  PlayerId,
} from "@/engine/types";
import { createInitialState, applyAsk } from "@/engine/game";
import {
  getAskableCategories,
  getMissingCards,
  getPlayerScore,
  groupHandByCategory,
  getCategoryDef,
  hasValidMoves,
} from "@/engine/queries";
import { getCardDef } from "@/engine/deck";
import { smartAI } from "@/engine/ai";

const AI_DELAY_MS = 900;

interface GameStore {
  // State
  gameState: GameState;
  isAIThinking: boolean;
  lastResult: {
    success: boolean;
    cardId: CardId;
    drewFromDeck: boolean;
    completedQuartet: CategoryId | null;
    player: PlayerId;
  } | null;
  selectedCategory: CategoryId | null;

  // Derived getters (computed from gameState)
  getIsHumanTurn: () => boolean;
  getIsGameOver: () => boolean;
  getHumanHandGroups: () => [CategoryId, CardId[]][];
  getAskableCategories: () => CategoryId[];
  getMissing: (categoryId: CategoryId) => CardId[];
  getHumanScore: () => number;
  getComputerScore: () => number;
  getComputerCardCount: () => number;
  getDeckCount: () => number;
  getCardName: (cardId: CardId) => string;
  getCategoryName: (categoryId: CategoryId) => string;

  // Actions
  selectCategory: (categoryId: CategoryId | null) => void;
  askForCard: (cardId: CardId) => void;
  startNewGame: () => void;
}

// Store AI loop timeout so we can cancel on new game
let aiTimeoutId: ReturnType<typeof setTimeout> | null = null;

export const useGameStore = create<GameStore>((set, get) => ({
  gameState: createInitialState(undefined, ["player1", "player2"]),
  isAIThinking: false,
  lastResult: null,
  selectedCategory: null,

  // --- Derived getters ---

  getIsHumanTurn: () => get().gameState.currentTurn === "player1",
  getIsGameOver: () => get().gameState.status === "finished",

  getHumanHandGroups: () =>
    groupHandByCategory(get().gameState.players.player1.hand),

  getAskableCategories: () =>
    getAskableCategories(get().gameState, "player1"),

  getMissing: (categoryId: CategoryId) =>
    getMissingCards(get().gameState, "player1", categoryId),

  getHumanScore: () => getPlayerScore(get().gameState, "player1"),
  getComputerScore: () => getPlayerScore(get().gameState, "player2"),
  getComputerCardCount: () => get().gameState.players.player2.hand.length,
  getDeckCount: () => get().gameState.deck.length,

  getCardName: (cardId: CardId) => {
    const def = getCardDef(cardId, get().gameState.categories);
    return def?.name ?? cardId;
  },

  getCategoryName: (categoryId: CategoryId) => {
    const def = getCategoryDef(get().gameState.categories, categoryId);
    return def?.name ?? categoryId;
  },

  // --- Actions ---

  selectCategory: (categoryId) => set({ selectedCategory: categoryId }),

  askForCard: (cardId: CardId) => {
    const { gameState, isAIThinking } = get();
    if (gameState.currentTurn !== "player1" || gameState.status !== "playing" || isAIThinking) {
      return;
    }

    const { state: newState, result } = applyAsk(gameState, {
      type: "ASK",
      askingPlayer: "player1",
      targetPlayer: "player2",
      cardId,
    });

    set({
      gameState: newState,
      selectedCategory: null,
      lastResult: {
        success: result.success,
        cardId,
        drewFromDeck: result.drewFromDeck,
        completedQuartet: result.completedQuartet,
        player: "player1",
      },
    });

    // If turn passed to computer, start AI loop
    if (result.turnChanged && newState.status === "playing") {
      runAILoop(newState);
    }
  },

  startNewGame: () => {
    if (aiTimeoutId) {
      clearTimeout(aiTimeoutId);
      aiTimeoutId = null;
    }
    set({
      gameState: createInitialState(undefined, ["player1", "player2"]),
      isAIThinking: false,
      lastResult: null,
      selectedCategory: null,
    });
  },
}));

/** Run the AI turn loop with delays between moves. */
function runAILoop(initialState: GameState) {
  useGameStore.setState({ isAIThinking: true });

  const loop = (state: GameState) => {
    if (state.status === "finished" || state.currentTurn !== "player2") {
      useGameStore.setState({ isAIThinking: false });
      return;
    }

    if (!hasValidMoves(state, "player2")) {
      // Safety: if the AI has the turn but no valid moves,
      // pass the turn to the human player so the game doesn't get stuck.
      const canHumanPlay = hasValidMoves(state, "player1");
      if (!canHumanPlay && state.deck.length === 0) {
        // Nobody can play — end the game
        const p1Score = state.players.player1.completedQuartets.length;
        const p2Score = state.players.player2.completedQuartets.length;
        const winner = p1Score > p2Score ? "player1" as PlayerId : p2Score > p1Score ? "player2" as PlayerId : "draw" as const;
        useGameStore.setState({
          gameState: { ...state, status: "finished", winner },
          isAIThinking: false,
        });
      } else {
        useGameStore.setState({
          gameState: { ...state, currentTurn: "player1", turnNumber: state.turnNumber + 1 },
          isAIThinking: false,
        });
      }
      return;
    }

    aiTimeoutId = setTimeout(() => {
      try {
        const choice = smartAI(state, "player2");
        const { state: newState, result } = applyAsk(state, {
          type: "ASK",
          askingPlayer: "player2",
          targetPlayer: choice.targetPlayer,
          cardId: choice.cardId,
        });

        useGameStore.setState({
          gameState: newState,
          lastResult: {
            success: result.success,
            cardId: choice.cardId,
            drewFromDeck: result.drewFromDeck,
            completedQuartet: result.completedQuartet,
            player: "player2",
          },
        });

        if (result.success && newState.status === "playing") {
          loop(newState);
        } else {
          useGameStore.setState({ isAIThinking: false });
        }
      } catch {
        useGameStore.setState({ isAIThinking: false });
      }
    }, AI_DELAY_MS);
  };

  loop(initialState);
}

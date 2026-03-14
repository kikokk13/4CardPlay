"use client";

import { create } from "zustand";
import type { CardId, CategoryId, PlayerId, LogEntry, CategoryDef } from "@/engine/types";
import type { PlayerView, OpponentInfo } from "@/server/playerView";
import {
  groupHandByCategory,
  getCategoryDef,
} from "@/engine/queries";
import { getCardDef, createCardId } from "@/engine/deck";
import { getSocket, disconnectSocket } from "@/lib/socket";
import type { Socket } from "socket.io-client";

export type LobbyState = "idle" | "creating" | "joining" | "waiting" | "playing";

interface MultiplayerStore {
  // Connection
  roomId: string | null;
  mySeat: PlayerId | null;
  maxPlayers: number;
  currentPlayers: number;
  lobbyState: LobbyState;
  error: string | null;
  /** Per-opponent connection tracking from PlayerView. */
  opponentConnected: boolean; // backward compat: true if at least one opponent is connected

  // Game (from PlayerView)
  playerView: PlayerView | null;
  lastResult: {
    success: boolean;
    cardId: CardId;
    drewFromDeck: boolean;
    completedQuartet: CategoryId | null;
    player: PlayerId;
    targetPlayer?: PlayerId;
  } | null;

  /** Message about player leaving / AI takeover. */
  leaveMessage: string | null;

  // Derived getters — same interface as gameStore for component reuse
  getIsMyTurn: () => boolean;
  getIsGameOver: () => boolean;
  getMyHandGroups: () => [CategoryId, CardId[]][];
  getAskableCategories: () => CategoryId[];
  getMissing: (categoryId: CategoryId) => CardId[];
  getMyScore: () => number;
  getOpponentScore: () => number;
  getOpponentCardCount: () => number;
  getDeckCount: () => number;
  getCardName: (cardId: CardId) => string;
  getCategoryName: (categoryId: CategoryId) => string;
  getLog: () => readonly LogEntry[];
  getCategories: () => readonly CategoryDef[];
  getWinner: () => PlayerId | "draw" | null;
  getMyCardCount: () => number;
  getMyCompletedQuartets: () => readonly CategoryId[];
  getOpponentCompletedQuartets: () => readonly CategoryId[];
  getOpponents: () => OpponentInfo[];
  getPlayerOrder: () => PlayerId[];
  getIs3Player: () => boolean;

  getPlayerName: (seat: PlayerId) => string;

  // Actions
  createRoom: (maxPlayers?: number, name?: string) => void;
  joinRoom: (code: string, name?: string) => void;
  askForCard: (cardId: CardId, targetPlayer?: PlayerId) => void;
  requestRematch: () => void;
  leave: () => void;
  clearError: () => void;
  clearLeaveMessage: () => void;
}

let socketInitialized = false;

function initSocket(socket: Socket, set: (partial: Partial<MultiplayerStore> | ((state: MultiplayerStore) => Partial<MultiplayerStore>)) => void, get: () => MultiplayerStore) {
  if (socketInitialized) return;
  socketInitialized = true;

  socket.on("room:created", ({ roomId, seat, maxPlayers }: { roomId: string; seat: PlayerId; maxPlayers?: number }) => {
    sessionStorage.setItem("mp_roomId", roomId);
    sessionStorage.setItem("mp_seat", seat);
    set({
      roomId,
      mySeat: seat,
      maxPlayers: maxPlayers ?? 2,
      currentPlayers: 1,
      lobbyState: "waiting",
      error: null,
    });
  });

  socket.on("room:joined", ({ roomId, seat, maxPlayers, currentPlayers }: { roomId: string; seat: PlayerId; maxPlayers?: number; currentPlayers?: number }) => {
    sessionStorage.setItem("mp_roomId", roomId);
    sessionStorage.setItem("mp_seat", seat);
    set({
      roomId,
      mySeat: seat,
      lobbyState: "waiting",
      maxPlayers: maxPlayers ?? get().maxPlayers,
      currentPlayers: currentPlayers ?? get().currentPlayers,
      error: null,
    });
  });

  socket.on("room:player-joined", ({ currentPlayers, maxPlayers }: { seat: PlayerId; currentPlayers: number; maxPlayers: number }) => {
    set({ currentPlayers, maxPlayers, opponentConnected: true });
  });

  socket.on("room:error", ({ message }: { message: string }) => {
    set({ error: message });
  });

  socket.on("game:started", (view: PlayerView) => {
    set({ playerView: view, lobbyState: "playing", opponentConnected: true, error: null });
  });

  socket.on("game:state", (view: PlayerView) => {
    set({ playerView: view });
  });

  socket.on("game:result", (result: {
    success: boolean;
    cardId: CardId;
    drewFromDeck: boolean;
    completedQuartet: CategoryId | null;
    player: PlayerId;
    targetPlayer?: PlayerId;
  }) => {
    set({ lastResult: result });
  });

  socket.on("player:disconnected", ({ seat }: { seat: PlayerId }) => {
    // Update view if we have one
    const pv = get().playerView;
    if (pv) {
      const updatedOpponents = pv.opponents.map((opp) =>
        opp.seat === seat ? { ...opp, connected: false } : opp,
      );
      set({
        playerView: { ...pv, opponents: updatedOpponents },
        opponentConnected: updatedOpponents.some((o) => o.connected),
      });
    }
  });

  socket.on("player:reconnected", ({ seat }: { seat: PlayerId }) => {
    const pv = get().playerView;
    if (pv) {
      const updatedOpponents = pv.opponents.map((opp) =>
        opp.seat === seat ? { ...opp, connected: true } : opp,
      );
      set({
        playerView: { ...pv, opponents: updatedOpponents },
        opponentConnected: true,
      });
    }
  });

  socket.on("player:left", ({ seat, gameEnded, message }: { seat: PlayerId; gameEnded: boolean; message: string }) => {
    set({ leaveMessage: message });
    if (gameEnded) {
      // For 2-player: game is effectively over
      const pv = get().playerView;
      if (pv) {
        set({
          playerView: {
            ...pv,
            status: "finished",
            winner: pv.mySeat, // The remaining player wins
          },
        });
      }
    }
  });

  socket.on("disconnect", () => {
    // Try to reconnect automatically
    const roomId = sessionStorage.getItem("mp_roomId");
    const seat = sessionStorage.getItem("mp_seat") as PlayerId | null;
    if (roomId && seat) {
      setTimeout(() => {
        const s = getSocket();
        if (!s.connected) {
          s.connect();
          s.once("connect", () => {
            s.emit("room:rejoin", { roomId, seat });
          });
        }
      }, 1000);
    }
  });
}

export const useMultiplayerStore = create<MultiplayerStore>((set, get) => ({
  roomId: null,
  mySeat: null,
  maxPlayers: 2,
  currentPlayers: 0,
  lobbyState: "idle",
  error: null,
  opponentConnected: false,
  playerView: null,
  lastResult: null,
  leaveMessage: null,

  // ── Derived getters ──

  getIsMyTurn: () => {
    const pv = get().playerView;
    return pv ? pv.currentTurn === pv.mySeat : false;
  },

  getIsGameOver: () => {
    const pv = get().playerView;
    return pv?.status === "finished";
  },

  getMyHandGroups: () => {
    const pv = get().playerView;
    return pv ? groupHandByCategory(pv.myHand) : [];
  },

  getAskableCategories: () => {
    const pv = get().playerView;
    if (!pv) return [];
    const categoriesInHand = new Set(pv.myHand.map((c) => c.split("::")[0]));
    const completedSet = new Set(pv.myCompletedQuartets);
    return [...categoriesInHand].filter((catId) => !completedSet.has(catId));
  },

  getMissing: (categoryId: CategoryId) => {
    const pv = get().playerView;
    if (!pv) return [];
    const category = pv.categories.find((c) => c.id === categoryId);
    if (!category) return [];
    const allCards = category.cardNames.map((_, i) => createCardId(categoryId, i));
    const heldSet = new Set(pv.myHand);
    return allCards.filter((cardId) => !heldSet.has(cardId));
  },

  getMyScore: () => get().playerView?.myCompletedQuartets.length ?? 0,
  getOpponentScore: () => {
    // First opponent score (backward compat)
    const pv = get().playerView;
    return pv?.opponents[0]?.completedQuartets.length ?? 0;
  },
  getOpponentCardCount: () => {
    const pv = get().playerView;
    return pv?.opponents[0]?.cardCount ?? 0;
  },
  getDeckCount: () => get().playerView?.deckCount ?? 0,

  getCardName: (cardId: CardId) => {
    const pv = get().playerView;
    if (!pv) return cardId;
    const def = getCardDef(cardId, pv.categories);
    return def?.name ?? cardId;
  },

  getCategoryName: (categoryId: CategoryId) => {
    const pv = get().playerView;
    if (!pv) return categoryId;
    const def = getCategoryDef(pv.categories, categoryId);
    return def?.name ?? categoryId;
  },

  getLog: () => get().playerView?.log ?? [],
  getCategories: () => get().playerView?.categories ?? [],
  getWinner: () => {
    const pv = get().playerView;
    if (!pv || pv.status !== "finished") return null;
    return pv.winner;
  },
  getMyCardCount: () => get().playerView?.myHand.length ?? 0,
  getMyCompletedQuartets: () => get().playerView?.myCompletedQuartets ?? [],
  getOpponentCompletedQuartets: () => get().playerView?.opponents[0]?.completedQuartets ?? [],

  getOpponents: () => get().playerView?.opponents ?? [],
  getPlayerOrder: () => get().playerView?.playerOrder ?? [],
  getIs3Player: () => (get().playerView?.playerOrder?.length ?? 0) > 2,

  getPlayerName: (seat: PlayerId) => {
    const pv = get().playerView;
    if (!pv) return seat;
    if (seat === pv.mySeat) return pv.myName ?? "אתה";
    const opp = pv.opponents.find((o) => o.seat === seat);
    return opp?.name ?? seat;
  },

  // ── Actions ──

  createRoom: (maxPlayers?: number, name?: string) => {
    const socket = getSocket();
    initSocket(socket, set, get);
    const mp = maxPlayers ?? 2;
    set({ lobbyState: "creating", error: null, maxPlayers: mp });

    const doEmit = () => {
      socket.emit("room:create", { maxPlayers: mp, name });
    };

    if (socket.connected) {
      doEmit();
    } else {
      socket.connect();
      socket.once("connect", doEmit);
    }
  },

  joinRoom: (code: string, name?: string) => {
    const socket = getSocket();
    initSocket(socket, set, get);
    set({ lobbyState: "joining", error: null });

    const doEmit = () => {
      socket.emit("room:join", { roomId: code.toUpperCase(), name });
    };

    if (socket.connected) {
      doEmit();
    } else {
      socket.connect();
      socket.once("connect", doEmit);
    }
  },

  askForCard: (cardId: CardId, targetPlayer?: PlayerId) => {
    const { roomId, playerView } = get();
    if (!roomId || !playerView) return;
    if (playerView.currentTurn !== playerView.mySeat) return;
    if (playerView.status !== "playing") return;

    const socket = getSocket();
    socket.emit("game:ask", { roomId, cardId, targetPlayer });
  },

  requestRematch: () => {
    const { roomId } = get();
    if (!roomId) return;
    const socket = getSocket();
    set({ leaveMessage: null });
    socket.emit("game:rematch", { roomId });
  },

  leave: () => {
    // Emit leave event before disconnecting
    const socket = getSocket();
    if (socket.connected) {
      socket.emit("room:leave");
    }
    disconnectSocket();
    socketInitialized = false;
    sessionStorage.removeItem("mp_roomId");
    sessionStorage.removeItem("mp_seat");
    set({
      roomId: null,
      mySeat: null,
      maxPlayers: 2,
      currentPlayers: 0,
      lobbyState: "idle",
      error: null,
      opponentConnected: false,
      playerView: null,
      lastResult: null,
      leaveMessage: null,
    });
  },

  clearError: () => set({ error: null }),
  clearLeaveMessage: () => set({ leaveMessage: null }),
}));

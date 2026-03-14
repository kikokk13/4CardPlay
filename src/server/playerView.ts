import type { GameState, PlayerId, CardId, CategoryId, CategoryDef, LogEntry } from "../engine/types";

/** Information about a single opponent visible to the local player. */
export interface OpponentInfo {
  seat: PlayerId;
  name: string;
  cardCount: number;
  completedQuartets: CategoryId[];
  connected: boolean;
}

/**
 * What a single player can see — opponent hands and deck contents are hidden.
 * This is the security boundary: clients never receive cards they shouldn't see.
 */
export interface PlayerView {
  myHand: CardId[];
  myCompletedQuartets: CategoryId[];
  /** Array of opponents (supports 2 and 3 player games). */
  opponents: OpponentInfo[];
  /** @deprecated Use opponents array instead. Kept for backward compat during transition. */
  opponentCardCount: number;
  /** @deprecated Use opponents array instead. */
  opponentCompletedQuartets: CategoryId[];
  deckCount: number;
  currentTurn: PlayerId;
  playerOrder: PlayerId[];
  status: "idle" | "playing" | "finished";
  winner: PlayerId | "draw" | null;
  turnNumber: number;
  log: LogEntry[];
  categories: CategoryDef[];
  mySeat: PlayerId;
  myName: string;
}

/**
 * Build a player view for a specific seat.
 * @param connectedSeats - Set of seats that are currently connected (for opponent status).
 */
export function getPlayerView(
  state: GameState,
  seat: PlayerId,
  connectedSeats?: Set<PlayerId>,
  playerNames?: Map<PlayerId, string>,
): PlayerView {
  const { playerOrder } = state;

  // Build opponents array
  const opponents: OpponentInfo[] = playerOrder
    .filter((pid) => pid !== seat)
    .map((pid) => ({
      seat: pid,
      name: playerNames?.get(pid) ?? pid,
      cardCount: state.players[pid].hand.length,
      completedQuartets: [...state.players[pid].completedQuartets],
      connected: connectedSeats ? connectedSeats.has(pid) : true,
    }));

  // Backward compat: first opponent's data
  const firstOpponent = opponents[0];

  // Strip drawn card info from log entries for opponents' draws
  const sanitizedLog = state.log.map((entry) => {
    // Hide what card opponents drew from the deck
    if (entry.player !== seat && entry.drawnCardId) {
      return { ...entry, drawnCardId: null };
    }
    return entry;
  });

  return {
    myHand: [...state.players[seat].hand],
    myCompletedQuartets: [...state.players[seat].completedQuartets],
    opponents,
    opponentCardCount: firstOpponent?.cardCount ?? 0,
    opponentCompletedQuartets: firstOpponent?.completedQuartets ?? [],
    deckCount: state.deck.length,
    currentTurn: state.currentTurn,
    playerOrder,
    status: state.status,
    winner: state.winner,
    turnNumber: state.turnNumber,
    log: sanitizedLog,
    categories: [...state.categories],
    mySeat: seat,
    myName: playerNames?.get(seat) ?? seat,
  };
}

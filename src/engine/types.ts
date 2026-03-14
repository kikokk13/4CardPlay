// ---- Identifiers ----

export type CategoryId = string;
export type CardId = string; // format: "categoryId::index"
export type PlayerId = "player1" | "player2" | "player3";

/** All valid player IDs for runtime checks. */
export const ALL_PLAYER_IDS: readonly PlayerId[] = ["player1", "player2", "player3"];

// ---- Card & Category Definitions ----

export interface CardDef {
  readonly id: CardId;
  readonly categoryId: CategoryId;
  readonly name: string;
}

export interface CategoryDef {
  readonly id: CategoryId;
  readonly name: string;
  readonly cardNames: readonly string[];
}

// ---- Player State ----

export interface PlayerState {
  readonly hand: CardId[];
  readonly completedQuartets: CategoryId[];
}

// ---- Log Entry ----

export interface LogEntry {
  readonly turnNumber: number;
  readonly player: PlayerId;
  readonly targetPlayer: PlayerId;
  readonly cardId: CardId;
  readonly success: boolean;
  readonly drewFromDeck: boolean;
  readonly drawnCardId: CardId | null;
  readonly completedQuartet: CategoryId | null;
}

// ---- Game State (fully serializable — no Map/Set/functions) ----

export interface GameState {
  readonly players: Record<PlayerId, PlayerState>;
  readonly playerOrder: PlayerId[];
  readonly deck: CardId[]; // central deck
  readonly currentTurn: PlayerId;
  readonly status: "idle" | "playing" | "finished";
  readonly winner: PlayerId | "draw" | null;
  readonly turnNumber: number;
  readonly log: LogEntry[];
  readonly categories: CategoryDef[];
}

// ---- Actions ----

export interface AskAction {
  readonly type: "ASK";
  readonly askingPlayer: PlayerId;
  readonly targetPlayer: PlayerId;
  readonly cardId: CardId;
}

// ---- Results ----

export interface AskResult {
  readonly success: boolean;
  readonly drewFromDeck: boolean;
  readonly drawnCardId: CardId | null;
  readonly completedQuartet: CategoryId | null;
  readonly turnChanged: boolean;
  readonly gameEnded: boolean;
}

// ---- AI ----

export interface AIChoice {
  readonly cardId: CardId;
  readonly targetPlayer: PlayerId;
}

export type AIStrategy = (state: GameState, playerId: PlayerId) => AIChoice;

import type {
  GameState,
  AskAction,
  AskResult,
  PlayerId,
  CardId,
  CategoryId,
  CategoryDef,
  PlayerState,
} from "./types";
import { createDeck, shuffleDeck, dealCards, drawCard, categoryOfCard } from "./deck";
import { CARDS_PER_CATEGORY, INITIAL_HAND_SIZE, DEFAULT_CATEGORIES } from "./constants";
import { shouldGameEnd, hasValidMoves } from "./queries";

// ---- Player order helpers ----

/** Get the next player in order after `currentPlayer`. */
export function nextPlayerInOrder(
  playerOrder: readonly PlayerId[],
  currentPlayer: PlayerId,
): PlayerId {
  const idx = playerOrder.indexOf(currentPlayer);
  return playerOrder[(idx + 1) % playerOrder.length];
}

/** Get all other players besides `playerId`. */
export function getOtherPlayers(
  playerOrder: readonly PlayerId[],
  playerId: PlayerId,
): PlayerId[] {
  return playerOrder.filter((p) => p !== playerId);
}

// ---- Validation ----

export function validateAsk(
  state: GameState,
  action: AskAction,
): { valid: boolean; reason?: string } {
  if (state.status !== "playing") {
    return { valid: false, reason: "המשחק לא פעיל" };
  }
  if (state.currentTurn !== action.askingPlayer) {
    return { valid: false, reason: "זה לא התור שלך" };
  }
  if (action.askingPlayer === action.targetPlayer) {
    return { valid: false, reason: "אי אפשר לבקש מעצמך" };
  }
  if (!state.playerOrder.includes(action.targetPlayer)) {
    return { valid: false, reason: "שחקן יעד לא קיים" };
  }

  const asker = state.players[action.askingPlayer];
  const cardCategory = categoryOfCard(action.cardId);
  const hasCardFromCategory = asker.hand.some(
    (c) => categoryOfCard(c) === cardCategory,
  );
  if (!hasCardFromCategory) {
    return { valid: false, reason: "אין לך קלפים מהקטגוריה הזו" };
  }
  if (asker.hand.includes(action.cardId)) {
    return { valid: false, reason: "הקלף הזה כבר אצלך" };
  }

  return { valid: true };
}

// ---- State Creation ----

/** Create an empty player state. */
function emptyPlayerState(): PlayerState {
  return { hand: [], completedQuartets: [] };
}

export function createInitialState(
  categories: CategoryDef[] = DEFAULT_CATEGORIES,
  playerOrder: PlayerId[] = ["player1", "player2"],
): GameState {
  const deck = shuffleDeck(createDeck(categories));
  const playerCount = playerOrder.length;
  const { hands, remaining } = dealCards(deck, playerCount, INITIAL_HAND_SIZE);

  // Build players record with all 3 possible IDs (unused ones stay empty)
  const players: Record<PlayerId, PlayerState> = {
    player1: emptyPlayerState(),
    player2: emptyPlayerState(),
    player3: emptyPlayerState(),
  };

  // Assign dealt hands to active players
  playerOrder.forEach((pid, i) => {
    players[pid] = { hand: hands[i], completedQuartets: [] };
  });

  return {
    players,
    playerOrder,
    deck: remaining,
    currentTurn: playerOrder[0],
    status: "playing",
    winner: null,
    turnNumber: 1,
    log: [],
    categories,
  };
}

// ---- Quartet Detection ----

/** Check hand for a completed quartet, returns the category ID or null. */
function findCompletedQuartet(
  hand: readonly CardId[],
  completedQuartets: readonly CategoryId[],
): CategoryId | null {
  const counts = new Map<string, number>();
  for (const cardId of hand) {
    const cat = categoryOfCard(cardId);
    if (completedQuartets.includes(cat)) continue;
    counts.set(cat, (counts.get(cat) ?? 0) + 1);
    if (counts.get(cat)! >= CARDS_PER_CATEGORY) return cat;
  }
  return null;
}

/** Remove all cards of a category from a hand and add to completed quartets.
 *  Keeps checking for more quartets (in case a draw completed one too). */
function resolveQuartets(
  hand: CardId[],
  completedQuartets: CategoryId[],
): { hand: CardId[]; completedQuartets: CategoryId[]; newQuartets: CategoryId[] } {
  const newQuartets: CategoryId[] = [];
  let currentHand = [...hand];
  const currentQuartets = [...completedQuartets];

  let found = findCompletedQuartet(currentHand, currentQuartets);
  while (found !== null) {
    currentHand = currentHand.filter((c) => categoryOfCard(c) !== found);
    currentQuartets.push(found);
    newQuartets.push(found);
    found = findCompletedQuartet(currentHand, currentQuartets);
  }

  return { hand: currentHand, completedQuartets: currentQuartets, newQuartets };
}

// ---- Find next player with valid moves ----

/** Find the next player in order who has valid moves. Returns null if nobody can play. */
function findNextActivePlayer(
  state: GameState,
  startAfter: PlayerId,
): PlayerId | null {
  const { playerOrder } = state;
  let candidate = nextPlayerInOrder(playerOrder, startAfter);

  for (let i = 0; i < playerOrder.length; i++) {
    if (hasValidMoves(state, candidate)) {
      return candidate;
    }
    candidate = nextPlayerInOrder(playerOrder, candidate);
  }
  return null;
}

// ---- Winner determination ----

function determineWinner(state: GameState): PlayerId | "draw" {
  const scores = state.playerOrder.map((pid) => ({
    pid,
    score: state.players[pid].completedQuartets.length,
  }));
  scores.sort((a, b) => b.score - a.score);

  const maxScore = scores[0].score;
  const winners = scores.filter((s) => s.score === maxScore);

  if (winners.length > 1) return "draw";
  return winners[0].pid;
}

// ---- Core Action ----

export function applyAsk(
  state: GameState,
  action: AskAction,
): { state: GameState; result: AskResult } {
  const validation = validateAsk(state, action);
  if (!validation.valid) {
    throw new Error(`Invalid action: ${validation.reason}`);
  }

  const target = state.players[action.targetPlayer];
  const asker = state.players[action.askingPlayer];
  const success = target.hand.includes(action.cardId);

  let askerHand: CardId[];
  let targetHand: CardId[];
  let currentDeck = [...state.deck];
  let drewFromDeck = false;
  let drawnCardId: CardId | null = null;

  if (success) {
    // Transfer card from target to asker
    targetHand = target.hand.filter((c) => c !== action.cardId);
    askerHand = [...asker.hand, action.cardId];
  } else {
    // Failed ask — draw from deck if possible
    askerHand = [...asker.hand];
    targetHand = [...target.hand];

    const drawn = drawCard(currentDeck);
    if (drawn) {
      askerHand.push(drawn.card);
      currentDeck = drawn.newDeck;
      drewFromDeck = true;
      drawnCardId = drawn.card;
    }
  }

  // Resolve quartets for the asker (transfer or draw may complete one)
  const resolved = resolveQuartets(askerHand, [...asker.completedQuartets]);
  askerHand = resolved.hand;
  const askerQuartets = resolved.completedQuartets;
  const completedQuartet = resolved.newQuartets.length > 0 ? resolved.newQuartets[0] : null;

  const turnChanged = !success;
  const nextTurn = turnChanged
    ? nextPlayerInOrder(state.playerOrder, action.askingPlayer)
    : action.askingPlayer;

  const newPlayers: Record<PlayerId, PlayerState> = {
    ...state.players,
    [action.askingPlayer]: {
      hand: askerHand,
      completedQuartets: askerQuartets,
    },
    [action.targetPlayer]: {
      hand: targetHand,
      completedQuartets: state.players[action.targetPlayer].completedQuartets,
    },
  };

  // Build new state before checking game end
  let newState: GameState = {
    ...state,
    players: newPlayers,
    deck: currentDeck,
    currentTurn: nextTurn,
    turnNumber: turnChanged ? state.turnNumber + 1 : state.turnNumber,
    log: [
      ...state.log,
      {
        turnNumber: state.turnNumber,
        player: action.askingPlayer,
        targetPlayer: action.targetPlayer,
        cardId: action.cardId,
        success,
        drewFromDeck,
        drawnCardId,
        completedQuartet,
      },
    ],
  };

  // Check game end
  let gameEnded = shouldGameEnd(newState);

  // Handle case where current player (asker on success, or next on fail) has no valid moves.
  // This can happen when a successful ask completes a quartet leaving the asker with 0 cards,
  // or when the next player simply has no cards to ask from.
  const playerToCheck = newState.currentTurn;
  if (!gameEnded && !hasValidMoves(newState, playerToCheck)) {
    // Try auto-draw from deck
    if (newState.deck.length > 0) {
      const drawn = drawCard(newState.deck);
      if (drawn) {
        const pState = newState.players[playerToCheck];
        const resolvedDraw = resolveQuartets(
          [...pState.hand, drawn.card],
          [...pState.completedQuartets],
        );
        newState = {
          ...newState,
          players: {
            ...newState.players,
            [playerToCheck]: {
              hand: resolvedDraw.hand,
              completedQuartets: resolvedDraw.completedQuartets,
            },
          },
          deck: drawn.newDeck,
        };
        gameEnded = shouldGameEnd(newState);
      }
    }

    // If still no valid moves, find the next player who can play
    if (!gameEnded && !hasValidMoves(newState, playerToCheck)) {
      const activePlayer = findNextActivePlayer(newState, playerToCheck);
      if (activePlayer) {
        newState = {
          ...newState,
          currentTurn: activePlayer,
          turnNumber: newState.turnNumber + (activePlayer !== playerToCheck ? 1 : 0),
        };
        // Also need to ensure this new player can play; if not, keep searching
        if (!hasValidMoves(newState, activePlayer) && newState.deck.length > 0) {
          const drawn2 = drawCard(newState.deck);
          if (drawn2) {
            const p2State = newState.players[activePlayer];
            const resolved2 = resolveQuartets(
              [...p2State.hand, drawn2.card],
              [...p2State.completedQuartets],
            );
            newState = {
              ...newState,
              players: {
                ...newState.players,
                [activePlayer]: {
                  hand: resolved2.hand,
                  completedQuartets: resolved2.completedQuartets,
                },
              },
              deck: drawn2.newDeck,
            };
            gameEnded = shouldGameEnd(newState);
          }
        }
      } else {
        // Nobody can play — game ends
        gameEnded = true;
      }
    }
  }

  if (gameEnded) {
    const winner = determineWinner(newState);
    newState = { ...newState, status: "finished", winner };
  }

  return {
    state: newState,
    result: {
      success,
      drewFromDeck,
      drawnCardId,
      completedQuartet,
      turnChanged,
      gameEnded,
    },
  };
}

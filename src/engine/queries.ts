import type { CardId, CategoryId, GameState, PlayerId, CategoryDef } from "./types";
import { categoryOfCard, createCardId } from "./deck";
import { CARDS_PER_CATEGORY } from "./constants";

/** Categories where the player holds at least 1 card (and hasn't completed the quartet). */
export function getAskableCategories(
  state: GameState,
  playerId: PlayerId,
): CategoryId[] {
  const player = state.players[playerId];
  const categoriesInHand = new Set(player.hand.map(categoryOfCard));
  const completedSet = new Set(player.completedQuartets);
  return [...categoriesInHand].filter((catId) => !completedSet.has(catId));
}

/** Cards from a category that the player does NOT hold — what they can ask for. */
export function getMissingCards(
  state: GameState,
  playerId: PlayerId,
  categoryId: CategoryId,
): CardId[] {
  const player = state.players[playerId];
  const category = state.categories.find((c) => c.id === categoryId);
  if (!category) return [];

  const allCardsInCategory: CardId[] = category.cardNames.map((_, i) =>
    createCardId(categoryId, i),
  );
  const heldSet = new Set(player.hand);
  return allCardsInCategory.filter((cardId) => !heldSet.has(cardId));
}

/** Cards from a specific category that the player currently holds. */
export function getHeldCardsInCategory(
  hand: readonly CardId[],
  categoryId: CategoryId,
): CardId[] {
  return hand.filter((cardId) => categoryOfCard(cardId) === categoryId);
}

/** Number of completed quartets for a player. */
export function getPlayerScore(state: GameState, playerId: PlayerId): number {
  return state.players[playerId].completedQuartets.length;
}

/** How many cards from a category a player holds. */
export function getCategoryProgress(
  hand: readonly CardId[],
  categoryId: CategoryId,
): number {
  return hand.filter((c) => categoryOfCard(c) === categoryId).length;
}

/** Group a hand by category, returning sorted entries [categoryId, cardIds]. */
export function groupHandByCategory(
  hand: readonly CardId[],
): [CategoryId, CardId[]][] {
  const groups = new Map<CategoryId, CardId[]>();
  for (const cardId of hand) {
    const catId = categoryOfCard(cardId);
    const existing = groups.get(catId) ?? [];
    existing.push(cardId);
    groups.set(catId, existing);
  }
  // Sort: most cards first
  return [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
}

/** Get category definition by ID. */
export function getCategoryDef(
  categories: readonly CategoryDef[],
  categoryId: CategoryId,
): CategoryDef | undefined {
  return categories.find((c) => c.id === categoryId);
}

/** Check if a player has any valid ask moves. */
export function hasValidMoves(state: GameState, playerId: PlayerId): boolean {
  return getAskableCategories(state, playerId).length > 0;
}

/** Check if the game should end. Game ends when:
 *  - All quartets are completed, OR
 *  - Deck is empty AND no player can make a valid ask
 */
export function shouldGameEnd(state: GameState): boolean {
  const totalQuartets = state.playerOrder.reduce(
    (sum, pid) => sum + state.players[pid].completedQuartets.length,
    0,
  );

  if (totalQuartets >= state.categories.length) return true;

  if (state.deck.length === 0) {
    const anyoneCanAsk = state.playerOrder.some((pid) => hasValidMoves(state, pid));
    if (!anyoneCanAsk) return true;
  }

  return false;
}

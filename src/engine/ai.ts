import type { CardId, GameState, PlayerId, AIChoice } from "./types";
import { categoryOfCard } from "./deck";
import { getAskableCategories, getMissingCards, getCategoryProgress } from "./queries";
import { getOtherPlayers } from "./game";

/** Random AI: picks a random valid ask and a random target. */
export function randomAI(state: GameState, playerId: PlayerId): AIChoice {
  const categories = getAskableCategories(state, playerId);
  const catId = categories[Math.floor(Math.random() * categories.length)];
  const missing = getMissingCards(state, playerId, catId);
  const cardId = missing[Math.floor(Math.random() * missing.length)];
  const others = getOtherPlayers(state.playerOrder, playerId);
  const targetPlayer = others[Math.floor(Math.random() * others.length)];
  return { cardId, targetPlayer };
}

/**
 * Smart AI:
 *  1. Highest priority: ask for the 4th card to complete a quartet (3/4 held)
 *  2. Prefer categories with more cards held (closer to completion)
 *  3. Use game log to guess what opponents might hold
 *  4. Prefer opponents with more cards (higher chance of having what we need)
 *  5. Random tiebreaker
 */
export function smartAI(state: GameState, playerId: PlayerId): AIChoice {
  const hand = state.players[playerId].hand;
  const askable = getAskableCategories(state, playerId);
  const others = getOtherPlayers(state.playerOrder, playerId);

  if (askable.length === 0) {
    throw new Error("AI has no valid moves");
  }

  // Build scored list of all possible (cardId, targetPlayer) pairs
  type ScoredAsk = { cardId: CardId; targetPlayer: PlayerId; score: number };
  const scoredAsks: ScoredAsk[] = [];

  for (const catId of askable) {
    const held = getCategoryProgress(hand, catId);
    const missing = getMissingCards(state, playerId, catId);

    for (const cardId of missing) {
      for (const target of others) {
        let score = held * 10;

        // Huge bonus for completing a quartet
        if (held === 3) score += 100;

        // Prefer opponents with more cards (higher chance of having what we need)
        const targetCardCount = state.players[target].hand.length;
        score += targetCardCount * 2;

        // Check log: if this opponent previously asked about this category
        const targetAskedFromCategory = state.log.some(
          (e) => e.player === target && categoryOfCard(e.cardId) === catId,
        );
        if (targetAskedFromCategory) score += 5;

        // Check if this opponent was given this specific card at some point
        const targetReceivedCard = state.log.some(
          (e) => e.success && e.player === target && e.cardId === cardId,
        );
        if (targetReceivedCard) score += 8;

        // Check if this opponent successfully asked for cards in this category recently
        const targetHoldsCategoryCards = state.log.some(
          (e) =>
            e.success &&
            e.player === target &&
            categoryOfCard(e.cardId) === catId,
        );
        if (targetHoldsCategoryCards) score += 6;

        scoredAsks.push({ cardId, targetPlayer: target, score });
      }
    }
  }

  // Sort by score descending
  scoredAsks.sort((a, b) => b.score - a.score);

  // Pick randomly among top-tier (within 5 points of best)
  const bestScore = scoredAsks[0].score;
  const topTier = scoredAsks.filter((a) => a.score >= bestScore - 5);
  return topTier[Math.floor(Math.random() * topTier.length)];
}

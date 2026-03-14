import type { CardId, CategoryDef, CardDef } from "./types";

export function createCardId(categoryId: string, index: number): CardId {
  return `${categoryId}::${index}`;
}

export function categoryOfCard(cardId: CardId): string {
  return cardId.split("::")[0];
}

export function cardIndexOf(cardId: CardId): number {
  return parseInt(cardId.split("::")[1], 10);
}

export function getCardDef(
  cardId: CardId,
  categories: readonly CategoryDef[],
): CardDef | undefined {
  const catId = categoryOfCard(cardId);
  const idx = cardIndexOf(cardId);
  const category = categories.find((c) => c.id === catId);
  if (!category || idx < 0 || idx >= category.cardNames.length) return undefined;
  return { id: cardId, categoryId: catId, name: category.cardNames[idx] };
}

export function createDeck(categories: readonly CategoryDef[]): CardId[] {
  const deck: CardId[] = [];
  for (const cat of categories) {
    for (let i = 0; i < cat.cardNames.length; i++) {
      deck.push(createCardId(cat.id, i));
    }
  }
  return deck;
}

export function shuffleDeck(deck: readonly CardId[]): CardId[] {
  const shuffled = [...deck];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** Deal `cardsPerPlayer` cards to each of `playerCount` players, return hands + remaining deck. */
export function dealCards(
  deck: readonly CardId[],
  playerCount: number,
  cardsPerPlayer: number,
): { hands: CardId[][]; remaining: CardId[] } {
  const totalToDeal = playerCount * cardsPerPlayer;
  const hands: CardId[][] = Array.from({ length: playerCount }, () => []);

  for (let i = 0; i < Math.min(totalToDeal, deck.length); i++) {
    hands[i % playerCount].push(deck[i]);
  }

  return {
    hands,
    remaining: deck.slice(totalToDeal),
  };
}

/** Draw one card from the top of the deck. Returns the drawn card and the new deck. */
export function drawCard(
  deck: readonly CardId[],
): { card: CardId; newDeck: CardId[] } | null {
  if (deck.length === 0) return null;
  return { card: deck[0], newDeck: deck.slice(1) };
}

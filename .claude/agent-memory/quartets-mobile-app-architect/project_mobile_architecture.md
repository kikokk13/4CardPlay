---
name: Mobile app project architecture
description: Key architectural decisions and file layout for the quartets-mobile React Native/Expo project
type: project
---

The mobile app lives at `/Users/roeig/Documents/4 card plays/quartets-mobile/` as a sibling to the web project.

**Stack**: Expo SDK 52, React Native 0.76, Expo Router 4, Zustand 5, React Native Reanimated 3.16

**Engine**: Copied verbatim from the web project's `src/engine/` (types, constants, deck, game, queries, ai). Pure TypeScript, zero DOM deps. Only change: added `?? ""` / `?? "0"` guards for `noUncheckedIndexedAccess`.

**Key patterns**:
- `gameStore.ts` wraps the engine with `startGame()`, `askForCard(cardId)`, and derived getters. AI turn loop runs via async/await with delays (1000ms think, 800ms between consecutive turns).
- `uiStore.ts` manages ask flow steps (idle -> pickCategory -> pickCard -> confirm -> result), message queue, and modal state.
- `useGameFlow` hook watches the game log for changes and generates Hebrew messages. It also auto-starts the ask flow when it becomes the human's turn.
- In the MVP, player1=human always asks player2=AI. The "pick opponent" step is skipped since there's only one opponent.
- The player taps a dashed "missing card" ghost in their hand to ask for it (combines category + card selection into one tap).

**Why:** The immediate goal is a polished single-player MVP (human vs smartAI). Multiplayer and online play are future phases; the service layer interface pattern is prepared but not yet implemented.

**How to apply:** When extending the app, keep engine functions pure. All UI state flows through Zustand. Components never import engine functions directly for mutation -- only for display/query helpers like `getCardDef`, `getCategoryDef`, `groupHandByCategory`.

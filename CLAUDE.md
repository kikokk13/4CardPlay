# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Hebrew "רביעיות" (Quartets) card game — browser-based with two modes: human vs computer and real-time multiplayer (Socket.IO, 2 or 3 players). Built with Next.js App Router, React, TypeScript, Tailwind CSS, Zustand.

## Commands

```bash
npm run dev          # Start custom server (Next.js + Socket.IO) via tsx watch server.ts
npm run dev:next     # Start Next.js only (no multiplayer)
npm run build        # Production build (uses Turbopack)
npm run lint         # ESLint
```

The custom server (`server.ts` at project root) wraps Next.js with Socket.IO on the same port. Use `npm run dev` for full functionality.

## Architecture

### Engine Layer (`src/engine/`) — Pure TypeScript, zero React/DOM dependencies

The game engine is pure functions: `(state, action) -> newState`. Used both client-side (computer mode) and server-side (multiplayer).

- **`types.ts`** — All types: `GameState`, `PlayerState`, `CardId`, `CategoryId`, `AskAction`, `AskResult`, `LogEntry`, `AIChoice`. `PlayerId = "player1" | "player2" | "player3"`. `ALL_PLAYER_IDS` constant for runtime checks.
- **`constants.ts`** — 8 Hebrew categories x 4 cards = 32 total. `INITIAL_HAND_SIZE = 4`
- **`deck.ts`** — Card ID format: `"categoryId::index"` (e.g. `"animals::2"`). `createDeck()`, `shuffleDeck()`, `dealCards()`, `drawCard()`, `getCardDef()`, `categoryOfCard()`
- **`game.ts`** — Core reducer: `createInitialState(categories?, playerOrder?)`, `validateAsk()`, `applyAsk()`. Handles card transfer, draw from deck on miss, quartet resolution, game end detection, turn skip when no valid moves. Helpers: `nextPlayerInOrder()`, `getOtherPlayers()`, `determineWinner()` (supports N players with draw detection).
- **`queries.ts`** — Read-only derived state: `getAskableCategories()`, `getMissingCards()`, `groupHandByCategory()`, `shouldGameEnd()`, `hasValidMoves()`. `shouldGameEnd` iterates `state.playerOrder` (not hardcoded players).
- **`ai.ts`** — `smartAI()` returns `AIChoice { cardId, targetPlayer }`. Scores each (cardId, target) pair by: quartet proximity (3/4 highest), target card count (prefer opponents with more cards), opponent log analysis. `randomAI()` for testing.

### Game Rules (critical — do not change)

- Each player starts with 4 cards; remaining cards form the central deck (קופה)
- A player can only ask for a card from a category they already hold at least 1 card from
- On their turn, a player asks a **specific opponent** for a specific card
- On successful ask: card transfers, asking player continues
- On failed ask: asking player draws from deck (if cards remain), turn passes to next in order
- Completed quartet (4 same-category cards) is removed from hand and scored
- Game ends when all quartets completed OR deck empty AND no valid moves remain
- Winner has most quartets; ties result in "draw"

### Server Layer (`src/server/`) — Multiplayer backend

Authoritative game server using Socket.IO. The server holds full `GameState`; clients only receive filtered `PlayerView`.

- **`server.ts`** (project root) — Custom Node HTTP server: `createServer()` + Next.js handler + `new Server(httpServer, { path: "/api/socketio" })`
- **`playerView.ts`** — Security boundary: `getPlayerView(state, seat, connectedSeats?)` strips opponent hands, deck contents, and opponent's drawn card IDs from log. Returns `PlayerView` with `opponents: OpponentInfo[]` array (supports 2+ players).
- **`rooms.ts`** — Room manager with 4-letter codes (no I/O chars). `createRoom(socketId, maxPlayers)`, `joinRoom()`, `rejoinRoom()`, `startGame()`. Supports `maxPlayers: 2 | 3`. `aiControlledSeats: Set<PlayerId>` tracks seats taken over by AI when a player leaves. `getOtherSockets()` replaces old `getOpponentSocket()`.
- **`socketHandlers.ts`** — Socket.IO event handlers: `room:create` (accepts `{ maxPlayers }`), `room:join`, `room:rejoin`, `room:leave`, `game:ask` (accepts `{ roomId, cardId, targetPlayer }`), `game:rematch`, `disconnect`. Server runs `smartAI` for AI-controlled seats with delay. 30-second disconnect grace period before treating as leave.

### Player Leave Detection

- **2-player leave**: Game ends, remaining player wins. `player:left` event with `gameEnded: true`.
- **3-player leave**: Seat marked as AI-controlled. Server runs `smartAI` for that seat's turns. `player:left` event with `gameEnded: false` and message "שחקן עזב. המחשב ישחק במקומו".
- **Client**: `beforeunload` event shows browser confirmation during active game. Leave button shows Hebrew confirmation dialog. `room:leave` emitted before intentional disconnect.
- **Disconnect grace period**: 30 seconds to rejoin before treated as leave.

### State Management (`src/store/`)

- **`gameStore.ts`** — Computer mode (player1=human, player2=AI). Zustand store wrapping the engine. AI turn loop runs via `setTimeout` chain (900ms delay). Uses `smartAI` which returns `AIChoice { cardId, targetPlayer }`.
- **`multiplayerStore.ts`** — Multiplayer mode. Zustand store managing Socket.IO connection, lobby state (`idle`->`creating`->`waiting`->`playing`), and `PlayerView` from server. New getters: `getOpponents()`, `getIs3Player()`, `getPlayerOrder()`. `askForCard(cardId, targetPlayer?)` sends targetPlayer for 3-player games. `createRoom(maxPlayers?)` sends maxPlayers to server. Handles `player:disconnected`, `player:reconnected`, `player:left` events. `leaveMessage` state for AI takeover notifications.

Both stores expose identical derived getter signatures so UI components work in either mode.

### Multiplayer Design

- `PlayerId = "player1" | "player2" | "player3"` — supports 2 or 3 player games
- Room flow: select player count -> create room -> get 4-letter code -> share -> players join -> server starts game when full -> each player gets their `PlayerView`
- `PlayerView.opponents` is an array of `OpponentInfo` (seat, cardCount, completedQuartets, connected)
- Client socket singleton in `src/lib/socket.ts` (lazy init, `autoConnect: false`)

### Components (`src/components/`)

- **`GameBoard.tsx`** — Computer mode board (uses `gameStore`). References `player1`/`player2`.
- **`MultiplayerGameBoard.tsx`** — Multiplayer board (uses `multiplayerStore`). Shows room code, per-opponent connection status. In 3-player mode: renders multiple `OpponentHand` components, shows target selection popup ("from whom?") after picking a card. Leave button with confirmation dialog.
- **`Lobby.tsx`** — Create/join room UI with player count selector (2 or 3), waiting state shows "X/Y players joined"
- **`HomeScreen.tsx`** — Landing with two mode buttons: "נגד המחשב" / "מולטיפלייר"
- **`CategoryGroup.tsx`** — Expandable card group: held cards + ghost "ask" buttons for missing
- **`DeckPile.tsx`** — Visual central deck with card count
- **`Card.tsx`** — Card display (solid/ghost/back variants)
- **`PlayerHand.tsx`** / **`OpponentHand.tsx`** — Hand displays with configurable labels. `OpponentHand` supports `variant: "opponent1" | "opponent2"` for color differentiation.
- **`CompletedQuartets.tsx`** — Supports `variant: "human" | "computer" | "opponent2"` (purple for 3rd player)
- **`TurnIndicator.tsx`** — Shows which player's turn via `opponentLabel` prop
- **`GameLog.tsx`** — Handles 3-way log with `playerOrder` prop: "you asked X from Player2", "Player2 asked Player3 for X", etc.
- **`GameOverDialog.tsx`** — Supports `allScores` prop for 3-player score display

### Key Design Decisions

- `GameState` is fully JSON-serializable (no Map/Set/functions) for wire transfer
- `GameState.playerOrder: PlayerId[]` defines active players and turn order
- `GameState.players` always has all 3 keys (`player1`, `player2`, `player3`); unused ones have empty hands
- Engine has no concept of "computer" — AI logic is external. The store/server decides when to invoke AI
- `resolveQuartets()` loops to handle multiple completions in one action
- RTL set at `<html lang="he" dir="rtl">` in `layout.tsx`
- UI components are mode-agnostic: configurable labels (`label`, `icon`, `opponentLabel`, `mySeat`) allow reuse across computer and multiplayer modes
- `page.tsx` manages app mode as `"home" | "computer" | "lobby" | "multiplayer"` with auto-transition from lobby to multiplayer when `lobbyState === "playing"`

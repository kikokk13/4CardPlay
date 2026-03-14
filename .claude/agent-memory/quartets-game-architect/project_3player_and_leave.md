---
name: 3-player multiplayer and leave detection
description: Implemented 3-player support across engine/server/store/UI layers, plus player leave detection with AI takeover
type: project
---

Implemented two major features on 2026-03-13:

1. **3-player multiplayer**: PlayerId changed from "human"|"computer" to "player1"|"player2"|"player3". GameState gained `playerOrder` array. AI returns `AIChoice { cardId, targetPlayer }` to support targeting specific opponents. Server rooms have `maxPlayers` (2 or 3). PlayerView has `opponents: OpponentInfo[]` array. Lobby has player count selector. MultiplayerGameBoard shows target selection popup in 3-player mode.

2. **Player leave detection**: Server has 30s disconnect grace period. For 2-player, game ends. For 3-player, seat becomes AI-controlled (`aiControlledSeats` Set on Room). Server runs `smartAI` for AI seats. Client has `beforeunload` handler and leave confirmation dialog.

**Why:** To support more players and handle disconnections gracefully.
**How to apply:** All engine functions now use `playerOrder` array instead of hardcoded "human"/"computer". Computer mode uses `["player1", "player2"]` as playerOrder.

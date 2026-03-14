import type { Server, Socket } from "socket.io";
import type { PlayerId, CardId } from "../engine/types";
import { applyAsk, validateAsk } from "../engine/game";
import { hasValidMoves } from "../engine/queries";
import { smartAI } from "../engine/ai";
import { getPlayerView } from "./playerView";
import type { Room } from "./rooms";
import {
  createRoom,
  joinRoom,
  rejoinRoom,
  startGame,
  getRoom,
  getPlayerBySocket,
  getOtherSockets,
  getPlayerNames,
  markDisconnected,
  removePlayer,
  deleteRoom,
  isRoomEmpty,
  connectedPlayerCount,
  getRoomBySocket,
  removeSocketMapping,
  cleanupStaleRooms,
} from "./rooms";

const AI_TURN_DELAY_MS = 1200;
const DISCONNECT_GRACE_MS = 30_000;

/** Track disconnect timers per seat so we can cancel on rejoin. */
const disconnectTimers = new Map<string, ReturnType<typeof setTimeout>>(); // key: "roomId:seat"

/** Build a set of connected seats for the room. */
function getConnectedSeats(room: Room): Set<PlayerId> {
  const connected = new Set<PlayerId>();
  for (const player of room.players.values()) {
    if (player.connected) connected.add(player.seat);
  }
  // AI-controlled seats are always "connected" from a game perspective
  for (const seat of room.aiControlledSeats) {
    connected.add(seat);
  }
  return connected;
}

/** Send each connected player their updated view. */
function broadcastState(io: Server, room: Room): void {
  if (!room.gameState) return;
  const connectedSeats = getConnectedSeats(room);
  const playerNames = getPlayerNames(room);
  for (const [sid, p] of room.players) {
    if (p.connected) {
      io.to(sid).emit("game:state", getPlayerView(room.gameState, p.seat, connectedSeats, playerNames));
    }
  }
}

/** Run AI turn for an AI-controlled seat. */
function runAITurnIfNeeded(io: Server, room: Room): void {
  if (!room.gameState || room.gameState.status !== "playing") return;

  const currentTurn = room.gameState.currentTurn;
  if (!room.aiControlledSeats.has(currentTurn)) return;
  if (!hasValidMoves(room.gameState, currentTurn)) return;

  setTimeout(() => {
    if (!room.gameState || room.gameState.status !== "playing") return;
    if (room.gameState.currentTurn !== currentTurn) return;
    if (!room.aiControlledSeats.has(currentTurn)) return;

    try {
      const choice = smartAI(room.gameState, currentTurn);
      const action = {
        type: "ASK" as const,
        askingPlayer: currentTurn,
        targetPlayer: choice.targetPlayer,
        cardId: choice.cardId,
      };

      const validation = validateAsk(room.gameState, action);
      if (!validation.valid) return;

      const { state: newState, result } = applyAsk(room.gameState, action);
      room.gameState = newState;

      broadcastState(io, room);
      io.to(room.id).emit("game:result", {
        ...result,
        player: currentTurn,
        cardId: choice.cardId,
        targetPlayer: choice.targetPlayer,
      });

      // If AI keeps turn (successful ask), run again
      if (result.success && newState.status === "playing") {
        runAITurnIfNeeded(io, room);
      } else if (newState.status === "playing") {
        // Turn moved to next player, check if that's also AI
        runAITurnIfNeeded(io, room);
      }
    } catch (err) {
      console.error(`[ai] Error during AI turn for ${currentTurn}:`, err);
    }
  }, AI_TURN_DELAY_MS);
}

/** Handle a player leaving: for 2-player end game, for 3-player mark as AI. */
function handlePlayerLeave(io: Server, room: Room, leavingSeat: PlayerId): void {
  const activePlayers = room.maxPlayers;

  if (activePlayers <= 2 || room.maxPlayers === 2) {
    // 2-player game or last pair: end the game
    if (room.gameState && room.gameState.status === "playing") {
      // Notify remaining players
      for (const [sid, p] of room.players) {
        if (p.connected && p.seat !== leavingSeat) {
          io.to(sid).emit("player:left", {
            seat: leavingSeat,
            gameEnded: true,
            message: "היריב עזב את המשחק",
          });
        }
      }
    }
  } else {
    // 3-player game: mark as AI-controlled
    room.aiControlledSeats.add(leavingSeat);

    // Notify remaining players
    for (const [sid, p] of room.players) {
      if (p.connected && p.seat !== leavingSeat) {
        io.to(sid).emit("player:left", {
          seat: leavingSeat,
          gameEnded: false,
          message: "שחקן עזב. המחשב ישחק במקומו",
        });
      }
    }

    // If it's the leaving player's turn, run AI
    if (room.gameState?.currentTurn === leavingSeat) {
      runAITurnIfNeeded(io, room);
    }
  }
}

export function registerSocketHandlers(io: Server): void {
  setInterval(() => cleanupStaleRooms(), 2 * 60 * 1000);

  io.on("connection", (socket: Socket) => {
    console.log(`[ws] + ${socket.id}`);

    // ── Create Room ──
    socket.on("room:create", (payload?: { maxPlayers?: number; name?: string }) => {
      console.log(`[room:create] payload:`, JSON.stringify(payload));
      const maxPlayers = payload?.maxPlayers ?? 2;
      const name = payload?.name || "שחקן 1";
      const { room, seat } = createRoom(socket.id, maxPlayers, name);
      socket.join(room.id);
      socket.emit("room:created", { roomId: room.id, seat, maxPlayers: room.maxPlayers });
      console.log(`[room] created ${room.id} (max ${room.maxPlayers} players)`);
    });

    // ── Join Room ──
    socket.on("room:join", ({ roomId, name }: { roomId: string; name?: string }) => {
      const result = joinRoom(roomId, socket.id, name);
      if ("error" in result) {
        socket.emit("room:error", { message: result.error });
        return;
      }

      const { room, seat } = result;
      socket.join(room.id);
      socket.emit("room:joined", {
        roomId: room.id,
        seat,
        maxPlayers: room.maxPlayers,
        currentPlayers: room.players.size,
      });

      // Notify other players
      const otherSids = getOtherSockets(room, socket.id);
      for (const sid of otherSids) {
        io.to(sid).emit("room:player-joined", {
          seat,
          currentPlayers: room.players.size,
          maxPlayers: room.maxPlayers,
        });
      }

      // Start game if room is full and no game yet
      if (room.players.size === room.maxPlayers && !room.gameState) {
        const connectedSeats = getConnectedSeats(room);
        const playerNames = getPlayerNames(room);
        const state = startGame(room);
        for (const [sid, p] of room.players) {
          io.to(sid).emit("game:started", getPlayerView(state, p.seat, connectedSeats, playerNames));
        }
        console.log(`[game] started in ${room.id} (${room.maxPlayers} players)`);
      }

      // If game in progress (late join / reconnect), send current state
      if (room.gameState) {
        const connectedSeats = getConnectedSeats(room);
        const playerNames = getPlayerNames(room);
        socket.emit("game:state", getPlayerView(room.gameState, seat, connectedSeats, playerNames));
      }
    });

    // ── Rejoin Room (page refresh / reconnect) ──
    socket.on("room:rejoin", ({ roomId, seat }: { roomId: string; seat: PlayerId }) => {
      const result = rejoinRoom(roomId, socket.id, seat);
      if ("error" in result) {
        socket.emit("room:error", { message: result.error });
        return;
      }

      const { room } = result;
      socket.join(room.id);

      // Cancel any pending disconnect timer
      const timerKey = `${room.id}:${seat}`;
      const timer = disconnectTimers.get(timerKey);
      if (timer) {
        clearTimeout(timer);
        disconnectTimers.delete(timerKey);
      }

      socket.emit("room:joined", {
        roomId: room.id,
        seat,
        maxPlayers: room.maxPlayers,
        currentPlayers: room.players.size,
      });

      if (room.gameState) {
        const connectedSeats = getConnectedSeats(room);
        const playerNames = getPlayerNames(room);
        socket.emit("game:state", getPlayerView(room.gameState, seat, connectedSeats, playerNames));
      }

      // Notify others about reconnection
      const otherSids = getOtherSockets(room, socket.id);
      for (const sid of otherSids) {
        io.to(sid).emit("player:reconnected", { seat });
      }

      // Update everyone's view (connection status may have changed)
      broadcastState(io, room);

      console.log(`[room] ${socket.id} rejoined ${room.id} as ${seat}`);
    });

    // ── Ask for Card ──
    socket.on("game:ask", ({ roomId, cardId, targetPlayer }: { roomId: string; cardId: CardId; targetPlayer?: PlayerId }) => {
      const room = getRoom(roomId);
      if (!room?.gameState) {
        socket.emit("room:error", { message: "משחק לא נמצא" });
        return;
      }

      const player = getPlayerBySocket(room, socket.id);
      if (!player) {
        socket.emit("room:error", { message: "שחקן לא נמצא" });
        return;
      }

      // Determine target: explicit for 3-player, implicit for 2-player
      let target: PlayerId;
      if (targetPlayer) {
        target = targetPlayer;
      } else {
        // 2-player fallback: the other player
        const others = room.gameState.playerOrder.filter((p) => p !== player.seat);
        if (others.length !== 1) {
          socket.emit("room:error", { message: "יש לבחור שחקן יעד" });
          return;
        }
        target = others[0];
      }

      const action = {
        type: "ASK" as const,
        askingPlayer: player.seat,
        targetPlayer: target,
        cardId,
      };

      const validation = validateAsk(room.gameState, action);
      if (!validation.valid) {
        socket.emit("room:error", { message: validation.reason ?? "מהלך לא חוקי" });
        return;
      }

      const { state: newState, result } = applyAsk(room.gameState, action);
      room.gameState = newState;

      // Send each player their view
      broadcastState(io, room);

      // Broadcast result for animation
      io.to(room.id).emit("game:result", {
        ...result,
        player: player.seat,
        cardId,
        targetPlayer: target,
      });

      // Check if next turn is an AI-controlled seat
      if (newState.status === "playing") {
        runAITurnIfNeeded(io, room);
      }
    });

    // ── Rematch ──
    socket.on("game:rematch", ({ roomId }: { roomId: string }) => {
      const room = getRoom(roomId);
      if (!room) {
        socket.emit("room:error", { message: "חדר לא נמצא" });
        return;
      }
      const humanCount = connectedPlayerCount(room) + room.aiControlledSeats.size;
      if (humanCount < room.maxPlayers) {
        socket.emit("room:error", { message: "צריך מספיק שחקנים" });
        return;
      }

      const connectedSeats = getConnectedSeats(room);
      const playerNames = getPlayerNames(room);
      const state = startGame(room);
      for (const [sid, p] of room.players) {
        if (p.connected) {
          io.to(sid).emit("game:started", getPlayerView(state, p.seat, connectedSeats, playerNames));
        }
      }

      // If first turn is AI, start it
      runAITurnIfNeeded(io, room);
    });

    // ── Leave Room (intentional) ──
    socket.on("room:leave", () => {
      const room = getRoomBySocket(socket.id);
      if (!room) return;

      const player = removePlayer(room, socket.id);
      if (!player) return;

      socket.leave(room.id);

      if (room.gameState && room.gameState.status === "playing") {
        handlePlayerLeave(io, room, player.seat);
      }

      if (isRoomEmpty(room) && room.aiControlledSeats.size === 0) {
        deleteRoom(room.id);
        console.log(`[room] deleted empty room ${room.id}`);
      }
    });

    // ── Disconnect ──
    socket.on("disconnect", () => {
      const room = getRoomBySocket(socket.id);
      if (room) {
        const player = markDisconnected(room, socket.id);
        removeSocketMapping(socket.id);

        if (player) {
          // Notify others
          for (const [sid, p] of room.players) {
            if (p.connected && sid !== socket.id) {
              io.to(sid).emit("player:disconnected", { seat: player.seat });
            }
          }

          // Update views with connection status
          broadcastState(io, room);

          // Start grace period
          const timerKey = `${room.id}:${player.seat}`;
          const timer = setTimeout(() => {
            disconnectTimers.delete(timerKey);
            // Check if still disconnected
            const currentRoom = getRoom(room.id);
            if (!currentRoom) return;

            let stillDisconnected = true;
            for (const p of currentRoom.players.values()) {
              if (p.seat === player.seat && p.connected) {
                stillDisconnected = false;
                break;
              }
            }

            if (stillDisconnected && currentRoom.gameState?.status === "playing") {
              handlePlayerLeave(io, currentRoom, player.seat);
            }

            // Clean up empty room
            if (isRoomEmpty(currentRoom) && currentRoom.aiControlledSeats.size === 0) {
              deleteRoom(currentRoom.id);
              console.log(`[room] deleted empty room ${currentRoom.id}`);
            }
          }, DISCONNECT_GRACE_MS);

          disconnectTimers.set(timerKey, timer);
        }

        // Immediate cleanup if room truly empty (all disconnected, no AI)
        if (isRoomEmpty(room) && room.aiControlledSeats.size === 0) {
          setTimeout(() => {
            const r = getRoom(room.id);
            if (r && isRoomEmpty(r) && r.aiControlledSeats.size === 0) {
              deleteRoom(room.id);
              console.log(`[room] deleted empty room ${room.id}`);
            }
          }, 5 * 60 * 1000);
        }
      }
      console.log(`[ws] - ${socket.id}`);
    });
  });
}

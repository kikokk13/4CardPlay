import type { GameState, PlayerId } from "../engine/types";
import { createInitialState } from "../engine/game";

export interface RoomPlayer {
  socketId: string;
  seat: PlayerId;
  connected: boolean;
  name: string;
}

export interface Room {
  id: string;
  maxPlayers: number;
  gameState: GameState | null;
  players: Map<string, RoomPlayer>; // keyed by socketId
  aiControlledSeats: Set<PlayerId>;
  createdAt: number;
}

/** Seat assignment order based on maxPlayers. */
const SEAT_ORDER: PlayerId[] = ["player1", "player2", "player3"];

/** Generate a random 4-letter uppercase room code. */
function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I/O to avoid confusion
  let code = "";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// ---- Room storage ----

const rooms = new Map<string, Room>();

/** Reverse lookup: socketId -> roomId for fast disconnect handling. */
const socketToRoom = new Map<string, string>();

export function createRoom(socketId: string, maxPlayers: number = 2, name: string = "שחקן 1"): { room: Room; seat: PlayerId } {
  let code = generateRoomCode();
  while (rooms.has(code)) {
    code = generateRoomCode();
  }

  const clampedMax = Math.max(2, Math.min(3, maxPlayers));
  const seat: PlayerId = "player1";
  const player: RoomPlayer = { socketId, seat, connected: true, name };
  const room: Room = {
    id: code,
    maxPlayers: clampedMax,
    gameState: null,
    players: new Map([[socketId, player]]),
    aiControlledSeats: new Set(),
    createdAt: Date.now(),
  };

  rooms.set(code, room);
  socketToRoom.set(socketId, code);
  return { room, seat };
}

/** Get the next unoccupied seat based on room's maxPlayers. */
function getNextSeat(room: Room): PlayerId | null {
  const occupiedSeats = new Set<PlayerId>();
  for (const player of room.players.values()) {
    occupiedSeats.add(player.seat);
  }
  const availableSeats = SEAT_ORDER.slice(0, room.maxPlayers);
  for (const seat of availableSeats) {
    if (!occupiedSeats.has(seat)) return seat;
  }
  return null;
}

export function joinRoom(
  roomId: string,
  socketId: string,
  name?: string,
): { room: Room; seat: PlayerId } | { error: string } {
  const room = rooms.get(roomId.toUpperCase());
  if (!room) return { error: "חדר לא נמצא" };

  // Check if this socket is already in the room (reconnect case)
  for (const [sid, player] of room.players) {
    if (sid === socketId) {
      player.connected = true;
      return { room, seat: player.seat };
    }
  }

  if (room.players.size >= room.maxPlayers) return { error: "החדר מלא" };

  const seat = getNextSeat(room);
  if (!seat) return { error: "החדר מלא" };

  const defaultName = `שחקן ${room.players.size + 1}`;
  const player: RoomPlayer = { socketId, seat, connected: true, name: name || defaultName };
  room.players.set(socketId, player);
  socketToRoom.set(socketId, room.id);

  return { room, seat };
}

export function rejoinRoom(
  roomId: string,
  socketId: string,
  seat: PlayerId,
): { room: Room } | { error: string } {
  const room = rooms.get(roomId.toUpperCase());
  if (!room) return { error: "חדר לא נמצא" };

  // Find the player with this seat and reassign socket
  for (const [oldSid, player] of room.players) {
    if (player.seat === seat) {
      if (player.connected && oldSid !== socketId) {
        return { error: "שחקן אחר כבר מחובר למקום הזה" };
      }
      // Remove old entry, add new
      room.players.delete(oldSid);
      player.socketId = socketId;
      player.connected = true;
      room.players.set(socketId, player);
      socketToRoom.set(socketId, room.id);

      // If this seat was AI-controlled, remove it from AI control
      room.aiControlledSeats.delete(seat);

      return { room };
    }
  }

  return { error: "מקום לא נמצא בחדר" };
}

export function startGame(room: Room): GameState {
  const playerOrder = SEAT_ORDER.slice(0, room.maxPlayers) as PlayerId[];
  const state = createInitialState(undefined, playerOrder);
  room.gameState = state;
  return state;
}

export function getRoom(roomId: string): Room | undefined {
  return rooms.get(roomId.toUpperCase());
}

export function getPlayerBySocket(room: Room, socketId: string): RoomPlayer | undefined {
  return room.players.get(socketId);
}

/** Get all other connected socket IDs in the room. */
export function getOtherSockets(room: Room, socketId: string): string[] {
  const result: string[] = [];
  for (const [sid, player] of room.players) {
    if (sid !== socketId && player.connected) {
      result.push(sid);
    }
  }
  return result;
}

/** Get all connected socket IDs in the room. */
export function getAllConnectedSockets(room: Room): string[] {
  const result: string[] = [];
  for (const [sid, player] of room.players) {
    if (player.connected) {
      result.push(sid);
    }
  }
  return result;
}

export function markDisconnected(room: Room, socketId: string): RoomPlayer | undefined {
  const player = room.players.get(socketId);
  if (player) {
    player.connected = false;
  }
  return player;
}

/** Remove a player from the room entirely (for leave, not disconnect). */
export function removePlayer(room: Room, socketId: string): RoomPlayer | undefined {
  const player = room.players.get(socketId);
  if (player) {
    room.players.delete(socketId);
    socketToRoom.delete(socketId);
  }
  return player;
}

export function isRoomEmpty(room: Room): boolean {
  for (const player of room.players.values()) {
    if (player.connected) return false;
  }
  return true;
}

/** Count how many human players are still connected. */
export function connectedPlayerCount(room: Room): number {
  let count = 0;
  for (const player of room.players.values()) {
    if (player.connected) count++;
  }
  return count;
}

export function deleteRoom(roomId: string): void {
  rooms.delete(roomId.toUpperCase());
}

/** Find the room a socket is in. */
export function getRoomBySocket(socketId: string): Room | undefined {
  const roomId = socketToRoom.get(socketId);
  if (!roomId) return undefined;
  return rooms.get(roomId);
}

/** Remove socket->room mapping. */
export function removeSocketMapping(socketId: string): void {
  socketToRoom.delete(socketId);
}

/** Get a map of seat -> player name for the room. */
export function getPlayerNames(room: Room): Map<PlayerId, string> {
  const names = new Map<PlayerId, string>();
  for (const player of room.players.values()) {
    names.set(player.seat, player.name);
  }
  return names;
}

/** Clean up rooms older than maxAge ms with no connected players. */
export function cleanupStaleRooms(maxAgeMs: number = 5 * 60 * 1000): void {
  const now = Date.now();
  for (const [id, room] of rooms) {
    if (isRoomEmpty(room) && now - room.createdAt > maxAgeMs) {
      rooms.delete(id);
    }
  }
}

/** Get the socket ID for a specific seat, if connected. */
export function getSocketBySeat(room: Room, seat: PlayerId): string | undefined {
  for (const [sid, player] of room.players) {
    if (player.seat === seat && player.connected) return sid;
  }
  return undefined;
}

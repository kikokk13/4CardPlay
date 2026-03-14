"use client";

import { useState } from "react";
import { useMultiplayerStore } from "@/store/multiplayerStore";
import { Loader, Users, Copy, ArrowRight } from "lucide-react";

interface LobbyProps {
  onBack: () => void;
}

export function Lobby({ onBack }: LobbyProps) {
  const [joinCode, setJoinCode] = useState("");
  const [playerName, setPlayerName] = useState("");
  const [selectedMaxPlayers, setSelectedMaxPlayers] = useState<2 | 3>(2);
  const lobbyState = useMultiplayerStore((s) => s.lobbyState);
  const roomId = useMultiplayerStore((s) => s.roomId);
  const maxPlayers = useMultiplayerStore((s) => s.maxPlayers);
  const currentPlayers = useMultiplayerStore((s) => s.currentPlayers);
  const error = useMultiplayerStore((s) => s.error);
  const createRoom = useMultiplayerStore((s) => s.createRoom);
  const joinRoom = useMultiplayerStore((s) => s.joinRoom);
  const clearError = useMultiplayerStore((s) => s.clearError);
  const leave = useMultiplayerStore((s) => s.leave);

  const handleBack = () => {
    leave();
    onBack();
  };

  // Waiting for opponents
  if (lobbyState === "waiting" && roomId) {
    return (
      <div className="game-table flex flex-col items-center justify-center px-4 py-6">
        <div className="text-center w-full max-w-md relative z-10">
          <Loader size={48} className="text-yellow-300/70 mx-auto mb-4 sm:mb-6 animate-spin" />
          <h2 className="text-xl sm:text-2xl font-black text-white mb-2">ממתינים לשחקנים...</h2>
          <p className="text-white/40 text-xs sm:text-sm mb-2">שתף את הקוד עם חברים</p>
          <p className="text-white/50 text-sm sm:text-base font-bold mb-6 sm:mb-8">
            {currentPlayers}/{maxPlayers} שחקנים
          </p>

          {/* Room code */}
          <div className="bg-black/30 rounded-2xl p-4 sm:p-6 border border-white/10 mb-6 sm:mb-8">
            <p className="text-white/50 text-xs mb-2">קוד החדר:</p>
            <div className="text-3xl sm:text-5xl font-black text-yellow-300 tracking-[0.3em] mb-3">
              {roomId}
            </div>
            <button
              onClick={() => navigator.clipboard.writeText(roomId)}
              className="bg-white/10 border border-white/15 rounded-lg px-4 py-2 text-xs sm:text-sm text-white/70 hover:text-white hover:bg-white/15 cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 mx-auto"
            >
              <Copy size={14} />
              העתק קוד
            </button>
          </div>

          <button
            onClick={handleBack}
            className="text-sm text-white/30 hover:text-white/60 underline cursor-pointer transition-colors"
          >
            חזור
          </button>
        </div>
      </div>
    );
  }

  // Create or Join
  return (
    <div className="game-table flex flex-col items-center justify-center px-4 py-6">
      <div className="text-center w-full max-w-md relative z-10">
        <Users size={48} className="text-blue-300/70 mx-auto mb-4 sm:mb-6" />
        <h2 className="text-2xl sm:text-3xl font-black text-yellow-300 mb-2">מולטיפלייר</h2>
        <p className="text-white/40 text-xs sm:text-sm mb-6 sm:mb-10">שחק מול חברים</p>

        {/* Error */}
        {error && (
          <div className="bg-red-500/20 border border-red-400/30 rounded-xl px-4 py-2 text-red-200 text-sm mb-6 text-center">
            {error}
            <button
              onClick={clearError}
              className="mr-2 text-red-300/60 hover:text-red-200 cursor-pointer"
            >
              ✕
            </button>
          </div>
        )}

        {/* Player name */}
        <div className="mb-4 sm:mb-6">
          <p className="text-white/50 text-xs sm:text-sm mb-2">השם שלך:</p>
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value.slice(0, 12))}
            placeholder="הכנס שם"
            maxLength={12}
            autoComplete="off"
            className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-2.5 text-center text-base font-bold text-white
              placeholder:text-white/20 placeholder:font-normal focus:outline-none focus:border-white/30 focus:bg-white/15 transition-colors"
          />
        </div>

        {/* Player count selector */}
        <div className="mb-4 sm:mb-6">
          <p className="text-white/50 text-xs sm:text-sm mb-2">מספר שחקנים:</p>
          <div className="flex gap-2 justify-center">
            <button
              onClick={() => setSelectedMaxPlayers(2)}
              className={`
                px-5 sm:px-6 py-2 sm:py-2.5 rounded-xl font-bold text-sm sm:text-base transition-all cursor-pointer flex items-center gap-1.5
                ${selectedMaxPlayers === 2
                  ? "bg-yellow-400/90 text-gray-900 shadow-lg"
                  : "bg-white/10 text-white/60 border border-white/15 hover:bg-white/15"
                }
              `}
            >
              <Users size={16} /> 2 שחקנים
            </button>
            <button
              onClick={() => setSelectedMaxPlayers(3)}
              className={`
                px-5 sm:px-6 py-2 sm:py-2.5 rounded-xl font-bold text-sm sm:text-base transition-all cursor-pointer flex items-center gap-1.5
                ${selectedMaxPlayers === 3
                  ? "bg-yellow-400/90 text-gray-900 shadow-lg"
                  : "bg-white/10 text-white/60 border border-white/15 hover:bg-white/15"
                }
              `}
            >
              <Users size={16} /> 3 שחקנים
            </button>
          </div>
        </div>

        {/* Create Room */}
        <div className="mb-6 sm:mb-8">
          <button
            onClick={() => createRoom(selectedMaxPlayers, playerName.trim() || undefined)}
            disabled={lobbyState === "creating" || !playerName.trim()}
            className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-6 py-3.5 sm:py-4 rounded-2xl font-black text-base sm:text-lg
              hover:from-yellow-300 hover:to-yellow-400 transition-all cursor-pointer
              shadow-lg hover:shadow-xl hover:scale-105 active:scale-95
              disabled:opacity-50 disabled:hover:scale-100"
          >
            {lobbyState === "creating" ? "יוצר חדר..." : "צור חדר חדש"}
          </button>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-6 sm:mb-8">
          <div className="flex-1 h-px bg-white/10" />
          <span className="text-white/20 text-sm">או</span>
          <div className="flex-1 h-px bg-white/10" />
        </div>

        {/* Join Room */}
        <div className="flex flex-col gap-2.5">
          <input
            type="text"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 4))}
            placeholder="הכנס קוד חדר"
            maxLength={4}
            inputMode="text"
            autoCapitalize="characters"
            autoComplete="off"
            className="w-full bg-white/10 border border-white/15 rounded-xl px-4 py-3.5 text-center text-2xl font-black text-white
              placeholder:text-white/20 placeholder:text-base placeholder:font-normal tracking-[0.3em] focus:outline-none focus:border-white/30 focus:bg-white/15 transition-colors"
          />
          <button
            onClick={() => joinCode.length === 4 && joinRoom(joinCode, playerName.trim() || undefined)}
            disabled={joinCode.length !== 4 || lobbyState === "joining" || !playerName.trim()}
            className="w-full bg-white/10 border border-white/15 rounded-xl px-6 py-3.5 text-white font-black text-base
              hover:bg-white/20 transition-all cursor-pointer active:scale-95
              disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            <ArrowRight size={18} />
            {lobbyState === "joining" ? "מצטרף..." : "הצטרף לחדר"}
          </button>
        </div>

        <button
          onClick={handleBack}
          className="mt-8 sm:mt-10 text-sm text-white/30 hover:text-white/60 underline cursor-pointer transition-colors"
        >
          חזור לתפריט
        </button>
      </div>
    </div>
  );
}

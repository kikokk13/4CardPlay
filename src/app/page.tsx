"use client";

import { useState } from "react";
import { HomeScreen } from "@/components/HomeScreen";
import { GameBoard } from "@/components/GameBoard";
import { Lobby } from "@/components/Lobby";
import { MultiplayerGameBoard } from "@/components/MultiplayerGameBoard";
import { useMultiplayerStore } from "@/store/multiplayerStore";

type AppMode = "home" | "computer" | "lobby" | "multiplayer";

export default function Home() {
  const [mode, setMode] = useState<AppMode>("home");
  const lobbyState = useMultiplayerStore((s) => s.lobbyState);

  // Auto-transition from lobby to multiplayer when game starts
  if (mode === "lobby" && lobbyState === "playing") {
    return <MultiplayerGameBoard onLeave={() => setMode("home")} />;
  }

  switch (mode) {
    case "home":
      return (
        <HomeScreen
          onStartComputer={() => setMode("computer")}
          onStartMultiplayer={() => setMode("lobby")}
        />
      );
    case "computer":
      return <GameBoard onHome={() => setMode("home")} />;
    case "lobby":
      return <Lobby onBack={() => setMode("home")} />;
    case "multiplayer":
      return <MultiplayerGameBoard onLeave={() => setMode("home")} />;
  }
}

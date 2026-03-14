"use client";

import { useState, useRef, useEffect } from "react";
import { Music, VolumeX } from "lucide-react";

// Note frequencies
const N: Record<string, number> = {
  C3: 130.81, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23,
  G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33,
};

const MELODY = [
  "E4","G4","C5","B4", "A4","G4","E4","D4",
  "C4","E4","G4","A4", "G4","E4","D4","C4",
  "E4","G4","A4","C5", "D5","C5","A4","G4",
  "A4","G4","E4","D4", "E4","G4","A4","G4",
];

const BASS = ["C3","C3","A3","A3","F3","F3","G3","G3"];

export function MusicToggle() {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<{
    ctx: AudioContext;
    master: GainNode;
    timer: ReturnType<typeof setInterval>;
    idx: number;
  } | null>(null);

  function stop() {
    if (audioRef.current) {
      clearInterval(audioRef.current.timer);
      try { audioRef.current.master.disconnect(); } catch {}
      try { audioRef.current.ctx.close(); } catch {}
      audioRef.current = null;
    }
    setPlaying(false);
  }

  async function start() {
    // Always create a fresh AudioContext on each start (avoids stale state)
    stop();

    const ctx = new AudioContext();

    // Must resume on user gesture for mobile browsers
    if (ctx.state === "suspended") {
      await ctx.resume();
    }

    const master = ctx.createGain();
    master.gain.value = 1.0;
    master.connect(ctx.destination);

    let idx = 0;

    function beep(freq: number, dur: number, vol: number, wave: OscillatorType) {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = wave;
      osc.frequency.value = freq;
      // Simple envelope: instant attack, hold, then fade
      g.gain.value = vol;
      g.gain.setValueAtTime(vol, t + dur * 0.6);
      g.gain.linearRampToValueAtTime(0, t + dur);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + dur + 0.05);
    }

    function tick() {
      if (ctx.state === "closed") return;
      const i = idx % MELODY.length;

      // Lead melody
      beep(N[MELODY[i]], 0.24, 0.18, "triangle");

      // Bass every 4 notes
      if (i % 4 === 0) {
        const bi = Math.floor(i / 4) % BASS.length;
        beep(N[BASS[bi]], 0.8, 0.12, "sine");
      }

      // Chord pad every 8 notes
      if (i % 8 === 0) {
        const bi = Math.floor(i / 4) % BASS.length;
        const root = N[BASS[bi]];
        beep(root * 2, 1.0, 0.06, "sine");
        beep(root * 2.5, 1.0, 0.05, "sine");
        beep(root * 3, 1.0, 0.04, "sine");
      }

      idx++;
    }

    // Play first note NOW (same call stack as user gesture)
    tick();

    const timer = setInterval(tick, 280);

    audioRef.current = { ctx, master, timer, idx };
    setPlaying(true);
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (audioRef.current) {
        clearInterval(audioRef.current.timer);
        try { audioRef.current.ctx.close(); } catch {}
      }
    };
  }, []);

  return (
    <button
      onClick={() => playing ? stop() : start()}
      className={`
        fixed bottom-4 left-4 z-40
        w-12 h-12 rounded-full
        flex items-center justify-center
        transition-all cursor-pointer
        shadow-lg
        ${playing
          ? "bg-emerald-500/90 text-white shadow-emerald-500/30 hover:bg-emerald-500"
          : "bg-black/50 text-white/50 hover:text-white/70 hover:bg-black/60"
        }
        backdrop-blur-sm border border-white/15
        active:scale-90
      `}
      title={playing ? "השתק מוזיקה" : "הפעל מוזיקה"}
    >
      {playing ? <Music size={20} /> : <VolumeX size={20} />}
    </button>
  );
}

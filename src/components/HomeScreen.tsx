"use client";

import { Bot, Users, Crosshair, HandMetal, Check, X, Star, Trophy, Spade } from "lucide-react";

interface HomeScreenProps {
  onStartComputer: () => void;
  onStartMultiplayer: () => void;
}

export function HomeScreen({ onStartComputer, onStartMultiplayer }: HomeScreenProps) {
  return (
    <div className="game-table flex flex-col items-center justify-center px-4 py-6 sm:p-6">
      <div className="text-center max-w-md w-full relative z-10">
        {/* Title */}
        <div className="mb-6 sm:mb-10">
          <Spade size={56} className="text-yellow-300/80 mx-auto mb-3 sm:mb-5" />
          <h1 className="text-4xl sm:text-6xl font-black text-yellow-300 drop-shadow-lg mb-2 sm:mb-3">
            רביעיות
          </h1>
          <p className="text-white/40 text-sm sm:text-lg">משחק הקלפים הקלאסי</p>
        </div>

        {/* Rules */}
        <div className="bg-black/20 backdrop-blur-sm rounded-2xl p-4 sm:p-6 border border-white/10 mb-6 sm:mb-10 text-right">
          <h2 className="font-bold text-yellow-300/80 mb-3 sm:mb-4 text-sm sm:text-base flex items-center gap-2">
            <Crosshair size={16} className="text-yellow-300/80" />
            <span>איך משחקים?</span>
          </h2>
          <ul className="text-xs sm:text-sm text-white/60 space-y-2.5">
            <li className="flex items-start gap-2">
              <Spade size={14} className="text-white/40 shrink-0 mt-0.5" />
              <span>כל קטגוריה מכילה 4 קלפים</span>
            </li>
            <li className="flex items-start gap-2">
              <HandMetal size={14} className="text-white/40 shrink-0 mt-0.5" />
              <span>בכל תור, בקש קלף מהיריב מקטגוריה שיש לך ממנה לפחות קלף אחד</span>
            </li>
            <li className="flex items-start gap-2">
              <Check size={14} className="text-emerald-400/60 shrink-0 mt-0.5" />
              <span>אם ליריב יש את הקלף — הוא מעביר אותו והתור נשאר אצלך</span>
            </li>
            <li className="flex items-start gap-2">
              <X size={14} className="text-red-400/60 shrink-0 mt-0.5" />
              <span>אם אין לו — שלוף קלף מהקופה והתור עובר</span>
            </li>
            <li className="flex items-start gap-2">
              <Star size={14} className="text-yellow-400/60 shrink-0 mt-0.5" />
              <span>אספת 4 קלפים מאותה קטגוריה? רביעייה שלמה!</span>
            </li>
            <li className="flex items-start gap-2">
              <Trophy size={14} className="text-yellow-400/60 shrink-0 mt-0.5" />
              <span>המנצח הוא מי שאסף הכי הרבה רביעיות</span>
            </li>
          </ul>
        </div>

        {/* Mode buttons */}
        <div className="flex flex-col gap-3 sm:gap-4">
          <button
            onClick={onStartComputer}
            className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-black text-lg sm:text-xl
              hover:from-yellow-300 hover:to-yellow-400 transition-all cursor-pointer
              shadow-lg shadow-yellow-500/20 hover:shadow-xl hover:shadow-yellow-500/30
              hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            <Bot size={22} />
            נגד המחשב
          </button>

          <button
            onClick={onStartMultiplayer}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl font-black text-lg sm:text-xl
              hover:from-blue-400 hover:to-indigo-400 transition-all cursor-pointer
              shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30
              hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            <Users size={22} />
            מולטיפלייר
          </button>
        </div>

        <p className="text-xs text-white/15 mt-6 sm:mt-8">שחק מול המחשב או מול חבר</p>
      </div>
    </div>
  );
}

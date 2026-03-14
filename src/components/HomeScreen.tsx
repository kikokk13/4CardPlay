"use client";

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
          <div className="text-5xl sm:text-7xl mb-3 sm:mb-5">🃏</div>
          <h1 className="text-4xl sm:text-6xl font-black text-yellow-300 drop-shadow-lg mb-2 sm:mb-3">
            רביעיות
          </h1>
          <p className="text-white/40 text-sm sm:text-lg">משחק הקלפים הקלאסי</p>
        </div>

        {/* Rules */}
        <div className="bg-black/20 backdrop-blur-sm rounded-xl sm:rounded-2xl p-4 sm:p-6 border border-white/10 mb-6 sm:mb-10 text-right">
          <h2 className="font-bold text-yellow-300/80 mb-3 sm:mb-4 text-sm sm:text-base">
            🎯 איך משחקים?
          </h2>
          <ul className="text-xs sm:text-sm text-white/60 space-y-2 sm:space-y-2.5">
            <li>🃏 כל קטגוריה מכילה 4 קלפים</li>
            <li>
              👆 בכל תור, בקש קלף מהיריב מקטגוריה שיש לך ממנה לפחות קלף
              אחד
            </li>
            <li>✅ אם ליריב יש את הקלף — הוא מעביר אותו והתור נשאר אצלך</li>
            <li>❌ אם אין לו — שלוף קלף מהקופה והתור עובר</li>
            <li>⭐ אספת 4 קלפים מאותה קטגוריה? רביעייה שלמה!</li>
            <li>🏆 המנצח הוא מי שאסף הכי הרבה רביעיות</li>
          </ul>
        </div>

        {/* Mode buttons */}
        <div className="flex flex-col gap-3 sm:gap-4">
          <button
            onClick={onStartComputer}
            className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-gray-900 px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-black text-lg sm:text-xl
              hover:from-yellow-300 hover:to-yellow-400 transition-all cursor-pointer
              shadow-lg shadow-yellow-500/20 hover:shadow-xl hover:shadow-yellow-500/30
              hover:scale-105 active:scale-95"
          >
            🤖 נגד המחשב
          </button>

          <button
            onClick={onStartMultiplayer}
            className="w-full bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-6 sm:px-8 py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-black text-lg sm:text-xl
              hover:from-blue-400 hover:to-indigo-400 transition-all cursor-pointer
              shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30
              hover:scale-105 active:scale-95"
          >
            👥 מולטיפלייר
          </button>
        </div>

        <p className="text-xs text-white/15 mt-6 sm:mt-8">שחק מול המחשב או מול חבר</p>
      </div>
    </div>
  );
}

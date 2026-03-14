export interface CategoryStyle {
  emoji: string;
  bg: string;
  border: string;
  text: string;
  accent: string;    // for the card header stripe
  headerBg: string;  // gradient for card top
  cardEmojis: string[];  // per-card emojis, matching cardNames order in constants
}

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  animals: {
    emoji: "🐾",
    bg: "bg-amber-50",
    border: "border-amber-300",
    text: "text-amber-900",
    accent: "#d97706",
    headerBg: "from-amber-400 to-amber-500",
    cardEmojis: ["🐕", "🐱", "🐰", "🐴"],  // כלב, חתול, ארנב, סוס
  },
  fruits: {
    emoji: "🍎",
    bg: "bg-red-50",
    border: "border-red-300",
    text: "text-red-900",
    accent: "#dc2626",
    headerBg: "from-red-400 to-red-500",
    cardEmojis: ["🍎", "🍌", "🍇", "🍊"],  // תפוח, בננה, ענבים, תפוז
  },
  colors: {
    emoji: "🎨",
    bg: "bg-violet-50",
    border: "border-violet-300",
    text: "text-violet-900",
    accent: "#7c3aed",
    headerBg: "from-violet-400 to-violet-500",
    cardEmojis: ["🔴", "🔵", "🟢", "🟡"],  // אדום, כחול, ירוק, צהוב
  },
  countries: {
    emoji: "🌍",
    bg: "bg-sky-50",
    border: "border-sky-300",
    text: "text-sky-900",
    accent: "#0284c7",
    headerBg: "from-sky-400 to-sky-500",
    cardEmojis: ["🇮🇱", "🇫🇷", "🇯🇵", "🇧🇷"],  // ישראל, צרפת, יפן, ברזיל
  },
  sports: {
    emoji: "⚽",
    bg: "bg-green-50",
    border: "border-green-300",
    text: "text-green-900",
    accent: "#16a34a",
    headerBg: "from-green-400 to-green-500",
    cardEmojis: ["⚽", "🏀", "🎾", "🏊"],  // כדורגל, כדורסל, טניס, שחייה
  },
  instruments: {
    emoji: "🎵",
    bg: "bg-pink-50",
    border: "border-pink-300",
    text: "text-pink-900",
    accent: "#db2777",
    headerBg: "from-pink-400 to-pink-500",
    cardEmojis: ["🎸", "🎹", "🪈", "🎻"],  // גיטרה, פסנתר, חליל, כינור
  },
  vegetables: {
    emoji: "🥬",
    bg: "bg-emerald-50",
    border: "border-emerald-300",
    text: "text-emerald-900",
    accent: "#059669",
    headerBg: "from-emerald-400 to-emerald-500",
    cardEmojis: ["🍅", "🥒", "🥕", "🥬"],  // עגבנייה, מלפפון, גזר, חסה
  },
  professions: {
    emoji: "👔",
    bg: "bg-cyan-50",
    border: "border-cyan-300",
    text: "text-cyan-900",
    accent: "#0891b2",
    headerBg: "from-cyan-400 to-cyan-500",
    cardEmojis: ["👨‍⚕️", "👩‍🏫", "👮", "👨‍🍳"],  // רופא, מורה, שוטר, טבח
  },
};

const DEFAULT_STYLE: CategoryStyle = {
  emoji: "🃏",
  bg: "bg-gray-50",
  border: "border-gray-300",
  text: "text-gray-900",
  accent: "#6b7280",
  headerBg: "from-gray-400 to-gray-500",
  cardEmojis: ["🃏", "🃏", "🃏", "🃏"],
};

export function getCategoryStyle(categoryId: string): CategoryStyle {
  return CATEGORY_STYLES[categoryId] ?? DEFAULT_STYLE;
}

/** Get the emoji for a specific card by its category and index (from CardId "category::index"). */
export function getCardEmoji(categoryId: string, cardIndex: number): string {
  const style = CATEGORY_STYLES[categoryId];
  return style?.cardEmojis[cardIndex] ?? style?.emoji ?? "🃏";
}

// Keep backward compat alias
export function getCategoryColor(categoryId: string) {
  return getCategoryStyle(categoryId);
}

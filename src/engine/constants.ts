import type { CategoryDef } from "./types";

export const CARDS_PER_CATEGORY = 4;
export const INITIAL_HAND_SIZE = 4;

export const DEFAULT_CATEGORIES: CategoryDef[] = [
  {
    id: "animals",
    name: "חיות",
    cardNames: ["כלב", "חתול", "ארנב", "סוס"],
  },
  {
    id: "fruits",
    name: "פירות",
    cardNames: ["תפוח", "בננה", "ענבים", "תפוז"],
  },
  {
    id: "colors",
    name: "צבעים",
    cardNames: ["אדום", "כחול", "ירוק", "צהוב"],
  },
  {
    id: "countries",
    name: "מדינות",
    cardNames: ["ישראל", "צרפת", "יפן", "ברזיל"],
  },
  {
    id: "sports",
    name: "ספורט",
    cardNames: ["כדורגל", "כדורסל", "טניס", "שחייה"],
  },
  {
    id: "instruments",
    name: "כלי נגינה",
    cardNames: ["גיטרה", "פסנתר", "חליל", "כינור"],
  },
  {
    id: "vegetables",
    name: "ירקות",
    cardNames: ["עגבנייה", "מלפפון", "גזר", "חסה"],
  },
  {
    id: "professions",
    name: "מקצועות",
    cardNames: ["רופא", "מורה", "שוטר", "טבח"],
  },
];

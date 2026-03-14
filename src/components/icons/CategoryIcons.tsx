import type { LucideProps } from "lucide-react";
import {
  PawPrint,
  Apple,
  Palette,
  Globe,
  Trophy as Dribbble,
  Music,
  Leaf,
  Briefcase,
  HelpCircle,
} from "lucide-react";
import type { ComponentType } from "react";

// Use a soccer-like icon. Lucide doesn't have a soccer ball directly,
// so we use a custom inline SVG for sports and lucide for the rest.
function SoccerBall(props: LucideProps) {
  const size = props.size ?? 24;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={props.className}
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2l2.5 6.5L20 7l-2 6 4.5 4.5-6-1.5L12 22l-4.5-5.5-6 1.5L6 13l-2-6 5.5 1.5z" />
    </svg>
  );
}

const CATEGORY_ICON_MAP: Record<string, ComponentType<LucideProps>> = {
  animals: PawPrint,
  fruits: Apple,
  colors: Palette,
  countries: Globe,
  sports: SoccerBall,
  instruments: Music,
  vegetables: Leaf,
  professions: Briefcase,
};

export function getCategoryIcon(categoryId: string): ComponentType<LucideProps> {
  return CATEGORY_ICON_MAP[categoryId] ?? HelpCircle;
}

export function CategoryIcon({
  categoryId,
  size = 16,
  className,
}: {
  categoryId: string;
  size?: number;
  className?: string;
}) {
  const Icon = getCategoryIcon(categoryId);
  return <Icon size={size} className={className} />;
}

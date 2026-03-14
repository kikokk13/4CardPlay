"use client";

import { getCategoryStyle, getCardEmoji } from "@/lib/categoryColors";
import { CategoryIcon } from "./icons/CategoryIcons";

interface CardProps {
  name: string;
  categoryId: string;
  categoryName: string;
  cardIndex: number;
  onClick?: () => void;
  disabled?: boolean;
  highlight?: boolean;
  ghost?: boolean;
}

export function Card({
  name,
  categoryId,
  categoryName,
  cardIndex,
  onClick,
  disabled,
  highlight,
  ghost,
}: CardProps) {
  const style = getCategoryStyle(categoryId);
  const emoji = getCardEmoji(categoryId, cardIndex);

  if (ghost) {
    return (
      <button
        onClick={onClick}
        disabled={disabled}
        className={`
          w-[56px] h-[80px] sm:w-[72px] sm:h-[100px] rounded-lg card-ghost
          flex flex-col items-center justify-center gap-0.5 sm:gap-1
          text-white/60 cursor-pointer
          hover:bg-white/15 hover:border-white/40 hover:text-white/90 hover:scale-105
          active:scale-95
          disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:scale-100
          transition-all duration-200
        `}
      >
        <span className="text-base sm:text-lg">{emoji}</span>
        <span className="font-bold text-[9px] sm:text-[11px] leading-tight text-center px-0.5">
          {name}
        </span>
        <span className="text-[7px] sm:text-[8px] opacity-50">לבקש</span>
      </button>
    );
  }

  return (
    <div
      className={`
        w-[56px] h-[80px] sm:w-[72px] sm:h-[100px] rounded-lg card-face overflow-hidden
        flex flex-col select-none
        ${highlight ? "ring-2 ring-yellow-400 scale-110 shadow-xl" : ""}
        transition-all duration-300
      `}
    >
      {/* Colored header stripe */}
      <div
        className={`bg-gradient-to-r ${style.headerBg} px-0.5 sm:px-1 py-0.5 flex items-center justify-between`}
      >
        <span className="text-[7px] sm:text-[9px] text-white font-bold truncate">
          {categoryName}
        </span>
        <CategoryIcon categoryId={categoryId} size={10} className="text-white/90 sm:hidden" />
        <CategoryIcon categoryId={categoryId} size={12} className="text-white/90 hidden sm:block" />
      </div>
      {/* Card body */}
      <div className="flex-1 flex flex-col items-center justify-center gap-0.5 px-0.5">
        <span className="text-xl sm:text-2xl">{emoji}</span>
        <span
          className={`text-[10px] sm:text-[12px] font-black ${style.text} leading-tight text-center`}
        >
          {name}
        </span>
      </div>
      {/* Bottom mini stripe */}
      <div className={`bg-gradient-to-r ${style.headerBg} h-0.5 sm:h-1`} />
    </div>
  );
}

export function CardBack({ className }: { className?: string }) {
  return (
    <div
      className={`
        w-[32px] h-[46px] sm:w-[48px] sm:h-[68px] rounded-md card-back overflow-hidden
        flex items-center justify-center
        ${className ?? ""}
      `}
    >
      <div className="card-back-ornate w-full h-full flex items-center justify-center">
        <div className="card-medallion z-10">
          <span className="text-yellow-400/70 text-[7px] sm:text-[9px] font-black">R</span>
        </div>
      </div>
    </div>
  );
}

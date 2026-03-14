interface AvatarIconProps {
  variant?: "player" | "opponent" | "thinking";
  size?: number;
  className?: string;
}

export function AvatarIcon({ variant = "player", size = 40, className }: AvatarIconProps) {
  const skinColor = "#FFD3B6";
  const hairColor = variant === "opponent" ? "#5B4A3F" : "#3D2E1F";
  const shirtColor =
    variant === "player" ? "#34D399" :
    variant === "opponent" ? "#60A5FA" :
    "#A78BFA";
  const cheekColor = "#FF9B9B";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className ?? ""} ${variant === "thinking" ? "animate-pulse" : ""}`}
    >
      {/* Shirt / body */}
      <path
        d="M12 54C12 46 20 42 32 42C44 42 52 46 52 54V64H12V54Z"
        fill={shirtColor}
        opacity="0.9"
      />
      {/* Shirt collar */}
      <path
        d="M26 42L32 48L38 42"
        stroke="white"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.5"
      />
      {/* Head */}
      <circle cx="32" cy="26" r="16" fill={skinColor} />
      {/* Hair */}
      <path
        d="M16 22C16 14 23 8 32 8C41 8 48 14 48 22C48 22 46 16 32 16C18 16 16 22 16 22Z"
        fill={hairColor}
      />
      <path
        d="M16 22C15 24 15 20 16 18C17 14 22 10 32 10C42 10 47 14 48 18C49 20 49 24 48 22"
        fill={hairColor}
      />
      {/* Eyes */}
      <circle cx="25" cy="26" r="2.2" fill="#2D2D2D" />
      <circle cx="39" cy="26" r="2.2" fill="#2D2D2D" />
      {/* Eye shine */}
      <circle cx="25.8" cy="25.2" r="0.8" fill="white" />
      <circle cx="39.8" cy="25.2" r="0.8" fill="white" />
      {/* Cheeks */}
      <circle cx="21" cy="31" r="3" fill={cheekColor} opacity="0.3" />
      <circle cx="43" cy="31" r="3" fill={cheekColor} opacity="0.3" />
      {/* Smile */}
      <path
        d="M27 33C27 33 29.5 36 32 36C34.5 36 37 33 37 33"
        stroke="#2D2D2D"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

export function OpponentAvatarIcon({ size = 40, className, connected = true }: { size?: number; className?: string; connected?: boolean }) {
  if (!connected) {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <circle cx="32" cy="26" r="16" fill="#6B7280" opacity="0.5" />
        <circle cx="25" cy="26" r="2" fill="#9CA3AF" />
        <circle cx="39" cy="26" r="2" fill="#9CA3AF" />
        <path d="M27 34H37" stroke="#9CA3AF" strokeWidth="1.8" strokeLinecap="round" />
        <path
          d="M12 54C12 46 20 42 32 42C44 42 52 46 52 54V64H12V54Z"
          fill="#6B7280"
          opacity="0.4"
        />
        {/* Disconnect slash */}
        <line x1="10" y1="54" x2="54" y2="10" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }

  return <AvatarIcon variant="opponent" size={size} className={className} />;
}

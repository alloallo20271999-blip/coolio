import React from "react";

export interface IconProps {
  size?: number;
  color?: string;
  strokeWidth?: number;
  className?: string;
}

const base = (size: number, color: string, strokeWidth: number, className?: string) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: color,
  strokeWidth,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className,
  "aria-hidden": true,
});

export function KrakenArrowBack({ size = 18, color = "currentColor", strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M19 12H5.5" />
      <path d="M11 6.5L5.5 12L11 17.5" />
    </svg>
  );
}

export function KrakenArrowRight({ size = 18, color = "currentColor", strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M4.5 12H19" />
      <path d="M13.5 6.5L19 12L13.5 17.5" />
    </svg>
  );
}

export function KrakenArrowDiagonal({ size = 16, color = "currentColor", strokeWidth = 1.85, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M7 17L17 7" />
      <path d="M9.5 7H17V14.5" />
    </svg>
  );
}

export function KrakenChevronDown({ size = 16, color = "currentColor", strokeWidth = 1.85, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M6.5 9.25L12 14.75L17.5 9.25" />
    </svg>
  );
}

export function KrakenChevronRight({ size = 16, color = "currentColor", strokeWidth = 1.85, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M9.25 6.5L14.75 12L9.25 17.5" />
    </svg>
  );
}

export function KrakenPhone({ size = 18, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <rect x="6.5" y="2.75" width="11" height="18.5" rx="2.4" />
      <path d="M10.5 18.25H13.5" />
    </svg>
  );
}

export function KrakenLock({ size = 18, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <rect x="5" y="10.5" width="14" height="10" rx="2.2" />
      <path d="M8 10.5V7.5A4 4 0 0 1 16 7.5V10.5" />
      <circle cx="12" cy="15.2" r="1.15" fill={color} stroke="none" />
      <path d="M12 16.2V17.6" />
    </svg>
  );
}

export function KrakenEye({ size = 18, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M2.5 12C4.6 7.9 8 5.8 12 5.8C16 5.8 19.4 7.9 21.5 12C19.4 16.1 16 18.2 12 18.2C8 18.2 4.6 16.1 2.5 12Z" />
      <circle cx="12" cy="12" r="2.7" />
    </svg>
  );
}

export function KrakenEyeOff({ size = 18, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M3 3L21 21" />
      <path d="M10.2 6.1C10.8 5.9 11.4 5.8 12 5.8C16 5.8 19.4 7.9 21.5 12C20.6 13.7 19.4 15.1 18 16.1" />
      <path d="M14.3 14.3A2.7 2.7 0 0 1 9.7 9.7" />
      <path d="M6.4 7.6C4.7 8.7 3.4 10.2 2.5 12C4.6 16.1 8 18.2 12 18.2C13.4 18.2 14.7 17.9 15.9 17.4" />
    </svg>
  );
}

export function KrakenReferralTag({ size = 18, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M3.5 10.8V4.8A1.3 1.3 0 0 1 4.8 3.5H10.8L20.1 12.8A1.4 1.4 0 0 1 20.1 14.8L14.8 20.1A1.4 1.4 0 0 1 12.8 20.1L3.5 10.8Z" />
      <circle cx="8" cy="8" r="1.35" fill={color} stroke="none" />
    </svg>
  );
}

export function KrakenShieldCheck({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M12 2.8L19.2 5.7V11.3C19.2 16 16.1 19.6 12 21.2C7.9 19.6 4.8 16 4.8 11.3V5.7L12 2.8Z" />
      <path d="M8.8 12.1L11.1 14.4L15.4 9.7" />
    </svg>
  );
}

export function KrakenLightning({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M13.2 2.8L5.5 13.1H11.6L10.6 21.2L18.5 10.9H12.4L13.2 2.8Z" />
    </svg>
  );
}

export function KrakenHeadset({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M4.5 13.5V12A7.5 7.5 0 0 1 19.5 12V13.5" />
      <rect x="3.5" y="12.5" width="3.2" height="5.2" rx="1.4" />
      <rect x="17.3" y="12.5" width="3.2" height="5.2" rx="1.4" />
      <path d="M18.8 17.7C18.8 19.6 17.2 20.8 15.1 20.8H12.8" />
      <circle cx="12.1" cy="20.8" r="1.1" fill={color} stroke="none" />
    </svg>
  );
}

export function KrakenHome({ size = 22, color = "currentColor", filled = false, className }: IconProps & { filled?: boolean }) {
  if (filled) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 3.2L3.8 10.2V20.2C3.8 20.8 4.3 21.2 4.9 21.2H9.6V15.4C9.6 14.8 10.1 14.3 10.7 14.3H13.3C13.9 14.3 14.4 14.8 14.4 15.4V21.2H19.1C19.7 21.2 20.2 20.8 20.2 20.2V10.2L12 3.2Z"
          fill={color}
        />
      </svg>
    );
  }
  return (
    <svg {...base(size, color, 1.75, className)}>
      <path d="M4.2 10.5L12 3.8L19.8 10.5V19.6C19.8 20.2 19.3 20.7 18.7 20.7H5.3C4.7 20.7 4.2 20.2 4.2 19.6V10.5Z" />
      <path d="M9.6 20.7V14.5H14.4V20.7" />
    </svg>
  );
}

export function KrakenShoppingCart({ size = 22, color = "currentColor", filled = false, className }: IconProps & { filled?: boolean }) {
  return (
    <svg {...base(size, color, 1.75, className)}>
      <path d="M3.2 4.5H5.8L7.9 15.2H18.4L20.5 7.4H6.5" fill={filled ? color : "none"} />
      <circle cx="9.2" cy="19.3" r="1.45" fill={color} stroke="none" />
      <circle cx="17.2" cy="19.3" r="1.45" fill={color} stroke="none" />
    </svg>
  );
}

export function KrakenLayers({ size = 24, color = "currentColor", strokeWidth = 1.85, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M12 3.8L20.4 8.5L12 13.2L3.6 8.5L12 3.8Z" />
      <path d="M3.6 12.6L12 17.3L20.4 12.6" />
      <path d="M3.6 16.4L12 21.1L20.4 16.4" />
    </svg>
  );
}

export function KrakenTeam({ size = 22, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="9.2" cy="8.2" r="3.1" />
      <path d="M3.8 19.5C4.2 15.9 6.3 13.9 9.2 13.9C12.1 13.9 14.2 15.9 14.6 19.5" />
      <circle cx="16.5" cy="9.4" r="2.4" />
      <path d="M15.4 14.3C17.8 14.5 19.6 16.2 20.1 19.2" />
    </svg>
  );
}

export function KrakenProfile({ size = 22, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M5 19.8C5.8 15.9 8.4 14 12 14C15.6 14 18.2 15.9 19 19.8" />
    </svg>
  );
}

export function KrakenDeposit({ size = 20, color = "currentColor", strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M12 4.2V14.8" />
      <path d="M8.3 11.2L12 15L15.7 11.2" />
      <path d="M4.5 14.8V17.4C4.5 18.6 5.4 19.5 6.6 19.5H17.4C18.6 19.5 19.5 18.6 19.5 17.4V14.8" />
    </svg>
  );
}

export function KrakenWithdraw({ size = 20, color = "currentColor", strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M12 15V4.4" />
      <path d="M8.3 8.1L12 4.3L15.7 8.1" />
      <path d="M4.5 14.8V17.4C4.5 18.6 5.4 19.5 6.6 19.5H17.4C18.6 19.5 19.5 18.6 19.5 17.4V14.8" />
    </svg>
  );
}

export function KrakenWallet({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M4 7.5C4 6.1 5.1 5 6.5 5H17.5C18.9 5 20 6.1 20 7.5V16.8C20 18.2 18.9 19.3 17.5 19.3H6.5C5.1 19.3 4 18.2 4 16.8V7.5Z" />
      <path d="M15.2 10.6H20V14.2H15.2C14.2 14.2 13.4 13.4 13.4 12.4C13.4 11.4 14.2 10.6 15.2 10.6Z" />
      <circle cx="15.5" cy="12.4" r="0.9" fill={color} stroke="none" />
    </svg>
  );
}

export function KrakenWalletDown({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M12 2.5V8.5" />
      <path d="M9.5 6.2L12 8.7L14.5 6.2" />
      <rect x="4" y="10.2" width="16" height="10" rx="2.3" />
      <circle cx="16.5" cy="15.2" r="1" fill={color} stroke="none" />
    </svg>
  );
}

export function KrakenCoins({ size = 20, color = "currentColor", strokeWidth = 1.65, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <ellipse cx="14.2" cy="7.2" rx="4.8" ry="2.1" />
      <path d="M9.4 7.2V10.5C9.4 11.7 11.5 12.6 14.2 12.6C16.9 12.6 19 11.7 19 10.5V7.2" />
      <path d="M9.4 10.5V13.8C9.4 15 11.5 15.9 14.2 15.9C16.9 15.9 19 15 19 13.8V10.5" />
      <ellipse cx="9.2" cy="14.2" rx="4.8" ry="2.1" fill="rgba(255,255,255,0.6)" />
      <path d="M4.4 14.2V17.4C4.4 18.6 6.5 19.5 9.2 19.5C11.9 19.5 14 18.6 14 17.4V14.2" />
    </svg>
  );
}

export function KrakenBars({ size = 18, color = "currentColor", className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="13.5" width="2.8" height="6.5" rx="1" fill={color} />
      <rect x="8.8" y="10.2" width="2.8" height="9.8" rx="1" fill={color} />
      <rect x="13.6" y="7" width="2.8" height="13" rx="1" fill={color} />
      <rect x="18.4" y="4" width="2.8" height="16" rx="1" fill={color} />
    </svg>
  );
}

export function KrakenTrend({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M4 17.5L9 13L13.5 15L19.5 7.5" />
      <circle cx="4" cy="17.5" r="1.5" fill="none" />
      <circle cx="9" cy="13" r="1.5" fill="none" />
      <circle cx="13.5" cy="15" r="1.5" fill="none" />
      <circle cx="19.5" cy="7.5" r="1.5" fill="none" />
    </svg>
  );
}

export function KrakenSun({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 3.2V5.4M12 18.6V20.8M3.2 12H5.4M18.6 12H20.8M5.8 5.8L7.3 7.3M16.7 16.7L18.2 18.2M18.2 5.8L16.7 7.3M7.3 16.7L5.8 18.2" />
    </svg>
  );
}

export function KrakenClock({ size = 18, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="12" cy="12" r="8.2" />
      <path d="M12 7.5V12.2L15.2 14" />
    </svg>
  );
}

export function KrakenHistoryClock({ size = 18, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M4.5 12A7.5 7.5 0 1 0 6.8 6.6L4.5 8.8" />
      <path d="M4.5 4.5V8.8H8.8" />
      <path d="M12 8.2V12.2L14.8 13.8" />
    </svg>
  );
}

export function KrakenCalendar({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <rect x="3.8" y="5.2" width="16.4" height="15" rx="2.4" />
      <path d="M3.8 9.8H20.2" />
      <path d="M8.2 3.2V6.4M15.8 3.2V6.4" />
      <circle cx="8.2" cy="13.4" r="0.9" fill={color} stroke="none" />
      <circle cx="12" cy="13.4" r="0.9" fill={color} stroke="none" />
      <circle cx="15.8" cy="13.4" r="0.9" fill={color} stroke="none" />
      <circle cx="8.2" cy="16.8" r="0.9" fill={color} stroke="none" />
      <circle cx="12" cy="16.8" r="0.9" fill={color} stroke="none" />
      <circle cx="15.8" cy="16.8" r="0.9" fill={color} stroke="none" />
    </svg>
  );
}

export function KrakenCalendarCheck({ size = 22, color = "currentColor", strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <rect x="3.5" y="5" width="17" height="15.2" rx="2.5" />
      <path d="M3.5 9.6H20.5" />
      <path d="M8 3V6.3M16 3V6.3" />
      <path d="M8.8 14.8L11.2 17.2L15.6 12.6" />
    </svg>
  );
}

export function KrakenCopy({ size = 16, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6.2C15.5 5.1 14.6 4.2 13.5 4.2H6.2C5.1 4.2 4.2 5.1 4.2 6.2V13.5C4.2 14.6 5.1 15.5 6.2 15.5H8.5" />
    </svg>
  );
}

export function KrakenCheck({ size = 18, color = "currentColor", strokeWidth = 2.2, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M4.8 12.6L9.6 17.4L19.4 7.2" />
    </svg>
  );
}

export function KrakenFailure({ size = 16, color = "#ffffff", strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M9.2 9.2L14.8 14.8M14.8 9.2L9.2 14.8" />
    </svg>
  );
}

export function KrakenSearch({ size = 18, color = "currentColor", strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="10.8" cy="10.8" r="6.4" />
      <path d="M15.6 15.6L20 20" />
    </svg>
  );
}

export function KrakenFilter({ size = 18, color = "currentColor", strokeWidth = 1.8, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M4 7.2H20M4 12H20M4 16.8H20" />
      <circle cx="8.5" cy="7.2" r="1.9" fill={color} />
      <circle cx="15.5" cy="12" r="1.9" fill={color} />
      <circle cx="10.5" cy="16.8" r="1.9" fill={color} />
    </svg>
  );
}

export function KrakenBell({ size = 19, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M18 15.8H6C7.1 14.6 7.5 13.1 7.5 10.6C7.5 7.9 9.5 5.8 12 5.8C14.5 5.8 16.5 7.9 16.5 10.6C16.5 13.1 16.9 14.6 18 15.8Z" />
      <path d="M10.2 18.6A2.1 2.1 0 0 0 13.8 18.6" />
      <path d="M12 4V5.6" />
    </svg>
  );
}

export function KrakenInfo({ size = 20, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11.2V16.2" />
      <circle cx="12" cy="8.2" r="1" fill={color} stroke="none" />
    </svg>
  );
}

export function KrakenDocument({ size = 20, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <rect x="4.8" y="3.5" width="14.4" height="17" rx="2.3" />
      <path d="M8.5 8.5H15.5M8.5 12H15.5M8.5 15.5H13" />
    </svg>
  );
}

export function KrakenLogout({ size = 19, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M10 4.5H6.2C5.1 4.5 4.2 5.4 4.2 6.5V17.5C4.2 18.6 5.1 19.5 6.2 19.5H10" />
      <path d="M14.8 8.2L19.2 12L14.8 15.8" />
      <path d="M19.2 12H9.2" />
    </svg>
  );
}

export function KrakenTelegram({ size = 22, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M20.8 4.4L3.4 11.2L9.8 13.6L17.4 7.8L12 14.8L16.8 18.8L20.8 4.4Z" />
      <path d="M9.8 13.6V18.4L12.6 15.4" />
    </svg>
  );
}

export function KrakenMegaphone({ size = 26, color = "currentColor", strokeWidth = 1.65, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M4.2 10.2V14.2H7.6L16.2 18.2V6.2L7.6 10.2H4.2Z" />
      <path d="M7.8 14.2L9.1 19.2" />
      <path d="M18.8 9.2L20.8 8.2M19.2 12.2H21.2M18.8 15.2L20.8 16.2" />
    </svg>
  );
}

export function KrakenGroupThree({ size = 26, color = "currentColor", strokeWidth = 1.6, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="12" cy="7.8" r="2.7" />
      <path d="M7.4 17.5C7.9 14.2 9.7 12.6 12 12.6C14.3 12.6 16.1 14.2 16.6 17.5" />
      <circle cx="6.2" cy="9.6" r="2.1" />
      <path d="M2.8 17.5C3.1 15.1 4.4 13.8 6.2 13.8" />
      <circle cx="17.8" cy="9.6" r="2.1" />
      <path d="M21.2 17.5C20.9 15.1 19.6 13.8 17.8 13.8" />
    </svg>
  );
}

export function KrakenGift({ size = 20, color = "currentColor", strokeWidth = 1.7, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <rect x="4" y="9.2" width="16" height="10.8" rx="2" />
      <path d="M3.2 9.2H20.8V6.8C20.8 6.1 20.3 5.6 19.6 5.6H4.4C3.7 5.6 3.2 6.1 3.2 6.8V9.2Z" />
      <path d="M12 5.6V20" />
      <path d="M12 5.6C12 3.8 10.6 2.8 9.2 3.2C8 3.5 8.1 5.2 9.6 5.6H12Z" />
      <path d="M12 5.6C12 3.8 13.4 2.8 14.8 3.2C16 3.5 15.9 5.2 14.4 5.6H12Z" />
    </svg>
  );
}

export function KrakenSparkle({ size = 14, color = "currentColor", strokeWidth = 1.6, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <path d="M12 3.5C12.7 8.4 15.6 11.3 20.5 12C15.6 12.7 12.7 15.6 12 20.5C11.3 15.6 8.4 12.7 3.5 12C8.4 11.3 11.3 8.4 12 3.5Z" />
    </svg>
  );
}

export function KrakenBankCard({ size = 18, color = "currentColor", strokeWidth = 1.75, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <rect x="3.2" y="5.5" width="17.6" height="13" rx="2.3" />
      <path d="M3.2 9.8H20.8" />
      <path d="M6.8 14.6H9.2" />
    </svg>
  );
}

export function KrakenDroneGlyph({ size = 22, color = "currentColor", strokeWidth = 1.65, className }: IconProps) {
  return (
    <svg {...base(size, color, strokeWidth, className)}>
      <circle cx="6.5" cy="6.5" r="2.8" />
      <circle cx="17.5" cy="6.5" r="2.8" />
      <circle cx="6.5" cy="17.5" r="2.8" />
      <circle cx="17.5" cy="17.5" r="2.8" />
      <path d="M8.6 8.6L15.4 15.4M15.4 8.6L8.6 15.4" />
      <circle cx="12" cy="12" r="2.1" fill={color} stroke="none" />
    </svg>
  );
}

export function KrakenFlagBenin({ width = 22, height = 15 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: 2.5, display: "block", flexShrink: 0 }} aria-hidden="true">
      <rect width="9" height="16" fill="#008751" />
      <rect x="9" width="15" height="8" fill="#FCD116" />
      <rect x="9" y="8" width="15" height="8" fill="#E8112D" />
    </svg>
  );
}

export function KrakenFlagTogo({ width = 24, height = 16 }: { width?: number; height?: number }) {
  return (
    <svg width={width} height={height} viewBox="0 0 24 16" style={{ borderRadius: 2.5, display: "block", flexShrink: 0 }} aria-hidden="true">
      <rect width="24" height="3.2" y="0" fill="#006A4E" />
      <rect width="24" height="3.2" y="3.2" fill="#FFCE00" />
      <rect width="24" height="3.2" y="6.4" fill="#006A4E" />
      <rect width="24" height="3.2" y="9.6" fill="#FFCE00" />
      <rect width="24" height="3.2" y="12.8" fill="#006A4E" />
      <rect width="9.6" height="9.6" fill="#D21034" />
      <polygon points="4.8,2.1 5.6,4.4 8,4.4 6.1,5.8 6.8,8.1 4.8,6.7 2.8,8.1 3.5,5.8 1.6,4.4 4,4.4" fill="#FFFFFF" />
    </svg>
  );
}

export function KrakenOrangeBadge({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ display: "block", flexShrink: 0 }} aria-hidden="true">
      <rect x="1.5" y="1.5" width="21" height="21" rx="5" fill="#F97316" />
      <rect x="7.5" y="5" width="9" height="14" rx="1.8" fill="none" stroke="#FFFFFF" strokeWidth="1.7" />
      <circle cx="12" cy="16.5" r="0.9" fill="#FFFFFF" />
    </svg>
  );
}

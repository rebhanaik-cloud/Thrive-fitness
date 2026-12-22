import React from 'react';

interface ThriveMarkProps {
  className?: string;
}

/**
 * Custom geometric 4-lobe lavender-violet THRIVE brand emblem.
 */
export const ThriveMark: React.FC<ThriveMarkProps> = ({ className = 'w-7 h-7' }) => (
  <svg
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="thriveGradA" x1="6" y1="6" x2="34" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#9A6BFF" />
        <stop offset="100%" stopColor="#5B3DF5" />
      </linearGradient>
      <linearGradient id="thriveGradB" x1="34" y1="6" x2="6" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#F08FD2" />
        <stop offset="100%" stopColor="#7C4DFF" />
      </linearGradient>
    </defs>
    <circle cx="15" cy="14" r="7.5" fill="url(#thriveGradA)" opacity="0.92" />
    <circle cx="25.5" cy="14.5" r="7" fill="url(#thriveGradB)" opacity="0.86" />
    <circle cx="14.5" cy="25.5" r="6.8" fill="url(#thriveGradB)" opacity="0.84" />
    <circle cx="25" cy="25" r="7.2" fill="url(#thriveGradA)" opacity="0.9" />
    <circle cx="20" cy="20" r="3.6" fill="#FFFFFF" />
  </svg>
);

export const ThriveCoreGlyph: React.FC<{ className?: string }> = ({ className = 'w-10 h-10' }) => (
  <svg
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect x="11" y="10" width="22" height="6.2" rx="3.1" fill="#24194A" />
    <rect x="11" y="19.2" width="16.5" height="6" rx="3" fill="#24194A" />
    <rect x="11" y="19.2" width="6.2" height="14.8" rx="3.1" fill="#24194A" />
    <circle cx="28.5" cy="30.2" r="3.5" fill="#7C4DFF" />
  </svg>
);

export const ThriveWordmark: React.FC<{ collapsed?: boolean }> = ({ collapsed = false }) => (
  <div className="flex items-center gap-2.5 select-none">
    <ThriveMark className="w-8 h-8 shrink-0" />
    {!collapsed && (
      <span className="font-display text-[19px] font-bold tracking-[-0.02em] text-[#1E1638] whitespace-nowrap">
        THRIVE
      </span>
    )}
  </div>
);

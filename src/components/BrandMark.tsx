import React from 'react';

interface BrandMarkProps {
  className?: string;
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = '',
  showWordmark = true,
  size = 'md',
}) => {
  const iconDim = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-10 h-10' : 'w-8 h-8';
  const textClass =
    size === 'sm'
      ? 'text-base font-bold tracking-tight'
      : size === 'lg'
        ? 'text-xl font-bold tracking-tight'
        : 'text-lg font-bold tracking-tight';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconDim} shrink-0`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bpLogoGrad" x1="4" y1="36" x2="36" y2="4" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0066FF" />
            <stop offset="65%" stopColor="#5B3DF5" />
            <stop offset="100%" stopColor="#8A2BE2" />
          </linearGradient>
          <linearGradient id="bpCyanGrad" x1="8" y1="32" x2="34" y2="8" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0066FF" />
            <stop offset="100%" stopColor="#00E6FF" />
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#bpLogoGrad)" />
        <rect x="10" y="22" width="4" height="9" rx="1.2" fill="#FFFFFF" fillOpacity="0.92" />
        <rect x="16" y="18" width="4" height="13" rx="1.2" fill="#FFFFFF" fillOpacity="0.96" />
        <rect x="22" y="14" width="4" height="17" rx="1.2" fill="#00E6FF" />
        <path
          d="M8 26.5C13.5 23.5 21 18.5 30 10.5M30 10.5H23.5M30 10.5V16.8"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {showWordmark && (
        <span className={`${textClass} font-display text-slate-950 dark:text-white`}>
          Business Plus <span className="text-[#0066FF] dark:text-[#00E6FF]">AI</span>
        </span>
      )}
    </span>
  );
};

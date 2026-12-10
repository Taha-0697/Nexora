import React from 'react';

interface CodesNStackLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  className?: string;
}

export const CodesNStackLogo: React.FC<CodesNStackLogoProps> = ({
  size = 'md',
  showSubtitle = true,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-14 h-14',
  };

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl sm:text-3xl',
  };

  const subtitleSizes = {
    sm: 'text-[8px] tracking-[0.22em]',
    md: 'text-[9px] tracking-[0.25em]',
    lg: 'text-[11px] tracking-[0.28em]',
  };

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* CodesNStack Rounded-Square Isometric Stack Mark */}
      <div className={`relative ${iconSizes[size]} shrink-0 flex items-center justify-center`}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="20 20 160 160"
          className="w-full h-full drop-shadow-xs transition-transform duration-300 group-hover:scale-105"
          role="img"
          aria-label="CodesNStack - Software Services"
        >
          <defs>
            <linearGradient id="cnsLogoGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4F46E5" />
              <stop offset="1" stopColor="#06B6D4" />
            </linearGradient>
          </defs>
          <rect x="20" y="20" width="160" height="160" rx="36" fill="url(#cnsLogoGrad)" />
          <path d="M100 50 L148 75 L100 100 L52 75 Z" fill="#fff" />
          <path
            d="M52 94 L100 119 L148 94"
            fill="none"
            stroke="#fff"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity=".85"
          />
          <path
            d="M52 113 L100 138 L148 113"
            fill="none"
            stroke="#fff"
            strokeWidth="9"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity=".6"
          />
        </svg>
      </div>

      {/* Typography Brand Mark */}
      <div className="flex flex-col">
        <span
          className={`font-bold tracking-tight leading-none text-[#0F172A] dark:text-white transition-colors duration-200 ${titleSizes[size]}`}
        >
          Codes<span className="text-[#06B6D4]">N</span>Stack
        </span>
        {showSubtitle && (
          <p
            className={`mt-1 uppercase font-semibold text-[#64748B] dark:text-[#94A3B8] transition-colors ${subtitleSizes[size]}`}
          >
            SOFTWARE SERVICES
          </p>
        )}
      </div>
    </div>
  );
};

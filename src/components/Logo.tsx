import React from 'react';

interface LogoProps {
  variant?: 'full' | 'icon';
  theme?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'full',
  theme = 'dark',
  size = 'md',
  className = '',
}) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-xl' : 'text-lg';
  const textColor = theme === 'light' ? 'text-white' : 'text-[#080F1D]';

  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}>
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={iconSize}
        aria-hidden="true"
      >
        <rect width="64" height="64" rx="14" fill="#080F1D" />
        <path
          d="M32 10L51 21V43L32 54L13 43V21L32 10Z"
          stroke="#1677FF"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path d="M18 17H26V28H38V17H46V47H38V35H26V47H18V17Z" fill="#FFFFFF" />
        <rect x="38" y="28" width="8" height="7" fill="#20D6C5" />
        <rect x="18" y="28" width="8" height="7" fill="#1677FF" />
      </svg>
      {variant === 'full' && (
        <span className={`font-bold tracking-tight ${textSize} ${textColor}`}>
          HASH<span className="text-[#1677FF]">NOVA</span>
        </span>
      )}
    </span>
  );
};

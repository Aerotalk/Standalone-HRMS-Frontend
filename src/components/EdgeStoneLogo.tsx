import React from 'react';

interface EdgeStoneLogoProps {
  compact?: boolean;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

/**
 * Official EdgeStone Enterprise Brand Mark & Wordmark
 * - Signature Brand Red (#F24444) geometric stone emblem
 * - Crisp Slate-900 + Brand Red wordmark with JetBrains Mono portal tag
 */
export const EdgeStoneLogo: React.FC<EdgeStoneLogoProps> = ({
  compact = false,
  subtitle = 'HRMS',
  size = 'md',
  className = '',
}) => {
  const iconDim = size === 'lg' ? 'w-12 h-12 rounded-2xl' : size === 'sm' ? 'w-8 h-8 rounded-lg' : 'w-10 h-10 rounded-xl';
  const titleSize = size === 'lg' ? 'text-2xl sm:text-[26px]' : size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div
        className={`${iconDim} bg-brand-red flex items-center justify-center shadow-sm shadow-brand-red/25 shrink-0`}
        aria-hidden="true"
      >
        <svg viewBox="0 0 32 32" className="w-[62%] h-[62%]" fill="none">
          <path d="M6 7h20v4.5H11.5v3.25H22v4.5H11.5v3.25H26V27H6V7z" fill="#FFFFFF" />
        </svg>
      </div>

      {!compact && (
        <div className="flex flex-col leading-none">
          <div className="flex items-baseline gap-1.5">
            <span className={`${titleSize} font-extrabold tracking-tight text-slate-900 dark:text-white`}>
              Edge<span className="text-brand-red">Stone</span>
            </span>
            {subtitle && (
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-red-50 text-brand-red border border-red-200/70">
                {subtitle}
              </span>
            )}
          </div>
          {size === 'lg' && (
            <span className="text-[11px] font-medium text-slate-500 mt-1 tracking-wide">
              Workforce &amp; Operations Portal
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default EdgeStoneLogo;

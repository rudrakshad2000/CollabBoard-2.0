import React from 'react';
import { Link } from 'react-router-dom';

const BrandLogo = ({
  size = 'md',
  showBadge = true,
  badgeText = '2.0',
  to = null,
  className = '',
}) => {
  // Dimensions map
  const dimensions = {
    sm: { icon: 'h-8 w-8', text: 'text-base', badge: 'text-[9px] px-1.5 py-0.2' },
    md: { icon: 'h-9 w-9', text: 'text-[18px]', badge: 'text-[9.5px] px-1.5 py-0.5' },
    lg: { icon: 'h-12 w-12', text: 'text-2xl', badge: 'text-[11px] px-2 py-0.5' },
    xl: { icon: 'h-16 w-16', text: 'text-3xl', badge: 'text-xs px-2.5 py-1' },
  };

  const current = dimensions[size] || dimensions.md;

  const content = (
    <div className={`group flex items-center gap-2.5 select-none transition-all duration-300 ${className}`}>
      {/* Ultra-Pro Modern Logo Emblem */}
      <div className={`relative ${current.icon} flex-shrink-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 via-brand-600 to-purple-600 shadow-md shadow-brand-500/30 group-hover:shadow-lg group-hover:shadow-brand-500/40 group-hover:scale-105 active:scale-95 transition-all duration-300 overflow-hidden ring-1 ring-white/30`}>
        {/* Subtle Specular Glow Rim */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/30 pointer-events-none" />

        {/* Vector SVG Modern Canvas + Stylus Mark */}
        <svg
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-[62%] h-[62%] text-white drop-shadow-sm"
        >
          {/* Infinite Canvas Frame */}
          <rect
            x="6"
            y="6"
            width="24"
            height="24"
            rx="5"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-90"
          />
          {/* Inner Grid / Cross Nodes representing real-time collaboration */}
          <path
            d="M6 18H14M22 18H30M18 6V14M18 22V30"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="opacity-40"
          />
          {/* Glowing Center Collaboration Spark / Diamond */}
          <path
            d="M18 13.5L22.5 18L18 22.5L13.5 18Z"
            fill="currentColor"
            className="text-white animate-pulse"
          />
          {/* Dynamic Stylus Pencil Tip */}
          <path
            d="M21 9L27 15"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="opacity-80"
          />
        </svg>

        {/* Subtle Bottom Light Accent */}
        <div className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-cyan-300/60 blur-[3px]" />
      </div>

      {/* Typography: "CollabBoard" with Dual-Tone Gradient */}
      <div className="flex items-center gap-1.5">
        <span className={`${current.text} font-black tracking-[-0.03em] leading-none text-slate-900 group-hover:text-black transition-colors`}>
          Collab<span className="bg-gradient-to-r from-brand-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">Board</span>
        </span>

        {showBadge && (
          <span className={`inline-flex items-center gap-1 rounded-md bg-gradient-to-r from-brand-50 to-indigo-50 border border-brand-200/90 ${current.badge} font-black uppercase tracking-wider text-brand-700 shadow-2xs`}>
            <span className="h-1.5 w-1.5 rounded-full bg-brand-600 animate-pulse"></span>
            <span>{badgeText}</span>
          </span>
        )}
      </div>
    </div>
  );

  if (to) {
    return (
      <Link to={to} className="inline-block focus:outline-none">
        {content}
      </Link>
    );
  }

  return content;
};

export default BrandLogo;

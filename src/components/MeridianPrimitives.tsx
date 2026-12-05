import React, { useRef } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const MERIDIAN_EASE = [0.16, 1, 0.3, 1] as const;

/**
 * Unmistakable Maritime Meridian Globe & Freight Vector emblem (no hamburger bars).
 */
export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="15.5" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1.5" />
    <ellipse cx="18" cy="18" rx="8" ry="15.5" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.4" />
    <path d="M3 18H33" stroke="#2f63ff" strokeWidth="1.8" />
    <path d="M7.5 11.5C12.5 13.5 23.5 13.5 28.5 11.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="22.5" cy="18" r="3" fill="#2f63ff" />
  </svg>
);

interface PillCTAProps {
  label: string;
  variant?: 'blue' | 'outline-blue' | 'light' | 'dark' | 'outline-dark';
  onClick?: () => void;
  href?: string;
  type?: 'button' | 'submit';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

export const MeridianPillCTA: React.FC<PillCTAProps> = ({
  label,
  variant = 'blue',
  onClick,
  href,
  type = 'button',
  fullWidth = false,
  disabled = false,
  className = '',
}) => {
  const variantStyles =
    variant === 'blue'
      ? 'bg-[#2f63ff] text-white border border-[#2f63ff] hover:bg-[#1f4fe0] hover:border-[#1f4fe0]'
      : variant === 'outline-blue'
        ? 'bg-white text-[#2f63ff] border border-[#2f63ff] hover:bg-[#2f63ff] hover:text-white'
        : variant === 'light'
          ? 'bg-white text-[#0d1117] border border-white hover:bg-[#eef2ff]'
          : variant === 'outline-dark'
            ? 'bg-transparent text-white border border-white/45 hover:bg-white hover:text-[#0d1117] hover:border-white'
            : 'bg-[#0d1117] text-white border border-[#0d1117] hover:bg-[#2f63ff] hover:border-[#2f63ff]';

  const circleStyles =
    variant === 'blue' || variant === 'dark'
      ? 'bg-white/18 text-white'
      : variant === 'light'
        ? 'bg-[#2f63ff] text-white'
        : 'bg-current/12 text-current';

  const content = (
    <>
      <span className="pill-slide-label font-mono-tech text-[12px] font-medium uppercase tracking-[0.08em]">
        <span>{label}</span>
        <span aria-hidden="true">{label}</span>
      </span>
      <span
        className={`w-[34px] h-[34px] rounded-full shrink-0 flex items-center justify-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105 group-hover:rotate-12 ${circleStyles}`}
      >
        <ArrowUpRight className="w-4 h-4" weight="bold" />
      </span>
    </>
  );

  const baseClass = `group inline-flex items-center ${fullWidth ? 'w-full justify-between' : 'justify-between shrink-0'} gap-3.5 h-[48px] ps-5 pe-1.5 rounded-full transition-colors duration-250 active:scale-[0.96] cursor-pointer select-none whitespace-nowrap ${variantStyles} ${disabled ? 'opacity-55 pointer-events-none' : ''} ${className}`;

  if (href) {
    return (
      <a href={href} className={baseClass}>
        {content}
      </a>
    );
  }

  return (
    <button type={type} onClick={onClick} disabled={disabled} className={baseClass}>
      {content}
    </button>
  );
};

interface WordRevealStatementProps {
  before: string;
  after: string;
}

export const WordRevealStatement: React.FC<WordRevealStatementProps> = ({ before, after }) => {
  const containerRef = useRef<HTMLHeadingElement>(null);
  const fullText = `${before} ${after}`;
  const words = fullText.split(/\s+/).filter(Boolean);

  useGSAP(
    () => {
      const wordSpans = containerRef.current?.querySelectorAll('.reveal-word');
      if (!wordSpans || wordSpans.length === 0) return;
      gsap.fromTo(
        wordSpans,
        { opacity: 0.24 },
        {
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top 84%',
            end: 'bottom 58%',
            scrub: 0.4,
          },
        }
      );
    },
    { scope: containerRef, dependencies: [fullText] }
  );

  return (
    <h3
      ref={containerRef}
      className="font-display text-[22px] sm:text-[26px] lg:text-[29px] font-medium leading-[1.34] tracking-[-0.025em] text-[#0d1117]"
    >
      {words.map((word, idx) => (
        <span key={`${idx}-${word}`} className="reveal-word inline-block me-[0.26em] transition-opacity">
          {word}
        </span>
      ))}
    </h3>
  );
};

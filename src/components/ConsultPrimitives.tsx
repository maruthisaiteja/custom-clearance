import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight } from '@phosphor-icons/react';

export const CONSULT_EASE = [0.22, 1, 0.36, 1] as const;

export const BrandMark: React.FC<{ className?: string }> = ({ className = 'w-7 h-7' }) => (
  <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
    <circle cx="18" cy="18" r="17" fill="currentColor" fillOpacity="0.14" />
    <path
      d="M9.5 13C14 9.2 22 9.2 26.5 13"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path d="M8.5 18H27.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
    <path
      d="M9.5 23C14 26.8 22 26.8 26.5 23"
      stroke="currentColor"
      strokeWidth="2.8"
      strokeLinecap="round"
    />
  </svg>
);

export const SparkleIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4',
}) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 1.5L14.6 9.4L22.5 12L14.6 14.6L12 22.5L9.4 14.6L1.5 12L9.4 9.4L12 1.5Z" />
  </svg>
);

export const AsteriskMark: React.FC<{ className?: string }> = ({
  className = 'w-16 h-16',
}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    {[0, 45, 90, 135].map((deg) => (
      <rect
        key={deg}
        x="29"
        y="4"
        width="6"
        height="56"
        rx="1.5"
        fill="currentColor"
        transform={`rotate(${deg} 32 32)`}
      />
    ))}
  </svg>
);

interface PillCTAProps {
  label: string;
  variant?: 'light' | 'dark' | 'translucent';
  onClick?: () => void;
  href?: string;
  type?: 'button' | 'submit';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

export const PillCTA: React.FC<PillCTAProps> = ({
  label,
  variant = 'light',
  onClick,
  href,
  type = 'button',
  fullWidth = false,
  disabled = false,
  className = '',
}) => {
  const pillStyles =
    variant === 'light'
      ? 'bg-white text-[#191818] hover:bg-[#fbfaf9]'
      : variant === 'dark'
        ? 'bg-[#191818] text-white hover:bg-[#2a2929]'
        : 'bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white/25';

  const circleStyles =
    variant === 'light'
      ? 'bg-[#191818] text-white'
      : variant === 'dark'
        ? 'bg-white text-[#191818]'
        : 'bg-[#191818]/90 text-white';

  const content = (
    <>
      <span className="pill-slide-label font-body text-[15px] sm:text-[16px] font-medium tracking-[-0.01em]">
        <span>{label}</span>
        <span aria-hidden="true">{label}</span>
      </span>
      <span
        className={`w-[44px] h-[44px] rounded-full shrink-0 flex items-center justify-center transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105 group-hover:rotate-12 ${circleStyles}`}
      >
        <ArrowUpRight className="w-[18px] h-[18px]" weight="bold" />
      </span>
    </>
  );

  const baseClass = `group inline-flex items-center ${fullWidth ? 'w-full justify-between' : 'justify-between shrink-0'} gap-4 h-[54px] ps-6 pe-[5px] rounded-[150px] transition-all duration-300 active:scale-[0.96] cursor-pointer select-none whitespace-nowrap ${pillStyles} ${disabled ? 'opacity-60 pointer-events-none' : ''} ${className}`;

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

interface RollingCounterProps {
  value: string;
}

export const RollingCounter: React.FC<RollingCounterProps> = ({ value }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });
  const chars = value.split('');

  return (
    <div
      ref={ref}
      className="inline-flex items-center justify-center font-body tabular-nums text-[44px] sm:text-[48px] font-normal leading-none tracking-[-0.04em] text-[#191818]"
      aria-label={value}
    >
      {chars.map((char, idx) => {
        const isDigit = /\d/.test(char);
        if (!isDigit) {
          return (
            <span
              key={`${idx}-${char}`}
              className="inline-flex items-center h-[54px] leading-[54px]"
            >
              {char}
            </span>
          );
        }
        const digit = Number(char);
        return (
          <span
            key={`${idx}-digit`}
            className="relative inline-block h-[54px] overflow-hidden align-top"
          >
            <motion.span
              className="flex flex-col will-change-transform"
              initial={{ y: 0 }}
              animate={inView ? { y: -(digit * 54) } : { y: 0 }}
              transition={{
                duration: 0.95 + idx * 0.12,
                ease: CONSULT_EASE,
              }}
            >
              {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                <span
                  key={n}
                  className="flex items-center justify-center h-[54px] leading-[54px] shrink-0"
                >
                  {n}
                </span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </div>
  );
};

interface SectionEyebrowProps {
  label: string;
  dark?: boolean;
  centered?: boolean;
}

export const SectionEyebrow: React.FC<SectionEyebrowProps> = ({
  label,
  dark = false,
  centered = true,
}) => (
  <div
    className={`inline-flex items-center gap-2.5 text-[15px] sm:text-[16px] font-normal leading-[1.6] ${centered ? 'justify-center' : ''} ${dark ? 'text-white/90' : 'text-[#191818]'}`}
  >
    <SparkleIcon className={`w-4 h-4 shrink-0 ${dark ? 'text-white' : 'text-[#191818]'}`} />
    <span>{label}</span>
  </div>
);

interface WordRevealStatementProps {
  before: string;
  after: string;
}

export const WordRevealStatement: React.FC<WordRevealStatementProps> = ({ before, after }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  const wordsBefore = before.split(/\s+/).filter(Boolean);
  const wordsAfter = after.split(/\s+/).filter(Boolean);
  const totalWords = wordsBefore.length + wordsAfter.length;

  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const start = vh * 0.88;
      const end = vh * 0.34;
      const raw = (start - rect.top) / Math.max(1, start - end);
      setProgress(Math.max(0, Math.min(1, raw)));
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const renderWord = (word: string, index: number) => {
    const threshold = (index + 0.5) / Math.max(1, totalWords);
    const active = progress >= threshold;
    return (
      <span
        key={`${index}-${word}`}
        className="inline-block transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] me-[0.28em]"
        style={{
          color: active ? '#191818' : 'rgba(25, 24, 24, 0.28)',
        }}
      >
        {word}
      </span>
    );
  };

  return (
    <div
      ref={containerRef}
      className="max-w-[920px] mx-auto text-center font-display text-[30px] sm:text-[42px] lg:text-[48px] font-medium leading-[1.24] tracking-[-0.045em]"
    >
      {wordsBefore.map((w, i) => renderWord(w, i))}
      <span className="inline-flex items-center justify-center align-middle mx-2 px-3.5 py-1.5 rounded-full bg-[#191818] text-white shadow-sm translate-y-[-2px]">
        <ArrowUpRight className="w-5 h-5" weight="bold" />
      </span>
      {wordsAfter.map((w, i) => renderWord(w, wordsBefore.length + i))}
    </div>
  );
};

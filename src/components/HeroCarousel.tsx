import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import { CONSULT_EASE, PillCTA } from './ConsultPrimitives';

const HERO_IMAGES = [
  '/images/hero-1.jpg',
  '/images/hero-2.jpg',
  '/images/hero-3.jpg',
];

export const HeroCarousel: React.FC = () => {
  const { t } = useApp();
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const current = t.hero.slides[activeSlide] ?? t.hero.slides[0];

  const scrollToSection = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="hero"
      className="relative w-full min-h-[740px] h-[100svh] max-h-[940px] bg-[#141414] overflow-hidden flex items-end"
    >
      {/* Seamless background slides matching ConsultPro */}
      <AnimatePresence initial={false}>
        <motion.div
          key={activeSlide}
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.75, ease: CONSULT_EASE }}
          className="absolute inset-0"
        >
          <img
            src={HERO_IMAGES[activeSlide]}
            alt={current.headline}
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,16,16,0.45) 0%, rgba(16,16,16,0.2) 40%, rgba(12,12,12,0.84) 100%), linear-gradient(90deg, rgba(12,12,12,0.74) 0%, rgba(12,12,12,0.22) 55%, rgba(12,12,12,0.16) 100%)',
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Right-edge 01 / 02 / 03 slide selector */}
      <div
        className="hidden md:flex flex-col items-end gap-5 absolute end-10 top-1/2 -translate-y-1/2 z-20"
        role="tablist"
        aria-label="Hero slide indicator"
      >
        {HERO_IMAGES.map((_, idx) => {
          const isCurrent = idx === activeSlide;
          return (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              aria-label={`Hero slide ${idx + 1}`}
              onClick={() => setActiveSlide(idx)}
              className="group flex items-center gap-3 cursor-pointer py-1.5"
            >
              <span
                className={`font-body tabular-nums text-[13px] transition-colors ${
                  isCurrent ? 'text-white font-semibold' : 'text-white/50 group-hover:text-white/80'
                }`}
              >
                0{idx + 1}
              </span>
              <span
                className={`block h-[1.5px] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  isCurrent ? 'w-7 bg-white' : 'w-4 bg-white/35 group-hover:bg-white/65'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Bottom content aligned to ConsultPro Hero: single crisp CTA focus */}
      <div className="relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-10 pb-12 sm:pb-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div className="max-w-[740px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={`slide-copy-${activeSlide}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: CONSULT_EASE }}
            >
              <h1 className="font-display text-[42px] sm:text-[60px] lg:text-[74px] font-normal leading-[1.12] tracking-[-0.05em] text-white mb-5">
                {current.headline}
              </h1>
              <p className="font-body text-[16px] sm:text-[20px] font-normal leading-[1.58] text-white/90 max-w-[640px]">
                {current.subtitle}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="shrink-0">
          <PillCTA
            label={t.hero.primaryCta}
            variant="light"
            onClick={() => scrollToSection('#contact')}
          />
        </div>
      </div>

      {/* Mobile slide pills */}
      <div className="md:hidden absolute bottom-3 inset-x-0 flex justify-center gap-2 z-20">
        {HERO_IMAGES.map((_, idx) => (
          <button
            key={idx}
            type="button"
            aria-label={`Slide ${idx + 1}`}
            onClick={() => setActiveSlide(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              idx === activeSlide ? 'w-7 bg-white' : 'w-2.5 bg-white/40'
            }`}
          />
        ))}
      </div>
    </section>
  );
};

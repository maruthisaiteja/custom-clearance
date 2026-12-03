import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { CONSULT_EASE, PillCTA } from './ConsultPrimitives';

const INDUSTRY_IMAGES = [
  '/images/industry-pharma.jpg',
  '/images/industry-tech.jpg',
  '/images/industry-manufacturing.jpg',
  '/images/industry-chemicals.jpg',
];

export const IndustriesSlider: React.FC = () => {
  const { t } = useApp();
  const [index, setIndex] = useState(0);
  const slides = t.industries.slides;

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  const current = slides[index] ?? slides[0];

  const scrollToContact = () => {
    const el = document.querySelector('#contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="industries-we-serve"
      className="scroll-mt-[84px] relative w-full h-[680px] sm:h-[780px] lg:h-[880px] bg-[#141414] overflow-hidden"
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={index}
          initial={{ opacity: 0, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.65, ease: CONSULT_EASE }}
          className="absolute inset-0"
        >
          <img
            src={INDUSTRY_IMAGES[index]}
            alt={current.title}
            className="w-full h-full object-cover object-center"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,16,16,0.72) 0%, rgba(16,16,16,0.28) 45%, rgba(12,12,12,0.82) 100%), linear-gradient(90deg, rgba(12,12,12,0.76) 0%, rgba(12,12,12,0.2) 60%, rgba(12,12,12,0.18) 100%)',
            }}
          />
        </motion.div>
      </AnimatePresence>

      <div className="relative z-20 max-w-[1440px] mx-auto h-full px-5 sm:px-10 py-14 sm:py-16 flex flex-col justify-between">
        {/* Top-left text block matching ConsultPro */}
        <div className="max-w-[540px] space-y-4">
          <p className="font-body text-[15px] sm:text-[16px] text-white/85">
            {t.industries.eyebrow}
          </p>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${index}-${current.title}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: CONSULT_EASE }}
              className="space-y-4"
            >
              <h2 className="font-display text-[34px] sm:text-[42px] lg:text-[46px] font-medium leading-[1.18] tracking-[-0.05em] text-white">
                {current.title}
              </h2>
              <p className="font-body text-[15px] sm:text-[17px] leading-[1.6] text-white/88">
                {current.description}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom controls: centered arrows + counter, right translucent pill */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="hidden sm:block w-[180px]" aria-hidden="true" />

          <div className="inline-flex items-center gap-6 text-white">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous industry"
              className="w-11 h-11 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <span className="font-body tabular-nums text-[15px] tracking-[0.04em] text-white">
              0{index + 1} <span className="text-white/50 mx-1">/</span> 0{slides.length}
            </span>
            <button
              type="button"
              onClick={next}
              aria-label="Next industry"
              className="w-11 h-11 rounded-full flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <div>
            <PillCTA
              label={t.industries.cta}
              variant="translucent"
              onClick={scrollToContact}
            />
          </div>
        </div>
      </div>
    </section>
  );
};

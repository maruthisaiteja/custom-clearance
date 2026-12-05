import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Calculator } from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { scrollToTarget } from '../lib/motion';
import { MERIDIAN_EASE, MeridianPillCTA } from './MeridianPrimitives';

const INDUSTRY_IMAGES = [
  '/images/industry-pharma.jpg',
  '/images/industry-tech.jpg',
  '/images/industry-manufacturing.jpg',
  '/images/industry-chemicals.jpg',
];

const SECTOR_METADATA = [
  { sectorId: 'pharma', tag: 'CDSCO · 2–8°C Cold Chain', station: 'RGIA Air Cargo' },
  { sectorId: 'electronics', tag: 'BIS CRS · WPC & Servers', station: 'RGIA Air Cargo' },
  { sectorId: 'machinery', tag: 'EPCG · CNC Capital Goods', station: 'ICD Sanathnagar' },
  { sectorId: 'chemicals', tag: 'UAE / GCC · Phytosanitary', station: 'ICD Thimmapur' },
];

export const IndustriesSlider: React.FC = () => {
  const { t, setEstimatorSectorId } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const slides = t.industries.slides;

  const prev = () => setIndex((i) => (i - 1 + slides.length) % slides.length);
  const next = () => setIndex((i) => (i + 1) % slides.length);

  const current = slides[index] ?? slides[0];
  const meta = SECTOR_METADATA[index] ?? SECTOR_METADATA[0];

  const handleEstimateSector = () => {
    setEstimatorSectorId(meta.sectorId);
    scrollToTarget('#tools', -72);
  };

  return (
    <section
      ref={sectionRef}
      id="industries-we-serve"
      className="scroll-mt-[68px] w-full bg-[#f6f8fc] text-[#0d1117] py-20 sm:py-28 px-5 sm:px-10 border-b border-[#dce1ea]"
    >
      <div className="max-w-[1440px] mx-auto space-y-12">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3 max-w-[700px]">
            <p className="font-mono-tech text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#2f63ff]">
              {t.industries.eyebrow} · HYDERABAD CORRIDORS
            </p>
            <h2 className="font-monument text-[38px] sm:text-[52px] lg:text-[62px] uppercase text-[#0d1117]">
              {current.title}
            </h2>
          </div>

          <div className="inline-flex items-center gap-3 self-start lg:self-end">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous industry"
              className="w-10 h-10 rounded-full bg-white border border-[#dce1ea] hover:border-[#2f63ff] hover:text-[#2f63ff] flex items-center justify-center text-[#0d1117] transition-colors active:scale-[0.96] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <span className="font-mono-tech tabular-nums text-[12.5px] font-medium text-[#4c5565]">
              0{index + 1} / 0{slides.length}
            </span>
            <button
              type="button"
              onClick={next}
              aria-label="Next industry"
              className="w-10 h-10 rounded-full bg-white border border-[#dce1ea] hover:border-[#2f63ff] hover:text-[#2f63ff] flex items-center justify-center text-[#0d1117] transition-colors active:scale-[0.96] cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Clean Asymmetric Split: Left Sector List & Details / Right Unobscured High-Res Photography */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-5 space-y-8">
            {/* Clickable Sector Index */}
            <div className="divide-y divide-[#dce1ea] border-t border-b border-[#dce1ea]">
              {slides.map((s, sIdx) => {
                const active = sIdx === index;
                return (
                  <button
                    key={s.title}
                    type="button"
                    onClick={() => setIndex(sIdx)}
                    className="w-full py-3.5 flex items-center justify-between gap-4 text-start group cursor-pointer"
                  >
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-mono-tech text-[12px] ${
                          active ? 'text-[#2f63ff] font-semibold' : 'text-[#687385]'
                        }`}
                      >
                        0{sIdx + 1}
                      </span>
                      <span
                        className={`font-display text-[17px] sm:text-[18.5px] font-semibold transition-colors ${
                          active ? 'text-[#0d1117]' : 'text-[#4c5565] group-hover:text-[#0d1117]'
                        }`}
                      >
                        {s.title}
                      </span>
                    </div>
                    <span
                      className={`font-mono-tech text-[11px] px-2.5 py-0.5 rounded-full shrink-0 transition-colors ${
                        active
                          ? 'bg-[#2f63ff] text-white'
                          : 'bg-white border border-[#dce1ea] text-[#687385]'
                      }`}
                    >
                      {SECTOR_METADATA[sIdx]?.station}
                    </span>
                  </button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={`${index}-${current.title}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.28, ease: MERIDIAN_EASE }}
                className="space-y-5"
              >
                <p className="font-mono-tech text-[11.5px] uppercase tracking-[0.06em] text-[#2f63ff]">
                  {meta.tag}
                </p>
                <p className="font-body text-[16px] leading-[1.62] text-[#4c5565]">
                  {current.description}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <MeridianPillCTA
                    label={t.industries.cta}
                    variant="blue"
                    onClick={() => scrollToTarget('#contact', -72)}
                  />
                  <button
                    type="button"
                    onClick={handleEstimateSector}
                    className="inline-flex items-center gap-2 h-[48px] px-5 rounded-full bg-white border border-[#dce1ea] hover:border-[#2f63ff] text-[#0d1117] hover:text-[#2f63ff] font-mono-tech text-[11.5px] uppercase tracking-[0.06em] transition-colors active:scale-[0.96] cursor-pointer"
                  >
                    <Calculator className="w-4 h-4" />
                    <span>Estimate Duty</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Unobscured High-Contrast Photography Frame */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] rounded-[16px] overflow-hidden bg-white img-frame-light shadow-[0_14px_38px_rgba(13,17,23,0.08)]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={INDUSTRY_IMAGES[index]}
                  src={INDUSTRY_IMAGES[index]}
                  alt={current.title}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: MERIDIAN_EASE }}
                  className="w-full h-full object-cover object-center"
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

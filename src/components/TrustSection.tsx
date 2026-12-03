import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Plus, Quotes } from '@phosphor-icons/react';
import { CLIENT_TESTIMONIALS } from '../data/customsData';
import { useApp } from '../context/AppContext';
import {
  CONSULT_EASE,
  RollingCounter,
  SectionEyebrow,
  WordRevealStatement,
} from './ConsultPrimitives';

export const TrustSection: React.FC = () => {
  const { t } = useApp();
  const [quoteIdx, setQuoteIdx] = useState(0);

  const activeTestimonial = CLIENT_TESTIMONIALS[quoteIdx] ?? CLIENT_TESTIMONIALS[0];
  const prevQuote = () =>
    setQuoteIdx((i) => (i - 1 + CLIENT_TESTIMONIALS.length) % CLIENT_TESTIMONIALS.length);
  const nextQuote = () => setQuoteIdx((i) => (i + 1) % CLIENT_TESTIMONIALS.length);

  return (
    <section className="w-full bg-[#fbfaf9] py-20 sm:py-28 px-5 sm:px-10">
      <div className="max-w-[1360px] mx-auto">
        <div className="flex flex-col items-center text-center gap-7">
          <SectionEyebrow label={t.trust.eyebrow} />

          <WordRevealStatement
            before={t.trust.statementBefore}
            after={t.trust.statementAfter}
          />

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.55, ease: CONSULT_EASE }}
            className="flex flex-col items-center gap-2.5 pt-2"
          >
            <div className="flex items-center -space-x-3">
              {['BA', 'PE', 'TT'].map((code, i) => (
                <div
                  key={code}
                  className="w-11 h-11 rounded-full border-2 border-[#fbfaf9] flex items-center justify-center text-[12px] font-semibold tracking-tight shadow-xs"
                  style={{
                    backgroundColor: i === 0 ? '#191818' : i === 1 ? '#363533' : '#5c5b5a',
                    color: '#ffffff',
                  }}
                >
                  {code}
                </div>
              ))}
              <div className="w-11 h-11 rounded-full bg-white border-2 border-[#fbfaf9] flex items-center justify-center text-[#191818] shadow-xs">
                <Plus className="w-4 h-4" weight="bold" />
              </div>
            </div>
            <p className="font-body text-[14px] text-[#5c5b5a] font-medium">
              {t.trust.trustedCount}
            </p>
          </motion.div>
        </div>

        {/* 3-Column White Metric Cards matching ConsultPro */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-14">
          {t.trust.metrics.map((metric, idx) => (
            <motion.div
              key={metric.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.5, delay: idx * 0.08, ease: CONSULT_EASE }}
              className="bg-white rounded-[12px] px-7 py-9 flex flex-col items-center justify-between gap-9 text-center elevated-card"
            >
              <div className="space-y-2.5">
                <RollingCounter value={metric.value} />
                <p className="font-body text-[18px] sm:text-[20px] font-normal text-[#5c5b5a]">
                  {metric.label}
                </p>
              </div>
              <div className="flex items-center gap-2" aria-hidden="true">
                {[1, 2, 3].map((dot) => (
                  <span
                    key={dot}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      dot <= metric.dots ? 'bg-[#191818]' : 'bg-[#d5d4d2]'
                    }`}
                  />
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Calm Single-Card Client Spotlight Carousel (Replaces 5-card wall) */}
        <div className="mt-12 bg-white rounded-[16px] p-6 sm:p-8 elevated-card">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex items-center gap-2.5 text-[#5c5b5a] text-[13px] font-medium">
                <Quotes className="w-4 h-4 text-[#191818]" weight="fill" />
                <span>{t.trust.testimonialsTitle}</span>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTestimonial.company}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25, ease: CONSULT_EASE }}
                  className="space-y-2"
                >
                  <p className="font-display text-[20px] sm:text-[24px] font-normal leading-[1.38] tracking-[-0.03em] text-[#191818]">
                    “{activeTestimonial.quote}”
                  </p>
                  <p className="font-body text-[14px] text-[#5c5b5a]">
                    <span className="font-medium text-[#191818]">{activeTestimonial.company}</span>
                    {' — '}
                    {activeTestimonial.corridor}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
              <div className="inline-flex items-center gap-3">
                <button
                  type="button"
                  onClick={prevQuote}
                  aria-label="Previous client endorsement"
                  className="w-10 h-10 rounded-full border border-[#e5e3de] hover:border-[#191818] flex items-center justify-center text-[#191818] transition-colors active:scale-[0.96] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="font-body tabular-nums text-[13.5px] text-[#5c5b5a]">
                  0{quoteIdx + 1} / 0{CLIENT_TESTIMONIALS.length}
                </span>
                <button
                  type="button"
                  onClick={nextQuote}
                  aria-label="Next client endorsement"
                  className="w-10 h-10 rounded-full border border-[#e5e3de] hover:border-[#191818] flex items-center justify-center text-[#191818] transition-colors active:scale-[0.96] cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CLIENT_TESTIMONIALS.map((item, idx) => (
                  <button
                    key={item.company}
                    type="button"
                    onClick={() => setQuoteIdx(idx)}
                    className={`px-2.5 py-1 rounded-full text-[11.5px] font-medium transition-colors cursor-pointer ${
                      idx === quoteIdx
                        ? 'bg-[#191818] text-white'
                        : 'bg-[#fbfaf9] text-[#5c5b5a] hover:text-[#191818]'
                    }`}
                  >
                    {item.initials}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

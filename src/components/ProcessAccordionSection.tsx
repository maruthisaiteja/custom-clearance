import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import { CaretDown } from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { AsteriskMark, CONSULT_EASE, SectionEyebrow } from './ConsultPrimitives';

export const ProcessAccordionSection: React.FC = () => {
  const { t } = useApp();
  const [openIndex, setOpenIndex] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const asteriskRotate = useTransform(scrollYProgress, [0, 1], [0, 90]);

  const activeStep = t.process.steps[openIndex] ?? t.process.steps[0];

  return (
    <section
      ref={sectionRef}
      id="why-us"
      className="scroll-mt-[84px] w-full bg-white py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="flex items-start justify-between gap-8 mb-12 sm:mb-14">
          <div className="max-w-[740px] space-y-4">
            <SectionEyebrow label={t.process.eyebrow} centered={false} />
            <h2 className="font-display text-[34px] sm:text-[46px] lg:text-[53px] font-medium leading-[1.15] tracking-[-0.05em] text-[#191818]">
              {t.process.headline}
            </h2>
          </div>
          <motion.div
            style={{ rotate: asteriskRotate }}
            className="hidden sm:block text-[#dfdedc] shrink-0 mt-2"
          >
            <AsteriskMark className="w-16 h-16 lg:w-20 lg:h-20" />
          </motion.div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-6 flex flex-col gap-3">
            {t.process.steps.map((step, idx) => {
              const isOpen = idx === openIndex;
              return (
                <div
                  key={step.num}
                  className={`rounded-[12px] border transition-colors duration-250 ${
                    isOpen
                      ? 'bg-[#fbfaf9] border-[#dfddd8]'
                      : 'bg-[#fbfaf9] border-transparent hover:border-[#eae8e4]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(idx)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start cursor-pointer"
                  >
                    <div className="flex items-center gap-5 min-w-0">
                      <span className="font-body tabular-nums text-[15px] text-[#5c5b5a] shrink-0">
                        {step.num}
                      </span>
                      <h3 className="font-display text-[20px] sm:text-[22px] font-medium tracking-[-0.04em] text-[#191818]">
                        {step.title}
                      </h3>
                    </div>
                    <CaretDown
                      className={`w-4 h-4 shrink-0 text-[#191818] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3, ease: CONSULT_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 sm:ps-[3.75rem]">
                          <p className="font-body text-[15px] leading-[1.6] text-[#5c5b5a]">
                            {step.description}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-6 min-w-0">
            <div className="w-full h-[360px] sm:h-[460px] lg:h-full min-h-[420px] rounded-[16px] overflow-hidden bg-[#f2f1ed] img-frame-light">
              <img
                src="/images/process-consultation.jpg"
                alt={activeStep.title}
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

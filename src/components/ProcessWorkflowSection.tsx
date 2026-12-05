import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CaretRight, CheckCircle, MapPin } from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { MERIDIAN_EASE } from './MeridianPrimitives';
import { AnimatePresence, motion } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

const HYD_STATIONS = [
  {
    code: 'HYD-AIR',
    name: 'RGIA Air Cargo Complex (Shamshabad)',
    focus: '12–24 hr express clearance for pharma cold-chain, servers, and urgent spares.',
  },
  {
    code: 'INSNF6',
    name: 'ICD Sanathnagar',
    focus: 'Heavy FCL/LCL containers, CNC machinery, industrial polymers, and EPCG bonds.',
  },
  {
    code: 'INTMP6',
    name: 'ICD Thimmapur',
    focus: 'Dedicated export stuffing, RoDTEP scroll coordination, and rail port links.',
  },
];

export const ProcessWorkflowSection: React.FC = () => {
  const { t, locale } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const activeStep = t.process.steps[activeIdx] ?? t.process.steps[0];

  useGSAP(
    () => {
      if (progressLineRef.current) {
        gsap.fromTo(
          progressLineRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              once: true,
            },
          }
        );
      }
    },
    { scope: sectionRef, dependencies: [locale] }
  );

  return (
    <section
      ref={sectionRef}
      id="why-us"
      className="scroll-mt-[68px] w-full bg-white text-[#0d1117] py-20 sm:py-28 px-5 sm:px-10 border-b border-[#dce1ea]"
    >
      <div className="max-w-[1440px] mx-auto space-y-14">
        {/* Header Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
          <div className="lg:col-span-7 space-y-3">
            <p className="font-mono-tech text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#1e56f0]">
              {t.process.eyebrow}
            </p>
            <h2 className="font-monument text-[38px] sm:text-[52px] lg:text-[64px] uppercase text-[#0d1117]">
              {t.process.headline}
            </h2>
          </div>

          <div className="lg:col-span-5 lg:text-end">
            <span className="font-mono-tech text-[11.5px] tracking-[0.06em] uppercase text-[#687385]">
              STEP {activeStep.num} / 0{t.process.steps.length} · {activeStep.highlight}
            </span>
          </div>
        </div>

        {/* Hairline Progress Rule */}
        <div className="relative h-[1px] w-full bg-[#dce1ea]">
          <div
            ref={progressLineRef}
            className="h-full bg-[#1e56f0] origin-left transition-transform"
          />
        </div>

        {/* Interactive 5-Step Protocol + Clean Consultation Photo */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 divide-y divide-[#dce1ea] border-b border-[#dce1ea]">
            {t.process.steps.map((step, idx) => {
              const isOpen = idx === activeIdx;
              return (
                <div key={step.num} className="py-4">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setActiveIdx(idx)}
                    className="w-full py-2 flex items-center justify-between gap-4 text-start cursor-pointer group"
                  >
                    <div className="flex items-baseline gap-5 min-w-0">
                      <span
                        className={`font-mono-tech tabular-nums text-[13px] transition-colors ${
                          isOpen ? 'text-[#1e56f0] font-medium' : 'text-[#687385]'
                        }`}
                      >
                        {step.num}
                      </span>
                      <h3
                        className={`font-display text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] transition-colors ${
                          isOpen ? 'text-[#0d1117]' : 'text-[#4c5565] group-hover:text-[#0d1117]'
                        }`}
                      >
                        {step.title}
                      </h3>
                    </div>

                    <CaretRight
                      className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-90 text-[#1e56f0]' : 'text-[#687385]'
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.26, ease: MERIDIAN_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="pt-2 pb-2 ps-9 space-y-2">
                          <p className="font-body text-[15px] leading-[1.6] text-[#4c5565]">
                            {step.description}
                          </p>
                          <p className="inline-flex items-center gap-1.5 font-mono-tech text-[11.5px] text-[#1e56f0]">
                            <CheckCircle className="w-3.5 h-3.5" weight="fill" />
                            <span>{step.highlight}</span>
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between gap-6">
            <div className="w-full h-[320px] sm:h-[380px] rounded-[12px] overflow-hidden bg-[#f4f5f7] img-frame-light">
              <img
                src="/images/process-consultation.jpg"
                alt={activeStep.title}
                className="w-full h-full object-cover object-center"
              />
            </div>

            {/* Hyderabad Physical Clearance Gateways Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-[#dce1ea]">
              {HYD_STATIONS.map((st) => (
                <div key={st.code} className="space-y-1 pt-2">
                  <p className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-medium text-[#1e56f0]">
                    <MapPin className="w-3.5 h-3.5 shrink-0" weight="fill" />
                    <span>{st.code}</span>
                  </p>
                  <p className="font-display text-[13.5px] font-semibold text-[#0d1117]">
                    {st.name}
                  </p>
                  <p className="font-body text-[12.5px] leading-[1.48] text-[#4c5565]">
                    {st.focus}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

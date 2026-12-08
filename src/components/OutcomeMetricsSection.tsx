import React, { useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowLeft, ArrowRight, Plus } from '@phosphor-icons/react';
import { CLIENT_TESTIMONIALS } from '../data/customsData';
import { useApp } from '../context/AppContext';
import { scrollToTarget } from '../lib/motion';
import { WordRevealStatement } from './MeridianPrimitives';

gsap.registerPlugin(ScrollTrigger);

export const OutcomeMetricsSection: React.FC = () => {
  const { t, locale } = useApp();
  const sectionRef = useRef<HTMLElement>(null);
  const photoWrapRef = useRef<HTMLDivElement>(null);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const activeTestimonial = CLIENT_TESTIMONIALS[quoteIdx] ?? CLIENT_TESTIMONIALS[0];
  const prevQuote = () =>
    setQuoteIdx((i) => (i - 1 + CLIENT_TESTIMONIALS.length) % CLIENT_TESTIMONIALS.length);
  const nextQuote = () => setQuoteIdx((i) => (i + 1) % CLIENT_TESTIMONIALS.length);

  useGSAP(
    () => {
      if (photoWrapRef.current) {
        const img = photoWrapRef.current.querySelector('img');
        gsap.fromTo(
          photoWrapRef.current,
          { clipPath: 'inset(100% 0 0 0)' },
          {
            clipPath: 'inset(0% 0 0 0)',
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: photoWrapRef.current,
              start: 'top 86%',
              once: true,
            },
          }
        );
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.1 },
            {
              scale: 1,
              duration: 1.35,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: photoWrapRef.current,
                start: 'top 86%',
                once: true,
              },
            }
          );
        }
      }

      const metricRows = gsap.utils.toArray<HTMLElement>('.meridian-metric-row', sectionRef.current);
      metricRows.forEach((row) => {
        const rule = row.querySelector('.meridian-hairline');
        const numEl = row.querySelector<HTMLElement>('[data-target-val]');

        if (rule) {
          gsap.fromTo(
            rule,
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 0.72,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 88%',
                once: true,
              },
            }
          );
        }

        if (numEl) {
          const endVal = Number(numEl.dataset.targetVal || '0');
          const decimals = Number(numEl.dataset.decimals || '0');
          const prefix = numEl.dataset.prefix || '';
          const suffix = numEl.dataset.suffix || '';
          const staticTxt = numEl.dataset.staticDisplay;
          if (staticTxt) return;

          const counter = { val: 0 };
          gsap.to(counter, {
            val: endVal,
            duration: 1.2,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: row,
              start: 'top 86%',
              once: true,
            },
            onUpdate: () => {
              const formatted =
                decimals > 0
                  ? counter.val.toFixed(decimals)
                  : Math.round(counter.val).toLocaleString('en-US').replace(/,/g, ' ');
              numEl.textContent = `${prefix}${formatted}${suffix}`;
            },
          });
        }
      });
    },
    { scope: sectionRef, dependencies: [locale] }
  );

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative z-[3] w-full text-[#0d1117] pt-16 sm:pt-24 pb-20 sm:pb-28 px-5 sm:px-10"
      style={{
        background:
          'linear-gradient(to bottom, rgba(255, 255, 255, 0) 0px, rgba(255, 255, 255, 0.96) 56px, #ffffff 115px)',
      }}
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left Sticky Editorial Frame matching Freight Globe Section 2 */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-8">
          <div
            ref={photoWrapRef}
            className="w-full max-w-[460px] aspect-[16/9] rounded-[12px] overflow-hidden bg-[#1d3b44] img-frame-light"
          >
            <img
              src="/images/hero-3.jpg"
              alt="EasyWay Customs intermodal container port cranes and Hyderabad cargo clearance operations"
              className="w-full h-full object-cover object-center"
            />
          </div>

          <div className="space-y-4">
            <h2 className="font-monument text-[48px] sm:text-[68px] xl:text-[82px] uppercase text-[#0d1117]">
              {t.trust.stickyHeadline.map((line, idx) => (
                <span key={`${idx}-${line}`} className="block">
                  {line}
                </span>
              ))}
            </h2>

            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center -space-x-2">
                {['BA', 'PE', 'TT'].map((code, i) => (
                  <div
                    key={code}
                    className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center font-mono-tech text-[10px] font-medium text-white"
                    style={{
                      backgroundColor: i === 0 ? '#0d1117' : i === 1 ? '#1e56f0' : '#4c5565',
                    }}
                  >
                    {code}
                  </div>
                ))}
                <div className="w-8 h-8 rounded-full bg-[#f4f5f7] border-2 border-white flex items-center justify-center text-[#0d1117]">
                  <Plus className="w-3.5 h-3.5" weight="bold" />
                </div>
              </div>
              <p className="font-mono-tech text-[11px] tracking-[0.04em] text-[#4c5565]">
                {t.trust.trustedCount}
              </p>
            </div>
          </div>
        </div>

        {/* Right Scrolling Column: Mission Prose, Word-by-Word Reveal, 5 Metrics & Verified Client Endorsements */}
        <div className="lg:col-span-7 space-y-14">
          {/* Editorial Mission + Underlined Anchors */}
          <div className="max-w-[520px] space-y-4">
            <p className="font-body text-[17px] sm:text-[19px] leading-[1.45] text-[#0d1117] font-medium">
              {t.trust.missionPara1}
            </p>
            <p className="font-body text-[15.5px] leading-[1.58] text-[#4c5565]">
              {t.trust.missionPara2}
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <button
                type="button"
                onClick={() => scrollToTarget('#services', -72)}
                className="font-mono-tech text-[12px] tracking-[0.06em] uppercase text-[#0d1117] underline underline-offset-4 decoration-[#1e56f0] hover:text-[#1e56f0] transition-colors cursor-pointer"
              >
                {t.nav.services}
              </button>
              <button
                type="button"
                onClick={() => scrollToTarget('#operations', -72)}
                className="font-mono-tech text-[12px] tracking-[0.06em] uppercase text-[#0d1117] underline underline-offset-4 decoration-[#dce1ea] hover:decoration-[#1e56f0] hover:text-[#1e56f0] transition-colors cursor-pointer"
              >
                {t.nav.operations}
              </button>
            </div>
          </div>

          {/* Mandatory Scroll-Scrubbed Word Reveal Tagline */}
          <div className="py-2">
            <WordRevealStatement
              before={t.trust.statementBefore}
              after={t.trust.statementAfter}
            />
          </div>

          {/* 5 Monumental Maritime-Blue KPI Rows separated by animated hairlines */}
          <ul className="divide-y-0 space-y-0">
            {t.trust.extendedMetrics.map((metric) => {
              const initialDisplay = metric.staticDisplay
                ? metric.staticDisplay
                : `${metric.prefix ?? ''}${
                    metric.decimals
                      ? metric.numericEnd.toFixed(metric.decimals)
                      : metric.numericEnd.toLocaleString('en-US').replace(/,/g, ' ')
                  }${metric.suffix}`;

              return (
                <li key={metric.label} className="meridian-metric-row pt-5 pb-6 relative">
                  <div className="meridian-hairline origin-left h-[1px] w-full bg-[#dce1ea] mb-5" />
                  <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
                    <span
                      className="font-monument tabular-nums text-[52px] sm:text-[66px] lg:text-[74px] text-[#1e56f0] leading-none"
                      data-target-val={metric.numericEnd}
                      data-decimals={metric.decimals ?? 0}
                      data-prefix={metric.prefix ?? ''}
                      data-suffix={metric.suffix}
                      data-static-display={metric.staticDisplay ?? ''}
                    >
                      {initialDisplay}
                    </span>
                    <span className="font-body text-[15px] text-[#4c5565] sm:text-end">
                      {metric.label}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Verified Client Endorsements Switcher — Quiet Architectural Hairline Frame */}
          <div className="border-t border-b border-[#dce1ea] py-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono-tech text-[11px] tracking-[0.08em] uppercase text-[#687385]">
                {t.trust.testimonialsTitle}
              </p>

              <div className="inline-flex items-center gap-3">
                <button
                  type="button"
                  onClick={prevQuote}
                  aria-label="Previous client endorsement"
                  className="w-9 h-9 rounded-full border border-[#dce1ea] hover:border-[#1e56f0] hover:text-[#1e56f0] flex items-center justify-center text-[#0d1117] transition-colors active:scale-[0.96] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <span className="font-mono-tech tabular-nums text-[12px] text-[#4c5565]">
                  0{quoteIdx + 1} / 0{CLIENT_TESTIMONIALS.length}
                </span>
                <button
                  type="button"
                  onClick={nextQuote}
                  aria-label="Next client endorsement"
                  className="w-9 h-9 rounded-full border border-[#dce1ea] hover:border-[#1e56f0] hover:text-[#1e56f0] flex items-center justify-center text-[#0d1117] transition-colors active:scale-[0.96] cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <blockquote className="space-y-3">
              <p className="font-display text-[20px] sm:text-[23px] font-medium leading-[1.35] text-[#0d1117]">
                “{activeTestimonial.quote}”
              </p>
              <footer className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <span className="font-body text-[14px] text-[#4c5565]">
                  <strong className="font-semibold text-[#0d1117]">{activeTestimonial.company}</strong>
                  {' — '}
                  {activeTestimonial.corridor}
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {CLIENT_TESTIMONIALS.map((item, idx) => (
                    <button
                      key={item.company}
                      type="button"
                      onClick={() => setQuoteIdx(idx)}
                      className={`px-2.5 py-1 rounded-full font-mono-tech text-[11px] transition-colors cursor-pointer ${
                        idx === quoteIdx
                          ? 'bg-[#1e56f0] text-white'
                          : 'bg-[#f4f5f7] text-[#4c5565] hover:text-[#0d1117]'
                      }`}
                    >
                      {item.initials}
                    </button>
                  ))}
                </div>
              </footer>
            </blockquote>
          </div>
        </div>
      </div>
    </section>
  );
};

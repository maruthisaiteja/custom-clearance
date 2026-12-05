import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CaretDown, MagnifyingGlass } from '@phosphor-icons/react';
import { HYDERABAD_FAQS } from '../data/customsData';
import { useApp } from '../context/AppContext';
import { MERIDIAN_EASE } from './MeridianPrimitives';

type FaqFilter = 'all' | 'documentation' | 'compliance' | 'hyderabad';

export const FaqSection: React.FC = () => {
  const { t } = useApp();
  const [filter, setFilter] = useState<FaqFilter>('all');
  const [search, setSearch] = useState('');
  const [openId, setOpenId] = useState<string>(HYDERABAD_FAQS[0].id);
  const [showAll, setShowAll] = useState(false);

  const filteredFaqs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HYDERABAD_FAQS.filter((item) => {
      const catOk = filter === 'all' || item.category === filter;
      const textOk =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [filter, search]);

  const visibleFaqs =
    filter === 'all' && !search.trim() && !showAll
      ? filteredFaqs.slice(0, 5)
      : filteredFaqs;

  const categories: { key: FaqFilter; label: string }[] = [
    { key: 'all', label: t.faq.categories.all },
    { key: 'documentation', label: t.faq.categories.documentation },
    { key: 'compliance', label: t.faq.categories.compliance },
    { key: 'hyderabad', label: t.faq.categories.hyderabad },
  ];

  return (
    <section
      id="faq"
      className="scroll-mt-[68px] w-full bg-[#f6f8fc] text-[#0d1117] py-20 sm:py-28 px-5 sm:px-10 border-b border-[#dce1ea]"
    >
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        {/* Left Sticky Column: Headline, Search & Category Filter */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="space-y-3">
            <p className="font-mono-tech text-[11.5px] font-medium tracking-[0.08em] uppercase text-[#1e56f0]">
              {t.faq.eyebrow}
            </p>
            <h2 className="font-monument text-[36px] sm:text-[48px] lg:text-[56px] uppercase text-[#0d1117]">
              {t.faq.headline}
            </h2>
            <p className="font-body text-[15px] leading-[1.6] text-[#4c5565] max-w-[420px]">
              {t.faq.subtitle}
            </p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <MagnifyingGlass className="w-4 h-4 text-[#687385] absolute start-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.faq.searchPlaceholder}
                aria-label={t.faq.searchPlaceholder}
                className="w-full h-[44px] ps-11 pe-4 rounded-full bg-[#f4f5f7] border border-[#dce1ea] text-[14px] text-[#0d1117] placeholder:text-[#687385] focus:border-[#1e56f0] outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setFilter(cat.key)}
                  className={`h-[36px] px-4 rounded-full font-mono-tech text-[11.5px] uppercase tracking-[0.04em] transition-colors active:scale-[0.96] cursor-pointer ${
                    filter === cat.key
                      ? 'bg-[#1e56f0] text-white'
                      : 'bg-[#f4f5f7] border border-[#dce1ea] text-[#4c5565] hover:text-[#0d1117]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Hairline Accordion */}
        <div className="lg:col-span-7">
          {visibleFaqs.length === 0 ? (
            <div className="rounded-[12px] border border-dashed border-[#dce1ea] p-10 text-center space-y-2 bg-[#f4f5f7]">
              <p className="font-display text-[18px] font-medium text-[#0d1117]">
                No matching customs questions found
              </p>
              <p className="font-body text-[14px] text-[#4c5565]">
                Clear your search filter or submit your inquiry directly to our Hyderabad CHA desk below.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#dce1ea] border-t border-b border-[#dce1ea]">
              {visibleFaqs.map((item, idx) => {
                const isOpen = openId === item.id;
                const numLabel = String(idx + 1).padStart(2, '0');
                return (
                  <div key={item.id} className="py-2">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenId(isOpen ? '' : item.id)}
                      className="w-full py-4 flex items-center justify-between gap-4 text-start cursor-pointer group"
                    >
                      <div className="flex items-baseline gap-4 min-w-0">
                        <span
                          className={`font-mono-tech tabular-nums text-[12px] shrink-0 ${
                            isOpen ? 'text-[#1e56f0]' : 'text-[#687385]'
                          }`}
                        >
                          {numLabel}
                        </span>
                        <h3 className="font-display text-[17.5px] sm:text-[19px] font-semibold tracking-[-0.02em] text-[#0d1117] group-hover:text-[#1e56f0] transition-colors">
                          {item.question}
                        </h3>
                      </div>
                      <CaretDown
                        className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180 text-[#1e56f0]' : 'text-[#687385]'
                        }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.25, ease: MERIDIAN_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 ps-9 font-body text-[14.5px] leading-[1.62] text-[#4c5565]">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          )}

          {filter === 'all' && !search.trim() && filteredFaqs.length > 5 && (
            <div className="mt-7">
              <button
                type="button"
                onClick={() => setShowAll((s) => !s)}
                className="h-[40px] px-5 rounded-full bg-[#f4f5f7] border border-[#dce1ea] hover:border-[#1e56f0] font-mono-tech text-[11.5px] uppercase tracking-[0.05em] text-[#0d1117] transition-colors active:scale-[0.96] cursor-pointer"
              >
                {showAll
                  ? 'Show top 5 questions'
                  : `Show all ${filteredFaqs.length} Hyderabad customs FAQs`}
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

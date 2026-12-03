import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CaretDown, MagnifyingGlass } from '@phosphor-icons/react';
import { HYDERABAD_FAQS } from '../data/customsData';
import { useApp } from '../context/AppContext';
import { CONSULT_EASE, SectionEyebrow } from './ConsultPrimitives';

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
      className="scroll-mt-[84px] w-full bg-[#fbfaf9] py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-[1040px] mx-auto">
        <div className="flex flex-col items-center text-center gap-4 mb-10">
          <SectionEyebrow label={t.faq.eyebrow} />
          <h2 className="font-display text-[34px] sm:text-[46px] lg:text-[53px] font-medium leading-[1.15] tracking-[-0.05em] text-[#191818]">
            {t.faq.headline}
          </h2>
          <p className="font-body text-[16px] sm:text-[18px] text-[#5c5b5a] leading-[1.6] max-w-[620px]">
            {t.faq.subtitle}
          </p>
        </div>

        {/* Search & Category Filter Row */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                onClick={() => setFilter(cat.key)}
                className={`h-[38px] px-4 rounded-full text-[13.5px] font-medium transition-all active:scale-[0.96] cursor-pointer ${
                  filter === cat.key
                    ? 'bg-[#191818] text-white'
                    : 'bg-white border border-[#e5e3de] text-[#5c5b5a] hover:text-[#191818]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="relative md:w-[290px]">
            <MagnifyingGlass className="w-4 h-4 text-[#5c5b5a] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.faq.searchPlaceholder}
              aria-label={t.faq.searchPlaceholder}
              className="w-full h-[42px] ps-10 pe-4 rounded-full bg-white border border-[#e5e3de] text-[14px] text-[#191818] placeholder:text-[#5c5b5a]/70 focus:border-[#191818] outline-none"
            />
          </div>
        </div>

        {/* Concise Scannable FAQ Accordion */}
        {visibleFaqs.length === 0 ? (
          <div className="bg-white rounded-[15px] border border-dashed border-[#dedede] p-10 text-center space-y-2">
            <p className="font-display text-[19px] font-medium text-[#191818]">
              No matching customs questions found
            </p>
            <p className="font-body text-[14px] text-[#5c5b5a]">
              Clear your search filter or send your query directly to our Hyderabad CHA desk below.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleFaqs.map((item, idx) => {
              const isOpen = openId === item.id;
              const numLabel = String(idx + 1).padStart(2, '0');
              return (
                <div
                  key={item.id}
                  className={`rounded-[12px] bg-white border transition-colors ${
                    isOpen ? 'border-[#191818]/25' : 'border-[#eae8e4] hover:border-[#d5d3ce]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="w-full px-6 py-5 flex items-center justify-between gap-4 text-start cursor-pointer"
                  >
                    <div className="flex items-start sm:items-center gap-4">
                      <span className="font-body tabular-nums text-[14px] text-[#5c5b5a] pt-0.5 sm:pt-0">
                        {numLabel}
                      </span>
                      <h3 className="font-display text-[18px] sm:text-[20px] font-medium tracking-[-0.03em] text-[#191818]">
                        {item.question}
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
                        transition={{ duration: 0.28, ease: CONSULT_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="px-6 pb-5 ps-14 font-body text-[15px] leading-[1.6] text-[#5c5b5a]">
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
          <div className="mt-7 text-center">
            <button
              type="button"
              onClick={() => setShowAll((s) => !s)}
              className="h-[42px] px-6 rounded-full bg-white border border-[#dedcd6] hover:border-[#191818] text-[13.5px] font-medium text-[#191818] transition-colors active:scale-[0.96] cursor-pointer"
            >
              {showAll
                ? 'Show top 5 questions'
                : `Show all ${filteredFaqs.length} Hyderabad customs FAQs`}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};

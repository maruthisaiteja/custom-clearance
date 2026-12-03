import React from 'react';
import { motion } from 'framer-motion';
import {
  AirplaneTilt,
  Bank,
  FileText,
  Scales,
  ShieldCheck,
  Truck,
} from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { CONSULT_EASE, PillCTA, SectionEyebrow } from './ConsultPrimitives';

const SERVICE_ICONS = [
  FileText,
  Scales,
  ShieldCheck,
  Bank,
  AirplaneTilt,
  Truck,
];

export const ServicesSection: React.FC = () => {
  const { t } = useApp();

  const handleGetInTouch = () => {
    const el = document.querySelector('#contact');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section id="services" className="scroll-mt-[84px] w-full bg-white py-20 sm:py-28 px-5 sm:px-10">
      <div className="max-w-[1360px] mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: CONSULT_EASE }}
          className="flex flex-col items-center text-center max-w-[780px] mx-auto gap-5"
        >
          <SectionEyebrow label={t.services.eyebrow} />
          <h2 className="font-display text-[36px] sm:text-[46px] lg:text-[53px] font-medium leading-[1.15] tracking-[-0.05em] text-[#191818]">
            {t.services.headline}
          </h2>
          <p className="font-body text-[16px] sm:text-[18px] text-[#5c5b5a] leading-[1.6] max-w-[640px]">
            {t.services.subtitle}
          </p>
          <div className="pt-2">
            <PillCTA label={t.services.cta} variant="dark" onClick={handleGetInTouch} />
          </div>
        </motion.div>

        {/* 3x2 Dashed-border ConsultPro card grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-14">
          {t.services.items.map((service, idx) => {
            const Icon = SERVICE_ICONS[idx % SERVICE_ICONS.length];
            return (
              <motion.article
                key={service.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: idx * 0.06, ease: CONSULT_EASE }}
                className="consult-service-card p-7 sm:p-8 min-h-[252px] flex flex-col justify-between gap-7"
              >
                <div className="w-12 h-12 rounded-full bg-white border border-[#eae8e4] shadow-[0_2px_10px_rgba(0,0,0,0.04)] flex items-center justify-center text-[#191818]">
                  <Icon className="w-5 h-5" weight="regular" />
                </div>
                <div className="space-y-2.5">
                  <h3 className="font-display text-[22px] sm:text-[23px] font-medium tracking-[-0.04em] text-[#191818]">
                    {service.title}
                  </h3>
                  <p className="font-body text-[15px] leading-[1.6] text-[#5c5b5a]">
                    {service.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

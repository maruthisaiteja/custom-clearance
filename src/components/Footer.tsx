import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { BrandMark } from './ConsultPrimitives';

export const Footer: React.FC = () => {
  const { t, pushCrmEvent, setActiveOverlay, showToast } = useApp();
  const [subEmail, setSubEmail] = useState('');
  const [subError, setSubError] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    setSubError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subEmail.trim())) {
      setSubError('Enter a valid email address');
      return;
    }
    pushCrmEvent({
      source: 'Zoho Web-to-Lead',
      eventType: 'TARIFF_ALERT_SUBSCRIBED',
      referenceId: subEmail.trim(),
      summary: `Subscribed ${subEmail.trim()} to Hyderabad Customs Tariff & ICEGATE Notices`,
      status: 'Synced',
      payloadPreview: {
        Email: subEmail.trim(),
        Topic: 'Hyderabad Customs Alerts',
      },
    });
    showToast('Subscribed to customs alerts', subEmail.trim());
    setSubEmail('');
  };

  const scrollTo = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="dark-surface w-full bg-black text-white border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-20 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Left: Brand & Tagline matching ConsultPro */}
        <div className="md:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2.5 text-white">
            <BrandMark className="w-7 h-7 text-white" />
            <span className="font-display text-[22px] font-semibold tracking-[-0.04em]">
              EasyWay
            </span>
          </div>
          <p className="font-body text-[15px] leading-[1.6] text-white/70 max-w-[360px]">
            {t.footer.tagline}
          </p>
        </div>

        {/* Center: Quick Links matching ConsultPro */}
        <div className="md:col-span-3 space-y-4 md:text-center">
          <h3 className="font-body text-[15px] font-medium text-white">
            {t.footer.quickLinks}
          </h3>
          <ul className="space-y-2.5 text-[15px] text-white/75">
            <li>
              <button
                type="button"
                onClick={() => scrollTo('#hero')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t.nav.home}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollTo('#services')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t.nav.services}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollTo('#operations')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t.nav.operations}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveOverlay('portal')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t.nav.portal}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollTo('#contact')}
                className="hover:text-white transition-colors cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </li>
          </ul>
        </div>

        {/* Right: Newsletter pill matching ConsultPro screenshot */}
        <div className="md:col-span-4 space-y-4">
          <h3 className="font-body text-[15px] font-medium text-white">
            {t.footer.subscribeTitle}
          </h3>
          <form onSubmit={handleSubscribe} noValidate className="space-y-2">
            <div className="flex items-center p-1.5 rounded-full border border-white/15 bg-white/[0.04] focus-within:border-white/40">
              <input
                type="email"
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder={t.footer.subscribePlaceholder}
                aria-label={t.footer.subscribeTitle}
                className="flex-1 min-w-0 bg-transparent px-4 py-2 text-[14px] text-white placeholder:text-white/45 outline-none"
              />
              <button
                type="submit"
                className="shrink-0 px-5 py-2.5 rounded-[30px] bg-white text-[#191818] border-[3px] border-white/15 text-[13.5px] font-medium hover:bg-[#fbfaf9] transition-colors cursor-pointer"
              >
                {t.footer.subscribeBtn}
              </button>
            </div>
            {subError && <p className="text-[12px] text-red-400 ps-3">{subError}</p>}
          </form>
        </div>
      </div>

      {/* Bottom Copyright + Privacy/Terms */}
      <div className="border-t border-white/10 py-6 px-5 sm:px-10">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[13.5px] text-white/60">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveOverlay('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => setActiveOverlay('terms')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Terms of Clearance
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

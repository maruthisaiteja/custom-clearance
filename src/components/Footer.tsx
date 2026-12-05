import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { scrollToTarget } from '../lib/motion';
import { BrandMark } from './MeridianPrimitives';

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

  return (
    <footer className="dark-surface relative z-[3] w-full bg-[#0b0e14] text-white border-t border-white/10">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 py-16 sm:py-20 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Left: Brand & Tagline */}
        <div className="md:col-span-5 space-y-4">
          <div className="inline-flex items-center gap-2.5 text-white">
            <BrandMark className="w-7 h-7 text-white" />
            <span className="font-display text-[20px] font-bold tracking-[-0.03em]">
              EasyWay Customs
            </span>
          </div>
          <p className="font-body text-[14.5px] leading-[1.6] text-white/65 max-w-[380px]">
            {t.footer.tagline}
          </p>
        </div>

        {/* Center: Quick Links */}
        <div className="md:col-span-3 space-y-4 md:text-center">
          <h3 className="font-mono-tech text-[11px] tracking-[0.08em] uppercase text-white/50">
            {t.footer.quickLinks}
          </h3>
          <ul className="space-y-2.5 text-[14.5px] text-white/75">
            <li>
              <button
                type="button"
                onClick={() => scrollToTarget('#hero', 0)}
                className="hover:text-[#78a2ff] transition-colors cursor-pointer"
              >
                {t.nav.home}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollToTarget('#services', -72)}
                className="hover:text-[#78a2ff] transition-colors cursor-pointer"
              >
                {t.nav.services}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollToTarget('#operations', -72)}
                className="hover:text-[#78a2ff] transition-colors cursor-pointer"
              >
                {t.nav.operations}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveOverlay('portal')}
                className="hover:text-[#78a2ff] transition-colors cursor-pointer"
              >
                {t.nav.portal}
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => scrollToTarget('#contact', -72)}
                className="hover:text-[#78a2ff] transition-colors cursor-pointer"
              >
                {t.nav.contact}
              </button>
            </li>
          </ul>
        </div>

        {/* Right: Newsletter pill */}
        <div className="md:col-span-4 space-y-4">
          <h3 className="font-mono-tech text-[11px] tracking-[0.08em] uppercase text-white/50">
            {t.footer.subscribeTitle}
          </h3>
          <form onSubmit={handleSubscribe} noValidate className="space-y-2">
            <div className="flex items-center p-1.5 rounded-full border border-white/15 bg-[#121722] focus-within:border-[#4f83ff]">
              <input
                type="email"
                value={subEmail}
                onChange={(e) => setSubEmail(e.target.value)}
                placeholder={t.footer.subscribePlaceholder}
                aria-label={t.footer.subscribeTitle}
                className="flex-1 min-w-0 bg-transparent px-4 py-2 text-[14px] text-white placeholder:text-white/40 outline-none"
              />
              <button
                type="submit"
                className="shrink-0 px-5 py-2 rounded-full bg-[#1e56f0] hover:bg-[#1344cc] text-white font-mono-tech text-[11.5px] uppercase tracking-[0.05em] transition-colors cursor-pointer"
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
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[13px] text-white/55">
          <p>{t.footer.copyright}</p>
          <div className="flex items-center gap-6 font-mono-tech text-[11.5px]">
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

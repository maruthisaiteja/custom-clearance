import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, List, ShieldCheck, X } from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { LocaleCode } from '../types/customs';
import { BrandMark, CONSULT_EASE } from './ConsultPrimitives';

const LOCALES: { code: LocaleCode; short: string; label: string }[] = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'te', short: 'తె', label: 'తెలుగు (Telugu)' },
  { code: 'hi', short: 'हि', label: 'हिन्दी (Hindi)' },
  { code: 'ar', short: 'ع', label: 'العربية (Arabic · RTL)' },
  { code: 'zh', short: '中', label: '中文 (Chinese)' },
];

export const Navbar: React.FC = () => {
  const { locale, setLocale, t, isAuthenticated, setActiveOverlay } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        setScrolled(window.scrollY > 48);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const navLinks = [
    { href: '#services', label: t.nav.services },
    { href: '#industries-we-serve', label: t.nav.industries },
    { href: '#why-us', label: t.nav.whyUs },
    { href: '#operations', label: t.nav.operations },
    { href: '#faq', label: t.nav.faq },
  ];

  const handleLinkClick = (href: string) => {
    setMobileOpen(false);
    const el = document.querySelector(href);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 inset-x-0 z-40 h-[80px] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          scrolled
            ? 'bg-[#191818]/92 backdrop-blur-md border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.16)]'
            : 'bg-gradient-to-b from-black/55 via-black/25 to-transparent'
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="max-w-[1440px] mx-auto h-full px-5 sm:px-10 flex items-center justify-between gap-4"
        >
          {/* Left: Brand */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('#hero');
            }}
            className="inline-flex items-center gap-2.5 text-white group shrink-0"
          >
            <BrandMark className="w-7 h-7 text-white transition-transform duration-300 group-hover:scale-105" />
            <span className="font-display text-[21px] font-semibold tracking-[-0.04em] text-white">
              EasyWay
            </span>
          </a>

          {/* Center: Desktop Links */}
          <ul className="hidden lg:flex items-center gap-7 text-[15px] font-normal text-white/95">
            {navLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.href);
                  }}
                  className="nav-link-line hover:text-white transition-colors py-1"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Right: Language Switcher + Client Portal Pill */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((o) => !o)}
                aria-expanded={langOpen}
                aria-label="Select interface language"
                className="inline-flex items-center gap-1.5 h-[40px] px-3.5 rounded-[24px] bg-white/12 hover:bg-white/20 border border-white/20 text-white text-[13px] font-medium backdrop-blur-sm transition-colors cursor-pointer"
              >
                <Globe className="w-4 h-4" weight="regular" />
                <span>{LOCALES.find((l) => l.code === locale)?.short}</span>
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    transition={{ duration: 0.22, ease: CONSULT_EASE }}
                    className="absolute end-0 mt-2 w-52 rounded-2xl bg-[#191818] border border-white/15 shadow-2xl p-1.5 z-50"
                  >
                    {LOCALES.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setLocale(item.code);
                          setLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-start text-[13px] transition-colors cursor-pointer ${
                          locale === item.code
                            ? 'bg-white text-[#191818] font-semibold'
                            : 'text-white/85 hover:bg-white/10'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="text-[11px] opacity-75">{item.short}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setActiveOverlay('portal')}
              className="group hidden sm:inline-flex items-center gap-2 h-[40px] px-5 rounded-[24px] bg-white text-[#191818] hover:bg-[#fbfaf9] backdrop-blur-xs text-[15px] font-medium transition-all duration-300 active:scale-[0.97] cursor-pointer"
            >
              {isAuthenticated && (
                <ShieldCheck className="w-4 h-4 text-[#191818]" weight="fill" />
              )}
              <span className="pill-slide-label">
                <span>{t.nav.portal}</span>
                <span aria-hidden="true">{t.nav.portal}</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-[42px] h-[42px] rounded-full bg-white/15 border border-white/20 text-white cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <List className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Full-height mobile menu panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: CONSULT_EASE }}
            className="fixed inset-0 z-50 bg-[#191818]/98 backdrop-blur-xl text-white flex flex-col justify-between p-6 sm:p-10 lg:hidden"
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2.5">
                <BrandMark className="w-7 h-7 text-white" />
                <span className="font-display text-[20px] font-semibold">EasyWay</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close mobile menu"
                className="w-[44px] h-[44px] rounded-full bg-white/10 border border-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-4 my-auto py-8">
              {[...navLinks, { href: '#contact', label: t.nav.contact }].map((item, idx) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(idx * 0.06, 0.36),
                    ease: CONSULT_EASE,
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.href);
                  }}
                  className="font-display text-[32px] font-medium tracking-[-0.04em] text-white/90 hover:text-white py-1 border-b border-white/10"
                >
                  {item.label}
                </motion.a>
              ))}
            </div>

            <div className="space-y-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  setActiveOverlay('portal');
                }}
                className="w-full h-[52px] rounded-full bg-white text-[#191818] font-medium text-[16px] flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5" weight="bold" />
                <span>{t.nav.portal}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

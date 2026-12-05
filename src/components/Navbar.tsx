import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Globe,
  List,
  MapPin,
  Package,
  ShieldCheck,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { LocaleCode } from '../types/customs';
import { scrollToTarget, setSmoothScrollPaused } from '../lib/motion';
import { BrandMark, MERIDIAN_EASE } from './MeridianPrimitives';

const LOCALES: { code: LocaleCode; short: string; label: string }[] = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'te', short: 'తె', label: 'తెలుగు (Telugu)' },
  { code: 'hi', short: 'हि', label: 'हिन्दी (Hindi)' },
  { code: 'ar', short: 'ع', label: 'العربية (Arabic · RTL)' },
  { code: 'zh', short: '中', label: '中文 (Chinese)' },
];

export const Navbar: React.FC = () => {
  const {
    locale,
    setLocale,
    t,
    isAuthenticated,
    setActiveOverlay,
    shipments,
    setSelectedShipmentId,
  } = useApp();
  const [pastHero, setPastHero] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  useEffect(() => {
    const updateScrollState = () => {
      const heroEl = document.getElementById('hero');
      const heroOut = heroEl ? heroEl.getBoundingClientRect().bottom <= 160 : false;
      const scrollTop = Math.max(
        window.scrollY || 0,
        document.documentElement.scrollTop || 0,
        document.body.scrollTop || 0
      );
      setPastHero(heroOut || scrollTop > 90);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    const heroEl = document.getElementById('hero');
    let observer: IntersectionObserver | null = null;
    if (heroEl && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(() => updateScrollState(), {
        threshold: [0, 0.15, 0.5, 0.85],
      });
      observer.observe(heroEl);
    }

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    setSmoothScrollPaused(sidebarOpen);
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSidebarOpen(false);
        setLangOpen(false);
      }
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      setSmoothScrollPaused(false);
      window.removeEventListener('keydown', onEsc);
    };
  }, [sidebarOpen]);

  const navLinks = [
    { href: '#about', label: 'Overview' },
    { href: '#services', label: t.nav.services },
    { href: '#why-us', label: t.nav.whyUs },
    { href: '#industries-we-serve', label: t.nav.industries },
    { href: '#operations', label: t.nav.operations },
    { href: '#tools', label: 'Duty & Vault' },
    { href: '#faq', label: t.nav.faq },
  ];

  const handleNav = (href: string) => {
    setSidebarOpen(false);
    setLangOpen(false);
    scrollToTarget(href, -72);
  };

  return (
    <>
      <header
        style={{
          backgroundColor: pastHero ? 'rgba(255, 255, 255, 0.96)' : 'rgba(255, 255, 255, 0.88)',
        }}
        className={`fixed top-0 inset-x-0 z-40 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] backdrop-blur-md ${
          pastHero
            ? 'h-[68px] border-b border-[#dce1ea] shadow-[0_6px_24px_rgba(13,17,23,0.06)]'
            : 'h-[74px] border-b border-[#dce1ea]/65'
        }`}
      >
        <nav
          aria-label="Primary Navigation"
          className="max-w-[1440px] mx-auto h-full px-5 sm:px-10 grid grid-cols-[1fr_auto] lg:grid-cols-[auto_1fr_auto] items-center gap-4"
        >
          {/* Left: Logo */}
          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              handleNav('#hero');
            }}
            className="inline-flex items-center gap-2.5 text-[#0d1117] group shrink-0 w-fit"
          >
            <BrandMark className="w-8 h-8 text-[#0d1117] transition-transform duration-300 group-hover:scale-105" />
            <div className="flex items-baseline gap-2">
              <span className="font-display text-[19px] font-bold tracking-[-0.03em] text-[#0d1117]">
                EasyWay
              </span>
              <span className="hidden xl:inline font-mono-tech text-[10.5px] tracking-[0.08em] uppercase text-[#687385]">
                CHA · HYD
              </span>
            </div>
          </a>

          {/* Center: Clean Horizontal Middle Navigation Menu (visible across full desktop viewport) */}
          <ul className="hidden lg:flex items-center justify-center gap-5 xl:gap-7 font-mono-tech text-[11.5px] tracking-[0.06em] uppercase text-[#0d1117]">
            {navLinks.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNav(item.href);
                  }}
                  className="nav-line text-[#4c5565] hover:text-[#2f63ff] transition-colors py-1 whitespace-nowrap"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          {/* Right: Language Switcher + Client Portal + Working Sidebar Drawer Trigger */}
          <div className="flex items-center justify-end gap-2 sm:gap-2.5 shrink-0">
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((o) => !o)}
                aria-expanded={langOpen}
                aria-label="Select interface language"
                className="inline-flex items-center gap-1.5 h-[38px] px-3 rounded-full bg-[#f4f5f7] hover:bg-[#e7eaef] border border-[#dce1ea] text-[#0d1117] font-mono-tech text-[11.5px] font-medium transition-colors active:scale-[0.96] cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#2f63ff]" weight="regular" />
                <span>{LOCALES.find((l) => l.code === locale)?.short}</span>
              </button>

              <AnimatePresence>
                {langOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.2, ease: MERIDIAN_EASE }}
                    className="absolute end-0 mt-2 w-52 rounded-[14px] bg-white border border-[#dce1ea] shadow-[0_12px_32px_rgba(13,17,23,0.12)] p-1.5 z-50"
                  >
                    {LOCALES.map((item) => (
                      <button
                        key={item.code}
                        type="button"
                        onClick={() => {
                          setLocale(item.code);
                          setLangOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[10px] text-start text-[12.5px] transition-colors cursor-pointer ${
                          locale === item.code
                            ? 'bg-[#2f63ff] text-white font-semibold'
                            : 'text-[#0d1117] hover:bg-[#f4f5f7]'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span className="font-mono-tech text-[11px] opacity-80">{item.short}</span>
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={() => setActiveOverlay('portal')}
              className="group hidden sm:inline-flex items-center gap-2 h-[38px] px-4 rounded-full bg-[#2f63ff] hover:bg-[#1f4fe0] text-white font-mono-tech text-[11.5px] tracking-[0.06em] uppercase transition-colors duration-250 active:scale-[0.96] cursor-pointer"
            >
              {isAuthenticated && <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" weight="fill" />}
              <span>{t.nav.portal}</span>
            </button>

            {/* Always-available Sidebar Drawer button across desktop & mobile */}
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation sidebar"
              aria-expanded={sidebarOpen}
              className="inline-flex items-center justify-center gap-1.5 h-[38px] px-3 sm:px-3.5 rounded-full bg-[#0d1117] hover:bg-[#2f63ff] text-white font-mono-tech text-[11px] uppercase tracking-[0.06em] cursor-pointer transition-colors active:scale-[0.96]"
            >
              <List className="w-4 h-4" />
              <span className="hidden md:inline">Menu</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Slide-Over Navigation & Live Dispatch Sidebar (Desktop & Mobile) */}
      <AnimatePresence>
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.24 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-[#0d1117]/55 backdrop-blur-xs"
            />

            <motion.aside
              data-lenis-prevent
              initial={{ x: t.dir === 'rtl' ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: t.dir === 'rtl' ? '-100%' : '100%' }}
              transition={{ duration: 0.34, ease: MERIDIAN_EASE }}
              aria-label="Quick navigation sidebar"
              className="relative z-10 w-full max-w-[420px] h-full bg-white text-[#0d1117] border-s border-[#dce1ea] shadow-2xl p-6 sm:p-8 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-7">
                <div className="flex items-center justify-between border-b border-[#dce1ea] pb-4">
                  <div className="inline-flex items-center gap-2.5">
                    <BrandMark className="w-7 h-7 text-[#0d1117]" />
                    <span className="font-display text-[18px] font-bold">EasyWay Directory</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSidebarOpen(false)}
                    aria-label="Close sidebar"
                    className="w-9 h-9 rounded-full bg-[#f4f5f7] hover:bg-[#2f63ff] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Section Navigation */}
                <div className="space-y-1.5">
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#687385] mb-2">
                    Navigate Sections
                  </p>
                  {[...navLinks, { href: '#our-team', label: 'Leadership' }, { href: '#contact', label: t.nav.contact }].map(
                    (item, idx) => (
                      <button
                        key={item.href}
                        type="button"
                        onClick={() => handleNav(item.href)}
                        className="w-full flex items-center justify-between py-2.5 px-3 rounded-[10px] hover:bg-[#eef2ff] text-start group transition-colors cursor-pointer"
                      >
                        <div className="flex items-baseline gap-3">
                          <span className="font-mono-tech text-[11px] text-[#2f63ff]">
                            0{idx + 1}
                          </span>
                          <span className="font-display text-[17px] font-medium text-[#0d1117] group-hover:text-[#2f63ff]">
                            {item.label}
                          </span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-[#687385] group-hover:text-[#2f63ff] group-hover:translate-x-0.5 transition-all" />
                      </button>
                    )
                  )}
                </div>

                {/* Live Hyderabad Consignments Quick Jump */}
                <div className="space-y-2.5 pt-2 border-t border-[#dce1ea]">
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#687385] flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-[#2f63ff]" />
                    <span>Quick Shipment Jump</span>
                  </p>
                  <div className="grid grid-cols-1 gap-2">
                    {shipments.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          setSelectedShipmentId(s.id);
                          handleNav('#operations');
                        }}
                        className="w-full p-2.5 rounded-[10px] bg-[#f4f5f7] hover:bg-[#eef2ff] border border-[#dce1ea] text-start transition-colors cursor-pointer"
                      >
                        <div className="flex items-center justify-between font-mono-tech text-[11px]">
                          <span className="font-semibold text-[#0d1117]">{s.id}</span>
                          <span className="text-[#2f63ff]">{s.status}</span>
                        </div>
                        <p className="text-[12.5px] text-[#4c5565] truncate mt-0.5">{s.commodity}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mobile / Compact Language Picker inside Sidebar */}
                <div className="space-y-2 pt-2 border-t border-[#dce1ea]">
                  <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.08em] text-[#687385]">
                    Language
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {LOCALES.map((loc) => (
                      <button
                        key={loc.code}
                        type="button"
                        onClick={() => setLocale(loc.code)}
                        className={`px-3 py-1.5 rounded-full font-mono-tech text-[11px] transition-colors cursor-pointer ${
                          locale === loc.code
                            ? 'bg-[#2f63ff] text-white'
                            : 'bg-[#f4f5f7] text-[#4c5565] hover:text-[#0d1117]'
                        }`}
                      >
                        {loc.short}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-6 space-y-3 border-t border-[#dce1ea] mt-6">
                <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#4c5565]">
                  <MapPin className="w-3.5 h-3.5 text-[#2f63ff]" weight="fill" />
                  <span>RGIA Air Cargo · ICD Sanathnagar · ICD Thimmapur</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    setActiveOverlay('portal');
                  }}
                  className="w-full h-[46px] rounded-full bg-[#2f63ff] hover:bg-[#1f4fe0] text-white font-mono-tech text-[12px] tracking-[0.06em] uppercase flex items-center justify-center gap-2 cursor-pointer transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" weight="bold" />
                  <span>{t.nav.portal}</span>
                </button>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

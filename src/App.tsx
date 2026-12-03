import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, Info, WarningCircle, X } from '@phosphor-icons/react';
import { AppProvider, useApp } from './context/AppContext';
import { CONSULT_EASE } from './components/ConsultPrimitives';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { Navbar } from './components/Navbar';
import { HeroCarousel } from './components/HeroCarousel';
import { TrustSection } from './components/TrustSection';
import { ServicesSection } from './components/ServicesSection';
import { IndustriesSlider } from './components/IndustriesSlider';
import { ProcessAccordionSection } from './components/ProcessAccordionSection';
import { OperationsHub } from './components/OperationsHub';
import { TeamSection } from './components/TeamSection';
import { FaqSection } from './components/FaqSection';
import { CtaAndContactSection } from './components/CtaAndContactSection';
import { Footer } from './components/Footer';
import { ClientPortalOverlay } from './components/ClientPortalOverlay';

const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useApp();

  return (
    <AnimatePresence>
      {toast && (
        <div className="fixed top-[92px] inset-x-4 z-[60] flex justify-center pointer-events-none">
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.25, ease: CONSULT_EASE }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto w-full max-w-[400px] rounded-[14px] bg-[#191818] text-white border border-white/15 shadow-2xl p-4 flex items-start gap-3"
          >
            <span className="shrink-0 mt-0.5 text-white">
              {toast.tone === 'error' ? (
                <WarningCircle className="w-5 h-5 text-red-400" weight="fill" />
              ) : toast.tone === 'info' ? (
                <Info className="w-5 h-5 text-white/80" weight="fill" />
              ) : (
                <CheckCircle className="w-5 h-5 text-emerald-400" weight="fill" />
              )}
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-display text-[14.5px] font-medium leading-snug">{toast.title}</p>
              {toast.detail && (
                <p className="font-body text-[12.5px] text-white/70 mt-0.5 break-words">
                  {toast.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="text-white/60 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-[#f7f7f2] text-[#191818] overflow-x-clip">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#191818] focus:text-white"
        >
          Skip to main content
        </a>

        <ScrollProgressRail />
        <Navbar />

        <main id="main-content" className="flex-1">
          <HeroCarousel />
          <TrustSection />
          <ServicesSection />
          <IndustriesSlider />
          <ProcessAccordionSection />
          <OperationsHub />
          <TeamSection />
          <FaqSection />
          <CtaAndContactSection />
        </main>

        <Footer />
        <ClientPortalOverlay />
        <ToastBanner />
      </div>
    </AppProvider>
  );
};

export default App;

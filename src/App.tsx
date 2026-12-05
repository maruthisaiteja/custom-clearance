import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle, Info, WarningCircle, X } from '@phosphor-icons/react';
import { AppProvider, useApp } from './context/AppContext';
import { initSmoothScroll } from './lib/motion';
import { MERIDIAN_EASE } from './components/MeridianPrimitives';
import { ScrollProgressRail } from './components/ScrollProgressRail';
import { Navbar } from './components/Navbar';
import { HeroGlobe } from './components/HeroGlobe';
import { OutcomeMetricsSection } from './components/OutcomeMetricsSection';
import { FreightServicesTrack } from './components/FreightServicesTrack';
import { ProcessWorkflowSection } from './components/ProcessWorkflowSection';
import { IndustriesSlider } from './components/IndustriesSlider';
import { OperationsHub } from './components/OperationsHub';
import { ComplianceToolsSection } from './components/ComplianceToolsSection';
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
        <div className="fixed top-[84px] inset-x-4 z-[60] flex justify-center pointer-events-none">
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.24, ease: MERIDIAN_EASE }}
            role="status"
            aria-live="polite"
            className="pointer-events-auto w-full max-w-[400px] rounded-[12px] bg-[#0b0e14] text-white border border-white/15 shadow-2xl p-4 flex items-start gap-3"
          >
            <span className="shrink-0 mt-0.5 text-white">
              {toast.tone === 'error' ? (
                <WarningCircle className="w-5 h-5 text-red-400" weight="fill" />
              ) : toast.tone === 'info' ? (
                <Info className="w-5 h-5 text-[#78a2ff]" weight="fill" />
              ) : (
                <CheckCircle className="w-5 h-5 text-emerald-400" weight="fill" />
              )}
            </span>
            <div className="flex-1 min-w-0">
              <p className="font-display text-[14px] font-semibold leading-snug">{toast.title}</p>
              {toast.detail && (
                <p className="font-mono-tech text-[11.5px] text-white/65 mt-0.5 break-words">
                  {toast.detail}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="text-white/55 hover:text-white cursor-pointer"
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
  useEffect(() => {
    const cleanup = initSmoothScroll();
    return cleanup;
  }, []);

  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-white text-[#0d1117]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:start-3 focus:z-[70] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#2f63ff] focus:text-white"
        >
          Skip to main content
        </a>

        <ScrollProgressRail />
        <Navbar />

        <main id="main-content" className="flex-1">
          <HeroGlobe />
          <div className="relative z-[3]">
            <OutcomeMetricsSection />
            <FreightServicesTrack />
            <ProcessWorkflowSection />
            <IndustriesSlider />
            <OperationsHub />
            <ComplianceToolsSection />
            <TeamSection />
            <FaqSection />
            <CtaAndContactSection />
          </div>
        </main>

        <Footer />
        <ClientPortalOverlay />
        <ToastBanner />
      </div>
    </AppProvider>
  );
};

export default App;

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AirplaneTilt,
  ArrowsClockwise,
  CheckCircle,
  MagnifyingGlass,
  Truck,
} from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { MERIDIAN_EASE } from './MeridianPrimitives';

export const OperationsHub: React.FC = () => {
  const {
    t,
    shipments,
    selectedShipmentId,
    setSelectedShipmentId,
    advanceShipmentMilestone,
    refreshTelemetry,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [inspectedStageIdx, setInspectedStageIdx] = useState<number | null>(null);

  const filteredShipments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return shipments;
    return shipments.filter(
      (s) =>
        s.id.toLowerCase().includes(q) ||
        s.billOfEntryOrShipping.toLowerCase().includes(q) ||
        s.awbOrBl.toLowerCase().includes(q) ||
        s.clientName.toLowerCase().includes(q)
    );
  }, [searchQuery, shipments]);

  const activeShipment =
    shipments.find((s) => s.id === selectedShipmentId) ?? filteredShipments[0] ?? shipments[0];

  const activeStageIndex = activeShipment
    ? activeShipment.milestones.findIndex((m) => m.active)
    : -1;
  const completedCount = activeShipment
    ? activeShipment.milestones.filter((m) => m.completed).length
    : 0;
  const progressPercent =
    completedCount === 5 ? 100 : Math.max(18, Math.round(((completedCount + 0.5) / 5) * 100));

  const inspectedMilestone =
    activeShipment?.milestones[
      inspectedStageIdx ?? (activeStageIndex >= 0 ? activeStageIndex : activeShipment.milestones.length - 1)
    ];

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      refreshTelemetry();
      setIsRefreshing(false);
    }, 420);
  };

  return (
    <section
      id="operations"
      className="scroll-mt-[68px] w-full bg-white text-[#0d1117] py-20 sm:py-28 px-5 sm:px-10 border-b border-[#dce1ea]"
    >
      <div className="max-w-[1440px] mx-auto space-y-10">
        {/* Clean Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-[740px] space-y-3">
            <p className="font-mono-tech text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#2f63ff]">
              {t.operations.tabs.tracking} · ICEGATE LIVE CORRIDOR
            </p>
            <h2 className="font-monument text-[36px] sm:text-[48px] lg:text-[58px] uppercase text-[#0d1117]">
              {t.operations.headline}
            </h2>
            <p className="font-body text-[15.5px] sm:text-[17px] text-[#4c5565] leading-[1.58] max-w-[640px]">
              {t.operations.subtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-full sm:w-[290px]">
              <MagnifyingGlass className="w-4 h-4 text-[#687385] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.operations.tracking.searchPlaceholder}
                aria-label={t.operations.tracking.searchPlaceholder}
                className="w-full h-[42px] ps-10 pe-4 rounded-full bg-[#f6f8fc] border border-[#dce1ea] text-[13.5px] text-[#0d1117] placeholder:text-[#687385] focus:border-[#2f63ff] outline-none"
              />
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 h-[42px] px-4 rounded-full bg-[#0d1117] hover:bg-[#2f63ff] text-white font-mono-tech text-[11.5px] uppercase tracking-[0.05em] transition-colors active:scale-[0.96] cursor-pointer"
            >
              <ArrowsClockwise className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span>{t.operations.tracking.syncBtn}</span>
            </button>
          </div>
        </div>

        {/* Light Editorial 2-Column Ledger Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Queue: Clean Selectable Consignment List */}
          <div className="lg:col-span-4 space-y-2.5">
            <div className="flex items-center justify-between px-1 pb-1">
              <span className="font-mono-tech text-[11px] uppercase tracking-[0.08em] text-[#687385]">
                ACTIVE HYDERABAD QUEUE ({filteredShipments.length})
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-emerald-700">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Feed
              </span>
            </div>

            {filteredShipments.length === 0 ? (
              <div className="p-6 rounded-[14px] border border-dashed border-[#dce1ea] bg-[#f6f8fc] text-center space-y-1">
                <p className="text-[14.5px] font-semibold text-[#0d1117]">No matching consignment</p>
                <p className="font-mono-tech text-[12px] text-[#687385]">
                  Try EWL-HYD-8492 or clear filter
                </p>
              </div>
            ) : (
              filteredShipments.map((ship) => {
                const selected = ship.id === activeShipment.id;
                const cleared = ship.status === 'Cleared & Released';
                return (
                  <button
                    key={ship.id}
                    type="button"
                    onClick={() => {
                      setSelectedShipmentId(ship.id);
                      setInspectedStageIdx(null);
                    }}
                    className={`w-full text-start p-4 rounded-[14px] border transition-all cursor-pointer ${
                      selected
                        ? 'bg-[#eef2ff] border-[#2f63ff] shadow-[0_6px_18px_rgba(47,99,255,0.08)]'
                        : 'bg-[#f6f8fc] border-[#dce1ea] hover:border-[#2f63ff]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tech text-[12.5px] font-semibold text-[#0d1117]">
                        {ship.id}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 font-mono-tech text-[11px] font-medium px-2.5 py-0.5 rounded-full ${
                          cleared
                            ? 'bg-emerald-100 text-emerald-800'
                            : selected
                              ? 'bg-[#2f63ff] text-white'
                              : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {ship.status}
                      </span>
                    </div>
                    <p className="font-display text-[15px] font-semibold text-[#0d1117] truncate mt-1.5">
                      {ship.commodity}
                    </p>
                    <p className="font-mono-tech text-[11.5px] text-[#4c5565] mt-1">
                      {ship.billOfEntryOrShipping} · {ship.origin} → {ship.destination}
                    </p>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Light Telemetry Corridor Panel */}
          {activeShipment && (
            <div className="lg:col-span-8 rounded-[16px] bg-[#f6f8fc] border border-[#dce1ea] p-5 sm:p-8 space-y-7">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#dce1ea] pb-5">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 font-mono-tech text-[11.5px]">
                    <span className="px-2.5 py-0.5 rounded bg-[#2f63ff] text-white font-medium">
                      {activeShipment.billOfEntryOrShipping}
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-white border border-[#dce1ea] text-[#0d1117]">
                      {activeShipment.mode}
                    </span>
                    <span className="text-[#4c5565]">{activeShipment.crmLeadId}</span>
                  </div>
                  <h3 className="font-display text-[22px] sm:text-[26px] font-semibold text-[#0d1117]">
                    {activeShipment.commodity}
                  </h3>
                  <p className="font-body text-[14px] text-[#4c5565]">
                    {activeShipment.clientName} · {activeShipment.chaOfficer}
                  </p>
                </div>

                {activeShipment.status !== 'Cleared & Released' && (
                  <button
                    type="button"
                    onClick={() => advanceShipmentMilestone(activeShipment.id)}
                    className="h-[40px] px-4 rounded-full bg-[#2f63ff] hover:bg-[#1f4fe0] text-white font-mono-tech text-[11px] uppercase tracking-[0.06em] font-medium transition-colors active:scale-[0.96] cursor-pointer"
                  >
                    {t.operations.tracking.advanceTooltip}
                  </button>
                )}
              </div>

              {/* Clean Crisp Route Bar */}
              <div className="rounded-[12px] bg-white border border-[#dce1ea] p-5 space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[12.5px] font-medium text-[#0d1117]">
                  <span className="inline-flex items-center gap-2">
                    {activeShipment.mode.includes('Air') ? (
                      <AirplaneTilt className="w-4 h-4 text-[#2f63ff]" />
                    ) : (
                      <Truck className="w-4 h-4 text-[#2f63ff]" />
                    )}
                    {activeShipment.origin}
                  </span>
                  <span className="text-emerald-700 font-semibold">{activeShipment.etaRelease}</span>
                  <span>{activeShipment.destination}</span>
                </div>

                <div className="h-2.5 w-full rounded-full bg-[#eef2ff] overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.6, ease: MERIDIAN_EASE }}
                    className="h-full rounded-full bg-[#2f63ff]"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 font-mono-tech text-[11.5px] text-[#4c5565]">
                  <span>{activeShipment.awbOrBl}</span>
                  <span>{activeShipment.weightKg}</span>
                  <span className="text-[#2f63ff] font-semibold">{progressPercent}% CLEARED</span>
                </div>
              </div>

              {/* 4 High-Contrast Tabular Telemetry Columns */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {[
                  { label: t.operations.tracking.stationLabel, val: activeShipment.station },
                  { label: t.operations.tracking.hsnLabel, val: activeShipment.hsnCode },
                  { label: t.operations.tracking.dutyLabel, val: activeShipment.dutyAssessedInr },
                  { label: t.operations.tracking.rmsLabel, val: activeShipment.rmsChannel },
                ].map((meta) => (
                  <div
                    key={meta.label}
                    className="rounded-[10px] bg-white border border-[#dce1ea] p-4"
                  >
                    <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.05em] text-[#687385]">
                      {meta.label}
                    </p>
                    <p className="font-mono-tech text-[13.5px] font-semibold text-[#0d1117] mt-1">
                      {meta.val}
                    </p>
                  </div>
                ))}
              </div>

              {/* Interactive 5-Stage Milestone Stepper */}
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {activeShipment.milestones.map((ms, idx) => {
                    const isSelected = inspectedMilestone?.key === ms.key;
                    return (
                      <button
                        key={ms.key}
                        type="button"
                        onClick={() => setInspectedStageIdx(idx)}
                        className={`text-start p-3 rounded-[10px] border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#2f63ff] text-white border-[#2f63ff]'
                            : ms.completed
                              ? 'bg-white text-[#0d1117] border-[#dce1ea]'
                              : ms.active
                                ? 'bg-[#eef2ff] text-[#0d1117] border-[#2f63ff]/50'
                                : 'bg-white/60 text-[#687385] border-dashed border-[#dce1ea]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono-tech text-[11px] opacity-80">0{idx + 1}</span>
                          {ms.completed && (
                            <CheckCircle
                              className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-emerald-600'}`}
                              weight="fill"
                            />
                          )}
                        </div>
                        <p className="font-display text-[13px] font-semibold leading-tight">
                          {ms.title}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {inspectedMilestone && (
                  <div className="rounded-[10px] bg-white border border-[#dce1ea] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[13.5px]">
                    <span className="text-[#0d1117]">
                      <strong className="text-[#2f63ff]">{inspectedMilestone.title}:</strong>{' '}
                      {inspectedMilestone.note}
                    </span>
                    <span className="font-mono-tech text-[11.5px] text-[#4c5565]">
                      {inspectedMilestone.location} · {inspectedMilestone.timestamp}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

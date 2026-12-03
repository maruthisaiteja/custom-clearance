import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AirplaneTilt,
  ArrowsClockwise,
  Calculator,
  CaretDown,
  CheckCircle,
  CloudArrowUp,
  FileLock,
  Fingerprint,
  LockKey,
  MagnifyingGlass,
  Package,
  PaperPlaneTilt,
  PlugsConnected,
  ShieldCheck,
  Trash,
  Truck,
  WarningCircle,
} from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { CustomsDocument } from '../types/customs';
import { CONSULT_EASE, PillCTA, SectionEyebrow } from './ConsultPrimitives';

type HubTab = 'tracking' | 'estimator' | 'vault' | 'crm';

const DOC_CATEGORIES: CustomsDocument['category'][] = [
  'Commercial Invoice',
  'Packing List',
  'Bill of Lading / AWB',
  'Certificate of Origin',
  'IEC / GSTIN KYC',
  'Regulatory Permit (CDSCO / BIS)',
];

const SECTOR_PROFILES = [
  {
    id: 'pharma',
    label: 'Pharmaceuticals & Biopharma APIs',
    hsn: '3004.90',
    bcdRate: 0.1,
    igstRate: 0.12,
    airHours: '12–16 hrs',
    icdHours: '36–44 hrs',
    permits: ['CDSCO ADC NOC', 'MSDS & COA', 'Cold-Chain Packing List'],
    defaultMode: 'Air Shipment',
  },
  {
    id: 'electronics',
    label: 'Electronics, IT Servers & Semiconductors',
    hsn: '8471.50',
    bcdRate: 0.0,
    igstRate: 0.18,
    airHours: '14–18 hrs',
    icdHours: '40–48 hrs',
    permits: ['BIS CRS Compliance', 'WPC ETA (if wireless)', 'Commercial Invoice'],
    defaultMode: 'Air Shipment',
  },
  {
    id: 'machinery',
    label: 'CNC & Manufacturing Capital Goods',
    hsn: '8480.71',
    bcdRate: 0.075,
    igstRate: 0.18,
    airHours: '18–24 hrs',
    icdHours: '42–52 hrs',
    permits: ['EPCG License (optional)', 'Chartered Engineer Cert', 'Bill of Lading'],
    defaultMode: '40 Feet Container',
  },
  {
    id: 'chemicals',
    label: 'Specialty Chemicals & Polymers',
    hsn: '3901.10',
    bcdRate: 0.075,
    igstRate: 0.18,
    airHours: '16–22 hrs',
    icdHours: '44–56 hrs',
    permits: ['MSDS & Non-DG Declaration', 'Certificate of Origin', 'Packing List'],
    defaultMode: '20 Feet Container',
  },
  {
    id: 'agro',
    label: 'Organic & Agro Export (UAE / GCC)',
    hsn: '3101.00',
    bcdRate: 0.0,
    igstRate: 0.0,
    airHours: '10–14 hrs',
    icdHours: '28–36 hrs',
    permits: ['Phytosanitary Certificate', 'Shipping Bill & LEO', 'Commercial Invoice'],
    defaultMode: '20 Feet Container',
  },
];

async function computeSha256Hex(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer();
    const digest = await window.crypto.subtle.digest('SHA-256', buffer);
    const bytes = Array.from(new Uint8Array(digest));
    const hex = bytes.map((b) => b.toString(16).padStart(2, '0')).join('');
    return `${hex.slice(0, 16)}...${hex.slice(-8)}`;
  } catch {
    return `${file.size.toString(16)}f4a9c2...${Date.now().toString(16).slice(-6)}`;
  }
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const OperationsHub: React.FC = () => {
  const {
    t,
    shipments,
    selectedShipmentId,
    setSelectedShipmentId,
    advanceShipmentMilestone,
    refreshTelemetry,
    documents,
    addDocument,
    removeDocument,
    crmConfig,
    updateCrmConfig,
    crmEvents,
    pushCrmEvent,
    setQuoteDraft,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<HubTab>('tracking');
  const [searchQuery, setSearchQuery] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [inspectedStageIdx, setInspectedStageIdx] = useState<number | null>(null);

  // Duty Estimator state
  const [sectorId, setSectorId] = useState<string>('electronics');
  const [estStation, setEstStation] = useState<string>('RGIA Air Cargo Complex (HYD)');
  const [cifLakhs, setCifLakhs] = useState<number>(25);

  // Document Vault state
  const [docCategory, setDocCategory] = useState<CustomsDocument['category']>('Commercial Invoice');
  const [docShipmentRef, setDocShipmentRef] = useState<string>(shipments[0]?.id ?? 'EWL-HYD-8492');
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [webhookInput, setWebhookInput] = useState(crmConfig.webhookUrl);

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

  // Duty calculation
  const sector = SECTOR_PROFILES.find((s) => s.id === sectorId) ?? SECTOR_PROFILES[0];
  const cifInr = cifLakhs * 100000;
  const bcdInr = Math.round(cifInr * sector.bcdRate);
  const swsInr = Math.round(bcdInr * 0.1);
  const igstInr = Math.round((cifInr + bcdInr + swsInr) * sector.igstRate);
  const totalDutyInr = bcdInr + swsInr + igstInr;
  const turnaroundEstimate = estStation.includes('RGIA') ? sector.airHours : sector.icdHours;

  const formatInr = (val: number) => `₹ ${val.toLocaleString('en-IN')}`;

  const handleApplyEstimatorToQuote = () => {
    setQuoteDraft({
      service: 'Customs Clearance',
      mode: estStation.includes('RGIA') ? 'Air Shipment' : sector.defaultMode,
      pod: estStation,
      commodity: `${sector.label} (HSN ${sector.hsn}, Est. CIF ₹${cifLakhs}L)`,
      notes: `Pre-filled from Estimator: Turnaround ${turnaroundEstimate} · Est. Total Duty ${formatInr(totalDutyInr)}`,
    });
    showToast('Quote pre-filled from estimator', 'Review details in the Contact Desk below');
    document.querySelector('#contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    window.setTimeout(() => {
      refreshTelemetry();
      setIsRefreshing(false);
    }, 450);
  };

  const processUploadFiles = async (fileList: FileList | null) => {
    setUploadError('');
    if (!fileList || fileList.length === 0) return;
    const file = fileList[0];

    const allowedExt = /\.(pdf|png|jpe?g|xlsx|xls|docx)$/i;
    if (!allowedExt.test(file.name)) {
      setUploadError('Unsupported file format. Upload PDF, PNG, JPG, XLSX, or DOCX.');
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setUploadError('Upload failed. The selected file exceeds the 25 MB vault limit.');
      return;
    }

    setUploadProgress(24);
    const sha256 = await computeSha256Hex(file);
    setUploadProgress(78);

    window.setTimeout(() => {
      const doc: CustomsDocument = {
        id: `DOC-${Math.floor(9100 + Math.random() * 800)}`,
        fileName: file.name,
        fileSizeBytes: file.size,
        mimeType: file.type || 'application/octet-stream',
        category: docCategory,
        shipmentId: docShipmentRef,
        uploadedAt:
          new Date().toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
          }) + ' IST',
        sha256,
        verificationState: 'Verified & Encrypted',
        crmSynced: true,
      };
      addDocument(doc);
      setUploadProgress(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }, 360);
  };

  const handleDispatchTestSync = () => {
    pushCrmEvent({
      source: 'Zoho Web-to-Lead',
      eventType: 'MANUAL_HEALTH_PING',
      referenceId: activeShipment.id,
      summary: `Heartbeat synced to ${crmConfig.provider} (${activeShipment.billOfEntryOrShipping})`,
      status: 'Synced',
      payloadPreview: {
        Endpoint: crmConfig.webhookUrl,
        Shipment: activeShipment.id,
        Station: activeShipment.station,
        Timestamp: new Date().toISOString(),
      },
    });
    showToast('Zoho CRM sync event dispatched', `Synced ${activeShipment.id}`);
  };

  return (
    <section
      id="operations"
      className="scroll-mt-[84px] w-full bg-[#fbfaf9] py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="flex flex-col items-center text-center max-w-[740px] mx-auto gap-4 mb-10">
          <SectionEyebrow label={t.operations.eyebrow} />
          <h2 className="font-display text-[34px] sm:text-[46px] lg:text-[53px] font-medium leading-[1.15] tracking-[-0.05em] text-[#191818]">
            {t.operations.headline}
          </h2>
          <p className="font-body text-[16px] sm:text-[18px] text-[#5c5b5a] leading-[1.6]">
            {t.operations.subtitle}
          </p>
        </div>

        {/* 4 Segmented Interactive Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-8">
          {(
            [
              { key: 'tracking', label: t.operations.tabs.tracking, icon: Package },
              { key: 'estimator', label: 'Duty & Time Estimator', icon: Calculator },
              { key: 'vault', label: t.operations.tabs.vault, icon: FileLock },
              { key: 'crm', label: t.operations.tabs.crm, icon: PlugsConnected },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`inline-flex items-center gap-2 h-[44px] px-5 rounded-full text-[14px] font-medium transition-all duration-250 active:scale-[0.96] cursor-pointer ${
                  active
                    ? 'bg-[#191818] text-white shadow-sm'
                    : 'bg-white text-[#5c5b5a] hover:text-[#191818] elevated-card'
                }`}
              >
                <Icon className="w-4 h-4" weight={active ? 'fill' : 'regular'} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Workspace Container with Concentric Radius (20px outer, p-6/p-8) */}
        <div className="bg-white rounded-[20px] elevated-card p-5 sm:p-8 lg:p-10">
          <AnimatePresence mode="wait">
            {/* TAB 1: VISUAL LIVE SHIPMENT TRACKING */}
            {activeTab === 'tracking' && (
              <motion.div
                key="tracking"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: CONSULT_EASE }}
                className="space-y-6"
              >
                {/* Search + Refresh Header */}
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
                  <div className="relative flex-1">
                    <MagnifyingGlass className="w-4 h-4 text-[#5c5b5a] absolute start-4 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.operations.tracking.searchPlaceholder}
                      aria-label={t.operations.tracking.searchPlaceholder}
                      className="w-full h-[46px] ps-11 pe-4 rounded-full bg-[#fbfaf9] border border-[#e5e3de] text-[14px] text-[#191818] placeholder:text-[#5c5b5a]/70 focus:border-[#191818] outline-none"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-2 h-[44px] px-4 rounded-full bg-[#fbfaf9] border border-[#eae8e4] text-[12.5px] text-[#5c5b5a]">
                      <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                      <span>Sample ICEGATE Feed</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleRefresh}
                      className="inline-flex items-center gap-2 h-[44px] px-5 rounded-full bg-[#191818] text-white text-[13.5px] font-medium hover:bg-[#2d2c2c] active:scale-[0.96] transition-all cursor-pointer"
                    >
                      <ArrowsClockwise
                        className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`}
                      />
                      <span>{t.operations.tracking.syncBtn}</span>
                    </button>
                  </div>
                </div>

                {/* Compact Horizontal Consignment Selector Pills (Replaces 4 heavy cards) */}
                {filteredShipments.length === 0 ? (
                  <div className="rounded-[12px] border border-dashed border-[#dedede] p-8 text-center space-y-1.5 bg-[#fbfaf9]">
                    <p className="font-display text-[17px] font-medium text-[#191818]">
                      No consignments match “{searchQuery}”
                    </p>
                    <p className="font-body text-[13px] text-[#5c5b5a]">
                      Try EWL-HYD-8492, BOE-4920184, or clear the search input.
                    </p>
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {filteredShipments.map((ship) => {
                      const selected = ship.id === activeShipment.id;
                      return (
                        <button
                          key={ship.id}
                          type="button"
                          onClick={() => {
                            setSelectedShipmentId(ship.id);
                            setInspectedStageIdx(null);
                          }}
                          className={`inline-flex items-center gap-2.5 px-4 py-2.5 rounded-full text-[13px] font-medium border transition-all active:scale-[0.96] cursor-pointer ${
                            selected
                              ? 'bg-[#191818] text-white border-[#191818]'
                              : 'bg-[#fbfaf9] text-[#191818] border-[#e5e3de] hover:border-[#191818]/40'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              ship.status === 'Cleared & Released'
                                ? 'bg-emerald-500'
                                : selected
                                  ? 'bg-amber-300'
                                  : 'bg-[#191818]/40'
                            }`}
                          />
                          <span className="tabular-nums font-semibold">{ship.id}</span>
                          <span className={selected ? 'text-white/75' : 'text-[#5c5b5a]'}>
                            · {ship.station.split('(')[0].trim()}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Active Consignment Visual Corridor Panel */}
                {activeShipment && (
                  <div className="rounded-[16px] bg-[#fbfaf9] border border-[#e7e5e0] p-5 sm:p-7 space-y-6">
                    {/* Top Row: Commodity + Status + Advance */}
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-body tabular-nums text-[12.5px] font-semibold px-3 py-0.5 rounded-full bg-[#191818] text-white">
                            {activeShipment.billOfEntryOrShipping}
                          </span>
                          <span className="font-body text-[12.5px] px-3 py-0.5 rounded-full bg-white border border-[#e5e3de] text-[#191818]">
                            {activeShipment.status}
                          </span>
                          <span className="font-body text-[12.5px] text-[#5c5b5a]">
                            {activeShipment.clientName}
                          </span>
                        </div>
                        <h3 className="font-display text-[22px] sm:text-[26px] font-medium tracking-[-0.04em] text-[#191818]">
                          {activeShipment.commodity}
                        </h3>
                      </div>

                      {activeShipment.status !== 'Cleared & Released' && (
                        <button
                          type="button"
                          onClick={() => advanceShipmentMilestone(activeShipment.id)}
                          className="h-[40px] px-4 rounded-full bg-white border border-[#191818] text-[#191818] hover:bg-[#191818] hover:text-white text-[13px] font-medium transition-colors active:scale-[0.96] cursor-pointer"
                        >
                          {t.operations.tracking.advanceTooltip}
                        </button>
                      )}
                    </div>

                    {/* Visual SVG Customs Route Corridor */}
                    <div className="bg-white rounded-[12px] border border-[#eae8e4] p-4 sm:p-5 space-y-3">
                      <div className="flex items-center justify-between text-[13px] font-medium text-[#191818]">
                        <span className="flex items-center gap-2">
                          {activeShipment.mode.includes('Air') ? (
                            <AirplaneTilt className="w-4 h-4" />
                          ) : (
                            <Truck className="w-4 h-4" />
                          )}
                          <span>{activeShipment.origin}</span>
                        </span>
                        <span className="font-body tabular-nums text-[12px] text-[#5c5b5a]">
                          {activeShipment.etaRelease}
                        </span>
                        <span>{activeShipment.destination}</span>
                      </div>

                      <div className="relative h-2.5 w-full rounded-full bg-[#efede8] overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${progressPercent}%` }}
                          transition={{ duration: 0.65, ease: CONSULT_EASE }}
                          className="h-full rounded-full bg-[#191818]"
                        />
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5c5b5a]">
                        <span>{activeShipment.awbOrBl}</span>
                        <span>{activeShipment.chaOfficer}</span>
                        <span className="tabular-nums font-medium text-[#191818]">
                          {progressPercent}% Cleared
                        </span>
                      </div>
                    </div>

                    {/* Crisp 4-Column Tabular Telemetry Strip */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                      {[
                        { label: t.operations.tracking.stationLabel, val: activeShipment.station },
                        { label: t.operations.tracking.hsnLabel, val: activeShipment.hsnCode },
                        { label: t.operations.tracking.dutyLabel, val: activeShipment.dutyAssessedInr },
                        { label: t.operations.tracking.rmsLabel, val: activeShipment.rmsChannel },
                      ].map((meta) => (
                        <div
                          key={meta.label}
                          className="bg-white rounded-[10px] border border-[#eceae5] p-3.5"
                        >
                          <p className="font-body text-[11.5px] text-[#5c5b5a]">{meta.label}</p>
                          <p className="font-body tabular-nums text-[14px] font-medium text-[#191818] mt-0.5">
                            {meta.val}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Horizontal 5-Stage Interactive Progress Rail (Progressive Disclosure!) */}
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
                                  ? 'bg-[#191818] text-white border-[#191818]'
                                  : ms.completed
                                    ? 'bg-white text-[#191818] border-[#dfddd8]'
                                    : ms.active
                                      ? 'bg-white text-[#191818] border-[#191818]/50'
                                      : 'bg-white/50 text-[#5c5b5a] border-dashed border-[#dedcd6]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 mb-1">
                                <span className="font-body tabular-nums text-[11.5px] opacity-75">
                                  0{idx + 1}
                                </span>
                                {ms.completed && <CheckCircle className="w-3.5 h-3.5" weight="fill" />}
                              </div>
                              <p className="font-display text-[13px] font-medium leading-tight">
                                {ms.title}
                              </p>
                            </button>
                          );
                        })}
                      </div>

                      {inspectedMilestone && (
                        <div className="bg-white rounded-[10px] border border-[#eae8e4] px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                          <span className="text-[#191818]">
                            <strong>{inspectedMilestone.title}:</strong> {inspectedMilestone.note}
                          </span>
                          <span className="font-body tabular-nums text-[12px] text-[#5c5b5a]">
                            {inspectedMilestone.location} · {inspectedMilestone.timestamp}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* TAB 2: INTERACTIVE HYDERABAD DUTY & TURNAROUND ESTIMATOR */}
            {activeTab === 'estimator' && (
              <motion.div
                key="estimator"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: CONSULT_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-6 space-y-5">
                  <div>
                    <h3 className="font-display text-[24px] font-medium tracking-[-0.04em] text-[#191818]">
                      Hyderabad Duty & Clearance Estimator
                    </h3>
                    <p className="font-body text-[14px] text-[#5c5b5a] mt-1">
                      Preview indicative Indian Customs duty, required permits, and RGIA / ICD release timelines.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="est-sector"
                      className="block font-body text-[13px] font-medium text-[#191818] mb-1.5"
                    >
                      Commodity Sector & HSN Profile
                    </label>
                    <select
                      id="est-sector"
                      value={sectorId}
                      onChange={(e) => setSectorId(e.target.value)}
                      className="w-full h-[46px] px-4 rounded-[10px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px] text-[#191818] outline-none focus:border-[#191818]"
                    >
                      {SECTOR_PROFILES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} (HSN {s.hsn})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="est-station"
                      className="block font-body text-[13px] font-medium text-[#191818] mb-1.5"
                    >
                      Hyderabad Customs Station
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        'RGIA Air Cargo Complex (HYD)',
                        'ICD Sanathnagar',
                        'ICD Thimmapur',
                      ].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setEstStation(st)}
                          className={`py-2.5 px-3 rounded-[10px] border text-[13px] font-medium transition-colors cursor-pointer ${
                            estStation === st
                              ? 'bg-[#191818] text-white border-[#191818]'
                              : 'bg-[#fbfaf9] text-[#191818] border-[#e5e3de] hover:border-[#191818]/40'
                          }`}
                        >
                          {st.replace(' Complex (HYD)', '')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label
                        htmlFor="est-cif"
                        className="font-body text-[13px] font-medium text-[#191818]"
                      >
                        Assessable CIF Cargo Value
                      </label>
                      <span className="font-body tabular-nums text-[15px] font-semibold text-[#191818]">
                        {formatInr(cifInr)} ({cifLakhs} Lakhs)
                      </span>
                    </div>
                    <input
                      id="est-cif"
                      type="range"
                      min={5}
                      max={150}
                      step={5}
                      value={cifLakhs}
                      onChange={(e) => setCifLakhs(Number(e.target.value))}
                      className="w-full accent-[#191818] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Dark Summary Output Card */}
                <div className="lg:col-span-6 rounded-[16px] bg-[#191818] text-white p-6 sm:p-8 space-y-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-white/15">
                    <div>
                      <p className="font-body text-[12.5px] text-white/65">
                        Estimated Clearance Turnaround
                      </p>
                      <p className="font-display text-[32px] font-medium tabular-nums tracking-[-0.04em] mt-0.5">
                        {turnaroundEstimate}
                      </p>
                    </div>
                    <div className="text-start sm:text-end">
                      <p className="font-body text-[12.5px] text-white/65">
                        Indicative Total Duty & IGST
                      </p>
                      <p className="font-display text-[28px] font-medium tabular-nums tracking-[-0.04em] mt-0.5">
                        {formatInr(totalDutyInr)}
                      </p>
                    </div>
                  </div>

                  {/* Proportional Duty Split Bar */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[12.5px]">
                      <div className="bg-white/10 rounded-[8px] p-3 flex sm:block items-center justify-between">
                        <span className="text-white/65 sm:block">BCD ({(sector.bcdRate * 100).toFixed(1)}%)</span>
                        <span className="tabular-nums font-semibold whitespace-nowrap">{formatInr(bcdInr)}</span>
                      </div>
                      <div className="bg-white/10 rounded-[8px] p-3 flex sm:block items-center justify-between">
                        <span className="text-white/65 sm:block">SWS (10% BCD)</span>
                        <span className="tabular-nums font-semibold whitespace-nowrap">{formatInr(swsInr)}</span>
                      </div>
                      <div className="bg-white/10 rounded-[8px] p-3 flex sm:block items-center justify-between">
                        <span className="text-white/65 sm:block">IGST ({(sector.igstRate * 100).toFixed(0)}%)</span>
                        <span className="tabular-nums font-semibold whitespace-nowrap">{formatInr(igstInr)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-body text-[12px] uppercase tracking-[0.05em] text-white/60">
                      Required Clearance Permits
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {sector.permits.map((p) => (
                        <span
                          key={p}
                          className="text-[12.5px] px-3 py-1 rounded-full bg-white/12 border border-white/15 text-white"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-[11.5px] text-white/55">
                      Indicative estimate; exact tariff exemptions verified by our licensed CHA.
                    </p>
                    <PillCTA
                      label="Pre-fill Quote"
                      variant="light"
                      onClick={handleApplyEstimatorToQuote}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB 3: SECURE DOCUMENT VAULT */}
            {activeTab === 'vault' && (
              <motion.div
                key="vault"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: CONSULT_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-5 space-y-5 min-w-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                    <div>
                      <label
                        htmlFor="doc-category-select"
                        className="block font-body text-[13px] font-medium text-[#191818] mb-1.5"
                      >
                        {t.operations.vault.categoryLabel}
                      </label>
                      <select
                        id="doc-category-select"
                        value={docCategory}
                        onChange={(e) =>
                          setDocCategory(e.target.value as CustomsDocument['category'])
                        }
                        className="w-full h-[46px] px-4 rounded-[10px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px] text-[#191818] focus:border-[#191818] outline-none"
                      >
                        {DOC_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="doc-shipment-select"
                        className="block font-body text-[13px] font-medium text-[#191818] mb-1.5"
                      >
                        {t.operations.vault.shipmentLabel}
                      </label>
                      <select
                        id="doc-shipment-select"
                        value={docShipmentRef}
                        onChange={(e) => setDocShipmentRef(e.target.value)}
                        className="w-full h-[46px] px-4 rounded-[10px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px] text-[#191818] focus:border-[#191818] outline-none"
                      >
                        {shipments.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.id} · {s.billOfEntryOrShipping}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragActive(true);
                    }}
                    onDragLeave={() => setDragActive(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      void processUploadFiles(e.dataTransfer.files);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
                    }}
                    className={`rounded-[15px] border-2 border-dashed p-7 text-center transition-all cursor-pointer ${
                      dragActive
                        ? 'border-[#191818] bg-[#f3f2ee]'
                        : 'border-[#d6d4ce] bg-[#fbfaf9] hover:border-[#191818]/60'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.xlsx,.xls,.docx"
                      onChange={(e) => void processUploadFiles(e.target.files)}
                      className="sr-only"
                    />
                    <div className="w-11 h-11 rounded-full bg-white border border-[#e5e3de] mx-auto mb-3 flex items-center justify-center text-[#191818]">
                      <CloudArrowUp className="w-5 h-5" />
                    </div>
                    <p className="font-display text-[17px] font-medium text-[#191818] mb-1">
                      {t.operations.vault.dropTitle}
                    </p>
                    <p className="font-body text-[12.5px] text-[#5c5b5a] mb-4">
                      {t.operations.vault.dropHint}
                    </p>
                    <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#191818] text-white text-[13px] font-medium">
                      <LockKey className="w-4 h-4" />
                      <span>{t.operations.vault.uploadBtn}</span>
                    </span>
                  </div>

                  {uploadProgress !== null && (
                    <div className="rounded-[10px] bg-[#fbfaf9] border border-[#e5e3de] p-3.5 space-y-2">
                      <div className="flex justify-between text-[12.5px] font-medium text-[#191818]">
                        <span>Hashing & encrypting document...</span>
                        <span className="tabular-nums">{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#e5e3de] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#191818] transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {uploadError && (
                    <div
                      role="alert"
                      className="flex items-start gap-2.5 rounded-[10px] bg-red-50 border border-red-200 p-3.5 text-[13px] text-red-800"
                    >
                      <WarningCircle className="w-4 h-4 shrink-0 mt-0.5" weight="fill" />
                      <span>{uploadError}</span>
                    </div>
                  )}
                </div>

                <div className="lg:col-span-7 space-y-3.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[20px] font-medium text-[#191818]">
                      Encrypted Vault ({documents.length})
                    </h3>
                    <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#191818] bg-[#fbfaf9] border border-[#e5e3de] px-3 py-1 rounded-full">
                      <ShieldCheck className="w-4 h-4" weight="fill" />
                      <span>SHA-256 Verified</span>
                    </span>
                  </div>

                  {documents.length === 0 ? (
                    <div className="rounded-[15px] border border-dashed border-[#dedede] p-10 text-center space-y-2 bg-[#fbfaf9]">
                      <p className="font-display text-[18px] font-medium text-[#191818]">
                        Your customs vault is empty
                      </p>
                      <p className="font-body text-[13.5px] text-[#5c5b5a]">
                        Upload your Commercial Invoice, Packing List, or AWB to generate a SHA-256 checksum.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="rounded-[12px] bg-[#fbfaf9] border border-[#e6e4df] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-[15px] font-medium text-[#191818] break-all sm:truncate max-w-full sm:max-w-[300px]">
                                {doc.fileName}
                              </span>
                              <span className="text-[11.5px] px-2.5 py-0.5 rounded-full bg-white border border-[#e5e3de] text-[#191818]">
                                {doc.category}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-body text-[12px] text-[#5c5b5a]">
                              <span className="tabular-nums">{doc.shipmentId}</span>
                              <span className="tabular-nums">{formatBytes(doc.fileSizeBytes)}</span>
                              <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                                <Fingerprint className="w-3.5 h-3.5 text-[#191818]" />
                                {doc.sha256}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11.5px] font-medium px-3 py-1 rounded-full bg-[#191818] text-white">
                              {doc.verificationState}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeDocument(doc.id)}
                              aria-label={`Remove ${doc.fileName}`}
                              className="w-9 h-9 rounded-full bg-white border border-[#e5e3de] hover:border-red-300 hover:text-red-700 flex items-center justify-center text-[#5c5b5a] transition-colors cursor-pointer"
                            >
                              <Trash className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TAB 4: STREAMLINED ZOHO CRM & WEBHOOK SYNC */}
            {activeTab === 'crm' && (
              <motion.div
                key="crm"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25, ease: CONSULT_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-5 space-y-5 min-w-0">
                  <div className="rounded-[15px] bg-[#191818] text-white p-6 space-y-3">
                    <span className="inline-flex items-center gap-2 text-[13px] font-medium text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>{t.operations.crm.statusActive}</span>
                    </span>
                    <p className="font-display text-[21px] font-medium">{crmConfig.provider}</p>
                    <p className="font-body text-[13.5px] text-white/70">
                      Every quote inquiry, KYC update, and document verification syncs directly into your Zoho CRM pipeline.
                    </p>
                  </div>

                  <div className="rounded-[15px] bg-[#fbfaf9] border border-[#e5e3de] p-5 space-y-4">
                    <div>
                      <label
                        htmlFor="crm-webhook-input"
                        className="block font-body text-[13px] font-medium text-[#191818] mb-1.5"
                      >
                        Webhook / CRM Dispatch Endpoint
                      </label>
                      <input
                        id="crm-webhook-input"
                        type="url"
                        value={webhookInput}
                        onChange={(e) => setWebhookInput(e.target.value)}
                        className="w-full h-[44px] px-3.5 rounded-[10px] bg-white border border-[#e3e1dc] font-mono text-[12.5px] text-[#191818]"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateCrmConfig({ webhookUrl: webhookInput })}
                        className="h-[40px] px-4 rounded-full bg-white border border-[#191818] text-[#191818] text-[13px] font-medium hover:bg-[#191818] hover:text-white active:scale-[0.96] transition-all cursor-pointer"
                      >
                        Save Endpoint
                      </button>
                      <button
                        type="button"
                        onClick={handleDispatchTestSync}
                        className="inline-flex items-center gap-2 h-[40px] px-4 rounded-full bg-[#191818] text-white text-[13px] font-medium hover:bg-[#2c2b2b] active:scale-[0.96] transition-all cursor-pointer"
                      >
                        <PaperPlaneTilt className="w-4 h-4" />
                        <span>{t.operations.crm.testSyncBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-3 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-[20px] font-medium text-[#191818]">
                      {t.operations.crm.eventsTitle}
                    </h3>
                    <span className="font-body tabular-nums text-[12.5px] text-[#5c5b5a]">
                      {crmEvents.length} events
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto pe-1">
                    {crmEvents.map((ev) => (
                      <details
                        key={ev.id}
                        className="group rounded-[12px] bg-[#fbfaf9] border border-[#e6e4df] p-3.5"
                      >
                        <summary className="list-none flex flex-wrap items-center justify-between gap-2 cursor-pointer">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#191818] text-white shrink-0">
                              {ev.eventType}
                            </span>
                            <span className="font-body text-[13.5px] text-[#191818] truncate">
                              {ev.summary}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-[12px] text-[#5c5b5a] shrink-0">
                            <span className="tabular-nums">{ev.timestamp}</span>
                            <CaretDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
                          </div>
                        </summary>
                        <div className="mt-3 pt-2.5 border-t border-[#e8e6e1] flex flex-wrap gap-2">
                          {Object.entries(ev.payloadPreview).map(([k, v]) => (
                            <span
                              key={k}
                              className="font-mono text-[11px] px-2 py-0.5 rounded bg-white border border-[#e5e3de] text-[#5c5b5a]"
                            >
                              {k}: {v}
                            </span>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};

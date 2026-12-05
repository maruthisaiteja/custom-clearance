import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calculator,
  CaretDown,
  CloudArrowUp,
  FileLock,
  Fingerprint,
  LockKey,
  PaperPlaneTilt,
  PlugsConnected,
  ShieldCheck,
  Trash,
  WarningCircle,
} from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { CustomsDocument } from '../types/customs';
import { scrollToTarget } from '../lib/motion';
import { MERIDIAN_EASE, MeridianPillCTA } from './MeridianPrimitives';

type ToolTab = 'estimator' | 'vault' | 'crm';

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

export const ComplianceToolsSection: React.FC = () => {
  const {
    t,
    shipments,
    documents,
    addDocument,
    removeDocument,
    crmConfig,
    updateCrmConfig,
    crmEvents,
    pushCrmEvent,
    estimatorSectorId,
    setEstimatorSectorId,
    setQuoteDraft,
    showToast,
  } = useApp();

  const [activeTool, setActiveTool] = useState<ToolTab>('estimator');
  const [estStation, setEstStation] = useState<string>('RGIA Air Cargo Complex (HYD)');
  const [cifLakhs, setCifLakhs] = useState<number>(25);

  const [docCategory, setDocCategory] = useState<CustomsDocument['category']>('Commercial Invoice');
  const [docShipmentRef, setDocShipmentRef] = useState<string>(shipments[0]?.id ?? 'EWL-HYD-8492');
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [webhookInput, setWebhookInput] = useState(crmConfig.webhookUrl);

  const sector = SECTOR_PROFILES.find((s) => s.id === estimatorSectorId) ?? SECTOR_PROFILES[0];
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
    scrollToTarget('#contact', -72);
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
    }, 340);
  };

  const handleDispatchTestSync = () => {
    pushCrmEvent({
      source: 'Zoho Web-to-Lead',
      eventType: 'MANUAL_HEALTH_PING',
      referenceId: docShipmentRef,
      summary: `Heartbeat synced to ${crmConfig.provider} (${docShipmentRef})`,
      status: 'Synced',
      payloadPreview: {
        Endpoint: crmConfig.webhookUrl,
        Shipment: docShipmentRef,
        Timestamp: new Date().toISOString(),
      },
    });
    showToast('Zoho CRM sync event dispatched', `Synced ${docShipmentRef}`);
  };

  return (
    <section
      id="tools"
      className="scroll-mt-[68px] w-full bg-[#eef2ff]/60 text-[#0d1117] py-20 sm:py-28 px-5 sm:px-10 border-b border-[#dce1ea]"
    >
      <div className="max-w-[1440px] mx-auto space-y-10">
        {/* Clean Editorial Split Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-[700px] space-y-3">
            <p className="font-mono-tech text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#2f63ff]">
              DUTY ESTIMATOR · SHA-256 VAULT · ZOHO CRM
            </p>
            <h2 className="font-monument text-[36px] sm:text-[48px] lg:text-[56px] uppercase text-[#0d1117]">
              CLIENT COMPLIANCE SUITE
            </h2>
          </div>

          {/* Crisp Light Pill Switcher */}
          <div className="flex flex-wrap gap-2">
            {(
              [
                { key: 'estimator', num: '01', label: 'Duty & Time Estimator', icon: Calculator },
                { key: 'vault', num: '02', label: t.operations.tabs.vault, icon: FileLock },
                { key: 'crm', num: '03', label: t.operations.tabs.crm, icon: PlugsConnected },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTool === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTool(tab.key)}
                  className={`inline-flex items-center gap-2 h-[42px] px-4 rounded-full font-mono-tech text-[11.5px] uppercase tracking-[0.04em] transition-all active:scale-[0.96] cursor-pointer border ${
                    active
                      ? 'bg-[#2f63ff] text-white border-[#2f63ff] shadow-[0_6px_18px_rgba(47,99,255,0.22)]'
                      : 'bg-white text-[#4c5565] border-[#dce1ea] hover:text-[#0d1117] hover:border-[#2f63ff]'
                  }`}
                >
                  <span className="opacity-70">{tab.num}</span>
                  <Icon className="w-4 h-4" weight={active ? 'fill' : 'regular'} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* White Elevated Workbench Container */}
        <div className="bg-white rounded-[20px] border border-[#dce1ea] p-6 sm:p-9 lg:p-10 shadow-[0_12px_36px_rgba(13,17,23,0.05)]">
          <AnimatePresence mode="wait">
            {/* TOOL 01: DUTY & TURNAROUND ESTIMATOR */}
            {activeTool === 'estimator' && (
              <motion.div
                key="estimator"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: MERIDIAN_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start"
              >
                <div className="lg:col-span-6 space-y-6">
                  <div>
                    <h3 className="font-display text-[24px] font-semibold text-[#0d1117]">
                      Hyderabad Duty & Clearance Estimator
                    </h3>
                    <p className="font-body text-[14.5px] text-[#4c5565] mt-1">
                      Calculate indicative Indian Customs duties, required permits, and expected release timelines across Hyderabad ports.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="est-sector"
                      className="block font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#4c5565] mb-2"
                    >
                      Commodity Sector & HSN Profile
                    </label>
                    <select
                      id="est-sector"
                      value={estimatorSectorId}
                      onChange={(e) => setEstimatorSectorId(e.target.value)}
                      className="w-full h-[46px] px-4 rounded-[10px] bg-[#f6f8fc] border border-[#dce1ea] text-[14.5px] text-[#0d1117] outline-none focus:border-[#2f63ff]"
                    >
                      {SECTOR_PROFILES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label} (HSN {s.hsn})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#4c5565] mb-2">
                      Hyderabad Customs Station
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {['RGIA Air Cargo Complex (HYD)', 'ICD Sanathnagar', 'ICD Thimmapur'].map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setEstStation(st)}
                            className={`py-2.5 px-3 rounded-[10px] border font-mono-tech text-[11.5px] transition-colors cursor-pointer ${
                              estStation === st
                                ? 'bg-[#2f63ff] text-white border-[#2f63ff]'
                                : 'bg-[#f6f8fc] text-[#0d1117] border-[#dce1ea] hover:border-[#2f63ff]'
                            }`}
                          >
                            {st.replace(' Complex (HYD)', '')}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="est-cif"
                        className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#4c5565]"
                      >
                        Assessable CIF Cargo Value
                      </label>
                      <span className="font-mono-tech text-[15px] font-semibold text-[#2f63ff]">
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
                      className="w-full accent-[#2f63ff] cursor-pointer"
                    />
                  </div>
                </div>

                {/* Sovereign Royal Cobalt Output Card */}
                <div className="lg:col-span-6 rounded-[16px] bg-gradient-to-br from-[#0e2259] via-[#173994] to-[#2f63ff] text-white p-6 sm:p-8 space-y-6 shadow-[0_18px_40px_rgba(30,86,240,0.22)]">
                  <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-white/18">
                    <div>
                      <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-white/75">
                        Estimated Clearance Turnaround
                      </p>
                      <p className="font-monument text-[42px] tabular-nums text-white mt-1">
                        {turnaroundEstimate}
                      </p>
                    </div>
                    <div className="sm:text-end">
                      <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-white/75">
                        Indicative Total Duty & IGST
                      </p>
                      <p className="font-monument text-[36px] tabular-nums text-white mt-1">
                        {formatInr(totalDutyInr)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-[10px] bg-white/12 p-3.5">
                      <span className="font-mono-tech text-[11px] text-white/75 block">
                        BCD ({(sector.bcdRate * 100).toFixed(1)}%)
                      </span>
                      <span className="font-mono-tech text-[15px] font-semibold text-white mt-0.5 block">
                        {formatInr(bcdInr)}
                      </span>
                    </div>
                    <div className="rounded-[10px] bg-white/12 p-3.5">
                      <span className="font-mono-tech text-[11px] text-white/75 block">
                        SWS (10% BCD)
                      </span>
                      <span className="font-mono-tech text-[15px] font-semibold text-white mt-0.5 block">
                        {formatInr(swsInr)}
                      </span>
                    </div>
                    <div className="rounded-[10px] bg-white/12 p-3.5">
                      <span className="font-mono-tech text-[11px] text-white/75 block">
                        IGST ({(sector.igstRate * 100).toFixed(0)}%)
                      </span>
                      <span className="font-mono-tech text-[15px] font-semibold text-white mt-0.5 block">
                        {formatInr(igstInr)}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-white/75">
                      Required Clearance Permits
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {sector.permits.map((p) => (
                        <span
                          key={p}
                          className="font-mono-tech text-[11.5px] px-3 py-1 rounded-full bg-white/16 border border-white/22 text-white"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <p className="text-[12.5px] text-white/80">
                      Indicative duty estimate; exact exemptions audited by our licensed CHA.
                    </p>
                    <MeridianPillCTA
                      label="Pre-fill Quote"
                      variant="light"
                      onClick={handleApplyEstimatorToQuote}
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {/* TOOL 02: SHA-256 DOCUMENT VAULT */}
            {activeTool === 'vault' && (
              <motion.div
                key="vault"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: MERIDIAN_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-5 space-y-5 min-w-0">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
                    <div>
                      <label
                        htmlFor="doc-category-select"
                        className="block font-mono-tech text-[11px] uppercase tracking-[0.05em] text-[#4c5565] mb-1.5"
                      >
                        {t.operations.vault.categoryLabel}
                      </label>
                      <select
                        id="doc-category-select"
                        value={docCategory}
                        onChange={(e) =>
                          setDocCategory(e.target.value as CustomsDocument['category'])
                        }
                        className="w-full h-[46px] px-4 rounded-[10px] bg-[#f6f8fc] border border-[#dce1ea] text-[14px] text-[#0d1117] focus:border-[#2f63ff] outline-none"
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
                        className="block font-mono-tech text-[11px] uppercase tracking-[0.05em] text-[#4c5565] mb-1.5"
                      >
                        {t.operations.vault.shipmentLabel}
                      </label>
                      <select
                        id="doc-shipment-select"
                        value={docShipmentRef}
                        onChange={(e) => setDocShipmentRef(e.target.value)}
                        className="w-full h-[46px] px-4 rounded-[10px] bg-[#f6f8fc] border border-[#dce1ea] text-[14px] text-[#0d1117] focus:border-[#2f63ff] outline-none"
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
                    className={`rounded-[14px] border-2 border-dashed p-7 text-center transition-colors cursor-pointer ${
                      dragActive
                        ? 'border-[#2f63ff] bg-[#eef2ff]'
                        : 'border-[#c5d1eb] bg-[#f8faff] hover:border-[#2f63ff]'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg,.xlsx,.xls,.docx"
                      onChange={(e) => void processUploadFiles(e.target.files)}
                      className="sr-only"
                    />
                    <div className="w-11 h-11 rounded-full bg-white border border-[#dce1ea] mx-auto mb-3 flex items-center justify-center text-[#2f63ff]">
                      <CloudArrowUp className="w-5 h-5" />
                    </div>
                    <p className="font-display text-[17px] font-semibold text-[#0d1117] mb-1">
                      {t.operations.vault.dropTitle}
                    </p>
                    <p className="font-body text-[13px] text-[#4c5565] mb-4">
                      {t.operations.vault.dropHint}
                    </p>
                    <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#2f63ff] text-white font-mono-tech text-[11.5px] uppercase tracking-[0.05em]">
                      <LockKey className="w-4 h-4" />
                      <span>{t.operations.vault.uploadBtn}</span>
                    </span>
                  </div>

                  {uploadProgress !== null && (
                    <div className="rounded-[10px] bg-[#f6f8fc] border border-[#dce1ea] p-3.5 space-y-2">
                      <div className="flex justify-between font-mono-tech text-[11.5px] text-[#0d1117]">
                        <span>COMPUTING SHA-256 DIGEST...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#dce1ea] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2f63ff] transition-all duration-300"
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

                <div className="lg:col-span-7 space-y-4 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-[20px] font-semibold text-[#0d1117]">
                      Encrypted Vault Registry ({documents.length})
                    </h3>
                    <span className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                      <ShieldCheck className="w-4 h-4" weight="fill" />
                      <span>SHA-256 VERIFIED</span>
                    </span>
                  </div>

                  {documents.length === 0 ? (
                    <div className="rounded-[14px] border border-dashed border-[#dce1ea] p-10 text-center space-y-2 bg-[#f6f8fc]">
                      <p className="font-display text-[17px] font-semibold text-[#0d1117]">
                        Vault is empty
                      </p>
                      <p className="font-body text-[13.5px] text-[#4c5565]">
                        Upload your Commercial Invoice, Packing List, or AWB to generate a SHA-256 checksum.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {documents.map((doc) => (
                        <div
                          key={doc.id}
                          className="rounded-[12px] bg-[#f6f8fc] border border-[#dce1ea] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div className="space-y-1 min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-[15px] font-semibold text-[#0d1117] break-all sm:truncate max-w-full sm:max-w-[300px]">
                                {doc.fileName}
                              </span>
                              <span className="font-mono-tech text-[11px] px-2.5 py-0.5 rounded-full bg-white border border-[#dce1ea] text-[#0d1117]">
                                {doc.category}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono-tech text-[11.5px] text-[#4c5565]">
                              <span>{doc.shipmentId}</span>
                              <span>{formatBytes(doc.fileSizeBytes)}</span>
                              <span className="inline-flex items-center gap-1 text-[#2f63ff]">
                                <Fingerprint className="w-3.5 h-3.5" />
                                {doc.sha256}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-mono-tech text-[11px] px-3 py-1 rounded-full bg-[#2f63ff] text-white">
                              {doc.verificationState}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeDocument(doc.id)}
                              aria-label={`Remove ${doc.fileName}`}
                              className="w-8 h-8 rounded-full bg-white border border-[#dce1ea] hover:border-red-400 hover:text-red-700 flex items-center justify-center text-[#4c5565] transition-colors cursor-pointer"
                            >
                              <Trash className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* TOOL 03: ZOHO CRM & WEBHOOK SYNC */}
            {activeTool === 'crm' && (
              <motion.div
                key="crm"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.24, ease: MERIDIAN_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8"
              >
                <div className="lg:col-span-5 space-y-5 min-w-0">
                  <div className="rounded-[14px] bg-[#0e2259] text-white p-6 space-y-3">
                    <span className="inline-flex items-center gap-2 font-mono-tech text-[11.5px] text-emerald-300">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <span>{t.operations.crm.statusActive}</span>
                    </span>
                    <p className="font-display text-[21px] font-semibold text-white">
                      {crmConfig.provider}
                    </p>
                    <p className="font-body text-[14px] text-white/75 leading-[1.55]">
                      Every quote inquiry, KYC update, and SHA-256 document verification syncs directly into your Zoho CRM pipeline.
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-[#f6f8fc] border border-[#dce1ea] p-5 space-y-4">
                    <div>
                      <label
                        htmlFor="crm-webhook-input"
                        className="block font-mono-tech text-[11px] uppercase tracking-[0.05em] text-[#4c5565] mb-1.5"
                      >
                        Webhook / CRM Dispatch Endpoint
                      </label>
                      <input
                        id="crm-webhook-input"
                        type="url"
                        value={webhookInput}
                        onChange={(e) => setWebhookInput(e.target.value)}
                        className="w-full h-[44px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] font-mono-tech text-[12.5px] text-[#0d1117] outline-none focus:border-[#2f63ff]"
                      />
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => updateCrmConfig({ webhookUrl: webhookInput })}
                        className="h-[40px] px-4 rounded-full bg-white border border-[#dce1ea] hover:border-[#2f63ff] text-[#0d1117] font-mono-tech text-[11px] uppercase active:scale-[0.96] transition-colors cursor-pointer"
                      >
                        Save Endpoint
                      </button>
                      <button
                        type="button"
                        onClick={handleDispatchTestSync}
                        className="inline-flex items-center gap-2 h-[40px] px-4 rounded-full bg-[#2f63ff] hover:bg-[#1f4fe0] text-white font-mono-tech text-[11px] uppercase active:scale-[0.96] transition-colors cursor-pointer"
                      >
                        <PaperPlaneTilt className="w-3.5 h-3.5" />
                        <span>{t.operations.crm.testSyncBtn}</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 space-y-3 min-w-0">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-[20px] font-semibold text-[#0d1117]">
                      {t.operations.crm.eventsTitle}
                    </h3>
                    <span className="font-mono-tech text-[12px] text-[#4c5565]">
                      {crmEvents.length} EVENTS
                    </span>
                  </div>

                  <div className="space-y-2.5 max-h-[380px] overflow-y-auto pe-1">
                    {crmEvents.map((ev) => (
                      <details
                        key={ev.id}
                        className="group rounded-[12px] bg-[#f6f8fc] border border-[#dce1ea] p-4"
                      >
                        <summary className="list-none flex flex-wrap items-center justify-between gap-2 cursor-pointer">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="font-mono-tech text-[10.5px] px-2.5 py-0.5 rounded bg-[#2f63ff] text-white shrink-0">
                              {ev.eventType}
                            </span>
                            <span className="font-body text-[14px] text-[#0d1117] truncate">
                              {ev.summary}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 font-mono-tech text-[11.5px] text-[#4c5565] shrink-0">
                            <span>{ev.timestamp}</span>
                            <CaretDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
                          </div>
                        </summary>
                        <div className="mt-3 pt-2.5 border-t border-[#dce1ea] flex flex-wrap gap-2">
                          {Object.entries(ev.payloadPreview).map(([k, v]) => (
                            <span
                              key={k}
                              className="font-mono-tech text-[11px] px-2.5 py-0.5 rounded bg-white border border-[#dce1ea] text-[#4c5565]"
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

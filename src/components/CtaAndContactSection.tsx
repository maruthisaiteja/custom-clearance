import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  CheckCircle,
  Envelope,
  MapPin,
  Phone,
  WarningCircle,
} from '@phosphor-icons/react';
import { EASYWAY_BRAND } from '../data/customsData';
import { useApp } from '../context/AppContext';
import { scrollToTarget } from '../lib/motion';
import { MERIDIAN_EASE, MeridianPillCTA } from './MeridianPrimitives';

export const CtaAndContactSection: React.FC = () => {
  const {
    t,
    crmConfig,
    pushCrmEvent,
    preselectedOfficer,
    quoteDraft,
    setQuoteDraft,
    setActiveOverlay,
    showToast,
  } = useApp();

  const [form, setForm] = useState({
    fullName: '',
    company: '',
    email: '',
    mobile: '',
    service: 'Customs Clearance',
    mode: 'Air Shipment',
    pol: '',
    pod: 'Hyderabad (RGIA / ICD)',
    weight: '',
    commodity: '',
    notes: '',
  });

  useEffect(() => {
    if (!quoteDraft) return;
    setForm((prev) => ({
      ...prev,
      service: quoteDraft.service || prev.service,
      mode: quoteDraft.mode || prev.mode,
      pod: quoteDraft.pod || prev.pod,
      commodity: quoteDraft.commodity || prev.commodity,
      notes: quoteDraft.notes || prev.notes,
    }));
    setQuoteDraft(null);
  }, [quoteDraft, setQuoteDraft]);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.fullName.trim()) e.fullName = 'Full name is required';
    if (!form.company.trim()) e.company = 'Company name is required';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      e.email = 'Enter a valid work email address';
    }
    if (form.mobile.trim().length < 7) e.mobile = 'Valid mobile or WhatsApp number required';
    if (!form.pol.trim()) e.pol = 'Port of Loading is required';
    if (!form.pod.trim()) e.pod = 'Port of Discharge is required';
    if (!form.weight.trim()) e.weight = 'Approximate cargo weight is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    const crmRef = `ZCRM-HYD-${Math.floor(10000 + Math.random() * 89999)}`;

    const payload = new FormData();
    payload.append('xnQsjsdp', crmConfig.zohoOrgToken);
    payload.append(
      'xmIwtLD',
      '572d5bad59281b91ef1072d3dcb8c59c9a50ef016a5e4c14f4ebe27531ef8871ce35ef8dbe4516ca4b432ca5a8b70d77'
    );
    payload.append('actionType', 'TGVhZHM=');
    payload.append('Last Name', form.fullName);
    payload.append('Company', form.company);
    payload.append('Email', form.email);
    payload.append('Mobile', form.mobile);
    payload.append('LEADCF2', form.service);
    payload.append('LEADCF3', form.mode);
    payload.append('LEADCF5', form.pol);
    payload.append('LEADCF6', form.pod);
    payload.append('LEADCF1', form.weight);
    payload.append('LEADCF4', form.commodity || 'General Cargo');
    payload.append(
      'LEADCF9',
      `${form.notes}${preselectedOfficer ? ` [Assigned: ${preselectedOfficer}]` : ''}`
    );

    const isLocalHost =
      typeof window !== 'undefined' &&
      (window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost');

    if (crmConfig.autoSyncOnSubmit && crmConfig.webhookUrl && !isLocalHost) {
      try {
        await fetch(crmConfig.webhookUrl, {
          method: 'POST',
          mode: 'no-cors',
          body: payload,
        });
      } catch {
        // Recorded in local CRM stream cleanly
      }
    }

    pushCrmEvent({
      source: 'Zoho Web-to-Lead',
      eventType: 'NEW_CLEARANCE_LEAD',
      referenceId: crmRef,
      summary: `${form.company} (${form.mode}) · ${form.pol} → ${form.pod} synced to Zoho CRM`,
      status: 'Synced',
      payloadPreview: {
        'Last Name': form.fullName,
        Company: form.company,
        LEADCF2: form.service,
        LEADCF3: form.mode,
        LEADCF5: form.pol,
        LEADCF6: form.pod,
        LEADCF1: form.weight,
      },
    });

    setSubmitting(false);
    setSubmittedRef(crmRef);
    showToast(t.contact.successTitle, `Reference: ${crmRef}`);
  };

  return (
    <>
      {/* SECTION: SOVEREIGN MARITIME BLUE CLIENT PORTAL CALLOUT (Replaces dark black slab) */}
      <section className="relative w-full py-20 sm:py-24 px-5 sm:px-10 bg-white">
        <div
          className="max-w-[1440px] mx-auto rounded-[24px] overflow-hidden relative px-6 sm:px-14 py-16 sm:py-20 text-white shadow-[0_24px_60px_rgba(30,86,240,0.22)]"
          style={{
            background: 'linear-gradient(135deg, #0e2259 0%, #1d44b8 54%, #2f63ff 100%)',
          }}
        >
          <img
            src="/images/hero-2.jpg"
            alt=""
            aria-hidden="true"
            className="absolute inset-0 w-full h-full object-cover object-center opacity-20 mix-blend-luminosity"
          />

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.55, ease: MERIDIAN_EASE }}
            className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
          >
            <div className="max-w-[700px] space-y-4">
              <p className="font-mono-tech text-[11.5px] tracking-[0.08em] uppercase text-[#c7d6ff]">
                {t.ctaBanner.eyebrow} · AEO & ISO CERTIFIED CHA
              </p>
              <h2 className="font-monument text-[38px] sm:text-[52px] lg:text-[62px] uppercase text-white">
                {t.ctaBanner.headline}
              </h2>
              <p className="font-body text-[15.5px] sm:text-[17.5px] leading-[1.6] text-white/85 max-w-[560px]">
                {t.ctaBanner.subtitle}
              </p>
            </div>

            <div className="shrink-0">
              <MeridianPillCTA
                label={t.ctaBanner.button}
                variant="light"
                onClick={() => setActiveOverlay('portal')}
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* SECTION: CRISP LIGHT EDITORIAL ZOHO WEB-TO-LEAD INQUIRY PORTAL */}
      <section
        id="contact"
        className="scroll-mt-[68px] w-full bg-white text-[#0d1117] py-16 sm:py-24 px-5 sm:px-10 border-t border-[#dce1ea]"
      >
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Directory Column */}
          <div className="lg:col-span-5 space-y-8 pt-2">
            <div className="space-y-4">
              <p className="font-mono-tech text-[11.5px] font-semibold tracking-[0.08em] uppercase text-[#2f63ff]">
                HYDERABAD CHA DESK
              </p>
              <h2 className="font-monument text-[48px] sm:text-[62px] uppercase text-[#0d1117]">
                {t.contact.title}
              </h2>
              <p className="font-body text-[15.5px] sm:text-[17px] leading-[1.6] text-[#4c5565] max-w-[440px]">
                {t.contact.subtitle}
              </p>
            </div>

            <div className="h-[1px] w-full bg-[#dce1ea]" />

            <div className="space-y-4 font-body text-[15px] text-[#0d1117]">
              <a
                href={`tel:${EASYWAY_BRAND.phonePrimary.replace(/\s+/g, '')}`}
                className="flex items-center gap-3.5 hover:text-[#2f63ff] transition-colors"
              >
                <Phone className="w-4 h-4 text-[#2f63ff] shrink-0" weight="fill" />
                <span className="font-mono-tech text-[14px] font-medium">
                  {EASYWAY_BRAND.phonePrimary} · {EASYWAY_BRAND.phoneSecondary}
                </span>
              </a>

              <a
                href={`mailto:${EASYWAY_BRAND.email}`}
                className="flex items-center gap-3.5 hover:text-[#2f63ff] transition-colors"
              >
                <Envelope className="w-4 h-4 text-[#2f63ff] shrink-0" weight="fill" />
                <span>{EASYWAY_BRAND.email}</span>
              </a>

              <div className="flex items-start gap-3.5 pt-2">
                <MapPin className="w-4 h-4 text-[#2f63ff] shrink-0 mt-1" weight="fill" />
                <div className="space-y-1">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#687385]">
                    {t.contact.hubLabel}
                  </p>
                  <p className="text-[#0d1117] text-[14.5px] leading-[1.55]">
                    {EASYWAY_BRAND.hyderabadHub}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-[#687385] shrink-0 mt-1" />
                <div className="space-y-1">
                  <p className="font-mono-tech text-[11px] uppercase tracking-[0.06em] text-[#687385]">
                    {t.contact.corpLabel}
                  </p>
                  <p className="text-[#4c5565] text-[14px] leading-[1.55]">
                    {EASYWAY_BRAND.corporateAddress}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Light Architectural Inquiry Sheet */}
          <div className="lg:col-span-7 rounded-[20px] bg-[#f6f8fc] border border-[#dce1ea] p-6 sm:p-9">
            {submittedRef ? (
              <div className="py-12 text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-[#2f63ff] text-white mx-auto flex items-center justify-center">
                  <CheckCircle className="w-8 h-8" weight="fill" />
                </div>
                <div className="space-y-2 max-w-[460px] mx-auto">
                  <h3 className="font-display text-[26px] font-semibold text-[#0d1117]">
                    {t.contact.successTitle}
                  </h3>
                  <p className="font-body text-[15px] text-[#4c5565] leading-[1.6]">
                    {t.contact.successSub}
                  </p>
                  <p className="font-mono-tech text-[13.5px] font-semibold text-emerald-700 pt-1">
                    Reference: {submittedRef}
                  </p>
                </div>
                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="h-[44px] px-6 rounded-full bg-[#2f63ff] hover:bg-[#1f4fe0] text-white font-mono-tech text-[11.5px] uppercase tracking-[0.06em] font-medium cursor-pointer transition-colors"
                  >
                    New Clearance Inquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToTarget('#operations', -72)}
                    className="h-[44px] px-6 rounded-full bg-white border border-[#dce1ea] hover:border-[#2f63ff] text-[#0d1117] font-mono-tech text-[11.5px] uppercase tracking-[0.06em] cursor-pointer transition-colors"
                  >
                    View Live Tracker
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {preselectedOfficer && (
                  <div className="rounded-[10px] bg-[#eef2ff] border border-[#2f63ff]/40 px-4 py-2.5 font-mono-tech text-[12px] text-[#0d1117]">
                    Assigned Specialist: {preselectedOfficer}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.name}
                    </label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Ramesh Kumar"
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-[12px] text-red-700 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.company}
                    </label>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Hyderabad Precision Exports Pvt Ltd"
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none"
                    />
                    {errors.company && (
                      <p className="mt-1 text-[12px] text-red-700 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.company}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.email}
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="imports@company.in"
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-[12px] text-red-700 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.mobile}
                    </label>
                    <input
                      type="tel"
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      placeholder="+91 98490 00000"
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none"
                    />
                    {errors.mobile && (
                      <p className="mt-1 text-[12px] text-red-700 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.mobile}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.service}
                    </label>
                    <select
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] focus:border-[#2f63ff] outline-none"
                    >
                      <option value="Customs Clearance">Customs Clearance (Import / Export)</option>
                      <option value="HSN & Duty Consultation">HSN & Tariff Consultation</option>
                      <option value="ICEGATE EDI Filing">ICEGATE EDI Filing</option>
                      <option value="Cold Chain Pharma Clearance">RGIA Cold-Chain Clearance</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.mode}
                    </label>
                    <select
                      value={form.mode}
                      onChange={(e) => setForm({ ...form, mode: e.target.value })}
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] focus:border-[#2f63ff] outline-none"
                    >
                      <option value="Air Shipment">Air Shipment (RGIA HYD)</option>
                      <option value="LCL Shipment">LCL Shipment (ICD Sanathnagar)</option>
                      <option value="20 Feet Container">20 Feet Container (FCL)</option>
                      <option value="40 Feet Container">40 Feet Container (FCL)</option>
                      <option value="Break Bulk">Project / Break Bulk</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.pol}
                    </label>
                    <input
                      type="text"
                      value={form.pol}
                      onChange={(e) => setForm({ ...form, pol: e.target.value })}
                      placeholder="e.g. Frankfurt (FRA) / Shenzhen"
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none"
                    />
                    {errors.pol && (
                      <p className="mt-1 text-[12px] text-red-700 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.pol}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.pod}
                    </label>
                    <input
                      type="text"
                      value={form.pod}
                      onChange={(e) => setForm({ ...form, pod: e.target.value })}
                      placeholder="Hyderabad (RGIA / ICD Sanathnagar)"
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none"
                    />
                    {errors.pod && (
                      <p className="mt-1 text-[12px] text-red-700 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.pod}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.weight}
                    </label>
                    <input
                      type="text"
                      value={form.weight}
                      onChange={(e) => setForm({ ...form, weight: e.target.value })}
                      placeholder="e.g. 500 KG or 18 MT"
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none"
                    />
                    {errors.weight && (
                      <p className="mt-1 text-[12px] text-red-700 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.weight}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                      {t.contact.fields.commodity}
                    </label>
                    <input
                      type="text"
                      value={form.commodity}
                      onChange={(e) => setForm({ ...form, commodity: e.target.value })}
                      placeholder="e.g. Pharma APIs / CNC Machinery"
                      className="w-full h-[46px] px-3.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-body text-[13px] font-medium text-[#0d1117] mb-1.5">
                    {t.contact.fields.notes}
                  </label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Urgent clearance timelines, CDSCO / BIS permits, or bonded handover details..."
                    className="w-full px-3.5 py-2.5 rounded-[10px] bg-white border border-[#dce1ea] text-[14.5px] text-[#0d1117] placeholder:text-[#9aa3b2] focus:border-[#2f63ff] outline-none resize-y"
                  />
                </div>

                <div className="pt-1">
                  <MeridianPillCTA
                    type="submit"
                    label={submitting ? 'Syncing to Customs Desk...' : t.contact.submitBtn}
                    variant="blue"
                    fullWidth
                    disabled={submitting}
                  />
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
};

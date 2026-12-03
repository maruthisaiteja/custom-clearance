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
import { CONSULT_EASE, PillCTA, SectionEyebrow } from './ConsultPrimitives';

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

    if (crmConfig.autoSyncOnSubmit && crmConfig.webhookUrl) {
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
      {/* SECTION 8: BOTTOM FULL-BLEED CTA BANNER */}
      <section className="relative w-full h-[540px] sm:h-[600px] bg-[#141414] overflow-hidden flex items-center justify-center">
        <img
          src="/images/cta-office.jpg"
          alt="EasyWay Hyderabad Customs Headquarters"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(14,14,14,0.72) 0%, rgba(14,14,14,0.62) 55%, rgba(0,0,0,0.88) 100%)',
          }}
        />
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: CONSULT_EASE }}
          className="relative z-10 max-w-[780px] mx-auto px-5 text-center flex flex-col items-center gap-5"
        >
          <SectionEyebrow label={t.ctaBanner.eyebrow} dark />
          <h2 className="font-display text-[36px] sm:text-[48px] lg:text-[54px] font-medium leading-[1.14] tracking-[-0.05em] text-white">
            {t.ctaBanner.headline}
          </h2>
          <p className="font-body text-[16px] sm:text-[18px] leading-[1.6] text-white/85 max-w-[600px]">
            {t.ctaBanner.subtitle}
          </p>
          <div className="pt-2">
            <PillCTA
              label={t.ctaBanner.button}
              variant="light"
              onClick={() => setActiveOverlay('portal')}
            />
          </div>
        </motion.div>
      </section>

      {/* SECTION 9: CONSULTPRO CLEAN DARK CONTACT PORTAL */}
      <section
        id="contact"
        className="scroll-mt-[84px] dark-surface w-full bg-black text-white py-20 sm:py-28 px-5 sm:px-10"
      >
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-start">
          {/* Left Column matching ConsultPro Contact layout */}
          <div className="lg:col-span-5 space-y-8 pt-2">
            <div className="space-y-4">
              <h2 className="font-display text-[44px] sm:text-[56px] font-normal leading-[1.1] tracking-[-0.05em] text-white">
                {t.contact.title}
              </h2>
              <p className="font-body text-[16px] sm:text-[17px] leading-[1.6] text-white/75 max-w-[420px]">
                {t.contact.subtitle}
              </p>
            </div>

            <div className="h-[1px] w-full bg-white/15" />

            <div className="space-y-4 font-body text-[15px] text-white/90">
              <a
                href={`tel:${EASYWAY_BRAND.phonePrimary.replace(/\s+/g, '')}`}
                className="flex items-center gap-3.5 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-white/70 shrink-0" weight="fill" />
                <span className="tabular-nums">
                  {EASYWAY_BRAND.phonePrimary} · {EASYWAY_BRAND.phoneSecondary}
                </span>
              </a>

              <a
                href={`mailto:${EASYWAY_BRAND.email}`}
                className="flex items-center gap-3.5 hover:text-white transition-colors"
              >
                <Envelope className="w-4 h-4 text-white/70 shrink-0" weight="fill" />
                <span>{EASYWAY_BRAND.email}</span>
              </a>

              <div className="flex items-start gap-3.5 pt-2">
                <MapPin className="w-4 h-4 text-white/70 shrink-0 mt-1" weight="fill" />
                <div className="space-y-1">
                  <p className="text-[12px] uppercase tracking-[0.05em] text-white/50">
                    {t.contact.hubLabel}
                  </p>
                  <p className="text-white/85 text-[14.5px] leading-[1.55]">
                    {EASYWAY_BRAND.hyderabadHub}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <MapPin className="w-4 h-4 text-white/70 shrink-0 mt-1" />
                <div className="space-y-1">
                  <p className="text-[12px] uppercase tracking-[0.05em] text-white/50">
                    {t.contact.corpLabel}
                  </p>
                  <p className="text-white/75 text-[14px] leading-[1.55]">
                    {EASYWAY_BRAND.corporateAddress}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Clean Elevated #141414 Card */}
          <div className="lg:col-span-7 rounded-[20px] bg-[#141414] border border-white/10 p-6 sm:p-9">
            {submittedRef ? (
              <div className="py-12 text-center space-y-5">
                <div className="w-14 h-14 rounded-full bg-white text-[#191818] mx-auto flex items-center justify-center">
                  <CheckCircle className="w-8 h-8" weight="fill" />
                </div>
                <div className="space-y-2 max-w-[460px] mx-auto">
                  <h3 className="font-display text-[28px] font-medium tracking-[-0.04em] text-white">
                    {t.contact.successTitle}
                  </h3>
                  <p className="font-body text-[15px] text-white/75 leading-[1.6]">
                    {t.contact.successSub}
                  </p>
                  <p className="font-mono text-[13px] text-emerald-400 pt-1">
                    Reference: {submittedRef}
                  </p>
                </div>
                <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setSubmittedRef(null)}
                    className="h-[46px] px-6 rounded-full bg-white text-[#191818] font-medium text-[14.5px] cursor-pointer"
                  >
                    New Clearance Inquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      document.querySelector('#operations')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="h-[46px] px-6 rounded-full bg-white/10 border border-white/20 text-white font-medium text-[14.5px] cursor-pointer"
                  >
                    View Operations Hub
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {preselectedOfficer && (
                  <div className="rounded-[10px] bg-white/8 border border-white/15 px-4 py-2.5 text-[13px] text-white/90">
                    Assigned Specialist: {preselectedOfficer}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.name}
                    </label>
                    <input
                      type="text"
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Ramesh Kumar"
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-[12px] text-red-400 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.fullName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.company}
                    </label>
                    <input
                      type="text"
                      value={form.company}
                      onChange={(e) => setForm({ ...form, company: e.target.value })}
                      placeholder="Hyderabad Precision Exports Pvt Ltd"
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none"
                    />
                    {errors.company && (
                      <p className="mt-1 text-[12px] text-red-400 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.company}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.email}
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="imports@company.in"
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none"
                    />
                    {errors.email && (
                      <p className="mt-1 text-[12px] text-red-400 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.email}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.mobile}
                    </label>
                    <input
                      type="tel"
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      placeholder="+91 98490 00000"
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none"
                    />
                    {errors.mobile && (
                      <p className="mt-1 text-[12px] text-red-400 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.mobile}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.service}
                    </label>
                    <select
                      value={form.service}
                      onChange={(e) => setForm({ ...form, service: e.target.value })}
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white focus:border-white/50 outline-none"
                    >
                      <option value="Customs Clearance">Customs Clearance (Import / Export)</option>
                      <option value="HSN & Duty Consultation">HSN & Tariff Consultation</option>
                      <option value="ICEGATE EDI Filing">ICEGATE EDI Filing</option>
                      <option value="Cold Chain Pharma Clearance">RGIA Cold-Chain Clearance</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.mode}
                    </label>
                    <select
                      value={form.mode}
                      onChange={(e) => setForm({ ...form, mode: e.target.value })}
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white focus:border-white/50 outline-none"
                    >
                      <option value="Air Shipment">Air Shipment (RGIA HYD)</option>
                      <option value="LCL Shipment">LCL Shipment (ICD Sanathnagar)</option>
                      <option value="20 Feet Container">20 Feet Container (FCL)</option>
                      <option value="40 Feet Container">40 Feet Container (FCL)</option>
                      <option value="Break Bulk">Project / Break Bulk</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.pol}
                    </label>
                    <input
                      type="text"
                      value={form.pol}
                      onChange={(e) => setForm({ ...form, pol: e.target.value })}
                      placeholder="e.g. Frankfurt (FRA) / Shenzhen"
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none"
                    />
                    {errors.pol && (
                      <p className="mt-1 text-[12px] text-red-400 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.pol}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.pod}
                    </label>
                    <input
                      type="text"
                      value={form.pod}
                      onChange={(e) => setForm({ ...form, pod: e.target.value })}
                      placeholder="Hyderabad (RGIA / ICD Sanathnagar)"
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none"
                    />
                    {errors.pod && (
                      <p className="mt-1 text-[12px] text-red-400 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.pod}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.weight}
                    </label>
                    <input
                      type="text"
                      value={form.weight}
                      onChange={(e) => setForm({ ...form, weight: e.target.value })}
                      placeholder="e.g. 500 KG or 18 MT"
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none"
                    />
                    {errors.weight && (
                      <p className="mt-1 text-[12px] text-red-400 flex items-center gap-1">
                        <WarningCircle className="w-3.5 h-3.5" /> {errors.weight}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block font-body text-[13px] text-white/90 mb-1.5">
                      {t.contact.fields.commodity}
                    </label>
                    <input
                      type="text"
                      value={form.commodity}
                      onChange={(e) => setForm({ ...form, commodity: e.target.value })}
                      placeholder="e.g. Pharma APIs / CNC Machinery"
                      className="w-full h-[46px] px-4 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-body text-[13px] text-white/90 mb-1.5">
                    {t.contact.fields.notes}
                  </label>
                  <textarea
                    rows={3}
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                    placeholder="Urgent clearance timelines, CDSCO / BIS permits, or bonded handover details..."
                    className="w-full px-4 py-3 rounded-[8px] bg-[#242424] border border-white/10 text-[14.5px] text-white placeholder:text-white/40 focus:border-white/50 outline-none resize-y"
                  />
                </div>

                <div className="pt-1">
                  <PillCTA
                    type="submit"
                    label={submitting ? 'Syncing to Customs Desk...' : t.contact.submitBtn}
                    variant="light"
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

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle,
  FileLock,
  Lock,
  Package,
  PlugsConnected,
  ShieldCheck,
  SignOut,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import { useApp } from '../context/AppContext';
import { BrandMark, CONSULT_EASE } from './ConsultPrimitives';

type PortalTab = 'overview' | 'shipments' | 'documents' | 'profile' | 'crm';

export const ClientPortalOverlay: React.FC = () => {
  const {
    t,
    activeOverlay,
    setActiveOverlay,
    isAuthenticated,
    clientProfile,
    loginDemo,
    loginCustom,
    logout,
    updateClientProfile,
    shipments,
    documents,
    crmEvents,
    setSelectedShipmentId,
  } = useApp();

  const [tab, setTab] = useState<PortalTab>('overview');
  const [authEmail, setAuthEmail] = useState('');
  const [authCompany, setAuthCompany] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');

  // Profile editor local state
  const [profileForm, setProfileForm] = useState(clientProfile);

  useEffect(() => {
    if (activeOverlay === 'none') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveOverlay('none');
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeOverlay, setActiveOverlay]);

  if (activeOverlay === 'none') return null;

  const handleClose = () => setActiveOverlay('none');

  if (activeOverlay === 'privacy' || activeOverlay === 'terms') {
    const isPrivacy = activeOverlay === 'privacy';
    return (
      <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: CONSULT_EASE }}
          className="w-full max-w-[680px] rounded-[20px] bg-white text-[#191818] p-7 sm:p-9 shadow-2xl space-y-5"
        >
          <div className="flex items-center justify-between border-b border-[#eceae5] pb-4">
            <h2 className="font-display text-[26px] font-medium tracking-[-0.04em]">
              {isPrivacy
                ? 'Privacy & Customs Data Protection Policy'
                : 'Customs Clearance Terms of Service'}
            </h2>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close legal dialog"
              className="w-9 h-9 rounded-full bg-[#fbfaf9] border border-[#e5e3de] flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="font-body text-[14.5px] leading-[1.68] text-[#5c5b5a] space-y-3">
            {isPrivacy ? (
              <>
                <p>
                  EasyWay Customs Hyderabad handles importer/exporter KYC credentials (IEC, GSTIN,
                  AD Code), commercial invoices, and customs declarations strictly for statutory
                  ICEGATE filing and Zoho CRM client workflow tracking.
                </p>
                <p>
                  Uploaded documents undergo local SHA-256 verification and are transmitted over TLS
                  exclusively for authorized Customs House Agent (CHA) processing at RGIA Air Cargo
                  Complex, ICD Sanathnagar, and ICD Thimmapur.
                </p>
              </>
            ) : (
              <>
                <p>
                  All customs brokerage, HSN advisory, and duty payment coordination engagements in
                  Hyderabad are executed under our licensed Customs House Agent (CHA) authorization
                  and applicable Indian Customs Act provisions.
                </p>
                <p>
                  Clients remain responsible for the factual accuracy of supplier commercial invoices
                  and commodity declarations prior to final Bill of Entry or Shipping Bill filing.
                </p>
              </>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(authEmail.trim())) {
      setAuthError('Please enter a valid business email address.');
      return;
    }
    if (authPassword.trim().length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    loginCustom(authEmail.trim(), authCompany.trim());
    setProfileForm((prev) => ({
      ...prev,
      email: authEmail.trim(),
      companyName: authCompany.trim() || prev.companyName,
    }));
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-2 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 12 }}
          transition={{ duration: 0.32, ease: CONSULT_EASE }}
          role="dialog"
          aria-modal="true"
          aria-label={t.portal.title}
          className="w-full max-w-[1160px] max-h-[92vh] rounded-[22px] bg-[#fbfaf9] text-[#191818] border border-white/20 shadow-2xl overflow-hidden flex flex-col"
        >
          {/* Portal Header Bar */}
          <div className="bg-[#191818] text-white px-6 py-4 flex items-center justify-between gap-4 shrink-0">
            <div className="flex items-center gap-3">
              <BrandMark className="w-6 h-6 text-white" />
              <div>
                <h2 className="font-display text-[18px] font-medium tracking-[-0.03em]">
                  {t.portal.title}
                </h2>
                <p className="font-body text-[12px] text-white/65">
                  EasyWay Hyderabad CHA · Zoho CRM Connected
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full bg-white/10 hover:bg-white/20 text-[12.5px] font-medium text-white cursor-pointer"
                >
                  <SignOut className="w-4 h-4" />
                  <span>{t.portal.signOut}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close client portal"
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Portal Content */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-8">
            {!isAuthenticated ? (
              <div className="max-w-[520px] mx-auto py-6 space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-12 h-12 rounded-full bg-[#191818] text-white mx-auto flex items-center justify-center">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="font-display text-[28px] font-medium tracking-[-0.04em]">
                    {t.portal.signInTitle}
                  </h3>
                  <p className="font-body text-[14.5px] text-[#5c5b5a]">
                    Manage IEC/GSTIN compliance profiles, view Bill of Entry milestones, and access encrypted documents.
                  </p>
                </div>

                {/* Quick 1-click Demo Login */}
                <button
                  type="button"
                  onClick={() => {
                    loginDemo();
                    setProfileForm(clientProfile);
                  }}
                  className="w-full h-[50px] rounded-full bg-[#191818] text-white font-medium text-[14.5px] flex items-center justify-center gap-2 hover:bg-[#2c2b2b] transition-colors cursor-pointer"
                >
                  <ShieldCheck className="w-5 h-5" weight="fill" />
                  <span>{t.portal.demoBtn}</span>
                </button>

                <div className="relative flex items-center justify-center text-[12px] text-[#5c5b5a]">
                  <span className="h-[1px] flex-1 bg-[#e5e3de]" />
                  <span className="px-3">OR SIGN IN WITH BUSINESS CREDENTIALS</span>
                  <span className="h-[1px] flex-1 bg-[#e5e3de]" />
                </div>

                <form onSubmit={handleAuthSubmit} className="bg-white rounded-[16px] border border-[#e6e4df] p-6 space-y-4">
                  <div>
                    <label className="block text-[13px] font-medium mb-1">Company Name</label>
                    <input
                      type="text"
                      value={authCompany}
                      onChange={(e) => setAuthCompany(e.target.value)}
                      placeholder="Optional for existing clients"
                      className="w-full h-[44px] px-3.5 rounded-[10px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium mb-1">Business Email *</label>
                    <input
                      type="email"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      placeholder="imports@company.in"
                      className="w-full h-[44px] px-3.5 rounded-[10px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[13px] font-medium mb-1">Password *</label>
                    <input
                      type="password"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full h-[44px] px-3.5 rounded-[10px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px]"
                    />
                  </div>
                  {authError && <p className="text-[12.5px] text-red-700">{authError}</p>}
                  <button
                    type="submit"
                    className="w-full h-[46px] rounded-full border border-[#191818] text-[#191818] hover:bg-[#191818] hover:text-white font-medium text-[14.5px] transition-colors cursor-pointer"
                  >
                    Access Client Workspace
                  </button>
                </form>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Authenticated Header Summary */}
                <div className="bg-white rounded-[16px] border border-[#e6e4df] p-5 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-full bg-[#191818] text-white flex items-center justify-center font-display font-semibold">
                      {clientProfile.companyName.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-display text-[20px] font-medium text-[#191818]">
                        {clientProfile.companyName}
                      </h3>
                      <p className="font-body text-[13px] text-[#5c5b5a]">
                        IEC: <span className="tabular-nums font-medium text-[#191818]">{clientProfile.iecCode}</span> · GSTIN:{' '}
                        <span className="tabular-nums font-medium text-[#191818]">{clientProfile.gstin}</span> ·{' '}
                        {clientProfile.preferredStation}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[12.5px] font-medium">
                    <CheckCircle className="w-4 h-4" weight="fill" /> KYC & 2FA Active
                  </span>
                </div>

                {/* Portal Sub-navigation */}
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { key: 'overview', label: t.portal.tabs.overview, icon: ShieldCheck },
                      { key: 'shipments', label: t.portal.tabs.shipments, icon: Package },
                      { key: 'documents', label: t.portal.tabs.documents, icon: FileLock },
                      { key: 'profile', label: t.portal.tabs.profile, icon: UserCircle },
                      { key: 'crm', label: t.portal.tabs.crm, icon: PlugsConnected },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => setTab(item.key)}
                        className={`inline-flex items-center gap-2 h-10 px-4 rounded-full text-[13.5px] font-medium transition-colors cursor-pointer ${
                          tab === item.key
                            ? 'bg-[#191818] text-white'
                            : 'bg-white border border-[#e5e3de] text-[#5c5b5a] hover:text-[#191818]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Portal Views */}
                {tab === 'overview' && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-[14px] border border-[#e6e4df] p-5">
                      <p className="text-[13px] text-[#5c5b5a]">Active Hyderabad Clearances</p>
                      <p className="font-display text-[38px] font-medium tabular-nums mt-2">
                        {shipments.filter((s) => s.status !== 'Cleared & Released').length}
                      </p>
                    </div>
                    <div className="bg-white rounded-[14px] border border-[#e6e4df] p-5">
                      <p className="text-[13px] text-[#5c5b5a]">SHA-256 Vault Documents</p>
                      <p className="font-display text-[38px] font-medium tabular-nums mt-2">
                        {documents.length}
                      </p>
                    </div>
                    <div className="bg-white rounded-[14px] border border-[#e6e4df] p-5">
                      <p className="text-[13px] text-[#5c5b5a]">CRM Sync Events Recorded</p>
                      <p className="font-display text-[38px] font-medium tabular-nums mt-2">
                        {crmEvents.length}
                      </p>
                    </div>
                  </div>
                )}

                {tab === 'shipments' && (
                  <div className="space-y-3">
                    {shipments.map((s) => (
                      <div
                        key={s.id}
                        className="bg-white rounded-[14px] border border-[#e6e4df] p-4 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-display text-[17px] font-medium">
                            {s.id} · {s.commodity}
                          </p>
                          <p className="text-[13px] text-[#5c5b5a]">
                            {s.billOfEntryOrShipping} · {s.station} · {s.etaRelease}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedShipmentId(s.id);
                            handleClose();
                            document.querySelector('#operations')?.scrollIntoView({ behavior: 'smooth' });
                          }}
                          className="h-9 px-4 rounded-full bg-[#191818] text-white text-[13px] font-medium cursor-pointer"
                        >
                          Open Live Tracker
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'documents' && (
                  <div className="space-y-3">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="bg-white rounded-[14px] border border-[#e6e4df] p-4 flex flex-wrap items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-display text-[16px] font-medium">{doc.fileName}</p>
                          <p className="text-[12.5px] text-[#5c5b5a]">
                            {doc.category} · Ref {doc.shipmentId} · SHA-256: {doc.sha256}
                          </p>
                        </div>
                        <span className="text-[12px] px-3 py-1 rounded-full bg-[#fbfaf9] border border-[#e5e3de]">
                          {doc.verificationState}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {tab === 'profile' && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      updateClientProfile(profileForm);
                    }}
                    className="bg-white rounded-[16px] border border-[#e6e4df] p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
                  >
                    <div>
                      <label className="block text-[13px] font-medium mb-1">Company Legal Name</label>
                      <input
                        type="text"
                        value={profileForm.companyName}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, companyName: e.target.value })
                        }
                        className="w-full h-[42px] px-3.5 rounded-[8px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium mb-1">Authorized Signatory</label>
                      <input
                        type="text"
                        value={profileForm.contactName}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, contactName: e.target.value })
                        }
                        className="w-full h-[42px] px-3.5 rounded-[8px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium mb-1">Importer-Exporter Code (IEC)</label>
                      <input
                        type="text"
                        value={profileForm.iecCode}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, iecCode: e.target.value })
                        }
                        className="w-full h-[42px] px-3.5 rounded-[8px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium mb-1">GSTIN</label>
                      <input
                        type="text"
                        value={profileForm.gstin}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, gstin: e.target.value })
                        }
                        className="w-full h-[42px] px-3.5 rounded-[8px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium mb-1">Bank AD Code</label>
                      <input
                        type="text"
                        value={profileForm.adCode}
                        onChange={(e) =>
                          setProfileForm({ ...profileForm, adCode: e.target.value })
                        }
                        className="w-full h-[42px] px-3.5 rounded-[8px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px] tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-[13px] font-medium mb-1">Primary Hyderabad Station</label>
                      <select
                        value={profileForm.preferredStation}
                        onChange={(e) =>
                          setProfileForm({
                            ...profileForm,
                            preferredStation: e.target.value as typeof profileForm.preferredStation,
                          })
                        }
                        className="w-full h-[42px] px-3.5 rounded-[8px] bg-[#fbfaf9] border border-[#e3e1dc] text-[14px]"
                      >
                        <option value="RGIA Air Cargo Complex (HYD)">RGIA Air Cargo Complex (HYD)</option>
                        <option value="ICD Sanathnagar">ICD Sanathnagar</option>
                        <option value="ICD Thimmapur">ICD Thimmapur</option>
                      </select>
                    </div>
                    <div className="sm:col-span-2 pt-2">
                      <button
                        type="submit"
                        className="h-[44px] px-6 rounded-full bg-[#191818] text-white font-medium text-[14px] cursor-pointer"
                      >
                        Save KYC Profile & Sync to Zoho CRM
                      </button>
                    </div>
                  </form>
                )}

                {tab === 'crm' && (
                  <div className="bg-white rounded-[16px] border border-[#e6e4df] p-6 space-y-4">
                    <h4 className="font-display text-[19px] font-medium">
                      Real-Time CRM & Notification Controls
                    </h4>
                    <label className="flex items-center justify-between p-3.5 rounded-[10px] bg-[#fbfaf9] border border-[#eae8e4] cursor-pointer">
                      <span className="text-[14px]">Two-Factor Authentication (2FA) for Document Vault</span>
                      <input
                        type="checkbox"
                        checked={clientProfile.twoFactorEnabled}
                        onChange={(e) =>
                          updateClientProfile({ twoFactorEnabled: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#191818]"
                      />
                    </label>
                    <label className="flex items-center justify-between p-3.5 rounded-[10px] bg-[#fbfaf9] border border-[#eae8e4] cursor-pointer">
                      <span className="text-[14px]">WhatsApp & SMS Alert on ICEGATE Out-of-Charge</span>
                      <input
                        type="checkbox"
                        checked={clientProfile.smsWhatsappAlerts}
                        onChange={(e) =>
                          updateClientProfile({ smsWhatsappAlerts: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#191818]"
                      />
                    </label>
                    <label className="flex items-center justify-between p-3.5 rounded-[10px] bg-[#fbfaf9] border border-[#eae8e4] cursor-pointer">
                      <span className="text-[14px]">Bi-Directional Zoho CRM Deal & Document Sync</span>
                      <input
                        type="checkbox"
                        checked={clientProfile.crmPortalSync}
                        onChange={(e) =>
                          updateClientProfile({ crmPortalSync: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#191818]"
                      />
                    </label>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

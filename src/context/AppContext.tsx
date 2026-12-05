import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  ClientProfile,
  CrmConfig,
  CrmSyncEvent,
  CustomsDocument,
  LocaleCode,
  ShipmentRecord,
} from '../types/customs';
import {
  INITIAL_CLIENT_PROFILE,
  INITIAL_CRM_EVENTS,
  INITIAL_DOCUMENTS,
  INITIAL_SHIPMENTS,
  ZOHO_WEBFORM_CONFIG,
} from '../data/customsData';
import { TRANSLATIONS, TranslationDictionary } from '../data/translations';

export type ActiveOverlay = 'none' | 'portal' | 'privacy' | 'terms';

interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'success' | 'info' | 'error';
}

export interface QuoteDraft {
  service: string;
  mode: string;
  pod: string;
  commodity: string;
  notes: string;
}

interface AppContextValue {
  locale: LocaleCode;
  setLocale: (code: LocaleCode) => void;
  t: TranslationDictionary;
  shipments: ShipmentRecord[];
  selectedShipmentId: string;
  setSelectedShipmentId: (id: string) => void;
  advanceShipmentMilestone: (id: string) => void;
  refreshTelemetry: () => void;
  documents: CustomsDocument[];
  addDocument: (doc: CustomsDocument) => void;
  removeDocument: (id: string) => void;
  crmConfig: CrmConfig;
  updateCrmConfig: (patch: Partial<CrmConfig>) => void;
  crmEvents: CrmSyncEvent[];
  pushCrmEvent: (event: Omit<CrmSyncEvent, 'id' | 'timestamp'>) => void;
  isAuthenticated: boolean;
  clientProfile: ClientProfile;
  loginDemo: () => void;
  loginCustom: (email: string, company?: string) => void;
  logout: () => void;
  updateClientProfile: (patch: Partial<ClientProfile>) => void;
  activeOverlay: ActiveOverlay;
  setActiveOverlay: (overlay: ActiveOverlay) => void;
  preselectedOfficer: string;
  setPreselectedOfficer: (name: string) => void;
  estimatorSectorId: string;
  setEstimatorSectorId: (id: string) => void;
  quoteDraft: QuoteDraft | null;
  setQuoteDraft: (draft: QuoteDraft | null) => void;
  toast: ToastMessage | null;
  showToast: (title: string, detail?: string, tone?: 'success' | 'info' | 'error') => void;
  dismissToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEYS = {
  locale: 'easyway_hyd_locale_v1',
  auth: 'easyway_hyd_auth_v1',
  profile: 'easyway_hyd_profile_v1',
  docs: 'easyway_hyd_docs_v1',
  crmEvents: 'easyway_hyd_crm_events_v1',
  crmConfig: 'easyway_hyd_crm_config_v1',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function nowTimeIst(): string {
  return new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }) + ' IST';
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<LocaleCode>(() =>
    readStorage<LocaleCode>(STORAGE_KEYS.locale, 'en')
  );
  const [shipments, setShipments] = useState<ShipmentRecord[]>(INITIAL_SHIPMENTS);
  const [selectedShipmentId, setSelectedShipmentId] = useState<string>(INITIAL_SHIPMENTS[0].id);
  const [documents, setDocuments] = useState<CustomsDocument[]>(() =>
    readStorage<CustomsDocument[]>(STORAGE_KEYS.docs, INITIAL_DOCUMENTS)
  );
  const [crmConfig, setCrmConfig] = useState<CrmConfig>(() =>
    readStorage<CrmConfig>(STORAGE_KEYS.crmConfig, ZOHO_WEBFORM_CONFIG)
  );
  const [crmEvents, setCrmEvents] = useState<CrmSyncEvent[]>(() =>
    readStorage<CrmSyncEvent[]>(STORAGE_KEYS.crmEvents, INITIAL_CRM_EVENTS)
  );
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() =>
    readStorage<boolean>(STORAGE_KEYS.auth, false)
  );
  const [clientProfile, setClientProfile] = useState<ClientProfile>(() =>
    readStorage<ClientProfile>(STORAGE_KEYS.profile, INITIAL_CLIENT_PROFILE)
  );
  const [activeOverlay, setActiveOverlay] = useState<ActiveOverlay>('none');
  const [preselectedOfficer, setPreselectedOfficer] = useState<string>('');
  const [estimatorSectorId, setEstimatorSectorId] = useState<string>('electronics');
  const [quoteDraft, setQuoteDraft] = useState<QuoteDraft | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const t = TRANSLATIONS[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = t.dir;
    try {
      localStorage.setItem(STORAGE_KEYS.locale, JSON.stringify(locale));
    } catch {
      // ignore storage quota errors
    }
  }, [locale, t.dir]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.docs, JSON.stringify(documents));
    } catch {
      // ignore
    }
  }, [documents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.crmEvents, JSON.stringify(crmEvents.slice(0, 20)));
    } catch {
      // ignore
    }
  }, [crmEvents]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.crmConfig, JSON.stringify(crmConfig));
    } catch {
      // ignore
    }
  }, [crmConfig]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.auth, JSON.stringify(isAuthenticated));
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(clientProfile));
    } catch {
      // ignore
    }
  }, [isAuthenticated, clientProfile]);

  const showToast = useCallback(
    (title: string, detail?: string, tone: 'success' | 'info' | 'error' = 'success') => {
      const id = `toast-${Date.now()}`;
      setToast({ id, title, detail, tone });
      window.setTimeout(() => {
        setToast((curr) => (curr?.id === id ? null : curr));
      }, 4600);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const setLocale = useCallback(
    (code: LocaleCode) => {
      setLocaleState(code);
      showToast(`Language switched to ${TRANSLATIONS[code].langName}`, undefined, 'info');
    },
    [showToast]
  );

  const pushCrmEvent = useCallback(
    (event: Omit<CrmSyncEvent, 'id' | 'timestamp'>) => {
      const newEvent: CrmSyncEvent = {
        ...event,
        id: `EVT-${Math.floor(600 + Math.random() * 9000)}`,
        timestamp: nowTimeIst(),
      };
      setCrmEvents((prev) => [newEvent, ...prev].slice(0, 18));
    },
    []
  );

  const addDocument = useCallback(
    (doc: CustomsDocument) => {
      setDocuments((prev) => [doc, ...prev]);
      if (crmConfig.syncDocuments) {
        pushCrmEvent({
          source: 'Document Vault',
          eventType: 'DOC_ENCRYPTED_ATTACHED',
          referenceId: doc.shipmentId,
          summary: `${doc.fileName} (${doc.category}) hashed & linked to Zoho CRM`,
          status: 'Synced',
          payloadPreview: {
            DocumentId: doc.id,
            Category: doc.category,
            SHA256: doc.sha256,
            Shipment: doc.shipmentId,
          },
        });
      }
      showToast('Document secured & synced', `${doc.fileName} attached to ${doc.shipmentId}`);
    },
    [crmConfig.syncDocuments, pushCrmEvent, showToast]
  );

  const removeDocument = useCallback(
    (id: string) => {
      setDocuments((prev) => prev.filter((d) => d.id !== id));
      showToast('Document removed from client vault', undefined, 'info');
    },
    [showToast]
  );

  const updateCrmConfig = useCallback(
    (patch: Partial<CrmConfig>) => {
      setCrmConfig((prev) => ({ ...prev, ...patch }));
      showToast('CRM integration settings updated');
    },
    [showToast]
  );

  const advanceShipmentMilestone = useCallback(
    (id: string) => {
      setShipments((prev) =>
        prev.map((ship) => {
          if (ship.id !== id) return ship;
          const activeIndex = ship.milestones.findIndex((m) => m.active);
          if (activeIndex === -1) return ship;
          const updated = ship.milestones.map((m, idx) => {
            if (idx === activeIndex) {
              return { ...m, completed: true, active: false, timestamp: `Updated ${nowTimeIst()}` };
            }
            if (idx === activeIndex + 1) {
              return { ...m, active: true, timestamp: 'In Progress · Live' };
            }
            return m;
          });
          const allDone = activeIndex === ship.milestones.length - 1;
          const nextStatus: ShipmentRecord['status'] = allDone
            ? 'Cleared & Released'
            : activeIndex === 2
              ? 'Duty Pending'
              : activeIndex === 1
                ? 'ICEGATE Filed'
                : 'Docs Verified';

          pushCrmEvent({
            source: 'ICEGATE Webhook',
            eventType: 'MILESTONE_ADVANCED',
            referenceId: ship.id,
            summary: `${ship.billOfEntryOrShipping} moved to "${updated[Math.min(activeIndex + 1, updated.length - 1)].title}"`,
            status: 'Synced',
            payloadPreview: {
              Shipment: ship.id,
              BOE: ship.billOfEntryOrShipping,
              Status: nextStatus,
              Station: ship.station,
            },
          });

          return {
            ...ship,
            status: nextStatus,
            lastSyncedAt: 'Just now',
            etaRelease: allDone ? 'Cleared · Out-of-Charge Issued' : ship.etaRelease,
            milestones: updated,
          };
        })
      );
      showToast('Shipment milestone updated', `${id} telemetry synced with Zoho CRM`);
    },
    [pushCrmEvent, showToast]
  );

  const refreshTelemetry = useCallback(() => {
    setShipments((prev) =>
      prev.map((s) => ({
        ...s,
        lastSyncedAt: 'Just now',
      }))
    );
    pushCrmEvent({
      source: 'ICEGATE Webhook',
      eventType: 'TELEMETRY_POLL',
      referenceId: selectedShipmentId,
      summary: 'Polled RGIA Air Cargo & ICD Sanathnagar EDI queue — all records current',
      status: 'Synced',
      payloadPreview: {
        Channel: 'ICEGATE EDI + Zoho CRM',
        ActiveRef: selectedShipmentId,
        SyncState: 'Healthy',
      },
    });
    showToast('Telemetry refreshed', 'ICEGATE & Zoho CRM statuses verified', 'info');
  }, [pushCrmEvent, selectedShipmentId, showToast]);

  const loginDemo = useCallback(() => {
    setClientProfile(INITIAL_CLIENT_PROFILE);
    setIsAuthenticated(true);
    pushCrmEvent({
      source: 'Client Portal',
      eventType: 'PORTAL_AUTH_SUCCESS',
      referenceId: INITIAL_CLIENT_PROFILE.iecCode,
      summary: `${INITIAL_CLIENT_PROFILE.companyName} authenticated into Hyderabad Portal`,
      status: 'Synced',
      payloadPreview: {
        IEC: INITIAL_CLIENT_PROFILE.iecCode,
        Station: INITIAL_CLIENT_PROFILE.preferredStation,
      },
    });
    showToast('Signed in to Client Portal', INITIAL_CLIENT_PROFILE.companyName);
  }, [pushCrmEvent, showToast]);

  const loginCustom = useCallback(
    (email: string, company?: string) => {
      setClientProfile((prev) => ({
        ...prev,
        email,
        companyName: company && company.trim() ? company.trim() : prev.companyName,
        contactName: email.split('@')[0].replace(/[._]/g, ' '),
      }));
      setIsAuthenticated(true);
      pushCrmEvent({
        source: 'Client Portal',
        eventType: 'PORTAL_AUTH_SUCCESS',
        referenceId: email,
        summary: `Client session initialized for ${email}`,
        status: 'Synced',
        payloadPreview: {
          Email: email,
          TwoFactor: 'Verified',
        },
      });
      showToast('Signed in to Client Portal', email);
    },
    [pushCrmEvent, showToast]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    showToast('Signed out securely', undefined, 'info');
  }, [showToast]);

  const updateClientProfile = useCallback(
    (patch: Partial<ClientProfile>) => {
      setClientProfile((prev) => {
        const next = { ...prev, ...patch };
        pushCrmEvent({
          source: 'Client Portal',
          eventType: 'KYC_PROFILE_UPDATED',
          referenceId: next.iecCode,
          summary: `Updated IEC/GSTIN profile for ${next.companyName} in Zoho CRM`,
          status: 'Synced',
          payloadPreview: {
            Company: next.companyName,
            IEC: next.iecCode,
            GSTIN: next.gstin,
            Station: next.preferredStation,
          },
        });
        return next;
      });
      showToast('Account profile saved & synced to CRM');
    },
    [pushCrmEvent, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        locale,
        setLocale,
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
        isAuthenticated,
        clientProfile,
        loginDemo,
        loginCustom,
        logout,
        updateClientProfile,
        activeOverlay,
        setActiveOverlay,
        preselectedOfficer,
        setPreselectedOfficer,
        estimatorSectorId,
        setEstimatorSectorId,
        quoteDraft,
        setQuoteDraft,
        toast,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}

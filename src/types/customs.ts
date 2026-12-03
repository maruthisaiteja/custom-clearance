export type LocaleCode = 'en' | 'te' | 'hi' | 'ar' | 'zh';

export type ClearanceStageKey =
  | 'requirement'
  | 'documentation'
  | 'filing'
  | 'duty'
  | 'released';

export interface ShipmentMilestone {
  key: ClearanceStageKey;
  title: string;
  timestamp: string;
  location: string;
  note: string;
  completed: boolean;
  active: boolean;
}

export interface ShipmentRecord {
  id: string;
  billOfEntryOrShipping: string;
  awbOrBl: string;
  clientName: string;
  commodity: string;
  hsnCode: string;
  mode: 'Air Cargo' | 'Sea FCL (ICD)' | 'Sea LCL (ICD)';
  direction: 'Import' | 'Export';
  station: string;
  origin: string;
  destination: string;
  weightKg: string;
  dutyAssessedInr: string;
  rmsChannel: 'Green Channel' | 'Facilitated' | 'Examination';
  status: 'In Transit' | 'Docs Verified' | 'ICEGATE Filed' | 'Duty Pending' | 'Cleared & Released';
  chaOfficer: string;
  etaRelease: string;
  crmLeadId: string;
  lastSyncedAt: string;
  milestones: ShipmentMilestone[];
}

export interface CustomsDocument {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
  category:
    | 'Commercial Invoice'
    | 'Packing List'
    | 'Bill of Lading / AWB'
    | 'Certificate of Origin'
    | 'IEC / GSTIN KYC'
    | 'Regulatory Permit (CDSCO / BIS)';
  shipmentId: string;
  uploadedAt: string;
  sha256: string;
  verificationState: 'Verified & Encrypted' | 'CHA Reviewing' | 'Attached to ICEGATE';
  crmSynced: boolean;
}

export interface CrmSyncEvent {
  id: string;
  timestamp: string;
  source: 'Zoho Web-to-Lead' | 'Client Portal' | 'Document Vault' | 'ICEGATE Webhook';
  eventType: string;
  referenceId: string;
  summary: string;
  status: 'Synced' | 'Queued' | 'Dispatched';
  payloadPreview: Record<string, string>;
}

export interface CrmConfig {
  provider: 'Zoho CRM (EasyWay Org)' | 'Custom REST Webhook';
  zohoFormAction: string;
  zohoOrgToken: string;
  webhookUrl: string;
  autoSyncOnSubmit: boolean;
  syncDocuments: boolean;
  realtimeMilestones: boolean;
}

export interface ClientProfile {
  companyName: string;
  contactName: string;
  email: string;
  mobile: string;
  iecCode: string;
  gstin: string;
  adCode: string;
  preferredStation: 'RGIA Air Cargo Complex (HYD)' | 'ICD Sanathnagar' | 'ICD Thimmapur';
  twoFactorEnabled: boolean;
  smsWhatsappAlerts: boolean;
  crmPortalSync: boolean;
}

export interface FaqItem {
  id: string;
  category: 'documentation' | 'compliance' | 'hyderabad';
  question: string;
  answer: string;
}

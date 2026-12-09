export type AppLanguage = 'fa' | 'en' | 'ps';

export type AccountType = 'personal' | 'business';

export type ReportStatus =
  | 'prepared'
  | 'opened_gmail'
  | 'confirmed_sent'
  | 'under_review'
  | 'resolved'
  | 'follow_up';

export type ActiveTab =
  | 'dashboard'
  | 'report-center'
  | 'tools'
  | 'history'
  | 'help'
  | 'admin';

export interface SupportCategory {
  id: string;
  slug: string;
  icon: string;
  sort_order: number;
  enabled: number;
  default_ban_type: string;
  recommended_channel: 'personal' | 'business' | 'general';
  title_fa: string;
  title_en: string;
  title_ps: string;
  description_fa: string;
  description_en: string;
  description_ps: string;
}

export interface ReportTemplate {
  id: string;
  category_id: string;
  name: string;
  language: AppLanguage;
  subject_template: string;
  body_template: string;
  account_type_scope: 'all' | 'personal' | 'business';
  is_default: number;
  updated_at?: string;
}

export interface SupportEmail {
  id: string;
  label: string;
  email: string;
  channel_type: 'personal' | 'business' | 'general';
  verified: number;
  is_default: number;
  notes: string;
  verified_at?: string | null;
}

export interface LanguageConfig {
  code: AppLanguage;
  name: string;
  native_name: string;
  dir: 'rtl' | 'ltr';
  enabled: number;
  is_default: number;
}

export interface Announcement {
  id: string;
  title_fa: string;
  title_en: string;
  title_ps: string;
  message_fa: string;
  message_en: string;
  message_ps: string;
  severity: 'info' | 'warning' | 'success';
  active: number;
  created_at?: string;
}

export interface BootstrapPayload {
  categories: SupportCategory[];
  templates: ReportTemplate[];
  verifiedEmails: SupportEmail[];
  languages: LanguageConfig[];
  announcements: Announcement[];
  content: Record<string, {fa: string; en: string; ps: string}>;
}

export interface SavedReport {
  id: string;
  categoryId: string;
  categoryTitle: string;
  phoneNumber: string;
  countryCode: string;
  accountType: AccountType;
  banType: string;
  explanation: string;
  optionalEmail: string;
  recipientEmail: string;
  recipientLabel: string;
  templateLanguage: AppLanguage;
  subject: string;
  body: string;
  status: ReportStatus;
  gmailOpenedAt?: string;
  confirmedSentAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminOverviewPayload {
  metrics: {
    totalReports: number;
    confirmedSent: number | null;
    openedGmail: number | null;
    preparedOnly: number | null;
  };
  byCategory: Array<{category_id: string; count: number}>;
  categories: SupportCategory[];
  templates: ReportTemplate[];
  emails: SupportEmail[];
  languages: LanguageConfig[];
  announcements: Announcement[];
  content: Array<{key: string; value_fa: string; value_en: string; value_ps: string; updated_at?: string}>;
  users: Array<{
    id: string;
    display_name: string;
    email: string;
    preferred_language: AppLanguage;
    status: string;
    notes: string;
    created_at: string;
  }>;
  logs: Array<{
    id: number;
    actor: string;
    action: string;
    target: string;
    details: string;
    created_at: string;
  }>;
}

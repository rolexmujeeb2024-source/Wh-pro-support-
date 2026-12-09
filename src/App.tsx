/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  BookOpen,
  FilePlus2,
  History,
  LayoutDashboard,
  ShieldCheck,
  SlidersHorizontal,
  Wrench,
} from 'lucide-react';
import {AdminPanelView} from './components/AdminPanelView';
import {DashboardView} from './components/DashboardView';
import {HelpCenterView} from './components/HelpCenterView';
import {HistoryTrackerView} from './components/HistoryTrackerView';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {ReportCenterView} from './components/ReportCenterView';
import {SplashScreen} from './components/SplashScreen';
import {ToolsView} from './components/ToolsView';
import {TRANSLATIONS} from './i18n/translations';
import type {
  ActiveTab,
  AppLanguage,
  BootstrapPayload,
  ReportStatus,
  SavedReport,
} from './types';

const STORAGE_KEYS = {
  lang: 'wa_support_pro_lang_v1',
  reports: 'wa_support_pro_reports_v1',
  bootstrapCache: 'wa_support_pro_bootstrap_v1',
};

const FALLBACK_BOOTSTRAP: BootstrapPayload = {
  categories: [
    {
      id: 'account-banned',
      slug: 'account-banned',
      icon: 'ShieldAlert',
      sort_order: 1,
      enabled: 1,
      default_ban_type: 'Standard Account Ban',
      recommended_channel: 'personal',
      title_fa: 'گزارش مسدود شدن حساب واتساپ',
      title_en: 'WhatsApp Account Banned Report',
      title_ps: 'د واټساپ حساب بندیدو راپور',
      description_fa: 'ارسال درخواست رسمی برای بررسی و رفع مسدودیت حساب واتساپ مسدود شده.',
      description_en: 'Submit a formal report requesting review of a banned WhatsApp account.',
      description_ps: 'د بند شوي واټساپ حساب د بیاکتنې او خلاصون لپاره رسمي راپور چمتو کړئ.',
    },
  ],
  templates: [
    {
      id: 'tpl-fallback',
      category_id: 'account-banned',
      name: 'Official Ban Review Request (English)',
      language: 'en',
      subject_template: 'Account Review Request — {{phone}} ({{accountType}})',
      body_template:
        'Dear WhatsApp Support Team,\n\nI respectfully request a review of my {{accountType}} WhatsApp account ({{phone}}).\n\n{{explanation}}\n\nBest regards,\n{{phone}}',
      account_type_scope: 'all',
      is_default: 1,
    },
  ],
  verifiedEmails: [
    {
      id: 'wa-messenger-official',
      label: 'WhatsApp Messenger Official Support',
      email: 'support@support.whatsapp.com',
      channel_type: 'personal',
      verified: 1,
      is_default: 1,
      notes: 'Primary verified support email.',
    },
  ],
  languages: [
    {code: 'fa', name: 'Dari Persian', native_name: 'دری', dir: 'rtl', enabled: 1, is_default: 1},
    {code: 'en', name: 'English', native_name: 'English', dir: 'ltr', enabled: 1, is_default: 0},
    {code: 'ps', name: 'Pashto', native_name: 'پښتو', dir: 'rtl', enabled: 1, is_default: 0},
  ],
  announcements: [],
  content: {},
};

function readLocalReports(): SavedReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.reports);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function readCachedBootstrap(): BootstrapPayload {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.bootstrapCache);
    if (!raw) return FALLBACK_BOOTSTRAP;
    const parsed = JSON.parse(raw) as BootstrapPayload;
    if (parsed && Array.isArray(parsed.categories) && parsed.categories.length > 0) {
      return parsed;
    }
    return FALLBACK_BOOTSTRAP;
  } catch {
    return FALLBACK_BOOTSTRAP;
  }
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<ActiveTab>('dashboard');

  const [lang, setLang] = useState<AppLanguage>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.lang);
      if (saved === 'fa' || saved === 'en' || saved === 'ps') return saved;
    } catch {
      // default Dari Persian
    }
    return 'fa';
  });

  const [bootstrap, setBootstrap] = useState<BootstrapPayload>(() => readCachedBootstrap());
  const [reports, setReports] = useState<SavedReport[]>(() => readLocalReports());

  // Cross-view composer state
  const [preselectedCategoryId, setPreselectedCategoryId] = useState<string | undefined>(undefined);
  const [preselectedPhone, setPreselectedPhone] = useState<{
    dialCode: string;
    rawNumber: string;
  } | null>(null);
  const [preselectedTemplateId, setPreselectedTemplateId] = useState<string | null>(null);
  const [editingReport, setEditingReport] = useState<SavedReport | null>(null);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  // Brief splash screen then open Dashboard directly (NO login screen)
  useEffect(() => {
    const timer = window.setTimeout(() => setShowSplash(false), 750);
    return () => window.clearTimeout(timer);
  }, []);

  // Sync RTL/LTR direction and persist language locally
  useEffect(() => {
    const isRtl = lang === 'fa' || lang === 'ps';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = lang === 'fa' ? 'fa-AF' : lang === 'ps' ? 'ps-AF' : 'en';
    try {
      localStorage.setItem(STORAGE_KEYS.lang, lang);
    } catch {
      // ignore storage quota
    }
  }, [lang]);

  // Persist user reports locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
    } catch {
      // ignore
    }
  }, [reports]);

  const fetchBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) return;
      const data = (await res.json()) as BootstrapPayload;
      if (data && Array.isArray(data.categories)) {
        setBootstrap(data);
        try {
          localStorage.setItem(STORAGE_KEYS.bootstrapCache, JSON.stringify(data));
        } catch {
          // ignore
        }
        // Apply admin-configured default language only if user hasn't chosen one yet
        const hasSavedLang = Boolean(localStorage.getItem(STORAGE_KEYS.lang));
        if (!hasSavedLang && Array.isArray(data.languages)) {
          const def = data.languages.find((l) => l.is_default === 1);
          if (def && (def.code === 'fa' || def.code === 'en' || def.code === 'ps')) {
            setLang(def.code);
          }
        }
      }
    } catch {
      // Keep cached bootstrap for offline PWA usage
    }
  }, []);

  useEffect(() => {
    void fetchBootstrap();
  }, [fetchBootstrap]);

  const syncMetricToServer = useCallback((report: SavedReport) => {
    const metricStatus =
      report.status === 'confirmed_sent' ||
      report.status === 'under_review' ||
      report.status === 'resolved'
        ? 'confirmed_sent'
        : report.status === 'opened_gmail'
          ? 'opened_gmail'
          : 'prepared';

    void fetch('/api/metrics/report', {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({
        clientReportId: report.id,
        categoryId: report.categoryId,
        accountType: report.accountType,
        banType: report.banType,
        templateLanguage: report.templateLanguage,
        status: metricStatus,
      }),
    }).catch(() => {
      // Offline mode: safely ignore analytics sync failure
    });
  }, []);

  const handleSaveReport = useCallback(
    (report: SavedReport) => {
      setReports((prev) => {
        const exists = prev.some((r) => r.id === report.id);
        if (exists) {
          return prev.map((r) => (r.id === report.id ? report : r));
        }
        return [report, ...prev];
      });
      syncMetricToServer(report);
    },
    [syncMetricToServer],
  );

  const handleUpdateReportStatus = useCallback(
    (reportId: string, status: ReportStatus) => {
      const now = new Date().toISOString();
      setReports((prev) =>
        prev.map((r) => {
          if (r.id !== reportId) return r;
          const updated: SavedReport = {
            ...r,
            status,
            confirmedSentAt: status === 'confirmed_sent' ? now : r.confirmedSentAt,
            updatedAt: now,
          };
          syncMetricToServer(updated);
          return updated;
        }),
      );
    },
    [syncMetricToServer],
  );

  const handleUpdateReportNotes = useCallback((reportId: string, notes: string) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId ? {...r, notes, updatedAt: new Date().toISOString()} : r,
      ),
    );
  }, []);

  const handleDeleteReport = useCallback((reportId: string) => {
    setReports((prev) => prev.filter((r) => r.id !== reportId));
  }, []);

  const t = TRANSLATIONS[lang];

  const enabledLanguages = useMemo(() => {
    if (bootstrap.languages && bootstrap.languages.length > 0) {
      return bootstrap.languages;
    }
    return FALLBACK_BOOTSTRAP.languages;
  }, [bootstrap.languages]);

  const complianceNotice =
    bootstrap.content?.compliance_notice?.[lang] ||
    bootstrap.content?.compliance_notice?.en ||
    t.dashboard.noLoginNoticeDesc;

  const helpIntro =
    bootstrap.content?.help_intro?.[lang] ||
    bootstrap.content?.help_intro?.en ||
    t.help.subtitle;

  const navItems: Array<{
    id: ActiveTab;
    label: string;
    icon: React.ComponentType<{className?: string}>;
  }> = [
    {id: 'dashboard', label: t.nav.dashboard, icon: LayoutDashboard},
    {id: 'report-center', label: t.nav.reportCenter, icon: FilePlus2},
    {id: 'tools', label: t.nav.tools, icon: Wrench},
    {id: 'history', label: t.nav.history, icon: History},
    {id: 'help', label: t.nav.help, icon: BookOpen},
    {id: 'admin', label: t.nav.admin, icon: SlidersHorizontal},
  ];

  const mobileNavItems = navItems.slice(0, 5);

  const currentTabTitle =
    navItems.find((item) => item.id === activeTab)?.label || t.nav.dashboard;

  return (
    <div className="min-h-screen bg-[#060b14] text-slate-100 overflow-x-clip">
      <AnimatePresence>
        {showSplash && <SplashScreen title={t.appName} subtitle={t.splashSubtitle} />}
      </AnimatePresence>

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 lg:start-0 border-e border-slate-800/90 bg-[#080f1d] z-30">
          <div className="flex h-16 items-center gap-3 px-5 border-b border-slate-800/80">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-950/60 text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <span className="font-display text-sm font-bold tracking-tight text-white whitespace-nowrap truncate">
              {t.appName}
            </span>
          </div>

          <nav className="flex-1 space-y-1 p-3 overflow-y-auto" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 text-sm font-medium transition-all duration-150 whitespace-nowrap ${
                    active
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 shadow-[0_0_16px_-6px_rgba(16,185,129,0.45)]'
                      : 'text-slate-400 hover:bg-slate-900/90 hover:text-slate-100 border border-transparent'
                  }`}
                >
                  <Icon
                    className={`h-4 w-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-500'}`}
                  />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Sidebar Footer: Language Switcher + PWA Install */}
          <div className="border-t border-slate-800/80 p-4 space-y-3">
            <div className="grid grid-cols-3 items-center gap-1 rounded-2xl bg-[#060b14] p-1 border border-slate-800/90 shadow-inner shadow-black/30">
              {enabledLanguages.map((l) => {
                const active = lang === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    className={`relative min-h-[34px] rounded-xl text-xs font-medium transition-colors duration-200 whitespace-nowrap ${
                      active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="desktop-lang-pill"
                        transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 shadow-sm shadow-emerald-950/60"
                      />
                    )}
                    <span className="relative z-10">{l.native_name}</span>
                  </button>
                );
              })}
            </div>
            <div className="flex justify-center">
              <PWAInstallButton t={t} />
            </div>
          </div>
        </aside>

        {/* Main Content Column */}
        <div className="flex flex-1 flex-col lg:ps-64 min-w-0">
          {/* Top Bar */}
          <header className="sticky top-0 z-20 flex h-[60px] lg:h-16 items-center justify-between gap-2.5 sm:gap-4 border-b border-slate-800/80 bg-[#060b14]/92 px-3.5 sm:px-6 lg:px-8 backdrop-blur-md">
            <div className="flex items-center gap-2.5 min-w-0 flex-1">
              <div className="flex lg:hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/20 via-emerald-950/70 to-slate-900 text-emerald-400 shadow-[0_0_16px_-4px_rgba(16,185,129,0.4)]">
                <ShieldCheck className="h-[18px] w-[18px]" />
              </div>
              <span className="font-display text-[13.5px] leading-snug sm:text-base font-semibold tracking-tight text-white line-clamp-2">
                {currentTabTitle}
              </span>
            </div>

            <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
              {/* Mobile Segmented Language Switcher with Sliding Indicator */}
              <div className="flex lg:hidden items-center gap-0.5 rounded-xl bg-[#0b1324] p-1 border border-slate-800/90 shadow-inner shadow-black/25">
                {enabledLanguages.map((l) => {
                  const active = lang === l.code;
                  return (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => setLang(l.code)}
                      className={`relative min-h-[30px] rounded-lg px-2.5 text-[11px] font-medium transition-colors duration-200 whitespace-nowrap ${
                        active ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="mobile-lang-pill"
                          transition={{duration: 0.24, ease: [0.16, 1, 0.3, 1]}}
                          className="absolute inset-0 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-500 shadow-sm shadow-emerald-950/60"
                        />
                      )}
                      <span className="relative z-10">{l.native_name}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setActiveTab('admin')}
                aria-current={activeTab === 'admin' ? 'page' : undefined}
                className={`lg:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-all duration-200 active:scale-95 ${
                  activeTab === 'admin'
                    ? 'border-emerald-400/60 bg-gradient-to-br from-emerald-500/25 via-emerald-600/20 to-emerald-950/80 text-emerald-300 ring-2 ring-emerald-500/25 shadow-[0_0_18px_-3px_rgba(16,185,129,0.65)]'
                    : 'border-slate-800 bg-[#0b1324] text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
                aria-label={t.nav.admin}
              >
                <SlidersHorizontal className="h-4 w-4" />
              </button>

              <div className="hidden lg:block">
                <PWAInstallButton t={t} />
              </div>

              {activeTab !== 'report-center' && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingReport(null);
                    setActiveTab('report-center');
                  }}
                  className="hidden sm:inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 text-xs font-semibold text-white shadow-md shadow-emerald-950/50 transition-all duration-200 hover:brightness-110 active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <FilePlus2 className="h-3.5 w-3.5" />
                  <span>{t.nav.newReport}</span>
                </button>
              )}
            </div>
          </header>

          {/* Main Workspace Viewport */}
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 pb-28 lg:pb-12">
            <motion.div
              key={activeTab}
              initial={{opacity: 0, y: 6}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
            >
              {activeTab === 'dashboard' && (
                <DashboardView
                  t={t}
                  lang={lang}
                  categories={bootstrap.categories}
                  verifiedEmails={bootstrap.verifiedEmails}
                  announcements={bootstrap.announcements}
                  reports={reports}
                  complianceNotice={complianceNotice}
                  onNavigate={setActiveTab}
                  onSelectCategory={(catId) => {
                    setEditingReport(null);
                    setPreselectedCategoryId(catId);
                    setActiveTab('report-center');
                  }}
                  onConfirmReportSent={(id) => {
                    handleUpdateReportStatus(id, 'confirmed_sent');
                    showToast(t.reportCenter.gmailModal.confirmedToast);
                  }}
                  onOpenReportInCenter={(rep) => {
                    setEditingReport(rep);
                    setActiveTab('report-center');
                  }}
                  onToast={showToast}
                />
              )}

              {activeTab === 'report-center' && (
                <ReportCenterView
                  t={t}
                  lang={lang}
                  categories={bootstrap.categories}
                  templates={bootstrap.templates}
                  verifiedEmails={bootstrap.verifiedEmails}
                  initialCategoryId={preselectedCategoryId}
                  initialPhone={preselectedPhone}
                  initialTemplateId={preselectedTemplateId}
                  editingReport={editingReport}
                  onSaveReport={handleSaveReport}
                  onConfirmSent={(id) => handleUpdateReportStatus(id, 'confirmed_sent')}
                  onClearEditing={() => {
                    setEditingReport(null);
                    setPreselectedTemplateId(null);
                  }}
                  onToast={showToast}
                />
              )}

              {activeTab === 'tools' && (
                <ToolsView
                  t={t}
                  lang={lang}
                  categories={bootstrap.categories}
                  templates={bootstrap.templates}
                  onUsePhoneInReport={(dialCode, rawNumber) => {
                    setEditingReport(null);
                    setPreselectedPhone({dialCode, rawNumber});
                    setActiveTab('report-center');
                  }}
                  onLoadTemplateInReport={(categoryId, templateId) => {
                    setEditingReport(null);
                    setPreselectedCategoryId(categoryId);
                    setPreselectedTemplateId(templateId);
                    setActiveTab('report-center');
                  }}
                  onToast={showToast}
                />
              )}

              {activeTab === 'history' && (
                <HistoryTrackerView
                  t={t}
                  lang={lang}
                  reports={reports}
                  onUpdateStatus={handleUpdateReportStatus}
                  onUpdateNotes={handleUpdateReportNotes}
                  onDeleteReport={handleDeleteReport}
                  onEditReport={(rep) => {
                    setEditingReport(rep);
                    setActiveTab('report-center');
                  }}
                  onCreateFirst={() => {
                    setEditingReport(null);
                    setActiveTab('report-center');
                  }}
                  onToast={showToast}
                />
              )}

              {activeTab === 'help' && (
                <HelpCenterView
                  t={t}
                  verifiedEmails={bootstrap.verifiedEmails}
                  helpIntro={helpIntro}
                  complianceNotice={complianceNotice}
                  onToast={showToast}
                />
              )}

              {activeTab === 'admin' && (
                <AdminPanelView
                  t={t}
                  lang={lang}
                  onBootstrapRefresh={fetchBootstrap}
                  onToast={showToast}
                />
              )}
            </motion.div>
          </main>
        </div>
      </div>

      {/* Mobile Fixed-Height Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 lg:hidden border-t border-slate-800/90 bg-[#070e1c]/95 backdrop-blur-lg shadow-[0_-10px_30px_-10px_rgba(0,0,0,0.8)] pb-safe"
      >
        <div className="grid h-[64px] grid-cols-5 items-center gap-0.5 px-1.5">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex h-[54px] flex-col items-center justify-center rounded-2xl px-1 transition-colors duration-200 active:scale-95 ${
                  active ? 'text-emerald-300' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {active && (
                  <>
                    <motion.span
                      layoutId="mobile-nav-pill"
                      transition={{duration: 0.26, ease: [0.16, 1, 0.3, 1]}}
                      className="absolute inset-0 rounded-2xl border border-emerald-500/25 bg-emerald-500/12 shadow-[0_0_18px_-6px_rgba(16,185,129,0.5)]"
                    />
                    <motion.span
                      layoutId="mobile-nav-indicator"
                      transition={{duration: 0.26, ease: [0.16, 1, 0.3, 1]}}
                      aria-hidden="true"
                      className="absolute top-0.5 h-0.5 w-7 rounded-full bg-emerald-400 shadow-[0_0_10px_2px_rgba(52,211,153,0.75)]"
                    />
                  </>
                )}
                <Icon
                  className={`relative z-10 h-[18px] w-[18px] shrink-0 transition-transform duration-200 ${
                    active ? 'text-emerald-400 scale-105' : 'text-slate-400'
                  }`}
                />
                <span className="relative z-10 mt-1 w-full text-center text-[9.5px] sm:text-[10px] font-medium leading-[1.15] line-clamp-2">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Offline PWA Banner */}
      <OfflineIndicator t={t} />

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 12}}
            transition={{duration: 0.16}}
            role="status"
            className="fixed bottom-20 lg:bottom-6 end-4 z-50 rounded-xl border border-emerald-500/40 bg-[#0b1324] px-4 py-3 text-xs font-medium text-emerald-200 shadow-2xl"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

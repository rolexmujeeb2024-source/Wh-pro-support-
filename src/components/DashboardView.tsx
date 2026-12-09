import React, {useEffect, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  FilePlus2,
  FileText,
  History,
  Info,
  MailCheck,
  Phone,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import {
  getLocalizedDescription,
  getLocalizedField,
  type TranslationDictionary,
} from '../i18n/translations';
import type {
  ActiveTab,
  Announcement,
  AppLanguage,
  SavedReport,
  SupportCategory,
  SupportEmail,
} from '../types';
import {CategoryIcon} from './CategoryIcon';
import {ReportDetailModal} from './ReportDetailModal';

interface DashboardViewProps {
  t: TranslationDictionary;
  lang: AppLanguage;
  categories: SupportCategory[];
  verifiedEmails: SupportEmail[];
  announcements: Announcement[];
  reports: SavedReport[];
  complianceNotice: string;
  onNavigate: (tab: ActiveTab) => void;
  onSelectCategory: (categoryId: string) => void;
  onConfirmReportSent: (reportId: string) => void;
  onOpenReportInCenter: (report: SavedReport) => void;
  onToast: (message: string) => void;
}

const AnimatedCount: React.FC<{value: number}> = ({value}) => {
  const prefersReducedMotion = useReducedMotion();
  const [displayValue, setDisplayValue] = useState<number>(prefersReducedMotion ? value : 0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setDisplayValue(value);
      return;
    }
    let frameId = 0;
    const duration = 340;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(value * eased));
      if (progress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };
    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [value, prefersReducedMotion]);

  return <>{displayValue}</>;
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  t,
  lang,
  categories,
  verifiedEmails,
  announcements,
  reports,
  complianceNotice,
  onNavigate,
  onSelectCategory,
  onConfirmReportSent,
  onOpenReportInCenter,
  onToast,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [viewingReport, setViewingReport] = useState<SavedReport | null>(null);
  const totalPrepared = reports.length;
  const confirmedSentCount = reports.filter(
    (r) =>
      r.status === 'confirmed_sent' ||
      r.status === 'under_review' ||
      r.status === 'resolved',
  ).length;
  const awaitingCount = reports.filter((r) => r.status === 'opened_gmail').length;
  const recentReports = reports.slice(0, 5);

  const getAnnText = (ann: Announcement) => ({
    title:
      lang === 'fa'
        ? ann.title_fa || ann.title_en
        : lang === 'ps'
          ? ann.title_ps || ann.title_en
          : ann.title_en,
    message:
      lang === 'fa'
        ? ann.message_fa || ann.message_en
        : lang === 'ps'
          ? ann.message_ps || ann.message_en
          : ann.message_en,
  });

  const fadeUp = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: {opacity: 0, y: 10},
          animate: {opacity: 1, y: 0},
          transition: {duration: 0.28, delay, ease: [0.16, 1, 0.3, 1] as const},
        };

  return (
    <div className="space-y-6 sm:space-y-8 overflow-x-clip">
      {/* Slim Info Banner (Active Admin Announcements) */}
      {announcements.length > 0 && (
        <motion.div {...fadeUp(0)} className="space-y-3">
          {announcements.map((ann) => {
            const text = getAnnText(ann);
            return (
              <div
                key={ann.id}
                className="flex items-start gap-3.5 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-emerald-950/45 via-[#0b1826] to-[#0a1222] px-4 py-3.5 shadow-md shadow-black/20"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 shadow-[0_0_16px_-4px_rgba(16,185,129,0.45)]">
                  <Info className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="text-[13.5px] font-semibold text-white leading-snug">
                    {text.title}
                  </p>
                  <p className="text-[12.5px] sm:text-[13px] text-slate-300/90 leading-[1.75]">
                    {text.message}
                  </p>
                </div>
              </div>
            );
          })}
        </motion.div>
      )}

      {/* Premium Hero Card */}
      <motion.section
        {...fadeUp(0.04)}
        className="relative overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-emerald-950/55 via-[#0d192e] to-[#08101e] p-5 sm:p-7 shadow-xl shadow-black/30"
      >
        {/* Soft radial emerald glow behind title */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 start-0 h-60 w-72 rounded-full bg-emerald-500/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 end-0 h-48 w-64 rounded-full bg-teal-500/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3.5 min-w-0">
            <h1 className="font-display text-xl sm:text-2xl font-bold tracking-tight text-white leading-[1.35]">
              {t.dashboard.heading}
            </h1>
            <p className="text-[13.5px] sm:text-[14px] text-slate-300/95 leading-[1.8]">
              {t.dashboard.subheading}
            </p>
            <div className="pt-0.5">
              <div className="inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-full border border-emerald-500/25 bg-[#07111f]/80 px-3.5 py-1.5 text-[11.5px] font-medium text-slate-300 backdrop-blur-sm">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                <span>{t.dashboard.noLoginNoticeTitle}</span>
                <span aria-hidden="true" className="text-slate-600">
                  ·
                </span>
                <span dir="ltr" className="font-mono-tabular text-emerald-300 break-all">
                  {verifiedEmails[0]?.email || 'support@support.whatsapp.com'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0 w-full lg:w-auto">
            <button
              type="button"
              onClick={() => onNavigate('report-center')}
              className="inline-flex h-[50px] w-full sm:w-auto items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-6 text-sm font-semibold text-white shadow-[0_10px_28px_-6px_rgba(16,185,129,0.5)] transition-all duration-200 hover:brightness-110 active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <FilePlus2 className="h-4 w-4 shrink-0" />
              <span>{t.dashboard.startReport}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('tools')}
              className="inline-flex h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0b1426]/90 px-5 text-sm font-medium text-slate-200 shadow-sm transition-all duration-200 hover:border-slate-600 hover:bg-slate-800/90 active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <Wrench className="h-4 w-4 shrink-0 text-emerald-400/90" />
              <span>{t.dashboard.openTools}</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* 2x2 Stats Cards Grid */}
      <motion.section
        {...fadeUp(0.08)}
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 items-stretch"
      >
        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] p-4 sm:p-5 shadow-lg shadow-black/20">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-slate-400 leading-snug line-clamp-2">
              {t.dashboard.totalPrepared}
            </p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/80 text-slate-200">
              <FileText className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-white">
            <AnimatedCount value={totalPrepared} />
          </p>
        </div>

        <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-500/20 bg-gradient-to-b from-[#0f1d2b] to-[#0a1120] p-4 sm:p-5 shadow-lg shadow-black/20">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-slate-400 leading-snug line-clamp-2">
              {t.dashboard.reportsSentConfirmed}
            </p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400 shadow-[0_0_14px_-4px_rgba(16,185,129,0.45)]">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-emerald-400">
            <AnimatedCount value={confirmedSentCount} />
          </p>
        </div>

        <div className="flex h-full flex-col justify-between rounded-2xl border border-amber-500/20 bg-gradient-to-b from-[#171928] to-[#0a1120] p-4 sm:p-5 shadow-lg shadow-black/20">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-slate-400 leading-snug line-clamp-2">
              {t.dashboard.awaitingConfirmation}
            </p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400 shadow-[0_0_14px_-4px_rgba(245,158,11,0.35)]">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-amber-400">
            <AnimatedCount value={awaitingCount} />
          </p>
        </div>

        <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] p-4 sm:p-5 shadow-lg shadow-black/20">
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs font-medium text-slate-400 leading-snug line-clamp-2">
              {t.dashboard.verifiedChannels}
            </p>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/80 text-emerald-300">
              <MailCheck className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 font-mono-tabular text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
            <AnimatedCount value={verifiedEmails.length} />
          </p>
        </div>
      </motion.section>

      {/* Compact Horizontal Report & Unban Categories Grid */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-[15px] sm:text-base font-bold text-white leading-snug min-w-0">
            {t.dashboard.reportCategories}
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('report-center')}
            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/12 px-3 py-1.5 text-[11.5px] font-semibold text-emerald-300 transition-all duration-200 hover:bg-emerald-500/20 active:scale-95 whitespace-nowrap shrink-0"
          >
            <span>{t.nav.reportCenter}</span>
            <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((cat, idx) => (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              initial={prefersReducedMotion ? undefined : {opacity: 0, y: 10}}
              animate={prefersReducedMotion ? undefined : {opacity: 1, y: 0}}
              transition={
                prefersReducedMotion
                  ? undefined
                  : {
                      duration: 0.24,
                      delay: Math.min(idx * 0.03, 0.24),
                      ease: [0.16, 1, 0.3, 1],
                    }
              }
              className="group flex w-full items-center gap-3.5 rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] px-4 py-3.5 text-start shadow-md shadow-black/20 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-500/50 hover:shadow-[0_0_24px_-6px_rgba(16,185,129,0.4)] active:scale-[0.985]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 via-emerald-950/60 to-[#081520] text-emerald-300 shadow-[0_0_16px_-4px_rgba(16,185,129,0.45)] transition-transform duration-200 group-hover:scale-105">
                <CategoryIcon name={cat.icon} className="h-5 w-5" />
              </div>

              <div className="min-w-0 flex-1 space-y-0.5">
                <h3 className="text-[14px] sm:text-[15px] font-semibold text-white leading-snug truncate">
                  {getLocalizedField(cat, lang)}
                </h3>
                <p className="text-[12.5px] text-slate-400 leading-relaxed line-clamp-1">
                  {getLocalizedDescription(cat, lang)}
                </p>
              </div>

              <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 rtl:rotate-180 transition-all duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-emerald-400" />
            </motion.button>
          ))}
        </div>
      </section>

      {/* Lower Split: Recent Activities + Quick Access & Support Center */}
      <motion.div
        {...fadeUp(0.14)}
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        {/* Recent Activities Card */}
        <section className="lg:col-span-2 rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] p-5 sm:p-6 shadow-xl shadow-black/25">
          <div className="flex items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <h2 className="font-display text-base font-semibold text-white">
              {t.dashboard.recentActivities}
            </h2>
            {reports.length > 0 && (
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20 transition-colors whitespace-nowrap shrink-0"
              >
                {t.dashboard.viewAllHistory}
              </button>
            )}
          </div>

          {recentReports.length === 0 ? (
            <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700/80 bg-[#070e1c]/70 px-5 py-9 sm:py-11 text-center shadow-[inset_0_0_40px_-18px_rgba(16,185,129,0.22)]">
              {/* Illustration-style SVG badge */}
              <div className="relative mb-4 flex h-16 w-16 items-center justify-center">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl bg-emerald-500/15 blur-xl"
                />
                <svg
                  viewBox="0 0 64 64"
                  fill="none"
                  className="relative h-16 w-16"
                  aria-hidden="true"
                >
                  <rect
                    x="4"
                    y="4"
                    width="56"
                    height="56"
                    rx="16"
                    fill="#0c182c"
                    stroke="#10b981"
                    strokeOpacity="0.32"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="18"
                    y="15"
                    width="24"
                    height="32"
                    rx="5"
                    fill="#071120"
                    stroke="#34d399"
                    strokeOpacity="0.55"
                    strokeWidth="1.5"
                  />
                  <line
                    x1="23"
                    y1="24"
                    x2="37"
                    y2="24"
                    stroke="#64748b"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="23"
                    y1="30"
                    x2="34"
                    y2="30"
                    stroke="#475569"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <line
                    x1="23"
                    y1="36"
                    x2="31"
                    y2="36"
                    stroke="#475569"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="43" cy="43" r="10" fill="#064e3b" stroke="#34d399" strokeWidth="1.5" />
                  <path
                    d="M43 39V47M39 43H47"
                    stroke="#6ee7b7"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
              <p className="text-base font-semibold text-white">{t.dashboard.noActivitiesTitle}</p>
              <p className="mx-auto mt-1.5 max-w-md text-[13px] text-slate-400 leading-[1.75]">
                {t.dashboard.noActivitiesDesc}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('report-center')}
                className="mt-5 inline-flex h-[44px] items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-5 text-xs sm:text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(16,185,129,0.5)] transition-all duration-200 hover:brightness-110 active:scale-[0.98] whitespace-nowrap"
              >
                <FilePlus2 className="h-4 w-4" />
                <span>{t.dashboard.createFirstReport}</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-800/70">
              {recentReports.map((rep) => (
                <div
                  key={rep.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <button
                      type="button"
                      onClick={() => setViewingReport(rep)}
                      className="text-start text-sm font-semibold text-white hover:text-emerald-400 transition-colors"
                    >
                      {rep.categoryTitle}
                    </button>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400">
                      <span dir="ltr" className="font-mono-tabular text-slate-200">
                        {rep.phoneNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{t.history.statusLabels[rep.status]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(rep.updatedAt).toLocaleDateString(
                          lang === 'en' ? 'en-US' : 'fa-AF',
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {rep.status === 'opened_gmail' && (
                      <button
                        type="button"
                        onClick={() => onConfirmReportSent(rep.id)}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-600/20 border border-emerald-500/40 px-3 py-1.5 text-xs font-medium text-emerald-300 transition-all hover:bg-emerald-600/30 active:scale-95 whitespace-nowrap shrink-0"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{t.dashboard.confirmSentAction}</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onOpenReportInCenter(rep)}
                      className="inline-flex min-h-[38px] items-center rounded-xl border border-slate-700/80 bg-[#0c162b] px-3 py-1.5 text-xs font-medium text-slate-200 transition-all hover:bg-slate-800 active:scale-95 whitespace-nowrap shrink-0"
                    >
                      {t.history.editInCenter}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quick Access Card + Account Support Center */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] p-5 sm:p-6 shadow-xl shadow-black/25 space-y-3">
            <h2 className="font-display text-base font-semibold text-white">
              {t.dashboard.quickAccessTools}
            </h2>
            <div className="divide-y divide-slate-800/70">
              <button
                type="button"
                onClick={() => onNavigate('tools')}
                className="group flex w-full min-h-[56px] items-center justify-between gap-3 py-2.5 text-start transition-all duration-150 active:scale-[0.99]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/18 to-emerald-950/50 text-emerald-300 shadow-[0_0_12px_-4px_rgba(16,185,129,0.4)]">
                    <Phone className="h-4 w-4" />
                  </span>
                  <span className="text-[13.5px] font-medium text-slate-200 group-hover:text-emerald-300 transition-colors leading-snug">
                    {t.tools.phoneFormatterTitle}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 rtl:rotate-180 transition-all duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="group flex w-full min-h-[56px] items-center justify-between gap-3 py-2.5 text-start transition-all duration-150 active:scale-[0.99]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/18 to-emerald-950/50 text-emerald-300 shadow-[0_0_12px_-4px_rgba(16,185,129,0.4)]">
                    <History className="h-4 w-4" />
                  </span>
                  <span className="text-[13.5px] font-medium text-slate-200 group-hover:text-emerald-300 transition-colors leading-snug">
                    {t.nav.history}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 rtl:rotate-180 transition-all duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-emerald-400" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('help')}
                className="group flex w-full min-h-[56px] items-center justify-between gap-3 py-2.5 text-start transition-all duration-150 active:scale-[0.99]"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-gradient-to-br from-emerald-500/18 to-emerald-950/50 text-emerald-300 shadow-[0_0_12px_-4px_rgba(16,185,129,0.4)]">
                    <BookOpen className="h-4 w-4" />
                  </span>
                  <span className="text-[13.5px] font-medium text-slate-200 group-hover:text-emerald-300 transition-colors leading-snug">
                    {t.dashboard.helpAndInstructions}
                  </span>
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 rtl:rotate-180 transition-all duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5 group-hover:text-emerald-400" />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] p-5 sm:p-6 shadow-xl shadow-black/25 space-y-3.5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-emerald-950/60 text-emerald-300 shadow-[0_0_14px_-4px_rgba(16,185,129,0.45)]">
                <MailCheck className="h-4 w-4" />
              </span>
              <h2 className="font-display text-base font-semibold text-white">
                {t.dashboard.supportCenterTitle}
              </h2>
            </div>
            <p className="text-[12.5px] text-slate-400 leading-[1.75]">
              {t.dashboard.supportCenterDesc}
            </p>
            <div className="space-y-1.5 pt-1 text-xs text-slate-300">
              {verifiedEmails.slice(0, 3).map((em) => (
                <div
                  key={em.id}
                  className="flex items-center justify-between gap-2 border-t border-slate-800/70 pt-2.5"
                >
                  <span className="truncate text-slate-400">{em.label}</span>
                  <span dir="ltr" className="font-mono-tabular text-emerald-400 shrink-0">
                    {em.email}
                  </span>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('help')}
              className="mt-2 inline-flex min-h-[42px] w-full items-center justify-center rounded-xl border border-slate-700/80 bg-[#0c162b] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-all duration-200 hover:border-slate-600 hover:bg-slate-800 active:scale-[0.98]"
            >
              {t.dashboard.openGuide}
            </button>
          </div>
        </aside>
      </motion.div>

      {/* Transparency & Official Channel Notice */}
      <motion.section
        {...fadeUp(0.18)}
        className="rounded-2xl border border-slate-800/80 bg-[#080f1d]/90 px-5 py-4"
      >
        <div className="flex items-start gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-400">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div className="space-y-1 min-w-0">
            <p className="text-xs font-semibold text-slate-200">{t.dashboard.noLoginNoticeTitle}</p>
            <p className="text-xs text-slate-400 leading-[1.75]">{complianceNotice}</p>
          </div>
        </div>
      </motion.section>

      {viewingReport && (
        <ReportDetailModal
          report={viewingReport}
          t={t}
          lang={lang}
          onClose={() => setViewingReport(null)}
          onEdit={onOpenReportInCenter}
          onToast={onToast}
        />
      )}
    </div>
  );
};

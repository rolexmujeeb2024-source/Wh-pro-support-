import React from 'react';
import {motion} from 'motion/react';
import {Copy, Edit3, FileDown, Mail, X} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import type {AppLanguage, SavedReport} from '../types';
import {exportReportToPdf} from '../utils/pdfExport';

interface ReportDetailModalProps {
  report: SavedReport;
  t: TranslationDictionary;
  lang: AppLanguage;
  onClose: () => void;
  onEdit: (report: SavedReport) => void;
  onReopenGmail?: (report: SavedReport) => void;
  onToast: (message: string) => void;
}

export const ReportDetailModal: React.FC<ReportDetailModalProps> = ({
  report,
  t,
  lang,
  onClose,
  onEdit,
  onReopenGmail,
  onToast,
}) => {
  const handleDownloadPdf = () => {
    exportReportToPdf({
      reportId: report.id,
      categoryTitle: report.categoryTitle,
      phoneNumber: report.phoneNumber,
      accountType:
        report.accountType === 'business' ? 'WhatsApp Business' : 'Personal WhatsApp',
      banType: report.banType,
      recipientEmail: report.recipientEmail,
      optionalEmail: report.optionalEmail,
      subject: report.subject,
      body: report.body,
      notes: report.notes,
      statusLabel: t.history.statusLabels[report.status],
      templateLanguage: report.templateLanguage,
      createdAt: report.createdAt,
    });
    onToast(t.reportCenter.pdfExportedToast);
  };

  const handleCopy = async () => {
    const full = `To: ${report.recipientEmail}\nSubject: ${report.subject}\n\n${report.body}`;
    try {
      await navigator.clipboard.writeText(full);
    } catch {
      // ignore clipboard fallback
    }
    onToast(t.reportCenter.copiedToast);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-detail-title"
    >
      <motion.div
        initial={{opacity: 0, scale: 0.97, y: 8}}
        animate={{opacity: 1, scale: 1, y: 0}}
        transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-700/90 bg-gradient-to-b from-[#0f1a30] to-[#0a1222] shadow-2xl shadow-black/60"
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-800/90 bg-[#091224]/90 px-5 py-4 sm:px-6">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium text-emerald-400">
              {t.history.reportDetailTitle}
            </p>
            <h2
              id="report-detail-title"
              className="font-display text-base sm:text-lg font-bold text-white leading-snug"
            >
              {report.categoryTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.pwa.close}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Report Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6 space-y-5">
          {/* Structured Metadata Grid */}
          <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2 rounded-2xl border border-slate-800/90 bg-[#070d1a] p-4 text-xs">
            <div>
              <dt className="text-slate-400">{t.reportCenter.phoneNumber}</dt>
              <dd dir="ltr" className="mt-0.5 font-mono-tabular font-semibold text-white">
                {report.phoneNumber || '—'}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">{t.reportCenter.accountType}</dt>
              <dd className="mt-0.5 font-medium text-slate-200">
                {report.accountType === 'business'
                  ? t.reportCenter.businessAccount
                  : t.reportCenter.personalAccount}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">{t.reportCenter.banType}</dt>
              <dd className="mt-0.5 font-medium text-slate-200">{report.banType}</dd>
            </div>
            <div>
              <dt className="text-slate-400">{t.history.manualStatus}</dt>
              <dd className="mt-0.5 font-semibold text-emerald-400">
                {t.history.statusLabels[report.status]}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-400">{t.reportCenter.verifiedRecipient}</dt>
              <dd dir="ltr" className="mt-0.5 font-mono-tabular text-emerald-300 break-all">
                {report.recipientEmail}
              </dd>
            </div>
            {report.optionalEmail && (
              <div>
                <dt className="text-slate-400">{t.reportCenter.optionalEmail}</dt>
                <dd dir="ltr" className="mt-0.5 font-mono-tabular text-slate-200 break-all">
                  {report.optionalEmail}
                </dd>
              </div>
            )}
            <div>
              <dt className="text-slate-400">{t.history.createdAtLabel}</dt>
              <dd className="mt-0.5 tabular-nums text-slate-300">
                {new Date(report.createdAt).toLocaleString(lang === 'en' ? 'en-US' : 'fa-AF')}
              </dd>
            </div>
            <div>
              <dt className="text-slate-400">{t.history.referenceId}</dt>
              <dd dir="ltr" className="mt-0.5 font-mono-tabular text-slate-400">
                {report.id}
              </dd>
            </div>
          </dl>

          {/* Subject */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-400">{t.reportCenter.emailSubject}</p>
            <p
              dir={report.templateLanguage === 'en' ? 'ltr' : 'rtl'}
              className="rounded-xl border border-slate-800/80 bg-[#070d1a] px-4 py-3 text-sm font-semibold text-white"
            >
              {report.subject}
            </p>
          </div>

          {/* Complete Message Body */}
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-400">{t.reportCenter.emailBody}</p>
            <div
              dir={report.templateLanguage === 'en' ? 'ltr' : 'rtl'}
              className="rounded-2xl border border-slate-800/80 bg-[#070d1a] p-4 sm:p-5 text-[14px] text-slate-100 leading-[1.8] whitespace-pre-wrap"
            >
              {report.body}
            </div>
          </div>

          {/* Optional Tracking Notes */}
          {report.notes?.trim() && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold text-slate-400">{t.history.notesLabel}</p>
              <p className="rounded-xl border border-slate-800/80 bg-[#070d1a] px-4 py-3 text-xs sm:text-sm text-slate-300 leading-relaxed">
                {report.notes}
              </p>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-col gap-2.5 border-t border-slate-800/90 bg-[#091224]/90 px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="flex h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-5 text-sm font-semibold text-white shadow-[0_8px_24px_-6px_rgba(16,185,129,0.5)] transition-all duration-200 hover:brightness-110 active:scale-[0.985]"
          >
            <FileDown className="h-4 w-4 shrink-0" />
            <span>{t.history.exportPdf}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {onReopenGmail && (
              <button
                type="button"
                onClick={() => onReopenGmail(report)}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/12 px-3 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20 whitespace-nowrap"
              >
                <Mail className="h-3.5 w-3.5 shrink-0" />
                <span>{t.history.reopenGmail}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0c162b] px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              <Copy className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{t.history.copyText}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(report);
              }}
              className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0c162b] px-3 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 whitespace-nowrap"
            >
              <Edit3 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
              <span>{t.history.editInCenter}</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

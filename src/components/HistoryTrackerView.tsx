import React, {useMemo, useState} from 'react';
import {
  CheckCircle2,
  Copy,
  Edit3,
  Eye,
  FileDown,
  Mail,
  Search,
  Trash2,
} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import type {AppLanguage, ReportStatus, SavedReport} from '../types';
import {launchGmailCompose} from '../utils/gmailLauncher';
import {exportReportToPdf} from '../utils/pdfExport';
import {ReportDetailModal} from './ReportDetailModal';

interface HistoryTrackerViewProps {
  t: TranslationDictionary;
  lang: AppLanguage;
  reports: SavedReport[];
  onUpdateStatus: (reportId: string, status: ReportStatus) => void;
  onUpdateNotes: (reportId: string, notes: string) => void;
  onDeleteReport: (reportId: string) => void;
  onEditReport: (report: SavedReport) => void;
  onCreateFirst: () => void;
  onToast: (message: string) => void;
}

const ALL_STATUSES: ReportStatus[] = [
  'prepared',
  'opened_gmail',
  'confirmed_sent',
  'under_review',
  'resolved',
  'follow_up',
];

export const HistoryTrackerView: React.FC<HistoryTrackerViewProps> = ({
  t,
  lang,
  reports,
  onUpdateStatus,
  onUpdateNotes,
  onDeleteReport,
  onEditReport,
  onCreateFirst,
  onToast,
}) => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ReportStatus>('all');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [viewingReport, setViewingReport] = useState<SavedReport | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports.filter((r) => {
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.phoneNumber.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.categoryTitle.toLowerCase().includes(q) ||
        r.recipientEmail.toLowerCase().includes(q)
      );
    });
  }, [reports, query, statusFilter]);

  const handleCopy = async (r: SavedReport) => {
    const full = `To: ${r.recipientEmail}\nSubject: ${r.subject}\n\n${r.body}`;
    try {
      await navigator.clipboard.writeText(full);
    } catch {
      // ignore clipboard fallback
    }
    onToast(t.reportCenter.copiedToast);
  };

  const handleReopenGmail = async (r: SavedReport) => {
    if (r.status === 'prepared') {
      onUpdateStatus(r.id, 'opened_gmail');
    }
    await launchGmailCompose({
      to: r.recipientEmail,
      subject: r.subject,
      body: r.body,
    });
  };

  const getStatusTextColor = (status: ReportStatus) => {
    switch (status) {
      case 'confirmed_sent':
      case 'resolved':
        return 'text-emerald-400';
      case 'opened_gmail':
      case 'under_review':
        return 'text-amber-400';
      case 'follow_up':
        return 'text-rose-400';
      default:
        return 'text-slate-400';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white">
          {t.history.title}
        </h1>
        <p className="mt-1 text-sm text-slate-400">{t.history.subtitle}</p>
      </div>

      {/* Search & Status Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute start-3.5 top-3 h-4 w-4 text-slate-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.history.searchPlaceholder}
            className="h-10 w-full rounded-xl border border-slate-800 bg-[#0b1324] ps-10 pe-4 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | ReportStatus)}
          className="h-10 rounded-xl border border-slate-800 bg-[#0b1324] px-3.5 text-xs sm:text-sm text-slate-200 focus:border-emerald-500 focus:outline-none"
        >
          <option value="all">{t.history.filterAll}</option>
          {ALL_STATUSES.map((st) => (
            <option key={st} value={st}>
              {t.history.statusLabels[st]}
            </option>
          ))}
        </select>
      </div>

      <p className="text-xs text-slate-400">{t.history.statusHelp}</p>

      {/* Report List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-800/90 bg-[#0b1324] px-6 py-14 text-center">
          <p className="text-base font-semibold text-white">{t.history.emptyTitle}</p>
          <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-400 leading-relaxed">
            {t.history.emptyDesc}
          </p>
          <button
            type="button"
            onClick={onCreateFirst}
            className="mt-5 inline-flex min-h-[44px] items-center rounded-xl bg-emerald-600 px-5 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-500"
          >
            {t.dashboard.createFirstReport}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((rep) => {
            const currentNote = draftNotes[rep.id] ?? rep.notes ?? '';
            return (
              <article
                key={rep.id}
                className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between border-b border-slate-800/80 pb-4">
                  <div className="space-y-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => setViewingReport(rep)}
                      className="text-start text-base font-semibold text-white transition-colors hover:text-emerald-400"
                    >
                      {rep.categoryTitle}
                    </button>
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                      <span dir="ltr" className="font-mono-tabular text-slate-200">
                        {rep.phoneNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span dir="ltr" className="font-mono-tabular text-slate-400">
                        {rep.recipientEmail}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-medium ${getStatusTextColor(rep.status)}`}>
                        {t.history.statusLabels[rep.status]}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {new Date(rep.updatedAt).toLocaleString(
                          lang === 'en' ? 'en-US' : 'fa-AF',
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Manual Status Selector */}
                  <div className="flex items-center gap-2 shrink-0">
                    <select
                      aria-label={t.history.manualStatus}
                      value={rep.status}
                      onChange={(e) => onUpdateStatus(rep.id, e.target.value as ReportStatus)}
                      className="h-9 rounded-lg border border-slate-700 bg-slate-950 px-2.5 text-xs text-white focus:border-emerald-500 focus:outline-none"
                    >
                      {ALL_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {t.history.statusLabels[st]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Subject & Body Preview */}
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-300">{rep.subject}</p>
                  <p
                    dir={rep.templateLanguage === 'en' ? 'ltr' : 'rtl'}
                    className="text-xs text-slate-400 line-clamp-3 leading-relaxed whitespace-pre-line"
                  >
                    {rep.body}
                  </p>
                </div>

                {/* Manual Notes Row */}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={currentNote}
                    onChange={(e) =>
                      setDraftNotes((prev) => ({...prev, [rep.id]: e.target.value}))
                    }
                    placeholder={t.history.notesPlaceholder}
                    className="h-9 flex-1 rounded-lg border border-slate-800 bg-slate-950 px-3 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                  />
                  {currentNote !== (rep.notes || '') && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateNotes(rep.id, currentNote);
                        onToast(t.admin.common.savedSuccess);
                      }}
                      className="h-9 rounded-lg bg-slate-800 px-3 text-xs font-medium text-emerald-300 hover:bg-slate-700 whitespace-nowrap"
                    >
                      {t.history.saveNote}
                    </button>
                  )}
                </div>

                {/* Action Row */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800/70">
                  <button
                    type="button"
                    onClick={() => void handleReopenGmail(rep)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white hover:bg-emerald-500 whitespace-nowrap"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{t.history.reopenGmail}</span>
                  </button>

                  {rep.status === 'opened_gmail' && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateStatus(rep.id, 'confirmed_sent');
                        onToast(t.reportCenter.gmailModal.confirmedToast);
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 text-xs font-medium text-emerald-300 hover:bg-emerald-500/25 whitespace-nowrap"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>{t.history.confirmSent}</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setViewingReport(rep)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Eye className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{t.history.viewReport}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onEditReport(rep)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-slate-400" />
                    <span>{t.history.editInCenter}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopy(rep)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5 text-slate-400" />
                    <span>{t.history.copyText}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      exportReportToPdf({
                        reportId: rep.id,
                        categoryTitle: rep.categoryTitle,
                        phoneNumber: rep.phoneNumber,
                        accountType:
                          rep.accountType === 'business' ? 'WhatsApp Business' : 'Personal WhatsApp',
                        banType: rep.banType,
                        recipientEmail: rep.recipientEmail,
                        optionalEmail: rep.optionalEmail,
                        subject: rep.subject,
                        body: rep.body,
                        notes: rep.notes,
                        statusLabel: t.history.statusLabels[rep.status],
                        templateLanguage: rep.templateLanguage,
                        createdAt: rep.createdAt,
                      });
                      onToast(t.reportCenter.pdfExportedToast);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap"
                  >
                    <FileDown className="h-3.5 w-3.5 text-emerald-400" />
                    <span>{t.history.exportPdf}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onDeleteReport(rep.id)}
                    className="ms-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-800 px-3 text-xs font-medium text-rose-400 hover:bg-rose-950/40 whitespace-nowrap"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>{t.history.deleteReport}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {viewingReport && (
        <ReportDetailModal
          report={viewingReport}
          t={t}
          lang={lang}
          onClose={() => setViewingReport(null)}
          onEdit={onEditReport}
          onReopenGmail={(rep) => void handleReopenGmail(rep)}
          onToast={onToast}
        />
      )}
    </div>
  );
};

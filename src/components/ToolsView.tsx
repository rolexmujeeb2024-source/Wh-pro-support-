import React, {useMemo, useState} from 'react';
import {ArrowUpRight, Check, Copy, FileText, Phone} from 'lucide-react';
import {COUNTRY_CODES} from '../data/countries';
import {getLocalizedField, type TranslationDictionary} from '../i18n/translations';
import type {AppLanguage, ReportTemplate, SupportCategory} from '../types';
import {formatInternationalPhone} from '../utils/phoneFormatter';

interface ToolsViewProps {
  t: TranslationDictionary;
  lang: AppLanguage;
  categories: SupportCategory[];
  templates: ReportTemplate[];
  onUsePhoneInReport: (dialCode: string, rawNumber: string) => void;
  onLoadTemplateInReport: (categoryId: string, templateId: string) => void;
  onToast: (message: string) => void;
}

export const ToolsView: React.FC<ToolsViewProps> = ({
  t,
  lang,
  categories,
  templates,
  onUsePhoneInReport,
  onLoadTemplateInReport,
  onToast,
}) => {
  const [dialCode, setDialCode] = useState('+93');
  const [rawInput, setRawInput] = useState('');
  const [langFilter, setLangFilter] = useState<'all' | AppLanguage>('all');

  // Quick case summary generator state
  const [summaryPhone, setSummaryPhone] = useState('');
  const [summaryDevice, setSummaryDevice] = useState('Android');
  const [summaryApp, setSummaryApp] = useState('Official WhatsApp Messenger');

  const formatted = useMemo(() => formatInternationalPhone(dialCode, rawInput), [dialCode, rawInput]);

  const filteredTemplates = useMemo(() => {
    if (langFilter === 'all') return templates;
    return templates.filter((tpl) => tpl.language === langFilter);
  }, [templates, langFilter]);

  const copyText = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      onToast(t.reportCenter.copiedToast);
    } catch {
      onToast(t.reportCenter.copiedToast);
    }
  };

  const quickSummaryText = `WhatsApp Case Metadata Summary:\n- International Number: ${summaryPhone || formatted.e164 || '+93...'}\n- Device Platform: ${summaryDevice}\n- App Edition: ${summaryApp}\n- App Source: Official App Store / Google Play\n- Date: ${new Date().toISOString().slice(0, 10)}`;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white">
          {t.tools.title}
        </h1>
        <p className="mt-1 text-sm text-slate-400">{t.tools.subtitle}</p>
      </div>

      {/* Row 1: Phone Formatter + Quick Case Summary */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* International Phone Number Formatter */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-emerald-400">
              <Phone className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                {t.tools.phoneFormatterTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">{t.tools.phoneFormatterDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5" dir="ltr">
            <select
              value={dialCode}
              onChange={(e) => setDialCode(e.target.value)}
              className="h-11 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-mono-tabular text-white focus:border-emerald-500 focus:outline-none"
            >
              {COUNTRY_CODES.map((c) => (
                <option key={c.iso} value={c.dial}>
                  {c.iso} {c.dial} — {c.name_en}
                </option>
              ))}
            </select>
            <input
              type="tel"
              value={rawInput}
              onChange={(e) => setRawInput(e.target.value)}
              placeholder={t.tools.enterRawPhone}
              className="sm:col-span-2 h-11 rounded-xl border border-slate-700 bg-slate-950 px-3.5 text-sm font-mono-tabular text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <div className="space-y-3 border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-400">{t.tools.e164Output}</p>
                <p dir="ltr" className="mt-0.5 font-mono-tabular text-base font-semibold text-white">
                  {formatted.e164 || '—'}
                </p>
              </div>
              {formatted.e164 && (
                <button
                  type="button"
                  onClick={() => void copyText(formatted.e164)}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs text-slate-200 hover:bg-slate-800"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{t.history.copyText}</span>
                </button>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-400">{t.tools.readableOutput}</p>
                <p dir="ltr" className="mt-0.5 font-mono-tabular text-sm text-slate-300">
                  {formatted.formatted || '—'}
                </p>
              </div>
              {rawInput.trim() && (
                <span
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    formatted.isValid ? 'text-emerald-400' : 'text-amber-400'
                  }`}
                >
                  {formatted.isValid && <Check className="h-3.5 w-3.5" />}
                  <span>
                    {formatted.isValid
                      ? t.reportCenter.validInternational
                      : formatted.errorKey
                        ? t.reportCenter.errors[formatted.errorKey]
                        : ''}
                  </span>
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={!formatted.nationalDigits}
              onClick={() => onUsePhoneInReport(dialCode, formatted.nationalDigits)}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 text-xs sm:text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <span>{t.tools.useInReport}</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Quick Report Text Summary Generator */}
        <section className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6 space-y-5">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-emerald-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-white">
                {t.tools.quickTextGenTitle}
              </h2>
              <p className="mt-0.5 text-xs text-slate-400">{t.tools.quickTextGenDesc}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              dir="ltr"
              value={summaryPhone}
              onChange={(e) => setSummaryPhone(e.target.value)}
              placeholder="+93 70 123 4567"
              className="h-10 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs font-mono-tabular text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
            />
            <select
              value={summaryDevice}
              onChange={(e) => setSummaryDevice(e.target.value)}
              className="h-10 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="Android">Android</option>
              <option value="iOS (iPhone)">iOS (iPhone)</option>
              <option value="WhatsApp Web / Desktop">Desktop / Web</option>
            </select>
            <select
              value={summaryApp}
              onChange={(e) => setSummaryApp(e.target.value)}
              className="h-10 rounded-xl border border-slate-700 bg-slate-950 px-3 text-xs text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="Official WhatsApp Messenger">WhatsApp Messenger</option>
              <option value="Official WhatsApp Business">WhatsApp Business</option>
            </select>
          </div>

          <pre
            dir="ltr"
            className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono-tabular text-xs text-slate-300 leading-relaxed whitespace-pre-wrap"
          >
            {quickSummaryText}
          </pre>

          <button
            type="button"
            onClick={() => void copyText(quickSummaryText)}
            className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 transition-colors"
          >
            <Copy className="h-4 w-4 text-emerald-400" />
            <span>{t.tools.generateQuickSummary}</span>
          </button>
        </section>
      </div>

      {/* Multi-Language Email Template Library */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6 space-y-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              {t.tools.templateGenTitle}
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">{t.tools.templateGenDesc}</p>
          </div>
          <div className="flex items-center gap-1 rounded-xl bg-slate-950 p-1 border border-slate-800 shrink-0">
            {(['all', 'en', 'fa', 'ps'] as const).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => setLangFilter(code)}
                className={`min-h-[34px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap ${
                  langFilter === code
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {code === 'all'
                  ? t.tools.allLanguages
                  : code === 'en'
                    ? 'English'
                    : code === 'fa'
                      ? 'دری'
                      : 'پښتو'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredTemplates.map((tpl) => {
            const cat = categories.find((c) => c.id === tpl.category_id);
            return (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/70 p-5 space-y-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <span>{cat ? getLocalizedField(cat, lang) : tpl.category_id}</span>
                    <span aria-hidden="true">·</span>
                    <span className="uppercase">{tpl.language}</span>
                  </div>
                  <h3 className="text-sm font-semibold text-white">{tpl.name}</h3>
                  <p
                    dir={tpl.language === 'en' ? 'ltr' : 'rtl'}
                    className="text-xs text-slate-400 line-clamp-3 leading-relaxed pt-1"
                  >
                    {tpl.body_template}
                  </p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => onLoadTemplateInReport(tpl.category_id, tpl.id)}
                    className="flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600/20 border border-emerald-500/40 px-3 text-xs font-semibold text-emerald-300 hover:bg-emerald-600/30 whitespace-nowrap"
                  >
                    <span>{t.tools.loadIntoComposer}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void copyText(`Subject: ${tpl.subject_template}\n\n${tpl.body_template}`)
                    }
                    className="flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg border border-slate-700 px-3 text-xs text-slate-300 hover:bg-slate-800 whitespace-nowrap"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>{t.tools.copyTemplate}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};

import React from 'react';
import {CheckCircle2, Copy, Mail, ShieldCheck} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import type {SupportEmail} from '../types';

interface HelpCenterViewProps {
  t: TranslationDictionary;
  verifiedEmails: SupportEmail[];
  helpIntro: string;
  complianceNotice: string;
  onToast: (message: string) => void;
}

export const HelpCenterView: React.FC<HelpCenterViewProps> = ({
  t,
  verifiedEmails,
  helpIntro,
  complianceNotice,
  onToast,
}) => {
  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // ignore
    }
    onToast(t.reportCenter.copiedToast);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-white">
          {t.help.title}
        </h1>
        <p className="mt-1 text-sm text-slate-400">{t.help.subtitle}</p>
      </div>

      {/* Help Intro Banner */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6">
        <p className="text-sm text-slate-200 leading-relaxed">{helpIntro}</p>
      </section>

      {/* 4-Step Workflow */}
      <section className="space-y-4">
        <h2 className="font-display text-lg font-semibold text-white">
          {t.help.howItWorksTitle}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {t.help.steps.map((step, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-800/90 bg-[#0b1324] p-5 space-y-2"
            >
              <h3 className="text-sm font-semibold text-white">{step.title}</h3>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Verified Official Channels */}
      <section className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-white">
            {t.help.officialChannelsTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-400">{t.help.officialChannelsDesc}</p>
        </div>

        <div className="divide-y divide-slate-800/80">
          {verifiedEmails.map((em) => (
            <div
              key={em.id}
              className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Mail className="h-4 w-4 text-emerald-400 shrink-0" />
                  <span className="text-sm font-semibold text-white">{em.label}</span>
                  <span className="text-xs text-emerald-400">· {t.help.verifiedBadge}</span>
                </div>
                <p dir="ltr" className="font-mono-tabular text-xs text-slate-300">
                  {em.email}
                </p>
                {em.notes && <p className="text-xs text-slate-400">{em.notes}</p>}
              </div>

              <button
                type="button"
                onClick={() => void copyEmail(em.email)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-medium text-slate-200 hover:bg-slate-800 whitespace-nowrap shrink-0"
              >
                <Copy className="h-3.5 w-3.5 text-slate-400" />
                <span>{t.history.copyText}</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Best Practices + Transparency Notice */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-800/90 bg-[#0b1324] p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-white">
            {t.help.bestPracticesTitle}
          </h2>
          <ul className="space-y-3">
            {t.help.bestPractices.map((tip, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-800/90 bg-[#080f1d] p-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-emerald-400 shrink-0" />
            <h2 className="font-display text-base font-semibold text-white">
              {t.help.transparencyTitle}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{complianceNotice}</p>
        </section>
      </div>
    </div>
  );
};

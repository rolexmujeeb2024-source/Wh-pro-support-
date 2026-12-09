import React, {useEffect, useMemo, useState} from 'react';
import {motion} from 'motion/react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  ExternalLink,
  FileDown,
  Mail,
  RotateCcw,
  Save,
  Search,
  Send,
  ShieldCheck,
  X,
} from 'lucide-react';
import {COUNTRY_CODES} from '../data/countries';
import {
  getLocalizedDescription,
  getLocalizedField,
  type TranslationDictionary,
} from '../i18n/translations';
import type {
  AccountType,
  AppLanguage,
  ReportTemplate,
  SavedReport,
  SupportCategory,
  SupportEmail,
} from '../types';
import {
  launchGmailCompose,
  type LaunchAttemptResult,
} from '../utils/gmailLauncher';
import {exportReportToPdf} from '../utils/pdfExport';
import {formatInternationalPhone, renderReportTemplate} from '../utils/phoneFormatter';
import {CategoryIcon} from './CategoryIcon';

interface ReportCenterViewProps {
  t: TranslationDictionary;
  lang: AppLanguage;
  categories: SupportCategory[];
  templates: ReportTemplate[];
  verifiedEmails: SupportEmail[];
  initialCategoryId?: string;
  initialPhone?: {dialCode: string; rawNumber: string} | null;
  initialTemplateId?: string | null;
  editingReport?: SavedReport | null;
  onSaveReport: (report: SavedReport) => void;
  onConfirmSent: (reportId: string) => void;
  onClearEditing: () => void;
  onToast: (message: string) => void;
}

const OPTIONAL_EMAIL_RE = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const ReportCenterView: React.FC<ReportCenterViewProps> = ({
  t,
  lang,
  categories,
  templates,
  verifiedEmails,
  initialCategoryId,
  initialPhone,
  initialTemplateId,
  editingReport,
  onSaveReport,
  onConfirmSent,
  onClearEditing,
  onToast,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(
    editingReport?.categoryId || initialCategoryId || categories[0]?.id || 'account-banned',
  );
  const [dialCode, setDialCode] = useState<string>(
    editingReport?.countryCode || initialPhone?.dialCode || '+93',
  );
  const [countrySearch, setCountrySearch] = useState('');
  const [showCountryList, setShowCountryList] = useState(false);
  const [rawPhone, setRawPhone] = useState<string>(
    editingReport
      ? editingReport.phoneNumber.replace(editingReport.countryCode, '').trim()
      : initialPhone?.rawNumber || '',
  );
  const [accountType, setAccountType] = useState<AccountType>(
    editingReport?.accountType || 'personal',
  );
  const [banType, setBanType] = useState<string>(
    editingReport?.banType || categories[0]?.default_ban_type || 'Standard Account Ban',
  );
  const [templateLang, setTemplateLang] = useState<AppLanguage>(
    editingReport?.templateLanguage || 'en',
  );
  const [recipientEmailId, setRecipientEmailId] = useState<string>(
    verifiedEmails.find((e) => e.email === editingReport?.recipientEmail)?.id ||
      verifiedEmails.find((e) => e.is_default === 1)?.id ||
      verifiedEmails[0]?.id ||
      '',
  );
  const [explanation, setExplanation] = useState<string>(editingReport?.explanation || '');
  const [optionalEmail, setOptionalEmail] = useState<string>(editingReport?.optionalEmail || '');

  const [subject, setSubject] = useState<string>(editingReport?.subject || '');
  const [body, setBody] = useState<string>(editingReport?.body || '');
  const [manuallyEdited, setManuallyEdited] = useState<boolean>(!!editingReport);
  const [formErrors, setFormErrors] = useState<string[]>([]);

  const [activeReportId, setActiveReportId] = useState<string>(
    editingReport?.id || `rep-${Date.now()}`,
  );
  const [gmailModal, setGmailModal] = useState<{
    report: SavedReport;
    launch: LaunchAttemptResult;
  } | null>(null);

  // Sync external navigation selections
  useEffect(() => {
    if (initialCategoryId && !editingReport) {
      setSelectedCategoryId(initialCategoryId);
      setManuallyEdited(false);
    }
  }, [initialCategoryId, editingReport]);

  useEffect(() => {
    if (initialPhone) {
      setDialCode(initialPhone.dialCode);
      setRawPhone(initialPhone.rawNumber);
    }
  }, [initialPhone]);

  useEffect(() => {
    if (editingReport) {
      setActiveReportId(editingReport.id);
      setSelectedCategoryId(editingReport.categoryId);
      setDialCode(editingReport.countryCode || '+93');
      setRawPhone(editingReport.phoneNumber.replace(editingReport.countryCode, '').trim());
      setAccountType(editingReport.accountType);
      setBanType(editingReport.banType);
      setTemplateLang(editingReport.templateLanguage);
      setExplanation(editingReport.explanation);
      setOptionalEmail(editingReport.optionalEmail);
      setSubject(editingReport.subject);
      setBody(editingReport.body);
      setManuallyEdited(true);
      const matchedEmail = verifiedEmails.find((e) => e.email === editingReport.recipientEmail);
      if (matchedEmail) setRecipientEmailId(matchedEmail.id);
    }
  }, [editingReport, verifiedEmails]);

  const selectedCategory = useMemo(
    () => categories.find((c) => c.id === selectedCategoryId) || categories[0],
    [categories, selectedCategoryId],
  );

  // Auto-select recommended ban type & verified email channel when switching categories
  useEffect(() => {
    if (!selectedCategory || editingReport) return;
    setBanType(selectedCategory.default_ban_type);
    if (selectedCategory.recommended_channel === 'business') {
      setAccountType('business');
      const bizEmail = verifiedEmails.find((e) => e.channel_type === 'business');
      if (bizEmail) setRecipientEmailId(bizEmail.id);
    } else if (selectedCategory.recommended_channel === 'personal') {
      const personalEmail = verifiedEmails.find((e) => e.channel_type === 'personal');
      if (personalEmail) setRecipientEmailId(personalEmail.id);
    }
  }, [selectedCategory, verifiedEmails, editingReport]);

  // Switch verified email automatically when user switches Personal <-> Business
  const handleAccountTypeChange = (nextType: AccountType) => {
    setAccountType(nextType);
    const preferred = verifiedEmails.find((e) => e.channel_type === nextType);
    if (preferred) {
      setRecipientEmailId(preferred.id);
    }
  };

  const phoneResult = useMemo(
    () => formatInternationalPhone(dialCode, rawPhone),
    [dialCode, rawPhone],
  );

  const selectedTemplate = useMemo(() => {
    if (initialTemplateId) {
      const explicit = templates.find((tpl) => tpl.id === initialTemplateId);
      if (explicit && explicit.category_id === selectedCategoryId) return explicit;
    }
    const exactLang = templates.find(
      (tpl) =>
        tpl.category_id === selectedCategoryId &&
        tpl.language === templateLang &&
        (tpl.account_type_scope === 'all' || tpl.account_type_scope === accountType),
    );
    if (exactLang) return exactLang;
    const anyForCat = templates.find(
      (tpl) => tpl.category_id === selectedCategoryId && tpl.language === 'en',
    );
    return anyForCat || templates[0];
  }, [templates, selectedCategoryId, templateLang, accountType, initialTemplateId]);

  const selectedRecipient = useMemo(
    () => verifiedEmails.find((e) => e.id === recipientEmailId) || verifiedEmails[0],
    [verifiedEmails, recipientEmailId],
  );

  const regenerateFromTemplate = () => {
    if (!selectedTemplate || !selectedCategory) return;
    const vars = {
      phone: phoneResult.e164 || `${dialCode}...`,
      accountType: accountType === 'business' ? 'WhatsApp Business' : 'Personal WhatsApp',
      category: selectedCategory.title_en,
      banType,
      explanation,
      contactEmail: optionalEmail,
    };
    setSubject(renderReportTemplate(selectedTemplate.subject_template, vars));
    setBody(renderReportTemplate(selectedTemplate.body_template, vars));
    setManuallyEdited(false);
  };

  // Auto-generate subject & body whenever form inputs change unless user has manually edited text
  useEffect(() => {
    if (manuallyEdited) return;
    regenerateFromTemplate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedTemplate,
    selectedCategory,
    phoneResult.e164,
    accountType,
    banType,
    explanation,
    optionalEmail,
  ]);

  const filteredCountries = useMemo(() => {
    const q = countrySearch.trim().toLowerCase();
    if (!q) return COUNTRY_CODES;
    return COUNTRY_CODES.filter(
      (c) =>
        c.dial.includes(q) ||
        c.name_en.toLowerCase().includes(q) ||
        c.name_fa.includes(q) ||
        c.name_ps.includes(q) ||
        c.iso.toLowerCase().includes(q),
    );
  }, [countrySearch]);

  const selectedCountry = useMemo(
    () => COUNTRY_CODES.find((c) => c.dial === dialCode) || COUNTRY_CODES[0],
    [dialCode],
  );

  const getCountryName = (c: (typeof COUNTRY_CODES)[number]) =>
    lang === 'fa' ? c.name_fa : lang === 'ps' ? c.name_ps : c.name_en;

  const validateForm = (): string[] => {
    const errs: string[] = [];
    if (!phoneResult.isValid) {
      if (phoneResult.errorKey === 'phoneRequired') errs.push(t.reportCenter.errors.phoneRequired);
      else if (phoneResult.errorKey === 'phoneTooShort')
        errs.push(t.reportCenter.errors.phoneTooShort);
      else if (phoneResult.errorKey === 'phoneTooLong')
        errs.push(t.reportCenter.errors.phoneTooLong);
    }
    if (optionalEmail.trim() && !OPTIONAL_EMAIL_RE.test(optionalEmail.trim())) {
      errs.push(t.reportCenter.errors.invalidEmail);
    }
    if (!selectedRecipient) {
      errs.push(t.reportCenter.noVerifiedEmailError);
    }
    if (!subject.trim()) {
      errs.push(t.reportCenter.errors.subjectRequired);
    }
    if (!body.trim()) {
      errs.push(t.reportCenter.errors.bodyRequired);
    }
    setFormErrors(errs);
    return errs;
  };

  const buildReportRecord = (status: SavedReport['status']): SavedReport => {
    const now = new Date().toISOString();
    return {
      id: activeReportId,
      categoryId: selectedCategory?.id || selectedCategoryId,
      categoryTitle: selectedCategory ? getLocalizedField(selectedCategory, lang) : selectedCategoryId,
      phoneNumber: phoneResult.e164 || `${dialCode}${rawPhone}`,
      countryCode: dialCode,
      accountType,
      banType,
      explanation,
      optionalEmail: optionalEmail.trim(),
      recipientEmail: selectedRecipient?.email || 'support@support.whatsapp.com',
      recipientLabel: selectedRecipient?.label || 'WhatsApp Support',
      templateLanguage: templateLang,
      subject: subject.trim(),
      body: body.trim(),
      status,
      gmailOpenedAt: status === 'opened_gmail' ? now : editingReport?.gmailOpenedAt,
      confirmedSentAt: editingReport?.confirmedSentAt,
      notes: editingReport?.notes || '',
      createdAt: editingReport?.createdAt || now,
      updatedAt: now,
    };
  };

  const handleSaveDraft = () => {
    const errs = validateForm();
    if (errs.length > 0) return;
    const record = buildReportRecord('prepared');
    onSaveReport(record);
    onToast(t.reportCenter.draftSavedToast);
  };

  const handleCopyReport = async () => {
    const full = `To: ${selectedRecipient?.email || ''}\nSubject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(full);
      onToast(t.reportCenter.copiedToast);
    } catch {
      onToast(t.reportCenter.copiedToast);
    }
  };

  const handleExportPdf = () => {
    if (!subject.trim() && !body.trim()) {
      setFormErrors([t.reportCenter.errors.bodyRequired]);
      return;
    }
    const record = buildReportRecord(editingReport?.status || 'prepared');
    exportReportToPdf({
      reportId: record.id,
      categoryTitle: selectedCategory?.title_en || record.categoryTitle,
      phoneNumber: rawPhone.trim() ? record.phoneNumber : '',
      accountType: record.accountType === 'business' ? 'WhatsApp Business' : 'Personal WhatsApp',
      banType: record.banType,
      recipientEmail: record.recipientEmail,
      optionalEmail: record.optionalEmail,
      subject: record.subject,
      body: record.body,
      notes: record.notes,
      statusLabel: t.history.statusLabels[record.status],
      templateLanguage: record.templateLanguage,
      createdAt: record.createdAt,
    });
    onToast(t.reportCenter.pdfExportedToast);
  };

  const handleSendInGmail = async () => {
    const errs = validateForm();
    if (errs.length > 0 || !selectedRecipient) return;

    // Never mark as 'confirmed_sent' here—only 'opened_gmail' until the user explicitly confirms!
    const record = buildReportRecord('opened_gmail');
    onSaveReport(record);

    const launch = await launchGmailCompose({
      to: selectedRecipient.email,
      subject: record.subject,
      body: record.body,
    });

    setGmailModal({report: record, launch});
  };

  const banTypeOptions = [
    t.reportCenter.banTypes.temporary,
    t.reportCenter.banTypes.permanent,
    t.reportCenter.banTypes.disabled,
    t.reportCenter.banTypes.numberReview,
    t.reportCenter.banTypes.businessRestriction,
    t.reportCenter.banTypes.recovery,
    t.reportCenter.banTypes.verificationError,
    t.reportCenter.banTypes.twoStepPin,
  ];

  const fieldBaseClass =
    'h-[52px] w-full min-w-0 rounded-2xl border border-slate-700/80 bg-[#070d1a] px-4 text-sm text-slate-100 placeholder:text-slate-400/75 shadow-inner shadow-black/25 transition-all duration-200 hover:border-slate-600/90 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none';

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <motion.div
        initial={{opacity: 0, y: 8}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.25, ease: [0.16, 1, 0.3, 1]}}
        className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between"
      >
        <div className="space-y-1.5 min-w-0">
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-white leading-snug">
            {t.reportCenter.title}
          </h1>
          <p className="max-w-2xl text-sm text-slate-400 leading-relaxed">
            {t.reportCenter.subtitle}
          </p>
        </div>
        {editingReport && (
          <button
            type="button"
            onClick={() => {
              onClearEditing();
              setActiveReportId(`rep-${Date.now()}`);
              setManuallyEdited(false);
            }}
            className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-2xl border border-slate-700/80 bg-[#0c162b] px-4 py-2 text-xs font-medium text-slate-200 shadow-sm transition-all duration-200 hover:border-slate-600 hover:bg-slate-800/90 active:scale-[0.98] whitespace-nowrap shrink-0"
          >
            <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
            <span>{t.nav.newReport}</span>
          </button>
        )}
      </motion.div>

      {/* Category Selector Grid (All 9 Categories) */}
      <motion.section
        initial={{opacity: 0, y: 10}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.28, delay: 0.04, ease: [0.16, 1, 0.3, 1]}}
        className="space-y-4"
      >
        <label className="block text-xs font-semibold text-slate-300 tracking-wide">
          {t.reportCenter.selectCategory}
        </label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => {
            const active = cat.id === selectedCategoryId;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategoryId(cat.id);
                  setManuallyEdited(false);
                }}
                className={`group relative flex min-h-[64px] w-full items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-start transition-all duration-200 active:scale-[0.985] ${
                  active
                    ? 'border-emerald-500/75 bg-gradient-to-br from-emerald-950/55 via-[#0d1c27] to-[#0a1324] text-white shadow-[0_0_24px_-6px_rgba(16,185,129,0.45)]'
                    : 'border-slate-800/90 bg-gradient-to-b from-[#0e182c] to-[#0a1120] text-slate-300 shadow-md shadow-black/20 hover:border-slate-700 hover:from-[#121f38] hover:to-[#0c1528] hover:text-white'
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200 ${
                    active
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-800 bg-[#070d1a] text-slate-400 group-hover:border-slate-700 group-hover:text-emerald-400'
                  }`}
                >
                  <CategoryIcon name={cat.icon} className="h-[18px] w-[18px]" />
                </div>
                <span className="min-w-0 flex-1 text-xs sm:text-[13.5px] font-semibold leading-snug">
                  {getLocalizedField(cat, lang)}
                </span>
                <ChevronRight
                  className={`h-4 w-4 shrink-0 rtl:rotate-180 transition-all duration-200 ${
                    active
                      ? 'text-emerald-400 translate-x-0.5 rtl:-translate-x-0.5'
                      : 'text-slate-600 group-hover:text-slate-400 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5'
                  }`}
                />
              </button>
            );
          })}
        </div>
        {selectedCategory && (
          <p className="rounded-2xl border border-slate-800/70 bg-[#091121]/80 px-4 py-3 text-xs sm:text-[13px] text-slate-300/90 leading-relaxed">
            {getLocalizedDescription(selectedCategory, lang)}
          </p>
        )}
      </motion.section>

      {/* Main Two-Column Composer */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        {/* Left: Structured Form Inputs */}
        <motion.div
          initial={{opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.3, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
          className="xl:col-span-5 w-full min-w-0 rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0e182d] to-[#0a1120] p-5 sm:p-6 shadow-xl shadow-black/25 space-y-6"
        >
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
            <h2 className="font-display text-base font-semibold text-white">
              {t.reportCenter.formTitle}
            </h2>
          </div>

          {/* Validation Errors (Soft, subtle alert only shown when triggered) */}
          {formErrors.length > 0 && (
            <motion.div
              initial={{opacity: 0, y: -4}}
              animate={{opacity: 1, y: 0}}
              transition={{duration: 0.2}}
              role="alert"
              className="rounded-2xl border border-rose-400/25 bg-rose-950/25 px-4 py-3.5 space-y-2 shadow-sm"
            >
              {formErrors.map((err, idx) => (
                <p
                  key={idx}
                  className="flex items-start gap-2.5 text-xs text-rose-200/90 leading-relaxed"
                >
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400/90" />
                  <span className="min-w-0 flex-1">{err}</span>
                </p>
              ))}
            </motion.div>
          )}

          {/* Country Code + Phone Number (Strictly contained inside card width in RTL & LTR) */}
          <div className="space-y-2 w-full min-w-0">
            <label className="block text-xs font-semibold text-slate-200">
              {t.reportCenter.phoneNumber}
            </label>
            <div className="flex w-full min-w-0 items-center gap-2.5" dir="ltr">
              <div className="relative shrink-0">
                <button
                  type="button"
                  onClick={() => setShowCountryList((v) => !v)}
                  className="flex h-[52px] w-[104px] sm:w-[114px] items-center justify-between gap-1.5 rounded-2xl border border-slate-700/80 bg-[#070d1a] px-3 text-xs font-mono-tabular font-medium text-slate-100 shadow-inner shadow-black/25 transition-all duration-200 hover:border-slate-600 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none"
                >
                  <span className="truncate">
                    {selectedCountry.iso} {selectedCountry.dial}
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${
                      showCountryList ? 'rotate-180 text-emerald-400' : ''
                    }`}
                  />
                </button>
                {showCountryList && (
                  <div className="absolute left-0 top-[58px] z-30 w-[min(280px,calc(100vw-3rem))] rounded-2xl border border-slate-700/90 bg-[#0b1426] p-2.5 shadow-2xl shadow-black/60 backdrop-blur-md">
                    <div className="relative mb-2">
                      <Search className="pointer-events-none absolute left-3 top-3 h-3.5 w-3.5 text-slate-400" />
                      <input
                        type="text"
                        value={countrySearch}
                        onChange={(e) => setCountrySearch(e.target.value)}
                        placeholder={t.reportCenter.searchCountry}
                        className="h-9 w-full rounded-xl border border-slate-700/80 bg-[#070d1a] pl-8 pr-3 text-xs text-white placeholder:text-slate-400/75 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/20 focus:outline-none"
                      />
                    </div>
                    <div className="max-h-56 overflow-y-auto divide-y divide-slate-800/60">
                      {filteredCountries.map((c) => (
                        <button
                          key={c.iso}
                          type="button"
                          onClick={() => {
                            setDialCode(c.dial);
                            setShowCountryList(false);
                            setCountrySearch('');
                          }}
                          className="flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-xs text-slate-200 transition-colors hover:bg-slate-800/80"
                        >
                          <span className="truncate">{getCountryName(c)}</span>
                          <span className="font-mono-tabular font-medium text-emerald-400 shrink-0">
                            {c.dial}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <input
                type="tel"
                inputMode="tel"
                value={rawPhone}
                onChange={(e) => setRawPhone(e.target.value)}
                placeholder={selectedCountry.example}
                className="h-[52px] min-w-0 flex-1 w-full rounded-2xl border border-slate-700/80 bg-[#070d1a] px-4 text-sm font-mono-tabular text-white placeholder:text-slate-400/75 shadow-inner shadow-black/25 transition-all duration-200 hover:border-slate-600/90 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none"
              />
            </div>

            {rawPhone.trim() && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#070d1a]/70 px-3 py-2 text-xs">
                <span className="text-slate-400">
                  {t.reportCenter.formattedPreview}{' '}
                  <span dir="ltr" className="font-mono-tabular font-medium text-slate-200">
                    {phoneResult.formatted}
                  </span>
                </span>
                {phoneResult.isValid ? (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                    <Check className="h-3.5 w-3.5" />
                    <span>{t.reportCenter.validInternational}</span>
                  </span>
                ) : (
                  <span className="text-amber-300/90">
                    {phoneResult.errorKey ? t.reportCenter.errors[phoneResult.errorKey] : ''}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Account Type Segmented Control */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-200">
              {t.reportCenter.accountType}
            </label>
            <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-slate-800/90 bg-[#070d1a] p-1.5 shadow-inner shadow-black/30">
              <button
                type="button"
                onClick={() => handleAccountTypeChange('personal')}
                className={`h-[44px] rounded-xl px-3 text-xs sm:text-[13px] font-semibold transition-all duration-200 whitespace-nowrap ${
                  accountType === 'personal'
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-md shadow-emerald-950/60'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {t.reportCenter.personalAccount}
              </button>
              <button
                type="button"
                onClick={() => handleAccountTypeChange('business')}
                className={`h-[44px] rounded-xl px-3 text-xs sm:text-[13px] font-semibold transition-all duration-200 whitespace-nowrap ${
                  accountType === 'business'
                    ? 'bg-gradient-to-r from-emerald-600 to-emerald-500 text-white shadow-md shadow-emerald-950/60'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                {t.reportCenter.businessAccount}
              </button>
            </div>
          </div>

          {/* Ban Type */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-200">
              {t.reportCenter.banType}
            </label>
            <div className="relative">
              <select
                value={banType}
                onChange={(e) => setBanType(e.target.value)}
                className={`${fieldBaseClass} appearance-none pe-10 cursor-pointer`}
              >
                {!banTypeOptions.includes(banType) && <option value={banType}>{banType}</option>}
                {banTypeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {/* Template Language */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-200">
              {t.reportCenter.templateLanguage}
            </label>
            <div className="relative">
              <select
                value={templateLang}
                onChange={(e) => {
                  setTemplateLang(e.target.value as AppLanguage);
                  setManuallyEdited(false);
                }}
                className={`${fieldBaseClass} appearance-none pe-10 cursor-pointer`}
              >
                <option value="en">{t.reportCenter.recommendedEnglish}</option>
                <option value="fa">دری (Dari Persian)</option>
                <option value="ps">پښتو (Pashto)</option>
              </select>
              <ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
          </div>

          {/* Verified Official Support Recipient */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-200">
              {t.reportCenter.verifiedRecipient}
            </label>
            <div className="relative">
              <select
                value={selectedRecipient?.id || ''}
                onChange={(e) => setRecipientEmailId(e.target.value)}
                className={`${fieldBaseClass} appearance-none pe-10 cursor-pointer`}
              >
                {verifiedEmails.map((em) => (
                  <option key={em.id} value={em.id}>
                    {em.email} — {em.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute end-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            </div>
            <p className="flex items-start gap-1.5 text-[11.5px] text-slate-400 leading-relaxed pt-0.5">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span>{t.reportCenter.verifiedOnlyHint}</span>
            </p>
          </div>

          {/* Additional Explanation */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-200">
              {t.reportCenter.additionalExplanation}
            </label>
            <textarea
              rows={3}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder={t.reportCenter.explanationPlaceholder}
              className="w-full min-w-0 rounded-2xl border border-slate-700/80 bg-[#070d1a] p-4 text-sm text-slate-100 placeholder:text-slate-400/75 shadow-inner shadow-black/25 leading-relaxed transition-all duration-200 hover:border-slate-600/90 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none"
            />
          </div>

          {/* Optional Contact Email */}
          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-200">
              {t.reportCenter.optionalEmail}
            </label>
            <input
              type="email"
              dir="ltr"
              value={optionalEmail}
              onChange={(e) => setOptionalEmail(e.target.value)}
              placeholder="name@example.com"
              className={fieldBaseClass}
            />
            <p className="text-[11.5px] text-slate-400 leading-relaxed">
              {t.reportCenter.optionalEmailHint}
            </p>
          </div>
        </motion.div>

        {/* Right: Authentic Email Composer Preview & Actions */}
        <motion.div
          initial={{opacity: 0, y: 12}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.3, delay: 0.12, ease: [0.16, 1, 0.3, 1]}}
          className="xl:col-span-7 w-full min-w-0 rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0e182d] to-[#0a1120] shadow-xl shadow-black/30 overflow-hidden"
        >
          {/* Email Composer Top Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/90 bg-[#091224]/90 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/12 text-emerald-400">
                <Mail className="h-4 w-4" />
              </div>
              <h2 className="font-display text-base font-semibold text-white">
                {t.reportCenter.previewTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={regenerateFromTemplate}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-700/80 bg-[#0d172c] px-3.5 py-1.5 text-xs font-medium text-slate-200 transition-all duration-200 hover:border-slate-600 hover:bg-slate-800 active:scale-[0.98] whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
              <span>{t.reportCenter.regenerateTemplate}</span>
            </button>
          </div>

          {/* Email Composer Header Rows (To / Subject) */}
          <div className="divide-y divide-slate-800/80 border-b border-slate-800/80 bg-[#070e1d]/70">
            {/* To Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 sm:px-6">
              <span className="text-xs font-medium text-slate-400">
                {t.reportCenter.gmailModal.recipientLabel}
              </span>
              <span
                dir="ltr"
                className="text-xs sm:text-[13px] font-medium text-emerald-300 break-all"
              >
                {selectedRecipient?.email || '—'}
              </span>
            </div>

            {/* Editable Subject Row */}
            <div className="px-5 py-3.5 sm:px-6 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                {t.reportCenter.emailSubject}
              </label>
              <input
                type="text"
                dir={templateLang === 'en' ? 'ltr' : 'rtl'}
                value={subject}
                onChange={(e) => {
                  setSubject(e.target.value);
                  setManuallyEdited(true);
                }}
                className="h-[52px] w-full min-w-0 rounded-2xl border border-slate-700/75 bg-[#070d1a] px-4 text-sm font-medium text-white placeholder:text-slate-400/75 shadow-inner shadow-black/20 transition-all duration-200 hover:border-slate-600 focus:border-emerald-400 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none"
              />
            </div>
          </div>

          {/* Editable Email Body Area */}
          <div className="p-5 sm:p-6 space-y-5">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-300">
                {t.reportCenter.emailBody}
              </label>
              <div className="rounded-2xl border border-slate-700/75 bg-[#070d1a] shadow-inner shadow-black/30 transition-all duration-200 focus-within:border-emerald-400 focus-within:ring-2 focus-within:ring-emerald-500/25 overflow-hidden">
                <textarea
                  rows={15}
                  dir={templateLang === 'en' ? 'ltr' : 'rtl'}
                  value={body}
                  onChange={(e) => {
                    setBody(e.target.value);
                    setManuallyEdited(true);
                  }}
                  className="block w-full min-w-0 resize-y bg-transparent p-4 sm:p-5 text-[14px] sm:text-[15px] font-normal text-slate-100 leading-[1.8] focus:outline-none"
                />
              </div>
            </div>

            {/* Action Bar */}
            <div className="space-y-3 pt-2 border-t border-slate-800/80">
              <button
                type="button"
                onClick={() => void handleSendInGmail()}
                className="flex h-[52px] w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-6 text-sm font-semibold text-white shadow-[0_10px_28px_-6px_rgba(16,185,129,0.5)] transition-all duration-200 hover:brightness-110 active:scale-[0.985]"
              >
                <Send className="h-4 w-4 shrink-0" />
                <span>{t.reportCenter.sendInGmail}</span>
              </button>

              <div className="grid grid-cols-3 gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopyReport()}
                  className="flex h-[46px] w-full items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-slate-700/80 bg-[#0c162b] px-2 sm:px-3 text-[11.5px] sm:text-xs font-medium text-slate-200 shadow-sm transition-all duration-200 hover:border-slate-600 hover:bg-slate-800/90 active:scale-[0.98]"
                >
                  <Copy className="h-4 w-4 shrink-0 text-emerald-400/90" />
                  <span className="truncate">{t.reportCenter.copyReport}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="flex h-[46px] w-full items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-slate-700/80 bg-[#0c162b] px-2 sm:px-3 text-[11.5px] sm:text-xs font-medium text-slate-200 shadow-sm transition-all duration-200 hover:border-slate-600 hover:bg-slate-800/90 active:scale-[0.98]"
                >
                  <FileDown className="h-4 w-4 shrink-0 text-emerald-400/90" />
                  <span className="truncate">{t.reportCenter.exportPdf}</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="flex h-[46px] w-full items-center justify-center gap-1.5 sm:gap-2 rounded-xl border border-slate-700/80 bg-[#0c162b] px-2 sm:px-3 text-[11.5px] sm:text-xs font-medium text-slate-200 shadow-sm transition-all duration-200 hover:border-slate-600 hover:bg-slate-800/90 active:scale-[0.98]"
                >
                  <Save className="h-4 w-4 shrink-0 text-emerald-400/90" />
                  <span className="truncate">{t.reportCenter.saveDraft}</span>
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Direct Gmail Handoff & Honest User Confirmation Modal */}
      {gmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <motion.div
            initial={{opacity: 0, scale: 0.96, y: 8}}
            animate={{opacity: 1, scale: 1, y: 0}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className="w-full max-w-lg rounded-2xl border border-slate-700/90 bg-gradient-to-b from-[#0f1a30] to-[#0a1222] p-6 shadow-2xl shadow-black/60 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">
                    {t.reportCenter.gmailModal.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-400 leading-relaxed">
                    {t.reportCenter.gmailModal.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGmailModal(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Platform & Honest Delivery Notice */}
            <div className="rounded-2xl border border-amber-500/30 bg-amber-950/25 p-4 space-y-2 text-xs text-amber-100 leading-relaxed">
              <p className="font-semibold">{t.reportCenter.gmailModal.notSentYetNotice}</p>
              <p className="text-amber-200/80">
                {gmailModal.launch.platform === 'android'
                  ? t.reportCenter.gmailModal.platformAndroid
                  : gmailModal.launch.platform === 'ios'
                    ? t.reportCenter.gmailModal.platformIos
                    : t.reportCenter.gmailModal.platformWeb}
              </p>
            </div>

            {/* Recipient & Subject Verification Summary */}
            <div className="space-y-2.5 text-xs border-y border-slate-800/90 py-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">{t.reportCenter.gmailModal.recipientLabel}</span>
                <span dir="ltr" className="font-mono-tabular text-emerald-400 break-all">
                  {gmailModal.report.recipientEmail}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-slate-400">{t.reportCenter.gmailModal.subjectLabel}</span>
                <span className="truncate text-slate-200 max-w-[260px]">
                  {gmailModal.report.subject}
                </span>
              </div>
            </div>

            {/* Fallback Options if Gmail Unavailable */}
            <div className="space-y-2.5">
              <p className="text-xs text-slate-400">{t.reportCenter.gmailModal.fallbackTriggered}</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <a
                  href={gmailModal.launch.links.gmailWebUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#0c162b] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span>{t.reportCenter.gmailModal.openGmailWebBtn}</span>
                </a>
                <a
                  href={gmailModal.launch.links.mailtoUrl}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#0c162b] px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800"
                >
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{t.reportCenter.gmailModal.openMailtoBtn}</span>
                </a>
              </div>
              <button
                type="button"
                onClick={() => void handleCopyReport()}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl border border-slate-800 bg-[#070d1a] px-3 py-2 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-900"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>{t.reportCenter.gmailModal.copyAllBtn}</span>
              </button>
            </div>

            {/* Explicit User Confirmation Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => {
                  onConfirmSent(gmailModal.report.id);
                  onToast(t.reportCenter.gmailModal.confirmedToast);
                  setGmailModal(null);
                  setActiveReportId(`rep-${Date.now()}`);
                }}
                className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-emerald-950/60 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{t.reportCenter.gmailModal.confirmSentBtn}</span>
              </button>
              <button
                type="button"
                onClick={() => setGmailModal(null)}
                className="flex min-h-[48px] items-center justify-center rounded-2xl border border-slate-700/80 bg-[#0c162b] px-4 py-2.5 text-xs font-medium text-slate-300 transition-colors hover:bg-slate-800"
              >
                {t.reportCenter.gmailModal.keepAsPreparedBtn}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

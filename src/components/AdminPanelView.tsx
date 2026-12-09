import React, {useCallback, useEffect, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {
  Activity,
  AlertCircle,
  BarChart3,
  Check,
  CheckCircle2,
  Clock,
  Database,
  Download,
  FileText,
  FolderKanban,
  Globe,
  KeyRound,
  LogOut,
  MailCheck,
  Megaphone,
  Plus,
  RefreshCw,
  Shield,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import type {TranslationDictionary} from '../i18n/translations';
import type {
  AdminOverviewPayload,
  AppLanguage,
  ReportTemplate,
  SupportCategory,
  SupportEmail,
} from '../types';

interface AdminPanelViewProps {
  t: TranslationDictionary;
  lang: AppLanguage;
  onBootstrapRefresh: () => Promise<void>;
  onToast: (message: string) => void;
}

type AdminTab =
  | 'analytics'
  | 'categories'
  | 'templates'
  | 'emails'
  | 'languages'
  | 'announcements'
  | 'content'
  | 'users'
  | 'logs'
  | 'backup';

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

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  t,
  onBootstrapRefresh,
  onToast,
}) => {
  const prefersReducedMotion = useReducedMotion();
  // Admin session token lives strictly in React memory (never localStorage/sessionStorage)
  const [token, setToken] = useState<string | null>(null);
  const [adminUsername, setAdminUsername] = useState('admin');
  const [authStatus, setAuthStatus] = useState<{
    loaded: boolean;
    needsSetup: boolean;
    envConfigured: boolean;
    username: string;
  }>({loaded: false, needsSetup: false, envConfigured: false, username: 'admin'});

  const [loginUser, setLoginUser] = useState('admin');
  const [loginPassword, setLoginPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
  const [data, setData] = useState<AdminOverviewPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [apiError, setApiError] = useState('');

  // Form states for CRUD tabs
  const [editingCategory, setEditingCategory] = useState<Partial<SupportCategory> | null>(null);
  const [editingTemplate, setEditingTemplate] = useState<Partial<ReportTemplate> | null>(null);
  const [editingEmail, setEditingEmail] = useState<Partial<SupportEmail> | null>(null);

  const [newAnnouncement, setNewAnnouncement] = useState({
    title_fa: '',
    title_en: '',
    title_ps: '',
    message_fa: '',
    message_en: '',
    message_ps: '',
    severity: 'info' as 'info' | 'warning' | 'success',
    active: true,
  });

  const [newUser, setNewUser] = useState({
    display_name: '',
    email: '',
    preferred_language: 'fa' as AppLanguage,
    notes: '',
  });

  const [contentDrafts, setContentDrafts] = useState<
    Record<string, {value_fa: string; value_en: string; value_ps: string}>
  >({});

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((res) => {
        setAuthStatus({
          loaded: true,
          needsSetup: !!res.needsSetup,
          envConfigured: !!res.envConfigured,
          username: res.username || 'admin',
        });
        setLoginUser(res.username || 'admin');
      })
      .catch(() => {
        setAuthStatus({loaded: true, needsSetup: false, envConfigured: false, username: 'admin'});
      });
  }, []);

  const authFetch = useCallback(
    async (url: string, options: RequestInit = {}) => {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(options.headers as Record<string, string>),
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
      const res = await fetch(url, {...options, headers});
      const json = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setToken(null);
        throw new Error(json.error || 'Session expired. Please sign in again.');
      }
      if (!res.ok) {
        throw new Error(json.error || 'Request failed.');
      }
      return json;
    },
    [token],
  );

  const loadOverview = useCallback(async () => {
    if (!token) return;
    setLoadingData(true);
    setApiError('');
    try {
      const payload = (await authFetch('/api/admin/overview')) as AdminOverviewPayload;
      setData(payload);
      const drafts: Record<string, {value_fa: string; value_en: string; value_ps: string}> = {};
      for (const item of payload.content) {
        drafts[item.key] = {
          value_fa: item.value_fa,
          value_en: item.value_en,
          value_ps: item.value_ps,
        };
      }
      setContentDrafts(drafts);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Failed to load admin overview.');
    } finally {
      setLoadingData(false);
    }
  }, [token, authFetch]);

  useEffect(() => {
    if (token) {
      void loadOverview();
    }
  }, [token, loadOverview]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (authStatus.needsSetup) {
      if (loginPassword.length < 8) {
        setAuthError(t.admin.passwordMinLen);
        return;
      }
      if (loginPassword !== confirmPassword) {
        setAuthError(t.admin.passwordMismatch);
        return;
      }
    }

    setAuthLoading(true);
    try {
      const endpoint = authStatus.needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({username: loginUser, password: loginPassword}),
      });
      const json = await res.json();
      if (!res.ok) {
        setAuthError(json.error || 'Authentication failed.');
        return;
      }
      setToken(json.token);
      setAdminUsername(json.username || loginUser);
      setLoginPassword('');
      setConfirmPassword('');
      setAuthStatus((prev) => ({...prev, needsSetup: false}));
    } catch {
      setAuthError('Unable to reach server.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authFetch('/api/admin/logout', {method: 'POST'});
    } catch {
      // clear local memory anyway
    }
    setToken(null);
    setData(null);
  };

  // --- CRUD Handlers ---
  const saveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory) return;
    setApiError('');
    try {
      const isEdit = Boolean(editingCategory.id && data?.categories.some((c) => c.id === editingCategory.id));
      await authFetch(
        isEdit ? `/api/admin/categories/${editingCategory.id}` : '/api/admin/categories',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(editingCategory),
        },
      );
      setEditingCategory(null);
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const deleteCategory = async (id: string) => {
    setApiError('');
    try {
      await authFetch(`/api/admin/categories/${id}`, {method: 'DELETE'});
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.deletedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const saveTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTemplate) return;
    setApiError('');
    try {
      const isEdit = Boolean(editingTemplate.id && data?.templates.some((x) => x.id === editingTemplate.id));
      await authFetch(
        isEdit ? `/api/admin/templates/${editingTemplate.id}` : '/api/admin/templates',
        {
          method: isEdit ? 'PUT' : 'POST',
          body: JSON.stringify(editingTemplate),
        },
      );
      setEditingTemplate(null);
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const deleteTemplate = async (id: string) => {
    setApiError('');
    try {
      await authFetch(`/api/admin/templates/${id}`, {method: 'DELETE'});
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.deletedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const saveEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmail) return;
    setApiError('');
    try {
      const isEdit = Boolean(editingEmail.id && data?.emails.some((x) => x.id === editingEmail.id));
      await authFetch(isEdit ? `/api/admin/emails/${editingEmail.id}` : '/api/admin/emails', {
        method: isEdit ? 'PUT' : 'POST',
        body: JSON.stringify(editingEmail),
      });
      setEditingEmail(null);
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const deleteEmail = async (id: string) => {
    setApiError('');
    try {
      await authFetch(`/api/admin/emails/${id}`, {method: 'DELETE'});
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.deletedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const updateLanguage = async (code: AppLanguage, enabled: boolean, isDefault: boolean) => {
    setApiError('');
    try {
      await authFetch(`/api/admin/languages/${code}`, {
        method: 'PUT',
        body: JSON.stringify({enabled, is_default: isDefault}),
      });
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const createAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    try {
      await authFetch('/api/admin/announcements', {
        method: 'POST',
        body: JSON.stringify(newAnnouncement),
      });
      setNewAnnouncement({
        title_fa: '',
        title_en: '',
        title_ps: '',
        message_fa: '',
        message_en: '',
        message_ps: '',
        severity: 'info',
        active: true,
      });
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const toggleAnnouncement = async (ann: AdminOverviewPayload['announcements'][number]) => {
    setApiError('');
    try {
      await authFetch(`/api/admin/announcements/${ann.id}`, {
        method: 'PUT',
        body: JSON.stringify({...ann, active: ann.active ? 0 : 1}),
      });
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Update failed.');
    }
  };

  const deleteAnnouncement = async (id: string) => {
    setApiError('');
    try {
      await authFetch(`/api/admin/announcements/${id}`, {method: 'DELETE'});
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.deletedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const saveContentKey = async (key: string) => {
    const draft = contentDrafts[key];
    if (!draft) return;
    setApiError('');
    try {
      await authFetch(`/api/admin/content/${key}`, {
        method: 'PUT',
        body: JSON.stringify(draft),
      });
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const addOptionalUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError('');
    try {
      await authFetch('/api/admin/users', {
        method: 'POST',
        body: JSON.stringify(newUser),
      });
      setNewUser({display_name: '', email: '', preferred_language: 'fa', notes: ''});
      await loadOverview();
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Save failed.');
    }
  };

  const deleteOptionalUser = async (id: string) => {
    setApiError('');
    try {
      await authFetch(`/api/admin/users/${id}`, {method: 'DELETE'});
      await loadOverview();
      onToast(t.admin.common.deletedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Delete failed.');
    }
  };

  const handleDownloadBackup = async () => {
    setApiError('');
    try {
      const backup = await authFetch('/api/admin/backup');
      const blob = new Blob([JSON.stringify(backup, null, 2)], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `whatsapp-support-pro-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onToast(t.admin.common.savedSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Backup export failed.');
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setApiError('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await authFetch('/api/admin/restore', {
        method: 'POST',
        body: JSON.stringify(parsed),
      });
      await loadOverview();
      await onBootstrapRefresh();
      onToast(t.admin.backup.restoreSuccess);
    } catch (err) {
      setApiError(err instanceof Error ? err.message : 'Invalid backup file.');
    } finally {
      e.target.value = '';
    }
  };

  // Shared visual utility class strings (strictly styling only)
  const fieldInputClass =
    'h-12 w-full rounded-xl border border-slate-700/80 bg-[#060d1a] px-3.5 text-[13.5px] text-white placeholder:text-slate-500 transition-all duration-150 focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none';
  const fieldTextareaClass =
    'w-full rounded-xl border border-slate-700/80 bg-[#060d1a] p-3.5 text-[13.5px] leading-[1.65] text-white placeholder:text-slate-500 transition-all duration-150 focus:border-emerald-500/80 focus:ring-2 focus:ring-emerald-500/25 focus:outline-none';
  const fieldLabelClass = 'block text-[12px] font-medium text-slate-300 leading-snug';
  const primaryBtnClass =
    'inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-4 text-[13px] font-semibold text-white shadow-[0_8px_22px_-6px_rgba(16,185,129,0.5)] transition-all duration-150 hover:brightness-110 active:scale-[0.98] disabled:opacity-50 whitespace-nowrap';
  const secondaryBtnClass =
    'inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#0d172b] px-4 text-[13px] font-medium text-slate-200 transition-all duration-150 hover:border-slate-600 hover:bg-slate-800/90 active:scale-[0.98] whitespace-nowrap';
  const rowEditBtnClass =
    'inline-flex h-9 items-center justify-center rounded-xl border border-slate-700/80 bg-[#0d172b] px-3.5 text-[12px] font-medium text-slate-200 transition-all duration-150 hover:border-slate-600 hover:bg-slate-800 active:scale-[0.97] whitespace-nowrap';
  const rowDeleteBtnClass =
    'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-rose-500/25 bg-rose-500/[0.08] text-rose-300 transition-all duration-150 hover:border-rose-500/45 hover:bg-rose-500/15 hover:text-rose-200 active:scale-[0.96]';
  const cardSurfaceClass =
    'rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] shadow-lg shadow-black/25';
  const formCardClass =
    'rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-[#0f1d2e] to-[#0a1120] p-5 sm:p-6 shadow-xl shadow-black/30 space-y-5';

  const fadeUp = (delay = 0) =>
    prefersReducedMotion
      ? {}
      : {
          initial: {opacity: 0, y: 10},
          animate: {opacity: 1, y: 0},
          transition: {duration: 0.26, delay, ease: [0.16, 1, 0.3, 1] as const},
        };

  // ============================================================================
  // UNAUTHENTICATED VIEW (FIRST-RUN SETUP OR ADMIN SIGN IN)
  // ============================================================================
  if (!token) {
    return (
      <motion.div {...fadeUp(0)} className="mx-auto max-w-md pt-4 pb-8 sm:pt-10">
        <div className="relative overflow-hidden rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] p-6 sm:p-8 shadow-2xl shadow-black/40 space-y-6">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 start-0 h-44 w-56 rounded-full bg-emerald-500/15 blur-3xl"
          />

          <div className="relative flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/35 bg-gradient-to-br from-emerald-500/20 via-emerald-950/60 to-[#081520] text-emerald-300 shadow-[0_0_16px_-4px_rgba(16,185,129,0.45)]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-[22px] font-bold tracking-tight text-white leading-[1.3]">
                  {authStatus.needsSetup ? t.admin.setupTitle : t.admin.loginTitle}
                </h1>
                <span className="inline-flex items-center rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-300">
                  Admin
                </span>
              </div>
              <p className="text-[13px] text-slate-400 leading-[1.65]">
                {authStatus.needsSetup ? t.admin.setupSubtitle : t.admin.loginSubtitle}
              </p>
            </div>
          </div>

          {authStatus.envConfigured && (
            <p className="relative rounded-xl border border-slate-700/80 bg-[#08101f]/90 p-3.5 text-[12.5px] leading-[1.65] text-slate-300">
              {t.admin.envManagedNotice}
            </p>
          )}

          {authError && (
            <div
              role="alert"
              className="relative flex items-start gap-2.5 rounded-xl border border-rose-500/35 bg-rose-500/[0.08] p-3.5 text-[13px] leading-relaxed text-rose-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              <span className="min-w-0 flex-1 break-words">{authError}</span>
            </div>
          )}

          <form onSubmit={(e) => void handleAuthSubmit(e)} className="relative space-y-4">
            <div className="space-y-1.5">
              <label className={fieldLabelClass}>{t.admin.usernameLabel}</label>
              <input
                type="text"
                dir="ltr"
                value={loginUser}
                onChange={(e) => setLoginUser(e.target.value)}
                required
                className={fieldInputClass}
              />
            </div>

            <div className="space-y-1.5">
              <label className={fieldLabelClass}>{t.admin.passwordLabel}</label>
              <input
                type="password"
                dir="ltr"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                required
                minLength={authStatus.needsSetup ? 8 : 1}
                className={fieldInputClass}
              />
            </div>

            {authStatus.needsSetup && (
              <div className="space-y-1.5">
                <label className={fieldLabelClass}>{t.admin.confirmPasswordLabel}</label>
                <input
                  type="password"
                  dir="ltr"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={8}
                  className={fieldInputClass}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading || !authStatus.loaded}
              className="mt-2 flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-5 text-[14px] font-semibold text-white shadow-[0_10px_28px_-6px_rgba(16,185,129,0.5)] transition-all duration-150 hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
            >
              {authStatus.needsSetup ? t.admin.initializeBtn : t.admin.signInBtn}
            </button>
          </form>
        </div>
      </motion.div>
    );
  }

  // ============================================================================
  // AUTHENTICATED ADMIN CONSOLE
  // ============================================================================
  const tabs: Array<{id: AdminTab; label: string; icon: React.ComponentType<{className?: string}>}> = [
    {id: 'analytics', label: t.admin.tabs.analytics, icon: BarChart3},
    {id: 'categories', label: t.admin.tabs.categories, icon: FolderKanban},
    {id: 'templates', label: t.admin.tabs.templates, icon: FileText},
    {id: 'emails', label: t.admin.tabs.emails, icon: MailCheck},
    {id: 'languages', label: t.admin.tabs.languages, icon: Globe},
    {id: 'announcements', label: t.admin.tabs.announcements, icon: Megaphone},
    {id: 'content', label: t.admin.tabs.content, icon: Shield},
    {id: 'users', label: t.admin.tabs.users, icon: Users},
    {id: 'logs', label: t.admin.tabs.logs, icon: Activity},
    {id: 'backup', label: t.admin.tabs.backup, icon: Database},
  ];

  const optionalUsersEnabled =
    contentDrafts.optional_users_enabled?.value_en === 'true';

  return (
    <div className="space-y-6 pt-1 sm:pt-2 overflow-x-clip">
      {/* Page Header */}
      <motion.div
        {...fadeUp(0)}
        className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"
      >
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-[22px] sm:text-[24px] font-bold tracking-tight text-white leading-[1.35] line-clamp-2">
              {t.admin.title}
            </h1>
            <span className="inline-flex items-center rounded-full border border-emerald-500/35 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-emerald-300 shadow-[0_0_12px_-3px_rgba(16,185,129,0.45)] shrink-0">
              Admin
            </span>
          </div>
          <p className="text-[13px] sm:text-[14px] text-slate-400 leading-[1.7] break-words">
            {t.admin.subtitle} · <span className="font-medium text-slate-300">{adminUsername}</span>
          </p>
        </div>

        {/* Refresh & Logout Action Row */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="group inline-flex h-[44px] items-center justify-center gap-2 rounded-xl border border-slate-700/80 bg-[#0d172b] px-4 text-[13px] font-medium text-slate-200 shadow-sm shadow-black/20 transition-all duration-150 hover:border-slate-600 hover:bg-slate-800/90 active:scale-[0.97] whitespace-nowrap"
          >
            <RefreshCw
              className={`h-4 w-4 shrink-0 text-slate-300 transition-transform duration-300 group-active:rotate-180 ${
                loadingData ? 'animate-spin text-emerald-400' : ''
              }`}
            />
            <span>{t.admin.common.refresh}</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex h-[44px] items-center justify-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/[0.08] px-4 text-[13px] font-medium text-rose-300 shadow-sm shadow-black/20 transition-all duration-150 hover:border-rose-500/45 hover:bg-rose-500/15 hover:text-rose-200 active:scale-[0.97] whitespace-nowrap"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>{t.admin.signOutBtn}</span>
          </button>
        </div>
      </motion.div>

      {apiError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-500/35 bg-rose-500/[0.08] p-4 text-[13px] leading-relaxed text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <span className="min-w-0 flex-1 break-words">{apiError}</span>
        </div>
      )}

      {/* Segmented Pill Tab Navigation with Hidden Scrollbar & Fade Edges */}
      <div className="border-b border-slate-800/80 pb-4">
        <div className="relative rounded-2xl border border-slate-800/90 bg-[#080f1d] p-1.5 shadow-inner shadow-black/30">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1.5 left-1.5 z-10 w-5 rounded-l-xl bg-gradient-to-r from-[#080f1d] to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-1.5 right-1.5 z-10 w-5 rounded-r-xl bg-gradient-to-l from-[#080f1d] to-transparent"
          />
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar px-0.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative inline-flex h-[40px] items-center gap-2 rounded-xl px-3.5 text-[12.5px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 active:scale-[0.98] ${
                    active ? 'text-white' : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-100'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="admin-active-tab-pill"
                      transition={
                        prefersReducedMotion
                          ? {duration: 0}
                          : {duration: 0.25, ease: [0.16, 1, 0.3, 1]}
                      }
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 shadow-[0_6px_18px_-4px_rgba(16,185,129,0.55)]"
                    />
                  )}
                  <Icon
                    className={`relative z-10 h-3.5 w-3.5 shrink-0 ${
                      active ? 'text-white' : 'text-slate-400'
                    }`}
                  />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {!data ? (
        <div className={`${cardSurfaceClass} p-10 text-center`}>
          <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-2 border-emerald-500/25 border-t-emerald-400" />
          <p className="text-[13.5px] font-medium text-slate-400">Loading database state...</p>
        </div>
      ) : (
        <motion.div
          key={activeTab}
          initial={prefersReducedMotion ? undefined : {opacity: 0, y: 6}}
          animate={prefersReducedMotion ? undefined : {opacity: 1, y: 0}}
          transition={
            prefersReducedMotion ? undefined : {duration: 0.22, ease: [0.16, 1, 0.3, 1]}
          }
        >
          {/* 1. ANALYTICS TAB */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 items-stretch">
                <motion.div
                  {...fadeUp(0.02)}
                  className="flex min-h-[108px] sm:min-h-[114px] flex-col justify-between rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] p-4 sm:p-5 shadow-lg shadow-black/25"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] sm:text-[13px] font-medium text-slate-400 leading-[1.4] line-clamp-2">
                      {t.admin.analytics.totalDbReports}
                    </p>
                    <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/80 text-slate-100">
                      <Database className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono-tabular text-[28px] sm:text-[32px] font-bold leading-none tracking-tight text-white">
                    <AnimatedCount value={data.metrics.totalReports || 0} />
                  </p>
                </motion.div>

                <motion.div
                  {...fadeUp(0.07)}
                  className="flex min-h-[108px] sm:min-h-[114px] flex-col justify-between rounded-2xl border border-emerald-500/25 bg-gradient-to-b from-[#0e1e2b] to-[#0a1120] p-4 sm:p-5 shadow-lg shadow-black/25"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] sm:text-[13px] font-medium text-slate-400 leading-[1.4] line-clamp-2">
                      {t.admin.analytics.confirmedSent}
                    </p>
                    <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400 shadow-[0_0_14px_-4px_rgba(16,185,129,0.45)]">
                      <CheckCircle2 className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono-tabular text-[28px] sm:text-[32px] font-bold leading-none tracking-tight text-emerald-400">
                    <AnimatedCount value={data.metrics.confirmedSent || 0} />
                  </p>
                </motion.div>

                <motion.div
                  {...fadeUp(0.12)}
                  className="flex min-h-[108px] sm:min-h-[114px] flex-col justify-between rounded-2xl border border-amber-500/25 bg-gradient-to-b from-[#171a29] to-[#0a1120] p-4 sm:p-5 shadow-lg shadow-black/25"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] sm:text-[13px] font-medium text-slate-400 leading-[1.4] line-clamp-2">
                      {t.admin.analytics.openedGmailOnly}
                    </p>
                    <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-amber-500/30 bg-amber-500/15 text-amber-400 shadow-[0_0_14px_-4px_rgba(245,158,11,0.35)]">
                      <Clock className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono-tabular text-[28px] sm:text-[32px] font-bold leading-none tracking-tight text-amber-400">
                    <AnimatedCount value={data.metrics.openedGmail || 0} />
                  </p>
                </motion.div>

                <motion.div
                  {...fadeUp(0.17)}
                  className="flex min-h-[108px] sm:min-h-[114px] flex-col justify-between rounded-2xl border border-slate-800/90 bg-gradient-to-b from-[#0f192f] to-[#0a1120] p-4 sm:p-5 shadow-lg shadow-black/25"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-[12px] sm:text-[13px] font-medium text-slate-400 leading-[1.4] line-clamp-2">
                      {t.admin.analytics.activeTemplates}
                    </p>
                    <span className="flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/80 text-slate-200">
                      <FileText className="h-4 w-4" />
                    </span>
                  </div>
                  <p className="mt-3 font-mono-tabular text-[28px] sm:text-[32px] font-bold leading-none tracking-tight text-slate-100">
                    <AnimatedCount value={data.templates.length} />
                  </p>
                </motion.div>
              </div>

              <motion.section
                {...fadeUp(0.14)}
                className={`${cardSurfaceClass} p-5 sm:p-6 space-y-4`}
              >
                <div className="flex items-center gap-2.5 border-b border-slate-800/80 pb-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/12 text-emerald-400">
                    <BarChart3 className="h-4 w-4" />
                  </span>
                  <h2 className="font-display text-[16px] font-semibold text-white">
                    {t.admin.analytics.categoryBreakdown}
                  </h2>
                </div>
                {data.byCategory.length === 0 ? (
                  <p className="py-4 text-[13px] text-slate-400 leading-relaxed">
                    {t.admin.analytics.noDataYet}
                  </p>
                ) : (
                  <div className="divide-y divide-slate-800/75">
                    {data.byCategory.map((row) => (
                      <div
                        key={row.category_id}
                        className="flex min-h-[48px] items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-xl transition-colors duration-150 hover:bg-slate-800/35 text-[13.5px]"
                      >
                        <span className="min-w-0 flex-1 break-words font-medium text-slate-200">
                          {row.category_id}
                        </span>
                        <span className="inline-flex min-w-[36px] items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono-tabular text-[12.5px] font-semibold text-emerald-300 shrink-0">
                          {row.count}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.section>
            </div>
          )}

          {/* 2. CATEGORIES TAB */}
          {activeTab === 'categories' && (
            <div className="space-y-5">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setEditingCategory({
                      title_en: '',
                      title_fa: '',
                      title_ps: '',
                      description_en: '',
                      description_fa: '',
                      description_ps: '',
                      default_ban_type: 'Account Review',
                      recommended_channel: 'personal',
                      icon: 'ShieldAlert',
                      sort_order: data.categories.length + 1,
                      enabled: 1,
                    })
                  }
                  className={primaryBtnClass}
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  <span>{t.admin.common.add}</span>
                </button>
              </div>

              {editingCategory && (
                <form onSubmit={(e) => void saveCategory(e)} className={formCardClass}>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>English Title *</label>
                      <input
                        placeholder="English Title *"
                        required
                        value={editingCategory.title_en || ''}
                        onChange={(e) =>
                          setEditingCategory({...editingCategory, title_en: e.target.value})
                        }
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Dari Title (دری)</label>
                      <input
                        placeholder="Dari Title (دری)"
                        value={editingCategory.title_fa || ''}
                        onChange={(e) =>
                          setEditingCategory({...editingCategory, title_fa: e.target.value})
                        }
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Pashto Title (پښتو)</label>
                      <input
                        placeholder="Pashto Title (پښتو)"
                        value={editingCategory.title_ps || ''}
                        onChange={(e) =>
                          setEditingCategory({...editingCategory, title_ps: e.target.value})
                        }
                        className={fieldInputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>English Description</label>
                      <input
                        placeholder="English Description"
                        value={editingCategory.description_en || ''}
                        onChange={(e) =>
                          setEditingCategory({...editingCategory, description_en: e.target.value})
                        }
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Dari Description</label>
                      <input
                        placeholder="Dari Description"
                        value={editingCategory.description_fa || ''}
                        onChange={(e) =>
                          setEditingCategory({...editingCategory, description_fa: e.target.value})
                        }
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Pashto Description</label>
                      <input
                        placeholder="Pashto Description"
                        value={editingCategory.description_ps || ''}
                        onChange={(e) =>
                          setEditingCategory({...editingCategory, description_ps: e.target.value})
                        }
                        className={fieldInputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Default Ban Type</label>
                      <input
                        placeholder="Default Ban Type"
                        value={editingCategory.default_ban_type || ''}
                        onChange={(e) =>
                          setEditingCategory({...editingCategory, default_ban_type: e.target.value})
                        }
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Recommended Channel</label>
                      <select
                        value={editingCategory.recommended_channel || 'personal'}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            recommended_channel: e.target.value as
                              | 'personal'
                              | 'business'
                              | 'general',
                          })
                        }
                        className={fieldInputClass}
                      >
                        <option value="personal">personal</option>
                        <option value="business">business</option>
                        <option value="general">general</option>
                      </select>
                    </div>
                    <label className="flex h-12 cursor-pointer items-center gap-2.5 rounded-xl border border-slate-700/70 bg-[#060d1a]/80 px-3.5 text-[13px] font-medium text-slate-200 transition-colors hover:border-slate-600">
                      <input
                        type="checkbox"
                        checked={Boolean(editingCategory.enabled)}
                        onChange={(e) =>
                          setEditingCategory({
                            ...editingCategory,
                            enabled: e.target.checked ? 1 : 0,
                          })
                        }
                        className="h-4 w-4 rounded accent-emerald-500"
                      />
                      <span>{t.admin.common.enabled}</span>
                    </label>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-1">
                    <button type="submit" className={primaryBtnClass}>
                      {t.admin.common.save}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingCategory(null)}
                      className={secondaryBtnClass}
                    >
                      {t.admin.common.cancel}
                    </button>
                  </div>
                </form>
              )}

              <div className={`${cardSurfaceClass} divide-y divide-slate-800/75 overflow-hidden`}>
                {data.categories.map((cat) => (
                  <div
                    key={cat.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:px-5 sm:py-4 transition-colors duration-150 hover:bg-slate-800/30"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-[14px] sm:text-[15px] font-semibold text-white leading-snug break-words">
                        {cat.title_en} · {cat.title_fa}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-400">
                        <span className="font-mono-tabular text-slate-400 break-all">{cat.id}</span>
                        <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                          {cat.recommended_channel}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                            cat.enabled
                              ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300'
                              : 'border-slate-700/80 bg-slate-800/60 text-slate-400'
                          }`}
                        >
                          {cat.enabled ? t.admin.common.enabled : t.admin.common.disabled}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingCategory(cat)}
                        className={rowEditBtnClass}
                      >
                        {t.admin.common.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteCategory(cat.id)}
                        className={rowDeleteBtnClass}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. TEMPLATES TAB */}
          {activeTab === 'templates' && (
            <div className="space-y-5">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setEditingTemplate({
                      category_id: data.categories[0]?.id || 'account-banned',
                      name: '',
                      language: 'en',
                      subject_template: 'WhatsApp Support Request — {{phone}}',
                      body_template:
                        'Dear WhatsApp Support Team,\n\nPhone: {{phone}}\n{{explanation}}',
                      account_type_scope: 'all',
                      is_default: 0,
                    })
                  }
                  className={primaryBtnClass}
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  <span>{t.admin.common.add}</span>
                </button>
              </div>

              {editingTemplate && (
                <form onSubmit={(e) => void saveTemplate(e)} className={formCardClass}>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Category</label>
                      <select
                        value={editingTemplate.category_id || ''}
                        onChange={(e) =>
                          setEditingTemplate({...editingTemplate, category_id: e.target.value})
                        }
                        className={fieldInputClass}
                      >
                        {data.categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.title_en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Template Name *</label>
                      <input
                        required
                        placeholder="Template Name *"
                        value={editingTemplate.name || ''}
                        onChange={(e) =>
                          setEditingTemplate({...editingTemplate, name: e.target.value})
                        }
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Language</label>
                      <select
                        value={editingTemplate.language || 'en'}
                        onChange={(e) =>
                          setEditingTemplate({
                            ...editingTemplate,
                            language: e.target.value as AppLanguage,
                          })
                        }
                        className={fieldInputClass}
                      >
                        <option value="en">English (en)</option>
                        <option value="fa">Dari (fa)</option>
                        <option value="ps">Pashto (ps)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>
                      Subject Template (supports {'{{phone}}'}, {'{{accountType}}'})
                    </label>
                    <input
                      required
                      placeholder="Subject Template (supports {{phone}}, {{accountType}})"
                      value={editingTemplate.subject_template || ''}
                      onChange={(e) =>
                        setEditingTemplate({...editingTemplate, subject_template: e.target.value})
                      }
                      className={fieldInputClass}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>Body Template</label>
                    <textarea
                      required
                      rows={8}
                      placeholder="Body Template (supports {{phone}}, {{accountType}}, {{category}}, {{banType}}, {{explanation}}, {{contactEmailLine}})"
                      value={editingTemplate.body_template || ''}
                      onChange={(e) =>
                        setEditingTemplate({...editingTemplate, body_template: e.target.value})
                      }
                      className={`${fieldTextareaClass} font-mono-tabular text-[13px]`}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-slate-200">
                      <input
                        type="checkbox"
                        checked={Boolean(editingTemplate.is_default)}
                        onChange={(e) =>
                          setEditingTemplate({
                            ...editingTemplate,
                            is_default: e.target.checked ? 1 : 0,
                          })
                        }
                        className="h-4 w-4 rounded accent-emerald-500"
                      />
                      <span>{t.admin.common.setDefault}</span>
                    </label>
                    <div className="flex items-center gap-2.5">
                      <button type="submit" className={primaryBtnClass}>
                        {t.admin.common.save}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTemplate(null)}
                        className={secondaryBtnClass}
                      >
                        {t.admin.common.cancel}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className={`${cardSurfaceClass} divide-y divide-slate-800/75 overflow-hidden`}>
                {data.templates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:px-5 sm:py-4 transition-colors duration-150 hover:bg-slate-800/30"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-[14px] sm:text-[15px] font-semibold text-white leading-snug break-words">
                        {tpl.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-400">
                        <span className="font-mono-tabular text-slate-400 break-all">
                          {tpl.category_id}
                        </span>
                        <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                          {tpl.language.toUpperCase()}
                        </span>
                        {Boolean(tpl.is_default) && (
                          <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                            {t.admin.common.defaultLabel}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingTemplate(tpl)}
                        className={rowEditBtnClass}
                      >
                        {t.admin.common.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteTemplate(tpl.id)}
                        className={rowDeleteBtnClass}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 4. VERIFIED SUPPORT EMAILS TAB */}
          {activeTab === 'emails' && (
            <div className="space-y-5">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setEditingEmail({
                      label: '',
                      email: '',
                      channel_type: 'general',
                      verified: 0,
                      is_default: 0,
                      notes: '',
                    })
                  }
                  className={primaryBtnClass}
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  <span>{t.admin.common.add}</span>
                </button>
              </div>

              {editingEmail && (
                <form onSubmit={(e) => void saveEmail(e)} className={formCardClass}>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Channel Label *</label>
                      <input
                        required
                        placeholder="Channel Label *"
                        value={editingEmail.label || ''}
                        onChange={(e) => setEditingEmail({...editingEmail, label: e.target.value})}
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Support Email *</label>
                      <input
                        required
                        type="email"
                        dir="ltr"
                        placeholder="support@support.whatsapp.com"
                        value={editingEmail.email || ''}
                        onChange={(e) => setEditingEmail({...editingEmail, email: e.target.value})}
                        className={`${fieldInputClass} font-mono-tabular`}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Channel Type</label>
                      <select
                        value={editingEmail.channel_type || 'general'}
                        onChange={(e) =>
                          setEditingEmail({
                            ...editingEmail,
                            channel_type: e.target.value as 'personal' | 'business' | 'general',
                          })
                        }
                        className={fieldInputClass}
                      >
                        <option value="personal">personal</option>
                        <option value="business">business</option>
                        <option value="general">general</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>Verification Notes</label>
                    <input
                      placeholder="Verification Notes"
                      value={editingEmail.notes || ''}
                      onChange={(e) => setEditingEmail({...editingEmail, notes: e.target.value})}
                      className={fieldInputClass}
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <div className="flex flex-wrap items-center gap-5">
                      <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-emerald-300">
                        <input
                          type="checkbox"
                          checked={Boolean(editingEmail.verified)}
                          onChange={(e) =>
                            setEditingEmail({...editingEmail, verified: e.target.checked ? 1 : 0})
                          }
                          className="h-4 w-4 rounded accent-emerald-500"
                        />
                        <span>{t.admin.common.verified}</span>
                      </label>
                      <label className="inline-flex cursor-pointer items-center gap-2.5 text-[13px] font-medium text-slate-300">
                        <input
                          type="checkbox"
                          checked={Boolean(editingEmail.is_default)}
                          disabled={!editingEmail.verified}
                          onChange={(e) =>
                            setEditingEmail({...editingEmail, is_default: e.target.checked ? 1 : 0})
                          }
                          className="h-4 w-4 rounded accent-emerald-500 disabled:opacity-40"
                        />
                        <span>{t.admin.common.setDefault}</span>
                      </label>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <button type="submit" className={primaryBtnClass}>
                        {t.admin.common.save}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingEmail(null)}
                        className={secondaryBtnClass}
                      >
                        {t.admin.common.cancel}
                      </button>
                    </div>
                  </div>
                </form>
              )}

              <div className={`${cardSurfaceClass} divide-y divide-slate-800/75 overflow-hidden`}>
                {data.emails.map((em) => (
                  <div
                    key={em.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:px-5 sm:py-4 transition-colors duration-150 hover:bg-slate-800/30"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-[14px] sm:text-[15px] font-semibold text-white leading-snug break-words">
                        {em.label}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-400">
                        <span dir="ltr" className="font-mono-tabular text-slate-200 break-all">
                          {em.email}
                        </span>
                        <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 text-[11px] font-medium text-slate-300">
                          {em.channel_type}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                            em.verified
                              ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300'
                              : 'border-amber-500/30 bg-amber-500/12 text-amber-300'
                          }`}
                        >
                          {em.verified ? t.admin.common.verified : t.admin.common.unverified}
                        </span>
                        {Boolean(em.is_default) && (
                          <span className="inline-flex items-center rounded-md border border-teal-500/30 bg-teal-500/12 px-2 py-0.5 text-[11px] font-medium text-teal-300">
                            {t.admin.common.defaultLabel}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingEmail(em)}
                        className={rowEditBtnClass}
                      >
                        {t.admin.common.edit}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteEmail(em.id)}
                        className={rowDeleteBtnClass}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. LANGUAGES TAB */}
          {activeTab === 'languages' && (
            <div className={`${cardSurfaceClass} divide-y divide-slate-800/75 overflow-hidden`}>
              {data.languages.map((l) => (
                <div
                  key={l.code}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:px-5 sm:py-4 transition-colors duration-150 hover:bg-slate-800/30"
                >
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-[14px] sm:text-[15px] font-semibold text-white leading-snug">
                      {l.native_name} ({l.name})
                    </p>
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-slate-400">
                      <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 font-mono-tabular text-[11px] font-semibold text-slate-300">
                        {l.code.toUpperCase()}
                      </span>
                      <span className="inline-flex items-center rounded-md border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 font-mono-tabular text-[11px] font-medium text-slate-300">
                        {l.dir.toUpperCase()}
                      </span>
                      {Boolean(l.is_default) && (
                        <span className="inline-flex items-center rounded-md border border-emerald-500/30 bg-emerald-500/12 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          {t.admin.common.defaultLabel}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => void updateLanguage(l.code, !l.enabled, Boolean(l.is_default))}
                      className={`inline-flex h-9 items-center justify-center rounded-xl border px-3.5 text-[12px] font-medium transition-all duration-150 active:scale-[0.97] whitespace-nowrap ${
                        l.enabled
                          ? 'border-emerald-500/35 bg-emerald-500/12 text-emerald-300 hover:bg-emerald-500/20'
                          : 'border-slate-700/80 bg-[#0d172b] text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {l.enabled ? t.admin.common.enabled : t.admin.common.disabled}
                    </button>
                    {!l.is_default && (
                      <button
                        type="button"
                        onClick={() => void updateLanguage(l.code, true, true)}
                        className="inline-flex h-9 items-center justify-center rounded-xl border border-emerald-500/40 bg-emerald-600/20 px-3.5 text-[12px] font-semibold text-emerald-300 transition-all duration-150 hover:bg-emerald-600/30 active:scale-[0.97] whitespace-nowrap"
                      >
                        {t.admin.common.setDefault}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 6. ANNOUNCEMENTS TAB */}
          {activeTab === 'announcements' && (
            <div className="space-y-5">
              <form onSubmit={(e) => void createAnnouncement(e)} className={`${cardSurfaceClass} p-5 sm:p-6 space-y-4`}>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>Title (English) *</label>
                    <input
                      required
                      placeholder="Title (English) *"
                      value={newAnnouncement.title_en}
                      onChange={(e) =>
                        setNewAnnouncement({...newAnnouncement, title_en: e.target.value})
                      }
                      className={fieldInputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>Title (Dari)</label>
                    <input
                      placeholder="Title (Dari)"
                      value={newAnnouncement.title_fa}
                      onChange={(e) =>
                        setNewAnnouncement({...newAnnouncement, title_fa: e.target.value})
                      }
                      className={fieldInputClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>Title (Pashto)</label>
                    <input
                      placeholder="Title (Pashto)"
                      value={newAnnouncement.title_ps}
                      onChange={(e) =>
                        setNewAnnouncement({...newAnnouncement, title_ps: e.target.value})
                      }
                      className={fieldInputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>Message (English) *</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Message (English) *"
                      value={newAnnouncement.message_en}
                      onChange={(e) =>
                        setNewAnnouncement({...newAnnouncement, message_en: e.target.value})
                      }
                      className={fieldTextareaClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>Message (Dari)</label>
                    <textarea
                      rows={3}
                      placeholder="Message (Dari)"
                      value={newAnnouncement.message_fa}
                      onChange={(e) =>
                        setNewAnnouncement({...newAnnouncement, message_fa: e.target.value})
                      }
                      className={fieldTextareaClass}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className={fieldLabelClass}>Message (Pashto)</label>
                    <textarea
                      rows={3}
                      placeholder="Message (Pashto)"
                      value={newAnnouncement.message_ps}
                      onChange={(e) =>
                        setNewAnnouncement({...newAnnouncement, message_ps: e.target.value})
                      }
                      className={fieldTextareaClass}
                    />
                  </div>
                </div>

                <div className="pt-1">
                  <button type="submit" className={primaryBtnClass}>
                    <Plus className="h-4 w-4 shrink-0" />
                    <span>{t.admin.common.add}</span>
                  </button>
                </div>
              </form>

              <div className={`${cardSurfaceClass} divide-y divide-slate-800/75 overflow-hidden`}>
                {data.announcements.map((ann) => (
                  <div
                    key={ann.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 p-4 sm:px-5 sm:py-4 transition-colors duration-150 hover:bg-slate-800/30"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-[14px] sm:text-[15px] font-semibold text-white leading-snug break-words">
                          {ann.title_en} · {ann.title_fa}
                        </p>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium shrink-0 ${
                            ann.active
                              ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-300'
                              : 'border-slate-700/80 bg-slate-800/60 text-slate-400'
                          }`}
                        >
                          {ann.active ? t.admin.common.enabled : t.admin.common.disabled}
                        </span>
                      </div>
                      <p className="text-[13px] text-slate-400 leading-[1.65] line-clamp-2 break-words">
                        {ann.message_en}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void toggleAnnouncement(ann)}
                        className={rowEditBtnClass}
                      >
                        {ann.active ? t.admin.common.enabled : t.admin.common.disabled}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteAnnouncement(ann.id)}
                        className={rowDeleteBtnClass}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7. APPLICATION CONTENT TAB */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              {Object.entries(contentDrafts).map(([key, val]) => (
                <div key={key} className={`${cardSurfaceClass} p-5 sm:p-6 space-y-4`}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
                    <h3 className="inline-flex items-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono-tabular text-[12px] font-semibold text-emerald-300 break-all">
                      {key}
                    </h3>
                    <button
                      type="button"
                      onClick={() => void saveContentKey(key)}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 px-4 text-[12.5px] font-semibold text-white shadow-[0_6px_18px_-6px_rgba(16,185,129,0.5)] transition-all duration-150 hover:brightness-110 active:scale-[0.98] whitespace-nowrap"
                    >
                      <Check className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.admin.common.save}</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>English</label>
                      <textarea
                        rows={3}
                        value={val.value_en}
                        onChange={(e) =>
                          setContentDrafts((prev) => ({
                            ...prev,
                            [key]: {...prev[key], value_en: e.target.value},
                          }))
                        }
                        placeholder="English"
                        className={fieldTextareaClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Dari (دری)</label>
                      <textarea
                        rows={3}
                        value={val.value_fa}
                        onChange={(e) =>
                          setContentDrafts((prev) => ({
                            ...prev,
                            [key]: {...prev[key], value_fa: e.target.value},
                          }))
                        }
                        placeholder="Dari (دری)"
                        className={fieldTextareaClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Pashto (پښتو)</label>
                      <textarea
                        rows={3}
                        value={val.value_ps}
                        onChange={(e) =>
                          setContentDrafts((prev) => ({
                            ...prev,
                            [key]: {...prev[key], value_ps: e.target.value},
                          }))
                        }
                        placeholder="Pashto (پښتو)"
                        className={fieldTextareaClass}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 8. OPTIONAL USERS TAB */}
          {activeTab === 'users' && (
            <div className="space-y-5">
              <div
                className={`${cardSurfaceClass} p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
              >
                <div className="min-w-0 space-y-1">
                  <p className="font-display text-[16px] font-semibold text-white">
                    Optional User Directory
                  </p>
                  <p className="text-[13px] text-slate-400 leading-[1.7]">
                    End users never face mandatory registration. Enable this directory only if your
                    team maintains optional support profiles.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const next = optionalUsersEnabled ? 'false' : 'true';
                    setContentDrafts((prev) => ({
                      ...prev,
                      optional_users_enabled: {value_en: next, value_fa: next, value_ps: next},
                    }));
                    void authFetch('/api/admin/content/optional_users_enabled', {
                      method: 'PUT',
                      body: JSON.stringify({value_en: next, value_fa: next, value_ps: next}),
                    }).then(() => loadOverview());
                  }}
                  className={`inline-flex h-10 items-center justify-center rounded-xl border px-4 text-[13px] font-semibold transition-all duration-150 active:scale-[0.97] whitespace-nowrap shrink-0 ${
                    optionalUsersEnabled
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                      : 'border-slate-700/80 bg-[#0d172b] text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {optionalUsersEnabled ? t.admin.common.enabled : t.admin.common.disabled}
                </button>
              </div>

              {optionalUsersEnabled && (
                <>
                  <form
                    onSubmit={(e) => void addOptionalUser(e)}
                    className={`${cardSurfaceClass} p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end`}
                  >
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Display Name *</label>
                      <input
                        required
                        placeholder="Display Name *"
                        value={newUser.display_name}
                        onChange={(e) => setNewUser({...newUser, display_name: e.target.value})}
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Optional Email</label>
                      <input
                        type="email"
                        dir="ltr"
                        placeholder="Optional Email"
                        value={newUser.email}
                        onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                        className={fieldInputClass}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className={fieldLabelClass}>Notes</label>
                      <input
                        placeholder="Notes"
                        value={newUser.notes}
                        onChange={(e) => setNewUser({...newUser, notes: e.target.value})}
                        className={fieldInputClass}
                      />
                    </div>
                    <button type="submit" className={`${primaryBtnClass} h-12 w-full`}>
                      {t.admin.common.add}
                    </button>
                  </form>

                  <div className={`${cardSurfaceClass} divide-y divide-slate-800/75 overflow-hidden`}>
                    {data.users.length === 0 ? (
                      <p className="p-6 text-[13px] text-slate-400">
                        No optional user profiles added.
                      </p>
                    ) : (
                      data.users.map((u) => (
                        <div
                          key={u.id}
                          className="flex items-center justify-between gap-3.5 p-4 sm:px-5 sm:py-4 transition-colors duration-150 hover:bg-slate-800/30"
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <p className="text-[14px] sm:text-[15px] font-semibold text-white break-words">
                              {u.display_name}
                            </p>
                            <p className="text-[12.5px] text-slate-400 break-words">
                              <span dir="ltr" className="font-mono-tabular text-slate-300">
                                {u.email || '—'}
                              </span>{' '}
                              · {u.preferred_language.toUpperCase()}
                              {u.notes ? ` · ${u.notes}` : ''}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => void deleteOptionalUser(u.id)}
                            className={rowDeleteBtnClass}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {/* 9. ACTIVITY LOGS TAB */}
          {activeTab === 'logs' && (
            <div className={`${cardSurfaceClass} overflow-hidden`}>
              <div className="overflow-x-auto">
                <table className="w-full text-start text-[13px]">
                  <thead className="border-b border-slate-800/90 bg-[#08101f]/90 text-[12px] text-slate-400">
                    <tr>
                      <th className="px-4 py-3.5 text-start font-semibold whitespace-nowrap">
                        Time
                      </th>
                      <th className="px-4 py-3.5 text-start font-semibold whitespace-nowrap">
                        Actor
                      </th>
                      <th className="px-4 py-3.5 text-start font-semibold whitespace-nowrap">
                        Action
                      </th>
                      <th className="px-4 py-3.5 text-start font-semibold whitespace-nowrap">
                        Target
                      </th>
                      <th className="px-4 py-3.5 text-start font-semibold whitespace-nowrap">
                        Details
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {data.logs.map((log) => (
                      <tr
                        key={log.id}
                        className="transition-colors duration-150 hover:bg-slate-800/35"
                      >
                        <td className="px-4 py-3.5 font-mono-tabular text-[12px] text-slate-400 whitespace-nowrap">
                          {log.created_at}
                        </td>
                        <td className="px-4 py-3.5 font-medium text-slate-200 whitespace-nowrap">
                          {log.actor}
                        </td>
                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center rounded-md border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono-tabular text-[11.5px] font-medium text-emerald-300">
                            {log.action}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-slate-300 break-words max-w-[200px]">
                          {log.target || '—'}
                        </td>
                        <td className="px-4 py-3.5 text-slate-400 leading-relaxed min-w-[180px] max-w-[320px] break-words">
                          {log.details || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 10. BACKUP & RESTORE TAB */}
          {activeTab === 'backup' && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <section className={`${cardSurfaceClass} flex flex-col justify-between p-6 space-y-5`}>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-300 shadow-[0_0_14px_-4px_rgba(16,185,129,0.45)]">
                      <Download className="h-4 w-4" />
                    </span>
                    <h2 className="font-display text-[16px] font-semibold text-white">
                      {t.admin.backup.exportTitle}
                    </h2>
                  </div>
                  <p className="text-[13.5px] text-slate-400 leading-[1.75]">
                    {t.admin.backup.exportDesc}
                  </p>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => void handleDownloadBackup()}
                    className={`${primaryBtnClass} h-[46px] px-5`}
                  >
                    <Download className="h-4 w-4 shrink-0" />
                    <span>{t.admin.backup.downloadBtn}</span>
                  </button>
                </div>
              </section>

              <section className={`${cardSurfaceClass} flex flex-col justify-between p-6 space-y-5`}>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/80 text-emerald-400">
                      <Upload className="h-4 w-4" />
                    </span>
                    <h2 className="font-display text-[16px] font-semibold text-white">
                      {t.admin.backup.restoreTitle}
                    </h2>
                  </div>
                  <p className="text-[13.5px] text-slate-400 leading-[1.75]">
                    {t.admin.backup.restoreDesc}
                  </p>
                </div>
                <div>
                  <label className={`${secondaryBtnClass} h-[46px] cursor-pointer px-5`}>
                    <Upload className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{t.admin.backup.uploadBtn}</span>
                    <input
                      type="file"
                      accept="application/json,.json"
                      onChange={(e) => void handleRestoreFile(e)}
                      className="hidden"
                    />
                  </label>
                </div>
              </section>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
};

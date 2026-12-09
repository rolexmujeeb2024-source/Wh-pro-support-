import 'dotenv/config';
import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import {createServer as createViteServer} from 'vite';
import {
  claimFirstRunAdmin,
  createSessionToken,
  getAdminAuthStatus,
  requireAdminAuth,
  revokeSessionToken,
  verifyAdminCredentials,
} from './server/auth.ts';
import {db, initializeDatabase, logActivity} from './server/db.ts';

initializeDatabase();

const app = express();
const PORT = 3000;

app.use(express.json({limit: '2mb'}));

// Basic security headers (avoid X-Frame-Options because preview runs inside AI Studio iframe)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function isValidEmail(email: string): boolean {
  if (!email || email.length > 254) return false;
  if (/[\r\n]/.test(email)) return false;
  return EMAIL_REGEX.test(email.trim());
}

function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `item-${crypto.randomBytes(4).toString('hex')}`;
}

// ============================================================================
// PUBLIC BOOTSTRAP & USER METRICS API (NO LOGIN REQUIRED FOR END USERS)
// ============================================================================

app.get('/api/bootstrap', (_req, res) => {
  const categories = db
    .prepare('SELECT * FROM support_categories WHERE enabled = 1 ORDER BY sort_order ASC, id ASC')
    .all();
  const templates = db
    .prepare('SELECT * FROM report_templates ORDER BY is_default DESC, updated_at DESC')
    .all();
  const verifiedEmails = db
    .prepare('SELECT * FROM support_emails WHERE verified = 1 ORDER BY is_default DESC, label ASC')
    .all();
  const languages = db
    .prepare('SELECT * FROM languages WHERE enabled = 1 ORDER BY is_default DESC, code ASC')
    .all();
  const announcements = db
    .prepare('SELECT * FROM announcements WHERE active = 1 ORDER BY created_at DESC')
    .all();
  const contentRows = db.prepare('SELECT * FROM app_content').all() as Array<{
    key: string;
    value_fa: string;
    value_en: string;
    value_ps: string;
  }>;

  const content: Record<string, {fa: string; en: string; ps: string}> = {};
  for (const row of contentRows) {
    content[row.key] = {fa: row.value_fa, en: row.value_en, ps: row.value_ps};
  }

  res.json({
    categories,
    templates,
    verifiedEmails,
    languages,
    announcements,
    content,
  });
});

// Record anonymized report preparation / user-confirmed sent status for admin analytics
app.post('/api/metrics/report', (req, res) => {
  const {clientReportId, categoryId, accountType, banType, templateLanguage, status} = req.body || {};
  const allowedStatuses = new Set(['prepared', 'opened_gmail', 'confirmed_sent']);
  if (
    typeof clientReportId !== 'string' ||
    !clientReportId.trim() ||
    typeof categoryId !== 'string' ||
    !categoryId.trim() ||
    !allowedStatuses.has(status)
  ) {
    res.status(400).json({error: 'Invalid report metric payload.'});
    return;
  }

  const safeAccountType = accountType === 'business' ? 'business' : 'personal';
  const safeBanType = typeof banType === 'string' ? banType.slice(0, 80) : 'Standard';
  const safeLang = ['en', 'fa', 'ps'].includes(templateLanguage) ? templateLanguage : 'en';

  db.prepare(`
    INSERT INTO report_metrics (client_report_id, category_id, account_type, ban_type, template_language, status)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(client_report_id) DO UPDATE SET
      status = excluded.status,
      updated_at = datetime('now')
  `).run(clientReportId.slice(0, 64), categoryId.slice(0, 64), safeAccountType, safeBanType, safeLang, status);

  logActivity('user', `REPORT_${status.toUpperCase()}`, categoryId.slice(0, 64), `${safeAccountType} · ${safeBanType}`);
  res.json({ok: true});
});

// ============================================================================
// ADMIN AUTHENTICATION ROUTES
// ============================================================================

app.get('/api/admin/status', (_req, res) => {
  res.json(getAdminAuthStatus());
});

app.post('/api/admin/setup', (req, res) => {
  const {username, password} = req.body || {};
  if (typeof password !== 'string') {
    res.status(400).json({error: 'Password is required.'});
    return;
  }
  const result = claimFirstRunAdmin(typeof username === 'string' ? username : 'admin', password);
  if (!result.ok) {
    res.status(400).json({error: result.error});
    return;
  }
  const cleanUser = typeof username === 'string' && username.trim() ? username.trim() : 'admin';
  const session = createSessionToken(cleanUser);
  res.json({ok: true, token: session.token, expiresAt: session.expiresAt, username: cleanUser});
});

app.post('/api/admin/login', (req, res) => {
  const {username, password} = req.body || {};
  if (typeof password !== 'string' || !password) {
    res.status(400).json({error: 'Password is required.'});
    return;
  }
  const status = getAdminAuthStatus();
  if (status.needsSetup) {
    res.status(400).json({error: 'Admin password must be initialized first.'});
    return;
  }
  const verification = verifyAdminCredentials(typeof username === 'string' ? username : '', password);
  if (!verification.valid) {
    logActivity('admin', 'ADMIN_LOGIN_FAILED', typeof username === 'string' ? username : 'admin', 'Invalid credentials.');
    res.status(401).json({error: 'Invalid administrator credentials.'});
    return;
  }
  const session = createSessionToken(verification.username);
  logActivity('admin', 'ADMIN_LOGIN_SUCCESS', verification.username, 'Admin authenticated.');
  res.json({
    ok: true,
    token: session.token,
    expiresAt: session.expiresAt,
    username: verification.username,
  });
});

app.post('/api/admin/logout', requireAdminAuth, (req, res) => {
  const r = req as express.Request & {adminToken?: string; adminUser?: string};
  if (r.adminToken) {
    revokeSessionToken(r.adminToken);
  }
  logActivity('admin', 'ADMIN_LOGOUT', r.adminUser || 'admin', 'Admin signed out.');
  res.json({ok: true});
});

// ============================================================================
// PROTECTED ADMIN PANEL API (ALL ROUTES REQUIRE VALID BEARER SESSION)
// ============================================================================

app.get('/api/admin/overview', requireAdminAuth, (_req, res) => {
  const metrics = db.prepare(`
    SELECT
      COUNT(*) as totalReports,
      SUM(CASE WHEN status = 'confirmed_sent' THEN 1 ELSE 0 END) as confirmedSent,
      SUM(CASE WHEN status = 'opened_gmail' THEN 1 ELSE 0 END) as openedGmail,
      SUM(CASE WHEN status = 'prepared' THEN 1 ELSE 0 END) as preparedOnly
    FROM report_metrics
  `).get();

  const byCategory = db.prepare(`
    SELECT category_id, COUNT(*) as count
    FROM report_metrics
    GROUP BY category_id
    ORDER BY count DESC
  `).all();

  const categories = db.prepare('SELECT * FROM support_categories ORDER BY sort_order ASC, id ASC').all();
  const templates = db.prepare('SELECT * FROM report_templates ORDER BY category_id ASC, is_default DESC').all();
  const emails = db.prepare('SELECT * FROM support_emails ORDER BY is_default DESC, verified DESC, label ASC').all();
  const languages = db.prepare('SELECT * FROM languages ORDER BY is_default DESC, code ASC').all();
  const announcements = db.prepare('SELECT * FROM announcements ORDER BY created_at DESC').all();
  const content = db.prepare('SELECT * FROM app_content ORDER BY key ASC').all();
  const users = db.prepare('SELECT * FROM optional_users ORDER BY created_at DESC').all();
  const logs = db.prepare('SELECT * FROM activity_logs ORDER BY id DESC LIMIT 100').all();

  res.json({
    metrics,
    byCategory,
    categories,
    templates,
    emails,
    languages,
    announcements,
    content,
    users,
    logs,
  });
});

// --- Support Categories CRUD ---
app.post('/api/admin/categories', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const titleEn = String(body.title_en || '').trim();
  const titleFa = String(body.title_fa || titleEn).trim();
  const titlePs = String(body.title_ps || titleEn).trim();
  if (!titleEn) {
    res.status(400).json({error: 'English category title is required.'});
    return;
  }
  const id = sanitizeId(body.id || titleEn);
  const sortOrder = Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 99;
  const enabled = body.enabled ? 1 : 0;
  const recommendedChannel = ['personal', 'business', 'general'].includes(body.recommended_channel)
    ? body.recommended_channel
    : 'personal';

  try {
    db.prepare(`
      INSERT INTO support_categories (
        id, slug, icon, sort_order, enabled, default_ban_type, recommended_channel,
        title_fa, title_en, title_ps, description_fa, description_en, description_ps
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      id,
      id,
      String(body.icon || 'ShieldAlert').slice(0, 40),
      sortOrder,
      enabled,
      String(body.default_ban_type || 'Account Review').slice(0, 80),
      recommendedChannel,
      titleFa.slice(0, 120),
      titleEn.slice(0, 120),
      titlePs.slice(0, 120),
      String(body.description_fa || '').slice(0, 300),
      String(body.description_en || '').slice(0, 300),
      String(body.description_ps || '').slice(0, 300),
    );
    logActivity('admin', 'CATEGORY_CREATED', id, titleEn);
    res.status(201).json({ok: true, id});
  } catch {
    res.status(409).json({error: 'A category with this identifier already exists.'});
  }
});

app.put('/api/admin/categories/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const body = req.body || {};
  const titleEn = String(body.title_en || '').trim();
  if (!titleEn) {
    res.status(400).json({error: 'English category title is required.'});
    return;
  }
  const recommendedChannel = ['personal', 'business', 'general'].includes(body.recommended_channel)
    ? body.recommended_channel
    : 'personal';

  const result = db.prepare(`
    UPDATE support_categories SET
      icon = ?,
      sort_order = ?,
      enabled = ?,
      default_ban_type = ?,
      recommended_channel = ?,
      title_fa = ?,
      title_en = ?,
      title_ps = ?,
      description_fa = ?,
      description_en = ?,
      description_ps = ?,
      updated_at = datetime('now')
    WHERE id = ?
  `).run(
    String(body.icon || 'ShieldAlert').slice(0, 40),
    Number.isFinite(Number(body.sort_order)) ? Number(body.sort_order) : 0,
    body.enabled ? 1 : 0,
    String(body.default_ban_type || 'Account Review').slice(0, 80),
    recommendedChannel,
    String(body.title_fa || titleEn).slice(0, 120),
    titleEn.slice(0, 120),
    String(body.title_ps || titleEn).slice(0, 120),
    String(body.description_fa || '').slice(0, 300),
    String(body.description_en || '').slice(0, 300),
    String(body.description_ps || '').slice(0, 300),
    id,
  );
  if (result.changes === 0) {
    res.status(404).json({error: 'Category not found.'});
    return;
  }
  logActivity('admin', 'CATEGORY_UPDATED', id, titleEn);
  res.json({ok: true});
});

app.delete('/api/admin/categories/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const result = db.prepare('DELETE FROM support_categories WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({error: 'Category not found.'});
    return;
  }
  logActivity('admin', 'CATEGORY_DELETED', id, 'Removed support category.');
  res.json({ok: true});
});

// --- Report Templates CRUD ---
app.post('/api/admin/templates', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const categoryId = String(body.category_id || '').trim();
  const name = String(body.name || '').trim();
  const subjectTemplate = String(body.subject_template || '').trim();
  const bodyTemplate = String(body.body_template || '').trim();
  if (!categoryId || !name || !subjectTemplate || !bodyTemplate) {
    res.status(400).json({error: 'Category, name, subject, and body template are required.'});
    return;
  }
  const id = sanitizeId(body.id || `tpl-${categoryId}-${Date.now()}`);
  const language = ['en', 'fa', 'ps'].includes(body.language) ? body.language : 'en';
  const scope = ['all', 'personal', 'business'].includes(body.account_type_scope)
    ? body.account_type_scope
    : 'all';
  const isDefault = body.is_default ? 1 : 0;

  db.transaction(() => {
    if (isDefault) {
      db.prepare('UPDATE report_templates SET is_default = 0 WHERE category_id = ? AND language = ?').run(
        categoryId,
        language,
      );
    }
    db.prepare(`
      INSERT INTO report_templates (
        id, category_id, name, language, subject_template, body_template, account_type_scope, is_default
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(id, categoryId, name.slice(0, 120), language, subjectTemplate.slice(0, 220), bodyTemplate.slice(0, 8000), scope, isDefault);
  })();

  logActivity('admin', 'TEMPLATE_CREATED', id, `${name} (${language})`);
  res.status(201).json({ok: true, id});
});

app.put('/api/admin/templates/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const body = req.body || {};
  const categoryId = String(body.category_id || '').trim();
  const name = String(body.name || '').trim();
  const subjectTemplate = String(body.subject_template || '').trim();
  const bodyTemplate = String(body.body_template || '').trim();
  if (!categoryId || !name || !subjectTemplate || !bodyTemplate) {
    res.status(400).json({error: 'Category, name, subject, and body template are required.'});
    return;
  }
  const language = ['en', 'fa', 'ps'].includes(body.language) ? body.language : 'en';
  const scope = ['all', 'personal', 'business'].includes(body.account_type_scope)
    ? body.account_type_scope
    : 'all';
  const isDefault = body.is_default ? 1 : 0;

  let changes = 0;
  db.transaction(() => {
    if (isDefault) {
      db.prepare('UPDATE report_templates SET is_default = 0 WHERE category_id = ? AND language = ?').run(
        categoryId,
        language,
      );
    }
    const result = db.prepare(`
      UPDATE report_templates SET
        category_id = ?,
        name = ?,
        language = ?,
        subject_template = ?,
        body_template = ?,
        account_type_scope = ?,
        is_default = ?,
        updated_at = datetime('now')
      WHERE id = ?
    `).run(categoryId, name.slice(0, 120), language, subjectTemplate.slice(0, 220), bodyTemplate.slice(0, 8000), scope, isDefault, id);
    changes = result.changes;
  })();

  if (changes === 0) {
    res.status(404).json({error: 'Template not found.'});
    return;
  }
  logActivity('admin', 'TEMPLATE_UPDATED', id, `${name} (${language})`);
  res.json({ok: true});
});

app.delete('/api/admin/templates/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const result = db.prepare('DELETE FROM report_templates WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({error: 'Template not found.'});
    return;
  }
  logActivity('admin', 'TEMPLATE_DELETED', id, 'Removed report template.');
  res.json({ok: true});
});

// --- Support Emails CRUD & Verification ---
app.post('/api/admin/emails', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const label = String(body.label || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  if (!label || !isValidEmail(email)) {
    res.status(400).json({error: 'Valid label and email address are required.'});
    return;
  }
  const id = sanitizeId(body.id || `email-${Date.now()}`);
  const channelType = ['personal', 'business', 'general'].includes(body.channel_type)
    ? body.channel_type
    : 'general';
  const verified = body.verified ? 1 : 0;
  const isDefault = body.is_default && verified ? 1 : 0;

  try {
    db.transaction(() => {
      if (isDefault) {
        db.prepare('UPDATE support_emails SET is_default = 0').run();
      }
      db.prepare(`
        INSERT INTO support_emails (id, label, email, channel_type, verified, is_default, notes, verified_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, CASE WHEN ? = 1 THEN datetime('now') ELSE NULL END)
      `).run(id, label.slice(0, 120), email, channelType, verified, isDefault, String(body.notes || '').slice(0, 300), verified);
    })();
    logActivity('admin', 'SUPPORT_EMAIL_ADDED', email, verified ? 'Verified' : 'Pending verification');
    res.status(201).json({ok: true, id});
  } catch {
    res.status(409).json({error: 'This support email address already exists.'});
  }
});

app.put('/api/admin/emails/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const body = req.body || {};
  const label = String(body.label || '').trim();
  const email = String(body.email || '').trim().toLowerCase();
  if (!label || !isValidEmail(email)) {
    res.status(400).json({error: 'Valid label and email address are required.'});
    return;
  }
  const channelType = ['personal', 'business', 'general'].includes(body.channel_type)
    ? body.channel_type
    : 'general';
  const verified = body.verified ? 1 : 0;
  const isDefault = body.is_default && verified ? 1 : 0;

  let changes = 0;
  db.transaction(() => {
    if (isDefault) {
      db.prepare('UPDATE support_emails SET is_default = 0').run();
    }
    const result = db.prepare(`
      UPDATE support_emails SET
        label = ?,
        email = ?,
        channel_type = ?,
        verified = ?,
        is_default = ?,
        notes = ?,
        verified_at = CASE WHEN ? = 1 THEN COALESCE(verified_at, datetime('now')) ELSE NULL END
      WHERE id = ?
    `).run(label.slice(0, 120), email, channelType, verified, isDefault, String(body.notes || '').slice(0, 300), verified, id);
    changes = result.changes;
  })();

  if (changes === 0) {
    res.status(404).json({error: 'Support email not found.'});
    return;
  }
  logActivity('admin', 'SUPPORT_EMAIL_UPDATED', email, verified ? 'Verified' : 'Unverified');
  res.json({ok: true});
});

app.delete('/api/admin/emails/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const verifiedRemaining = (
    db.prepare('SELECT COUNT(*) as c FROM support_emails WHERE verified = 1 AND id != ?').get(id) as {c: number}
  ).c;
  if (verifiedRemaining === 0) {
    res.status(400).json({error: 'At least one verified official support email must remain active.'});
    return;
  }
  const result = db.prepare('DELETE FROM support_emails WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({error: 'Support email not found.'});
    return;
  }
  logActivity('admin', 'SUPPORT_EMAIL_DELETED', id, 'Removed support email.');
  res.json({ok: true});
});

// --- Languages Management ---
app.put('/api/admin/languages/:code', requireAdminAuth, (req, res) => {
  const code = req.params.code;
  const body = req.body || {};
  const enabled = body.enabled ? 1 : 0;
  const isDefault = body.is_default ? 1 : 0;

  if (!enabled && isDefault) {
    res.status(400).json({error: 'Default language must remain enabled.'});
    return;
  }

  let changes = 0;
  db.transaction(() => {
    if (isDefault) {
      db.prepare('UPDATE languages SET is_default = 0').run();
    }
    const result = db.prepare(`
      UPDATE languages SET enabled = ?, is_default = ? WHERE code = ?
    `).run(isDefault ? 1 : enabled, isDefault, code);
    changes = result.changes;
  })();

  if (changes === 0) {
    res.status(404).json({error: 'Language not found.'});
    return;
  }
  logActivity('admin', 'LANGUAGE_UPDATED', code, `enabled=${enabled}, default=${isDefault}`);
  res.json({ok: true});
});

// --- Announcements CRUD ---
app.post('/api/admin/announcements', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const titleEn = String(body.title_en || '').trim();
  const messageEn = String(body.message_en || '').trim();
  if (!titleEn || !messageEn) {
    res.status(400).json({error: 'Announcement title and message are required.'});
    return;
  }
  const id = sanitizeId(`ann-${Date.now()}`);
  const severity = ['info', 'warning', 'success'].includes(body.severity) ? body.severity : 'info';

  db.prepare(`
    INSERT INTO announcements (
      id, title_fa, title_en, title_ps, message_fa, message_en, message_ps, severity, active
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    String(body.title_fa || titleEn).slice(0, 140),
    titleEn.slice(0, 140),
    String(body.title_ps || titleEn).slice(0, 140),
    String(body.message_fa || messageEn).slice(0, 600),
    messageEn.slice(0, 600),
    String(body.message_ps || messageEn).slice(0, 600),
    severity,
    body.active ? 1 : 0,
  );
  logActivity('admin', 'ANNOUNCEMENT_CREATED', id, titleEn);
  res.status(201).json({ok: true, id});
});

app.put('/api/admin/announcements/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const body = req.body || {};
  const severity = ['info', 'warning', 'success'].includes(body.severity) ? body.severity : 'info';
  const result = db.prepare(`
    UPDATE announcements SET
      title_fa = ?, title_en = ?, title_ps = ?,
      message_fa = ?, message_en = ?, message_ps = ?,
      severity = ?, active = ?
    WHERE id = ?
  `).run(
    String(body.title_fa || body.title_en || '').slice(0, 140),
    String(body.title_en || '').slice(0, 140),
    String(body.title_ps || body.title_en || '').slice(0, 140),
    String(body.message_fa || body.message_en || '').slice(0, 600),
    String(body.message_en || '').slice(0, 600),
    String(body.message_ps || body.message_en || '').slice(0, 600),
    severity,
    body.active ? 1 : 0,
    id,
  );
  if (result.changes === 0) {
    res.status(404).json({error: 'Announcement not found.'});
    return;
  }
  logActivity('admin', 'ANNOUNCEMENT_UPDATED', id, `active=${body.active ? 1 : 0}`);
  res.json({ok: true});
});

app.delete('/api/admin/announcements/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const result = db.prepare('DELETE FROM announcements WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({error: 'Announcement not found.'});
    return;
  }
  logActivity('admin', 'ANNOUNCEMENT_DELETED', id, 'Removed announcement.');
  res.json({ok: true});
});

// --- Application Content Management ---
app.put('/api/admin/content/:key', requireAdminAuth, (req, res) => {
  const key = sanitizeId(req.params.key);
  const body = req.body || {};
  db.prepare(`
    INSERT INTO app_content (key, value_fa, value_en, value_ps, updated_at)
    VALUES (?, ?, ?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET
      value_fa = excluded.value_fa,
      value_en = excluded.value_en,
      value_ps = excluded.value_ps,
      updated_at = datetime('now')
  `).run(
    key,
    String(body.value_fa ?? '').slice(0, 2000),
    String(body.value_en ?? '').slice(0, 2000),
    String(body.value_ps ?? '').slice(0, 2000),
  );
  logActivity('admin', 'CONTENT_UPDATED', key, 'Updated application content block.');
  res.json({ok: true});
});

// --- Optional User Directory Management ---
app.post('/api/admin/users', requireAdminAuth, (req, res) => {
  const body = req.body || {};
  const displayName = String(body.display_name || '').trim();
  const email = String(body.email || '').trim();
  if (!displayName) {
    res.status(400).json({error: 'Display name is required.'});
    return;
  }
  if (email && !isValidEmail(email)) {
    res.status(400).json({error: 'Invalid email address format.'});
    return;
  }
  const id = sanitizeId(`usr-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`);
  const prefLang = ['fa', 'en', 'ps'].includes(body.preferred_language) ? body.preferred_language : 'fa';
  const status = ['active', 'paused'].includes(body.status) ? body.status : 'active';
  db.prepare(`
    INSERT INTO optional_users (id, display_name, email, preferred_language, status, notes)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, displayName.slice(0, 100), email, prefLang, status, String(body.notes || '').slice(0, 300));
  logActivity('admin', 'OPTIONAL_USER_ADDED', id, displayName);
  res.status(201).json({ok: true, id});
});

app.delete('/api/admin/users/:id', requireAdminAuth, (req, res) => {
  const id = req.params.id;
  const result = db.prepare('DELETE FROM optional_users WHERE id = ?').run(id);
  if (result.changes === 0) {
    res.status(404).json({error: 'User record not found.'});
    return;
  }
  logActivity('admin', 'OPTIONAL_USER_DELETED', id, 'Removed optional user record.');
  res.json({ok: true});
});

// --- Backup & Restore Settings ---
app.get('/api/admin/backup', requireAdminAuth, (_req, res) => {
  const backup = {
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    support_emails: db.prepare('SELECT * FROM support_emails').all(),
    support_categories: db.prepare('SELECT * FROM support_categories').all(),
    report_templates: db.prepare('SELECT * FROM report_templates').all(),
    languages: db.prepare('SELECT * FROM languages').all(),
    announcements: db.prepare('SELECT * FROM announcements').all(),
    app_content: db.prepare('SELECT * FROM app_content').all(),
    optional_users: db.prepare('SELECT * FROM optional_users').all(),
  };
  logActivity('admin', 'SETTINGS_BACKUP_EXPORTED', 'database', 'Exported full JSON configuration backup.');
  res.json(backup);
});

app.post('/api/admin/restore', requireAdminAuth, (req, res) => {
  const payload = req.body;
  if (!payload || typeof payload !== 'object' || payload.schemaVersion !== 1) {
    res.status(400).json({error: 'Invalid backup file format or unsupported schema version.'});
    return;
  }

  try {
    db.transaction(() => {
      if (Array.isArray(payload.support_emails) && payload.support_emails.length > 0) {
        const validEmails = payload.support_emails.filter(
          (e: {email?: unknown}) => e && isValidEmail(String(e.email || '')),
        );
        const hasVerified = validEmails.some((e: {verified?: unknown}) => Boolean(e.verified));
        if (validEmails.length === 0 || !hasVerified) {
          throw new Error('Backup must include at least one valid verified official support email.');
        }
        db.prepare('DELETE FROM support_emails').run();
        const ins = db.prepare(`
          INSERT INTO support_emails (id, label, email, channel_type, verified, is_default, notes, verified_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const e of validEmails) {
          ins.run(
            sanitizeId(String(e.id || e.email)),
            String(e.label || e.email).slice(0, 120),
            String(e.email).trim().toLowerCase(),
            ['personal', 'business', 'general'].includes(e.channel_type) ? e.channel_type : 'general',
            e.verified ? 1 : 0,
            e.is_default ? 1 : 0,
            String(e.notes || '').slice(0, 300),
            e.verified ? new Date().toISOString() : null,
          );
        }
      }

      if (Array.isArray(payload.support_categories) && payload.support_categories.length > 0) {
        db.prepare('DELETE FROM report_templates').run();
        db.prepare('DELETE FROM support_categories').run();
        const insCat = db.prepare(`
          INSERT INTO support_categories (
            id, slug, icon, sort_order, enabled, default_ban_type, recommended_channel,
            title_fa, title_en, title_ps, description_fa, description_en, description_ps
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const c of payload.support_categories) {
          if (c && c.id && c.title_en) {
            insCat.run(
              sanitizeId(String(c.id)),
              sanitizeId(String(c.slug || c.id)),
              String(c.icon || 'ShieldAlert').slice(0, 40),
              Number(c.sort_order) || 0,
              c.enabled ? 1 : 0,
              String(c.default_ban_type || 'Standard').slice(0, 80),
              ['personal', 'business', 'general'].includes(c.recommended_channel) ? c.recommended_channel : 'personal',
              String(c.title_fa || c.title_en).slice(0, 120),
              String(c.title_en).slice(0, 120),
              String(c.title_ps || c.title_en).slice(0, 120),
              String(c.description_fa || '').slice(0, 300),
              String(c.description_en || '').slice(0, 300),
              String(c.description_ps || '').slice(0, 300),
            );
          }
        }
      }

      if (Array.isArray(payload.report_templates)) {
        const insTpl = db.prepare(`
          INSERT OR REPLACE INTO report_templates (
            id, category_id, name, language, subject_template, body_template, account_type_scope, is_default
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const t of payload.report_templates) {
          if (t && t.id && t.category_id && t.subject_template && t.body_template) {
            insTpl.run(
              sanitizeId(String(t.id)),
              sanitizeId(String(t.category_id)),
              String(t.name || 'Template').slice(0, 120),
              ['en', 'fa', 'ps'].includes(t.language) ? t.language : 'en',
              String(t.subject_template).slice(0, 220),
              String(t.body_template).slice(0, 8000),
              ['all', 'personal', 'business'].includes(t.account_type_scope) ? t.account_type_scope : 'all',
              t.is_default ? 1 : 0,
            );
          }
        }
      }

      if (Array.isArray(payload.languages) && payload.languages.length > 0) {
        const updLang = db.prepare('UPDATE languages SET enabled = ?, is_default = ? WHERE code = ?');
        for (const l of payload.languages) {
          if (l && ['fa', 'en', 'ps'].includes(l.code)) {
            updLang.run(l.enabled ? 1 : 0, l.is_default ? 1 : 0, l.code);
          }
        }
      }

      if (Array.isArray(payload.announcements)) {
        db.prepare('DELETE FROM announcements').run();
        const insAnn = db.prepare(`
          INSERT INTO announcements (
            id, title_fa, title_en, title_ps, message_fa, message_en, message_ps, severity, active
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);
        for (const a of payload.announcements) {
          if (a && a.id && a.title_en) {
            insAnn.run(
              sanitizeId(String(a.id)),
              String(a.title_fa || a.title_en).slice(0, 140),
              String(a.title_en).slice(0, 140),
              String(a.title_ps || a.title_en).slice(0, 140),
              String(a.message_fa || a.message_en || '').slice(0, 600),
              String(a.message_en || '').slice(0, 600),
              String(a.message_ps || a.message_en || '').slice(0, 600),
              ['info', 'warning', 'success'].includes(a.severity) ? a.severity : 'info',
              a.active ? 1 : 0,
            );
          }
        }
      }

      if (Array.isArray(payload.app_content)) {
        const insContent = db.prepare(`
          INSERT OR REPLACE INTO app_content (key, value_fa, value_en, value_ps, updated_at)
          VALUES (?, ?, ?, ?, datetime('now'))
        `);
        for (const c of payload.app_content) {
          if (c && c.key) {
            insContent.run(
              sanitizeId(String(c.key)),
              String(c.value_fa || '').slice(0, 2000),
              String(c.value_en || '').slice(0, 2000),
              String(c.value_ps || '').slice(0, 2000),
            );
          }
        }
      }
    })();

    logActivity('admin', 'SETTINGS_RESTORED', 'database', 'Restored settings from JSON backup.');
    res.json({ok: true});
  } catch (err) {
    res.status(400).json({error: err instanceof Error ? err.message : 'Failed to restore backup.'});
  }
});

// ============================================================================
// VITE DEV MIDDLEWARE / PRODUCTION STATIC SERVING
// ============================================================================

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.resolve(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`WhatsApp Support Pro running on http://0.0.0.0:${PORT}`);
  });
}

startServer();

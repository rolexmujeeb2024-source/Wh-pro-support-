import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_APP_CONTENT,
  DEFAULT_CATEGORIES,
  DEFAULT_LANGUAGES,
  DEFAULT_SUPPORT_EMAILS,
  DEFAULT_TEMPLATES,
} from './seedData.ts';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'support_pro.db');

if (!DB_PATH.startsWith(DATA_DIR + path.sep)) {
  throw new Error('Resolved database path is outside data directory');
}

fs.mkdirSync(DATA_DIR, {recursive: true});

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_auth (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      username TEXT NOT NULL DEFAULT 'admin',
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS support_emails (
      id TEXT PRIMARY KEY,
      label TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      channel_type TEXT NOT NULL DEFAULT 'personal',
      verified INTEGER NOT NULL DEFAULT 0,
      is_default INTEGER NOT NULL DEFAULT 0,
      notes TEXT NOT NULL DEFAULT '',
      verified_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS support_categories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL DEFAULT 'ShieldAlert',
      sort_order INTEGER NOT NULL DEFAULT 0,
      enabled INTEGER NOT NULL DEFAULT 1,
      default_ban_type TEXT NOT NULL DEFAULT 'Standard Account Ban',
      recommended_channel TEXT NOT NULL DEFAULT 'personal',
      title_fa TEXT NOT NULL,
      title_en TEXT NOT NULL,
      title_ps TEXT NOT NULL,
      description_fa TEXT NOT NULL,
      description_en TEXT NOT NULL,
      description_ps TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS report_templates (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      name TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'en',
      subject_template TEXT NOT NULL,
      body_template TEXT NOT NULL,
      account_type_scope TEXT NOT NULL DEFAULT 'all',
      is_default INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES support_categories(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS languages (
      code TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      native_name TEXT NOT NULL,
      dir TEXT NOT NULL DEFAULT 'rtl',
      enabled INTEGER NOT NULL DEFAULT 1,
      is_default INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS announcements (
      id TEXT PRIMARY KEY,
      title_fa TEXT NOT NULL,
      title_en TEXT NOT NULL,
      title_ps TEXT NOT NULL,
      message_fa TEXT NOT NULL,
      message_en TEXT NOT NULL,
      message_ps TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'info',
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS app_content (
      key TEXT PRIMARY KEY,
      value_fa TEXT NOT NULL,
      value_en TEXT NOT NULL,
      value_ps TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS optional_users (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      preferred_language TEXT NOT NULL DEFAULT 'fa',
      status TEXT NOT NULL DEFAULT 'active',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS report_metrics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      client_report_id TEXT NOT NULL UNIQUE,
      category_id TEXT NOT NULL,
      account_type TEXT NOT NULL,
      ban_type TEXT NOT NULL,
      template_language TEXT NOT NULL DEFAULT 'en',
      status TEXT NOT NULL DEFAULT 'prepared',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      actor TEXT NOT NULL DEFAULT 'system',
      action TEXT NOT NULL,
      target TEXT NOT NULL DEFAULT '',
      details TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  seedDefaultsIfEmpty();
}

function seedDefaultsIfEmpty(): void {
  const emailCount = (db.prepare('SELECT COUNT(*) as c FROM support_emails').get() as {c: number}).c;
  if (emailCount === 0) {
    const insertEmail = db.prepare(`
      INSERT INTO support_emails (id, label, email, channel_type, verified, is_default, notes, verified_at)
      VALUES (@id, @label, @email, @channel_type, @verified, @is_default, @notes, datetime('now'))
    `);
    const tx = db.transaction(() => {
      for (const item of DEFAULT_SUPPORT_EMAILS) {
        insertEmail.run(item);
      }
    });
    tx();
  }

  const catCount = (db.prepare('SELECT COUNT(*) as c FROM support_categories').get() as {c: number}).c;
  if (catCount === 0) {
    const insertCat = db.prepare(`
      INSERT INTO support_categories (
        id, slug, icon, sort_order, enabled, default_ban_type, recommended_channel,
        title_fa, title_en, title_ps, description_fa, description_en, description_ps
      ) VALUES (
        @id, @slug, @icon, @sort_order, @enabled, @default_ban_type, @recommended_channel,
        @title_fa, @title_en, @title_ps, @description_fa, @description_en, @description_ps
      )
    `);
    const tx = db.transaction(() => {
      for (const cat of DEFAULT_CATEGORIES) {
        insertCat.run(cat);
      }
    });
    tx();
  }

  const tplCount = (db.prepare('SELECT COUNT(*) as c FROM report_templates').get() as {c: number}).c;
  if (tplCount === 0) {
    const insertTpl = db.prepare(`
      INSERT INTO report_templates (
        id, category_id, name, language, subject_template, body_template, account_type_scope, is_default
      ) VALUES (
        @id, @category_id, @name, @language, @subject_template, @body_template, @account_type_scope, @is_default
      )
    `);
    const tx = db.transaction(() => {
      for (const tpl of DEFAULT_TEMPLATES) {
        insertTpl.run(tpl);
      }
    });
    tx();
  }

  const langCount = (db.prepare('SELECT COUNT(*) as c FROM languages').get() as {c: number}).c;
  if (langCount === 0) {
    const insertLang = db.prepare(`
      INSERT INTO languages (code, name, native_name, dir, enabled, is_default)
      VALUES (@code, @name, @native_name, @dir, @enabled, @is_default)
    `);
    const tx = db.transaction(() => {
      for (const lang of DEFAULT_LANGUAGES) {
        insertLang.run(lang);
      }
    });
    tx();
  }

  const annCount = (db.prepare('SELECT COUNT(*) as c FROM announcements').get() as {c: number}).c;
  if (annCount === 0) {
    const insertAnn = db.prepare(`
      INSERT INTO announcements (
        id, title_fa, title_en, title_ps, message_fa, message_en, message_ps, severity, active
      ) VALUES (
        @id, @title_fa, @title_en, @title_ps, @message_fa, @message_en, @message_ps, @severity, @active
      )
    `);
    const tx = db.transaction(() => {
      for (const ann of DEFAULT_ANNOUNCEMENTS) {
        insertAnn.run(ann);
      }
    });
    tx();
  }

  const contentCount = (db.prepare('SELECT COUNT(*) as c FROM app_content').get() as {c: number}).c;
  if (contentCount === 0) {
    const insertContent = db.prepare(`
      INSERT INTO app_content (key, value_fa, value_en, value_ps)
      VALUES (@key, @value_fa, @value_en, @value_ps)
    `);
    const tx = db.transaction(() => {
      for (const item of DEFAULT_APP_CONTENT) {
        insertContent.run(item);
      }
    });
    tx();
  }
}

export function logActivity(actor: 'user' | 'admin' | 'system', action: string, target = '', details = ''): void {
  const stmt = db.prepare(`
    INSERT INTO activity_logs (actor, action, target, details)
    VALUES (?, ?, ?, ?)
  `);
  stmt.run(actor, action.slice(0, 120), target.slice(0, 160), details.slice(0, 400));
}

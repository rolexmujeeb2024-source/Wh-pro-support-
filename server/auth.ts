import crypto from 'crypto';
import type {NextFunction, Request, Response} from 'express';
import {db, logActivity} from './db.ts';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

interface ActiveSession {
  tokenId: string;
  username: string;
  expiresAt: number;
}

const activeSessions = new Map<string, ActiveSession>();

export function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

export function getAdminAuthStatus(): {
  needsSetup: boolean;
  envConfigured: boolean;
  username: string;
} {
  const envPass = getEnvAdminPassword();
  if (envPass.length > 0) {
    return {needsSetup: false, envConfigured: true, username: 'admin'};
  }
  const row = db.prepare('SELECT username FROM admin_auth WHERE id = 1').get() as
    | {username: string}
    | undefined;
  return {
    needsSetup: !row,
    envConfigured: false,
    username: row?.username || 'admin',
  };
}

function hashPassword(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

function safeCompareStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer of equal length to avoid timing leak
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function claimFirstRunAdmin(username: string, password: string): {ok: boolean; error?: string} {
  if (getEnvAdminPassword().length > 0) {
    return {ok: false, error: 'Admin password is managed by server environment configuration.'};
  }
  const existing = db.prepare('SELECT id FROM admin_auth WHERE id = 1').get();
  if (existing) {
    return {ok: false, error: 'Admin account is already initialized.'};
  }

  const cleanUsername = username.trim().slice(0, 48) || 'admin';
  if (password.length < 8) {
    return {ok: false, error: 'Password must be at least 8 characters.'};
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const derived = hashPassword(password, salt).toString('hex');

  try {
    db.prepare(`
      INSERT INTO admin_auth (id, username, password_hash, password_salt)
      VALUES (1, ?, ?, ?)
    `).run(cleanUsername, derived, salt);
    logActivity('admin', 'ADMIN_INITIALIZED', cleanUsername, 'First-run admin account claimed.');
    return {ok: true};
  } catch {
    return {ok: false, error: 'Admin account was already initialized.'};
  }
}

export function verifyAdminCredentials(username: string, password: string): {
  valid: boolean;
  username: string;
} {
  const envPass = getEnvAdminPassword();
  if (envPass.length > 0) {
    const valid = safeCompareStrings(password, envPass);
    return {valid, username: username.trim() || 'admin'};
  }

  const row = db
    .prepare('SELECT username, password_hash, password_salt FROM admin_auth WHERE id = 1')
    .get() as {username: string; password_hash: string; password_salt: string} | undefined;

  if (!row) {
    return {valid: false, username: 'admin'};
  }

  const derived = hashPassword(password, row.password_salt);
  const stored = Buffer.from(row.password_hash, 'hex');
  if (derived.length !== stored.length) {
    return {valid: false, username: row.username};
  }
  const passwordMatches = crypto.timingSafeEqual(derived, stored);
  const userMatches =
    !username.trim() || username.trim().toLowerCase() === row.username.toLowerCase();

  return {valid: passwordMatches && userMatches, username: row.username};
}

export function createSessionToken(username: string): {token: string; expiresAt: number} {
  const tokenId = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const payload = `${tokenId}.${expiresAt}`;
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  const token = `${payload}.${sig}`;
  activeSessions.set(tokenId, {tokenId, username, expiresAt});
  return {token, expiresAt};
}

export function revokeSessionToken(token: string): void {
  const parts = token.split('.');
  if (parts.length === 3) {
    activeSessions.delete(parts[0]);
  }
}

export function verifySessionToken(token: string): ActiveSession | null {
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [tokenId, expiresStr, sig] = parts;
  const payload = `${tokenId}.${expiresStr}`;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');

  if (!safeCompareStrings(sig, expectedSig)) return null;

  const session = activeSessions.get(tokenId);
  if (!session) return null;
  if (Date.now() > session.expiresAt) {
    activeSessions.delete(tokenId);
    return null;
  }
  return session;
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    res.status(401).json({error: 'Admin authentication required.'});
    return;
  }
  const token = header.slice(7).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({error: 'Session expired or invalid. Please sign in again.'});
    return;
  }
  (req as Request & {adminUser?: string; adminToken?: string}).adminUser = session.username;
  (req as Request & {adminUser?: string; adminToken?: string}).adminToken = token;
  next();
}

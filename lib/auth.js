import crypto from 'crypto';
import { cookies } from 'next/headers';
import { createSessionRecord, deleteSessionRecord, getSessionUser, isPersistentDbMode } from './db';

export const SESSION_COOKIE = 'itpc_session';

function getSecret() {
  return process.env.SESSION_SECRET || 'itpc-local-session-secret-2026';
}

function signPayload(payloadObj) {
  const encoded = Buffer.from(JSON.stringify(payloadObj)).toString('base64url');
  const sig = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  return `stateless.${encoded}.${sig}`;
}

function verifyStatelessToken(token) {
  if (!token || !token.startsWith('stateless.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, encoded, sig] = parts;
  const expected = crypto.createHmac('sha256', getSecret()).update(encoded).digest('base64url');
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) {
    return null;
  }
  const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  if (!parsed || new Date(parsed.expiresAt).getTime() < Date.now()) return null;
  return { id: parsed.id, name: parsed.name, email: parsed.email, role: parsed.role };
}

export async function createSession(user) {
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  if (!isPersistentDbMode()) {
    const token = signPayload({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      expiresAt
    });
    return { token, expiresAt };
  }

  const token = crypto.randomBytes(32).toString('hex');
  await createSessionRecord(token, user.id, expiresAt);
  return { token, expiresAt };
}

export async function deleteSession(token) {
  if (!token || token.startsWith('stateless.')) return;
  await deleteSessionRecord(token);
}

export async function getCurrentUser() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE)?.value;
    if (!token) return null;

    if (token.startsWith('stateless.')) {
      return verifyStatelessToken(token);
    }

    const row = await getSessionUser(token);
    if (!row) return null;
    if (new Date(row.expires_at).getTime() < Date.now()) {
      await deleteSession(token);
      return null;
    }

    return {
      id: row.id,
      name: row.name,
      email: row.email,
      role: row.role
    };
  } catch {
    return null;
  }
}

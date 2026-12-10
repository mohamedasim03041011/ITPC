import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { getDatabase } from '@netlify/database';
import {
  INITIAL_CONTENT,
  INITIAL_LOGOS,
  INITIAL_SOLUTIONS,
  INITIAL_VALUES,
  INITIAL_TRUST_ITEMS,
  INITIAL_SERVICES
} from './seed-data';

const ALLOWED_LIST_TABLES = new Set(['solutions', 'company_values', 'trust_items', 'client_logos']);

let pgPoolPromise = null;
let sqliteDb = null;
let memoryStore = null;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, original] = stored.split(':');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return crypto.timingSafeEqual(Buffer.from(original, 'hex'), Buffer.from(derived, 'hex'));
}

function getBackendMode() {
  if (process.env.NETLIFY_DB_URL || process.env.DATABASE_URL) {
    return 'postgres';
  }
  const isServerless = Boolean(process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME);
  if (!isServerless) {
    const mod = loadSqliteModule();
    if (mod) return 'sqlite';
  }
  return 'memory';
}

export function isPersistentDbMode() {
  return getBackendMode() !== 'memory';
}

function loadSqliteModule() {
  try {
    const req = Function('return require')();
    return req('node:sqlite');
  } catch {
    return null;
  }
}

/* ============================================================
   POSTGRES ADAPTER (@netlify/database)
   ============================================================ */

async function getPgPool() {
  if (pgPoolPromise) return pgPoolPromise;

  pgPoolPromise = (async () => {
    const conn = process.env.NETLIFY_DB_URL || process.env.DATABASE_URL;
    const { pool } = getDatabase(conn ? { connectionString: conn } : undefined);

    // Ensure schema exists even if deployed without running Netlify migration hooks
    await pool.query(`
      CREATE TABLE IF NOT EXISTS site_content (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS client_logos (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        image_url TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS services (
        id SERIAL PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        short_desc TEXT NOT NULL,
        full_desc TEXT NOT NULL,
        highlights TEXT NOT NULL,
        image_url TEXT NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS solutions (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT NOT NULL,
        bullets TEXT NOT NULL DEFAULT '[]',
        cta_label TEXT NOT NULL DEFAULT 'Know More',
        cta_href TEXT NOT NULL DEFAULT '/services',
        sort_order INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS company_values (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        icon_url TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS trust_items (
        id SERIAL PRIMARY KEY,
        page_scope TEXT NOT NULL DEFAULT 'home',
        label TEXT NOT NULL,
        icon_key TEXT NOT NULL DEFAULT 'shield',
        sort_order INTEGER NOT NULL DEFAULT 0
      );
      CREATE TABLE IF NOT EXISTS contact_submissions (
        id SERIAL PRIMARY KEY,
        type TEXT NOT NULL DEFAULT 'callback-form',
        recipient TEXT NOT NULL DEFAULT 'sales1@itpc.ae',
        subject TEXT NOT NULL DEFAULT 'Web Enquiry',
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL,
        email TEXT NOT NULL DEFAULT '',
        service_type TEXT NOT NULL DEFAULT '',
        pests TEXT NOT NULL DEFAULT '[]',
        message TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'new',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'member',
        created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token TEXT PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at TEXT NOT NULL
      );
    `);

    const now = new Date().toISOString();
    for (const [k, v] of Object.entries(INITIAL_CONTENT)) {
      await pool.query(
        'INSERT INTO site_content (key, value, updated_at) VALUES ($1, $2, $3) ON CONFLICT (key) DO NOTHING',
        [k, JSON.stringify(v), now]
      );
    }

    const { rows: logoCnt } = await pool.query('SELECT COUNT(*)::int AS cnt FROM client_logos');
    if (logoCnt[0].cnt === 0) {
      for (let i = 0; i < INITIAL_LOGOS.length; i++) {
        await pool.query('INSERT INTO client_logos (name, image_url, sort_order) VALUES ($1, $2, $3)', [
          INITIAL_LOGOS[i][0],
          INITIAL_LOGOS[i][1],
          i + 1
        ]);
      }
    }

    const { rows: solCnt } = await pool.query('SELECT COUNT(*)::int AS cnt FROM solutions');
    if (solCnt[0].cnt === 0) {
      for (let i = 0; i < INITIAL_SOLUTIONS.length; i++) {
        const s = INITIAL_SOLUTIONS[i];
        await pool.query(
          'INSERT INTO solutions (title, description, image_url, bullets, cta_label, cta_href, sort_order) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [s.title, s.description, s.image_url, JSON.stringify(s.bullets), 'Know More', '/services', i + 1]
        );
      }
    }

    const { rows: valCnt } = await pool.query('SELECT COUNT(*)::int AS cnt FROM company_values');
    if (valCnt[0].cnt === 0) {
      for (let i = 0; i < INITIAL_VALUES.length; i++) {
        const [t, d, icon] = INITIAL_VALUES[i];
        await pool.query('INSERT INTO company_values (title, description, icon_url, sort_order) VALUES ($1, $2, $3, $4)', [
          t,
          d,
          icon,
          i + 1
        ]);
      }
    }

    const { rows: trustCnt } = await pool.query('SELECT COUNT(*)::int AS cnt FROM trust_items');
    if (trustCnt[0].cnt === 0) {
      for (let i = 0; i < INITIAL_TRUST_ITEMS.length; i++) {
        const [scope, label, icon] = INITIAL_TRUST_ITEMS[i];
        await pool.query('INSERT INTO trust_items (page_scope, label, icon_key, sort_order) VALUES ($1, $2, $3, $4)', [
          scope,
          label,
          icon,
          (i % 4) + 1
        ]);
      }
    }

    const { rows: svcCnt } = await pool.query('SELECT COUNT(*)::int AS cnt FROM services');
    if (svcCnt[0].cnt === 0) {
      for (let i = 0; i < INITIAL_SERVICES.length; i++) {
        const s = INITIAL_SERVICES[i];
        await pool.query(
          'INSERT INTO services (slug, title, short_desc, full_desc, highlights, image_url, sort_order) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (slug) DO NOTHING',
          [s.slug, s.title, s.short_desc, s.full_desc, JSON.stringify(s.highlights), s.image_url, i + 1]
        );
      }
    }

    const { rows: userCnt } = await pool.query('SELECT COUNT(*)::int AS cnt FROM users');
    if (userCnt[0].cnt === 0) {
      const adminUser = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
      const adminPass = process.env.ADMIN_PASSWORD || 'ITPC 2026';
      await pool.query(
        'INSERT INTO users (name, email, password_hash, role, created_at) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (email) DO NOTHING',
        ['Administrator', adminUser, hashPassword(adminPass), 'admin', now]
      );
    }

    return pool;
  })().catch((err) => {
    pgPoolPromise = null;
    throw err;
  });

  return pgPoolPromise;
}

/* ============================================================
   LOCAL SQLITE ADAPTER (node:sqlite)
   ============================================================ */

function getSqliteDb() {
  if (sqliteDb) return sqliteDb;

  const { DatabaseSync } = loadSqliteModule();
  const dbPath = path.join(process.cwd(), 'website.db');
  const legacyPath = path.join(process.cwd(), 'data', 'itpc.db');
  const isBrandNew = !fs.existsSync(dbPath);
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS site_content (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS client_logos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title TEXT NOT NULL,
      short_desc TEXT NOT NULL,
      full_desc TEXT NOT NULL,
      highlights TEXT NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS solutions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      image_url TEXT NOT NULL,
      bullets TEXT NOT NULL DEFAULT '[]',
      cta_label TEXT NOT NULL DEFAULT 'Know More',
      cta_href TEXT NOT NULL DEFAULT '/services',
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS company_values (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon_url TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS trust_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_scope TEXT NOT NULL DEFAULT 'home',
      label TEXT NOT NULL,
      icon_key TEXT NOT NULL DEFAULT 'shield',
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL DEFAULT 'callback-form',
      recipient TEXT NOT NULL DEFAULT 'sales1@itpc.ae',
      subject TEXT NOT NULL DEFAULT 'Web Enquiry',
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      service_type TEXT NOT NULL DEFAULT '',
      pests TEXT NOT NULL DEFAULT '[]',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'member',
      created_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  const now = new Date().toISOString();
  const insertContent = db.prepare('INSERT OR IGNORE INTO site_content (key, value, updated_at) VALUES (?, ?, ?)');
  for (const [k, v] of Object.entries(INITIAL_CONTENT)) {
    insertContent.run(k, JSON.stringify(v), now);
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM client_logos').get().cnt === 0) {
    const stmt = db.prepare('INSERT INTO client_logos (name, image_url, sort_order) VALUES (?, ?, ?)');
    INITIAL_LOGOS.forEach(([name, url], i) => stmt.run(name, url, i + 1));
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM solutions').get().cnt === 0) {
    const stmt = db.prepare(
      'INSERT INTO solutions (title, description, image_url, bullets, cta_label, cta_href, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    INITIAL_SOLUTIONS.forEach((s, i) =>
      stmt.run(s.title, s.description, s.image_url, JSON.stringify(s.bullets), 'Know More', '/services', i + 1)
    );
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM company_values').get().cnt === 0) {
    const stmt = db.prepare('INSERT INTO company_values (title, description, icon_url, sort_order) VALUES (?, ?, ?, ?)');
    INITIAL_VALUES.forEach(([t, d, icon], i) => stmt.run(t, d, icon, i + 1));
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM trust_items').get().cnt === 0) {
    const stmt = db.prepare('INSERT INTO trust_items (page_scope, label, icon_key, sort_order) VALUES (?, ?, ?, ?)');
    INITIAL_TRUST_ITEMS.forEach(([scope, label, icon], i) => stmt.run(scope, label, icon, (i % 4) + 1));
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM services').get().cnt === 0) {
    const stmt = db.prepare(
      'INSERT INTO services (slug, title, short_desc, full_desc, highlights, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    INITIAL_SERVICES.forEach((s, i) =>
      stmt.run(s.slug, s.title, s.short_desc, s.full_desc, JSON.stringify(s.highlights), s.image_url, i + 1)
    );
  }

  if (db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt === 0) {
    const adminUser = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    const adminPass = process.env.ADMIN_PASSWORD || 'ITPC 2026';
    db.prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)').run(
      'Administrator',
      adminUser,
      hashPassword(adminPass),
      'admin',
      now
    );
  }

  if (isBrandNew && fs.existsSync(legacyPath)) {
    try {
      const legacy = new DatabaseSync(legacyPath);
      const subs = legacy.prepare('SELECT * FROM contact_submissions').all();
      const stmt = db.prepare(`
        INSERT INTO contact_submissions
        (type, recipient, subject, first_name, last_name, phone, email, service_type, pests, message, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const s of subs) {
        stmt.run(
          s.type,
          s.recipient,
          s.subject,
          s.first_name,
          s.last_name,
          s.phone,
          s.email,
          s.service_type,
          s.pests,
          s.message,
          s.status,
          s.created_at
        );
      }
      legacy.close();
    } catch {
      // Ignore legacy migration failure
    }
  }

  sqliteDb = db;
  return sqliteDb;
}

/* ============================================================
   IN-MEMORY FALLBACK ADAPTER (Read-only serverless without DB URL)
   ============================================================ */

function getMemoryStore() {
  if (memoryStore) return memoryStore;
  const adminUser = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
  const adminPass = process.env.ADMIN_PASSWORD || 'ITPC 2026';

  memoryStore = {
    nextId: 1000,
    site_content: structuredClone(INITIAL_CONTENT),
    client_logos: INITIAL_LOGOS.map(([name, image_url], idx) => ({ id: idx + 1, name, image_url, sort_order: idx + 1 })),
    solutions: INITIAL_SOLUTIONS.map((s, idx) => ({
      id: idx + 1,
      ...s,
      cta_label: 'Know More',
      cta_href: '/services',
      sort_order: idx + 1
    })),
    company_values: INITIAL_VALUES.map(([title, description, icon_url], idx) => ({
      id: idx + 1,
      title,
      description,
      icon_url,
      sort_order: idx + 1
    })),
    trust_items: INITIAL_TRUST_ITEMS.map(([page_scope, label, icon_key], idx) => ({
      id: idx + 1,
      page_scope,
      label,
      icon_key,
      sort_order: (idx % 4) + 1
    })),
    services: INITIAL_SERVICES.map((s, idx) => ({ id: idx + 1, ...s, sort_order: idx + 1 })),
    contact_submissions: [],
    users: [
      {
        id: 1,
        name: 'Administrator',
        email: adminUser,
        password_hash: hashPassword(adminPass),
        role: 'admin',
        created_at: new Date().toISOString()
      }
    ],
    sessions: []
  };
  return memoryStore;
}

function swapMemoryOrder(list, id, direction) {
  list.sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
  const idx = list.findIndex((r) => r.id === id);
  const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (idx >= 0 && swapIdx >= 0 && swapIdx < list.length) {
    const tmp = list[idx].sort_order;
    list[idx].sort_order = list[swapIdx].sort_order;
    list[swapIdx].sort_order = tmp;
  }
}

/* ============================================================
   PUBLIC ASYNC DATA ACCESS API
   ============================================================ */

export async function getSiteContent() {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query('SELECT key, value FROM site_content');
    const result = {};
    for (const r of rows) {
      try {
        result[r.key] = JSON.parse(r.value);
      } catch {
        result[r.key] = r.value;
      }
    }
    return result;
  }
  if (mode === 'sqlite') {
    const db = getSqliteDb();
    const rows = db.prepare('SELECT key, value FROM site_content').all();
    const result = {};
    for (const r of rows) {
      try {
        result[r.key] = JSON.parse(r.value);
      } catch {
        result[r.key] = r.value;
      }
    }
    return result;
  }
  return structuredClone(getMemoryStore().site_content);
}

export async function upsertSiteContent(key, value) {
  const mode = getBackendMode();
  const now = new Date().toISOString();
  const json = JSON.stringify(value);

  if (mode === 'postgres') {
    const pool = await getPgPool();
    await pool.query(
      `INSERT INTO site_content (key, value, updated_at)
       VALUES ($1, $2, $3)
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at`,
      [key, json, now]
    );
    return;
  }
  if (mode === 'sqlite') {
    const db = getSqliteDb();
    db.prepare(
      `INSERT INTO site_content (key, value, updated_at)
       VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
    ).run(key, json, now);
    return;
  }
  getMemoryStore().site_content[key] = structuredClone(value);
}

export async function getAllServices() {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query('SELECT * FROM services ORDER BY sort_order ASC, id ASC');
    return rows.map((r) => ({ ...r, highlights: JSON.parse(r.highlights || '[]') }));
  }
  if (mode === 'sqlite') {
    const db = getSqliteDb();
    return db
      .prepare('SELECT * FROM services ORDER BY sort_order ASC, id ASC')
      .all()
      .map((r) => ({ ...r, highlights: JSON.parse(r.highlights || '[]') }));
  }
  return [...getMemoryStore().services].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export async function createService({ title, short_desc, full_desc, highlights, image_url }) {
  const slugBase = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const slug = `${slugBase || 'service'}-${Date.now().toString().slice(-4)}`;
  const img = image_url || 'https://static.wixstatic.com/media/925e8b_db5b85dd28e84ec29268b5e9b69c58d0~mv2.jpg';
  const hlJson = JSON.stringify(Array.isArray(highlights) ? highlights : []);
  const mode = getBackendMode();

  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows: mRows } = await pool.query('SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM services');
    const { rows } = await pool.query(
      'INSERT INTO services (slug, title, short_desc, full_desc, highlights, image_url, sort_order) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
      [slug, title, short_desc, full_desc, hlJson, img, mRows[0].m + 1]
    );
    return rows[0].id;
  }
  if (mode === 'sqlite') {
    const db = getSqliteDb();
    const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM services').get().m;
    const info = db
      .prepare('INSERT INTO services (slug, title, short_desc, full_desc, highlights, image_url, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run(slug, title, short_desc, full_desc, hlJson, img, maxOrder + 1);
    return Number(info.lastInsertRowid);
  }
  const mem = getMemoryStore();
  const id = ++mem.nextId;
  const maxOrder = mem.services.reduce((m, s) => Math.max(m, s.sort_order), 0);
  mem.services.push({ id, slug, title, short_desc, full_desc, highlights: Array.isArray(highlights) ? highlights : [], image_url: img, sort_order: maxOrder + 1 });
  return id;
}

export async function updateService(id, body) {
  const svcId = Number(id);
  const mode = getBackendMode();

  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows: found } = await pool.query('SELECT * FROM services WHERE id = $1', [svcId]);
    if (!found[0]) return false;
    const current = found[0];

    if (body.direction === 'up' || body.direction === 'down') {
      const { rows: all } = await pool.query('SELECT id, sort_order FROM services ORDER BY sort_order ASC, id ASC');
      const idx = all.findIndex((r) => r.id === svcId);
      const swapIdx = body.direction === 'up' ? idx - 1 : idx + 1;
      if (idx >= 0 && swapIdx >= 0 && swapIdx < all.length) {
        await pool.query('UPDATE services SET sort_order = $1 WHERE id = $2', [all[swapIdx].sort_order, all[idx].id]);
        await pool.query('UPDATE services SET sort_order = $1 WHERE id = $2', [all[idx].sort_order, all[swapIdx].id]);
      }
      return true;
    }

    const highlights = Array.isArray(body.highlights) ? JSON.stringify(body.highlights) : current.highlights;
    await pool.query(
      'UPDATE services SET title = $1, short_desc = $2, full_desc = $3, highlights = $4, image_url = $5 WHERE id = $6',
      [
        body.title ?? current.title,
        body.short_desc ?? current.short_desc,
        body.full_desc ?? current.full_desc,
        highlights,
        body.image_url ?? current.image_url,
        svcId
      ]
    );
    return true;
  }

  if (mode === 'sqlite') {
    const db = getSqliteDb();
    const current = db.prepare('SELECT * FROM services WHERE id = ?').get(svcId);
    if (!current) return false;

    if (body.direction === 'up' || body.direction === 'down') {
      const all = db.prepare('SELECT id, sort_order FROM services ORDER BY sort_order ASC, id ASC').all();
      const idx = all.findIndex((r) => r.id === svcId);
      const swapIdx = body.direction === 'up' ? idx - 1 : idx + 1;
      if (idx >= 0 && swapIdx >= 0 && swapIdx < all.length) {
        db.prepare('UPDATE services SET sort_order = ? WHERE id = ?').run(all[swapIdx].sort_order, all[idx].id);
        db.prepare('UPDATE services SET sort_order = ? WHERE id = ?').run(all[idx].sort_order, all[swapIdx].id);
      }
      return true;
    }

    const highlights = Array.isArray(body.highlights) ? JSON.stringify(body.highlights) : current.highlights;
    db.prepare('UPDATE services SET title = ?, short_desc = ?, full_desc = ?, highlights = ?, image_url = ? WHERE id = ?').run(
      body.title ?? current.title,
      body.short_desc ?? current.short_desc,
      body.full_desc ?? current.full_desc,
      highlights,
      body.image_url ?? current.image_url,
      svcId
    );
    return true;
  }

  const mem = getMemoryStore();
  const svc = mem.services.find((s) => s.id === svcId);
  if (!svc) return false;
  if (body.direction === 'up' || body.direction === 'down') {
    swapMemoryOrder(mem.services, svcId, body.direction);
    return true;
  }
  if (body.title !== undefined) svc.title = body.title;
  if (body.short_desc !== undefined) svc.short_desc = body.short_desc;
  if (body.full_desc !== undefined) svc.full_desc = body.full_desc;
  if (Array.isArray(body.highlights)) svc.highlights = body.highlights;
  if (body.image_url !== undefined) svc.image_url = body.image_url;
  return true;
}

export async function deleteService(id) {
  const svcId = Number(id);
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    await pool.query('DELETE FROM services WHERE id = $1', [svcId]);
    return;
  }
  if (mode === 'sqlite') {
    getSqliteDb().prepare('DELETE FROM services WHERE id = ?').run(svcId);
    return;
  }
  const mem = getMemoryStore();
  mem.services = mem.services.filter((s) => s.id !== svcId);
}

export async function getAllSolutions() {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query('SELECT * FROM solutions ORDER BY sort_order ASC, id ASC');
    return rows.map((r) => ({ ...r, bullets: JSON.parse(r.bullets || '[]') }));
  }
  if (mode === 'sqlite') {
    return getSqliteDb()
      .prepare('SELECT * FROM solutions ORDER BY sort_order ASC, id ASC')
      .all()
      .map((r) => ({ ...r, bullets: JSON.parse(r.bullets || '[]') }));
  }
  return [...getMemoryStore().solutions].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export async function getAllValues() {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query('SELECT * FROM company_values ORDER BY sort_order ASC, id ASC');
    return rows.map((r) => ({ ...r }));
  }
  if (mode === 'sqlite') {
    return getSqliteDb()
      .prepare('SELECT * FROM company_values ORDER BY sort_order ASC, id ASC')
      .all()
      .map((r) => ({ ...r }));
  }
  return [...getMemoryStore().company_values].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export async function getTrustItems(scope) {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = scope
      ? await pool.query('SELECT * FROM trust_items WHERE page_scope = $1 ORDER BY sort_order ASC, id ASC', [scope])
      : await pool.query('SELECT * FROM trust_items ORDER BY page_scope ASC, sort_order ASC, id ASC');
    return rows.map((r) => ({ ...r }));
  }
  if (mode === 'sqlite') {
    const db = getSqliteDb();
    const rows = scope
      ? db.prepare('SELECT * FROM trust_items WHERE page_scope = ? ORDER BY sort_order ASC, id ASC').all(scope)
      : db.prepare('SELECT * FROM trust_items ORDER BY page_scope ASC, sort_order ASC, id ASC').all();
    return rows.map((r) => ({ ...r }));
  }
  const list = getMemoryStore().trust_items.filter((t) => !scope || t.page_scope === scope);
  return [...list].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export async function getClientLogos() {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query('SELECT * FROM client_logos ORDER BY sort_order ASC, id ASC');
    return rows.map((r) => ({ ...r }));
  }
  if (mode === 'sqlite') {
    return getSqliteDb()
      .prepare('SELECT * FROM client_logos ORDER BY sort_order ASC, id ASC')
      .all()
      .map((r) => ({ ...r }));
  }
  return [...getMemoryStore().client_logos].sort((a, b) => a.sort_order - b.sort_order || a.id - b.id);
}

export async function createListItem(table, item) {
  if (!ALLOWED_LIST_TABLES.has(table)) return null;
  const mode = getBackendMode();
  const fallbackImg = 'https://static.wixstatic.com/media/925e8b_db5b85dd28e84ec29268b5e9b69c58d0~mv2.jpg';

  if (mode === 'postgres') {
    const pool = await getPgPool();
    if (table === 'solutions') {
      const { rows: m } = await pool.query('SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM solutions');
      const { rows } = await pool.query(
        'INSERT INTO solutions (title, description, image_url, bullets, cta_label, cta_href, sort_order) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id',
        [item.title || 'New Solution', item.description || '', item.image_url || fallbackImg, JSON.stringify(Array.isArray(item.bullets) ? item.bullets : []), item.cta_label || 'Know More', item.cta_href || '/services', m[0].m + 1]
      );
      return rows[0].id;
    }
    if (table === 'company_values') {
      const { rows: m } = await pool.query('SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM company_values');
      const { rows } = await pool.query(
        'INSERT INTO company_values (title, description, icon_url, sort_order) VALUES ($1, $2, $3, $4) RETURNING id',
        [item.title || 'New Value', item.description || '', item.icon_url || '', m[0].m + 1]
      );
      return rows[0].id;
    }
    if (table === 'trust_items') {
      const scope = item.page_scope === 'services' ? 'services' : 'home';
      const { rows: m } = await pool.query('SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM trust_items WHERE page_scope = $1', [scope]);
      const { rows } = await pool.query(
        'INSERT INTO trust_items (page_scope, label, icon_key, sort_order) VALUES ($1, $2, $3, $4) RETURNING id',
        [scope, item.label || 'New Trust Item', item.icon_key || 'shield', m[0].m + 1]
      );
      return rows[0].id;
    }
    if (table === 'client_logos') {
      const { rows: m } = await pool.query('SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM client_logos');
      const { rows } = await pool.query('INSERT INTO client_logos (name, image_url, sort_order) VALUES ($1, $2, $3) RETURNING id', [
        item.name || 'Client Logo',
        item.image_url || '',
        m[0].m + 1
      ]);
      return rows[0].id;
    }
  }

  if (mode === 'sqlite') {
    const db = getSqliteDb();
    if (table === 'solutions') {
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM solutions').get().m;
      const info = db
        .prepare('INSERT INTO solutions (title, description, image_url, bullets, cta_label, cta_href, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)')
        .run(item.title || 'New Solution', item.description || '', item.image_url || fallbackImg, JSON.stringify(Array.isArray(item.bullets) ? item.bullets : []), item.cta_label || 'Know More', item.cta_href || '/services', maxOrder + 1);
      return Number(info.lastInsertRowid);
    }
    if (table === 'company_values') {
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM company_values').get().m;
      const info = db
        .prepare('INSERT INTO company_values (title, description, icon_url, sort_order) VALUES (?, ?, ?, ?)')
        .run(item.title || 'New Value', item.description || '', item.icon_url || '', maxOrder + 1);
      return Number(info.lastInsertRowid);
    }
    if (table === 'trust_items') {
      const scope = item.page_scope === 'services' ? 'services' : 'home';
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM trust_items WHERE page_scope = ?').get(scope).m;
      const info = db
        .prepare('INSERT INTO trust_items (page_scope, label, icon_key, sort_order) VALUES (?, ?, ?, ?)')
        .run(scope, item.label || 'New Trust Item', item.icon_key || 'shield', maxOrder + 1);
      return Number(info.lastInsertRowid);
    }
    if (table === 'client_logos') {
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM client_logos').get().m;
      const info = db
        .prepare('INSERT INTO client_logos (name, image_url, sort_order) VALUES (?, ?, ?)')
        .run(item.name || 'Client Logo', item.image_url || '', maxOrder + 1);
      return Number(info.lastInsertRowid);
    }
  }

  const mem = getMemoryStore();
  const id = ++mem.nextId;
  const list = mem[table];
  const maxOrder = list.reduce((m, r) => Math.max(m, r.sort_order), 0);
  list.push({ id, ...item, sort_order: maxOrder + 1 });
  return id;
}

export async function updateListItem(table, id, body) {
  if (!ALLOWED_LIST_TABLES.has(table)) return null;
  const rowId = Number(id);
  const mode = getBackendMode();

  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows: found } = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [rowId]);
    if (!found[0]) return false;
    const current = found[0];

    if (body.direction === 'up' || body.direction === 'down') {
      const { rows: all } =
        table === 'trust_items'
          ? await pool.query('SELECT id, sort_order FROM trust_items WHERE page_scope = $1 ORDER BY sort_order ASC, id ASC', [current.page_scope])
          : await pool.query(`SELECT id, sort_order FROM ${table} ORDER BY sort_order ASC, id ASC`);
      const idx = all.findIndex((r) => r.id === rowId);
      const swapIdx = body.direction === 'up' ? idx - 1 : idx + 1;
      if (idx >= 0 && swapIdx >= 0 && swapIdx < all.length) {
        await pool.query(`UPDATE ${table} SET sort_order = $1 WHERE id = $2`, [all[swapIdx].sort_order, all[idx].id]);
        await pool.query(`UPDATE ${table} SET sort_order = $1 WHERE id = $2`, [all[idx].sort_order, all[swapIdx].id]);
      }
      return true;
    }

    if (table === 'solutions') {
      await pool.query(
        'UPDATE solutions SET title = $1, description = $2, image_url = $3, bullets = $4, cta_label = $5, cta_href = $6 WHERE id = $7',
        [body.title ?? current.title, body.description ?? current.description, body.image_url ?? current.image_url, Array.isArray(body.bullets) ? JSON.stringify(body.bullets) : current.bullets, body.cta_label ?? current.cta_label, body.cta_href ?? current.cta_href, rowId]
      );
    } else if (table === 'company_values') {
      await pool.query('UPDATE company_values SET title = $1, description = $2, icon_url = $3 WHERE id = $4', [
        body.title ?? current.title,
        body.description ?? current.description,
        body.icon_url ?? current.icon_url,
        rowId
      ]);
    } else if (table === 'trust_items') {
      await pool.query('UPDATE trust_items SET label = $1, icon_key = $2 WHERE id = $3', [
        body.label ?? current.label,
        body.icon_key ?? current.icon_key,
        rowId
      ]);
    } else if (table === 'client_logos') {
      await pool.query('UPDATE client_logos SET name = $1, image_url = $2 WHERE id = $3', [
        body.name ?? current.name,
        body.image_url ?? current.image_url,
        rowId
      ]);
    }
    return true;
  }

  if (mode === 'sqlite') {
    const db = getSqliteDb();
    const current = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(rowId);
    if (!current) return false;

    if (body.direction === 'up' || body.direction === 'down') {
      const all =
        table === 'trust_items'
          ? db.prepare('SELECT id, sort_order FROM trust_items WHERE page_scope = ? ORDER BY sort_order ASC, id ASC').all(current.page_scope)
          : db.prepare(`SELECT id, sort_order FROM ${table} ORDER BY sort_order ASC, id ASC`).all();
      const idx = all.findIndex((r) => r.id === rowId);
      const swapIdx = body.direction === 'up' ? idx - 1 : idx + 1;
      if (idx >= 0 && swapIdx >= 0 && swapIdx < all.length) {
        db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`).run(all[swapIdx].sort_order, all[idx].id);
        db.prepare(`UPDATE ${table} SET sort_order = ? WHERE id = ?`).run(all[idx].sort_order, all[swapIdx].id);
      }
      return true;
    }

    if (table === 'solutions') {
      db.prepare('UPDATE solutions SET title = ?, description = ?, image_url = ?, bullets = ?, cta_label = ?, cta_href = ? WHERE id = ?').run(
        body.title ?? current.title,
        body.description ?? current.description,
        body.image_url ?? current.image_url,
        Array.isArray(body.bullets) ? JSON.stringify(body.bullets) : current.bullets,
        body.cta_label ?? current.cta_label,
        body.cta_href ?? current.cta_href,
        rowId
      );
    } else if (table === 'company_values') {
      db.prepare('UPDATE company_values SET title = ?, description = ?, icon_url = ? WHERE id = ?').run(
        body.title ?? current.title,
        body.description ?? current.description,
        body.icon_url ?? current.icon_url,
        rowId
      );
    } else if (table === 'trust_items') {
      db.prepare('UPDATE trust_items SET label = ?, icon_key = ? WHERE id = ?').run(
        body.label ?? current.label,
        body.icon_key ?? current.icon_key,
        rowId
      );
    } else if (table === 'client_logos') {
      db.prepare('UPDATE client_logos SET name = ?, image_url = ? WHERE id = ?').run(
        body.name ?? current.name,
        body.image_url ?? current.image_url,
        rowId
      );
    }
    return true;
  }

  const mem = getMemoryStore();
  const item = mem[table].find((r) => r.id === rowId);
  if (!item) return false;
  if (body.direction === 'up' || body.direction === 'down') {
    swapMemoryOrder(mem[table], rowId, body.direction);
    return true;
  }
  Object.assign(item, body);
  return true;
}

export async function deleteListItem(table, id) {
  if (!ALLOWED_LIST_TABLES.has(table)) return false;
  const rowId = Number(id);
  const mode = getBackendMode();

  if (mode === 'postgres') {
    const pool = await getPgPool();
    await pool.query(`DELETE FROM ${table} WHERE id = $1`, [rowId]);
    return true;
  }
  if (mode === 'sqlite') {
    getSqliteDb().prepare(`DELETE FROM ${table} WHERE id = ?`).run(rowId);
    return true;
  }
  const mem = getMemoryStore();
  mem[table] = mem[table].filter((r) => r.id !== rowId);
  return true;
}

export async function getContactSubmissions(user) {
  const mode = getBackendMode();
  let rows = [];
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const res =
      user.role === 'admin'
        ? await pool.query('SELECT * FROM contact_submissions ORDER BY id DESC')
        : await pool.query('SELECT * FROM contact_submissions WHERE email = $1 ORDER BY id DESC', [user.email]);
    rows = res.rows;
  } else if (mode === 'sqlite') {
    const db = getSqliteDb();
    rows =
      user.role === 'admin'
        ? db.prepare('SELECT * FROM contact_submissions ORDER BY id DESC').all()
        : db.prepare('SELECT * FROM contact_submissions WHERE email = ? ORDER BY id DESC').all(user.email);
  } else {
    const mem = getMemoryStore().contact_submissions;
    rows = user.role === 'admin' ? [...mem] : mem.filter((r) => r.email === user.email);
    rows.sort((a, b) => b.id - a.id);
  }
  return rows.map((r) => ({
    ...r,
    pests: Array.isArray(r.pests) ? r.pests : JSON.parse(r.pests || '[]')
  }));
}

export async function createContactSubmission(data) {
  const isDirectEmail = data.type === 'direct-email';
  const now = new Date().toISOString();
  const vals = [
    isDirectEmail ? 'direct-email' : 'callback-form',
    data.to || 'sales1@itpc.ae',
    data.subject || 'Web Enquiry',
    data.firstName || '',
    data.lastName || '',
    data.phone || '',
    data.email || '',
    data.serviceType || '',
    JSON.stringify(Array.isArray(data.pests) ? data.pests : []),
    data.message || '',
    now
  ];
  const mode = getBackendMode();

  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query(
      `INSERT INTO contact_submissions
       (type, recipient, subject, first_name, last_name, phone, email, service_type, pests, message, status, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'new', $11)
       RETURNING id`,
      vals
    );
    return rows[0].id;
  }
  if (mode === 'sqlite') {
    const info = getSqliteDb()
      .prepare(
        `INSERT INTO contact_submissions
         (type, recipient, subject, first_name, last_name, phone, email, service_type, pests, message, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new', ?)`
      )
      .run(...vals);
    return Number(info.lastInsertRowid);
  }
  const mem = getMemoryStore();
  const id = ++mem.nextId;
  mem.contact_submissions.push({
    id,
    type: vals[0],
    recipient: vals[1],
    subject: vals[2],
    first_name: vals[3],
    last_name: vals[4],
    phone: vals[5],
    email: vals[6],
    service_type: vals[7],
    pests: Array.isArray(data.pests) ? data.pests : [],
    message: vals[9],
    status: 'new',
    created_at: now
  });
  return id;
}

export async function updateContactSubmissionStatus(id, status) {
  const rowId = Number(id);
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    await pool.query('UPDATE contact_submissions SET status = $1 WHERE id = $2', [status, rowId]);
    return;
  }
  if (mode === 'sqlite') {
    getSqliteDb().prepare('UPDATE contact_submissions SET status = ? WHERE id = ?').run(status, rowId);
    return;
  }
  const found = getMemoryStore().contact_submissions.find((s) => s.id === rowId);
  if (found) found.status = status;
}

export async function deleteContactSubmission(id) {
  const rowId = Number(id);
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    await pool.query('DELETE FROM contact_submissions WHERE id = $1', [rowId]);
    return;
  }
  if (mode === 'sqlite') {
    getSqliteDb().prepare('DELETE FROM contact_submissions WHERE id = ?').run(rowId);
    return;
  }
  const mem = getMemoryStore();
  mem.contact_submissions = mem.contact_submissions.filter((s) => s.id !== rowId);
}

export async function findUserByEmail(email) {
  const normalized = (email || '').trim().toLowerCase();
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1', [normalized]);
    return rows[0] ? { ...rows[0] } : null;
  }
  if (mode === 'sqlite') {
    const row = getSqliteDb().prepare('SELECT * FROM users WHERE email = ?').get(normalized);
    return row ? { ...row } : null;
  }
  return getMemoryStore().users.find((u) => u.email === normalized) || null;
}

export async function findAnyAdminUser(envUser) {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query('SELECT * FROM users WHERE email = $1 OR email = $2', [envUser, 'admin@itpc.ae']);
    return rows[0] ? { ...rows[0] } : null;
  }
  if (mode === 'sqlite') {
    const row = getSqliteDb().prepare('SELECT * FROM users WHERE email = ? OR email = ?').get(envUser, 'admin@itpc.ae');
    return row ? { ...row } : null;
  }
  return getMemoryStore().users.find((u) => u.email === envUser || u.email === 'admin@itpc.ae') || null;
}

export async function createUser({ name, email, passwordHash, role = 'member' }) {
  const now = new Date().toISOString();
  const normalized = email.trim().toLowerCase();
  const mode = getBackendMode();

  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, password_hash, role, created_at) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [name.trim(), normalized, passwordHash, role, now]
    );
    return { ...rows[0] };
  }
  if (mode === 'sqlite') {
    const db = getSqliteDb();
    const info = db
      .prepare('INSERT INTO users (name, email, password_hash, role, created_at) VALUES (?, ?, ?, ?, ?)')
      .run(name.trim(), normalized, passwordHash, role, now);
    const row = db.prepare('SELECT * FROM users WHERE id = ?').get(Number(info.lastInsertRowid));
    return { ...row };
  }
  const mem = getMemoryStore();
  const user = { id: ++mem.nextId, name: name.trim(), email: normalized, password_hash: passwordHash, role, created_at: now };
  mem.users.push(user);
  return { ...user };
}

export async function createSessionRecord(token, userId, expiresAt) {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    await pool.query('INSERT INTO sessions (token, user_id, expires_at) VALUES ($1, $2, $3)', [token, userId, expiresAt]);
    return;
  }
  if (mode === 'sqlite') {
    getSqliteDb().prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, userId, expiresAt);
    return;
  }
  getMemoryStore().sessions.push({ token, user_id: userId, expires_at: expiresAt });
}

export async function getSessionUser(token) {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    const { rows } = await pool.query(
      `SELECT u.id, u.name, u.email, u.role, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = $1`,
      [token]
    );
    return rows[0] ? { ...rows[0] } : null;
  }
  if (mode === 'sqlite') {
    const row = getSqliteDb()
      .prepare(
        `SELECT u.id, u.name, u.email, u.role, s.expires_at
         FROM sessions s
         JOIN users u ON u.id = s.user_id
         WHERE s.token = ?`
      )
      .get(token);
    return row ? { ...row } : null;
  }
  const mem = getMemoryStore();
  const sess = mem.sessions.find((s) => s.token === token);
  if (!sess) return null;
  const u = mem.users.find((x) => x.id === sess.user_id);
  return u ? { id: u.id, name: u.name, email: u.email, role: u.role, expires_at: sess.expires_at } : null;
}

export async function deleteSessionRecord(token) {
  const mode = getBackendMode();
  if (mode === 'postgres') {
    const pool = await getPgPool();
    await pool.query('DELETE FROM sessions WHERE token = $1', [token]);
    return;
  }
  if (mode === 'sqlite') {
    getSqliteDb().prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return;
  }
  const mem = getMemoryStore();
  mem.sessions = mem.sessions.filter((s) => s.token !== token);
}

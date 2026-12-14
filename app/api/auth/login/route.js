import { NextResponse } from 'next/server';
import { findAnyAdminUser, findUserByEmail, createUser, verifyPassword, hashPassword } from '@/lib/db';
import { createSession, SESSION_COOKIE } from '@/lib/auth';

export async function POST(req) {
  try {
    const body = await req.json();
    const identifier = (body.username || body.email || '').trim().toLowerCase();
    const password = body.password || '';

    if (!identifier || !password) {
      return NextResponse.json({ ok: false, error: 'Username/Email and password are required.' }, { status: 400 });
    }

    const envUser = (process.env.ADMIN_USERNAME || 'admin@fib-it.ae').trim().toLowerCase();
    const envPass = process.env.ADMIN_PASSWORD || 'ITPC 2026';

    let user = null;

    if (identifier === envUser) {
      if (password !== envPass) {
        return NextResponse.json({ ok: false, error: 'Invalid credentials.' }, { status: 401 });
      }
      user = await findAnyAdminUser(envUser);
      if (!user) {
        user = await createUser({
          name: 'Administrator',
          email: envUser,
          passwordHash: hashPassword(envPass),
          role: 'admin'
        });
      }
    } else {
      const found = await findUserByEmail(identifier);
      if (found && found.role !== 'admin' && verifyPassword(password, found.password_hash)) {
        user = found;
      }
    }

    if (!user) {
      return NextResponse.json({ ok: false, error: 'Invalid credentials.' }, { status: 401 });
    }

    const { token, expiresAt } = await createSession(user);
    const res = NextResponse.json({
      ok: true,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      expires: new Date(expiresAt)
    });
    return res;
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

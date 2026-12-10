import { NextResponse } from 'next/server';
import { findUserByEmail, createUser, hashPassword } from '@/lib/db';
import { createSession, SESSION_COOKIE } from '@/lib/auth';

export async function POST(req) {
  try {
    const { name, email, password } = await req.json();
    if (!name || !email || !password || password.length < 6) {
      return NextResponse.json(
        { ok: false, error: 'Name, valid email, and password (6+ chars) are required.' },
        { status: 400 }
      );
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      return NextResponse.json({ ok: false, error: 'An account with this email already exists.' }, { status: 409 });
    }

    const user = await createUser({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      role: 'member'
    });

    const { token, expiresAt } = await createSession(user);

    const res = NextResponse.json(
      { ok: true, user: { id: user.id, name: user.name, email: user.email, role: user.role } },
      { status: 201 }
    );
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

import { NextResponse } from 'next/server';
import { getContactSubmissions, createContactSubmission } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ ok: false, error: 'Authentication required.' }, { status: 401 });
    }

    const submissions = await getContactSubmissions(user);
    return NextResponse.json({ ok: true, submissions });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const data = await req.json();
    const { type, firstName, phone, email, serviceType, pests, message } = data;
    const isDirectEmail = type === 'direct-email';

    if (isDirectEmail) {
      if (!email || !message) {
        return NextResponse.json({ ok: false, error: 'Please provide your email and message.' }, { status: 400 });
      }
    } else if (!firstName || !phone || !email || !serviceType || !Array.isArray(pests) || pests.length === 0 || !message) {
      return NextResponse.json({ ok: false, error: 'Missing required fields.' }, { status: 400 });
    }

    const id = await createContactSubmission(data);
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid request payload.' }, { status: 400 });
  }
}

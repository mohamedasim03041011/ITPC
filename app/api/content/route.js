import { NextResponse } from 'next/server';
import {
  getSiteContent,
  upsertSiteContent,
  getAllServices,
  getAllSolutions,
  getAllValues,
  getTrustItems,
  getClientLogos
} from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [content, services, solutions, values, trustItems, clientLogos] = await Promise.all([
      getSiteContent(),
      getAllServices(),
      getAllSolutions(),
      getAllValues(),
      getTrustItems(),
      getClientLogos()
    ]);
    return NextResponse.json({ ok: true, content, services, solutions, values, trustItems, clientLogos });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ ok: false, error: 'Admin authentication required.' }, { status: 401 });
    }

    const { key, value } = await req.json();
    if (!key || typeof value !== 'object') {
      return NextResponse.json({ ok: false, error: 'Invalid content payload.' }, { status: 400 });
    }

    await upsertSiteContent(key, value);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

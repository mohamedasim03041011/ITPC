import { NextResponse } from 'next/server';
import { getAllSolutions, getAllValues, getTrustItems, getClientLogos, createListItem } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const [solutions, company_values, trust_items, client_logos] = await Promise.all([
      getAllSolutions(),
      getAllValues(),
      getTrustItems(),
      getClientLogos()
    ]);
    return NextResponse.json({
      ok: true,
      solutions,
      company_values,
      trust_items,
      client_logos
    });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ ok: false, error: 'Admin authentication required.' }, { status: 401 });
    }

    const { table, item } = await req.json();
    const id = await createListItem(table, item || {});
    if (!id) {
      return NextResponse.json({ ok: false, error: 'Unsupported table.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

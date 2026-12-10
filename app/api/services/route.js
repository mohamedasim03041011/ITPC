import { NextResponse } from 'next/server';
import { getAllServices, createService } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const services = await getAllServices();
    return NextResponse.json({ ok: true, services });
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

    const { title, short_desc, full_desc, highlights, image_url } = await req.json();
    if (!title || !short_desc || !full_desc) {
      return NextResponse.json({ ok: false, error: 'Title, short description, and full description are required.' }, { status: 400 });
    }

    const id = await createService({ title, short_desc, full_desc, highlights, image_url });
    return NextResponse.json({ ok: true, id }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

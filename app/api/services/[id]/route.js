import { NextResponse } from 'next/server';
import { updateService, deleteService } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function PATCH(req, context) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ ok: false, error: 'Admin authentication required.' }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await req.json();
    const updated = await updateService(id, body);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Service not found.' }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(_req, context) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ ok: false, error: 'Admin authentication required.' }, { status: 401 });
    }

    const { id } = await context.params;
    await deleteService(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

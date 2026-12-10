import { NextResponse } from 'next/server';
import { updateListItem, deleteListItem } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function PATCH(req, context) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ ok: false, error: 'Admin authentication required.' }, { status: 401 });
    }

    const { table, id } = await context.params;
    const body = await req.json();
    const ok = await updateListItem(table, id, body);
    if (ok === null) {
      return NextResponse.json({ ok: false, error: 'Unsupported table.' }, { status: 400 });
    }
    if (!ok) {
      return NextResponse.json({ ok: false, error: 'Item not found.' }, { status: 404 });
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

    const { table, id } = await context.params;
    const ok = await deleteListItem(table, id);
    if (!ok) {
      return NextResponse.json({ ok: false, error: 'Unsupported table.' }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

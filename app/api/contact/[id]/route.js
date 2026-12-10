import { NextResponse } from 'next/server';
import { updateContactSubmissionStatus, deleteContactSubmission } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function PATCH(req, context) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ ok: false, error: 'Admin authentication required.' }, { status: 401 });
    }

    const { id } = await context.params;
    const { status } = await req.json();
    if (!['new', 'contacted', 'resolved'].includes(status)) {
      return NextResponse.json({ ok: false, error: 'Invalid status.' }, { status: 400 });
    }

    await updateContactSubmissionStatus(id, status);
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
    await deleteContactSubmission(id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

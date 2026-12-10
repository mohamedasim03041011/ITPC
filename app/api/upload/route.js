import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { getStore } from '@netlify/blobs';
import { getCurrentUser } from '@/lib/auth';

const MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

export async function POST(req) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'admin') {
      return NextResponse.json({ ok: false, error: 'Admin authentication required.' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file');
    if (!file || typeof file === 'string') {
      return NextResponse.json({ ok: false, error: 'No image file provided.' }, { status: 400 });
    }

    const origName = file.name || 'upload.png';
    const ext = path.extname(origName).toLowerCase();
    const contentType = MIME_MAP[ext];
    if (!contentType) {
      return NextResponse.json(
        { ok: false, error: 'Unsupported file type. Upload PNG, JPG, JPEG, WEBP, GIF, or SVG.' },
        { status: 400 }
      );
    }

    const bytes = await file.arrayBuffer();
    if (bytes.byteLength > 8 * 1024 * 1024) {
      return NextResponse.json({ ok: false, error: 'File must be under 8 MB.' }, { status: 400 });
    }

    const safeBase = path
      .basename(origName, ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .slice(0, 48);
    const filename = `${Date.now()}-${safeBase || 'image'}${ext}`;

    if (process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.AWS_LAMBDA_FUNCTION_NAME) {
      const store = getStore('itpc-uploads');
      await store.set(filename, bytes, { metadata: { contentType } });
    } else {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      fs.writeFileSync(path.join(uploadDir, filename), Buffer.from(bytes));
    }

    return NextResponse.json({ ok: true, url: `/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err.message || 'Upload failed.' }, { status: 500 });
  }
}

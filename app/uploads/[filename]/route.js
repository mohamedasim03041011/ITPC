import fs from 'fs';
import path from 'path';
import { NextResponse } from 'next/server';
import { getStore } from '@netlify/blobs';

const MIME_MAP = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

export async function GET(_req, context) {
  const { filename } = await context.params;
  const safeName = path.basename(filename || '');
  const ext = path.extname(safeName).toLowerCase();
  const contentType = MIME_MAP[ext];
  if (!safeName || !contentType) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  if (process.env.NETLIFY || process.env.NETLIFY_BLOBS_CONTEXT || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const store = getStore('itpc-uploads');
    const entry = await store.getWithMetadata(safeName, { type: 'arrayBuffer' });
    if (entry === null) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    return new NextResponse(entry.data, {
      status: 200,
      headers: {
        'Content-Type': entry.metadata?.contentType || contentType,
        'Cache-Control': 'public, max-age=31536000, immutable'
      }
    });
  }

  const filePath = path.join(process.cwd(), 'public', 'uploads', safeName);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const data = fs.readFileSync(filePath);
  return new NextResponse(data, {
    status: 200,
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  });
}

import { NextRequest, NextResponse } from 'next/server';
import { validateUploadPayload } from '@/lib/validators';

/** Upload metadata webhook producer for worker ingestion. */
export async function POST(request: NextRequest) {
  const payload = await request.json();
  const validation = validateUploadPayload(payload);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.message }, { status: 400 });
  }

  const response = await fetch(`${process.env.WORKER_BASE_URL}/api/v1/ingest`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-internal-token': process.env.INTERNAL_TOKEN || '' },
    body: JSON.stringify(payload)
  });
  return NextResponse.json(await response.json(), { status: response.status });
}

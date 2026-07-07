/** Handles ingest webhook requests and queues events. */
export async function handleIngestRequest(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);
  if (request.method !== 'POST' || url.pathname !== '/api/v1/ingest') {
    return new Response(JSON.stringify({ error: 'not_found' }), { status: 404 });
  }

  const payload = await request.json();
  await env.PROCESSING_QUEUE.send(payload);
  return new Response(JSON.stringify({ accepted: true, event: payload.event_id }), { status: 202 });
}

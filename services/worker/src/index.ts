/** Conflict-free v2 worker project. */
export interface Env {
  EXTRACT_API_URL: string;
  EXTRACT_API_KEY: string;
  PROCESSING_QUEUE: Queue;
}

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (req.method === 'POST' && url.pathname === '/ingest') {
      const payload = await req.json();
      await env.PROCESSING_QUEUE.send(payload);
      return new Response(JSON.stringify({ queued: true }), { status: 202 });
    }
    return new Response(JSON.stringify({ error: 'not_found' }), { status: 404 });
  }
};

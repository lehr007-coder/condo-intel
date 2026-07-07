/** Standalone worker entrypoint for condo document intelligence pipeline. */
import { handleIngestRequest } from './handlers/ingest';
import { processDocumentMessage } from './handlers/process-document';

export interface Env {
  PROCESSING_QUEUE: Queue;
  SUPABASE_URL: string;
  SUPABASE_SERVICE_ROLE_KEY: string;
  EXTRACT_ENDPOINT: string;
  EXTRACT_API_KEY: string;
  GHL_EVENT_WEBHOOK_URL: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    return handleIngestRequest(request, env);
  },
  async queue(batch: MessageBatch<any>, env: Env): Promise<void> {
    for (const message of batch.messages) {
      try {
        await processDocumentMessage(message.body, env);
        message.ack();
      } catch (error) {
        console.error('document_processing_failure', { error });
        message.retry();
      }
    }
  }
};

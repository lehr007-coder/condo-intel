/** Lightweight payload validator for ingestion webhooks. */
export function validateUploadPayload(payload: any): { ok: boolean; message?: string } {
  if (!payload?.event_id) return { ok: false, message: 'event_id is required' };
  if (!payload?.tenant_id) return { ok: false, message: 'tenant_id is required' };
  if (!payload?.transaction_id) return { ok: false, message: 'transaction_id is required' };
  if (!payload?.document_id) return { ok: false, message: 'document_id is required' };
  if (!payload?.file?.mime_type) return { ok: false, message: 'file.mime_type is required' };
  return { ok: true };
}

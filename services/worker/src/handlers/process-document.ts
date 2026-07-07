import { normalizeRequirements, generateChecklist, detectMissingDocuments, scoreRisk } from '../lib/intelligence';

/** Processes one document event from queue to persistence + webhook notification. */
export async function processDocumentMessage(message: any, env: any): Promise<void> {
  const extraction = await callExtractionProvider(message, env);
  const normalized = normalizeRequirements(extraction);
  const checklist = generateChecklist(normalized);
  const missing = detectMissingDocuments(normalized.required_documents, message.uploaded_documents || []);
  const risk = scoreRisk(normalized, missing);

  await persist(env, 'requirements_normalized', {
    tenant_id: message.tenant_id,
    transaction_id: message.transaction_id,
    source_document_id: message.document_id,
    raw_payload: extraction,
    ...normalized
  });

  await persist(env, 'approval_risk_scores', {
    tenant_id: message.tenant_id,
    transaction_id: message.transaction_id,
    approval_score: risk.approval_score,
    risk_level: risk.risk_level,
    risk_summary: risk.risk_summary,
    recommended_next_steps: risk.next_steps,
    factors: risk.factors
  });

  await notifyGhl(env, {
    event_type: 'missing_documents.detected.v1',
    payload: { transaction_id: message.transaction_id, missing_documents: missing, checklist, risk }
  });
}

async function callExtractionProvider(message: any, env: any): Promise<any> {
  const response = await fetch(env.EXTRACT_ENDPOINT, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.EXTRACT_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ schema: 'condo_extraction_v1', input: message })
  });
  if (!response.ok) throw new Error(`provider_error_${response.status}`);
  return response.json();
}

async function persist(env: any, table: string, payload: any) {
  await fetch(`${env.SUPABASE_URL}/rest/v1/${table}`, {
    method: 'POST',
    headers: {
      apikey: env.SUPABASE_SERVICE_ROLE_KEY,
      authorization: `Bearer ${env.SUPABASE_SERVICE_ROLE_KEY}`,
      'content-type': 'application/json',
      prefer: 'resolution=merge-duplicates,return=minimal'
    },
    body: JSON.stringify(payload)
  });
}

async function notifyGhl(env: any, payload: any) {
  await fetch(env.GHL_EVENT_WEBHOOK_URL, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });
}

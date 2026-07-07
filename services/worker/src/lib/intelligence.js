/** Condo intelligence domain logic module (runtime JS for worker + tests). */
export function normalizeRequirements(extraction) {
  const text = JSON.stringify(extraction).toLowerCase();
  const parsedCredit = parseInt((text.match(/(fico|credit).{0,20}(\d{3})/) || [])[2] || '0', 10);
  const credit = extraction.credit_minimum ?? (Number.isNaN(parsedCredit) ? null : parsedCredit);
  return {
    credit_minimum: credit,
    board_interview_required: extraction.board_interview_required ?? text.includes('board interview'),
    income_multiple: extraction.income_multiple ?? null,
    required_documents: extraction.required_documents ?? []
  };
}

export function generateChecklist(normalized) {
  const checklist = [{ title: 'Complete HOA application', status: 'todo' }];
  if (normalized.board_interview_required) checklist.push({ title: 'Schedule board interview', status: 'todo' });
  if ((normalized.required_documents || []).includes('bank_statements')) checklist.push({ title: 'Upload last 2 bank statements', status: 'todo' });
  return checklist;
}

export function detectMissingDocuments(required, uploaded) {
  const uploadedSet = new Set(uploaded || []);
  return (required || []).filter((doc) => !uploadedSet.has(doc));
}

export function scoreRisk(normalized, missing) {
  let score = 50;
  if ((normalized.credit_minimum ?? 0) <= 680) score += 20;
  if ((missing || []).length === 0) score += 10;
  if ((missing || []).length > 3) score -= 20;
  const risk_level = score >= 75 ? 'Low' : score >= 55 ? 'Medium' : 'High';
  return {
    approval_score: score,
    risk_level,
    risk_summary: `${risk_level} risk with ${(missing || []).length} missing docs`,
    next_steps: (missing || []).map((d) => `Upload ${d}`),
    factors: { credit_minimum: normalized.credit_minimum, missing_documents: (missing || []).length }
  };
}

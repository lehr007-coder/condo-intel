import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeRequirements, generateChecklist, detectMissingDocuments, scoreRisk } from '../src/lib/intelligence.js';

test('normalization maps credit and board interview', () => {
  const normalized = normalizeRequirements({ text: 'minimum fico 680 and board interview required', required_documents: ['id'] });
  assert.equal(normalized.credit_minimum, 680);
  assert.equal(normalized.board_interview_required, true);
});

test('missing document detection', () => {
  const missing = detectMissingDocuments(['id', 'bank_statements'], ['id']);
  assert.deepEqual(missing, ['bank_statements']);
});

test('risk score degrades with many missing docs', () => {
  const risk = scoreRisk({ credit_minimum: 700 }, ['a', 'b', 'c', 'd']);
  assert.equal(risk.risk_level, 'High');
});

test('checklist adds interview task', () => {
  const checklist = generateChecklist({ board_interview_required: true, required_documents: [] });
  assert.equal(checklist.some((c) => c.title.includes('interview')), true);
});

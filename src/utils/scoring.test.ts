import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../data/questions';
import { DEPARTMENTS } from '../data/departments';
import {
  calculateInvestigationScores,
  decodeCustomShareParams,
  encodeCustomShareParams,
  generateCaseId,
  selectEarnedAwards,
  selectTopCourtCharges,
} from './scoring';

test('dataset integrity: exactly 10 departments and 40 unique questions with 4 options each', () => {
  assert.equal(DEPARTMENTS.length, 10);
  assert.equal(QUESTIONS.length, 40);

  const prompts = new Set<string>();
  const deptCounts = new Map<number, number>();

  for (const q of QUESTIONS) {
    assert.equal(q.options.length, 4, `Question ${q.id} must have 4 options`);
    assert.ok(!prompts.has(q.prompt), `Duplicate question prompt: ${q.prompt}`);
    prompts.add(q.prompt);
    deptCounts.set(q.departmentId, (deptCounts.get(q.departmentId) ?? 0) + 1);

    const optIds = new Set(q.options.map((o) => o.id));
    assert.equal(optIds.size, 4, `Question ${q.id} option IDs must be unique`);
  }

  for (const dept of DEPARTMENTS) {
    assert.equal(
      deptCounts.get(dept.id),
      4,
      `Department ${dept.id} (${dept.name}) should have 4 questions`
    );
  }
});

test('case ID generation is deterministic and formatted cleanly', () => {
  const id1 = generateCaseId('Sammy');
  const id2 = generateCaseId('Sammy');
  assert.equal(id1, id2);
  assert.match(id1, /^NBDA-[A-Z0-9]{3,4}-\d{3}$/);
});

test('scoring computes bounded metrics and awards always include Legendary Best Friend', () => {
  const answers: Record<number, string> = {};
  for (const q of QUESTIONS) {
    answers[q.id] = q.options[0].id;
  }
  const scores = calculateInvestigationScores(answers);

  assert.ok(scores.brainConnectionPct >= 2 && scores.brainConnectionPct <= 48);
  assert.ok(scores.foodObsessionPct >= 78 && scores.foodObsessionPct <= 100);
  assert.ok(scores.friendshipLevelPct >= 94 && scores.friendshipLevelPct <= 100);
  assert.ok(scores.comedyRating >= 86 && scores.comedyRating <= 100);

  const awards = selectEarnedAwards(scores);
  assert.equal(awards.length, 4);
  assert.equal(awards[awards.length - 1].id, 'legendary-best-friend');

  const charges = selectTopCourtCharges(scores);
  assert.equal(charges.length, 7);
});

test('custom roast share params round-trip cleanly', () => {
  const query = encodeCustomShareParams({
    name: 'Alex',
    nickname: 'Noodle King',
    birthdayMessage: 'Have the best day!',
    customJoke: 'Still owes me 2 dumplings',
  });
  const decoded = decodeCustomShareParams(`?${query}&autostart=1`);
  assert.equal(decoded.name, 'Alex');
  assert.equal(decoded.nickname, 'Noodle King');
  assert.equal(decoded.birthdayMessage, 'Have the best day!');
  assert.equal(decoded.customJoke, 'Still owes me 2 dumplings');
  assert.equal(decoded.autostart, true);
});

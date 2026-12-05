import test from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../data/questions';
import { calculateInvestigationScores, selectEarnedAwards } from './scoring';
import {
  buildAgencyWebhookPayload,
  DEFAULT_APPS_SCRIPT_URL,
  getAppsScriptEndpoint,
  submitToAppsScript,
} from './webhookSync';

const MOCK_SUBJECT = {
  name: 'Sam',
  nickname: 'Captain Nap',
  birthdayMessage: 'Happy Birthday!',
  customJoke: 'Always 5 minutes away',
  avatarDataUrl: null,
  caseId: 'NBDA-SAM-179',
  registeredAt: 'Dec 1, 2026',
  selectedMascot: 'detective' as const,
};

test('getAppsScriptEndpoint defaults to the provided Google Apps Script deployment URL', () => {
  assert.equal(getAppsScriptEndpoint(), DEFAULT_APPS_SCRIPT_URL);
  assert.ok(
    DEFAULT_APPS_SCRIPT_URL.includes(
      'AKfycbytGkmaJ0ei-_gyUC8cYzy6UL-RQYLXvHmzTRKCg6o9MhUA29pje-4Qi-qs0kC92SYq'
    )
  );
});

test('buildAgencyWebhookPayload produces complete app-script.gs compatible database payload', () => {
  const answers: Record<number, string> = {
    1: QUESTIONS[0].options[0].id,
    2: QUESTIONS[1].options[1].id,
  };
  const scores = calculateInvestigationScores(answers);
  const awards = selectEarnedAwards(scores);

  const payload = buildAgencyWebhookPayload({
    event: 'investigation_completed',
    subject: MOCK_SUBJECT,
    answers,
    scores,
    awards,
    courtDecision: 'accepted',
    customRoasts: ['Stole the last dumpling'],
    stage: 'report',
    scannerCompleted: true,
    birthdayUnlocked: true,
    easterEggFound: true,
    caseLogs: [
      {
        questionId: 1,
        departmentName: 'Intelligence Department',
        entry: 'Subject reported 1 brain cell online.',
        character: 'detective',
        timestamp: '10:00 AM',
      },
    ],
  });

  assert.equal(payload.caseId, 'NBDA-SAM-179');
  assert.equal(payload.name, 'Sam');
  assert.equal(payload.registeredAt, 'Dec 1, 2026');
  assert.equal(payload.stage, 'report');
  assert.equal(payload.scannerCompleted, true);
  assert.equal(payload.birthdayUnlocked, true);
  assert.equal(payload.easterEggFound, true);
  assert.equal(payload.answeredCount, 2);
  assert.equal(payload.totalQuestions, 40);
  assert.equal(payload.answers.length, 2);
  assert.equal(payload.answers[0].optionLabel, 'A');
  assert.equal(payload.answers[0].departmentId, 1);
  assert.equal(payload.answers[0].departmentName, 'Intelligence Department');
  assert.equal(payload.answers[0].question, QUESTIONS[0].prompt);
  assert.equal(payload.awards.length, 4);
  assert.equal(payload.courtDecision, 'accepted');
  assert.ok(payload.groupChatScore >= 82);
  assert.equal(typeof payload.metrics.brainPower, 'number');
  assert.equal(typeof payload.departmentScores[1], 'number');
  assert.ok(payload.generatedRoasts.length >= 4);
  assert.ok(payload.courtCharges.length >= 7);
  assert.equal(payload.caseLogs.length, 1);
});

test('submitToAppsScript sends CORS-simple text/plain POST and falls back cleanly to no-cors', async () => {
  const calls: { url: string; mode?: RequestMode; body: string }[] = [];
  const fakeFetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
    calls.push({
      url: String(input),
      mode: init?.mode,
      body: String(init?.body ?? ''),
    });
    if (init?.mode !== 'no-cors') {
      throw new TypeError('CORS blocked redirect');
    }
    return { ok: false, type: 'opaque' } as Response;
  }) as typeof fetch;

  const scores = calculateInvestigationScores({});
  const payload = buildAgencyWebhookPayload({
    event: 'registration',
    subject: MOCK_SUBJECT,
    answers: {},
    scores,
    awards: selectEarnedAwards(scores),
    courtDecision: null,
    customRoasts: [],
  });

  const result = await submitToAppsScript(payload, fakeFetch);
  assert.equal(result.ok, true);
  assert.equal(result.mode, 'no-cors');
  assert.equal(calls.length, 2);
  assert.equal(calls[0].url, DEFAULT_APPS_SCRIPT_URL);
  assert.equal(JSON.parse(calls[1].body).caseId, 'NBDA-SAM-179');
});

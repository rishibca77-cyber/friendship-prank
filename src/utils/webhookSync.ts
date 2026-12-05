import { DEPARTMENTS } from '../data/departments';
import { QUESTIONS } from '../data/questions';
import { generatePersonalizedRoasts } from '../data/roasts';
import {
  AppStage,
  AwardItem,
  CourtCharge,
  InvestigationLogItem,
  InvestigationScores,
  MetricKey,
  SubjectProfile,
} from '../types/investigation';
import { selectTopCourtCharges } from './scoring';

export const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbytGkmaJ0ei-_gyUC8cYzy6UL-RQYLXvHmzTRKCg6o9MhUA29pje-4Qi-qs0kC92SYq/exec';

export type SyncEventType =
  | 'registration'
  | 'investigation_completed'
  | 'scanner_completed'
  | 'court_verdict'
  | 'birthday_unlocked'
  | 'manual_report_sync';

export interface ReadableAnswerEntry {
  questionId: number;
  departmentId: number;
  departmentName: string;
  question: string;
  optionLabel: string;
  answerText: string;
}

export interface AgencyWebhookPayload {
  event: SyncEventType;
  submittedAt: string;
  registeredAt: string;
  stage: AppStage;
  caseId: string;
  name: string;
  nickname: string;
  birthdayMessage: string;
  customJoke: string;
  selectedMascot: string;
  answeredCount: number;
  totalQuestions: number;
  scannerCompleted: boolean;
  courtDecision: string;
  birthdayUnlocked: boolean;
  easterEggFound: boolean;
  verdictTitle: string;
  verdictSummary: string;
  brainConnectionPct: number;
  commonSenseStatus: string;
  thinkingSpeedLabel: string;
  foodObsessionPct: number;
  sleepModeLabel: string;
  excuseLevelLabel: string;
  friendshipLevelPct: number;
  foodSharingPct: number;
  secretKeepingLabel: string;
  groupChatScore: number;
  comedyRating: number;
  metrics: Record<MetricKey, number>;
  departmentScores: Record<number, number>;
  awards: string[];
  customRoasts: string[];
  generatedRoasts: string[];
  courtCharges: string[];
  caseLogs: InvestigationLogItem[];
  answers: ReadableAnswerEntry[];
}

export function getAppsScriptEndpoint(): string {
  const envUrl =
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, string | undefined> }).env
      ?.VITE_APPS_SCRIPT_URL;
  return envUrl && envUrl.trim().length > 0
    ? envUrl.trim()
    : DEFAULT_APPS_SCRIPT_URL;
}

const DEPARTMENT_NAME_BY_ID: Record<number, string> = Object.fromEntries(
  DEPARTMENTS.map((d) => [d.id, d.name])
);

export function buildAgencyWebhookPayload(params: {
  event: SyncEventType;
  subject: SubjectProfile;
  answers: Record<number, string>;
  scores: InvestigationScores;
  awards: AwardItem[];
  courtDecision: 'accepted' | 'appealed' | null;
  customRoasts: string[];
  stage?: AppStage;
  scannerCompleted?: boolean;
  birthdayUnlocked?: boolean;
  easterEggFound?: boolean;
  courtCharges?: CourtCharge[];
  caseLogs?: InvestigationLogItem[];
}): AgencyWebhookPayload {
  const {
    event,
    subject,
    answers,
    scores,
    awards,
    courtDecision,
    customRoasts,
    stage = 'welcome',
    scannerCompleted = false,
    birthdayUnlocked = false,
    easterEggFound = false,
    courtCharges,
    caseLogs = [],
  } = params;

  const readableAnswers: ReadableAnswerEntry[] = [];
  for (const q of QUESTIONS) {
    const selectedId = answers[q.id];
    if (!selectedId) continue;
    const opt = q.options.find((o) => o.id === selectedId);
    if (opt) {
      readableAnswers.push({
        questionId: q.id,
        departmentId: q.departmentId,
        departmentName:
          DEPARTMENT_NAME_BY_ID[q.departmentId] ??
          `Department ${q.departmentId}`,
        question: q.prompt,
        optionLabel: opt.label,
        answerText: opt.text,
      });
    }
  }

  const resolvedCharges = courtCharges ?? selectTopCourtCharges(scores);
  const generatedRoasts = generatePersonalizedRoasts(
    subject,
    scores,
    customRoasts
  );

  return {
    event,
    submittedAt: new Date().toISOString(),
    registeredAt: subject.registeredAt,
    stage,
    caseId: subject.caseId,
    name: subject.name,
    nickname: subject.nickname,
    birthdayMessage: subject.birthdayMessage,
    customJoke: subject.customJoke,
    selectedMascot: subject.selectedMascot,
    answeredCount: readableAnswers.length,
    totalQuestions: QUESTIONS.length,
    scannerCompleted,
    courtDecision: courtDecision ?? 'pending',
    birthdayUnlocked,
    easterEggFound,
    verdictTitle: scores.verdictTitle,
    verdictSummary: scores.verdictSummary,
    brainConnectionPct: scores.brainConnectionPct,
    commonSenseStatus: scores.commonSenseStatus,
    thinkingSpeedLabel: scores.thinkingSpeedLabel,
    foodObsessionPct: scores.foodObsessionPct,
    sleepModeLabel: scores.sleepModeLabel,
    excuseLevelLabel: scores.excuseLevelLabel,
    friendshipLevelPct: scores.friendshipLevelPct,
    foodSharingPct: scores.foodSharingPct,
    secretKeepingLabel: scores.secretKeepingLabel,
    groupChatScore: scores.groupChatScore,
    comedyRating: scores.comedyRating,
    metrics: scores.metrics,
    departmentScores: scores.departmentScores,
    awards: awards.map((a) => a.title),
    customRoasts,
    generatedRoasts,
    courtCharges: resolvedCharges.map((c) => `${c.countNumber}: ${c.title}`),
    caseLogs,
    answers: readableAnswers,
  };
}

export async function submitToAppsScript(
  payload: AgencyWebhookPayload,
  fetchImpl: typeof fetch = globalThis.fetch
): Promise<{ ok: boolean; mode: 'cors' | 'no-cors' | 'error' }> {
  const endpoint = getAppsScriptEndpoint();
  const body = JSON.stringify(payload);

  // Use text/plain to send a CORS-simple POST request without triggering an OPTIONS preflight
  // that Google Apps Script web apps reject, while keeping valid JSON in e.postData.contents.
  try {
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body,
      redirect: 'follow',
    });
    if (response.ok || response.type === 'opaque') {
      return { ok: true, mode: response.type === 'opaque' ? 'no-cors' : 'cors' };
    }
  } catch {
    // Fallback to no-cors so Google Apps Script redirect still receives the POST body cleanly
  }

  try {
    await fetchImpl(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body,
    });
    return { ok: true, mode: 'no-cors' };
  } catch {
    return { ok: false, mode: 'error' };
  }
}

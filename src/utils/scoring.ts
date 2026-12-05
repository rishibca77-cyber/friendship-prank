import { AWARDS_CATALOG } from '../data/awards';
import { COURT_CHARGES } from '../data/charges';
import { DEPARTMENTS } from '../data/departments';
import { QUESTIONS } from '../data/questions';
import {
  AwardItem,
  CourtCharge,
  InvestigationScores,
  MetricKey,
  QuestionOption,
} from '../types/investigation';

const ALL_METRICS: MetricKey[] = [
  'brainPower',
  'commonSense',
  'laziness',
  'foodObsession',
  'friendship',
  'techAddiction',
  'excuses',
  'overthinking',
  'embarrassment',
  'comedy',
];

export function generateCaseId(name: string): string {
  const clean = name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 4)
    .padEnd(3, 'X');
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 900;
  }
  const num = String(100 + hash).padStart(3, '0');
  return `NBDA-${clean}-${num}`;
}

export function findSelectedOption(
  questionId: number,
  optionId: string | undefined
): QuestionOption | undefined {
  if (!optionId) return undefined;
  const question = QUESTIONS.find((q) => q.id === questionId);
  if (!question) return undefined;
  return question.options.find((opt) => opt.id === optionId);
}

export function calculateInvestigationScores(
  answers: Record<number, string>
): InvestigationScores {
  const rawTotals: Record<MetricKey, number> = {
    brainPower: 0,
    commonSense: 0,
    laziness: 0,
    foodObsession: 0,
    friendship: 0,
    techAddiction: 0,
    excuses: 0,
    overthinking: 0,
    embarrassment: 0,
    comedy: 0,
  };

  const maxPossible: Record<MetricKey, number> = {
    brainPower: 0,
    commonSense: 0,
    laziness: 0,
    foodObsession: 0,
    friendship: 0,
    techAddiction: 0,
    excuses: 0,
    overthinking: 0,
    embarrassment: 0,
    comedy: 0,
  };

  const deptTotals: Record<number, number> = {};
  const deptCounts: Record<number, number> = {};

  for (const dept of DEPARTMENTS) {
    deptTotals[dept.id] = 0;
    deptCounts[dept.id] = 0;
  }

  for (const question of QUESTIONS) {
    const selectedId = answers[question.id];
    const selected = question.options.find((o) => o.id === selectedId);

    // Track max possible per metric across answered questions
    if (selected) {
      let optionChaosSum = 0;
      for (const key of ALL_METRICS) {
        const val = selected.scores[key] ?? 0;
        rawTotals[key] += val;
        optionChaosSum += val;

        const maxForQ = Math.max(
          ...question.options.map((o) => o.scores[key] ?? 0)
        );
        maxPossible[key] += maxForQ;
      }
      deptTotals[question.departmentId] += optionChaosSum;
      deptCounts[question.departmentId] += 1;
    }
  }

  const normalized: Record<MetricKey, number> = {} as Record<MetricKey, number>;
  for (const key of ALL_METRICS) {
    if (maxPossible[key] > 0) {
      normalized[key] = Math.round((rawTotals[key] / maxPossible[key]) * 100);
    } else {
      normalized[key] = key === 'friendship' ? 92 : key === 'comedy' ? 88 : 50;
    }
  }

  const departmentScores: Record<number, number> = {};
  for (const dept of DEPARTMENTS) {
    const count = deptCounts[dept.id];
    if (count > 0) {
      departmentScores[dept.id] = Math.min(
        100,
        Math.round((deptTotals[dept.id] / (count * 22)) * 100)
      );
    } else {
      departmentScores[dept.id] = 50;
    }
  }

  // Comedy scanner metrics derived playfully from actual answers
  const brainConnectionPct = Math.max(
    2,
    Math.min(48, Math.round(normalized.brainPower * 0.42 + 2))
  );

  const commonSenseStatus =
    normalized.commonSense < 38
      ? 'Not detected'
      : normalized.commonSense < 65
        ? 'Intermittent (1 bar)'
        : 'Suspiciously functional';

  const thinkingSpeedLabel =
    normalized.overthinking > 65
      ? 'Overclocked at 3 AM'
      : brainConnectionPct < 15
        ? 'Buffering...'
        : 'Dial-up Turbo';

  const foodObsessionPct = Math.max(
    78,
    Math.min(100, Math.round(68 + normalized.foodObsession * 0.34))
  );

  const sleepModeLabel =
    normalized.laziness >= 60
      ? 'Permanently enabled'
      : normalized.laziness >= 38
        ? 'Triggered by cozy blankets'
        : 'Suspiciously awake';

  const excuseLevelLabel =
    normalized.excuses >= 60
      ? 'Unlimited'
      : normalized.excuses >= 35
        ? 'Executive Tier'
        : 'Surprisingly Honest';

  const friendshipLevelPct = Math.max(
    94,
    Math.min(100, Math.round(92 + normalized.friendship * 0.08))
  );

  const foodSharingPct = Math.max(
    0.5,
    Number((18 - (foodObsessionPct - 75) * 0.7).toFixed(1))
  );

  const secretKeepingLabel =
    normalized.friendship >= 75
      ? 'Classified Vault'
      : normalized.brainPower < 40
        ? 'Safe (Already Forgot)'
        : 'Classified (1 Bestie Exception)';

  const groupChatScore = Math.max(
    82,
    Math.min(99, Math.round(74 + normalized.comedy * 0.25))
  );

  const comedyRating = Math.max(
    86,
    Math.min(100, Math.round(78 + normalized.comedy * 0.22))
  );

  let verdictTitle = 'CERTIFIED NOODLE LEGEND';
  let verdictSummary =
    'Questionable brain Wi-Fi, heroic appetite, and an irreplaceable best friend.';

  if (normalized.foodObsession >= 75 && normalized.laziness >= 65) {
    verdictTitle = 'SUPREME COUCH & NOODLE ROYALTY';
    verdictSummary =
      'Operates at peak happiness when horizontal with a steaming bowl of ramen and zero alarm clocks.';
  } else if (normalized.overthinking >= 70) {
    verdictTitle = 'GRANDMASTER OF 3 AM OVERTHINKING';
    verdictSummary =
      'Consults five friends to choose lunch, yet delivers iconic laughs and unwavering loyalty.';
  } else if (normalized.excuses >= 70) {
    verdictTitle = 'EXECUTIVE ARCHITECT OF CREATIVE ALIBIS';
    verdictSummary =
      'Has redefined "five minutes away" into an art form while remaining everyone’s favourite human.';
  } else if (normalized.brainPower >= 70) {
    verdictTitle = 'UNDERCOVER GENIUS IN NOODLE DISGUISE';
    verdictSummary =
      'Surprisingly sharp when it counts, still hilariously chaotic around snacks and doorway amnesia.';
  }

  return {
    metrics: normalized,
    departmentScores,
    brainConnectionPct,
    commonSenseStatus,
    thinkingSpeedLabel,
    foodObsessionPct,
    sleepModeLabel,
    excuseLevelLabel,
    friendshipLevelPct,
    foodSharingPct,
    secretKeepingLabel,
    groupChatScore,
    comedyRating,
    verdictTitle,
    verdictSummary,
  };
}

export function selectEarnedAwards(scores: InvestigationScores): AwardItem[] {
  const bestFriend = AWARDS_CATALOG.find(
    (a) => a.id === 'legendary-best-friend'
  )!;

  const ranked = AWARDS_CATALOG.filter(
    (a) => a.id !== 'legendary-best-friend'
  ).sort((a, b) => {
    const scoreA =
      a.metric === 'commonSense'
        ? 100 - scores.metrics.commonSense
        : scores.metrics[a.metric];
    const scoreB =
      b.metric === 'commonSense'
        ? 100 - scores.metrics.commonSense
        : scores.metrics[b.metric];
    return scoreB - scoreA;
  });

  // Always grant top 3 hilarious specialty awards + The Legendary Best Friend Award
  return [...ranked.slice(0, 3), bestFriend];
}

export function selectTopCourtCharges(
  scores: InvestigationScores
): CourtCharge[] {
  return [...COURT_CHARGES].sort((a, b) => {
    const scoreA =
      a.metric === 'commonSense'
        ? 100 - scores.metrics.commonSense
        : scores.metrics[a.metric];
    const scoreB =
      b.metric === 'commonSense'
        ? 100 - scores.metrics.commonSense
        : scores.metrics[b.metric];
    return scoreB - scoreA;
  });
}

export function encodeCustomShareParams(payload: {
  name?: string;
  nickname?: string;
  birthdayMessage?: string;
  customJoke?: string;
}): string {
  const params = new URLSearchParams();
  if (payload.name?.trim()) params.set('friend', payload.name.trim());
  if (payload.nickname?.trim()) params.set('nick', payload.nickname.trim());
  if (payload.birthdayMessage?.trim())
    params.set('bday', payload.birthdayMessage.trim());
  if (payload.customJoke?.trim()) params.set('joke', payload.customJoke.trim());
  return params.toString();
}

export function decodeCustomShareParams(search: string): {
  name: string;
  nickname: string;
  birthdayMessage: string;
  customJoke: string;
  autostart: boolean;
  demoComplete: boolean;
} {
  const params = new URLSearchParams(search);
  return {
    name: params.get('friend') ?? '',
    nickname: params.get('nick') ?? '',
    birthdayMessage: params.get('bday') ?? '',
    customJoke: params.get('joke') ?? '',
    autostart: params.get('autostart') === '1',
    demoComplete: params.get('demo') === '1',
  };
}

export type CharacterId =
  | 'detective'
  | 'brain'
  | 'crying'
  | 'angry'
  | 'sleepy'
  | 'dumpling'
  | 'judge'
  | 'scientist'
  | 'birthday';

export type CharacterMood =
  | 'idle'
  | 'shocked'
  | 'disappointed'
  | 'amused'
  | 'suspicious'
  | 'sleepy'
  | 'chaotic'
  | 'proud'
  | 'crying'
  | 'celebrate';

export type SoundEffectType =
  | 'click'
  | 'detective'
  | 'laugh'
  | 'gasp'
  | 'sad'
  | 'boing'
  | 'scan'
  | 'gavel'
  | 'award'
  | 'birthday'
  | 'error'
  | 'stamp';

export type MetricKey =
  | 'brainPower'
  | 'commonSense'
  | 'laziness'
  | 'foodObsession'
  | 'friendship'
  | 'techAddiction'
  | 'excuses'
  | 'overthinking'
  | 'embarrassment'
  | 'comedy';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  role: string;
  tagline: string;
  accentColor: string;
  easterEggQuote: string;
}

export interface Department {
  id: number;
  slug: string;
  name: string;
  subtitle: string;
  character: CharacterId;
  accentColor: string;
  introMessage: string;
  caseNote: string;
}

export interface QuestionOption {
  id: string;
  label: string;
  text: string;
  character: CharacterId;
  mood: CharacterMood;
  reaction: string;
  logEntry: string;
  sound: SoundEffectType;
  scores: Partial<Record<MetricKey, number>>;
}

export interface Question {
  id: number;
  departmentId: number;
  prompt: string;
  options: [QuestionOption, QuestionOption, QuestionOption, QuestionOption];
}

export interface SubjectProfile {
  name: string;
  nickname: string;
  birthdayMessage: string;
  customJoke: string;
  avatarDataUrl: string | null;
  caseId: string;
  registeredAt: string;
  selectedMascot: CharacterId;
}

export interface InvestigationLogItem {
  questionId: number;
  departmentName: string;
  entry: string;
  character: CharacterId;
  timestamp: string;
}

export interface AwardItem {
  id: string;
  title: string;
  subtitle: string;
  reason: string;
  character: CharacterId;
  metric: MetricKey;
  accentColor: string;
}

export interface CourtCharge {
  id: string;
  countNumber: string;
  title: string;
  evidence: string;
  severity: string;
  metric: MetricKey;
}

export interface InvestigationScores {
  metrics: Record<MetricKey, number>;
  departmentScores: Record<number, number>;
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
  verdictTitle: string;
  verdictSummary: string;
}

export type AppStage =
  | 'welcome'
  | 'transition'
  | 'register'
  | 'department_intro'
  | 'quiz'
  | 'scanner'
  | 'court'
  | 'wanted'
  | 'friendship'
  | 'awards'
  | 'roast'
  | 'report'
  | 'birthday';

export interface SavedInvestigationState {
  stage: AppStage;
  subject: SubjectProfile | null;
  currentQuestionIndex: number;
  answers: Record<number, string>;
  logs: InvestigationLogItem[];
  seenDepartments: number[];
  courtDecision: 'accepted' | 'appealed' | null;
  scannerCompleted: boolean;
  birthdayUnlocked: boolean;
  customRoasts: string[];
  easterEggFound: boolean;
}

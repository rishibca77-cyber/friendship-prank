import { useCallback, useEffect, useMemo, useState } from 'react';
import { getDepartmentById } from '../data/departments';
import { QUESTIONS } from '../data/questions';
import {
  AppStage,
  CharacterId,
  InvestigationLogItem,
  SavedInvestigationState,
  SubjectProfile,
} from '../types/investigation';
import {
  calculateInvestigationScores,
  decodeCustomShareParams,
  generateCaseId,
  selectEarnedAwards,
  selectTopCourtCharges,
} from '../utils/scoring';

const STORAGE_KEY = 'nbda_noodle_brain_state_v3';

const DEFAULT_STATE: SavedInvestigationState = {
  stage: 'welcome',
  subject: null,
  currentQuestionIndex: 0,
  answers: {},
  logs: [],
  seenDepartments: [],
  courtDecision: null,
  scannerCompleted: false,
  birthdayUnlocked: false,
  customRoasts: [],
  easterEggFound: false,
};

function buildInitialState(): SavedInvestigationState {
  if (typeof window === 'undefined') return DEFAULT_STATE;

  const urlParams = decodeCustomShareParams(window.location.search);

  // Support ?demo=1 for instant inspection of completed investigation results
  if (urlParams.demoComplete) {
    const answers: Record<number, string> = {};
    const logs: InvestigationLogItem[] = [];
    QUESTIONS.forEach((q, idx) => {
      const opt = q.options[idx % 4];
      answers[q.id] = opt.id;
      if (idx < 8) {
        logs.push({
          questionId: q.id,
          departmentName: getDepartmentById(q.departmentId).name,
          entry: opt.logEntry,
          character: opt.character,
          timestamp: 'Case Archive',
        });
      }
    });
    const name = urlParams.name || 'Sam';
    return {
      ...DEFAULT_STATE,
      stage: 'scanner',
      subject: {
        name,
        nickname: urlParams.nickname || 'Captain Nap',
        birthdayMessage:
          urlParams.birthdayMessage ||
          'Wishing you endless ramen, zero early alarms, and the best birthday year ever!',
        customJoke:
          urlParams.customJoke ||
          'Still insists they are 5 minutes away while picking out socks.',
        avatarDataUrl: null,
        caseId: generateCaseId(name),
        registeredAt: new Date().toLocaleDateString(),
        selectedMascot: 'detective',
      },
      currentQuestionIndex: QUESTIONS.length - 1,
      answers,
      logs,
      seenDepartments: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    };
  }

  // Try resuming saved progress from localStorage
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SavedInvestigationState>;
      if (parsed && parsed.stage) {
        return {
          ...DEFAULT_STATE,
          ...parsed,
        };
      }
    }
  } catch {
    // Fall back to default state
  }

  // Support ?autostart=1 to jump directly to registration (or quiz if name provided)
  if (urlParams.autostart) {
    if (urlParams.name) {
      return {
        ...DEFAULT_STATE,
        stage: 'department_intro',
        subject: {
          name: urlParams.name,
          nickname: urlParams.nickname || 'Mystery Noodle',
          birthdayMessage: urlParams.birthdayMessage,
          customJoke: urlParams.customJoke,
          avatarDataUrl: null,
          caseId: generateCaseId(urlParams.name),
          registeredAt: new Date().toLocaleDateString(),
          selectedMascot: 'detective',
        },
      };
    }
    return {
      ...DEFAULT_STATE,
      stage: 'register',
    };
  }

  return DEFAULT_STATE;
}

export function useInvestigation() {
  const [state, setState] = useState<SavedInvestigationState>(buildInitialState);
  const [showError404, setShowError404] = useState(false);

  const prefilledParams = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        name: '',
        nickname: '',
        birthdayMessage: '',
        customJoke: '',
        autostart: false,
        demoComplete: false,
      };
    }
    return decodeCustomShareParams(window.location.search);
  }, []);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g. very large avatar)
    }
  }, [state]);

  const setStage = useCallback((stage: AppStage) => {
    setState((prev) => ({ ...prev, stage }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const registerSubject = useCallback(
    (data: {
      name: string;
      nickname: string;
      birthdayMessage: string;
      customJoke: string;
      avatarDataUrl: string | null;
      selectedMascot: CharacterId;
    }) => {
      const cleanName = data.name.trim();
      const profile: SubjectProfile = {
        name: cleanName,
        nickname: data.nickname.trim() || 'Chief Noodle Suspect',
        birthdayMessage: data.birthdayMessage.trim(),
        customJoke: data.customJoke.trim(),
        avatarDataUrl: data.avatarDataUrl,
        caseId: generateCaseId(cleanName),
        registeredAt: new Date().toLocaleDateString(undefined, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        selectedMascot: data.selectedMascot,
      };

      setState((prev) => ({
        ...prev,
        subject: profile,
        currentQuestionIndex: 0,
      }));
      return profile;
    },
    []
  );

  const startDepartmentQuestions = useCallback((deptId: number) => {
    setState((prev) => ({
      ...prev,
      stage: 'quiz',
      seenDepartments: prev.seenDepartments.includes(deptId)
        ? prev.seenDepartments
        : [...prev.seenDepartments, deptId],
    }));
  }, []);

  const selectAnswer = useCallback((questionId: number, optionId: string) => {
    const question = QUESTIONS.find((q) => q.id === questionId);
    const option = question?.options.find((o) => o.id === optionId);
    if (!question || !option) return;

    const dept = getDepartmentById(question.departmentId);
    const timeStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    setState((prev) => {
      const filteredLogs = prev.logs.filter((l) => l.questionId !== questionId);
      const nextLog: InvestigationLogItem = {
        questionId,
        departmentName: dept.name,
        entry: option.logEntry,
        character: option.character,
        timestamp: timeStr,
      };

      return {
        ...prev,
        answers: {
          ...prev.answers,
          [questionId]: optionId,
        },
        logs: [nextLog, ...filteredLogs].slice(0, 40),
      };
    });
  }, []);

  const goToNextQuestion = useCallback(() => {
    setState((prev) => {
      const nextIndex = prev.currentQuestionIndex + 1;
      if (nextIndex >= QUESTIONS.length) {
        return {
          ...prev,
          stage: 'scanner',
        };
      }
      const nextQ = QUESTIONS[nextIndex];
      const currentQ = QUESTIONS[prev.currentQuestionIndex];
      const enteringNewDept =
        nextQ.departmentId !== currentQ.departmentId &&
        !prev.seenDepartments.includes(nextQ.departmentId);

      return {
        ...prev,
        currentQuestionIndex: nextIndex,
        stage: enteringNewDept ? 'department_intro' : 'quiz',
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToPreviousQuestion = useCallback(() => {
    setState((prev) => {
      if (prev.currentQuestionIndex <= 0) {
        return { ...prev, stage: 'department_intro' };
      }
      return {
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex - 1,
        stage: 'quiz',
      };
    });
  }, []);

  const jumpToQuestion = useCallback((index: number) => {
    const bounded = Math.max(0, Math.min(QUESTIONS.length - 1, index));
    setState((prev) => ({
      ...prev,
      currentQuestionIndex: bounded,
      stage: 'quiz',
    }));
  }, []);

  const markScannerCompleted = useCallback(() => {
    setState((prev) => ({ ...prev, scannerCompleted: true }));
  }, []);

  const setCourtDecision = useCallback((decision: 'accepted' | 'appealed') => {
    setState((prev) => ({ ...prev, courtDecision: decision }));
  }, []);

  const unlockBirthday = useCallback(() => {
    setState((prev) => ({ ...prev, birthdayUnlocked: true }));
  }, []);

  const addCustomRoast = useCallback((roast: string) => {
    const trimmed = roast.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      customRoasts: [trimmed, ...prev.customRoasts],
    }));
  }, []);

  const markEasterEggFound = useCallback(() => {
    setState((prev) => ({ ...prev, easterEggFound: true }));
  }, []);

  const updateSelectedMascot = useCallback((mascot: CharacterId) => {
    setState((prev) => {
      if (!prev.subject) return prev;
      return {
        ...prev,
        subject: {
          ...prev.subject,
          selectedMascot: mascot,
        },
      };
    });
  }, []);

  const updateSubjectAvatar = useCallback((avatarDataUrl: string) => {
    setState((prev) => {
      if (!prev.subject) return prev;
      return {
        ...prev,
        subject: {
          ...prev.subject,
          avatarDataUrl,
        },
      };
    });
  }, []);

  const restartInvestigation = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
    setState(DEFAULT_STATE);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const currentQuestion = QUESTIONS[state.currentQuestionIndex] ?? QUESTIONS[0];
  const currentDepartment = getDepartmentById(currentQuestion.departmentId);
  const answeredCount = Object.keys(state.answers).length;
  const quizCompleted = answeredCount >= QUESTIONS.length;

  const scores = useMemo(
    () => calculateInvestigationScores(state.answers),
    [state.answers]
  );

  const earnedAwards = useMemo(() => selectEarnedAwards(scores), [scores]);
  const courtCharges = useMemo(() => selectTopCourtCharges(scores), [scores]);

  return {
    state,
    prefilledParams,
    currentQuestion,
    currentDepartment,
    answeredCount,
    totalQuestions: QUESTIONS.length,
    quizCompleted,
    scores,
    earnedAwards,
    courtCharges,
    showError404,
    setShowError404,
    setStage,
    registerSubject,
    startDepartmentQuestions,
    selectAnswer,
    goToNextQuestion,
    goToPreviousQuestion,
    jumpToQuestion,
    markScannerCompleted,
    setCourtDecision,
    unlockBirthday,
    addCustomRoast,
    markEasterEggFound,
    updateSelectedMascot,
    updateSubjectAvatar,
    restartInvestigation,
  };
}

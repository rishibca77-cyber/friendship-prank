import { useCallback, useRef, useState } from 'react';
import { AwardsCeremony } from './components/AwardsCeremony';
import { BirthdayReveal } from './components/BirthdayReveal';
import { BrainScanner } from './components/BrainScanner';
import { ComedyCourt } from './components/ComedyCourt';
import { DepartmentScreen } from './components/DepartmentScreen';
import { Error404Modal } from './components/Error404Modal';
import { FriendshipMeter } from './components/FriendshipMeter';
import { InvestigationReport } from './components/InvestigationReport';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar } from './components/Navbar';
import { QuestionFlow } from './components/QuestionFlow';
import { RegistrationForm } from './components/RegistrationForm';
import { RoastEngine } from './components/RoastEngine';
import { WantedPoster } from './components/WantedPoster';
import { WelcomeScreen } from './components/WelcomeScreen';
import { useInvestigation } from './hooks/useInvestigation';
import { useSound } from './hooks/useSound';
import { SubjectProfile } from './types/investigation';
import {
  buildAgencyWebhookPayload,
  submitToAppsScript,
  SyncEventType,
} from './utils/webhookSync';

const FALLBACK_SUBJECT: SubjectProfile = {
  name: 'Mystery Legend',
  nickname: 'Chief Noodle',
  birthdayMessage: '',
  customJoke: '',
  avatarDataUrl: null,
  caseId: 'NBDA-001',
  registeredAt: new Date().toLocaleDateString(),
  selectedMascot: 'detective',
};

export default function App() {
  const {
    state,
    prefilledParams,
    currentQuestion,
    currentDepartment,
    answeredCount,
    totalQuestions,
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
  } = useInvestigation();

  const { isMuted, playSound, toggleMute } = useSound();
  const [openShareBuilder, setOpenShareBuilder] = useState(false);
  const syncedEventsRef = useRef<Set<string>>(new Set());

  const activeSubject = state.subject ?? FALLBACK_SUBJECT;

  const syncToArchive = useCallback(
    async (
      event: SyncEventType,
      overrides?: {
        subject?: SubjectProfile;
        courtDecision?: 'accepted' | 'appealed' | null;
        scannerCompleted?: boolean;
        birthdayUnlocked?: boolean;
        force?: boolean;
      }
    ) => {
      const targetSubject = overrides?.subject ?? activeSubject;
      const dedupeKey = `${targetSubject.caseId}:${event}`;
      if (!overrides?.force && syncedEventsRef.current.has(dedupeKey)) {
        return { ok: true, mode: 'cors' as const };
      }
      syncedEventsRef.current.add(dedupeKey);

      const payload = buildAgencyWebhookPayload({
        event,
        subject: targetSubject,
        answers: state.answers,
        scores,
        awards: earnedAwards,
        courtDecision:
          overrides?.courtDecision !== undefined
            ? overrides.courtDecision
            : state.courtDecision,
        customRoasts: state.customRoasts,
        stage: state.stage,
        scannerCompleted:
          overrides?.scannerCompleted !== undefined
            ? overrides.scannerCompleted
            : state.scannerCompleted,
        birthdayUnlocked:
          overrides?.birthdayUnlocked !== undefined
            ? overrides.birthdayUnlocked
            : state.birthdayUnlocked,
        easterEggFound: state.easterEggFound,
        courtCharges,
        caseLogs: state.logs,
      });

      return submitToAppsScript(payload);
    },
    [
      activeSubject,
      courtCharges,
      earnedAwards,
      scores,
      state.answers,
      state.birthdayUnlocked,
      state.courtDecision,
      state.customRoasts,
      state.easterEggFound,
      state.logs,
      state.scannerCompleted,
      state.stage,
    ]
  );

  const handleStartInvestigation = () => {
    playSound('detective');
    setOpenShareBuilder(false);
    setStage('transition');
  };

  const handleOpenCustomLinkBuilder = () => {
    playSound('click');
    setOpenShareBuilder(true);
    setStage('register');
  };

  const handleTriggerError404 = () => {
    playSound('error');
    setShowError404(true);
  };

  const handleEasterEggTriggered = () => {
    playSound('boing');
    markEasterEggFound();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF8E9] text-[#342A25]">
      <Navbar
        stage={state.stage}
        subject={state.subject}
        quizCompleted={quizCompleted}
        isMuted={isMuted}
        onToggleMute={toggleMute}
        onNavigate={(nextStage) => {
          playSound('click');
          setStage(nextStage);
        }}
        onRestart={() => {
          playSound('click');
          restartInvestigation();
        }}
      />

      <main className="flex-1" data-stage={state.stage}>
        {state.stage === 'welcome' && (
          <WelcomeScreen
            existingSubject={state.subject}
            answeredCount={answeredCount}
            totalQuestions={totalQuestions}
            onStartInvestigation={handleStartInvestigation}
            onResumeInvestigation={() => {
              playSound('click');
              setStage(quizCompleted ? 'scanner' : 'quiz');
            }}
            onOpenCustomLinkBuilder={handleOpenCustomLinkBuilder}
            onTriggerError404={handleTriggerError404}
            onEasterEggTriggered={handleEasterEggTriggered}
          />
        )}

        {state.stage === 'transition' && (
          <LoadingScreen onComplete={() => setStage('register')} />
        )}

        {state.stage === 'register' && (
          <RegistrationForm
            initialValues={{
              name: state.subject?.name || prefilledParams.name,
              nickname: state.subject?.nickname || prefilledParams.nickname,
              birthdayMessage:
                state.subject?.birthdayMessage ||
                prefilledParams.birthdayMessage,
              customJoke:
                state.subject?.customJoke || prefilledParams.customJoke,
            }}
            openShareBuilderInitially={openShareBuilder}
            onRegistered={(data) => {
              const profile = registerSubject(data);
              void syncToArchive('registration', { subject: profile });
              return profile;
            }}
            onBeginInvestigation={() => setStage('department_intro')}
            onPlayClick={() => playSound('click')}
            onPlayStamp={() => playSound('stamp')}
          />
        )}

        {state.stage === 'department_intro' && (
          <DepartmentScreen
            department={currentDepartment}
            subject={activeSubject}
            onStartDepartment={() => {
              playSound('detective');
              startDepartmentQuestions(currentDepartment.id);
            }}
            onEasterEggTriggered={handleEasterEggTriggered}
          />
        )}

        {state.stage === 'quiz' && (
          <QuestionFlow
            subject={activeSubject}
            department={currentDepartment}
            question={currentQuestion}
            questionIndex={state.currentQuestionIndex}
            totalQuestions={totalQuestions}
            answeredCount={answeredCount}
            selectedOptionId={state.answers[currentQuestion.id]}
            logs={state.logs}
            onSelectOption={(option) => {
              playSound(option.sound);
              selectAnswer(currentQuestion.id, option.id);
            }}
            onPrevious={() => {
              playSound('click');
              goToPreviousQuestion();
            }}
            onNext={() => {
              playSound('click');
              if (state.currentQuestionIndex === totalQuestions - 1) {
                void syncToArchive('investigation_completed');
              }
              goToNextQuestion();
            }}
            onJumpToDepartment={(qIndex) => {
              playSound('click');
              jumpToQuestion(qIndex);
            }}
            onTriggerError404={handleTriggerError404}
            onEasterEggTriggered={handleEasterEggTriggered}
          />
        )}

        {state.stage === 'scanner' && (
          <BrainScanner
            subject={activeSubject}
            scores={scores}
            completedInitially={state.scannerCompleted}
            onScanCompleted={() => {
              markScannerCompleted();
              void syncToArchive('scanner_completed', {
                scannerCompleted: true,
              });
            }}
            onCaptureAvatar={updateSubjectAvatar}
            onNext={() => {
              playSound('gavel');
              setStage('court');
            }}
            onPlayScan={() => playSound('scan')}
            onPlayError={() => playSound('error')}
            onTriggerError404={handleTriggerError404}
          />
        )}

        {state.stage === 'court' && (
          <ComedyCourt
            subject={activeSubject}
            charges={courtCharges}
            decision={state.courtDecision}
            onDecide={(decision) => {
              setCourtDecision(decision);
              void syncToArchive('court_verdict', { courtDecision: decision });
            }}
            onNext={() => {
              playSound('stamp');
              setStage('wanted');
            }}
            onPlayGavel={() => playSound('gavel')}
            onPlayLaugh={() => playSound('laugh')}
          />
        )}

        {state.stage === 'wanted' && (
          <WantedPoster
            subject={activeSubject}
            onChangeMascot={updateSelectedMascot}
            onNext={() => {
              playSound('click');
              setStage('friendship');
            }}
            onPlayClick={() => playSound('click')}
            onPlayStamp={() => playSound('stamp')}
          />
        )}

        {state.stage === 'friendship' && (
          <FriendshipMeter
            subject={activeSubject}
            scores={scores}
            onNext={() => {
              playSound('award');
              setStage('awards');
            }}
          />
        )}

        {state.stage === 'awards' && (
          <AwardsCeremony
            subject={activeSubject}
            awards={earnedAwards}
            onNext={() => {
              playSound('click');
              setStage('roast');
            }}
            onPlayAward={() => playSound('award')}
          />
        )}

        {state.stage === 'roast' && (
          <RoastEngine
            subject={activeSubject}
            scores={scores}
            customRoasts={state.customRoasts}
            onAddCustomRoast={addCustomRoast}
            onNext={() => {
              playSound('stamp');
              setStage('report');
            }}
            onPlayLaugh={() => playSound('laugh')}
            onPlayClick={() => playSound('click')}
          />
        )}

        {state.stage === 'report' && (
          <InvestigationReport
            subject={activeSubject}
            scores={scores}
            awards={earnedAwards}
            customRoasts={state.customRoasts}
            courtDecision={state.courtDecision}
            onSyncArchive={() =>
              syncToArchive('manual_report_sync', { force: true })
            }
            onOpenBirthdayReveal={() => {
              playSound('detective');
              setStage('birthday');
            }}
            onPlayStamp={() => playSound('stamp')}
            onPlayClick={() => playSound('click')}
          />
        )}

        {state.stage === 'birthday' && (
          <BirthdayReveal
            subject={activeSubject}
            scores={scores}
            unlockedInitially={state.birthdayUnlocked}
            onUnlock={() => {
              unlockBirthday();
              void syncToArchive('birthday_unlocked', {
                birthdayUnlocked: true,
              });
            }}
            onRestart={() => {
              playSound('click');
              syncedEventsRef.current.clear();
              restartInvestigation();
            }}
            onPlayBirthday={() => playSound('birthday')}
            onPlayClick={() => playSound('click')}
          />
        )}
      </main>

      <footer className="mt-12 border-t-2 border-[#342A25]/12 bg-[#FFF8E9] py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-[#342A25]/65 sm:px-6">
          <p className="font-medium">
            Noodle Brain Detective Agency (NBDA) · Playful Birthday Prank Experience
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={handleTriggerError404}
              className="underline decoration-[#342A25]/30 underline-offset-2 hover:text-[#342A25] cursor-pointer"
            >
              Error 404 Check
            </button>
            {state.easterEggFound && (
              <span className="font-mono-case font-bold text-[#FF7043]">
                Secret Noodle Egg Found!
              </span>
            )}
          </div>
        </div>
      </footer>

      <Error404Modal
        open={showError404}
        onClose={() => {
          playSound('click');
          setShowError404(false);
        }}
      />
    </div>
  );
}

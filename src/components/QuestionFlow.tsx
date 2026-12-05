import React from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, ClipboardList } from 'lucide-react';
import { CHARACTERS } from '../data/characters';
import { DEPARTMENTS } from '../data/departments';
import {
  Department,
  InvestigationLogItem,
  Question,
  QuestionOption,
  SubjectProfile,
} from '../types/investigation';
import { CharacterScene } from './CharacterScene';

interface QuestionFlowProps {
  subject: SubjectProfile;
  department: Department;
  question: Question;
  questionIndex: number;
  totalQuestions: number;
  answeredCount: number;
  selectedOptionId?: string;
  logs: InvestigationLogItem[];
  onSelectOption: (option: QuestionOption) => void;
  onPrevious: () => void;
  onNext: () => void;
  onJumpToDepartment: (deptIndex: number) => void;
  onTriggerError404: () => void;
  onEasterEggTriggered: (quote: string) => void;
}

export const QuestionFlow: React.FC<QuestionFlowProps> = ({
  subject,
  department,
  question,
  questionIndex,
  totalQuestions,
  answeredCount,
  selectedOptionId,
  logs,
  onSelectOption,
  onPrevious,
  onNext,
  onJumpToDepartment,
  onTriggerError404,
  onEasterEggTriggered,
}) => {
  const selectedOption = question.options.find(
    (o) => o.id === selectedOptionId
  );
  const activeCharacter = selectedOption
    ? selectedOption.character
    : department.character;
  const activeMood = selectedOption ? selectedOption.mood : 'idle';
  const progressPct = Math.round(((questionIndex + 1) / totalQuestions) * 100);
  const isLastQuestion = questionIndex === totalQuestions - 1;

  return (
    <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      {/* Top Progress Strip */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-case font-semibold text-[#342A25]/75">
          <span>
            Department {String(department.id).padStart(2, '0')} of 10 ·{' '}
            {department.name}
          </span>
          <span>
            Question {questionIndex + 1}/{totalQuestions} · {answeredCount}{' '}
            recorded ({progressPct}%)
          </span>
        </div>

        <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#342A25] bg-[#FFFDF7]">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: department.accentColor,
            }}
          />
        </div>

        {/* 10-Department quick step indicator */}
        <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-1">
          {DEPARTMENTS.map((dept, idx) => {
            const isCurrent = dept.id === department.id;
            return (
              <button
                key={dept.id}
                type="button"
                onClick={() => onJumpToDepartment(idx * 4)}
                title={`Jump to Department ${dept.id}: ${dept.name}`}
                className={`rounded-md border px-2.5 py-1 font-mono-case text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCurrent
                    ? 'border-[#342A25] bg-[#342A25] text-[#FFF8E9]'
                    : 'border-[#342A25]/20 bg-[#FFFDF7] text-[#342A25]/70 hover:border-[#342A25]'
                }`}
              >
                D{String(dept.id).padStart(2, '0')}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Question & Answers on Left, 3D Noodle Reactor + Log on Right */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="nb-card rounded-2xl p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-case text-[#342A25]/65">
              <span>
                CASE {subject.caseId} · QUESTION #{String(question.id).padStart(2, '0')}
              </span>
              <span>Subject: {subject.name}</span>
            </div>

            <h1 className="mt-3 font-display text-2xl font-extrabold leading-snug text-[#342A25] sm:text-3xl">
              {question.prompt}
            </h1>

            <div className="mt-5 space-y-3" role="radiogroup" aria-label={question.prompt}>
              {question.options.map((option) => {
                const isSelected = option.id === selectedOptionId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => onSelectOption(option)}
                    className={`group flex w-full items-start gap-3.5 rounded-xl border-2 px-4 py-3.5 text-left transition-colors duration-100 cursor-pointer ${
                      isSelected
                        ? 'border-[#342A25] bg-[#FFD166] shadow-[3px_3px_0px_#342A25]'
                        : 'border-[#342A25]/25 bg-[#FFF8E9] hover:border-[#342A25] hover:bg-[#FFFDF7]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 font-mono-case text-xs font-bold ${
                        isSelected
                          ? 'border-[#342A25] bg-[#342A25] text-[#FFD166]'
                          : 'border-[#342A25]/40 bg-[#FFFDF7] text-[#342A25]'
                      }`}
                    >
                      {option.label}
                    </span>
                    <span className="flex-1 text-sm font-semibold leading-relaxed text-[#342A25] sm:text-[15px]">
                      {option.text}
                    </span>
                    {isSelected && (
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#342A25]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Unique Character Reaction Banner */}
            {selectedOption ? (
              <div
                role="status"
                className="mt-5 rounded-xl border-2 border-[#342A25] bg-[#C7F9CC]/80 p-4"
              >
                <p className="font-mono-case text-xs font-bold text-[#342A25]/75">
                  {CHARACTERS[selectedOption.character].name.toUpperCase()} REACTION
                </p>
                <p className="mt-1 font-display text-base font-bold text-[#342A25]">
                  “{selectedOption.reaction}”
                </p>
                <p className="mt-1.5 text-xs font-medium text-[#342A25]/75">
                  Case Log Filed: {selectedOption.logEntry}
                </p>
              </div>
            ) : (
              <p className="mt-5 text-xs font-medium text-[#342A25]/60">
                Choose any answer above to record evidence and see the agent’s reaction. You can go back and change answers anytime.
              </p>
            )}

            {/* Back / Next Controls */}
            <div className="mt-6 flex items-center justify-between gap-4 border-t-2 border-[#342A25]/12 pt-5">
              <button
                type="button"
                onClick={onPrevious}
                className="nb-btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                disabled={!selectedOption}
                onClick={onNext}
                className={`inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap ${
                  selectedOption
                    ? 'nb-btn-primary cursor-pointer'
                    : 'border-2 border-[#342A25]/30 bg-[#EFE6D5] text-[#342A25]/55 cursor-not-allowed'
                }`}
              >
                <span>
                  {isLastQuestion ? 'Launch Brain Scanner 3000' : 'Next Question'}
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Live 3D Character & Case Evidence Log */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <CharacterScene
            character={activeCharacter}
            mood={activeMood}
            heightClass="h-[290px] sm:h-[320px]"
            onEasterEggTriggered={onEasterEggTriggered}
          />

          {/* Live Investigation Evidence Log */}
          <div className="nb-card-soft rounded-2xl p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList
                  className="h-4 w-4 text-[#FF7043]"
                  aria-hidden="true"
                />
                <h2 className="font-display text-sm font-bold text-[#342A25]">
                  Live Investigation Log
                </h2>
              </div>
              <button
                type="button"
                onClick={onTriggerError404}
                className="font-mono-case text-[11px] font-semibold text-[#FF7043] underline underline-offset-2 hover:text-[#342A25] cursor-pointer"
              >
                Check Logic Server
              </button>
            </div>

            {logs.length === 0 ? (
              <p className="mt-3 text-xs text-[#342A25]/65">
                No evidence filed yet. Select your first answer to begin building{' '}
                {subject.name}’s comedy dossier.
              </p>
            ) : (
              <ul className="mt-3 max-h-48 space-y-2.5 overflow-y-auto pr-1">
                {logs.slice(0, 6).map((item) => (
                  <li
                    key={`${item.questionId}-${item.timestamp}`}
                    className="rounded-lg border border-[#342A25]/15 bg-[#FFF8E9] px-3 py-2 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2 font-mono-case text-[10px] font-semibold text-[#342A25]/60">
                      <span>
                        Q{item.questionId} · {item.departmentName}
                      </span>
                      <span>{item.timestamp}</span>
                    </div>
                    <p className="mt-0.5 font-medium text-[#342A25]">
                      {item.entry}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

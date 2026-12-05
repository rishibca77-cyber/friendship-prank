import React from 'react';
import { RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { AppStage, SubjectProfile } from '../types/investigation';

interface NavbarProps {
  stage: AppStage;
  subject: SubjectProfile | null;
  quizCompleted: boolean;
  isMuted: boolean;
  onToggleMute: () => void;
  onNavigate: (stage: AppStage) => void;
  onRestart: () => void;
}

const POST_QUIZ_NAV: { stage: AppStage; label: string }[] = [
  { stage: 'scanner', label: 'Scanner' },
  { stage: 'court', label: 'Court' },
  { stage: 'wanted', label: 'Poster' },
  { stage: 'awards', label: 'Awards' },
  { stage: 'report', label: 'Report' },
];

export const Navbar: React.FC<NavbarProps> = ({
  stage,
  subject,
  quizCompleted,
  isMuted,
  onToggleMute,
  onNavigate,
  onRestart,
}) => {
  const showDossierNav =
    quizCompleted ||
    [
      'scanner',
      'court',
      'wanted',
      'friendship',
      'awards',
      'roast',
      'report',
      'birthday',
    ].includes(stage);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#342A25]/15 bg-[#FFF8E9]">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('welcome')}
          className="font-display text-xl font-extrabold tracking-tight text-[#342A25] whitespace-nowrap shrink-0 hover:text-[#FF7043] transition-colors cursor-pointer"
        >
          Noodle Brain
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Investigation sections"
          className="hidden md:flex items-center gap-6 text-sm font-semibold text-[#342A25]/75"
        >
          {showDossierNav ? (
            POST_QUIZ_NAV.map((item) => {
              const active = stage === item.stage;
              return (
                <button
                  key={item.stage}
                  type="button"
                  onClick={() => onNavigate(item.stage)}
                  className={`whitespace-nowrap shrink-0 pb-0.5 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#342A25] border-b-2 border-[#FF7043]'
                      : 'hover:text-[#342A25]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })
          ) : (
            <span className="font-mono-case text-xs text-[#342A25]/65 whitespace-nowrap shrink-0">
              {subject
                ? `Case ${subject.caseId} · Subject: ${subject.name}`
                : 'Noodle Brain Detective Agency · Case NBDA-001'}
            </span>
          )}
        </nav>

        {/* Zone 3: Sound Control & Optional Reset */}
        <div className="flex items-center gap-2 shrink-0">
          {stage !== 'welcome' && (
            <button
              type="button"
              onClick={onRestart}
              aria-label="Restart investigation"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#342A25]/25 bg-[#FFFDF7] px-3 py-1.5 text-xs font-semibold text-[#342A25] hover:border-[#342A25] hover:bg-[#F5E8CE] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Restart</span>
            </button>
          )}
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#342A25] bg-[#FFD166] px-3 py-1.5 text-xs font-bold text-[#342A25] shadow-[2px_2px_0px_#342A25] hover:bg-[#F8C44C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{isMuted ? 'Sound Off' : 'Sound On'}</span>
          </button>
        </div>
      </div>

      {/* Compact single-row mobile dossier nav when results are unlocked */}
      {showDossierNav && (
        <nav
          aria-label="Mobile investigation sections"
          className="flex md:hidden items-center justify-between gap-2 overflow-x-auto border-t border-[#342A25]/12 px-4 py-2 text-xs font-bold text-[#342A25]/75"
        >
          {POST_QUIZ_NAV.map((item) => {
            const active = stage === item.stage;
            return (
              <button
                key={item.stage}
                type="button"
                onClick={() => onNavigate(item.stage)}
                className={`whitespace-nowrap shrink-0 pb-0.5 cursor-pointer ${
                  active
                    ? 'text-[#342A25] border-b-2 border-[#FF7043]'
                    : 'hover:text-[#342A25]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};

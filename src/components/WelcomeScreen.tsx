import React from 'react';
import { ArrowRight, FileSearch, Sparkles } from 'lucide-react';
import { SubjectProfile } from '../types/investigation';
import { CharacterScene } from './CharacterScene';

interface WelcomeScreenProps {
  existingSubject: SubjectProfile | null;
  answeredCount: number;
  totalQuestions: number;
  onStartInvestigation: () => void;
  onResumeInvestigation: () => void;
  onOpenCustomLinkBuilder: () => void;
  onTriggerError404: () => void;
  onEasterEggTriggered: (quote: string) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  existingSubject,
  answeredCount,
  totalQuestions,
  onStartInvestigation,
  onResumeInvestigation,
  onOpenCustomLinkBuilder,
  onTriggerError404,
  onEasterEggTriggered,
}) => {
  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12">
        {/* Left Dossier Brief */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono-case font-semibold text-[#342A25]/70">
            <span>NOODLE BRAIN DETECTIVE AGENCY</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#FF7043]">CONFIDENTIAL CASE FILE: NBDA-001</span>
          </div>

          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-[#342A25] sm:text-5xl lg:text-6xl">
            An unusual human has been detected.
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-[#342A25]/80 sm:text-lg">
            We investigate suspicious humans and questionable brain activity.
            Step into the official NBDA headquarters for a 10-department audit
            of common sense, midnight snack crimes, and elite friendship vibes.
          </p>

          {/* Compact Case Specs Strip (unboxed clean editorial typography) */}
          <div className="mt-6 grid grid-cols-3 gap-4 border-y-2 border-[#342A25]/15 py-4 max-w-xl">
            <div>
              <p className="font-mono-case text-2xl font-bold text-[#342A25]">10</p>
              <p className="text-xs font-medium text-[#342A25]/70">Departments</p>
            </div>
            <div>
              <p className="font-mono-case text-2xl font-bold text-[#342A25]">40</p>
              <p className="text-xs font-medium text-[#342A25]/70">Roast Questions</p>
            </div>
            <div>
              <p className="font-mono-case text-2xl font-bold text-[#342A25]">9</p>
              <p className="text-xs font-medium text-[#342A25]/70">3D Noodle Agents</p>
            </div>
          </div>

          {/* Primary Action */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartInvestigation}
              className="nb-btn-primary inline-flex items-center gap-2.5 rounded-xl px-7 py-4 font-display text-base font-bold tracking-wide whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>START INVESTIGATION</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>

            {existingSubject && answeredCount > 0 && (
              <button
                type="button"
                onClick={onResumeInvestigation}
                className="nb-btn-yellow inline-flex items-center gap-2 rounded-xl px-5 py-4 text-sm font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <FileSearch className="h-4 w-4" aria-hidden="true" />
                <span>
                  Resume {existingSubject.name} ({answeredCount}/{totalQuestions})
                </span>
              </button>
            )}
          </div>

          {/* Secondary Utility Links */}
          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-[#342A25]/70">
            <button
              type="button"
              onClick={onOpenCustomLinkBuilder}
              className="inline-flex items-center gap-1.5 underline decoration-[#FF7043] underline-offset-4 hover:text-[#342A25] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#FF7043]" aria-hidden="true" />
              <span>Customize prank link with inside jokes</span>
            </button>
            <button
              type="button"
              onClick={onTriggerError404}
              className="underline decoration-[#342A25]/35 underline-offset-4 hover:text-[#342A25] cursor-pointer"
            >
              Run Common Sense Diagnostic
            </button>
          </div>
        </div>

        {/* Right 3D Detective Noodle Showcase */}
        <div className="flex flex-col justify-center lg:col-span-5">
          <div className="relative">
            <div className="nb-stamp pointer-events-none absolute -top-3 right-3 z-30 rounded-md bg-[#FFF8E9] px-2.5 py-1 text-[11px] text-[#FF7043]">
              TOP SECRET · NBDA
            </div>
            <CharacterScene
              character="detective"
              mood="suspicious"
              heightClass="h-[340px] sm:h-[400px]"
              onEasterEggTriggered={onEasterEggTriggered}
            />
          </div>
        </div>
      </div>

      {/* Bottom Overview Strip: What Awaits Inside the Case File */}
      <div className="mt-12 grid grid-cols-1 gap-5 border-t-2 border-[#342A25]/12 pt-8 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            num: '01',
            title: '40-Question Audit',
            desc: 'Ten themed departments covering brain Wi-Fi, snack theft, naps, and excuses.',
          },
          {
            num: '02',
            title: 'Brain Scanner 3000',
            desc: 'Step inside our completely unscientific 3D cartoon noodle scanning chamber.',
          },
          {
            num: '03',
            title: 'Comedy Court & Poster',
            desc: 'Face Judge Noodle’s gavel and download a personalized PNG Wanted Poster.',
          },
          {
            num: '04',
            title: 'Classified Finale',
            desc: 'Export an official PDF case report before unlocking one final surprise file.',
          },
        ].map((item) => (
          <div key={item.num} className="nb-card-soft rounded-xl p-5">
            <p className="font-mono-case text-xs font-bold text-[#FF7043]">
              Phase {item.num}
            </p>
            <h2 className="mt-1 font-display text-lg font-bold text-[#342A25]">
              {item.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#342A25]/75">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

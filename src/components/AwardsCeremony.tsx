import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, Award, Sparkles, Trophy } from 'lucide-react';
import { AwardItem, SubjectProfile } from '../types/investigation';
import { CharacterScene } from './CharacterScene';

interface AwardsCeremonyProps {
  subject: SubjectProfile;
  awards: AwardItem[];
  onNext: () => void;
  onPlayAward: () => void;
}

export const AwardsCeremony: React.FC<AwardsCeremonyProps> = ({
  subject,
  awards,
  onNext,
  onPlayAward,
}) => {
  useEffect(() => {
    onPlayAward();
    try {
      void confetti({
        particleCount: 70,
        spread: 68,
        origin: { y: 0.65 },
        colors: ['#FFD166', '#FF7043', '#FF9EB5', '#C7F9CC'],
      });
    } catch {
      // Ignore in headless environments
    }
  }, [onPlayAward]);

  const fireMoreConfetti = () => {
    onPlayAward();
    try {
      void confetti({
        particleCount: 85,
        spread: 85,
        origin: { y: 0.6 },
        colors: ['#FFD166', '#FF7043', '#FF9EB5', '#C7F9CC'],
      });
    } catch {
      // Ignore
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-case text-xs font-bold text-[#FF7043]">
            ANNUAL NBDA GALA · TROPHY PRESENTATION
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#342A25] sm:text-4xl">
            The Noodle Brain Awards Ceremony
          </h1>
          <p className="mt-1 text-sm text-[#342A25]/80">
            Based on 40 carefully audited answers, the Academy proudly presents
            four prestigious honours to <strong>{subject.name}</strong>!
          </p>
        </div>

        <button
          type="button"
          onClick={fireMoreConfetti}
          className="nb-btn-yellow inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap cursor-pointer"
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
          <span>Launch Encore Confetti</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 3D Dancing Dumpling + Golden 3D Trophy */}
        <div className="lg:col-span-5">
          <CharacterScene
            character="dumpling"
            mood="celebrate"
            sceneMode="trophy"
            heightClass="h-[340px] sm:h-[380px]"
          />
        </div>

        {/* Right: Earned Award Cards */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {awards.map((award, idx) => {
              const isGrand = award.id === 'legendary-best-friend';
              return (
                <div
                  key={award.id}
                  className={`rounded-2xl border-2 border-[#342A25] p-5 ${
                    isGrand
                      ? 'bg-[#FFD166] shadow-[4px_4px_0px_#342A25] sm:col-span-2'
                      : 'bg-[#FFFDF7] shadow-[3px_3px_0px_#342A25]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-mono-case text-[11px] font-bold text-[#342A25]/70">
                        {isGrand
                          ? 'SUPREME HONOUR · HALL OF FAME'
                          : `AWARD #0${idx + 1} · ${award.subtitle.toUpperCase()}`}
                      </p>
                      <h2 className="mt-1 font-display text-xl font-extrabold text-[#342A25]">
                        {award.title}
                      </h2>
                    </div>
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#342A25]"
                      style={{ backgroundColor: award.accentColor }}
                    >
                      {isGrand ? (
                        <Trophy
                          className="h-5 w-5 text-[#342A25]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Award
                          className="h-5 w-5 text-[#342A25]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                  </div>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#342A25]/85">
                    {award.reason}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={onNext}
              className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-display text-sm font-bold whitespace-nowrap cursor-pointer"
            >
              <span>Open Personalized Roast Engine</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

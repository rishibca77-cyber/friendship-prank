import React, { useState } from 'react';
import { ArrowRight, Gavel, Scale } from 'lucide-react';
import { CourtCharge, SubjectProfile } from '../types/investigation';
import { CharacterScene } from './CharacterScene';

interface ComedyCourtProps {
  subject: SubjectProfile;
  charges: CourtCharge[];
  decision: 'accepted' | 'appealed' | null;
  onDecide: (decision: 'accepted' | 'appealed') => void;
  onNext: () => void;
  onPlayGavel: () => void;
  onPlayLaugh: () => void;
}

export const ComedyCourt: React.FC<ComedyCourtProps> = ({
  subject,
  charges,
  decision,
  onDecide,
  onNext,
  onPlayGavel,
  onPlayLaugh,
}) => {
  const [gavelTrigger, setGavelTrigger] = useState(0);

  const handleAccept = () => {
    onPlayGavel();
    setGavelTrigger((c) => c + 1);
    onDecide('accepted');
  };

  const handleAppeal = () => {
    onPlayGavel();
    window.setTimeout(() => onPlayLaugh(), 220);
    setGavelTrigger((c) => c + 1);
    onDecide('appealed');
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="font-mono-case text-xs font-bold text-[#FF7043]">
          JUDICIAL BRANCH · CASE {subject.caseId}
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[#342A25] sm:text-4xl">
          THE COURT OF QUESTIONABLE DECISIONS IS NOW IN SESSION.
        </h1>
        <p className="mt-2 text-sm text-[#342A25]/80">
          All rise for Honourable Judge Noodle! Defendant{' '}
          <strong className="text-[#342A25]">{subject.name}</strong> (alias “
          {subject.nickname}”) stands accused of seven counts of peak comedy.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: 3D Judge Noodle & Verdict Gavel */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <CharacterScene
            character="judge"
            mood={
              decision === 'appealed'
                ? 'chaotic'
                : decision === 'accepted'
                  ? 'proud'
                  : 'suspicious'
            }
            sceneMode="court"
            gavelStrikeTrigger={gavelTrigger}
            heightClass="h-[320px] sm:h-[360px]"
          />

          {/* Interactive Verdict Panel */}
          <div className="nb-card rounded-2xl p-5">
            <div className="flex items-center gap-2">
              <Scale className="h-4 w-4 text-[#FF7043]" aria-hidden="true" />
              <h2 className="font-display text-base font-bold text-[#342A25]">
                Enter Your Plea
              </h2>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleAccept}
                className="nb-btn-yellow inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-extrabold uppercase tracking-wide whitespace-nowrap cursor-pointer"
              >
                <Gavel className="h-4 w-4" aria-hidden="true" />
                <span>ACCEPT THE CHARGES</span>
              </button>

              <button
                type="button"
                onClick={handleAppeal}
                className="nb-btn-primary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3 text-xs font-extrabold uppercase tracking-wide whitespace-nowrap cursor-pointer"
              >
                <span>APPEAL THE DECISION</span>
              </button>
            </div>

            {decision && (
              <div
                role="status"
                className={`mt-4 rounded-xl border-2 border-[#342A25] p-4 ${
                  decision === 'accepted' ? 'bg-[#C7F9CC]' : 'bg-[#FF9EB5]/55'
                }`}
              >
                <p className="font-mono-case text-xs font-extrabold text-[#342A25]">
                  {decision === 'accepted'
                    ? 'VERDICT: GUILTY OF BEING ICONIC'
                    : 'APPEAL DENIED · OBJECTION OVERRULED!'}
                </p>
                <p className="mt-1.5 text-sm font-semibold text-[#342A25]">
                  {decision === 'accepted'
                    ? `Judge Noodle respects the honesty! ${subject.name} is hereby sentenced to unlimited birthday noodles, zero early alarms, and permanent best-friend honours.`
                    : `Nice try, ${subject.name}! Judge Noodle reviewed your appeal, laughed for 45 seconds, and doubled your sentence to TWO bowls of noodles and an official Wanted Poster.`}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Official Indictment Sheet */}
        <div className="lg:col-span-7">
          <div className="nb-card rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2 border-b-2 border-[#342A25]/15 pb-3">
              <h2 className="font-display text-xl font-bold text-[#342A25]">
                Official Comedy Indictment (7 Counts)
              </h2>
              <span className="font-mono-case text-xs font-bold text-[#FF7043]">
                DOCKET #NBDA-COURT
              </span>
            </div>

            <ol className="mt-4 space-y-3">
              {charges.map((charge) => (
                <li
                  key={charge.id}
                  className="rounded-xl border-2 border-[#342A25]/20 bg-[#FFF8E9] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-case text-xs font-bold text-[#FF7043]">
                      {charge.countNumber} · {charge.severity}
                    </span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-[#342A25]">
                    {charge.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#342A25]/80">
                    Evidence: {charge.evidence}
                  </p>
                </li>
              ))}
            </ol>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onNext}
                className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-display text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <span>Generate Wanted Poster</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

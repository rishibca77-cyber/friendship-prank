import React, { useEffect, useState } from 'react';
import { ArrowRight, HeartHandshake } from 'lucide-react';
import { InvestigationScores, SubjectProfile } from '../types/investigation';
import { CharacterScene } from './CharacterScene';

interface FriendshipMeterProps {
  subject: SubjectProfile;
  scores: InvestigationScores;
  onNext: () => void;
}

export const FriendshipMeter: React.FC<FriendshipMeterProps> = ({
  subject,
  scores,
  onNext,
}) => {
  const [animated, setAnimated] = useState(false);

  useEffect(() => {
    const id = window.setTimeout(() => setAnimated(true), 140);
    return () => window.clearTimeout(id);
  }, []);

  const categories = [
    {
      label: 'Friendship loyalty',
      display: `${scores.friendshipLevelPct}%`,
      pct: scores.friendshipLevelPct,
      note: 'Certified ride-or-die legend.',
      color: '#C7F9CC',
    },
    {
      label: 'Food-sharing behaviour',
      display: `${scores.foodSharingPct}%`,
      pct: Math.max(4, scores.foodSharingPct),
      note: 'Do NOT touch the last dumpling without a written permit.',
      color: '#FF7043',
    },
    {
      label: 'Secret-keeping ability',
      display: scores.secretKeepingLabel,
      pct: 92,
      note: 'Locked tighter than an ancient ramen recipe.',
      color: '#FFD166',
    },
    {
      label: 'Group-chat contribution',
      display: `${scores.groupChatScore}%`,
      pct: scores.groupChatScore,
      note: 'Carries 80% of the memes and 100% of the chaos.',
      color: '#FF9EB5',
    },
    {
      label: 'Excuse generation',
      display: `${Math.max(72, scores.metrics.excuses)}%`,
      pct: Math.max(72, scores.metrics.excuses),
      note: 'Redefined "five minutes away" into an Olympic art.',
      color: '#FFD166',
    },
    {
      label: 'Comedy contribution',
      display: `${scores.comedyRating}/100`,
      pct: scores.comedyRating,
      note: 'Turns every ordinary hangout into a sitcom episode.',
      color: '#C7F9CC',
    },
  ];

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="font-mono-case text-xs font-bold text-[#FF7043]">
          SOCIAL AUDIT · FRIENDSHIP ROAST METER
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[#342A25] sm:text-4xl">
          Official Friendship Roast Assessment
        </h1>
        <p className="mt-1 text-sm text-[#342A25]/75">
          Dancing Dumpling crunched all 40 answers to evaluate {subject.name}’s
          certified friendship metrics.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Highlight Summary & 3D Dancing Dumpling */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <CharacterScene
            character="dumpling"
            mood="celebrate"
            heightClass="h-[300px] sm:h-[330px]"
          />

          <div className="nb-card rounded-2xl bg-[#C7F9CC]/55 p-5">
            <div className="flex items-center gap-2">
              <HeartHandshake
                className="h-5 w-5 text-[#342A25]"
                aria-hidden="true"
              />
              <h2 className="font-display text-lg font-extrabold text-[#342A25]">
                Key Friendship Headline
              </h2>
            </div>
            <dl className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between gap-2 border-b border-[#342A25]/15 pb-2">
                <dt className="font-semibold text-[#342A25]/75">
                  Friendship level
                </dt>
                <dd className="font-mono-case font-extrabold text-[#342A25]">
                  {scores.friendshipLevelPct}%
                </dd>
              </div>
              <div className="flex justify-between gap-2 border-b border-[#342A25]/15 pb-2">
                <dt className="font-semibold text-[#342A25]/75">
                  Food-sharing level
                </dt>
                <dd className="font-mono-case font-extrabold text-[#FF7043]">
                  {scores.foodSharingPct}%
                </dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="font-semibold text-[#342A25]/75">
                  Secret-keeping level
                </dt>
                <dd className="font-mono-case font-extrabold text-[#342A25]">
                  {scores.secretKeepingLabel}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Right: Animated 6-Category Friendship Meter Bars */}
        <div className="lg:col-span-7">
          <div className="nb-card rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-[#342A25]">
              Category-by-Category Breakdown
            </h2>

            <div className="mt-5 space-y-5">
              {categories.map((cat) => (
                <div key={cat.label}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-base font-bold text-[#342A25]">
                      {cat.label}
                    </span>
                    <span className="font-mono-case text-sm font-extrabold text-[#342A25]">
                      {cat.display}
                    </span>
                  </div>
                  <div className="mt-1.5 h-4 w-full overflow-hidden rounded-full border-2 border-[#342A25] bg-[#FFF8E9]">
                    <div
                      className="h-full transition-all duration-700 ease-out"
                      style={{
                        width: animated ? `${cat.pct}%` : '4%',
                        backgroundColor: cat.color,
                      }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-[#342A25]/70">{cat.note}</p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex justify-end">
              <button
                type="button"
                onClick={onNext}
                className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-display text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <span>Enter the Awards Ceremony</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

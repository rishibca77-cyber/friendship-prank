import React, { useMemo, useState } from 'react';
import { ArrowRight, Flame, KeyRound, Plus, Shuffle } from 'lucide-react';
import {
  generatePersonalizedRoasts,
  RANDOM_ROAST_TEMPLATES,
  SECRET_ROASTS,
} from '../data/roasts';
import { InvestigationScores, SubjectProfile } from '../types/investigation';
import { CharacterScene } from './CharacterScene';

interface RoastEngineProps {
  subject: SubjectProfile;
  scores: InvestigationScores;
  customRoasts: string[];
  onAddCustomRoast: (roast: string) => void;
  onNext: () => void;
  onPlayLaugh: () => void;
  onPlayClick: () => void;
}

export const RoastEngine: React.FC<RoastEngineProps> = ({
  subject,
  scores,
  customRoasts,
  onAddCustomRoast,
  onNext,
  onPlayLaugh,
  onPlayClick,
}) => {
  const personalizedRoasts = useMemo(
    () => generatePersonalizedRoasts(subject, scores, customRoasts),
    [subject, scores, customRoasts]
  );

  const [randomIdx, setRandomIdx] = useState(0);
  const [newJoke, setNewJoke] = useState('');
  const [secretUnlocked, setSecretUnlocked] = useState(false);
  const [secretIdx, setSecretIdx] = useState(0);

  const currentRandomRoast = RANDOM_ROAST_TEMPLATES[
    randomIdx % RANDOM_ROAST_TEMPLATES.length
  ](subject.name, subject.nickname);

  const currentSecretRoast = SECRET_ROASTS[secretIdx % SECRET_ROASTS.length](
    subject.name,
    subject.nickname
  );

  const handleSpinRoast = () => {
    onPlayLaugh();
    setRandomIdx((prev) => (prev + 1) % RANDOM_ROAST_TEMPLATES.length);
  };

  const handleAddJoke = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJoke.trim()) return;
    onPlayClick();
    onAddCustomRoast(newJoke);
    setNewJoke('');
  };

  const handleRevealSecret = () => {
    onPlayLaugh();
    if (secretUnlocked) {
      setSecretIdx((prev) => (prev + 1) % SECRET_ROASTS.length);
    } else {
      setSecretUnlocked(true);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="mb-6">
        <p className="font-mono-case text-xs font-bold text-[#FF7043]">
          COMEDY SYNTHESIS LAB · PERSONALIZED ROAST ENGINE
        </p>
        <h1 className="mt-1 font-display text-3xl font-extrabold text-[#342A25] sm:text-4xl">
          Custom-Brewed Friendship Roasts for {subject.name}
        </h1>
        <p className="mt-1 text-sm text-[#342A25]/80">
          Playful, affectionate comedy tailored directly from {subject.name}’s
          department scores and answers.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Random Roast Machine & 3D Angry Ramen */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <CharacterScene
            character="angry"
            mood="amused"
            heightClass="h-[290px] sm:h-[320px]"
          />

          {/* Random Roast Machine */}
          <div className="nb-card rounded-2xl bg-[#FFD166]/40 p-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Flame className="h-4 w-4 text-[#FF7043]" aria-hidden="true" />
                <h2 className="font-display text-base font-extrabold text-[#342A25]">
                  Random Roast Machine
                </h2>
              </div>
              <span className="font-mono-case text-xs text-[#342A25]/65">
                #{randomIdx + 1}/{RANDOM_ROAST_TEMPLATES.length}
              </span>
            </div>

            <blockquote className="mt-3 rounded-xl border-2 border-[#342A25] bg-[#FFFDF7] p-4 font-display text-base font-bold leading-snug text-[#342A25]">
              “{currentRandomRoast}”
            </blockquote>

            <button
              type="button"
              onClick={handleSpinRoast}
              className="nb-btn-yellow mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="h-4 w-4" aria-hidden="true" />
              <span>Generate Another Friendly Roast</span>
            </button>
          </div>
        </div>

        {/* Right: Tailored Roast List + Add Inside Joke + Secret Button */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          <div className="nb-card rounded-2xl p-6">
            <h2 className="font-display text-xl font-bold text-[#342A25]">
              Official Detective Roast Dossier
            </h2>

            <ul className="mt-4 space-y-3">
              {personalizedRoasts.map((roast, idx) => (
                <li
                  key={`${roast.slice(0, 24)}-${idx}`}
                  className="rounded-xl border-2 border-[#342A25]/20 bg-[#FFF8E9] px-4 py-3.5 text-sm font-semibold leading-relaxed text-[#342A25]"
                >
                  “{roast}”
                </li>
              ))}
            </ul>

            {/* Add an Inside Joke live */}
            <form onSubmit={handleAddJoke} className="mt-5 flex flex-col gap-2 sm:flex-row">
              <label htmlFor="add-inside-joke" className="sr-only">
                Add a personal inside joke
              </label>
              <input
                id="add-inside-joke"
                type="text"
                value={newJoke}
                onChange={(e) => setNewJoke(e.target.value)}
                placeholder="Add another friendly inside joke to the dossier..."
                maxLength={140}
                className="flex-1 rounded-xl border-2 border-[#342A25]/35 bg-[#FFF8E9] px-3.5 py-2.5 text-sm font-medium text-[#342A25] placeholder:text-[#342A25]/45 focus:border-[#342A25] focus:outline-none"
              />
              <button
                type="submit"
                className="nb-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Add Roast</span>
              </button>
            </form>

            {/* Secret Hidden Roast Button */}
            <div className="mt-6 border-t-2 border-[#342A25]/12 pt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleRevealSecret}
                  className="inline-flex items-center gap-1.5 text-xs font-mono-case font-bold text-[#342A25]/65 hover:text-[#FF7043] transition-colors cursor-pointer"
                >
                  <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {secretUnlocked
                      ? 'Cycle Secret Classified Roast'
                      : 'Do Not Press: Secret Roast Button'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={onNext}
                  className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-display text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <span>View Final Classified Report</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {secretUnlocked && (
                <div
                  role="status"
                  className="mt-4 rounded-xl border-2 border-[#342A25] bg-[#FF9EB5]/45 p-4 text-sm font-bold text-[#342A25]"
                >
                  {currentSecretRoast}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

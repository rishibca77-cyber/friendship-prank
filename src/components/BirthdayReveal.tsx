import React, { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Cake, Gift, LockOpen, RotateCcw, Share2, Sparkles } from 'lucide-react';
import { InvestigationScores, SubjectProfile } from '../types/investigation';
import { shareInvestigationResult } from '../utils/exporters';
import { CharacterScene } from './CharacterScene';

interface BirthdayRevealProps {
  subject: SubjectProfile;
  scores: InvestigationScores;
  unlockedInitially: boolean;
  onUnlock: () => void;
  onRestart: () => void;
  onPlayBirthday: () => void;
  onPlayClick: () => void;
}

export const BirthdayReveal: React.FC<BirthdayRevealProps> = ({
  subject,
  scores,
  unlockedInitially,
  onUnlock,
  onRestart,
  onPlayBirthday,
  onPlayClick,
}) => {
  const [unlocked, setUnlocked] = useState(unlockedInitially);
  const [shareNote, setShareNote] = useState<string | null>(null);

  const launchFireworks = () => {
    try {
      const colors = ['#FFD166', '#FF7043', '#FF9EB5', '#C7F9CC'];
      void confetti({
        particleCount: 90,
        spread: 80,
        origin: { x: 0.25, y: 0.6 },
        colors,
      });
      void confetti({
        particleCount: 90,
        spread: 80,
        origin: { x: 0.75, y: 0.6 },
        colors,
      });
    } catch {
      // Ignore in headless environments
    }
  };

  useEffect(() => {
    if (unlocked) {
      launchFireworks();
    }
  }, [unlocked]);

  const handleUnlockFile = () => {
    onPlayBirthday();
    setUnlocked(true);
    onUnlock();
  };

  const handleShare = async () => {
    onPlayClick();
    const res = await shareInvestigationResult(subject, scores);
    setShareNote(
      res === 'shared'
        ? 'Shared celebration!'
        : res === 'copied'
          ? 'Copied birthday investigation summary!'
          : 'Ready to share!'
    );
    window.setTimeout(() => setShareNote(null), 3000);
  };

  if (!unlocked) {
    return (
      <section className="mx-auto flex min-h-[75vh] max-w-3xl flex-col items-center justify-center px-4 py-12 text-center">
        <div className="nb-card w-full rounded-3xl bg-[#FFFDF7] p-8 sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#342A25] bg-[#FFD166] shadow-[3px_3px_0px_#342A25]">
            <Gift className="h-8 w-8 text-[#342A25]" aria-hidden="true" />
          </div>

          <p className="mt-5 font-mono-case text-xs font-extrabold tracking-widest text-[#FF7043]">
            TOP SECRET ANNEX · CASE {subject.caseId}
          </p>

          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#342A25] sm:text-5xl">
            WAIT... THERE IS ONE MORE FILE!
          </h1>

          <p className="mx-auto mt-3 max-w-lg text-base text-[#342A25]/80">
            This sealed file is strictly addressed to{' '}
            <strong>{subject.name}</strong>. Break the NBDA seal to reveal the
            true purpose of today’s entire investigation.
          </p>

          <button
            type="button"
            onClick={handleUnlockFile}
            className="nb-btn-primary mt-8 inline-flex items-center gap-2.5 rounded-2xl px-8 py-4 font-display text-lg font-extrabold whitespace-nowrap cursor-pointer"
          >
            <LockOpen className="h-5 w-5" aria-hidden="true" />
            <span>UNLOCK THE BIRTHDAY FILE</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Festive Cartoon Balloons SVG Header */}
      <div className="nb-card relative overflow-hidden rounded-3xl bg-[#FFFDF7] p-6 sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none flex justify-between px-2 opacity-90"
        >
          <svg viewBox="0 0 120 72" className="h-14 w-24 animate-float-slow">
            <ellipse cx="32" cy="30" rx="18" ry="22" fill="#FF7043" stroke="#342A25" strokeWidth="3" />
            <path d="M32 52 Q36 62 30 70" fill="none" stroke="#342A25" strokeWidth="2.5" />
            <ellipse cx="76" cy="26" rx="18" ry="22" fill="#FFD166" stroke="#342A25" strokeWidth="3" />
            <path d="M76 48 Q72 60 78 70" fill="none" stroke="#342A25" strokeWidth="2.5" />
          </svg>
          <svg viewBox="0 0 120 72" className="h-14 w-24 animate-float-slow">
            <ellipse cx="40" cy="26" rx="18" ry="22" fill="#FF9EB5" stroke="#342A25" strokeWidth="3" />
            <path d="M40 48 Q44 60 38 70" fill="none" stroke="#342A25" strokeWidth="2.5" />
            <ellipse cx="86" cy="30" rx="18" ry="22" fill="#C7F9CC" stroke="#342A25" strokeWidth="3" />
            <path d="M86 52 Q82 62 88 70" fill="none" stroke="#342A25" strokeWidth="2.5" />
          </svg>
        </div>

        <div className="mt-2 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left: Birthday Message & Final Roast */}
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 font-mono-case text-xs font-extrabold tracking-widest text-[#FF7043]">
              <Cake className="h-4 w-4" aria-hidden="true" />
              <span>CASE CLOSED · SURPRISE MISSION ACCOMPLISHED</span>
            </div>

            <h1 className="mt-3 font-display text-4xl font-extrabold leading-tight text-[#342A25] sm:text-5xl">
              HAPPY BIRTHDAY, {subject.name.toUpperCase()}!
            </h1>

            <p className="mt-4 text-base font-semibold leading-relaxed text-[#342A25] sm:text-lg">
              “We investigated you, questioned your decisions, scanned your
              brain, and even put you on trial. But one thing is certain: life
              would be boring without you. Happy Birthday, legend!”
            </p>

            {/* Personalized Birthday Message from Friend */}
            {subject.birthdayMessage && (
              <div className="mt-5 rounded-2xl border-2 border-[#342A25] bg-[#FFD166]/60 p-5">
                <p className="font-mono-case text-xs font-extrabold text-[#342A25]">
                  PERSONAL BIRTHDAY NOTE
                </p>
                <p className="mt-1.5 font-display text-lg font-bold text-[#342A25]">
                  “{subject.birthdayMessage}”
                </p>
              </div>
            )}

            {/* Final Friendly Birthday Roast */}
            <div className="mt-5 rounded-2xl border-2 border-[#342A25] bg-[#C7F9CC]/65 p-5">
              <p className="font-mono-case text-xs font-extrabold text-[#342A25]">
                ONE LAST FRIENDLY BIRTHDAY ROAST
              </p>
              <p className="mt-1 text-sm font-semibold text-[#342A25]/90">
                Congrats on levelling up another year, {subject.nickname}! Your
                brain Wi-Fi is still at {scores.brainConnectionPct}%, your food
                obsession is still a glorious {scores.foodObsessionPct}%, and
                your friends still wouldn’t trade you for a million bowls of
                ramen.
              </p>
            </div>

            {/* Celebration Controls */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  onPlayBirthday();
                  launchFireworks();
                }}
                className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-display text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                <span>Launch Birthday Fireworks</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="nb-btn-yellow inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                <span>Share Celebration</span>
              </button>

              <button
                type="button"
                onClick={onRestart}
                className="nb-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Restart Investigation</span>
              </button>
            </div>

            {shareNote && (
              <p
                role="status"
                className="mt-3 font-mono-case text-xs font-bold text-[#2E7D32]"
              >
                {shareNote}
              </p>
            )}
          </div>

          {/* Right: 3D Dancing Birthday Noodle + Cake */}
          <div className="lg:col-span-5">
            <CharacterScene
              character="birthday"
              mood="celebrate"
              sceneMode="birthday"
              heightClass="h-[360px] sm:h-[420px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

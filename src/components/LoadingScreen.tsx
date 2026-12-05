import React, { useEffect, useState } from 'react';
import { CharacterScene } from './CharacterScene';

interface LoadingScreenProps {
  onComplete: () => void;
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(12);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          window.clearInterval(interval);
          return 100;
        }
        return prev + 22;
      });
    }, 320);

    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 1750);

    return () => {
      window.clearInterval(interval);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <section className="mx-auto flex min-h-[76vh] max-w-3xl flex-col items-center justify-center px-4 py-10 text-center">
      <div className="nb-card w-full rounded-2xl p-6 sm:p-10">
        <p className="font-mono-case text-xs font-bold tracking-wider text-[#FF7043]">
          NBDA CASE TRANSITION · CLEARANCE GRANTED
        </p>
        <h1 className="mt-3 font-display text-2xl font-extrabold text-[#342A25] sm:text-3xl">
          Warning: Your brain activity may be monitored for comedy purposes.
        </h1>

        <div className="mx-auto mt-6 max-w-sm">
          <CharacterScene
            character="detective"
            mood="shocked"
            heightClass="h-[220px]"
            interactiveEasterEgg={false}
            showCaption={false}
          />
        </div>

        <div className="mx-auto mt-6 max-w-md">
          <div className="h-4 w-full overflow-hidden rounded-full border-2 border-[#342A25] bg-[#FFF8E9]">
            <div
              className="h-full bg-[#FFD166] transition-all duration-300"
              style={{ width: `${Math.min(100, progress)}%` }}
            />
          </div>
          <p className="mt-2 font-mono-case text-xs text-[#342A25]/70">
            Calibrating magnifying glass and snack sensors... {Math.min(100, progress)}%
          </p>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="mt-6 text-xs font-semibold text-[#342A25]/70 underline underline-offset-4 hover:text-[#342A25] cursor-pointer"
        >
          Continue immediately
        </button>
      </div>
    </section>
  );
};

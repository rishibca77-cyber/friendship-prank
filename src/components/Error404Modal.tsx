import React from 'react';
import { AlertOctagon, X } from 'lucide-react';

interface Error404ModalProps {
  open: boolean;
  onClose: () => void;
}

export const Error404Modal: React.FC<Error404ModalProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="error-404-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#342A25]/60 p-4"
    >
      <div className="nb-card relative w-full max-w-md rounded-2xl bg-[#FFF8E9] p-6 sm:p-8 text-center">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close error message"
          className="absolute right-4 top-4 rounded-lg border-2 border-[#342A25]/25 p-1.5 text-[#342A25] hover:border-[#342A25] cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#342A25] bg-[#FF7043] text-[#FFFDF7]">
          <AlertOctagon className="h-7 w-7" aria-hidden="true" />
        </div>

        <p className="mt-4 font-mono-case text-xs font-bold tracking-widest text-[#FF7043]">
          NBDA SYSTEM ALERT · DIAGNOSTIC FAILURE
        </p>

        <h2
          id="error-404-title"
          className="mt-2 font-display text-2xl font-extrabold text-[#342A25]"
        >
          ERROR 404: COMMON SENSE NOT FOUND.
        </h2>

        <p className="mt-3 text-sm leading-relaxed text-[#342A25]/80">
          Our servers searched all ten noodle departments, two snack drawers,
          and 184 open browser tabs. No common sense could be located.
          Investigation will continue using pure comedy instead.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="nb-btn-yellow mt-6 w-full rounded-xl px-5 py-3 font-display text-sm font-bold cursor-pointer"
        >
          Ignore &amp; Continue Investigation
        </button>
      </div>
    </div>
  );
};

import React, { useMemo, useState } from 'react';
import {
  Check,
  CloudUpload,
  FileDown,
  Lock,
  Share2,
  ShieldCheck,
} from 'lucide-react';
import { generatePersonalizedRoasts } from '../data/roasts';
import {
  AwardItem,
  InvestigationScores,
  SubjectProfile,
} from '../types/investigation';
import {
  exportInvestigationReportPdf,
  shareInvestigationResult,
} from '../utils/exporters';

interface InvestigationReportProps {
  subject: SubjectProfile;
  scores: InvestigationScores;
  awards: AwardItem[];
  customRoasts: string[];
  courtDecision: 'accepted' | 'appealed' | null;
  onSyncArchive: () => Promise<{ ok: boolean; mode: 'cors' | 'no-cors' | 'error' }>;
  onOpenBirthdayReveal: () => void;
  onPlayStamp: () => void;
  onPlayClick: () => void;
}

export const InvestigationReport: React.FC<InvestigationReportProps> = ({
  subject,
  scores,
  awards,
  customRoasts,
  courtDecision,
  onSyncArchive,
  onOpenBirthdayReveal,
  onPlayStamp,
  onPlayClick,
}) => {
  const [pdfExported, setPdfExported] = useState(false);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const [archiveStatus, setArchiveStatus] = useState<'idle' | 'syncing' | 'saved' | 'error'>('idle');

  const roasts = useMemo(
    () => generatePersonalizedRoasts(subject, scores, customRoasts),
    [subject, scores, customRoasts]
  );

  const handleSaveToArchive = async () => {
    onPlayClick();
    setArchiveStatus('syncing');
    const result = await onSyncArchive();
    setArchiveStatus(result.ok ? 'saved' : 'error');
    window.setTimeout(() => setArchiveStatus('idle'), 3500);
  };

  const handleDownloadPdf = () => {
    onPlayStamp();
    exportInvestigationReportPdf(
      subject,
      scores,
      awards,
      roasts,
      courtDecision
    );
    setPdfExported(true);
    window.setTimeout(() => setPdfExported(false), 3000);
  };

  const handleShare = async () => {
    onPlayClick();
    const res = await shareInvestigationResult(subject, scores);
    if (res === 'shared') setShareStatus('Shared successfully!');
    else if (res === 'copied') setShareStatus('Summary copied to clipboard!');
    else setShareStatus('Ready to share screenshot or PDF!');
    window.setTimeout(() => setShareStatus(null), 3200);
  };

  const findings = [
    {
      label: 'Brain activity',
      value: `${scores.brainConnectionPct}% (${scores.thinkingSpeedLabel})`,
    },
    {
      label: 'Common sense status',
      value: scores.commonSenseStatus,
    },
    {
      label: 'Laziness level',
      value: `${scores.metrics.laziness}% · ${scores.sleepModeLabel}`,
    },
    {
      label: 'Food obsession',
      value: `${scores.foodObsessionPct}% (Food sharing: ${scores.foodSharingPct}%)`,
    },
    {
      label: 'Friendship performance',
      value: `${scores.friendshipLevelPct}% · ${scores.secretKeepingLabel}`,
    },
    {
      label: 'Comedy rating',
      value: `${scores.comedyRating}/100 · Certified Elite`,
    },
  ];

  return (
    <section className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Official Realistic Fictional Detective Dossier */}
      <article className="nb-card nb-dossier-grid relative rounded-2xl p-6 sm:p-10">
        {/* Case Closed Seal */}
        <div className="nb-stamp animate-stamp-pop pointer-events-none absolute right-5 top-5 hidden rounded-lg bg-[#FFF8E9]/95 px-3.5 py-1.5 text-sm text-[#FF7043] sm:block">
          CASE CLOSED
        </div>

        {/* Agency Header */}
        <div className="border-b-2 border-[#342A25] pb-5">
          <div className="flex items-center gap-2 font-mono-case text-xs font-bold text-[#FF7043]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>NOODLE BRAIN DETECTIVE AGENCY</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[#342A25] sm:text-4xl">
            CLASSIFIED FRIENDSHIP INVESTIGATION
          </h1>
          <p className="mt-1 font-mono-case text-xs text-[#342A25]/70">
            OFFICIAL FINAL AUDIT DOSSIER · FILED {subject.registeredAt}
          </p>
        </div>

        {/* Subject Identification Grid */}
        <dl className="mt-6 grid grid-cols-1 gap-4 rounded-xl border-2 border-[#342A25]/25 bg-[#FFF8E9] p-5 sm:grid-cols-3">
          <div>
            <dt className="font-mono-case text-[11px] font-bold text-[#342A25]/60">
              SUBJECT NAME
            </dt>
            <dd className="mt-0.5 font-display text-lg font-extrabold text-[#342A25]">
              {subject.name}
            </dd>
            <dd className="text-xs font-medium text-[#342A25]/70">
              Alias: {subject.nickname}
            </dd>
          </div>
          <div>
            <dt className="font-mono-case text-[11px] font-bold text-[#342A25]/60">
              INVESTIGATION NUMBER
            </dt>
            <dd className="mt-0.5 font-mono-case text-lg font-bold text-[#FF7043]">
              {subject.caseId}
            </dd>
          </div>
          <div>
            <dt className="font-mono-case text-[11px] font-bold text-[#342A25]/60">
              INVESTIGATION STATUS
            </dt>
            <dd className="mt-0.5 font-mono-case text-lg font-extrabold text-[#2E7D32]">
              COMPLETED
            </dd>
          </div>
        </dl>

        {/* Official Findings */}
        <div className="mt-7">
          <h2 className="font-display text-xl font-bold text-[#342A25]">
            Official Findings
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {findings.map((f) => (
              <div
                key={f.label}
                className="rounded-xl border-2 border-[#342A25]/18 bg-[#FFFDF7] p-4"
              >
                <p className="font-mono-case text-[11px] font-bold uppercase text-[#342A25]/60">
                  {f.label}
                </p>
                <p className="mt-1 font-display text-base font-bold text-[#342A25]">
                  {f.value}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Official Funny Verdict */}
        <div className="mt-7 rounded-xl border-2 border-[#342A25] bg-[#C7F9CC]/65 p-5">
          <p className="font-mono-case text-xs font-extrabold tracking-wider text-[#342A25]">
            OFFICIAL NBDA VERDICT
          </p>
          <h3 className="mt-1 font-display text-2xl font-extrabold text-[#342A25]">
            {scores.verdictTitle}
          </h3>
          <p className="mt-1.5 text-sm font-semibold leading-relaxed text-[#342A25]/85">
            {scores.verdictSummary}
          </p>
        </div>

        {/* Official Signatures & Seals */}
        <div className="mt-8 grid grid-cols-1 gap-6 border-t-2 border-[#342A25]/18 pt-6 sm:grid-cols-2">
          <div>
            <svg
              viewBox="0 0 220 48"
              className="h-11 w-48 text-[#342A25]"
              aria-hidden="true"
            >
              <path
                d="M12 36 C24 8, 42 12, 46 32 C50 22, 68 18, 76 30 C86 14, 108 16, 118 28 C132 20, 152 24, 198 22"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div className="border-t-2 border-[#342A25] pt-1.5">
              <p className="font-display text-sm font-bold text-[#342A25]">
                Detective Noodle
              </p>
              <p className="font-mono-case text-[11px] text-[#342A25]/65">
                Lead Investigator Signature · NBDA HQ
              </p>
            </div>
          </div>

          <div>
            <svg
              viewBox="0 0 220 48"
              className="h-11 w-48 text-[#FF7043]"
              aria-hidden="true"
            >
              <path
                d="M18 34 C30 12, 54 38, 72 20 C88 8, 104 38, 126 24 C144 12, 168 30, 202 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
            <div className="border-t-2 border-[#342A25] pt-1.5">
              <p className="font-display text-sm font-bold text-[#342A25]">
                Hon. Judge Noodle
              </p>
              <p className="font-mono-case text-[11px] text-[#342A25]/65">
                Supreme Comedy Court Approval · Case Closed Seal
              </p>
            </div>
          </div>
        </div>

        {/* Export & Share Actions */}
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t-2 border-[#342A25]/12 pt-6">
          <button
            type="button"
            onClick={handleDownloadPdf}
            className="nb-btn-yellow inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            {pdfExported ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>Report PDF Saved!</span>
              </>
            ) : (
              <>
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Download Official Report (PDF)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="nb-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold whitespace-nowrap cursor-pointer"
          >
            <Share2 className="h-4 w-4" aria-hidden="true" />
            <span>Share Results</span>
          </button>

          <button
            type="button"
            onClick={handleSaveToArchive}
            disabled={archiveStatus === 'syncing'}
            className="nb-btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
          >
            {archiveStatus === 'saved' ? (
              <>
                <Check className="h-4 w-4 text-[#2E7D32]" aria-hidden="true" />
                <span>Saved to Agency Archive</span>
              </>
            ) : (
              <>
                <CloudUpload className="h-4 w-4" aria-hidden="true" />
                <span>
                  {archiveStatus === 'syncing'
                    ? 'Saving...'
                    : archiveStatus === 'error'
                      ? 'Retry Archive Save'
                      : 'Save to Agency Archive'}
                </span>
              </>
            )}
          </button>

          {shareStatus && (
            <span
              role="status"
              className="font-mono-case text-xs font-bold text-[#2E7D32]"
            >
              {shareStatus}
            </span>
          )}
        </div>
      </article>

      {/* Unexpected Teaser to Trigger the Final Birthday Reveal */}
      <div className="mt-8 rounded-2xl border-2 border-[#342A25] bg-[#FF9EB5]/45 p-6 text-center shadow-[4px_4px_0px_#342A25]">
        <div className="mx-auto inline-flex items-center gap-2 font-mono-case text-xs font-extrabold tracking-widest text-[#342A25]">
          <Lock className="h-4 w-4 text-[#FF7043]" aria-hidden="true" />
          <span>INCOMING ENCRYPTED TRANSMISSION</span>
        </div>
        <h2 className="mt-2 font-display text-2xl font-extrabold text-[#342A25] sm:text-3xl">
          WAIT... THERE IS ONE MORE FILE!
        </h2>
        <p className="mt-1.5 text-sm font-medium text-[#342A25]/85">
          Detective Noodle just discovered a locked golden envelope hidden at the
          very bottom of {subject.name}’s case folder.
        </p>
        <button
          type="button"
          onClick={onOpenBirthdayReveal}
          className="nb-btn-primary mt-5 inline-flex items-center gap-2 rounded-xl px-7 py-4 font-display text-base font-bold whitespace-nowrap cursor-pointer"
        >
          <Lock className="h-5 w-5" aria-hidden="true" />
          <span>Open Confidential Final File</span>
        </button>
      </div>
    </section>
  );
};

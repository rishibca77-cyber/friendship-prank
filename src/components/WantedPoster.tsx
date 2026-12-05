import React, { useRef, useState } from 'react';
import { ArrowRight, Check, Download } from 'lucide-react';
import { CHARACTER_LIST } from '../data/characters';
import { CharacterId, SubjectProfile } from '../types/investigation';
import { exportElementAsPng } from '../utils/exporters';

interface WantedPosterProps {
  subject: SubjectProfile;
  onChangeMascot: (mascot: CharacterId) => void;
  onNext: () => void;
  onPlayClick: () => void;
  onPlayStamp: () => void;
}

const POSTER_CRIMES = [
  'Stealing snacks while claiming "I’m not even hungry."',
  'Avoiding responsibilities with Olympic-grade agility.',
  'Excessive sleeping and ignoring five consecutive alarms.',
  'Questionable decisions powered by 2% brain Wi-Fi.',
  'Professional overthinking at 2:30 in the morning.',
];

// Clean custom inline cartoon SVG portrait for guaranteed razor-sharp PNG exports
const CartoonNoodlePortraitSvg: React.FC<{ mascot: CharacterId }> = ({
  mascot,
}) => {
  const accentMap: Record<CharacterId, string> = {
    detective: '#FFD166',
    brain: '#FF9EB5',
    crying: '#FFD166',
    angry: '#FF7043',
    sleepy: '#FF9EB5',
    dumpling: '#C7F9CC',
    judge: '#FFD166',
    scientist: '#C7F9CC',
    birthday: '#FF7043',
  };
  const bg = accentMap[mascot] || '#FFD166';

  return (
    <svg
      viewBox="0 0 360 200"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      role="img"
      aria-label={`Cartoon portrait of ${mascot} noodle`}
    >
      <rect width="360" height="200" fill={bg} fillOpacity="0.32" />
      {/* Subtle full-width mugshot height lines */}
      {[38, 74, 110, 146].map((y) => (
        <line
          key={y}
          x1="16"
          y1={y}
          x2="344"
          y2={y}
          stroke="#342A25"
          strokeOpacity="0.16"
          strokeWidth="1.5"
          strokeDasharray="6 6"
        />
      ))}
      <g transform="translate(60, 0)">
      {/* Ceramic Ramen Bowl */}
      <path
        d="M52 132 Q120 198 188 132 Z"
        fill={mascot === 'angry' ? '#FF7043' : '#342A25'}
        stroke="#342A25"
        strokeWidth="4"
      />
      <rect
        x="48"
        y="124"
        width="144"
        height="14"
        rx="7"
        fill="#FFD166"
        stroke="#342A25"
        strokeWidth="3.5"
      />
      {/* Plump Noodle / Dumpling Character Head */}
      {mascot === 'dumpling' ? (
        <path
          d="M66 124 C66 64 174 64 174 124 Z"
          fill="#FFFDF7"
          stroke="#342A25"
          strokeWidth="4"
        />
      ) : (
        <ellipse
          cx="120"
          cy="94"
          rx="48"
          ry="44"
          fill="#FFD166"
          stroke="#342A25"
          strokeWidth="4"
        />
      )}
      {/* Curly Noodle Strands */}
      <path
        d="M84 58 Q100 38 118 54 Q138 36 156 58"
        fill="none"
        stroke="#342A25"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {/* Mascot Hat / Accessory */}
      {mascot === 'detective' && (
        <g>
          <path
            d="M78 58 Q120 26 162 58 Z"
            fill="#6D4C41"
            stroke="#342A25"
            strokeWidth="3.5"
          />
          <rect
            x="68"
            y="55"
            width="104"
            height="10"
            rx="5"
            fill="#342A25"
          />
          <circle cx="182" cy="102" r="18" fill="#C7F9CC" stroke="#342A25" strokeWidth="4" />
          <line x1="194" y1="115" x2="212" y2="134" stroke="#342A25" strokeWidth="6" strokeLinecap="round" />
        </g>
      )}
      {mascot === 'judge' && (
        <g fill="#FFFDF7" stroke="#342A25" strokeWidth="3.5">
          <circle cx="80" cy="68" r="16" />
          <circle cx="100" cy="52" r="18" />
          <circle cx="120" cy="48" r="19" />
          <circle cx="140" cy="52" r="18" />
          <circle cx="160" cy="68" r="16" />
        </g>
      )}
      {mascot === 'birthday' && (
        <g>
          <polygon
            points="120,18 92,62 148,62"
            fill="#FF9EB5"
            stroke="#342A25"
            strokeWidth="3.5"
          />
          <circle cx="120" cy="18" r="8" fill="#FF7043" stroke="#342A25" strokeWidth="3" />
        </g>
      )}
      {mascot === 'scientist' && (
        <g>
          <circle cx="101" cy="92" r="14" fill="#C7F9CC" fillOpacity="0.65" stroke="#342A25" strokeWidth="3.5" />
          <circle cx="139" cy="92" r="14" fill="#C7F9CC" fillOpacity="0.65" stroke="#342A25" strokeWidth="3.5" />
          <line x1="115" y1="92" x2="125" y2="92" stroke="#342A25" strokeWidth="3.5" />
        </g>
      )}
      {/* Eyes */}
      {mascot === 'sleepy' ? (
        <>
          <line x1="93" y1="94" x2="109" y2="94" stroke="#342A25" strokeWidth="4" strokeLinecap="round" />
          <line x1="131" y1="94" x2="147" y2="94" stroke="#342A25" strokeWidth="4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="101" cy="92" r="6.5" fill="#342A25" />
          <circle cx="139" cy="92" r="6.5" fill="#342A25" />
          <circle cx="103" cy="90" r="2.2" fill="#FFFDF7" />
          <circle cx="141" cy="90" r="2.2" fill="#FFFDF7" />
        </>
      )}
      {/* Angry Brows */}
      {mascot === 'angry' && (
        <>
          <line x1="90" y1="78" x2="112" y2="85" stroke="#342A25" strokeWidth="4" strokeLinecap="round" />
          <line x1="150" y1="78" x2="128" y2="85" stroke="#342A25" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {/* Cheeks */}
      <ellipse cx="86" cy="104" rx="7" ry="4.5" fill="#FF9EB5" />
      <ellipse cx="154" cy="104" rx="7" ry="4.5" fill="#FF9EB5" />
      {/* Mouth */}
      {mascot === 'crying' || mascot === 'angry' ? (
        <path
          d="M108 112 Q120 102 132 112"
          fill="none"
          stroke="#342A25"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M108 106 Q120 118 132 106"
          fill="none"
          stroke="#342A25"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      )}
      {/* Tears if crying */}
      {mascot === 'crying' && (
        <>
          <circle cx="96" cy="108" r="4" fill="#6EC6FF" />
          <circle cx="144" cy="108" r="4" fill="#6EC6FF" />
        </>
      )}
      </g>
    </svg>
  );
};

export const WantedPoster: React.FC<WantedPosterProps> = ({
  subject,
  onChangeMascot,
  onNext,
  onPlayClick,
  onPlayStamp,
}) => {
  const posterRef = useRef<HTMLDivElement | null>(null);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadPng = async () => {
    if (!posterRef.current) return;
    onPlayStamp();
    setDownloading(true);
    const safeName =
      subject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'suspect';
    const ok = await exportElementAsPng(
      posterRef.current,
      `wanted-${safeName}-nbda.png`
    );
    setDownloading(false);
    if (ok) {
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 3000);
    }
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        {/* Left: Printable / Exportable Vintage Cartoon Wanted Poster */}
        <div className="lg:col-span-7 flex justify-center">
          <div
            ref={posterRef}
            className="w-full max-w-lg rounded-2xl border-4 border-[#342A25] bg-[#FFF8E9] p-6 sm:p-8 shadow-[6px_6px_0px_#342A25]"
          >
            <div className="border-2 border-[#342A25] p-4 sm:p-5 bg-[#FFFDF7]">
              <p className="text-center font-mono-case text-xs font-bold tracking-[0.2em] text-[#FF7043]">
                NOODLE BRAIN DETECTIVE AGENCY
              </p>

              <h1 className="mt-1 text-center font-display text-4xl font-extrabold tracking-tight text-[#342A25] sm:text-5xl">
                WANTED
              </h1>

              <div className="mt-2 border-y-2 border-[#342A25] py-2 text-center">
                <p className="font-display text-2xl font-extrabold text-[#342A25]">
                  {subject.name.toUpperCase()}
                </p>
                <p className="font-mono-case text-xs font-bold text-[#342A25]/70">
                  ALIAS: “{subject.nickname.toUpperCase()}” · {subject.caseId}
                </p>
              </div>

              {/* Portrait Frame */}
              <div className="relative mx-auto mt-4 h-52 w-full overflow-hidden rounded-xl border-2 border-[#342A25] bg-[#FFF8E9]">
                {subject.avatarDataUrl ? (
                  <img
                    src={subject.avatarDataUrl}
                    alt={`Wanted poster portrait of ${subject.name}`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <CartoonNoodlePortraitSvg mascot={subject.selectedMascot} />
                )}
                <div className="nb-stamp absolute bottom-3 right-3 rounded bg-[#FFFDF7]/95 px-2.5 py-0.5 text-[11px] text-[#FF7043]">
                  ARMED WITH EXCUSES
                </div>
              </div>

              {/* Crimes List */}
              <div className="mt-4">
                <p className="font-mono-case text-xs font-extrabold tracking-wider text-[#342A25]">
                  CONFIRMED CRIMES:
                </p>
                <ul className="mt-2 space-y-1 text-xs font-semibold text-[#342A25]/85">
                  {POSTER_CRIMES.map((crime) => (
                    <li key={crime}>• {crime}</li>
                  ))}
                </ul>
              </div>

              {/* Reward Banner */}
              <div className="mt-5 rounded-xl border-2 border-[#342A25] bg-[#FFD166] px-4 py-3 text-center">
                <p className="font-mono-case text-[11px] font-bold tracking-widest text-[#342A25]">
                  OFFICIAL REWARD
                </p>
                <p className="mt-0.5 font-display text-lg font-extrabold text-[#342A25]">
                  One lifetime supply of noodles.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Poster Controls & PNG Export */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          <div>
            <p className="font-mono-case text-xs font-bold text-[#FF7043]">
              EVIDENCE EXHIBIT B · WANTED POSTER GENERATOR
            </p>
            <h2 className="mt-2 font-display text-3xl font-extrabold text-[#342A25]">
              Download {subject.name}’s Wanted Poster
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#342A25]/80">
              Save this high-resolution PNG poster to send straight to the group
              chat. You can switch the cartoon mascot portrait below if no
              custom photo was uploaded.
            </p>
          </div>

          {!subject.avatarDataUrl && (
            <div className="nb-card-soft rounded-2xl p-5">
              <p className="font-display text-sm font-bold text-[#342A25]">
                Switch Poster Noodle Mascot
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {CHARACTER_LIST.map((char) => {
                  const active = subject.selectedMascot === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => {
                        onPlayClick();
                        onChangeMascot(char.id);
                      }}
                      className={`rounded-lg border-2 px-2 py-2 text-xs font-bold truncate transition-colors cursor-pointer ${
                        active
                          ? 'border-[#342A25] bg-[#FFD166] text-[#342A25]'
                          : 'border-[#342A25]/20 bg-[#FFF8E9] text-[#342A25]/75 hover:border-[#342A25]'
                      }`}
                    >
                      {char.name.replace(' Noodle', '')}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={downloading}
              className="nb-btn-yellow inline-flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-display text-base font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              {downloaded ? (
                <>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  <span>Poster PNG Downloaded!</span>
                </>
              ) : (
                <>
                  <Download className="h-5 w-5" aria-hidden="true" />
                  <span>
                    {downloading ? 'Exporting PNG...' : 'Download Wanted Poster (PNG)'}
                  </span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onNext}
              className="nb-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-6 py-4 font-display text-base font-bold whitespace-nowrap cursor-pointer"
            >
              <span>Check Friendship Roast Meter</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

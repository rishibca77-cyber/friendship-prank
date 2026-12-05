import React, { useRef, useState } from 'react';
import { ArrowRight, Check, Copy, Link2, Upload, UserCheck } from 'lucide-react';
import { CHARACTER_LIST } from '../data/characters';
import { CharacterId, SubjectProfile } from '../types/investigation';
import { encodeCustomShareParams } from '../utils/scoring';
import { CharacterScene } from './CharacterScene';

interface RegistrationFormProps {
  initialValues: {
    name: string;
    nickname: string;
    birthdayMessage: string;
    customJoke: string;
  };
  openShareBuilderInitially?: boolean;
  onRegistered: (data: {
    name: string;
    nickname: string;
    birthdayMessage: string;
    customJoke: string;
    avatarDataUrl: string | null;
    selectedMascot: CharacterId;
  }) => SubjectProfile;
  onBeginInvestigation: () => void;
  onPlayClick: () => void;
  onPlayStamp: () => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({
  initialValues,
  openShareBuilderInitially = false,
  onRegistered,
  onBeginInvestigation,
  onPlayClick,
  onPlayStamp,
}) => {
  const [name, setName] = useState(initialValues.name);
  const [nickname, setNickname] = useState(initialValues.nickname);
  const [birthdayMessage, setBirthdayMessage] = useState(
    initialValues.birthdayMessage
  );
  const [customJoke, setCustomJoke] = useState(initialValues.customJoke);
  const [selectedMascot, setSelectedMascot] = useState<CharacterId>('detective');
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registeredProfile, setRegisteredProfile] =
    useState<SubjectProfile | null>(null);
  const [showShareBuilder, setShowShareBuilder] = useState(
    openShareBuilderInitially
  );
  const [copiedLink, setCopiedLink] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setErrorMsg('Please choose an image smaller than 3 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarDataUrl(reader.result);
        setErrorMsg(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg("Please enter the friend's name or nickname to open a case file.");
      return;
    }
    setErrorMsg(null);
    onPlayStamp();
    const profile = onRegistered({
      name,
      nickname,
      birthdayMessage,
      customJoke,
      avatarDataUrl,
      selectedMascot,
    });
    setRegisteredProfile(profile);
  };

  const buildPrankShareUrl = () => {
    const query = encodeCustomShareParams({
      name: name || 'Bestie',
      nickname,
      birthdayMessage,
      customJoke,
    });
    const base = `${window.location.origin}${window.location.pathname}`;
    return query ? `${base}?${query}` : base;
  };

  const handleCopyPrankLink = async () => {
    onPlayClick();
    try {
      await navigator.clipboard.writeText(buildPrankShareUrl());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2600);
    } catch {
      setCopiedLink(false);
    }
  };

  if (registeredProfile) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="nb-card rounded-2xl p-6 sm:p-10 text-center">
          <div className="mx-auto inline-flex items-center gap-2 font-mono-case text-xs font-bold tracking-wider text-[#2E7D32]">
            <UserCheck className="h-4 w-4" aria-hidden="true" />
            <span>NBDA INTAKE BUREAU · VERIFIED</span>
          </div>

          <h1 className="mt-3 font-display text-3xl font-extrabold text-[#342A25] sm:text-4xl">
            SUBJECT REGISTRATION COMPLETED.
          </h1>

          <div className="mx-auto mt-6 max-w-md rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] p-5 text-left">
            <div className="flex items-center justify-between gap-4 border-b border-[#342A25]/15 pb-3">
              <div>
                <p className="text-xs font-semibold text-[#342A25]/60">
                  Investigation ID
                </p>
                <p className="font-mono-case text-xl font-bold text-[#FF7043]">
                  {registeredProfile.caseId}
                </p>
              </div>
              <div className="nb-stamp rounded px-2 py-0.5 text-[10px] text-[#342A25]">
                ACTIVE FILE
              </div>
            </div>

            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#342A25]/65">Subject Name</dt>
                <dd className="font-bold text-[#342A25]">
                  {registeredProfile.name}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#342A25]/65">Known Alias</dt>
                <dd className="font-semibold text-[#342A25]">
                  {registeredProfile.nickname}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#342A25]/65">Assigned Mascot</dt>
                <dd className="font-semibold capitalize text-[#342A25]">
                  {registeredProfile.selectedMascot} Noodle
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => {
                onPlayClick();
                onBeginInvestigation();
              }}
              className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-7 py-4 font-display text-base font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Enter Department 1</span>
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Registration Form */}
        <div className="lg:col-span-7">
          <p className="font-mono-case text-xs font-bold text-[#FF7043]">
            STEP 01 · SUBJECT REGISTRATION
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-[#342A25] sm:text-4xl">
            Open a New Roast Case File
          </h1>
          <p className="mt-2 text-sm text-[#342A25]/75">
            Enter your friend’s name to personalize all 10 departments, Comedy
            Court charges, Wanted Poster, and the secret birthday finale. No
            sensitive personal data is ever collected.
          </p>

          <form
            onSubmit={handleSubmit}
            noValidate
            className="nb-card mt-6 space-y-5 rounded-2xl p-6"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="subject-name"
                  className="block text-sm font-bold text-[#342A25]"
                >
                  Friend’s Name or Nickname *
                </label>
                <input
                  id="subject-name"
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                  }}
                  placeholder="e.g., Alex"
                  maxLength={40}
                  required
                  className="mt-1.5 w-full rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] px-3.5 py-2.5 text-sm font-medium text-[#342A25] placeholder:text-[#342A25]/45 focus:outline-none focus:ring-3 focus:ring-[#FFD166]"
                />
              </div>

              <div>
                <label
                  htmlFor="subject-nickname"
                  className="block text-sm font-bold text-[#342A25]"
                >
                  Secret Alias (Optional)
                </label>
                <input
                  id="subject-nickname"
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="e.g., Captain Nap"
                  maxLength={40}
                  className="mt-1.5 w-full rounded-xl border-2 border-[#342A25]/40 bg-[#FFF8E9] px-3.5 py-2.5 text-sm font-medium text-[#342A25] placeholder:text-[#342A25]/45 focus:border-[#342A25] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="birthday-message"
                className="block text-sm font-bold text-[#342A25]"
              >
                Secret Birthday Message (Revealed at the Finale — Optional)
              </label>
              <textarea
                id="birthday-message"
                rows={2}
                value={birthdayMessage}
                onChange={(e) => setBirthdayMessage(e.target.value)}
                placeholder="Write a sweet or hilarious birthday note to unlock at the very end..."
                maxLength={240}
                className="mt-1.5 w-full rounded-xl border-2 border-[#342A25]/40 bg-[#FFF8E9] px-3.5 py-2.5 text-sm font-medium text-[#342A25] placeholder:text-[#342A25]/45 focus:border-[#342A25] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="custom-joke"
                className="block text-sm font-bold text-[#342A25]"
              >
                Inside Joke / Custom Roast (Optional)
              </label>
              <input
                id="custom-joke"
                type="text"
                value={customJoke}
                onChange={(e) => setCustomJoke(e.target.value)}
                placeholder="e.g., Still owes everyone spicy ramen from last Friday"
                maxLength={140}
                className="mt-1.5 w-full rounded-xl border-2 border-[#342A25]/40 bg-[#FFF8E9] px-3.5 py-2.5 text-sm font-medium text-[#342A25] placeholder:text-[#342A25]/45 focus:border-[#342A25] focus:outline-none"
              />
            </div>

            {/* Optional Avatar Upload */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border-2 border-dashed border-[#342A25]/30 bg-[#FFF8E9] p-4">
              <div className="flex items-center gap-3">
                {avatarDataUrl ? (
                  <img
                    src={avatarDataUrl}
                    alt="Uploaded subject portrait"
                    className="h-12 w-12 rounded-xl border-2 border-[#342A25] object-cover"
                  />
                ) : (
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#342A25]/25 bg-[#FFD166]/45 text-[#342A25]">
                    <Upload className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}
                <div>
                  <p className="text-sm font-bold text-[#342A25]">
                    Subject Photo for Wanted Poster (Optional)
                  </p>
                  <p className="text-xs text-[#342A25]/65">
                    Stays 100% in your browser — never uploaded to any server.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="nb-btn-secondary rounded-lg px-3.5 py-2 text-xs font-bold whitespace-nowrap cursor-pointer"
                >
                  {avatarDataUrl ? 'Change Photo' : 'Upload Photo'}
                </button>
                {avatarDataUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarDataUrl(null)}
                    className="text-xs font-semibold text-[#FF7043] underline cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>

            {errorMsg && (
              <p
                role="alert"
                className="rounded-xl border-2 border-[#FF7043] bg-[#FF7043]/12 px-4 py-2.5 text-sm font-semibold text-[#342A25]"
              >
                {errorMsg}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="submit"
                className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-display text-base font-bold whitespace-nowrap cursor-pointer"
              >
                <span>Register Subject</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => setShowShareBuilder((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#342A25]/75 underline decoration-[#FF7043] underline-offset-4 hover:text-[#342A25] cursor-pointer"
              >
                <Link2 className="h-3.5 w-3.5 text-[#FF7043]" aria-hidden="true" />
                <span>
                  {showShareBuilder
                    ? 'Hide Custom Prank Link'
                    : 'Custom Roast Mode: Send Link to Friend'}
                </span>
              </button>
            </div>
          </form>

          {/* Custom Roast Mode: Shareable Link Builder */}
          {showShareBuilder && (
            <div className="mt-5 rounded-2xl border-2 border-[#342A25] bg-[#C7F9CC]/45 p-5">
              <h2 className="font-display text-lg font-bold text-[#342A25]">
                Custom Roast Mode — Send a Personalized Prank Link
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#342A25]/80">
                Fill the name, birthday message, and inside joke above, then copy
                this link and send it to your friend. Their custom roasts and
                birthday surprise will be pre-loaded automatically!
              </p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <input
                  type="text"
                  readOnly
                  aria-label="Personalized prank link"
                  value={buildPrankShareUrl()}
                  className="flex-1 rounded-lg border-2 border-[#342A25] bg-[#FFFDF7] px-3 py-2 font-mono-case text-xs text-[#342A25]"
                />
                <button
                  type="button"
                  onClick={handleCopyPrankLink}
                  className="nb-btn-yellow inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {copiedLink ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied Link!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy Prank Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Mascot Picker + Live 3D Preview */}
        <div className="flex flex-col gap-4 lg:col-span-5">
          <CharacterScene
            character={selectedMascot}
            mood="proud"
            heightClass="h-[300px] sm:h-[340px]"
          />

          <div className="nb-card-soft rounded-2xl p-4">
            <p className="font-display text-sm font-bold text-[#342A25]">
              Pick a Companion Noodle Mascot
            </p>
            <p className="text-xs text-[#342A25]/65">
              Appears on your Wanted Poster if no photo is uploaded.
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {CHARACTER_LIST.map((char) => {
                const active = selectedMascot === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      onPlayClick();
                      setSelectedMascot(char.id);
                    }}
                    className={`rounded-lg border-2 px-2 py-2 text-xs font-bold transition-colors truncate cursor-pointer ${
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
        </div>
      </div>
    </section>
  );
};

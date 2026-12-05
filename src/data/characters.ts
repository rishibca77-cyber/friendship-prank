import { CharacterId, CharacterProfile } from '../types/investigation';

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  detective: {
    id: 'detective',
    name: 'Detective Noodle',
    role: 'Lead Field Investigator',
    tagline: 'Armed with a magnifying glass and zero tolerance for weak excuses.',
    accentColor: '#FFD166',
    easterEggQuote: 'Stop poking the detective! That counts as tampering with evidence.',
  },
  brain: {
    id: 'brain',
    name: 'Brain Noodle',
    role: 'Chief Cognitive Auditor',
    tagline: 'Currently searching for the subject’s missing Wi-Fi signal.',
    accentColor: '#FF9EB5',
    easterEggQuote: 'Whoa! Five taps just rebooted two extra brain cells. Don’t spend them all at once!',
  },
  crying: {
    id: 'crying',
    name: 'Crying Noodle',
    role: 'Emotional Damage Witness',
    tagline: 'Has cried through three case folders reading these answers.',
    accentColor: '#FFD166',
    easterEggQuote: 'Okay okay, I’m laughing through the tears now! Pass a napkin.',
  },
  angry: {
    id: 'angry',
    name: 'Angry Ramen',
    role: 'Snack & Suspicion Enforcer',
    tagline: 'Steaming hot whenever someone claims they "only ate one fry."',
    accentColor: '#FF7043',
    easterEggQuote: 'HEY! Keep tapping my bowl and I’m confiscating your midnight snacks!',
  },
  sleepy: {
    id: 'sleepy',
    name: 'Sleepy Noodle',
    role: 'Senior Nap Specialist',
    tagline: 'Investigating laziness from a horizontal position.',
    accentColor: '#FF9EB5',
    easterEggQuote: 'Five more minutes... wait, did you just tap me five times? Rude.',
  },
  dumpling: {
    id: 'dumpling',
    name: 'Dancing Dumpling',
    role: 'Morale & Friendship Officer',
    tagline: 'Celebrates elite chaos and legendary best-friend energy.',
    accentColor: '#C7F9CC',
    easterEggQuote: 'Secret Dumpling Disco Mode activated! Nobody can stop these pleats!',
  },
  judge: {
    id: 'judge',
    name: 'Judge Noodle',
    role: 'Presiding Justice of Questionable Choices',
    tagline: 'Order in the broth! Your excuses are overruled.',
    accentColor: '#FFD166',
    easterEggQuote: 'Contempt of court! Five pokes equals one extra birthday cake slice.',
  },
  scientist: {
    id: 'scientist',
    name: 'Scientist Noodle',
    role: 'Director of Brain Scanner 3000',
    tagline: 'Calibrating highly questionable noodle-based neuroscience.',
    accentColor: '#C7F9CC',
    easterEggQuote: 'Fascinating! Tapping the glass increased silliness readings by 400%.',
  },
  birthday: {
    id: 'birthday',
    name: 'Birthday Noodle',
    role: 'Surprise Celebration Captain',
    tagline: 'Proof that every investigation ends best with cake and chaos.',
    accentColor: '#FF7043',
    easterEggQuote: 'Secret Birthday Confetti Blast unlocked! Make a legendary wish!',
  },
};

export const CHARACTER_LIST: CharacterProfile[] = Object.values(CHARACTERS);

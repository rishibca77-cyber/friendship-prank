import { InvestigationScores, SubjectProfile } from '../types/investigation';

export const RANDOM_ROAST_TEMPLATES: ((name: string, nick: string) => string)[] = [
  (name) => `${name}, your brain is currently operating in battery-saver mode — and somehow still stealing the show.`,
  (name) => `${name} isn't lazy. ${name} is simply a pioneer of permanent energy-saving mode.`,
  (name) => `${name}'s intelligence is like a noodle: wonderfully flexible, slightly tangled, and impossible to measure.`,
  (name) => `Even ${name}'s alarm clock has stopped believing in those "five more minutes" promises.`,
  (name) => `${name} is living proof that legendary friendship doesn't require 100% brain Wi-Fi connectivity.`,
  (name, nick) => `Scientists tried to map ${nick}'s decision-making process and accidentally drew a plate of curly ramen.`,
  (name) => `${name} will claim "I'm not even hungry" and then perform a heist on someone else's fries in 0.4 seconds.`,
  (name) => `If overthinking a three-word text were an Olympic event, ${name} would have a whole shelf of gold medals.`,
  (name, nick) => `Warning: ${nick} enters rooms with main-character confidence and immediately forgets why they walked in.`,
  (name) => `${name}'s phone battery has spent 90% of its life courageously surviving under 7%.`,
  (name) => `When ${name} says "I'm on my way," geologists use it to estimate the next ice age.`,
  (name) => `${name} gives ten-out-of-ten life advice and then personally chooses the funniest chaotic detour.`,
  (name, nick) => `NBDA confirms ${nick} has enough unused browser tabs open to power a small ramen shop.`,
  (name) => `${name} doesn't make mistakes — ${name} creates premium comedy lore for the friend group.`,
];

export const SECRET_ROASTS: ((name: string, nick: string) => string)[] = [
  (name, nick) =>
    `TOP SECRET FILE: After 40 questions and one slightly confused brain scan, NBDA confirms ${name} (aka "${nick}") is 14% noodles, 26% dramatic excuses, and 100% the friend everyone is luckiest to have.`,
  (name) =>
    `CLASSIFIED MEMO: Detective Noodle caught ${name} trying to press the secret button. Curiosity score: 1000%. Common sense: still buffering.`,
  (name, nick) =>
    `EYES ONLY: Between us, ${nick} is the only human on Earth who can lose their phone while holding it and still be the smartest person in the group chat when it counts.`,
];

export function generatePersonalizedRoasts(
  subject: SubjectProfile,
  scores: InvestigationScores,
  extraCustomRoasts: string[] = []
): string[] {
  const name = subject.name.trim() || 'Legend';
  const nick = subject.nickname.trim() || name;
  const roasts: string[] = [];

  if (subject.customJoke.trim()) {
    roasts.push(`Insider Intel from Your Friends: "${subject.customJoke.trim()}"`);
  }

  for (const joke of extraCustomRoasts) {
    if (joke.trim()) {
      roasts.push(`Custom Friend Roast: "${joke.trim()}"`);
    }
  }

  if (scores.metrics.foodObsession >= 60) {
    roasts.push(
      `${name}'s Food Obsession hit ${scores.foodObsessionPct}%. Angry Ramen recommends keeping emergency dumplings within arm's reach at all times.`
    );
  } else {
    roasts.push(
      `${name} pretends to be calm around snacks, yet Detective Noodle still spotted a suspiciously fast reach for the last fry.`
    );
  }

  if (scores.metrics.laziness >= 55) {
    roasts.push(
      `Sleepy Noodle bows before "${nick}": you're not lazy, you're just permanently committed to ultra-eco energy-saving mode.`
    );
  } else {
    roasts.push(
      `Even when ${name} tries to be productive, the mattress still wins at least two negotiations a week.`
    );
  }

  if (scores.metrics.overthinking >= 50) {
    roasts.push(
      `${name}'s brain runs a 24/7 cinematic studio strictly for replaying awkward conversations from 2018.`
    );
  }

  if (scores.metrics.excuses >= 50) {
    roasts.push(
      `Excuse Management Department promoted ${name} to Chief Alibi Officer after hearing "I'm five minutes away" while still indoors.`
    );
  }

  roasts.push(
    `Your intelligence is like a fine ramen noodle, ${name}: flexible, surprising, and delightfully impossible to predict.`
  );
  roasts.push(
    `Most importantly, ${name} proves that world-class friendship doesn't require flawless brain connectivity — just unmatched vibes.`
  );

  return roasts;
}

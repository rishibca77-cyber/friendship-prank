import { Department } from '../types/investigation';

export const DEPARTMENTS: Department[] = [
  {
    id: 1,
    slug: 'intelligence',
    name: 'Intelligence Department',
    subtitle: 'Department 01 · Brain Activity & Questionable Decisions',
    character: 'brain',
    accentColor: '#FFD166',
    introMessage:
      'Welcome to Floor 1. Our sensors detected flickering thoughts and a suspiciously loud dial-up modem sound coming from the subject.',
    caseNote: 'Evaluating active brain cells, joke processing speed, and math survival instincts.',
  },
  {
    id: 2,
    slug: 'common-sense',
    name: 'Common Sense Department',
    subtitle: 'Department 02 · Missing Common Sense Recovery Unit',
    character: 'detective',
    accentColor: '#FF7043',
    introMessage:
      'Attention! We have opened a search-and-rescue file for the subject’s common sense. Last seen fleeing a simple conversation.',
    caseNote: 'Inspecting everyday awareness, room-entry amnesia, and presidential readiness.',
  },
  {
    id: 3,
    slug: 'laziness',
    name: 'Laziness Department',
    subtitle: 'Department 03 · Procrastination & Unnecessary Relaxation',
    character: 'sleepy',
    accentColor: '#FF9EB5',
    introMessage:
      'Please speak softly. Sleepy Noodle almost cancelled this department because standing up felt like too much cardio.',
    caseNote: 'Measuring horizontal endurance, bed leadership, and "I’ll do it tomorrow" frequency.',
  },
  {
    id: 4,
    slug: 'food-addiction',
    name: 'Food Addiction Department',
    subtitle: 'Department 04 · Noodle Dependency & Snack Priorities',
    character: 'angry',
    accentColor: '#FF7043',
    introMessage:
      'Step away from the fridge! Angry Ramen has reviewed the snack receipts and has several aggressive follow-up questions.',
    caseNote: 'Auditing noodle survival odds, table arrival speed, and friend-food theft protocols.',
  },
  {
    id: 5,
    slug: 'friendship',
    name: 'Friendship Department',
    subtitle: 'Department 05 · Loyalty, Secrets & Group Chaos',
    character: 'dumpling',
    accentColor: '#C7F9CC',
    introMessage:
      'Good news: Dancing Dumpling actually likes you! Still, we must legally audit your secret-keeping skills and chaotic group-chat behaviour.',
    caseNote: 'Assessing best-friend reliability, secret vault integrity, and comic relief value.',
  },
  {
    id: 6,
    slug: 'technology',
    name: 'Technology Department',
    subtitle: 'Department 06 · Phone Addiction & Internet Dependency',
    character: 'scientist',
    accentColor: '#FFD166',
    introMessage:
      'Scientist Noodle plugged your screen-time report into our supercomputer. The supercomputer immediately requested a nap.',
    caseNote: 'Tracking phone-check reflexes, Wi-Fi withdrawal symptoms, and phone grievances.',
  },
  {
    id: 7,
    slug: 'excuses',
    name: 'Excuse Management Department',
    subtitle: 'Department 07 · Creative Alibi & Delay Engineering',
    character: 'detective',
    accentColor: '#FF9EB5',
    introMessage:
      'We have collected an entire filing cabinet of your "I’m five minutes away" texts sent while still wearing pyjamas.',
    caseNote: 'Cataloguing signature excuses, lateness folklore, and mom-call evasion tactics.',
  },
  {
    id: 8,
    slug: 'decision-making',
    name: 'Decision-Making Department',
    subtitle: 'Department 08 · Overthinking & Committee Consultations',
    character: 'crying',
    accentColor: '#FFD166',
    introMessage:
      'Crying Noodle spent forty-five minutes watching you choose what to eat for lunch and now needs emotional support broth.',
    caseNote: 'Reviewing five-person approval committees, loading screens, and invisible-day choices.',
  },
  {
    id: 9,
    slug: 'embarrassment',
    name: 'Embarrassment Department',
    subtitle: 'Department 09 · Harmless Chaos & Unforgettable Moments',
    character: 'crying',
    accentColor: '#FF9EB5',
    introMessage:
      'Don’t panic! Every legend has a highlight reel of mildly chaotic moments. We simply printed yours in 4K.',
    caseNote: 'Reviewing useless talents, cinematic life titles, and unnecessary plot-twist mistakes.',
  },
  {
    id: 10,
    slug: 'final-audit',
    name: 'Final Brain Audit',
    subtitle: 'Department 10 · Supreme Noodle Identity Certification',
    character: 'judge',
    accentColor: '#C7F9CC',
    introMessage:
      'Final round! Judge Noodle is warming up the gavel before we transfer your file to Brain Scanner 3000 and Comedy Court.',
    caseNote: 'Final soul-noodle classification, friend consensus, and report acceptance.',
  },
];

export function getDepartmentById(id: number): Department {
  return DEPARTMENTS.find((d) => d.id === id) ?? DEPARTMENTS[0];
}

# Noodle Brain: The Ultimate Friendship Roast Investigation

**Noodle Brain Detective Agency (NBDA)** — *"We investigate suspicious humans and questionable brain activity."*

An interactive 3D cartoon birthday prank and friendship roast web application built with React, TypeScript, Tailwind CSS, and Three.js.

## Features

- **9 Original 3D Procedural Noodle Characters**: Detective Noodle, Brain Noodle, Crying Noodle, Angry Ramen, Sleepy Noodle, Dancing Dumpling, Judge Noodle, Scientist Noodle, and Birthday Noodle built with Three.js PBR materials, studio reflections, and expressive animations.
- **10 Investigation Departments & 40 Unique Questions**: 40 original multiple-choice questions (160 unique character reactions, expressions, sounds, and live case log entries) with back/next navigation, answer editing, and `localStorage` auto-save.
- **Fake Brain Scanner 3000**: Interactive 3D scanning chamber with animated comedy meters and error logs.
- **Comedy Court**: Face Judge Noodle's animated gavel with 7 fictional charges and distinct Accept / Appeal outcomes.
- **Wanted Poster Generator**: Personalized vintage cartoon poster with custom photo upload or mascot portrait selector and PNG download (`html-to-image`).
- **Friendship Roast Meter & Awards Ceremony**: Animated 6-category friendship assessment plus 3D trophy gala with confetti.
- **Personalized Roast Engine & Secret Surprises**: Random Roast Machine, inside-joke creator, Custom Roast Mode shareable prank links, 5-tap Secret Noodle Easter Egg, Secret Roast button, and Fake Error 404 diagnostic screen.
- **Classified Investigation Report (PDF) & Final Birthday Reveal**: Downloadable official PDF dossier (`jsPDF`), Web Share support, and a dramatic locked-file surprise birthday celebration with 3D Birthday Noodle, cake, balloons, and fireworks.
- **Procedural Web Audio Sound Effects**: Optional click, detective, laughter, scanner, gavel, award, and birthday melodies with a visible mute/unmute toggle.

## Local Installation & Execution

```bash
npm install
npm run dev
```

Open `http://localhost:3001` in your browser.

### Build & Tests

```bash
# Run unit tests for questions, scoring, awards, URL sharing, and Apps Script sync
npx tsx --test src/utils/scoring.test.ts src/utils/webhookSync.test.ts

# Type-check & production build
npm run lint
npm run build
```

### Google Apps Script Response Sync

Investigation milestones (`registration`, `investigation_completed`, `court_verdict`, `birthday_unlocked`, and `manual_report_sync`) automatically POST a JSON payload (readable via `JSON.parse(e.postData.contents)` in `doPost(e)`) to the configured Google Apps Script Web App URL. You can override the endpoint at build time with `VITE_APPS_SCRIPT_URL`.


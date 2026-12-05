# Noodle Brain: The Ultimate Friendship Roast Investigation

**Noodle Brain Detective Agency (NBDA)** — *"We investigate suspicious humans and questionable brain activity."*

An interactive 3D cartoon birthday prank and friendship roast web application built with React, TypeScript, Tailwind CSS, Three.js, and MediaPipe Tasks Vision.

## Features

- **9 Original 3D Procedural Noodle Characters**: Detective Noodle, Brain Noodle, Crying Noodle, Angry Ramen, Sleepy Noodle, Dancing Dumpling, Judge Noodle, Scientist Noodle, and Birthday Noodle built with Three.js PBR materials, studio reflections, and expressive animations.
- **10 Investigation Departments & 40 Unique Questions**: 40 original multiple-choice questions (160 unique character reactions, expressions, sounds, and live case log entries) with back/next navigation, answer editing, and `localStorage` auto-save.
- **Fake Brain & Body Scanner 3000 (Real-Time Camera & Pose Upgrade)**: Interactive camera permission welcome screen, live mirrored camera feed, real-time MediaPipe pose landmark & optical silhouette detection, cyan holographic scanning overlay (sweeping laser beam, rotating rings, tracking joints, focus frame, and depth ruler), 6 scanning stages, 7 live dashboard meters, and a final `CERTIFIED BRO DISASTER` Bro Investigation Report.
- **Comedy Court**: Face Judge Noodle's animated gavel with 7 fictional charges and distinct Accept / Appeal outcomes.
- **Wanted Poster Generator**: Personalized vintage cartoon poster with custom photo upload or mascot portrait selector and PNG download (`html-to-image`).
- **Friendship Roast Meter & Awards Ceremony**: Animated 6-category friendship assessment plus 3D trophy gala with confetti.
- **Personalized Roast Engine & Secret Surprises**: Random Roast Machine, inside-joke creator, Custom Roast Mode shareable prank links, 5-tap Secret Noodle Easter Egg, Secret Roast button, and Fake Error 404 diagnostic screen.
- **Classified Investigation Report (PDF) & Final Birthday Reveal**: Downloadable official PDF dossier (`jsPDF`), Web Share support, and a dramatic locked-file surprise birthday celebration with 3D Birthday Noodle, cake, balloons, and fireworks.
- **Google Sheets Database Connector (`app-script.gs`)**: Full 4-sheet Google Apps Script connector (`Cases`, `Answers`, `EventLog`, `Questions`) recording all 40 answers, 10 metrics, 10 department scores, awards, roasts, court charges, and case logs.
- **Procedural Web Audio Sound Effects**: Optional click, detective, laughter, scanner, gavel, award, and birthday melodies with a visible mute/unmute toggle.

## Local Installation & Execution

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Build & Tests

```bash
# Run unit tests for questions, scoring, awards, URL sharing, body scanner, and Apps Script sync
npx tsx --test src/utils/scoring.test.ts src/utils/webhookSync.test.ts src/utils/bodyScanner.test.ts

# Type-check & production build
npm run lint
npm run build
```

### Google Apps Script Response Sync (`app-script.gs`)

Investigation milestones (`registration`, `investigation_completed`, `scanner_completed`, `court_verdict`, `birthday_unlocked`, and `manual_report_sync`) automatically POST a complete JSON payload (readable via `JSON.parse(e.postData.contents)` in `doPost(e)`) to the configured Google Apps Script Web App URL. Paste `app-script.gs` into your Google Sheet's Apps Script editor and run `setupDatabase()` once to initialize the `Cases`, `Answers`, `EventLog`, and `Questions` tabs. You can override the endpoint at build time with `VITE_APPS_SCRIPT_URL`.

/**
 * Noodle Brain Detective Agency (NBDA) — Google Apps Script Database Connector
 *
 * Connects the Noodle Brain web app (src/utils/webhookSync.ts) to a Google Sheets
 * database (Sheets-only, no Drive/image upload required) with four structured sheets:
 *   1. Cases     — 1 row per caseId with all user profile data, progress flags,
 *                  verdict, report scores, all 10 metrics, all 10 department scores,
 *                  awards, roasts, court charges, case logs, AND Q01..Q40 answers.
 *   2. Answers   — Normalized 1-row-per-answer table for filtering & pivot tables.
 *   3. EventLog  — Append-only audit log of every milestone sync event.
 *   4. Questions — Reference table of all 40 investigation questions.
 *
 * Deployment steps:
 *   1. Open your Google Sheet -> Extensions -> Apps Script (or https://script.google.com)
 *      and paste this file.
 *   2. If standalone (not attached to a Sheet), set SPREADSHEET_ID below or in
 *      Project Settings -> Script Properties (key: SPREADSHEET_ID).
 *   3. Run `setupDatabase` once in the editor (or `resetDatabase` if upgrading from
 *      an older sheet layout with test rows) to initialize columns & permissions.
 *   4. Click Deploy -> New deployment (or Manage deployments -> Edit -> New version):
 *        - Type: Web app
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   5. Use the `/exec` Web App URL (NOT `/dev`) in `VITE_APPS_SCRIPT_URL` or
 *      `DEFAULT_APPS_SCRIPT_URL` in src/utils/webhookSync.ts.
 */

var CONFIG = {
  // Leave empty when bound to a Google Sheet; otherwise paste your Sheet ID here
  // or set a Script Property named "SPREADSHEET_ID".
  SPREADSHEET_ID: '',
  SHEETS: {
    CASES: 'Cases',
    ANSWERS: 'Answers',
    EVENT_LOG: 'EventLog',
    QUESTIONS: 'Questions',
  },
  LOCK_TIMEOUT_MS: 20000,
  HEADER_BG: '#1e1b4b',
  HEADER_FG: '#ffffff',
};

var QUESTION_DEFINITIONS = [
  { id: 1, department: 'Intelligence Department', prompt: 'How many brain cells are currently online?' },
  { id: 2, department: 'Intelligence Department', prompt: 'If your brain were Wi-Fi, how strong would its signal be?' },
  { id: 3, department: 'Intelligence Department', prompt: 'How quickly do you understand a simple joke?' },
  { id: 4, department: 'Intelligence Department', prompt: 'What is your relationship with mathematics?' },
  { id: 5, department: 'Common Sense Department', prompt: 'What happens when someone asks you to use common sense?' },
  { id: 6, department: 'Common Sense Department', prompt: 'How many times do you forget why you entered a room?' },
  { id: 7, department: 'Common Sense Department', prompt: 'If common sense were money, how rich would you be?' },
  { id: 8, department: 'Common Sense Department', prompt: 'What would happen if you became the president?' },
  { id: 9, department: 'Laziness Department', prompt: 'How many hours can you sleep without interruption?' },
  { id: 10, department: 'Laziness Department', prompt: 'How many times do you say "I’ll do it tomorrow"?' },
  { id: 11, department: 'Laziness Department', prompt: 'If laziness were a profession, what would your designation be?' },
  { id: 12, department: 'Laziness Department', prompt: 'Who controls your daily schedule: you or your bed?' },
  { id: 13, department: 'Food Addiction Department', prompt: 'What is more important: food, money, or sleep?' },
  { id: 14, department: 'Food Addiction Department', prompt: 'If noodles disappeared, how would you survive?' },
  { id: 15, department: 'Food Addiction Department', prompt: 'How would you react if your friend stole your food?' },
  { id: 16, department: 'Food Addiction Department', prompt: 'How do you behave when the food arrives?' },
  { id: 17, department: 'Friendship Loyalty Department', prompt: 'How good are you at keeping secrets?' },
  { id: 18, department: 'Friendship Loyalty Department', prompt: 'What happens when someone says "We need to talk"?' },
  { id: 19, department: 'Friendship Loyalty Department', prompt: 'What is your greatest contribution to society?' },
  { id: 20, department: 'Friendship Loyalty Department', prompt: 'What would your friends say about your intelligence?' },
  { id: 21, department: 'Mobile & Tech Addiction Department', prompt: 'How many times do you check your phone?' },
  { id: 22, department: 'Mobile & Tech Addiction Department', prompt: 'How long can you survive without the internet?' },
  { id: 23, department: 'Mobile & Tech Addiction Department', prompt: 'If your phone could talk, what would it complain about?' },
  { id: 24, department: 'Mobile & Tech Addiction Department', prompt: 'What happens when you open a textbook?' },
  { id: 25, department: 'Life Chaos & Drama Department', prompt: 'What is your biggest excuse?' },
  { id: 26, department: 'Life Chaos & Drama Department', prompt: 'What is your most famous excuse for being late?' },
  { id: 27, department: 'Life Chaos & Drama Department', prompt: 'What happens when your mother calls you?' },
  { id: 28, department: 'Life Chaos & Drama Department', prompt: 'How much time do you spend doing absolutely nothing?' },
  { id: 29, department: 'Secret Brain Activity Department', prompt: 'Can you make a decision without asking five people?' },
  { id: 30, department: 'Secret Brain Activity Department', prompt: 'If your brain had a loading screen, what would it display?' },
  { id: 31, department: 'Secret Brain Activity Department', prompt: 'If you became invisible, what would you do?' },
  { id: 32, department: 'Secret Brain Activity Department', prompt: 'What would your brain say about you?' },
  { id: 33, department: 'Embarrassing Moments Department', prompt: 'What is your most useless talent?' },
  { id: 34, department: 'Embarrassing Moments Department', prompt: 'If your life were a movie, what would its title be?' },
  { id: 35, department: 'Embarrassing Moments Department', prompt: 'If you were a superhero, what would your useless power be?' },
  { id: 36, department: 'Embarrassing Moments Department', prompt: 'How often do you make unnecessary mistakes?' },
  { id: 37, department: 'Final Roast Judgment Department', prompt: 'What is your biggest achievement in life?' },
  { id: 38, department: 'Final Roast Judgment Department', prompt: 'What is your biggest weakness?' },
  { id: 39, department: 'Final Roast Judgment Department', prompt: 'If you had to describe yourself using one noodle, which would it be?' },
  { id: 40, department: 'Final Roast Judgment Department', prompt: 'Are you ready to accept the final investigation report?' },
];

function formatQuestionHeader_(q) {
  var num = q.id < 10 ? '0' + q.id : String(q.id);
  return 'Q' + num + ': ' + q.prompt;
}

var BASE_CASES_HEADERS = [
  'caseId',
  'lastEvent',
  'createdAt',
  'updatedAt',
  'submittedAt',
  'registeredAt',
  'stage',
  'name',
  'nickname',
  'selectedMascot',
  'birthdayMessage',
  'customJoke',
  'answeredCount',
  'totalQuestions',
  'completionPct',
  'scannerCompleted',
  'courtDecision',
  'birthdayUnlocked',
  'easterEggFound',
  'verdictTitle',
  'verdictSummary',
  'brainConnectionPct',
  'commonSenseStatus',
  'thinkingSpeedLabel',
  'foodObsessionPct',
  'sleepModeLabel',
  'excuseLevelLabel',
  'friendshipLevelPct',
  'foodSharingPct',
  'secretKeepingLabel',
  'groupChatScore',
  'comedyRating',
  'metric_brainPower',
  'metric_commonSense',
  'metric_laziness',
  'metric_foodObsession',
  'metric_friendship',
  'metric_techAddiction',
  'metric_excuses',
  'metric_overthinking',
  'metric_embarrassment',
  'metric_comedy',
  'dept01_intelligence',
  'dept02_commonSense',
  'dept03_laziness',
  'dept04_foodAddiction',
  'dept05_friendshipLoyalty',
  'dept06_techAddiction',
  'dept07_lifeChaos',
  'dept08_secretBrain',
  'dept09_embarrassment',
  'dept10_finalRoast',
  'awards',
  'customRoasts',
  'generatedRoasts',
  'courtCharges',
  'logsCount',
];

var QUESTION_HEADERS = QUESTION_DEFINITIONS.map(formatQuestionHeader_);

var CASES_HEADERS = BASE_CASES_HEADERS
  .concat(QUESTION_HEADERS)
  .concat(['answersJson', 'caseLogsJson']);

var ANSWERS_HEADERS = [
  'caseId',
  'name',
  'nickname',
  'submittedAt',
  'questionId',
  'departmentId',
  'departmentName',
  'question',
  'optionLabel',
  'answerText',
  'formattedAnswer',
];

var EVENT_LOG_HEADERS = [
  'loggedAt',
  'submittedAt',
  'event',
  'caseId',
  'name',
  'stage',
  'answeredCount',
  'courtDecision',
  'comedyRating',
  'payloadJson',
];

var QUESTIONS_HEADERS = [
  'questionId',
  'columnHeader',
  'departmentName',
  'prompt',
];

/**
 * Run once manually from the Apps Script editor to initialize all sheets & columns.
 */
function setupDatabase() {
  var ss = getDatabaseSpreadsheet_();
  var casesSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.CASES, CASES_HEADERS);
  casesSheet.setFrozenColumns(1);

  ensureSheetWithHeaders_(ss, CONFIG.SHEETS.ANSWERS, ANSWERS_HEADERS);
  ensureSheetWithHeaders_(ss, CONFIG.SHEETS.EVENT_LOG, EVENT_LOG_HEADERS);

  var questionsSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.QUESTIONS, QUESTIONS_HEADERS);
  populateQuestionsReferenceSheet_(questionsSheet);

  Logger.log('Database initialized: ' + ss.getUrl());
  return {
    spreadsheetUrl: ss.getUrl(),
    casesColumns: CASES_HEADERS.length,
  };
}

/**
 * Optional helper: clears all 4 sheets and rebuilds the latest column schema.
 * Useful only if you want to wipe old test rows after changing columns.
 */
function resetDatabase() {
  var ss = getDatabaseSpreadsheet_();
  var sheetNames = [
    CONFIG.SHEETS.CASES,
    CONFIG.SHEETS.ANSWERS,
    CONFIG.SHEETS.EVENT_LOG,
    CONFIG.SHEETS.QUESTIONS,
  ];
  for (var i = 0; i < sheetNames.length; i++) {
    var sheet = ss.getSheetByName(sheetNames[i]);
    if (sheet) {
      sheet.clear();
    }
  }
  return setupDatabase();
}

/**
 * Handles POST requests from submitToAppsScript() in src/utils/webhookSync.ts.
 * Expects JSON in e.postData.contents (sent with Content-Type: text/plain;charset=utf-8).
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(CONFIG.LOCK_TIMEOUT_MS);

    var payload = parseIncomingPayload_(e);
    if (!payload || typeof payload !== 'object') {
      return jsonResponse_({
        ok: false,
        error: 'Invalid or empty JSON payload.',
      });
    }

    var caseId = String(payload.caseId || '').trim();
    if (!caseId) {
      return jsonResponse_({
        ok: false,
        error: 'Missing required field: caseId.',
      });
    }

    var nowIso = new Date().toISOString();
    var ss = getDatabaseSpreadsheet_();

    var casesSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.CASES, CASES_HEADERS);
    casesSheet.setFrozenColumns(1);
    var answersSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.ANSWERS, ANSWERS_HEADERS);
    var logSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.EVENT_LOG, EVENT_LOG_HEADERS);
    var questionsSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.QUESTIONS, QUESTIONS_HEADERS);
    if (questionsSheet.getLastRow() <= 1) {
      populateQuestionsReferenceSheet_(questionsSheet);
    }

    var rowNumber = upsertCaseRow_(casesSheet, payload, nowIso);
    var answersSynced = syncAnswersForCase_(answersSheet, payload);
    appendEventLog_(logSheet, payload, nowIso);

    return jsonResponse_({
      ok: true,
      caseId: caseId,
      event: String(payload.event || 'unknown'),
      caseRow: rowNumber,
      answersSynced: answersSynced,
      updatedAt: nowIso,
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  } finally {
    try {
      lock.releaseLock();
    } catch (_ignored) {
      // Lock was not acquired; nothing to release.
    }
  }
}

/**
 * Handles GET requests for health checks or reading stored records.
 *
 * Supported query params:
 *   - action=health (default when no params) -> DB status and row counts
 *   - action=list&limit=100                 -> Latest cases from the Cases sheet
 *   - action=case&caseId=NBDA-...           -> Single case + its answers
 *   - key=...                               -> Required only if Script Property READ_API_KEY is set
 */
function doGet(e) {
  try {
    var params = (e && e.parameter) || {};
    var requiredKey = getScriptProperty_('READ_API_KEY');
    if (requiredKey && params.key !== requiredKey) {
      return jsonResponse_({
        ok: false,
        error: 'Unauthorized: invalid or missing API key.',
      });
    }

    var action = String(params.action || (params.caseId ? 'case' : 'health')).toLowerCase();
    var ss = getDatabaseSpreadsheet_();
    var casesSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.CASES, CASES_HEADERS);
    var answersSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.ANSWERS, ANSWERS_HEADERS);
    var logSheet = ensureSheetWithHeaders_(ss, CONFIG.SHEETS.EVENT_LOG, EVENT_LOG_HEADERS);

    if (action === 'health') {
      return jsonResponse_({
        ok: true,
        service: 'Noodle Brain Apps Script Database',
        spreadsheetName: ss.getName(),
        casesColumns: CASES_HEADERS.length,
        counts: {
          cases: Math.max(0, casesSheet.getLastRow() - 1),
          answers: Math.max(0, answersSheet.getLastRow() - 1),
          events: Math.max(0, logSheet.getLastRow() - 1),
        },
        timestamp: new Date().toISOString(),
      });
    }

    if (action === 'list') {
      var limit = Math.min(Math.max(parseInt(params.limit, 10) || 100, 1), 500);
      var records = readSheetObjects_(casesSheet, CASES_HEADERS);
      var sliced = records.slice(-limit).reverse();
      return jsonResponse_({
        ok: true,
        total: records.length,
        count: sliced.length,
        cases: sliced,
      });
    }

    if (action === 'case') {
      var targetCaseId = String(params.caseId || '').trim();
      if (!targetCaseId) {
        return jsonResponse_({ ok: false, error: 'Missing caseId parameter.' });
      }
      var allCases = readSheetObjects_(casesSheet, CASES_HEADERS);
      var match = null;
      for (var i = 0; i < allCases.length; i++) {
        if (String(allCases[i].caseId) === targetCaseId) {
          match = allCases[i];
          break;
        }
      }
      if (!match) {
        return jsonResponse_({ ok: false, error: 'Case not found.', caseId: targetCaseId });
      }
      var allAnswers = readSheetObjects_(answersSheet, ANSWERS_HEADERS);
      var caseAnswers = [];
      for (var j = 0; j < allAnswers.length; j++) {
        if (String(allAnswers[j].caseId) === targetCaseId) {
          caseAnswers.push(allAnswers[j]);
        }
      }
      return jsonResponse_({
        ok: true,
        record: match,
        answers: caseAnswers,
      });
    }

    return jsonResponse_({
      ok: false,
      error: 'Unknown action. Use health, list, or case.',
    });
  } catch (err) {
    return jsonResponse_({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

/* -------------------------------------------------------------------------- */
/* Internal Database Helpers                                                  */
/* -------------------------------------------------------------------------- */

function getDatabaseSpreadsheet_() {
  var active = SpreadsheetApp.getActiveSpreadsheet();
  if (active) {
    return active;
  }

  var configuredId = CONFIG.SPREADSHEET_ID || getScriptProperty_('SPREADSHEET_ID');
  if (configuredId) {
    return SpreadsheetApp.openById(configuredId);
  }

  var autoCreatedId = getScriptProperty_('AUTO_SPREADSHEET_ID');
  if (autoCreatedId) {
    return SpreadsheetApp.openById(autoCreatedId);
  }

  var created = SpreadsheetApp.create('Noodle Brain Investigation Database');
  PropertiesService.getScriptProperties().setProperty('AUTO_SPREADSHEET_ID', created.getId());
  return created;
}

function getScriptProperty_(key) {
  try {
    return PropertiesService.getScriptProperties().getProperty(key) || '';
  } catch (_err) {
    return '';
  }
}

function colIndex_(headers, columnName) {
  var idx = headers.indexOf(columnName);
  if (idx === -1) {
    throw new Error('Column not found in headers: ' + columnName);
  }
  return idx + 1;
}

function ensureSheetWithHeaders_(ss, sheetName, headers) {
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  var lastRow = sheet.getLastRow();
  if (lastRow === 0) {
    writeHeaderRow_(sheet, headers);
    return sheet;
  }

  // Auto-upgrade header-only sheets if columns changed.
  if (lastRow === 1) {
    var existingWidth = sheet.getLastColumn();
    var existingHeaders = existingWidth > 0
      ? sheet.getRange(1, 1, 1, existingWidth).getValues()[0]
      : [];
    var needsUpdate = existingHeaders.length !== headers.length;
    if (!needsUpdate) {
      for (var i = 0; i < headers.length; i++) {
        if (String(existingHeaders[i]) !== headers[i]) {
          needsUpdate = true;
          break;
        }
      }
    }
    if (needsUpdate) {
      sheet.getRange(1, 1, 1, Math.max(existingWidth, headers.length)).clearContent();
      writeHeaderRow_(sheet, headers);
    }
  }

  return sheet;
}

function writeHeaderRow_(sheet, headers) {
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setFontWeight('bold')
    .setBackground(CONFIG.HEADER_BG)
    .setFontColor(CONFIG.HEADER_FG)
    .setWrap(true)
    .setVerticalAlignment('middle');
  sheet.setFrozenRows(1);
}

function populateQuestionsReferenceSheet_(sheet) {
  var rows = QUESTION_DEFINITIONS.map(function (q) {
    return [q.id, formatQuestionHeader_(q), q.department, q.prompt];
  });
  if (sheet.getLastRow() > 1) {
    sheet.getRange(2, 1, sheet.getLastRow() - 1, QUESTIONS_HEADERS.length).clearContent();
  }
  sheet.getRange(2, 1, rows.length, QUESTIONS_HEADERS.length).setValues(rows);
}

function parseIncomingPayload_(e) {
  if (!e) return null;

  if (e.postData && e.postData.contents) {
    return JSON.parse(e.postData.contents);
  }

  if (e.parameter && e.parameter.payload) {
    return JSON.parse(e.parameter.payload);
  }

  return null;
}

function upsertCaseRow_(sheet, payload, nowIso) {
  var caseId = String(payload.caseId || '').trim();
  var lastRow = sheet.getLastRow();
  var existingRow = -1;
  var existingValues = null;

  var createdCol = colIndex_(CASES_HEADERS, 'createdAt');
  var existingWidth = Math.min(sheet.getLastColumn(), CASES_HEADERS.length);

  if (lastRow > 1) {
    var idValues = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < idValues.length; i++) {
      if (String(idValues[i][0]).trim() === caseId) {
        existingRow = i + 2;
        existingValues = sheet.getRange(existingRow, 1, 1, existingWidth).getValues()[0];
        break;
      }
    }
  }

  var existingCreatedAt = nowIso;
  if (existingValues && existingValues.length >= createdCol) {
    var rawCreated = existingValues[createdCol - 1];
    if (rawCreated instanceof Date) {
      existingCreatedAt = rawCreated.toISOString();
    } else if (rawCreated) {
      existingCreatedAt = String(rawCreated);
    }
  }

  var awardsList = Array.isArray(payload.awards) ? payload.awards : [];
  var customRoastsList = Array.isArray(payload.customRoasts) ? payload.customRoasts : [];
  var generatedRoastsList = Array.isArray(payload.generatedRoasts) ? payload.generatedRoasts : [];
  var courtChargesList = Array.isArray(payload.courtCharges) ? payload.courtCharges : [];
  var caseLogsList = Array.isArray(payload.caseLogs) ? payload.caseLogs : [];
  var answersList = Array.isArray(payload.answers) ? payload.answers : [];
  var metrics = payload.metrics && typeof payload.metrics === 'object' ? payload.metrics : {};
  var deptScores =
    payload.departmentScores && typeof payload.departmentScores === 'object'
      ? payload.departmentScores
      : {};

  var answeredCount = toNumberOrZero_(payload.answeredCount);
  var totalQuestions = toNumberOrZero_(payload.totalQuestions) || QUESTION_DEFINITIONS.length;
  var completionPct = totalQuestions > 0 ? Math.round((answeredCount / totalQuestions) * 100) : 0;

  // Build map questionId -> "[A] Answer text"
  var answerByQid = {};
  for (var a = 0; a < answersList.length; a++) {
    var ans = answersList[a];
    if (ans && ans.questionId != null) {
      var labelPrefix = ans.optionLabel ? '[' + ans.optionLabel + '] ' : '';
      answerByQid[Number(ans.questionId)] = labelPrefix + String(ans.answerText || '');
    }
  }

  var questionCells = [];
  var firstQuestionColZeroBased = BASE_CASES_HEADERS.length;
  for (var q = 0; q < QUESTION_DEFINITIONS.length; q++) {
    var qId = QUESTION_DEFINITIONS[q].id;
    var val = answerByQid[qId];
    if (val !== undefined) {
      questionCells.push(sanitizeCell_(val));
    } else if (
      existingValues &&
      answersList.length === 0 &&
      existingValues.length > firstQuestionColZeroBased + q
    ) {
      questionCells.push(existingValues[firstQuestionColZeroBased + q] || '');
    } else {
      questionCells.push('');
    }
  }

  var answersJsonStr = clampCellText_(JSON.stringify(answersList));
  var caseLogsJsonStr = clampCellText_(JSON.stringify(caseLogsList));

  var baseCells = [
    sanitizeCell_(caseId),
    sanitizeCell_(payload.event || ''),
    sanitizeCell_(existingCreatedAt),
    sanitizeCell_(nowIso),
    sanitizeCell_(payload.submittedAt || nowIso),
    sanitizeCell_(payload.registeredAt || ''),
    sanitizeCell_(payload.stage || ''),
    sanitizeCell_(payload.name || ''),
    sanitizeCell_(payload.nickname || ''),
    sanitizeCell_(payload.selectedMascot || ''),
    sanitizeCell_(payload.birthdayMessage || ''),
    sanitizeCell_(payload.customJoke || ''),
    answeredCount,
    totalQuestions,
    completionPct,
    Boolean(payload.scannerCompleted),
    sanitizeCell_(payload.courtDecision || 'pending'),
    Boolean(payload.birthdayUnlocked),
    Boolean(payload.easterEggFound),
    sanitizeCell_(payload.verdictTitle || ''),
    sanitizeCell_(payload.verdictSummary || ''),
    toNumberOrZero_(payload.brainConnectionPct),
    sanitizeCell_(payload.commonSenseStatus || ''),
    sanitizeCell_(payload.thinkingSpeedLabel || ''),
    toNumberOrZero_(payload.foodObsessionPct),
    sanitizeCell_(payload.sleepModeLabel || ''),
    sanitizeCell_(payload.excuseLevelLabel || ''),
    toNumberOrZero_(payload.friendshipLevelPct),
    toNumberOrZero_(payload.foodSharingPct),
    sanitizeCell_(payload.secretKeepingLabel || ''),
    toNumberOrZero_(payload.groupChatScore),
    toNumberOrZero_(payload.comedyRating),
    toNumberOrZero_(metrics.brainPower),
    toNumberOrZero_(metrics.commonSense),
    toNumberOrZero_(metrics.laziness),
    toNumberOrZero_(metrics.foodObsession),
    toNumberOrZero_(metrics.friendship),
    toNumberOrZero_(metrics.techAddiction),
    toNumberOrZero_(metrics.excuses),
    toNumberOrZero_(metrics.overthinking),
    toNumberOrZero_(metrics.embarrassment),
    toNumberOrZero_(metrics.comedy),
    toNumberOrZero_(deptScores[1] !== undefined ? deptScores[1] : deptScores['1']),
    toNumberOrZero_(deptScores[2] !== undefined ? deptScores[2] : deptScores['2']),
    toNumberOrZero_(deptScores[3] !== undefined ? deptScores[3] : deptScores['3']),
    toNumberOrZero_(deptScores[4] !== undefined ? deptScores[4] : deptScores['4']),
    toNumberOrZero_(deptScores[5] !== undefined ? deptScores[5] : deptScores['5']),
    toNumberOrZero_(deptScores[6] !== undefined ? deptScores[6] : deptScores['6']),
    toNumberOrZero_(deptScores[7] !== undefined ? deptScores[7] : deptScores['7']),
    toNumberOrZero_(deptScores[8] !== undefined ? deptScores[8] : deptScores['8']),
    toNumberOrZero_(deptScores[9] !== undefined ? deptScores[9] : deptScores['9']),
    toNumberOrZero_(deptScores[10] !== undefined ? deptScores[10] : deptScores['10']),
    sanitizeCell_(awardsList.join(' | ')),
    sanitizeCell_(customRoastsList.join(' | ')),
    sanitizeCell_(generatedRoastsList.join(' | ')),
    sanitizeCell_(courtChargesList.join(' | ')),
    caseLogsList.length,
  ];

  var rowValues = baseCells.concat(questionCells).concat([answersJsonStr, caseLogsJsonStr]);

  if (existingRow !== -1) {
    sheet.getRange(existingRow, 1, 1, rowValues.length).setValues([rowValues]);
    return existingRow;
  }

  sheet.appendRow(rowValues);
  return sheet.getLastRow();
}

function syncAnswersForCase_(sheet, payload) {
  var answers = Array.isArray(payload.answers) ? payload.answers : [];
  if (answers.length === 0) {
    return 0;
  }

  var caseId = String(payload.caseId || '').trim();
  var name = String(payload.name || '');
  var nickname = String(payload.nickname || '');
  var submittedAt = String(payload.submittedAt || new Date().toISOString());

  var deptByQid = {};
  for (var q = 0; q < QUESTION_DEFINITIONS.length; q++) {
    deptByQid[QUESTION_DEFINITIONS[q].id] = QUESTION_DEFINITIONS[q].department;
  }

  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    var allRows = sheet.getRange(2, 1, lastRow - 1, ANSWERS_HEADERS.length).getValues();
    var keptRows = [];
    var removedAny = false;

    for (var i = 0; i < allRows.length; i++) {
      if (String(allRows[i][0]).trim() === caseId) {
        removedAny = true;
      } else {
        keptRows.push(allRows[i]);
      }
    }

    if (removedAny) {
      sheet.getRange(2, 1, lastRow - 1, ANSWERS_HEADERS.length).clearContent();
      if (keptRows.length > 0) {
        sheet.getRange(2, 1, keptRows.length, ANSWERS_HEADERS.length).setValues(keptRows);
      }
    }
  }

  var newRows = [];
  for (var j = 0; j < answers.length; j++) {
    var item = answers[j] || {};
    var qid = toNumberOrZero_(item.questionId);
    var label = String(item.optionLabel || '');
    var answerText = String(item.answerText || '');
    var formatted = (label ? '[' + label + '] ' : '') + answerText;

    newRows.push([
      sanitizeCell_(caseId),
      sanitizeCell_(name),
      sanitizeCell_(nickname),
      sanitizeCell_(submittedAt),
      qid,
      toNumberOrZero_(item.departmentId),
      sanitizeCell_(item.departmentName || deptByQid[qid] || ''),
      sanitizeCell_(item.question || ''),
      sanitizeCell_(label),
      sanitizeCell_(answerText),
      sanitizeCell_(formatted),
    ]);
  }

  var startRow = sheet.getLastRow() + 1;
  sheet.getRange(startRow, 1, newRows.length, ANSWERS_HEADERS.length).setValues(newRows);
  return newRows.length;
}

function appendEventLog_(sheet, payload, nowIso) {
  var row = [
    sanitizeCell_(nowIso),
    sanitizeCell_(payload.submittedAt || nowIso),
    sanitizeCell_(payload.event || ''),
    sanitizeCell_(payload.caseId || ''),
    sanitizeCell_(payload.name || ''),
    sanitizeCell_(payload.stage || ''),
    toNumberOrZero_(payload.answeredCount),
    sanitizeCell_(payload.courtDecision || 'pending'),
    toNumberOrZero_(payload.comedyRating),
    clampCellText_(JSON.stringify(payload)),
  ];
  sheet.appendRow(row);
}

function readSheetObjects_(sheet, headers) {
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) {
    return [];
  }
  var colCount = Math.min(sheet.getLastColumn(), headers.length);
  var values = sheet.getRange(2, 1, lastRow - 1, colCount).getValues();
  var result = [];
  for (var i = 0; i < values.length; i++) {
    var obj = {};
    for (var col = 0; col < colCount; col++) {
      obj[headers[col]] = values[i][col];
    }
    result.push(obj);
  }
  return result;
}

function clampCellText_(str) {
  if (str.length > 49000) {
    return str.slice(0, 49000) + '...(truncated)';
  }
  return str;
}

function sanitizeCell_(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'number' || typeof value === 'boolean') return value;
  var str = String(value);
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function toNumberOrZero_(value) {
  var n = Number(value);
  return isNaN(n) ? 0 : n;
}

function jsonResponse_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

import assert from 'node:assert/strict';
import test from 'node:test';
import {
  analyzeVideoFramePresence,
  BODY_SCAN_STAGES,
  buildScannerDashboardMetrics,
  convertMediaPipeLandmarksToPose,
  getActiveScanStage,
  getCompletedStages,
} from './bodyScanner';
import { calculateInvestigationScores } from './scoring';

test('BODY_SCAN_STAGES defines all 6 required stages and funny results', () => {
  assert.equal(BODY_SCAN_STAGES.length, 6);
  assert.equal(BODY_SCAN_STAGES[0].title, 'HEAD SCAN');
  assert.equal(BODY_SCAN_STAGES[0].funnyResult, 'Common sense signal not found.');
  assert.equal(BODY_SCAN_STAGES[1].title, 'UPPER BODY SCAN');
  assert.equal(BODY_SCAN_STAGES[2].title, 'ARM SCAN');
  assert.equal(BODY_SCAN_STAGES[3].title, 'TORSO SCAN');
  assert.equal(BODY_SCAN_STAGES[4].title, 'LOWER BODY SCAN');
  assert.equal(BODY_SCAN_STAGES[5].title, 'FINAL FULL-BODY SCAN');
  assert.equal(BODY_SCAN_STAGES[5].funnyResult, 'Certified Bro Disaster.');
});

test('getActiveScanStage and getCompletedStages map progress percentages accurately', () => {
  assert.equal(getActiveScanStage(0).title, 'HEAD SCAN');
  assert.equal(getActiveScanStage(25).title, 'UPPER BODY SCAN');
  assert.equal(getActiveScanStage(40).title, 'ARM SCAN');
  assert.equal(getActiveScanStage(60).title, 'TORSO SCAN');
  assert.equal(getActiveScanStage(75).title, 'LOWER BODY SCAN');
  assert.equal(getActiveScanStage(92).title, 'FINAL FULL-BODY SCAN');
  assert.equal(getCompletedStages(0).length, 0);
  assert.equal(getCompletedStages(52).length, 3);
  assert.equal(getCompletedStages(100).length, 6);
});

test('buildScannerDashboardMetrics returns all 7 required trait scores', () => {
  const scores = calculateInvestigationScores({});
  const metrics = buildScannerDashboardMetrics(scores, 100, 'done');
  const labels = metrics.map((m) => m.label);
  assert.deepEqual(labels, [
    'Brain connection',
    'Common sense',
    'Gaming confidence',
    'Food obsession',
    'Sleep mode',
    'Excuse generation',
    'Attitude',
  ]);
  assert.ok(metrics.every((m) => m.currentPct > 0));
});

test('convertMediaPipeLandmarksToPose maps 33 landmarks and mirrors X coordinate', () => {
  const fakeLandmarks = Array.from({ length: 33 }, (_, i) => ({
    x: 0.4,
    y: 0.2 + i * 0.02,
    visibility: 0.9,
  }));
  const pose = convertMediaPipeLandmarksToPose(fakeLandmarks, true);
  assert.ok(pose);
  assert.equal(pose.detected, true);
  assert.equal(pose.source, 'mediapipe');
  assert.ok(Math.abs(pose.joints.head.x - 0.6) < 0.01);
});

test('analyzeVideoFramePresence rejects blank/covered frames and detects patterned subject frames', () => {
  const blankFrame = new Uint8ClampedArray(32 * 24 * 4);
  const emptyResult = analyzeVideoFramePresence(blankFrame, 32, 24);
  assert.equal(emptyResult.detected, false);

  const subjectFrame = new Uint8ClampedArray(32 * 24 * 4);
  for (let y = 0; y < 24; y++) {
    for (let x = 0; x < 32; x++) {
      const idx = (y * 32 + x) * 4;
      const inCenter = x >= 10 && x <= 22 && y >= 4 && y <= 20;
      subjectFrame[idx] = inCenter ? 225 : 35;
      subjectFrame[idx + 1] = inCenter ? 175 : 35;
      subjectFrame[idx + 2] = inCenter ? 145 : 40;
      subjectFrame[idx + 3] = 255;
    }
  }
  const detectedResult = analyzeVideoFramePresence(subjectFrame, 32, 24);
  assert.equal(detectedResult.detected, true);
  assert.ok(detectedResult.confidence >= 60);
});

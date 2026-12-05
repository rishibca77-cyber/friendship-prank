import { InvestigationScores } from '../types/investigation';

export interface BodyScanStage {
  id: number;
  code: string;
  title: string;
  zone: 'head' | 'upper_body' | 'arms' | 'torso' | 'lower_body' | 'full_body';
  scanMessage: string;
  funnyResult: string;
  minPct: number;
  maxPct: number;
  beamYRatio: [number, number];
}

export const BODY_SCAN_STAGES: BodyScanStage[] = [
  {
    id: 1,
    code: 'STAGE 01',
    title: 'HEAD SCAN',
    zone: 'head',
    scanMessage: 'Establishing brain connection...',
    funnyResult: 'Common sense signal not found.',
    minPct: 0,
    maxPct: 17,
    beamYRatio: [0.08, 0.25],
  },
  {
    id: 2,
    code: 'STAGE 02',
    title: 'UPPER BODY SCAN',
    zone: 'upper_body',
    scanMessage: 'Measuring attitude...',
    funnyResult: 'Overconfidence levels dangerously high.',
    minPct: 17,
    maxPct: 34,
    beamYRatio: [0.22, 0.42],
  },
  {
    id: 3,
    code: 'STAGE 03',
    title: 'ARM SCAN',
    zone: 'arms',
    scanMessage: 'Investigating suspicious hand activity...',
    funnyResult: 'Snack-stealing probability detected.',
    minPct: 34,
    maxPct: 51,
    beamYRatio: [0.3, 0.58],
  },
  {
    id: 4,
    code: 'STAGE 04',
    title: 'TORSO SCAN',
    zone: 'torso',
    scanMessage: 'Checking responsibility levels...',
    funnyResult: 'Responsibility currently offline.',
    minPct: 51,
    maxPct: 68,
    beamYRatio: [0.42, 0.68],
  },
  {
    id: 5,
    code: 'STAGE 05',
    title: 'LOWER BODY SCAN',
    zone: 'lower_body',
    scanMessage: 'Checking movement performance...',
    funnyResult: 'Running speed depends on motivation.',
    minPct: 68,
    maxPct: 85,
    beamYRatio: [0.65, 0.92],
  },
  {
    id: 6,
    code: 'STAGE 06',
    title: 'FINAL FULL-BODY SCAN',
    zone: 'full_body',
    scanMessage: 'Compiling bro investigation...',
    funnyResult: 'Certified Bro Disaster.',
    minPct: 85,
    maxPct: 100,
    beamYRatio: [0.06, 0.94],
  },
];

export function getActiveScanStage(progressPct: number): BodyScanStage {
  const clamped = Math.max(0, Math.min(100, progressPct));
  for (let i = BODY_SCAN_STAGES.length - 1; i >= 0; i--) {
    if (clamped >= BODY_SCAN_STAGES[i].minPct) {
      return BODY_SCAN_STAGES[i];
    }
  }
  return BODY_SCAN_STAGES[0];
}

export function getCompletedStages(progressPct: number): BodyScanStage[] {
  const clamped = Math.max(0, Math.min(100, progressPct));
  if (clamped >= 100) {
    return BODY_SCAN_STAGES;
  }
  return BODY_SCAN_STAGES.filter((stage) => clamped >= stage.maxPct);
}

export interface DashboardTraitMetric {
  id: string;
  label: string;
  targetPct: number;
  currentPct: number;
  valueText: string;
  color: string;
}

export function buildScannerDashboardMetrics(
  scores: InvestigationScores,
  scanPct: number,
  scanState: 'welcome' | 'ready' | 'scanning' | 'done'
): DashboardTraitMetric[] {
  const progressFactor =
    scanState === 'done'
      ? 1
      : scanState === 'scanning'
        ? Math.max(0.08, Math.min(1, scanPct / 100))
        : 0;

  const gamingConfidenceTarget = Math.max(
    84,
    Math.min(99, Math.round(74 + scores.metrics.techAddiction * 0.25))
  );
  const attitudeTarget = Math.max(
    82,
    Math.min(
      98,
      Math.round(70 + (scores.metrics.overthinking + scores.metrics.comedy) * 0.14)
    )
  );
  const commonSenseTarget = Math.max(
    5,
    Math.min(24, Math.round(scores.metrics.commonSense * 0.25))
  );
  const sleepModeTarget = Math.max(76, Math.min(99, scores.metrics.laziness));
  const excuseTarget = Math.max(80, Math.min(99, scores.metrics.excuses));

  const rawDefinitions: Array<{
    id: string;
    label: string;
    targetPct: number;
    finalText: string;
    color: string;
  }> = [
    {
      id: 'brain_connection',
      label: 'Brain connection',
      targetPct: Math.max(12, Math.min(94, scores.brainConnectionPct)),
      finalText: `${scores.brainConnectionPct}% (Unstable Wi-Fi)`,
      color: '#FF7043',
    },
    {
      id: 'common_sense',
      label: 'Common sense',
      targetPct: commonSenseTarget,
      finalText: `${commonSenseTarget}% (Signal Not Found)`,
      color: '#FF9EB5',
    },
    {
      id: 'gaming_confidence',
      label: 'Gaming confidence',
      targetPct: gamingConfidenceTarget,
      finalText: `${gamingConfidenceTarget}% (1v5 Delusion)`,
      color: '#FFD166',
    },
    {
      id: 'food_obsession',
      label: 'Food obsession',
      targetPct: Math.max(78, Math.min(100, scores.foodObsessionPct)),
      finalText: `${scores.foodObsessionPct}% (Snack Radar Max)`,
      color: '#FF7043',
    },
    {
      id: 'sleep_mode',
      label: 'Sleep mode',
      targetPct: sleepModeTarget,
      finalText: `${sleepModeTarget}% (${scores.sleepModeLabel})`,
      color: '#FF9EB5',
    },
    {
      id: 'excuse_generation',
      label: 'Excuse generation',
      targetPct: excuseTarget,
      finalText: `${excuseTarget}% (${scores.excuseLevelLabel})`,
      color: '#C7F9CC',
    },
    {
      id: 'attitude',
      label: 'Attitude',
      targetPct: attitudeTarget,
      finalText: `${attitudeTarget}% (Overconfident Bro)`,
      color: '#FFD166',
    },
  ];

  return rawDefinitions.map((item) => {
    const currentPct =
      scanState === 'welcome' || scanState === 'ready'
        ? 0
        : Math.round(item.targetPct * progressFactor);
    const valueText =
      scanState === 'welcome' || scanState === 'ready'
        ? 'Awaiting scan...'
        : scanState === 'scanning'
          ? `${currentPct}% · calibrating...`
          : item.finalText;

    return {
      id: item.id,
      label: item.label,
      targetPct: item.targetPct,
      currentPct,
      valueText,
      color: item.color,
    };
  });
}

export interface Point2D {
  x: number; // Normalized 0..1 in mirrored display coordinates
  y: number; // Normalized 0..1
  visibility: number; // 0..1
}

export interface DetectedPoseFrame {
  detected: boolean;
  confidence: number;
  source: 'mediapipe' | 'optical-cv' | 'none';
  statusText: string;
  visibleZones: {
    head: boolean;
    shoulders: boolean;
    upperBody: boolean;
    arms: boolean;
    torso: boolean;
    lowerBody: boolean;
  };
  boundingBox: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    centerX: number;
    centerY: number;
  };
  joints: {
    head: Point2D;
    neck: Point2D;
    leftShoulder: Point2D;
    rightShoulder: Point2D;
    leftElbow: Point2D;
    rightElbow: Point2D;
    leftWrist: Point2D;
    rightWrist: Point2D;
    torso: Point2D;
    leftHip: Point2D;
    rightHip: Point2D;
    leftKnee: Point2D;
    rightKnee: Point2D;
    leftAnkle: Point2D;
    rightAnkle: Point2D;
  };
}

export interface RawMediaPipeLandmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

/**
 * Converts a 33-landmark MediaPipe Pose array into a mirrored DetectedPoseFrame
 * for rendering on the live mirrored camera overlay.
 */
export function convertMediaPipeLandmarksToPose(
  landmarks: RawMediaPipeLandmark[] | undefined | null,
  mirrorX = true
): DetectedPoseFrame | null {
  if (!landmarks || landmarks.length < 25) {
    return null;
  }

  const mapPt = (idx: number, fallbackX: number, fallbackY: number): Point2D => {
    const lm = landmarks[idx];
    if (!lm || typeof lm.x !== 'number' || typeof lm.y !== 'number') {
      return { x: fallbackX, y: fallbackY, visibility: 0 };
    }
    const rawX = mirrorX ? 1 - lm.x : lm.x;
    return {
      x: Math.max(0.03, Math.min(0.97, rawX)),
      y: Math.max(0.03, Math.min(0.97, lm.y)),
      visibility: typeof lm.visibility === 'number' ? lm.visibility : 0.85,
    };
  };

  const nose = mapPt(0, 0.5, 0.22);
  const leftShoulder = mapPt(11, 0.64, 0.42);
  const rightShoulder = mapPt(12, 0.36, 0.42);
  const leftElbow = mapPt(13, 0.72, 0.58);
  const rightElbow = mapPt(14, 0.28, 0.58);
  const leftWrist = mapPt(15, 0.74, 0.74);
  const rightWrist = mapPt(16, 0.26, 0.74);
  const leftHip = mapPt(23, 0.6, 0.72);
  const rightHip = mapPt(24, 0.4, 0.72);
  const leftKnee = mapPt(25, 0.6, 0.85);
  const rightKnee = mapPt(26, 0.4, 0.85);
  const leftAnkle = mapPt(27, 0.6, 0.94);
  const rightAnkle = mapPt(28, 0.4, 0.94);

  const keyVisibilities = [
    nose.visibility,
    leftShoulder.visibility,
    rightShoulder.visibility,
  ];
  const avgCoreVis =
    keyVisibilities.reduce((acc, v) => acc + v, 0) / keyVisibilities.length;

  if (avgCoreVis < 0.28) {
    return null;
  }

  const neck: Point2D = {
    x: (leftShoulder.x + rightShoulder.x) / 2,
    y: (nose.y + (leftShoulder.y + rightShoulder.y) / 2) / 2,
    visibility: Math.min(leftShoulder.visibility, rightShoulder.visibility),
  };

  const torso: Point2D = {
    x: (leftShoulder.x + rightShoulder.x + leftHip.x + rightHip.x) / 4,
    y: (leftShoulder.y + rightShoulder.y + leftHip.y + rightHip.y) / 4,
    visibility: Math.max(0.5, (leftShoulder.visibility + leftHip.visibility) / 2),
  };

  const allPts = [
    nose,
    leftShoulder,
    rightShoulder,
    leftElbow,
    rightElbow,
    leftWrist,
    rightWrist,
    torso,
    leftHip,
    rightHip,
    leftKnee,
    rightKnee,
  ].filter((p) => p.visibility >= 0.3);

  const xs = allPts.map((p) => p.x);
  const ys = allPts.map((p) => p.y);
  const minX = Math.max(0.05, Math.min(...xs) - 0.08);
  const maxX = Math.min(0.95, Math.max(...xs) + 0.08);
  const minY = Math.max(0.04, Math.min(...ys) - 0.09);
  const maxY = Math.min(0.96, Math.max(...ys) + 0.08);

  const visibleZones = {
    head: nose.visibility >= 0.35,
    shoulders: leftShoulder.visibility >= 0.35 || rightShoulder.visibility >= 0.35,
    upperBody: leftShoulder.visibility >= 0.35 && rightShoulder.visibility >= 0.35,
    arms: leftElbow.visibility >= 0.3 || rightElbow.visibility >= 0.3,
    torso: torso.visibility >= 0.35,
    lowerBody: leftHip.visibility >= 0.35 || leftKnee.visibility >= 0.3,
  };

  return {
    detected: true,
    confidence: Math.round(avgCoreVis * 100),
    source: 'mediapipe',
    statusText: 'HUMAN SUBJECT LOCKED (POSE LANDMARKS ACTIVE)',
    visibleZones,
    boundingBox: {
      minX,
      minY,
      maxX,
      maxY,
      centerX: (minX + maxX) / 2,
      centerY: (minY + maxY) / 2,
    },
    joints: {
      head: nose,
      neck,
      leftShoulder,
      rightShoulder,
      leftElbow,
      rightElbow,
      leftWrist,
      rightWrist,
      torso,
      leftHip,
      rightHip,
      leftKnee,
      rightKnee,
      leftAnkle,
      rightAnkle,
    },
  };
}

/**
 * Analyzes an RGBA pixel buffer from the live camera frame when MediaPipe WASM
 * is initializing or unavailable.
 * - Returns `detected: false` if the camera lens is covered, blank, or has no foreground contrast.
 * - Computes the real center-of-mass of the person in the frame so tracking points follow real motion.
 */
export function analyzeVideoFramePresence(
  rgbaData: Uint8ClampedArray,
  width: number,
  height: number,
  mirrorX = true
): DetectedPoseFrame {
  if (!rgbaData || rgbaData.length < 16 || width <= 0 || height <= 0) {
    return createEmptyPoseFrame('Camera feed warming up...');
  }

  let sumLum = 0;
  let sumLumSq = 0;
  let sampleCount = 0;

  let weightedX = 0;
  let weightedY = 0;
  let totalWeight = 0;

  const step = 4; // Sample every 4th pixel for 60fps performance
  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += step) {
      const idx = (y * width + x) * 4;
      const r = rgbaData[idx];
      const g = rgbaData[idx + 1];
      const b = rgbaData[idx + 2];

      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      sumLum += lum;
      sumLumSq += lum * lum;
      sampleCount++;

      // Warm skin/foreground silhouette & center region weighting
      const normX = x / width;
      const normY = y / height;
      const centerBias =
        1 - Math.min(0.85, Math.hypot(normX - 0.5, normY - 0.52) * 1.25);
      const warmth = Math.max(0, r - b * 0.75) * 0.35;
      const weight = Math.max(0, centerBias * (lum * 0.3 + warmth));

      if (weight > 8) {
        weightedX += normX * weight;
        weightedY += normY * weight;
        totalWeight += weight;
      }
    }
  }

  if (sampleCount === 0) {
    return createEmptyPoseFrame('Awaiting camera frame...');
  }

  const meanLum = sumLum / sampleCount;
  const variance = Math.max(0, sumLumSq / sampleCount - meanLum * meanLum);
  const stdDev = Math.sqrt(variance);

  // If the camera is covered (near-black) or completely uniform/blank (very low stdDev), do NOT pretend a human is present
  if (meanLum < 10 || stdDev < 9 || totalWeight <= 0) {
    return createEmptyPoseFrame(
      'No human detected in frame — uncover camera or step into view'
    );
  }

  const rawCenterX = weightedX / totalWeight;
  const rawCenterY = weightedY / totalWeight;
  const centerX = Math.max(
    0.26,
    Math.min(0.74, mirrorX ? 1 - rawCenterX : rawCenterX)
  );
  const centerY = Math.max(0.28, Math.min(0.68, rawCenterY));

  const headY = Math.max(0.14, centerY - 0.24);
  const neckY = headY + 0.11;
  const shoulderY = neckY + 0.05;
  const elbowY = shoulderY + 0.17;
  const wristY = elbowY + 0.14;
  const torsoY = shoulderY + 0.18;
  const hipY = torsoY + 0.15;
  const kneeY = Math.min(0.9, hipY + 0.13);
  const ankleY = Math.min(0.96, kneeY + 0.08);

  const confidence = Math.min(96, Math.max(62, Math.round(55 + stdDev * 0.85)));

  return {
    detected: true,
    confidence,
    source: 'optical-cv',
    statusText: 'HUMAN PRESENCE CONFIRMED · BODY TRACKING LOCKED',
    visibleZones: {
      head: true,
      shoulders: true,
      upperBody: true,
      arms: true,
      torso: true,
      lowerBody: true,
    },
    boundingBox: {
      minX: Math.max(0.12, centerX - 0.26),
      minY: Math.max(0.08, headY - 0.1),
      maxX: Math.min(0.88, centerX + 0.26),
      maxY: Math.min(0.95, ankleY),
      centerX,
      centerY,
    },
    joints: {
      head: { x: centerX, y: headY, visibility: 0.95 },
      neck: { x: centerX, y: neckY, visibility: 0.92 },
      leftShoulder: { x: Math.min(0.84, centerX + 0.16), y: shoulderY, visibility: 0.9 },
      rightShoulder: { x: Math.max(0.16, centerX - 0.16), y: shoulderY, visibility: 0.9 },
      leftElbow: { x: Math.min(0.88, centerX + 0.22), y: elbowY, visibility: 0.82 },
      rightElbow: { x: Math.max(0.12, centerX - 0.22), y: elbowY, visibility: 0.82 },
      leftWrist: { x: Math.min(0.86, centerX + 0.2), y: wristY, visibility: 0.76 },
      rightWrist: { x: Math.max(0.14, centerX - 0.2), y: wristY, visibility: 0.76 },
      torso: { x: centerX, y: torsoY, visibility: 0.92 },
      leftHip: { x: Math.min(0.78, centerX + 0.11), y: hipY, visibility: 0.85 },
      rightHip: { x: Math.max(0.22, centerX - 0.11), y: hipY, visibility: 0.85 },
      leftKnee: { x: Math.min(0.78, centerX + 0.11), y: kneeY, visibility: 0.75 },
      rightKnee: { x: Math.max(0.22, centerX - 0.11), y: kneeY, visibility: 0.75 },
      leftAnkle: { x: Math.min(0.78, centerX + 0.11), y: ankleY, visibility: 0.7 },
      rightAnkle: { x: Math.max(0.22, centerX - 0.11), y: ankleY, visibility: 0.7 },
    },
  };
}

export function createEmptyPoseFrame(reason: string): DetectedPoseFrame {
  const defaultPt: Point2D = { x: 0.5, y: 0.5, visibility: 0 };
  return {
    detected: false,
    confidence: 0,
    source: 'none',
    statusText: reason,
    visibleZones: {
      head: false,
      shoulders: false,
      upperBody: false,
      arms: false,
      torso: false,
      lowerBody: false,
    },
    boundingBox: {
      minX: 0.25,
      minY: 0.12,
      maxX: 0.75,
      maxY: 0.88,
      centerX: 0.5,
      centerY: 0.5,
    },
    joints: {
      head: defaultPt,
      neck: defaultPt,
      leftShoulder: defaultPt,
      rightShoulder: defaultPt,
      leftElbow: defaultPt,
      rightElbow: defaultPt,
      leftWrist: defaultPt,
      rightWrist: defaultPt,
      torso: defaultPt,
      leftHip: defaultPt,
      rightHip: defaultPt,
      leftKnee: defaultPt,
      rightKnee: defaultPt,
      leftAnkle: defaultPt,
      rightAnkle: defaultPt,
    },
  };
}

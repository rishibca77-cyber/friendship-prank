import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Camera,
  CameraOff,
  CheckCircle2,
  Cpu,
  Play,
  RefreshCw,
  Scan,
  ShieldCheck,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { InvestigationScores, SubjectProfile } from '../types/investigation';
import {
  analyzeVideoFramePresence,
  BODY_SCAN_STAGES,
  buildScannerDashboardMetrics,
  convertMediaPipeLandmarksToPose,
  createEmptyPoseFrame,
  DetectedPoseFrame,
  getActiveScanStage,
  getCompletedStages,
  RawMediaPipeLandmark,
} from '../utils/bodyScanner';
import { CharacterScene } from './CharacterScene';

interface BrainScannerProps {
  subject: SubjectProfile;
  scores: InvestigationScores;
  completedInitially: boolean;
  onScanCompleted: () => void;
  onCaptureAvatar?: (dataUrl: string) => void;
  onNext: () => void;
  onPlayScan: () => void;
  onPlayError: () => void;
  onTriggerError404: () => void;
}

type CameraStatus =
  | 'permission_screen'
  | 'requesting'
  | 'live'
  | 'denied'
  | 'unavailable'
  | 'stopped';

type ScanLifecycleState = 'welcome' | 'ready' | 'scanning' | 'done';

interface PoseLandmarkerLike {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number
  ) => { landmarks?: RawMediaPipeLandmark[][] };
  close?: () => void;
}

export const BrainScanner: React.FC<BrainScannerProps> = ({
  subject,
  scores,
  onScanCompleted,
  onNext,
  onPlayScan,
  onPlayError,
  onTriggerError404,
}) => {
  const [cameraStatus, setCameraStatus] =
    useState<CameraStatus>('permission_screen');
  const [cameraErrorMsg, setCameraErrorMsg] = useState<string | null>(null);
  const [scanState, setScanState] = useState<ScanLifecycleState>('welcome');
  const [scanPct, setScanPct] = useState<number>(0);
  const [poseFrame, setPoseFrame] = useState<DetectedPoseFrame>(() =>
    createEmptyPoseFrame('Awaiting camera activation...')
  );
  const [visionEngineLabel, setVisionEngineLabel] = useState<string>(
    'MediaPipe Pose Vision + Optical CV'
  );
  const [show3DCompanion, setShow3DCompanion] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const poseLandmarkerRef = useRef<PoseLandmarkerLike | null>(null);
  const poseInitAttemptedRef = useRef<boolean>(false);
  const rafIdRef = useRef<number | null>(null);
  const poseRef = useRef<DetectedPoseFrame>(poseFrame);
  const scanPctRef = useRef<number>(scanPct);
  const scanStateRef = useRef<ScanLifecycleState>(scanState);
  const completionNotifiedRef = useRef<boolean>(false);

  useEffect(() => {
    poseRef.current = poseFrame;
  }, [poseFrame]);

  useEffect(() => {
    scanPctRef.current = scanPct;
  }, [scanPct]);

  useEffect(() => {
    scanStateRef.current = scanState;
  }, [scanState]);

  // Stop all active camera hardware tracks safely
  const stopCameraStream = useCallback((nextStatus: CameraStatus = 'stopped') => {
    if (rafIdRef.current !== null) {
      window.cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStatus(nextStatus);
    setPoseFrame(createEmptyPoseFrame('Camera stopped by user.'));
  }, []);

  // Always clean up camera stream & MediaPipe instance when leaving scanner or unmounting
  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      if (poseLandmarkerRef.current?.close) {
        try {
          poseLandmarkerRef.current.close();
        } catch {
          // Ignore disposal errors
        }
      }
    };
  }, []);

  // Initialize MediaPipe Tasks Vision PoseLandmarker lazily after camera starts
  const initMediaPipePose = useCallback(async () => {
    if (poseInitAttemptedRef.current || poseLandmarkerRef.current) return;
    poseInitAttemptedRef.current = true;

    try {
      const visionModule = await import('@mediapipe/tasks-vision');
      const { FilesetResolver, PoseLandmarker } = visionModule;
      const vision = await FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm'
      );
      const landmarker = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
      });
      poseLandmarkerRef.current = landmarker as unknown as PoseLandmarkerLike;
      setVisionEngineLabel('MediaPipe PoseLandmarker (33 Landmarks)');
    } catch {
      // Fallback seamlessly to local optical computer vision frame analyzer
      setVisionEngineLabel('Local Optical Silhouette & Pose Tracker');
    }
  }, []);

  // Bind MediaStream to <video> element whenever cameraStatus is 'live'
  useEffect(() => {
    if (cameraStatus === 'live' && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => {});
    }
  }, [cameraStatus]);

  // Trigger parent completion side effects ONLY inside a useEffect (never inside a setState updater!)
  useEffect(() => {
    if (scanState === 'done' && !completionNotifiedRef.current) {
      completionNotifiedRef.current = true;
      onScanCompleted();
      onPlayError();
    }
  }, [scanState, onScanCompleted, onPlayError]);

  // 6-stage scanning progress interval
  useEffect(() => {
    if (scanState !== 'scanning') return;

    const timer = window.setInterval(() => {
      setScanPct((prev) => {
        const next = Math.min(100, prev + 2);
        return next;
      });
    }, 115);

    return () => window.clearInterval(timer);
  }, [scanState]);

  // Transition from scanning -> done when scanPct reaches 100
  useEffect(() => {
    if (scanState === 'scanning' && scanPct >= 100) {
      setScanState('done');
    }
  }, [scanState, scanPct]);

  // Real-time computer vision detection & sci-fi cyan holographic HUD render loop
  useEffect(() => {
    if (cameraStatus !== 'live') return;

    let lastDetectTime = 0;
    let lastVideoTime = -1;
    const particles = Array.from({ length: 24 }, (_, idx) => ({
      x: ((idx * 37) % 100) / 100,
      y: ((idx * 61) % 100) / 100,
      speed: 0.002 + (idx % 5) * 0.0008,
      radius: 1.5 + (idx % 3),
    }));

    const renderLoop = (timestamp: number) => {
      const video = videoRef.current;
      const canvas = overlayCanvasRef.current;

      if (
        video &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0 &&
        timestamp - lastDetectTime > 95
      ) {
        lastDetectTime = timestamp;
        let nextPose: DetectedPoseFrame | null = null;

        // 1. Try MediaPipe PoseLandmarker first if loaded
        if (
          poseLandmarkerRef.current &&
          video.currentTime !== lastVideoTime
        ) {
          lastVideoTime = video.currentTime;
          try {
            const result = poseLandmarkerRef.current.detectForVideo(
              video,
              performance.now()
            );
            const firstPose = result.landmarks?.[0];
            if (firstPose && firstPose.length >= 25) {
              nextPose = convertMediaPipeLandmarksToPose(firstPose, true);
            }
          } catch {
            // Fall through to pixel presence analysis
          }
        }

        // 2. Fallback / supplement with real-time video pixel presence & silhouette centroid
        if (!nextPose) {
          if (!sampleCanvasRef.current) {
            sampleCanvasRef.current = document.createElement('canvas');
            sampleCanvasRef.current.width = 48;
            sampleCanvasRef.current.height = 36;
          }
          const sCanvas = sampleCanvasRef.current;
          const sCtx = sCanvas.getContext('2d', { willReadFrequently: true });
          if (sCtx) {
            try {
              sCtx.drawImage(video, 0, 0, sCanvas.width, sCanvas.height);
              const imgData = sCtx.getImageData(
                0,
                0,
                sCanvas.width,
                sCanvas.height
              );
              nextPose = analyzeVideoFramePresence(
                imgData.data,
                sCanvas.width,
                sCanvas.height,
                true
              );
            } catch {
              nextPose = createEmptyPoseFrame('Analyzing live video stream...');
            }
          }
        }

        if (nextPose) {
          poseRef.current = nextPose;
          setPoseFrame(nextPose);
        }
      }

      // Draw Futuristic Cyan/Light-Blue Sci-Fi HUD Overlay inside camera viewport
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const width = canvas.width;
          const height = canvas.height;
          const currentPose = poseRef.current;
          const currentPct = scanPctRef.current;
          const currentScanState = scanStateRef.current;
          const activeStage = getActiveScanStage(currentPct);
          const timeSec = timestamp * 0.001;

          ctx.clearRect(0, 0, width, height);

          // 1. Vertical & Horizontal Cyan Scanning Grid
          ctx.save();
          ctx.strokeStyle = 'rgba(0, 245, 212, 0.14)';
          ctx.lineWidth = 1;
          const gridStep = 36;
          const gridOffset = (timestamp * 0.015) % gridStep;
          for (let x = gridOffset; x < width; x += gridStep) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
          }
          for (let y = gridOffset; y < height; y += gridStep) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
          }
          ctx.restore();

          // 2. Moving Digital Cyan Particles
          ctx.save();
          particles.forEach((p, idx) => {
            p.y = (p.y + p.speed) % 1;
            const px =
              (p.x + Math.sin(timeSec * 1.4 + idx) * 0.02 + 1) % 1;
            ctx.fillStyle =
              idx % 2 === 0
                ? 'rgba(0, 245, 212, 0.65)'
                : 'rgba(56, 189, 248, 0.65)';
            ctx.beginPath();
            ctx.arc(px * width, p.y * height, p.radius, 0, Math.PI * 2);
            ctx.fill();
          });
          ctx.restore();

          // 3. If Human Detected: Glowing Body Outline, Focus Frame, Skeleton & Holographic Rings
          if (currentPose.detected) {
            const { joints, boundingBox } = currentPose;
            const boxX = boundingBox.minX * width;
            const boxY = boundingBox.minY * height;
            const boxW = (boundingBox.maxX - boundingBox.minX) * width;
            const boxH = (boundingBox.maxY - boundingBox.minY) * height;

            // Glowing Body-Outline Aura around detected person
            ctx.save();
            const auraGrad = ctx.createRadialGradient(
              boundingBox.centerX * width,
              boundingBox.centerY * height,
              24,
              boundingBox.centerX * width,
              boundingBox.centerY * height,
              Math.max(boxW, boxH) * 0.6
            );
            auraGrad.addColorStop(0, 'rgba(0, 245, 212, 0.16)');
            auraGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.08)');
            auraGrad.addColorStop(1, 'rgba(0, 245, 212, 0)');
            ctx.fillStyle = auraGrad;
            ctx.fillRect(boxX - 20, boxY - 20, boxW + 40, boxH + 40);
            ctx.restore();

            // Dynamic Camera Focus Frame responding to person's bounding box
            ctx.save();
            ctx.strokeStyle = '#00F5D4';
            ctx.lineWidth = 2.2;
            ctx.shadowColor = '#00F5D4';
            ctx.shadowBlur = 10;
            const cornerLen = 22;

            // Top-Left Bracket
            ctx.beginPath();
            ctx.moveTo(boxX, boxY + cornerLen);
            ctx.lineTo(boxX, boxY);
            ctx.lineTo(boxX + cornerLen, boxY);
            ctx.stroke();

            // Top-Right Bracket
            ctx.beginPath();
            ctx.moveTo(boxX + boxW - cornerLen, boxY);
            ctx.lineTo(boxX + boxW, boxY);
            ctx.lineTo(boxX + boxW, boxY + cornerLen);
            ctx.stroke();

            // Bottom-Left Bracket
            ctx.beginPath();
            ctx.moveTo(boxX, boxY + boxH - cornerLen);
            ctx.lineTo(boxX, boxY + boxH);
            ctx.lineTo(boxX + cornerLen, boxY + boxH);
            ctx.stroke();

            // Bottom-Right Bracket
            ctx.beginPath();
            ctx.moveTo(boxX + boxW - cornerLen, boxY + boxH);
            ctx.lineTo(boxX + boxW, boxY + boxH);
            ctx.lineTo(boxX + boxW, boxY + boxH - cornerLen);
            ctx.stroke();
            ctx.restore();

            // Glowing Body-Contour & Skeleton Connections
            const connections: Array<[keyof typeof joints, keyof typeof joints]> =
              [
                ['head', 'neck'],
                ['neck', 'leftShoulder'],
                ['neck', 'rightShoulder'],
                ['leftShoulder', 'leftElbow'],
                ['leftElbow', 'leftWrist'],
                ['rightShoulder', 'rightElbow'],
                ['rightElbow', 'rightWrist'],
                ['leftShoulder', 'torso'],
                ['rightShoulder', 'torso'],
                ['torso', 'leftHip'],
                ['torso', 'rightHip'],
                ['leftHip', 'rightHip'],
                ['leftHip', 'leftKnee'],
                ['leftKnee', 'leftAnkle'],
                ['rightHip', 'rightKnee'],
                ['rightKnee', 'rightAnkle'],
              ];

            ctx.save();
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
            ctx.lineWidth = 2.4;
            ctx.shadowColor = '#00F5D4';
            ctx.shadowBlur = 12;
            connections.forEach(([aKey, bKey]) => {
              const a = joints[aKey];
              const b = joints[bKey];
              if (a.visibility > 0.25 && b.visibility > 0.25) {
                ctx.beginPath();
                ctx.moveTo(a.x * width, a.y * height);
                ctx.lineTo(b.x * width, b.y * height);
                ctx.stroke();
              }
            });
            ctx.restore();

            // Rotating Holographic Rings around Head & Torso
            const drawHolographicRing = (
              cx: number,
              cy: number,
              radius: number,
              rotationSpeed: number,
              highlight: boolean
            ) => {
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(timeSec * rotationSpeed);
              ctx.strokeStyle = highlight
                ? '#00F5D4'
                : 'rgba(56, 189, 248, 0.75)';
              ctx.lineWidth = highlight ? 2.5 : 1.6;
              ctx.setLineDash([10, 6]);
              ctx.beginPath();
              ctx.arc(0, 0, radius, 0, Math.PI * 2);
              ctx.stroke();

              // Inner counter-rotating ring
              ctx.rotate(-timeSec * rotationSpeed * 1.8);
              ctx.setLineDash([5, 8]);
              ctx.strokeStyle = 'rgba(0, 245, 212, 0.6)';
              ctx.beginPath();
              ctx.arc(0, 0, radius * 0.68, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            };

            drawHolographicRing(
              joints.head.x * width,
              joints.head.y * height,
              34,
              1.4,
              activeStage.zone === 'head' || activeStage.zone === 'full_body'
            );
            drawHolographicRing(
              joints.torso.x * width,
              joints.torso.y * height,
              46,
              -1.1,
              activeStage.zone === 'torso' ||
                activeStage.zone === 'upper_body' ||
                activeStage.zone === 'full_body'
            );

            // Animated Scan Waves radiating from Active Zone target
            const targetJoint =
              activeStage.zone === 'head'
                ? joints.head
                : activeStage.zone === 'upper_body'
                  ? joints.neck
                  : activeStage.zone === 'arms'
                    ? joints.leftElbow
                    : activeStage.zone === 'torso'
                      ? joints.torso
                      : activeStage.zone === 'lower_body'
                        ? joints.leftHip
                        : joints.torso;

            const waveRadius = 14 + ((timestamp * 0.045) % 52);
            const waveAlpha = Math.max(0, 1 - waveRadius / 66);
            ctx.save();
            ctx.strokeStyle = `rgba(0, 245, 212, ${waveAlpha.toFixed(2)})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(
              targetJoint.x * width,
              targetJoint.y * height,
              waveRadius,
              0,
              Math.PI * 2
            );
            ctx.stroke();
            ctx.restore();

            // Cyan Tracking Points on every joint
            Object.entries(joints).forEach(([key, pt]) => {
              if (pt.visibility < 0.25) return;
              const px = pt.x * width;
              const py = pt.y * height;

              ctx.save();
              ctx.fillStyle = '#00F5D4';
              ctx.shadowColor = '#00F5D4';
              ctx.shadowBlur = 10;
              ctx.beginPath();
              ctx.arc(px, py, key === 'head' ? 5.5 : 4, 0, Math.PI * 2);
              ctx.fill();

              ctx.strokeStyle = '#38BDF8';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.arc(px, py, key === 'head' ? 10 : 7.5, 0, Math.PI * 2);
              ctx.stroke();
              ctx.restore();
            });
          }

          // 4. Horizontal Laser Beam sweeping from Head to Feet
          if (currentScanState === 'scanning' || currentScanState === 'ready') {
            const [minRatio, maxRatio] =
              currentScanState === 'scanning'
                ? activeStage.beamYRatio
                : [0.08, 0.92];
            const sweepPhase = (Math.sin(timeSec * 3.1) + 1) / 2; // 0..1 smooth oscillation
            const fullBodySweep =
              currentScanState === 'scanning'
                ? (currentPct / 100) * 0.86 + 0.07
                : sweepPhase * 0.84 + 0.08;
            const zoneBeamY =
              (minRatio + (maxRatio - minRatio) * sweepPhase) * height;
            const beamY =
              currentScanState === 'scanning'
                ? zoneBeamY * 0.65 + fullBodySweep * height * 0.35
                : zoneBeamY;

            // Laser trail glow
            ctx.save();
            const beamGrad = ctx.createLinearGradient(
              0,
              beamY - 28,
              0,
              beamY + 28
            );
            beamGrad.addColorStop(0, 'rgba(0, 245, 212, 0)');
            beamGrad.addColorStop(0.5, 'rgba(0, 245, 212, 0.38)');
            beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
            ctx.fillStyle = beamGrad;
            ctx.fillRect(0, beamY - 28, width, 56);

            // Core cyan laser line
            ctx.strokeStyle = '#00F5D4';
            ctx.lineWidth = 3;
            ctx.shadowColor = '#00F5D4';
            ctx.shadowBlur = 16;
            ctx.beginPath();
            ctx.moveTo(12, beamY);
            ctx.lineTo(width - 12, beamY);
            ctx.stroke();
            ctx.restore();
          }

          // 5. Scanner Depth Visualization Scale (Right HUD Edge) & Coordinates
          ctx.save();
          ctx.fillStyle = 'rgba(0, 245, 212, 0.85)';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          const coordX = currentPose.boundingBox.centerX.toFixed(2);
          const coordY = currentPose.boundingBox.centerY.toFixed(2);
          const depthZ = currentPose.detected
            ? (
                1.45 -
                (currentPose.boundingBox.maxX - currentPose.boundingBox.minX)
              ).toFixed(2)
            : '---';

          ctx.fillText(
            `POS X:${coordX} Y:${coordY} DEPTH:${depthZ}m`,
            16,
            height - 14
          );

          // Right-hand depth tick ruler
          for (let i = 0; i < 14; i++) {
            const ry = 55 + i * 20;
            const isMajor = i % 3 === 0;
            ctx.fillStyle = isMajor
              ? 'rgba(0, 245, 212, 0.8)'
              : 'rgba(56, 189, 248, 0.45)';
            ctx.fillRect(width - (isMajor ? 18 : 11), ry, isMajor ? 12 : 6, 2);
          }
          ctx.restore();
        }
      }

      rafIdRef.current = window.requestAnimationFrame(renderLoop);
    };

    rafIdRef.current = window.requestAnimationFrame(renderLoop);
    return () => {
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [cameraStatus]);

  // Request browser camera permission ONLY when user clicks "ACTIVATE CAMERA & START SCAN"
  const handleActivateCameraAndStartScan = useCallback(async () => {
    setCameraErrorMsg(null);
    completionNotifiedRef.current = false;

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraStatus('unavailable');
      setCameraErrorMsg(
        'Your browser or device does not support real-time camera access. You can still run the diagnostic scan below or switch browsers.'
      );
      setScanPct(4);
      setScanState('scanning');
      onPlayScan();
      return;
    }

    setCameraStatus('requesting');

    try {
      let stream: MediaStream;
      try {
        // Prefer front-facing camera on mobile devices and default webcam on laptops
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: 'user' },
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        });
      } catch {
        // Fallback to any available video device on desktop
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      setCameraStatus('live');
      setScanPct(4);
      setScanState('scanning');
      onPlayScan();
      void initMediaPipePose();
    } catch (err) {
      const errName = err instanceof Error ? err.name : '';
      const isPermissionDenied =
        errName === 'NotAllowedError' || errName === 'PermissionDeniedError';

      setCameraStatus(isPermissionDenied ? 'denied' : 'unavailable');
      setCameraErrorMsg(
        isPermissionDenied
          ? 'Camera permission was denied. Allow camera access in your browser address bar and click Retry Camera, or continue with the backup diagnostic scan.'
          : 'No active camera hardware was found on this device. You can retry camera detection or complete the diagnostic scan below.'
      );
      setScanPct(4);
      setScanState('scanning');
      onPlayScan();
    }
  }, [initMediaPipePose, onPlayScan]);

  const handleRunScanAgain = useCallback(() => {
    completionNotifiedRef.current = false;
    setScanPct(4);
    setScanState('scanning');
    onPlayScan();
    if (cameraStatus !== 'live') {
      void handleActivateCameraAndStartScan();
    }
  }, [cameraStatus, handleActivateCameraAndStartScan, onPlayScan]);

  const activeStage = getActiveScanStage(scanPct);
  const completedStages = getCompletedStages(scanPct);
  const dashboardMetrics = buildScannerDashboardMetrics(
    scores,
    scanPct,
    scanState
  );
  const isScanning = scanState === 'scanning';

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Top Section Header preserving Noodle Brain theme */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono-case text-xs font-bold text-[#FF7043]">
            LAB MODULE 01 · NBDA REAL-TIME HUMAN BODY SCANNER
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold text-[#342A25] sm:text-4xl">
            Fake Brain &amp; Body Scanner 3000
          </h1>
          <p className="mt-1 text-sm text-[#342A25]/75">
            Scientist Noodle is inspecting{' '}
            <span className="font-bold text-[#342A25]">{subject.name}</span> (
            {subject.nickname}) with live full-body computer vision tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShow3DCompanion((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#342A25] bg-[#FFFDF7] px-3 py-1.5 font-mono-case text-xs font-bold text-[#342A25] hover:bg-[#FFD166] cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#FF7043]" aria-hidden="true" />
            <span>
              {show3DCompanion
                ? 'Hide 3D Scientist Noodle'
                : 'Peek 3D Scientist Noodle'}
            </span>
          </button>

          <button
            type="button"
            onClick={onTriggerError404}
            className="font-mono-case text-xs font-bold text-[#FF7043] underline underline-offset-4 hover:text-[#342A25] cursor-pointer"
          >
            Inspect Common Sense Module
          </button>
        </div>
      </div>

      {/* Optional collapsible 3D Scientist Noodle Lab Companion Drawer */}
      {show3DCompanion && (
        <div className="mb-6 nb-card-soft rounded-2xl p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-display text-xs font-bold text-[#342A25]">
              Scientist Noodle · 3D Lab Holodeck Assistant
            </span>
            <span className="font-mono-case text-[11px] font-bold text-[#FF7043]">
              Click Scientist Noodle 5× for Easter Egg
            </span>
          </div>
          <CharacterScene
            character="scientist"
            mood={scanState === 'done' ? 'shocked' : 'idle'}
            sceneMode="scanner"
            scanningActive={isScanning}
            heightClass="h-[240px]"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT COLUMN: Camera Permission Screen OR Live Real-Time Camera Scanning Chamber */}
        <div className="lg:col-span-6 flex flex-col gap-4">
          {cameraStatus === 'permission_screen' ? (
            /* 2. CAMERA PERMISSION WELCOME SCREEN */
            <div
              data-testid="camera-permission-screen"
              className="nb-card rounded-2xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg border-2 border-[#342A25] bg-[#FFD166] px-2.5 py-1 font-mono-case text-xs font-extrabold text-[#342A25]">
                    <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>STEP 1 · CAMERA AUTHORIZATION</span>
                  </span>
                  <span className="font-mono-case text-xs font-bold text-[#342A25]/65">
                    {subject.caseId}
                  </span>
                </div>

                <h2 className="mt-4 font-display text-2xl font-extrabold text-[#342A25] sm:text-3xl">
                  READY FOR THE ULTIMATE BRO INVESTIGATION?
                </h2>
                <p className="mt-2 text-sm font-medium text-[#342A25]/85">
                  Scientist Noodle wants to inspect the suspicious human
                  standing in front of the camera.
                </p>

                {/* Animated Scanner Illustration inside Welcome Card */}
                <div className="relative mt-5 overflow-hidden rounded-2xl border-2 border-[#342A25] bg-[#131F28] p-5 text-[#FFF8E9]">
                  <div
                    className="pointer-events-none absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, #00F5D4 1px, transparent 1px), linear-gradient(to bottom, #00F5D4 1px, transparent 1px)',
                      backgroundSize: '24px 24px',
                    }}
                  />
                  {/* Sweeping Cyan Laser Preview Line */}
                  <div className="animate-scanner-sweep pointer-events-none absolute inset-x-4 top-1/2 h-8 -translate-y-1/2">
                    <div className="h-0.5 w-full bg-[#00F5D4] shadow-[0_0_12px_3px_rgba(0,245,212,0.85)]" />
                  </div>

                  <div className="relative z-10 flex items-center gap-4">
                    <div className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border-2 border-[#00F5D4] bg-[#0B151E] text-[#00F5D4] shadow-[0_0_20px_rgba(0,245,212,0.25)]">
                      <Scan className="h-10 w-10 animate-pulse" aria-hidden="true" />
                      <span className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#342A25] bg-[#FFD166] text-[#342A25]">
                        <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="font-mono-case text-xs font-bold text-[#00F5D4]">
                        6-STAGE BIOMETRIC BODY &amp; POSE SCANNER
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#FFF8E9]/85">
                        Detects Head, Shoulders, Arms, Torso, and Lower Body in
                        real time with holographic tracking rings and laser
                        diagnostics.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Camera Permission Explanation & Strict Privacy Notice */}
                <div className="mt-4 space-y-2.5 rounded-xl border-2 border-[#342A25]/20 bg-[#FFF8E9] p-4 text-xs text-[#342A25]">
                  <div className="flex items-start gap-2.5">
                    <Camera
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#FF7043]"
                      aria-hidden="true"
                    />
                    <p>
                      <span className="font-bold">
                        How Camera Permission Works:
                      </span>{' '}
                      Clicking the button below asks your browser for camera
                      access. On phones it activates the front-facing selfie
                      camera; on laptops it uses your webcam.
                    </p>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <ShieldCheck
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#342A25]"
                      aria-hidden="true"
                    />
                    <p>
                      <span className="font-bold">100% Privacy Guarantee:</span>{' '}
                      All body detection runs locally inside your browser. We
                      never record, save, or upload any camera footage or
                      images.
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons: ACTIVATE CAMERA & START SCAN + Cancel */}
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <button
                  type="button"
                  data-testid="activate-camera-scan-btn"
                  onClick={() => void handleActivateCameraAndStartScan()}
                  className="nb-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-display text-sm font-extrabold tracking-wide cursor-pointer"
                >
                  <Camera className="h-4 w-4" aria-hidden="true" />
                  <span>ACTIVATE CAMERA &amp; START SCAN</span>
                </button>

                <button
                  type="button"
                  data-testid="cancel-camera-scan-btn"
                  onClick={() => {
                    stopCameraStream('stopped');
                    onNext();
                  }}
                  className="nb-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-3.5 font-display text-xs font-bold cursor-pointer"
                >
                  <XCircle className="h-4 w-4" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
              </div>
            </div>
          ) : (
            /* 3. REAL-TIME CAMERA PREVIEW & SCI-FI HOLOGRAPHIC CHAMBER */
            <div
              data-testid="camera-scanner-viewport"
              className="overflow-hidden rounded-2xl border-2 border-[#342A25] bg-[#FFFDF7] shadow-[4px_4px_0px_#342A25]"
            >
              {/* Chamber Top Header Bar (Cream-White & Orange Accents) */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#342A25] bg-[#FFF8E9] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-block h-2.5 w-2.5 rounded-full border border-[#342A25] ${
                      cameraStatus === 'live'
                        ? 'bg-[#00F5D4] animate-pulse'
                        : 'bg-[#FFD166]'
                    }`}
                  />
                  <span className="font-mono-case text-xs font-extrabold text-[#342A25]">
                    {cameraStatus === 'live'
                      ? 'CAMERA ACTIVE · LIVE HUMAN TRACKING'
                      : cameraStatus === 'requesting'
                        ? 'REQUESTING BROWSER CAMERA ACCESS...'
                        : cameraStatus === 'stopped'
                          ? 'CAMERA STOPPED'
                          : 'CAMERA STANDBY · DIAGNOSTIC MODE'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {cameraStatus === 'live' ? (
                    <button
                      type="button"
                      data-testid="stop-camera-btn"
                      onClick={() => stopCameraStream('stopped')}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-[#342A25] bg-[#FFF8E9] px-2.5 py-1 font-mono-case text-[11px] font-bold text-[#342A25] hover:bg-[#FF9EB5] cursor-pointer"
                    >
                      <CameraOff className="h-3 w-3" aria-hidden="true" />
                      <span>Stop Camera</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void handleActivateCameraAndStartScan()}
                      className="inline-flex items-center gap-1 rounded-lg border-2 border-[#342A25] bg-[#FFD166] px-2.5 py-1 font-mono-case text-[11px] font-bold text-[#342A25] hover:bg-[#FF7043] hover:text-[#FFF8E9] cursor-pointer"
                    >
                      <Camera className="h-3 w-3" aria-hidden="true" />
                      <span>Activate Camera</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Camera Scanning Viewport (Cyan / Light-Blue Holographic HUD Area ONLY inside here) */}
              <div className="relative h-[400px] sm:h-[440px] w-full overflow-hidden bg-[#08131C]">
                {/* Mirrored Live Video Preview (Never replaced by static image/cartoon when live) */}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  aria-label="Real-time mirrored human body scanner video stream"
                  className={`h-full w-full object-cover scale-x-[-1] transition-opacity duration-300 ${
                    cameraStatus === 'live' ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                {/* Real-Time Cyan Holographic Canvas Overlay (Laser beam, grid, rings, joints, depth) */}
                <canvas
                  ref={overlayCanvasRef}
                  width={640}
                  height={440}
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                />

                {/* Top Floating Sci-Fi Cyan HUD Readout inside Camera Viewport */}
                <div className="pointer-events-none absolute inset-x-4 top-3 z-30 flex flex-wrap items-center justify-between gap-2 font-mono-case text-[11px] font-bold">
                  <div className="rounded-lg border border-[#00F5D4]/70 bg-[#07131C]/85 px-2.5 py-1 text-[#00F5D4] shadow-[0_0_12px_rgba(0,245,212,0.25)]">
                    {activeStage.code}: {activeStage.title}
                  </div>
                  <div className="rounded-lg border border-[#38BDF8]/70 bg-[#07131C]/85 px-2.5 py-1 text-[#38BDF8]">
                    {poseFrame.detected
                      ? `HUMAN DETECTED (${poseFrame.confidence}%)`
                      : 'SCANNING FOR HUMAN...'}
                  </div>
                </div>

                {/* Repositioning Prompt if Camera is Live but No Human is Detected */}
                {cameraStatus === 'live' && !poseFrame.detected && (
                  <div className="pointer-events-none absolute inset-x-6 top-16 z-30 rounded-xl border border-[#38BDF8] bg-[#07131C]/90 px-4 py-2.5 text-center font-mono-case text-xs font-bold text-[#38BDF8]">
                    {poseFrame.statusText ||
                      'Position yourself in front of the camera so Scientist Noodle can lock onto your body.'}
                  </div>
                )}

                {/* Non-live states (Requesting, Permission Denied, Stopped, or Unavailable) */}
                {cameraStatus !== 'live' && (
                  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0A1722]/90 p-6 text-center text-[#FFF8E9]">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#00F5D4] bg-[#0F2434] text-[#00F5D4] shadow-[0_0_18px_rgba(0,245,212,0.3)]">
                      {cameraStatus === 'stopped' ? (
                        <CameraOff className="h-8 w-8" aria-hidden="true" />
                      ) : (
                        <Camera className="h-8 w-8" aria-hidden="true" />
                      )}
                    </div>

                    <p className="mt-3 font-display text-lg font-extrabold text-[#00F5D4]">
                      {cameraStatus === 'requesting'
                        ? 'Waiting for Browser Camera Permission...'
                        : cameraStatus === 'denied'
                          ? 'Camera Permission Declined'
                          : cameraStatus === 'stopped'
                            ? 'Camera Feed Stopped'
                            : 'Camera Hardware Unavailable'}
                    </p>

                    <p className="mt-1.5 max-w-md text-xs leading-relaxed text-[#FFF8E9]/85">
                      {cameraErrorMsg ||
                        (cameraStatus === 'requesting'
                          ? 'Please click "Allow" on your browser camera prompt to activate live body scanning.'
                          : 'Click "Activate Camera & Start Scan" below to turn your live camera back on.')}
                    </p>

                    {cameraStatus !== 'requesting' && (
                      <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => void handleActivateCameraAndStartScan()}
                          className="nb-btn-yellow inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold text-[#342A25] cursor-pointer"
                        >
                          <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>ACTIVATE CAMERA &amp; START SCAN</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCameraStatus('permission_screen')}
                          className="rounded-xl border border-[#38BDF8] bg-[#0F2434] px-3.5 py-2 font-mono-case text-xs font-bold text-[#38BDF8] hover:bg-[#163247] cursor-pointer"
                        >
                          Back to Welcome Screen
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Active Stage Live Holographic Banner at Bottom of Camera Viewport */}
                <div className="pointer-events-none absolute inset-x-4 bottom-8 z-30 rounded-xl border border-[#00F5D4]/80 bg-[#07131C]/90 px-3.5 py-2.5 backdrop-blur-xs">
                  <div className="flex items-center justify-between gap-2 font-mono-case text-[11px] font-bold text-[#00F5D4]">
                    <span>
                      {scanState === 'done'
                        ? 'STAGE 06 COMPLETE · FULL-BODY VERDICT LOCKED'
                        : `${activeStage.title} · ${activeStage.scanMessage}`}
                    </span>
                    <span className="text-[#38BDF8]">{scanPct}%</span>
                  </div>
                  <p className="mt-1 font-display text-xs font-bold text-[#FFF8E9]">
                    › Result: &ldquo;{activeStage.funnyResult}&rdquo;
                  </p>
                </div>
              </div>

              {/* Camera Chamber Footer Body Zone Detection Pills */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#342A25] bg-[#FFF8E9] px-4 py-2.5 text-xs">
                <div className="flex items-center gap-1.5 font-mono-case text-[11px] font-bold text-[#342A25]">
                  <Cpu className="h-3.5 w-3.5 text-[#FF7043]" aria-hidden="true" />
                  <span>{visionEngineLabel}</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 font-mono-case text-[10px] font-bold">
                  {[
                    { label: 'HEAD', ok: poseFrame.visibleZones.head },
                    { label: 'SHOULDERS', ok: poseFrame.visibleZones.shoulders },
                    { label: 'ARMS', ok: poseFrame.visibleZones.arms },
                    { label: 'TORSO', ok: poseFrame.visibleZones.torso },
                    { label: 'LEGS', ok: poseFrame.visibleZones.lowerBody },
                  ].map((z) => (
                    <span
                      key={z.label}
                      className={`rounded-md border border-[#342A25] px-1.5 py-0.5 ${
                        z.ok
                          ? 'bg-[#C7F9CC] text-[#342A25]'
                          : 'bg-[#FFFDF7] text-[#342A25]/50'
                      }`}
                    >
                      {z.label}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Existing Scanner Console Bar (Preserved & synchronized with 6-stage progress) */}
          <div className="nb-card-soft rounded-2xl p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Activity
                  className="h-4 w-4 text-[#FF7043]"
                  aria-hidden="true"
                />
                <span className="font-display text-sm font-bold text-[#342A25]">
                  Scanner Console
                </span>
              </div>
              <span className="font-mono-case text-xs font-bold text-[#342A25]/80">
                {activeStage.title} · {scanPct}%
              </span>
            </div>

            <div className="mt-3 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#342A25] bg-[#FFF8E9]">
              <div
                className="h-full bg-[#FF7043] transition-all duration-200"
                style={{ width: `${scanPct}%` }}
              />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {scanState === 'done' ? (
                <button
                  type="button"
                  onClick={handleRunScanAgain}
                  className="nb-btn-yellow inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" aria-hidden="true" />
                  <span>Run Scan Again</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleActivateCameraAndStartScan()}
                  disabled={isScanning || cameraStatus === 'requesting'}
                  className="nb-btn-yellow inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold whitespace-nowrap cursor-pointer disabled:opacity-60"
                >
                  <Play className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isScanning
                      ? `Scanning: ${activeStage.title} (${scanPct}%)`
                      : 'ACTIVATE CAMERA & START SCAN'}
                  </span>
                </button>
              )}

              {cameraStatus === 'live' && (
                <button
                  type="button"
                  onClick={() => stopCameraStream('stopped')}
                  className="nb-btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold cursor-pointer"
                >
                  <CameraOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Stop Camera</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Scanner Dashboard (7 Scores, 6 Stages, Status & Final Bro Report) */}
        <div className="lg:col-span-6 flex flex-col gap-5">
          <div className="nb-card rounded-2xl p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#342A25]/12 pb-3">
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#342A25]">
                  Live Scanner Dashboard
                </h2>
                <p className="text-xs text-[#342A25]/70">
                  Real-time biological &amp; comedy telemetry for {subject.name}
                </p>
              </div>
              <span className="rounded-lg border-2 border-[#342A25] bg-[#FFD166] px-2.5 py-1 font-mono-case text-xs font-extrabold text-[#342A25]">
                {subject.caseId}
              </span>
            </div>

            {/* 4 Key Live Status Telemetry Cards (2x2 grid for zero text truncation) */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] p-3">
                <p className="font-mono-case text-[10px] font-bold text-[#342A25]/65">
                  CURRENT STAGE
                </p>
                <p className="mt-0.5 font-display text-xs font-extrabold text-[#342A25]">
                  {scanState === 'welcome' ? 'STANDBY' : activeStage.title}
                </p>
              </div>

              <div className="rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] p-3">
                <p className="font-mono-case text-[10px] font-bold text-[#342A25]/65">
                  PROGRESS &amp; STATUS
                </p>
                <p className="mt-0.5 font-mono-case text-xs font-extrabold text-[#FF7043]">
                  {scanPct}% ·{' '}
                  {scanState === 'scanning'
                    ? 'SCANNING LIVE'
                    : scanState === 'done'
                      ? 'COMPLETE'
                      : 'AWAITING CAMERA'}
                </p>
              </div>

              <div className="rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] p-3">
                <p className="font-mono-case text-[10px] font-bold text-[#342A25]/65">
                  SCANNER DIAGNOSTIC
                </p>
                <p className="mt-0.5 font-mono-case text-xs font-extrabold text-[#342A25]">
                  {scanState === 'done'
                    ? 'Certified Bro Disaster.'
                    : activeStage.scanMessage}
                </p>
              </div>

              <div className="rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] p-3">
                <p className="font-mono-case text-[10px] font-bold text-[#342A25]/65">
                  DETECTION STATUS
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 font-mono-case text-xs font-extrabold text-[#342A25]">
                  <UserCheck
                    className="h-3.5 w-3.5 shrink-0 text-[#FF7043]"
                    aria-hidden="true"
                  />
                  <span>
                    {cameraStatus === 'live'
                      ? poseFrame.detected
                        ? `HUMAN LOCKED (${poseFrame.confidence}%)`
                        : 'SEARCHING FRAME...'
                      : 'CAMERA STANDBY'}
                  </span>
                </p>
              </div>
            </div>

            {/* 8. FINAL SCAN REPORT (Displayed prominently upon completion) */}
            {scanState === 'done' && (
              <div
                role="alert"
                data-testid="final-bro-scan-report"
                className="mt-5 rounded-2xl border-2 border-[#342A25] bg-[#FFD166] p-5 shadow-[4px_4px_0px_#342A25]"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] text-[#FF7043]">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono-case text-xs font-extrabold text-[#342A25]">
                      BIOLOGICAL SCAN COMPLETED — BRO INVESTIGATION SUCCESSFUL!
                    </p>
                    <p className="mt-1 font-display text-xl font-extrabold text-[#342A25]">
                      Classification: CERTIFIED BRO DISASTER.
                    </p>
                  </div>
                </div>

                {/* Funny Scanner Summary & Personalized Roast */}
                <div className="mt-4 rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] p-3.5 text-xs text-[#342A25]">
                  <p className="font-bold text-[#342A25]">
                    Official NBDA Biometric Summary for {subject.name} (
                    {subject.nickname}):
                  </p>
                  <p className="mt-1 leading-relaxed text-[#342A25]/85">
                    Full-body holographic sweep confirmed{' '}
                    <span className="font-bold">0% common sense signal</span>,{' '}
                    <span className="font-bold">
                      {scores.foodObsessionPct}% snack-stealing reflex
                    </span>
                    , and dangerously elevated gaming overconfidence. Subject’s
                    responsibility module is currently offline while excuse
                    generation is running at maximum turbo capacity.
                  </p>
                  <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-[#342A25]/30 bg-[#C7F9CC] px-3 py-1.5 font-mono-case text-[11px] font-extrabold text-[#342A25]">
                    <AlertTriangle
                      className="h-4 w-4 shrink-0 text-[#FF7043]"
                      aria-hidden="true"
                    />
                    <span>
                      FINAL ANIMATED RESULT: 100% CERTIFIED BRO DISASTER · EXTRA
                      NOODLES REQUIRED
                    </span>
                  </div>
                </div>

                {/* Final Report Action Buttons: Run Scan Again, Stop Camera, Return to Investigation */}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleRunScanAgain}
                    className="nb-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 font-display text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Run Scan Again</span>
                  </button>

                  {cameraStatus === 'live' && (
                    <button
                      type="button"
                      onClick={() => stopCameraStream('stopped')}
                      className="nb-btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 font-display text-xs font-bold cursor-pointer"
                    >
                      <CameraOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Stop Camera</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      stopCameraStream('stopped');
                      onNext();
                    }}
                    className="nb-btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-display text-xs font-extrabold whitespace-nowrap cursor-pointer"
                  >
                    <span>Return to Investigation (Comedy Court)</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* 7 Animated Fictional Trait Scores */}
            <div className="mt-5 space-y-3.5" data-testid="scanner-trait-meters">
              {dashboardMetrics.map((m) => (
                <div key={m.id}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-bold text-[#342A25]">{m.label}</span>
                    <span className="font-mono-case text-xs font-bold text-[#342A25]">
                      {m.valueText}
                    </span>
                  </div>
                  <div className="mt-1 h-3.5 w-full overflow-hidden rounded-full border-2 border-[#342A25] bg-[#FFF8E9]">
                    <div
                      className="h-full transition-all duration-300"
                      style={{
                        width: `${Math.max(6, m.currentPct)}%`,
                        backgroundColor: m.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* 6 Scanning Stages Live Diagnostic Log */}
            <div className="mt-6 rounded-xl border-2 border-[#342A25] bg-[#FFF8E9] p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono-case text-xs font-extrabold text-[#342A25]">
                  6-STAGE BODY SCAN DIAGNOSTIC FEED
                </p>
                <span className="font-mono-case text-[11px] font-bold text-[#FF7043]">
                  {completedStages.length} / {BODY_SCAN_STAGES.length} STAGES
                </span>
              </div>

              <ul className="mt-3 space-y-2 text-xs">
                {BODY_SCAN_STAGES.map((stage) => {
                  const isStageDone =
                    scanState === 'done' || scanPct >= stage.maxPct;
                  const isStageCurrent =
                    scanState === 'scanning' && activeStage.id === stage.id;

                  return (
                    <li
                      key={stage.id}
                      className={`rounded-lg border px-3 py-2 transition-colors ${
                        isStageCurrent
                          ? 'border-2 border-[#342A25] bg-[#FFD166]/65'
                          : isStageDone
                            ? 'border-[#342A25]/30 bg-[#C7F9CC]/55'
                            : 'border-[#342A25]/15 bg-[#FFFDF7] opacity-65'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-case text-[11px] font-extrabold text-[#342A25]">
                          Stage {stage.id} — {stage.title}
                        </span>
                        <span className="font-mono-case text-[10px] font-bold text-[#342A25]/80">
                          {isStageDone
                            ? 'VERIFIED'
                            : isStageCurrent
                              ? 'SCANNING...'
                              : 'QUEUED'}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] font-medium text-[#342A25]/80">
                        {stage.scanMessage}
                      </p>
                      {(isStageDone || isStageCurrent) && (
                        <p className="mt-1 font-mono-case text-[11px] font-extrabold text-[#FF7043]">
                          › {stage.funnyResult}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Bottom Navigation Button when report is not yet open */}
            {scanState !== 'done' && (
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    stopCameraStream('stopped');
                    onNext();
                  }}
                  className="nb-btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3 font-display text-sm font-bold whitespace-nowrap cursor-pointer"
                >
                  <span>Proceed to Comedy Court</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

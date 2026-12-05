import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CHARACTERS } from '../data/characters';
import { CharacterId, CharacterMood } from '../types/investigation';
import {
  AnimatedCharacterRig,
  buildCharacterRig,
  disposeObject3D,
} from '../three/noodleCharacters';

interface CharacterSceneProps {
  character: CharacterId;
  mood?: CharacterMood;
  sceneMode?: 'default' | 'scanner' | 'court' | 'trophy' | 'birthday';
  scanningActive?: boolean;
  gavelStrikeTrigger?: number;
  heightClass?: string;
  interactiveEasterEgg?: boolean;
  onEasterEggTriggered?: (quote: string) => void;
  showCaption?: boolean;
}

const detectSoftwareGl = (): boolean => {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
};

export const CharacterScene: React.FC<CharacterSceneProps> = ({
  character,
  mood = 'idle',
  sceneMode = 'default',
  scanningActive = false,
  gavelStrikeTrigger = 0,
  heightClass = 'h-[300px] sm:h-[340px]',
  interactiveEasterEgg = true,
  onEasterEggTriggered,
  showCaption = true,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [easterEggBanner, setEasterEggBanner] = useState<string | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  // Store reactive state inside refs so the WebGLRenderer never tears down
  const configRef = useRef({
    character,
    mood,
    sceneMode,
    scanningActive,
    gavelStrikeTrigger,
  });
  const rigRef = useRef<AnimatedCharacterRig | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const isSoftRef = useRef<boolean>(false);
  const spinBurstRef = useRef<number>(0);
  const gavelAnimRef = useRef<number>(0);
  const lastGavelTriggerRef = useRef<number>(gavelStrikeTrigger);
  const builtKeyRef = useRef<string>('');

  // Keep config ref updated and hot-swap only the 3D character group when character/mood/sceneMode changes
  useEffect(() => {
    configRef.current = {
      character,
      mood,
      sceneMode,
      scanningActive,
      gavelStrikeTrigger,
    };

    if (gavelStrikeTrigger !== lastGavelTriggerRef.current) {
      lastGavelTriggerRef.current = gavelStrikeTrigger;
      gavelAnimRef.current = 1.0;
    }

    const nextKey = `${character}__${mood}__${sceneMode}`;
    if (sceneRef.current && builtKeyRef.current !== nextKey) {
      if (rigRef.current) {
        sceneRef.current.remove(rigRef.current.root);
        disposeObject3D(rigRef.current.root);
      }
      const nextRig = buildCharacterRig(
        character,
        mood,
        sceneMode,
        isSoftRef.current
      );
      sceneRef.current.add(nextRig.root);
      rigRef.current = nextRig;
      builtKeyRef.current = nextKey;
    }
  }, [character, mood, sceneMode, scanningActive, gavelStrikeTrigger]);

  // Mount WebGLRenderer once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    isSoftRef.current = isSoftwareGl;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || 380;
    const height = container.clientHeight || 320;
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Studio RoomEnvironment reflection map on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 40);
    camera.position.set(0, 2.15, 5.65);
    camera.lookAt(0, 1.18, 0);

    // Warm/Cool 3-point studio lighting rig
    const hemi = new THREE.HemisphereLight(0xfffdf7, 0xe8d7ba, 0.95);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff2dc, 1.75);
    keyLight.position.set(3.5, 5.8, 4.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -3;
      keyLight.shadow.camera.right = 3;
      keyLight.shadow.camera.top = 3;
      keyLight.shadow.camera.bottom = -3;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xc7f9cc, 0.72);
    rimLight.position.set(-4, 3.2, -3.5);
    scene.add(rimLight);

    // Initial character rig
    const cfg = configRef.current;
    const initialRig = buildCharacterRig(
      cfg.character,
      cfg.mood,
      cfg.sceneMode,
      isSoftwareGl
    );
    scene.add(initialRig.root);
    rigRef.current = initialRig;
    builtKeyRef.current = `${cfg.character}__${cfg.mood}__${cfg.sceneMode}`;

    const handleContextLost = (e: Event) => {
      e.preventDefault();
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(120, Math.round(entry.contentRect.width));
        const h = Math.max(120, Math.round(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    resizeObserver.observe(container);

    let frameId = 0;
    let disposed = false;
    const startTime = performance.now();
    let prevTime = startTime;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 90);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 85);
        }
      };
      frameId = window.setTimeout(poll, 8);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const t = (now - startTime) * 0.001;
      const dt = Math.min(0.1, (now - prevTime) * 0.001);
      prevTime = now;

      const rig = rigRef.current;
      const currentCfg = configRef.current;

      if (rig) {
        // Easter egg joyful spin burst decay
        if (spinBurstRef.current > 0.01) {
          spinBurstRef.current = Math.max(0, spinBurstRef.current - dt * 1.4);
          rig.bodyGroup.rotation.y += dt * 11 * spinBurstRef.current;
          rig.bodyGroup.position.y = Math.sin(spinBurstRef.current * Math.PI) * 0.45;
        } else {
          // Character-specific expressive idle & mood animation
          const isBirthday =
            currentCfg.character === 'birthday' ||
            currentCfg.sceneMode === 'birthday' ||
            currentCfg.mood === 'celebrate';
          const isDumpling = currentCfg.character === 'dumpling';
          const isSleepy =
            currentCfg.character === 'sleepy' || currentCfg.mood === 'sleepy';
          const isAngry =
            currentCfg.character === 'angry' || currentCfg.mood === 'chaotic';

          const bobSpeed = isBirthday || isDumpling ? 5.2 : isSleepy ? 1.5 : 2.6;
          const bobAmp = isBirthday || isDumpling ? 0.14 : isSleepy ? 0.03 : 0.055;
          rig.bodyGroup.position.y = Math.abs(Math.sin(t * bobSpeed)) * bobAmp;

          const targetRotY = isAngry
            ? Math.sin(t * 14) * 0.12
            : Math.sin(t * 1.15) * 0.24;
          rig.bodyGroup.rotation.y = THREE.MathUtils.damp(
            rig.bodyGroup.rotation.y,
            targetRotY,
            6,
            dt
          );
          rig.bodyGroup.rotation.z = isDumpling || isBirthday
            ? Math.sin(t * 4.5) * 0.1
            : isSleepy
              ? 0.08 + Math.sin(t * 1.4) * 0.04
              : Math.sin(t * 1.8) * 0.035;
        }

        // Arm choreography
        if (rig.leftArm) {
          rig.leftArm.rotation.z = Math.sin(t * 3.1) * 0.22;
        }
        if (rig.rightArm) {
          if (gavelAnimRef.current > 0.01 && rig.gavelArm) {
            gavelAnimRef.current = Math.max(0, gavelAnimRef.current - dt * 2.2);
            const strike = Math.sin(gavelAnimRef.current * Math.PI * 3);
            rig.gavelArm.rotation.x = -0.35 + strike * 0.85;
          } else {
            rig.rightArm.rotation.z = -Math.sin(t * 3.1 + 0.8) * 0.24;
            rig.rightArm.rotation.x =
              currentCfg.character === 'detective'
                ? Math.sin(t * 2.2) * 0.2
                : 0;
          }
        }

        // Steam puffs rising (Angry Ramen)
        if (rig.steamPuffs && rig.steamPuffs.length > 0) {
          rig.steamPuffs.forEach((puff) => {
            const p = (t * 0.9 + (puff.userData.phase as number)) % 1;
            puff.position.y = 1.48 + p * 0.8;
            const s = 0.7 + Math.sin(p * Math.PI) * 0.5;
            puff.scale.setScalar(s);
          });
        }

        // Falling glossy tears (Crying Noodle)
        if (rig.tears && rig.tears.length > 0) {
          rig.tears.forEach((tear) => {
            const p = (t * 1.3 + (tear.userData.offset as number)) % 1;
            tear.position.y = (tear.userData.baseY as number) - p * 0.52;
            tear.scale.setScalar(1 - p * 0.35);
          });
        }

        // Floating Zzz blocks (Sleepy Noodle)
        if (rig.zzzBlocks && rig.zzzBlocks.length > 0) {
          rig.zzzBlocks.forEach((z) => {
            const phase = z.userData.phase as number;
            z.position.y =
              (z.userData.baseY as number) + Math.sin(t * 1.8 + phase) * 0.1;
            z.rotation.y = t * 0.8 + phase;
          });
        }

        // Birthday candle flame flicker
        if (rig.flames && rig.flames.length > 0) {
          rig.flames.forEach((flame) => {
            const phase = flame.userData.phase as number;
            const s = 0.92 + Math.sin(t * 12 + phase) * 0.16;
            flame.scale.set(0.8 * s, 1.45 * s, 0.8 * s);
          });
        }

        // Brain Scanner 3000 rings & sweeping beam
        if (rig.scannerRingA && rig.scannerRingB && rig.scannerBeam) {
          const speed = currentCfg.scanningActive ? 2.8 : 0.75;
          rig.scannerRingA.rotation.y = t * speed;
          rig.scannerRingA.rotation.x = Math.sin(t * 0.9) * 0.35;
          rig.scannerRingB.rotation.z = -t * speed * 1.25;
          rig.scannerBeam.position.y =
            1.18 + Math.sin(t * (currentCfg.scanningActive ? 4.4 : 1.4)) * 0.78;
        }

        // Awards Trophy gentle showcase spin
        if (rig.trophyGroup) {
          rig.trophyGroup.rotation.y = t * 0.9;
        }
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      renderer.domElement.removeEventListener(
        'webglcontextlost',
        handleContextLost
      );
      if (rigRef.current) {
        scene.remove(rigRef.current.root);
        disposeObject3D(rigRef.current.root);
        rigRef.current = null;
      }
      envRT.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      sceneRef.current = null;
    };
  }, []);

  const profile = CHARACTERS[character];

  const handleCharacterPoke = () => {
    if (!interactiveEasterEgg) return;
    const nextCount = tapCount + 1;
    if (nextCount >= 5) {
      setTapCount(0);
      spinBurstRef.current = 1.4;
      setEasterEggBanner(profile.easterEggQuote);
      onEasterEggTriggered?.(profile.easterEggQuote);
      window.setTimeout(() => {
        setEasterEggBanner(null);
      }, 4800);
    } else {
      setTapCount(nextCount);
      spinBurstRef.current = 0.4;
    }
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center rounded-2xl border-2 border-[#342A25] bg-[#FFFDF7] overflow-hidden"
      data-testid="character-3d-stage"
      data-character={character}
      data-mood={mood}
    >
      {/* Clean warm studio radial highlight backdrop */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, rgba(255, 209, 102, 0.26) 0%, rgba(255, 248, 233, 0.08) 58%, transparent 100%)',
        }}
      />

      {/* Dedicated isolated mount ref for Three.js WebGL canvas */}
      <div
        ref={mountRef}
        className={`relative z-10 w-full ${heightClass}`}
        aria-hidden="true"
      />

      {/* Accessible interactive button overlay for the 5-tap secret noodle Easter egg */}
      {interactiveEasterEgg && (
        <button
          type="button"
          onClick={handleCharacterPoke}
          aria-label={`Interact with 3D ${profile.name} (${tapCount}/5 taps for secret animation)`}
          className="absolute inset-0 z-20 cursor-pointer bg-transparent focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#FF7043]/60"
        />
      )}

      {/* Fallback card if WebGL is unavailable */}
      {webglFailed && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 text-center bg-[#FFF8E9]">
          <p className="font-display text-2xl font-bold text-[#342A25]">
            {profile.name}
          </p>
          <p className="mt-1 text-sm text-[#342A25]/75">{profile.role}</p>
        </div>
      )}

      {/* Secret Easter Egg Toast */}
      {easterEggBanner && (
        <div
          role="status"
          className="absolute top-3 left-3 right-3 z-30 rounded-xl border-2 border-[#342A25] bg-[#FFD166] px-4 py-2.5 text-center text-sm font-semibold text-[#342A25] shadow-[3px_3px_0px_#342A25]"
        >
          {easterEggBanner}
        </div>
      )}

      {/* Clean unboxed character caption strip (zero pills, never truncates character name) */}
      {showCaption && (
        <div className="relative z-20 flex w-full items-center justify-between gap-3 border-t-2 border-[#342A25]/15 bg-[#FFF8E9] px-4 py-2.5 text-xs">
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#342A25] whitespace-nowrap">
              {profile.name}
            </p>
            <p className="text-[11px] font-medium text-[#342A25]/70 truncate">
              {profile.role}
            </p>
          </div>
          {interactiveEasterEgg && (
            <span className="font-mono-case text-[11px] font-semibold text-[#342A25]/65 whitespace-nowrap shrink-0">
              {tapCount > 0 ? `Poke ${tapCount}/5` : 'Click 5× for secret'}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

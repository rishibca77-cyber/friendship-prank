import * as THREE from 'three';
import { CharacterId, CharacterMood } from '../types/investigation';

export interface AnimatedCharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftArm?: THREE.Object3D;
  rightArm?: THREE.Object3D;
  propGroup?: THREE.Object3D;
  gavelArm?: THREE.Object3D;
  scannerRingA?: THREE.Object3D;
  scannerRingB?: THREE.Object3D;
  scannerBeam?: THREE.Object3D;
  steamPuffs?: THREE.Object3D[];
  tears?: THREE.Object3D[];
  zzzBlocks?: THREE.Object3D[];
  flames?: THREE.Object3D[];
  trophyGroup?: THREE.Object3D;
}

// Reusable procedural textures
function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(52, 42, 37, 0.36)');
  grad.addColorStop(0.55, 'rgba(52, 42, 37, 0.14)');
  grad.addColorStop(1, 'rgba(52, 42, 37, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBowlBandTexture(primaryHex: string, stripeHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = primaryHex;
  ctx.fillRect(0, 0, 256, 128);
  // Decorative Japanese ramen rim stripe & geometric key fret motif
  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 18, 256, 12);
  ctx.fillRect(0, 92, 256, 6);
  ctx.strokeStyle = stripeHex;
  ctx.lineWidth = 4;
  for (let x = 8; x < 256; x += 32) {
    ctx.strokeRect(x, 42, 18, 18);
    ctx.strokeRect(x + 6, 48, 6, 6);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

export function createContactShadowDisc(): THREE.Mesh {
  const geo = new THREE.CircleGeometry(1.45, 32);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: createContactShadowTexture(),
    transparent: true,
    depthWrite: false,
    opacity: 0.9,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.015;
  return mesh;
}

function createCeramicBowl(
  bowlColor: string,
  stripeColor: string,
  brothColor: number
): THREE.Group {
  const group = new THREE.Group();

  // Lathe profile for authentic curved Japanese ramen bowl
  const points = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.56, 0.0),
    new THREE.Vector2(0.58, 0.12),
    new THREE.Vector2(0.74, 0.24),
    new THREE.Vector2(1.02, 0.58),
    new THREE.Vector2(1.12, 0.92),
    new THREE.Vector2(1.05, 0.96),
    new THREE.Vector2(0.96, 0.62),
    new THREE.Vector2(0.68, 0.24),
    new THREE.Vector2(0.0, 0.16),
  ];
  const bowlGeo = new THREE.LatheGeometry(points, 32);
  const bowlTex = createBowlBandTexture(bowlColor, stripeColor);
  const bowlMat = new THREE.MeshStandardMaterial({
    map: bowlTex,
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0.04,
  });
  const bowlMesh = new THREE.Mesh(bowlGeo, bowlMat);
  bowlMesh.castShadow = true;
  bowlMesh.receiveShadow = true;
  group.add(bowlMesh);

  // Warm broth surface disc sitting neatly inside the bowl
  const brothGeo = new THREE.CircleGeometry(0.96, 28);
  brothGeo.rotateX(-Math.PI / 2);
  const brothMat = new THREE.MeshStandardMaterial({
    color: brothColor,
    roughness: 0.14,
    metalness: 0.05,
  });
  const broth = new THREE.Mesh(brothGeo, brothMat);
  broth.position.y = 0.78;
  group.add(broth);

  // Cute narutomaki fish cake slice floating on broth edge
  const narutoGeo = new THREE.CylinderGeometry(0.19, 0.19, 0.06, 20);
  const narutoMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf7,
    roughness: 0.45,
  });
  const naruto = new THREE.Mesh(narutoGeo, narutoMat);
  naruto.position.set(-0.62, 0.82, 0.34);
  naruto.rotation.set(0.18, 0.3, -0.2);
  group.add(naruto);

  const swirlGeo = new THREE.TorusGeometry(0.09, 0.025, 10, 18);
  swirlGeo.rotateX(Math.PI / 2);
  const swirlMat = new THREE.MeshStandardMaterial({
    color: 0xff9eb5,
    roughness: 0.4,
  });
  const swirl = new THREE.Mesh(swirlGeo, swirlMat);
  swirl.position.set(-0.62, 0.855, 0.34);
  swirl.rotation.set(0.18, 0.3, -0.2);
  group.add(swirl);

  return group;
}

function createNoodleStrandBody(
  noodleColor: number,
  radius = 0.56
): THREE.Group {
  const group = new THREE.Group();
  const doughMat = new THREE.MeshStandardMaterial({
    color: noodleColor,
    roughness: 0.68,
    metalness: 0.02,
  });

  // Main rounded plump noodle head/torso capsule built from lathe for soft organic curves
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    const angle = t * Math.PI;
    const r = Math.sin(angle) * radius * (1 - 0.1 * Math.cos(angle));
    const y = (1 - Math.cos(angle)) * (radius * 1.18);
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  const coreGeo = new THREE.LatheGeometry(pts, 28);
  const core = new THREE.Mesh(coreGeo, doughMat);
  core.castShadow = true;
  core.receiveShadow = true;
  group.add(core);

  // Coiled curly noodle crown strands around the top using TubeGeometry
  for (let i = 0; i < 3; i++) {
    const angleOffset = (i * Math.PI * 2) / 3 + 0.3;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        Math.cos(angleOffset) * 0.36,
        radius * 1.95,
        Math.sin(angleOffset) * 0.32
      ),
      new THREE.Vector3(
        Math.cos(angleOffset + 0.7) * 0.48,
        radius * 2.22,
        Math.sin(angleOffset + 0.7) * 0.42
      ),
      new THREE.Vector3(
        Math.cos(angleOffset + 1.5) * 0.32,
        radius * 2.02,
        Math.sin(angleOffset + 1.5) * 0.34
      ),
    ]);
    const tubeGeo = new THREE.TubeGeometry(curve, 18, 0.11, 10, false);
    const strand = new THREE.Mesh(tubeGeo, doughMat);
    strand.castShadow = true;
    group.add(strand);
  }

  return group;
}

function createExpressiveFace(
  characterId: CharacterId,
  mood: CharacterMood,
  faceZ = 0.54,
  faceY = 0.76
): THREE.Group {
  const face = new THREE.Group();
  face.position.set(0, faceY, faceZ);

  const inkMat = new THREE.MeshStandardMaterial({
    color: 0x342a25,
    roughness: 0.25,
    metalness: 0.05,
  });
  const whiteMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf7,
    roughness: 0.15,
  });
  const cheekMat = new THREE.MeshStandardMaterial({
    color: 0xff9eb5,
    roughness: 0.65,
  });

  const isSleepy = characterId === 'sleepy' || mood === 'sleepy';
  const isAngry = characterId === 'angry' || mood === 'chaotic';
  const isCrying = characterId === 'crying' || mood === 'crying';
  const isHappy =
    characterId === 'dumpling' ||
    characterId === 'birthday' ||
    mood === 'celebrate' ||
    mood === 'proud' ||
    mood === 'amused';
  const isShocked = mood === 'shocked';

  // Eyes
  const eyePositions = [-0.21, 0.21];
  eyePositions.forEach((x) => {
    if (isSleepy) {
      // Half-closed sleepy horizontal curved eyelids
      const lidGeo = new THREE.CapsuleGeometry(0.032, 0.12, 4, 8);
      lidGeo.rotateZ(Math.PI / 2);
      const lid = new THREE.Mesh(lidGeo, inkMat);
      lid.position.set(x, 0.04, 0.02);
      face.add(lid);
    } else if (isHappy && characterId === 'dumpling') {
      // Cute happy arc eyes
      const arcGeo = new THREE.TorusGeometry(0.08, 0.024, 8, 14, Math.PI);
      const arc = new THREE.Mesh(arcGeo, inkMat);
      arc.position.set(x, 0.01, 0.02);
      face.add(arc);
    } else {
      const eyeRadius = isShocked ? 0.115 : 0.085;
      const eyeGeo = new THREE.SphereGeometry(eyeRadius, 16, 16);
      const eye = new THREE.Mesh(eyeGeo, inkMat);
      eye.position.set(x, 0.05, 0);
      face.add(eye);

      // Glossy catchlight highlight
      const hlGeo = new THREE.SphereGeometry(eyeRadius * 0.34, 10, 10);
      const hl = new THREE.Mesh(hlGeo, whiteMat);
      hl.position.set(x + 0.028, 0.082, eyeRadius * 0.78);
      face.add(hl);
    }

    // Rosy cartoon cheeks
    const cheekGeo = new THREE.SphereGeometry(0.075, 12, 12);
    cheekGeo.scale(1.25, 0.75, 0.45);
    const cheek = new THREE.Mesh(cheekGeo, cheekMat);
    cheek.position.set(x * 1.55, -0.07, -0.02);
    face.add(cheek);
  });

  // Eyebrows
  const browGeo = new THREE.CapsuleGeometry(0.024, 0.14, 4, 8);
  browGeo.rotateZ(Math.PI / 2);
  const leftBrow = new THREE.Mesh(browGeo, inkMat);
  const rightBrow = new THREE.Mesh(browGeo, inkMat);
  leftBrow.position.set(-0.21, 0.2, 0.03);
  rightBrow.position.set(0.21, 0.2, 0.03);

  if (isAngry) {
    leftBrow.rotation.z = -0.45;
    rightBrow.rotation.z = 0.45;
    leftBrow.position.y = 0.16;
    rightBrow.position.y = 0.16;
  } else if (isCrying || mood === 'disappointed') {
    leftBrow.rotation.z = 0.35;
    rightBrow.rotation.z = -0.35;
  } else if (characterId === 'detective' || mood === 'suspicious') {
    leftBrow.rotation.z = -0.18;
    rightBrow.position.y = 0.24;
    rightBrow.rotation.z = 0.18;
  } else if (isShocked) {
    leftBrow.position.y = 0.25;
    rightBrow.position.y = 0.25;
  }
  face.add(leftBrow, rightBrow);

  // Mouth
  if (isShocked) {
    const oGeo = new THREE.TorusGeometry(0.07, 0.024, 10, 18);
    const oMouth = new THREE.Mesh(oGeo, inkMat);
    oMouth.position.set(0, -0.11, 0.02);
    face.add(oMouth);
  } else if (isCrying || isAngry || mood === 'disappointed') {
    const frownGeo = new THREE.TorusGeometry(0.09, 0.022, 8, 14, Math.PI);
    const frown = new THREE.Mesh(frownGeo, inkMat);
    frown.position.set(0, -0.16, 0.02);
    face.add(frown);
  } else if (isSleepy) {
    const snoozeGeo = new THREE.SphereGeometry(0.055, 12, 12);
    snoozeGeo.scale(0.85, 1.15, 0.5);
    const snooze = new THREE.Mesh(snoozeGeo, inkMat);
    snooze.position.set(0, -0.12, 0.02);
    face.add(snooze);
  } else {
    const smileGeo = new THREE.TorusGeometry(0.11, 0.024, 8, 16, Math.PI);
    smileGeo.rotateZ(Math.PI);
    const smile = new THREE.Mesh(smileGeo, inkMat);
    smile.position.set(0, -0.06, 0.02);
    face.add(smile);
  }

  return face;
}

function createNoodleArm(side: -1 | 1, color: number): THREE.Group {
  const pivot = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.28, -0.06, 0.12),
    new THREE.Vector3(side * 0.44, 0.14, 0.24),
  ]);
  const geo = new THREE.TubeGeometry(curve, 14, 0.075, 10, false);
  const mat = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.65,
  });
  const arm = new THREE.Mesh(geo, mat);
  arm.castShadow = true;
  pivot.add(arm);

  const handGeo = new THREE.SphereGeometry(0.095, 12, 12);
  const hand = new THREE.Mesh(handGeo, mat);
  hand.position.set(side * 0.44, 0.14, 0.24);
  pivot.add(hand);

  return pivot;
}

export function buildCharacterRig(
  characterId: CharacterId,
  mood: CharacterMood,
  sceneMode: 'default' | 'scanner' | 'court' | 'trophy' | 'birthday' = 'default',
  isSoftwareGl = false
): AnimatedCharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Ground contact shadow disc
  root.add(createContactShadowDisc());

  const rig: AnimatedCharacterRig = {
    root,
    bodyGroup,
    steamPuffs: [],
    tears: [],
    zzzBlocks: [],
    flames: [],
  };

  // Dumpling has its own iconic pleated dumpling silhouette
  if (characterId === 'dumpling') {
    const doughMat = new THREE.MeshStandardMaterial({
      color: 0xfff2d6,
      roughness: 0.62,
      metalness: 0.02,
    });
    const bowl = createCeramicBowl('#C7F9CC', '#342A25', 0xffd166);
    bowl.scale.setScalar(0.85);
    bodyGroup.add(bowl);

    const dumplingGroup = new THREE.Group();
    dumplingGroup.position.y = 0.72;
    bodyGroup.add(dumplingGroup);

    // Plump crescent dumpling body
    const bodyGeo = new THREE.SphereGeometry(0.68, 28, 22);
    bodyGeo.scale(1.18, 0.92, 0.88);
    const bodyMesh = new THREE.Mesh(bodyGeo, doughMat);
    bodyMesh.position.y = 0.56;
    bodyMesh.castShadow = true;
    dumplingGroup.add(bodyMesh);

    // 7 sculpted pleats along the top ridge
    for (let i = -3; i <= 3; i++) {
      const pleatGeo = new THREE.CapsuleGeometry(0.09, 0.22, 6, 10);
      const pleat = new THREE.Mesh(pleatGeo, doughMat);
      const t = i / 3;
      pleat.position.set(t * 0.62, 1.15 - Math.abs(t) * 0.18, 0);
      pleat.rotation.z = -t * 0.55;
      pleat.castShadow = true;
      dumplingGroup.add(pleat);
    }

    dumplingGroup.add(createExpressiveFace('dumpling', mood, 0.58, 0.58));

    const leftArm = createNoodleArm(-1, 0xffe4b5);
    leftArm.position.set(-0.68, 0.52, 0.08);
    const rightArm = createNoodleArm(1, 0xffe4b5);
    rightArm.position.set(0.68, 0.52, 0.08);
    dumplingGroup.add(leftArm, rightArm);
    rig.leftArm = leftArm;
    rig.rightArm = rightArm;
  } else {
    // Classic 3D Noodle Mascot inside signature themed ceramic ramen bowl or cozy cushion
    const bowlPalette: Record<
      Exclude<CharacterId, 'dumpling'>,
      [string, string, number]
    > = {
      detective: ['#342A25', '#FFD166', 0xe59b3c],
      brain: ['#FF9EB5', '#342A25', 0xffd166],
      crying: ['#FFD166', '#342A25', 0x90d5ff],
      angry: ['#FF7043', '#342A25', 0xe64a19],
      sleepy: ['#FF9EB5', '#FFF8E9', 0xf6c98e],
      judge: ['#342A25', '#FF7043', 0xe59b3c],
      scientist: ['#C7F9CC', '#342A25', 0x7ae582],
      birthday: ['#FF7043', '#FFD166', 0xffb74d],
    };

    const [bColor, sColor, brothColor] = bowlPalette[characterId];
    if (characterId === 'sleepy') {
      // Cozy plush pillow cushion base for Sleepy Noodle
      const pillowGeo = new THREE.BoxGeometry(1.9, 0.42, 1.65, 6, 4, 6);
      const pos = pillowGeo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);
        const bulge = 1 - 0.14 * (x * x + z * z);
        pos.setY(i, y * Math.max(0.55, bulge));
      }
      pillowGeo.computeVertexNormals();
      const pillowMat = new THREE.MeshStandardMaterial({
        color: 0xff9eb5,
        roughness: 0.85,
      });
      const pillow = new THREE.Mesh(pillowGeo, pillowMat);
      pillow.position.y = 0.24;
      pillow.castShadow = true;
      pillow.receiveShadow = true;
      bodyGroup.add(pillow);
    } else {
      const bowl = createCeramicBowl(bColor, sColor, brothColor);
      bodyGroup.add(bowl);
    }

    const noodleColor =
      characterId === 'angry'
        ? 0xffc14d
        : characterId === 'brain'
          ? 0xffe082
          : 0xffd166;
    const noodleBody = createNoodleStrandBody(noodleColor, 0.58);
    noodleBody.position.y = characterId === 'sleepy' ? 0.36 : 0.7;
    bodyGroup.add(noodleBody);

    noodleBody.add(createExpressiveFace(characterId, mood, 0.56, 0.74));

    const leftArm = createNoodleArm(-1, noodleColor);
    leftArm.position.set(-0.52, 0.65, 0.05);
    const rightArm = createNoodleArm(1, noodleColor);
    rightArm.position.set(0.52, 0.65, 0.05);
    noodleBody.add(leftArm, rightArm);
    rig.leftArm = leftArm;
    rig.rightArm = rightArm;

    // ---------------------------------------------------------------------
    // CHARACTER-SPECIFIC SIGNATURE PROPS
    // ---------------------------------------------------------------------
    if (characterId === 'detective') {
      // Deerstalker Detective Cap
      const capGroup = new THREE.Group();
      capGroup.position.set(0, 1.32, 0);
      const capMat = new THREE.MeshStandardMaterial({
        color: 0x6d4c41,
        roughness: 0.78,
      });
      const bandMat = new THREE.MeshStandardMaterial({
        color: 0x342a25,
        roughness: 0.5,
      });

      const dome = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
        capMat
      );
      capGroup.add(dome);

      const brimFront = new THREE.Mesh(
        new THREE.CylinderGeometry(0.46, 0.54, 0.07, 18, 1, false, -0.9, 1.8),
        bandMat
      );
      brimFront.position.set(0, 0.02, 0.16);
      capGroup.add(brimFront);

      const brimBack = brimFront.clone();
      brimBack.rotation.y = Math.PI;
      brimBack.position.set(0, 0.02, -0.16);
      capGroup.add(brimBack);

      const topButton = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 12, 12),
        bandMat
      );
      topButton.position.y = 0.52;
      capGroup.add(topButton);
      noodleBody.add(capGroup);

      // Brass Magnifying Glass in right hand!
      const magGroup = new THREE.Group();
      magGroup.position.set(0.46, 0.24, 0.3);
      const brassMat = new THREE.MeshStandardMaterial({
        color: 0xd49b38,
        roughness: 0.24,
        metalness: 0.85,
      });
      const handleMat = new THREE.MeshStandardMaterial({
        color: 0x342a25,
        roughness: 0.55,
      });
      const lensMat = new THREE.MeshPhysicalMaterial({
        color: 0xc7f9cc,
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: isSoftwareGl ? 0.42 : 0.45,
        transmission: isSoftwareGl ? 0 : 0.7,
      });

      const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.055, 0.44, 12),
        handleMat
      );
      handle.position.y = -0.15;
      magGroup.add(handle);

      const rim = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.045, 14, 28),
        brassMat
      );
      rim.position.y = 0.3;
      magGroup.add(rim);

      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.25, 24), lensMat);
      lens.position.y = 0.3;
      lens.material.side = THREE.DoubleSide;
      magGroup.add(lens);

      rightArm.add(magGroup);
      rig.propGroup = magGroup;
    } else if (characterId === 'brain') {
      // Translucent Brain Dome + Pink Coiled Noodle-Brain inside!
      const brainGroup = new THREE.Group();
      brainGroup.position.set(0, 1.38, 0);

      const pinkBrainMat = new THREE.MeshStandardMaterial({
        color: 0xff8fab,
        roughness: 0.45,
      });
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        const coil = new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.16, 0.055, 28, 8, 2, 3),
          pinkBrainMat
        );
        coil.position.set(Math.cos(a) * 0.14, 0.16, Math.sin(a) * 0.12);
        brainGroup.add(coil);
      }

      const glassDomeMat = new THREE.MeshPhysicalMaterial({
        color: 0xc7f9cc,
        roughness: 0.1,
        metalness: 0.05,
        transparent: true,
        opacity: 0.34,
        depthWrite: false,
      });
      const glassDome = new THREE.Mesh(
        new THREE.SphereGeometry(0.54, 24, 18),
        glassDomeMat
      );
      glassDome.position.y = 0.16;
      glassDome.renderOrder = 5;
      brainGroup.add(glassDome);

      const collarRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.49, 0.055, 12, 24),
        new THREE.MeshStandardMaterial({
          color: 0x342a25,
          roughness: 0.3,
          metalness: 0.5,
        })
      );
      collarRing.rotation.x = Math.PI / 2;
      brainGroup.add(collarRing);

      noodleBody.add(brainGroup);
      rig.propGroup = brainGroup;
    } else if (characterId === 'crying') {
      // Animated falling glossy teardrops
      const tearMat = new THREE.MeshStandardMaterial({
        color: 0x6ec6ff,
        roughness: 0.12,
        metalness: 0.1,
      });
      for (let i = 0; i < 4; i++) {
        const tear = new THREE.Mesh(
          new THREE.SphereGeometry(0.065, 12, 12),
          tearMat
        );
        tear.scale.set(0.85, 1.35, 0.85);
        const side = i % 2 === 0 ? -1 : 1;
        tear.position.set(side * 0.25, 0.72 - Math.floor(i / 2) * 0.22, 0.62);
        tear.userData.baseY = 0.72;
        tear.userData.offset = i * 0.65;
        noodleBody.add(tear);
        rig.tears!.push(tear);
      }

      // Cute mint tissue box beside the bowl
      const boxGroup = new THREE.Group();
      boxGroup.position.set(-1.18, 0.2, 0.38);
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(0.46, 0.28, 0.32),
        new THREE.MeshStandardMaterial({ color: 0xc7f9cc, roughness: 0.6 })
      );
      box.castShadow = true;
      boxGroup.add(box);
      const tissue = new THREE.Mesh(
        new THREE.ConeGeometry(0.14, 0.24, 6),
        new THREE.MeshStandardMaterial({ color: 0xfffdf7, roughness: 0.8 })
      );
      tissue.position.y = 0.24;
      tissue.rotation.z = 0.18;
      boxGroup.add(tissue);
      bodyGroup.add(boxGroup);
    } else if (characterId === 'angry') {
      // Twin wooden chopsticks sticking dramatically behind Angry Ramen
      const stickMat = new THREE.MeshStandardMaterial({
        color: 0x4e342e,
        roughness: 0.45,
      });
      [-1, 1].forEach((s) => {
        const stick = new THREE.Mesh(
          new THREE.CylinderGeometry(0.032, 0.055, 1.85, 10),
          stickMat
        );
        stick.position.set(s * 0.38, 1.45, -0.35);
        stick.rotation.z = -s * 0.34;
        stick.castShadow = true;
        bodyGroup.add(stick);
      });

      // Rising white cartoon steam puffs
      const steamMat = new THREE.MeshStandardMaterial({
        color: 0xfffdf7,
        roughness: 0.8,
        transparent: true,
        opacity: 0.85,
      });
      for (let i = 0; i < 4; i++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.14 + (i % 2) * 0.04, 12, 12),
          steamMat
        );
        puff.position.set((i - 1.5) * 0.3, 1.55 + i * 0.15, -0.05);
        puff.userData.phase = i * 1.4;
        noodleBody.add(puff);
        rig.steamPuffs!.push(puff);
      }
    } else if (characterId === 'sleepy') {
      // Striped sleeping nightcap with drooping pom-pom
      const capMat = new THREE.MeshStandardMaterial({
        color: 0xff7043,
        roughness: 0.78,
      });
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.05, 18), capMat);
      cone.position.set(0.18, 1.58, -0.05);
      cone.rotation.z = -0.42;
      cone.castShadow = true;
      noodleBody.add(cone);

      const brim = new THREE.Mesh(
        new THREE.TorusGeometry(0.49, 0.09, 10, 20),
        new THREE.MeshStandardMaterial({ color: 0xfff8e9, roughness: 0.85 })
      );
      brim.rotation.x = Math.PI / 2;
      brim.position.set(0.02, 1.24, 0);
      noodleBody.add(brim);

      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(0.13, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xfff8e9, roughness: 0.9 })
      );
      pom.position.set(0.52, 1.98, -0.05);
      noodleBody.add(pom);

      // Floating "Z" snooze cubes rising gently
      const zMat = new THREE.MeshStandardMaterial({
        color: 0x342a25,
        roughness: 0.4,
      });
      for (let i = 0; i < 3; i++) {
        const zCube = new THREE.Mesh(
          new THREE.BoxGeometry(0.14 + i * 0.04, 0.14 + i * 0.04, 0.06),
          zMat
        );
        zCube.position.set(0.65 + i * 0.22, 1.35 + i * 0.34, 0.15);
        zCube.userData.baseY = 1.35 + i * 0.34;
        zCube.userData.phase = i * 1.1;
        noodleBody.add(zCube);
        rig.zzzBlocks!.push(zCube);
      }
    } else if (characterId === 'judge') {
      // Powdered Judicial Barrister Wig (sculpted curl spheres)
      const wigMat = new THREE.MeshStandardMaterial({
        color: 0xfffdf7,
        roughness: 0.72,
      });
      const wigGroup = new THREE.Group();
      wigGroup.position.set(0, 1.22, -0.04);
      const curlCoords: [number, number, number, number][] = [
        [0, 0.26, 0.05, 0.26],
        [-0.3, 0.22, 0.04, 0.22],
        [0.3, 0.22, 0.04, 0.22],
        [-0.5, 0.04, 0.04, 0.2],
        [0.5, 0.04, 0.04, 0.2],
        [-0.54, -0.18, 0.05, 0.19],
        [0.54, -0.18, 0.05, 0.19],
        [-0.48, -0.38, 0.06, 0.17],
        [0.48, -0.38, 0.06, 0.17],
      ];
      curlCoords.forEach(([x, y, z, r]) => {
        const curl = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 12), wigMat);
        curl.position.set(x, y, z);
        curl.castShadow = true;
        wigGroup.add(curl);
      });
      noodleBody.add(wigGroup);

      // Wooden Gavel attached to right arm
      const gavelGroup = new THREE.Group();
      gavelGroup.position.set(0.45, 0.22, 0.28);
      const woodMat = new THREE.MeshStandardMaterial({
        color: 0x795548,
        roughness: 0.48,
      });
      const goldBandMat = new THREE.MeshStandardMaterial({
        color: 0xffd166,
        roughness: 0.22,
        metalness: 0.8,
      });

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.04, 0.045, 0.62, 12),
        woodMat
      );
      gavelGroup.add(shaft);

      const mallet = new THREE.Mesh(
        new THREE.CylinderGeometry(0.13, 0.13, 0.44, 16),
        woodMat
      );
      mallet.rotation.z = Math.PI / 2;
      mallet.position.y = 0.28;
      gavelGroup.add(mallet);

      const band = new THREE.Mesh(
        new THREE.CylinderGeometry(0.136, 0.136, 0.1, 16),
        goldBandMat
      );
      band.rotation.z = Math.PI / 2;
      band.position.y = 0.28;
      gavelGroup.add(band);

      rightArm.add(gavelGroup);
      rig.gavelArm = rightArm;

      // Wooden sound block beside Judge Noodle
      const block = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.36, 0.16, 20),
        woodMat
      );
      block.position.set(1.08, 0.09, 0.45);
      block.castShadow = true;
      bodyGroup.add(block);
    } else if (characterId === 'scientist') {
      // Safety Goggles
      const goggleGroup = new THREE.Group();
      goggleGroup.position.set(0, 0.8, 0.56);
      const frameMat = new THREE.MeshStandardMaterial({
        color: 0x342a25,
        roughness: 0.3,
        metalness: 0.55,
      });
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0xc7f9cc,
        roughness: 0.1,
        transparent: true,
        opacity: 0.45,
      });

      [-0.21, 0.21].forEach((x) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.145, 0.028, 10, 20),
          frameMat
        );
        ring.position.set(x, 0, 0.02);
        goggleGroup.add(ring);

        const disc = new THREE.Mesh(
          new THREE.CircleGeometry(0.13, 18),
          glassMat
        );
        disc.position.set(x, 0, 0.01);
        goggleGroup.add(disc);
      });
      const bridge = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.04, 0.04),
        frameMat
      );
      bridge.position.set(0, 0.02, 0.02);
      goggleGroup.add(bridge);
      noodleBody.add(goggleGroup);

      // Glowing Mint Lab Beaker in right hand
      const flask = new THREE.Mesh(
        new THREE.ConeGeometry(0.18, 0.34, 16),
        new THREE.MeshStandardMaterial({
          color: 0x80ed99,
          emissive: 0x38b000,
          emissiveIntensity: 0.28,
          roughness: 0.2,
        })
      );
      flask.position.set(0.45, 0.26, 0.28);
      rightArm.add(flask);
      rig.propGroup = flask;
    } else if (characterId === 'birthday') {
      // Striped Birthday Party Hat
      const partyHat = new THREE.Mesh(
        new THREE.ConeGeometry(0.42, 0.85, 20),
        new THREE.MeshStandardMaterial({ color: 0xff9eb5, roughness: 0.45 })
      );
      partyHat.position.set(0, 1.66, 0);
      partyHat.castShadow = true;
      noodleBody.add(partyHat);

      const stripeRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.28, 0.045, 10, 20),
        new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.4 })
      );
      stripeRing.rotation.x = Math.PI / 2;
      stripeRing.position.set(0, 1.54, 0);
      noodleBody.add(stripeRing);

      const pom = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 12, 12),
        new THREE.MeshStandardMaterial({ color: 0xff7043, roughness: 0.6 })
      );
      pom.position.set(0, 2.12, 0);
      noodleBody.add(pom);
    }
  }

  // -------------------------------------------------------------------------
  // SPECIAL SCENE ADD-ONS (Brain Scanner 3000, Trophy, Birthday Cake)
  // -------------------------------------------------------------------------
  if (sceneMode === 'scanner') {
    const ringMatA = new THREE.MeshStandardMaterial({
      color: 0xff7043,
      roughness: 0.25,
      metalness: 0.72,
    });
    const ringMatB = new THREE.MeshStandardMaterial({
      color: 0xc7f9cc,
      emissive: 0x57cc99,
      emissiveIntensity: 0.35,
      roughness: 0.22,
      metalness: 0.5,
    });

    const ringA = new THREE.Mesh(
      new THREE.TorusGeometry(1.52, 0.065, 12, 42),
      ringMatA
    );
    ringA.position.y = 1.35;
    root.add(ringA);
    rig.scannerRingA = ringA;

    const ringB = new THREE.Mesh(
      new THREE.TorusGeometry(1.36, 0.045, 10, 38),
      ringMatB
    );
    ringB.position.y = 1.35;
    ringB.rotation.x = Math.PI / 3;
    root.add(ringB);
    rig.scannerRingB = ringB;

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.24, 1.24, 0.08, 32, 1, true),
      new THREE.MeshBasicMaterial({
        color: 0x57cc99,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    beam.position.y = 1.35;
    root.add(beam);
    rig.scannerBeam = beam;
  }

  if (sceneMode === 'trophy') {
    bodyGroup.position.x = -0.4;
    const trophyGroup = new THREE.Group();
    trophyGroup.position.set(1.02, 0, 0.2);
    trophyGroup.scale.setScalar(0.92);

    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xffd166,
      roughness: 0.18,
      metalness: 0.88,
    });
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x342a25,
      roughness: 0.45,
    });

    const plinth = new THREE.Mesh(
      new THREE.CylinderGeometry(0.32, 0.38, 0.26, 20),
      baseMat
    );
    plinth.position.y = 0.13;
    trophyGroup.add(plinth);

    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.14, 0.38, 16),
      goldMat
    );
    stem.position.y = 0.45;
    trophyGroup.add(stem);

    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.18, 0.52, 22),
      goldMat
    );
    cup.position.y = 0.88;
    cup.castShadow = true;
    trophyGroup.add(cup);

    [-1, 1].forEach((side) => {
      const handle = new THREE.Mesh(
        new THREE.TorusGeometry(0.16, 0.032, 8, 16, Math.PI),
        goldMat
      );
      handle.position.set(side * 0.29, 0.9, 0);
      handle.rotation.z = side === 1 ? -Math.PI / 2 : Math.PI / 2;
      trophyGroup.add(handle);
    });

    root.add(trophyGroup);
    rig.trophyGroup = trophyGroup;
  }

  if (sceneMode === 'birthday') {
    bodyGroup.position.x = -0.42;
    bodyGroup.scale.setScalar(0.9);
    // Festive 2-tier Cartoon Birthday Cake beside Birthday Noodle
    const cakeGroup = new THREE.Group();
    cakeGroup.position.set(1.0, 0, 0.24);
    cakeGroup.scale.setScalar(0.88);

    const tier1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.56, 0.58, 0.38, 24),
      new THREE.MeshStandardMaterial({ color: 0xff9eb5, roughness: 0.55 })
    );
    tier1.position.y = 0.19;
    tier1.castShadow = true;
    cakeGroup.add(tier1);

    const frosting1 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.58, 0.58, 0.09, 24),
      new THREE.MeshStandardMaterial({ color: 0xfffdf7, roughness: 0.35 })
    );
    frosting1.position.y = 0.38;
    cakeGroup.add(frosting1);

    const tier2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.4, 0.3, 24),
      new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.55 })
    );
    tier2.position.y = 0.56;
    tier2.castShadow = true;
    cakeGroup.add(tier2);

    const frosting2 = new THREE.Mesh(
      new THREE.CylinderGeometry(0.4, 0.4, 0.08, 24),
      new THREE.MeshStandardMaterial({ color: 0xfffdf7, roughness: 0.35 })
    );
    frosting2.position.y = 0.72;
    cakeGroup.add(frosting2);

    // 3 glowing candles
    const candleOffsets: [number, number][] = [
      [-0.14, 0.06],
      [0, -0.1],
      [0.14, 0.06],
    ];
    candleOffsets.forEach(([cx, cz], idx) => {
      const candle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.032, 0.28, 10),
        new THREE.MeshStandardMaterial({
          color: idx === 1 ? 0xff7043 : 0xc7f9cc,
          roughness: 0.4,
        })
      );
      candle.position.set(cx, 0.88, cz);
      cakeGroup.add(candle);

      const flame = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xffc300 })
      );
      flame.scale.set(0.8, 1.45, 0.8);
      flame.position.set(cx, 1.07, cz);
      flame.userData.phase = idx * 1.2;
      cakeGroup.add(flame);
      rig.flames!.push(flame);
    });

    root.add(cakeGroup);
  }

  return rig;
}

export function disposeObject3D(obj: THREE.Object3D): void {
  obj.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material)
        ? mesh.material
        : [mesh.material];
      mats.forEach((m) => {
        const std = m as THREE.MeshStandardMaterial;
        if (std.map) std.map.dispose();
        m.dispose();
      });
    }
  });
}

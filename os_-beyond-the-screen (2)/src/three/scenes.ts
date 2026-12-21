import * as THREE from 'three';
import { SceneId } from '../data/exhibitionData';
import { MaterialLibrary } from './materials';
import {
  AnimatedConduit,
  LabelAnchorSpec,
  addContactShadow,
  createAllInOneMac,
  createCrtMonitor,
  createDataConduit,
  createHeroCpu,
  createKeyboard,
  createLaptop,
  createMonitor,
  createMotherboard,
  createMouse,
  createOsCore,
  createPcTower,
  createPedestal,
  createVintageTower,
  tagInteractive,
} from './models';

export interface SceneBundle {
  id: SceneId;
  group: THREE.Group;
  interactiveRoots: THREE.Object3D[];
  labelAnchors?: LabelAnchorSpec[];
  setExplodeTarget?: (amount: number) => void;
  getExplodeAmount?: () => number;
  setParticleRatio?: (ratio: number) => void;
  update: (elapsed: number, delta: number, activeNodeId: string | null) => void;
}

const _pos = new THREE.Vector3();

function updateConduits(conduits: AnimatedConduit[], elapsed: number): void {
  for (let i = 0; i < conduits.length; i++) {
    const c = conduits[i];
    for (let j = 0; j < c.pulses.length; j++) {
      const p = c.pulses[j];
      const offset = (p.userData.offset as number) || 0;
      let t = (elapsed * c.speed + offset) % 1;
      if (c.reverse) t = 1 - t;
      c.curve.getPointAt(t, _pos);
      p.position.copy(_pos);
    }
  }
}

function createStarfield(count: number, radiusMin: number, radiusMax: number): THREE.Points {
  const geo = new THREE.BufferGeometry();
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const c1 = new THREE.Color(0x00e5ff);
  const c2 = new THREE.Color(0x287bff);
  const c3 = new THREE.Color(0x815cff);
  const tmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const r = radiusMin + Math.random() * (radiusMax - radiusMin);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.65 + 2;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const pick = i % 3;
    tmp.copy(pick === 0 ? c1 : pick === 1 ? c2 : c3);
    tmp.lerp(new THREE.Color(0xffffff), 0.25);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.PointsMaterial({
    size: 0.11,
    vertexColors: true,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  return new THREE.Points(geo, mat);
}

/**
 * Shared dark digital museum floor extending cleanly into horizon fog.
 */
function addMuseumFloor(group: THREE.Group, mats: MaterialLibrary): void {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(76, 76), mats.floorGrid);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = 0;
  floor.receiveShadow = true;
  group.add(floor);
}

/**
 * SCENE 01 — THE AWAKENING
 * Digital universe, glowing particles, data streams, floating hardware shards, monumental Hero CPU.
 */
function buildScene01(mats: MaterialLibrary, particleCount: number): SceneBundle {
  const group = new THREE.Group();
  const conduits: AnimatedConduit[] = [];

  // Distant digital floor below floating CPU
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), mats.floorGrid);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.4;
  group.add(floor);

  const stars = createStarfield(particleCount, 7, 30);
  group.add(stars);

  // Monumental floating CPU centerpiece
  const { group: heroCpu, innerRings } = createHeroCpu(mats, 1.48);
  heroCpu.position.set(0, 0.9, 0);
  heroCpu.rotation.x = 0.28;
  group.add(heroCpu);

  // Floating orbital miniature hardware accents (RAM sticks & silicon wafers)
  const floaters: Array<{ obj: THREE.Object3D; angle: number; radius: number; y: number; speed: number }> = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const radius = 5.6 + (i % 2) * 1.1;
    const shard = new THREE.Group();
    const wafer = new THREE.Mesh(
      new THREE.BoxGeometry(i % 2 === 0 ? 1.1 : 0.42, 0.08, i % 2 === 0 ? 0.34 : 0.95),
      i % 2 === 0 ? mats.pcb : mats.gunmetal,
    );
    shard.add(wafer);
    const trim = new THREE.Mesh(
      new THREE.BoxGeometry(i % 2 === 0 ? 0.95 : 0.14, 0.095, i % 2 === 0 ? 0.08 : 0.72),
      i % 3 === 0 ? mats.emissiveCyan : i % 3 === 1 ? mats.emissiveViolet : mats.emissiveBlue,
    );
    shard.add(trim);
    const y = -0.3 + Math.sin(angle * 2) * 1.4;
    shard.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
    group.add(shard);
    floaters.push({ obj: shard, angle, radius, y, speed: 0.14 + (i % 3) * 0.03 });

    // Energy stream toward center CPU
    conduits.push(
      createDataConduit(
        group,
        mats,
        [
          new THREE.Vector3(Math.cos(angle) * (radius - 0.5), y, Math.sin(angle) * (radius - 0.5)),
          new THREE.Vector3(Math.cos(angle + 0.3) * 3.8, y * 0.4 + 1.1, Math.sin(angle + 0.3) * 3.8),
          new THREE.Vector3(Math.cos(angle) * 2.1, 0.9, Math.sin(angle) * 2.1),
        ],
        i % 2 === 0 ? 'cyan' : 'violet',
        2,
        0.24,
        0.02,
      ),
    );
  }

  // Sweeping background light arcs
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    conduits.push(
      createDataConduit(
        group,
        mats,
        [
          new THREE.Vector3(Math.cos(a) * 13, -2.3, Math.sin(a) * 13),
          new THREE.Vector3(Math.cos(a + 0.3) * 6.5, 1.8, Math.sin(a + 0.3) * 6.5),
          new THREE.Vector3(0, 0.9, 0),
        ],
        i % 2 === 0 ? 'blue' : 'cyan',
        2,
        0.18,
        0.022,
      ),
    );
  }

  return {
    id: 1,
    group,
    interactiveRoots: [],
    setParticleRatio: (ratio: number) => {
      stars.geometry.setDrawRange(0, Math.floor(particleCount * THREE.MathUtils.clamp(ratio, 0.25, 1)));
    },
    update: (elapsed) => {
      heroCpu.rotation.y = elapsed * 0.16;
      heroCpu.position.y = 0.92 + Math.sin(elapsed * 0.9) * 0.18;
      innerRings[0].rotation.z = elapsed * 0.42;
      innerRings[1].rotation.z = -elapsed * 0.32;
      innerRings[2].rotation.z = elapsed * 0.18;
      stars.rotation.y = elapsed * 0.015;
      floaters.forEach((f) => {
        const ang = f.angle + elapsed * f.speed * 0.25;
        f.obj.position.set(Math.cos(ang) * f.radius, f.y + Math.sin(elapsed + f.angle) * 0.28, Math.sin(ang) * f.radius);
        f.obj.rotation.y = -ang;
        f.obj.rotation.x = Math.sin(elapsed * 0.7 + f.angle) * 0.25;
      });
      updateConduits(conduits, elapsed);
    },
  };
}

/**
 * SCENE 02 — UNDERSTANDING THE OS
 * Workstation pedestal with Monitor, Keyboard, Mouse, Glass-Panel PC Tower, and hovering OS Core.
 */
function buildScene02(mats: MaterialLibrary): SceneBundle {
  const group = new THREE.Group();
  const conduits: AnimatedConduit[] = [];
  const interactiveRoots: THREE.Object3D[] = [];

  addMuseumFloor(group, mats);

  // Main wide circular exhibition platform
  const deck = createPedestal(mats, 4.15, 0.24, 'cyan');
  group.add(deck);
  const deckTopY = 0.27;

  //Sleek dark desk table sitting on pedestal
  const deskGroup = new THREE.Group();
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.09, 2.55), mats.darkChassis);
  deskTop.position.set(0.3, 0.72, 0.2);
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  const deskTrim = new THREE.Mesh(new THREE.BoxGeometry(5.62, 0.02, 2.57), mats.emissiveBlue);
  deskTrim.position.set(0.3, 0.72, 0.2);
  deskGroup.add(deskTrim);

  [-2.15, 2.75].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.45, 1.8), mats.gunmetal);
    leg.position.set(lx, 0.48, 0.2);
    leg.castShadow = true;
    deskGroup.add(leg);
  });
  group.add(deskGroup);

  const surfaceY = 0.765;

  // Monitor
  const monitor = createMonitor(mats, mats.screenOsDemo, 2.72, 1.54);
  monitor.position.set(-0.25, surfaceY, -0.35);
  tagInteractive(monitor, 's2-monitor', 'Monitor');
  group.add(monitor);
  interactiveRoots.push(monitor);

  // Mechanical Keyboard
  const keyboard = createKeyboard(mats, 'modern');
  keyboard.position.set(-0.25, surfaceY, 0.92);
  tagInteractive(keyboard, 's2-keyboard', 'Keyboard');
  group.add(keyboard);
  interactiveRoots.push(keyboard);

  // Sculpted Mouse
  const mouse = createMouse(mats, 'modern');
  mouse.position.set(1.08, surfaceY, 0.96);
  tagInteractive(mouse, 's2-mouse', 'Mouse');
  group.add(mouse);
  interactiveRoots.push(mouse);

  // PC Tower (CPU / Hardware) with reversible Exploded View & internal interactive tags
  const pcTowerRig = createPcTower(mats, true);
  const pcTower = pcTowerRig.group;
  const fans = pcTowerRig.fans;
  pcTower.position.set(2.22, surfaceY, -0.1);
  pcTower.rotation.y = -0.32;
  // Tag outer tower parts without overwriting internal component nodeIds
  pcTower.traverse((child) => {
    if ((child as THREE.Mesh).isMesh && !child.userData?.nodeId) {
      child.userData.nodeId = 's2-cpu';
      child.userData.label = 'PC Tower';
    }
  });
  pcTower.userData.nodeId = 's2-cpu';
  group.add(pcTower);
  const baseInteractiveRoots = [...interactiveRoots, pcTower];
  const explodedInteractiveRoots = [...interactiveRoots, ...pcTowerRig.internalRoots, pcTower];
  interactiveRoots.push(...pcTowerRig.internalRoots, pcTower);

  // Contact shadows on desk
  addContactShadow(group, mats, 0.65, 0.45, surfaceY + 0.005).position.set(-0.25, surfaceY + 0.005, -0.35);
  addContactShadow(group, mats, 0.95, 0.42, surfaceY + 0.005).position.set(-0.25, surfaceY + 0.005, 0.92);
  addContactShadow(group, mats, 0.58, 0.9, surfaceY + 0.005).position.set(2.22, surfaceY + 0.005, -0.1);

  // Hovering OS Core connecting every device
  const { group: osCore, spinners } = createOsCore(mats, 0.86);
  osCore.position.set(-2.35, 2.25, 0.25);
  tagInteractive(osCore, 's2-os-core', 'Operating System Core');
  group.add(osCore);
  interactiveRoots.push(osCore);

  // Pedestal ring beneath OS core
  const coreBase = createPedestal(mats, 0.82, 0.16, 'violet');
  coreBase.position.set(-2.35, deckTopY - 0.03, 0.25);
  group.add(coreBase);

  // Glowing data conduits linking OS Core <-> Monitor, Keyboard, Mouse, PC Tower
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(-2.35, 2.25, 0.25),
        new THREE.Vector3(-1.5, 2.15, -0.1),
        new THREE.Vector3(-0.7, 1.85, -0.35),
      ],
      'cyan',
      2,
      0.38,
      0.024,
    ),
  );
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(-2.35, 2.0, 0.35),
        new THREE.Vector3(-1.7, 1.25, 0.88),
        new THREE.Vector3(-0.95, 0.84, 0.92),
      ],
      'blue',
      2,
      0.36,
      0.022,
    ),
  );
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(-2.35, 2.55, 0.1),
        new THREE.Vector3(-0.1, 3.05, -0.9),
        new THREE.Vector3(2.1, 2.25, -0.15),
      ],
      'violet',
      3,
      0.32,
      0.026,
    ),
  );

  let explodeTarget = 0;
  let explodeCurrent = 0;

  return {
    id: 2,
    group,
    interactiveRoots,
    labelAnchors: pcTowerRig.labelAnchors,
    setExplodeTarget: (amount: number) => {
      explodeTarget = THREE.MathUtils.clamp(amount, 0, 1);
    },
    getExplodeAmount: () => explodeCurrent,
    update: (elapsed, delta) => {
      const nextExplode =
        delta > 0
          ? THREE.MathUtils.damp(explodeCurrent, explodeTarget, 5.2, delta)
          : explodeTarget;
      explodeCurrent = Math.abs(nextExplode - explodeTarget) < 0.001 ? explodeTarget : nextExplode;

      // Apply smooth reversible Exploded View offsets (reusing existing geometry & materials)
      for (let i = 0; i < pcTowerRig.explodeTargets.length; i++) {
        const et = pcTowerRig.explodeTargets[i];
        et.obj.position.set(
          et.restPos.x + et.explodedOffset.x * explodeCurrent,
          et.restPos.y + et.explodedOffset.y * explodeCurrent,
          et.restPos.z + et.explodedOffset.z * explodeCurrent,
        );
        if (et.restRot && et.explodedRotOffset) {
          et.obj.rotation.set(
            et.restRot.x + et.explodedRotOffset.x * explodeCurrent,
            et.restRot.y + et.explodedRotOffset.y * explodeCurrent,
            et.restRot.z + et.explodedRotOffset.z * explodeCurrent,
          );
        }
      }

      // Switch raycast root priority so clicking internal parts works cleanly when exploded
      const desired = explodeCurrent > 0.18 ? explodedInteractiveRoots : baseInteractiveRoots;
      interactiveRoots.length = 0;
      for (let i = 0; i < desired.length; i++) interactiveRoots.push(desired[i]);

      fans.forEach((f) => {
        f.rotation.z += delta * 5.2;
      });
      osCore.position.y = 2.22 + Math.sin(elapsed * 1.4) * 0.12;
      spinners[0].rotation.y = elapsed * 0.65;
      spinners[1].rotation.x = -elapsed * 0.35;
      spinners[2].rotation.z = elapsed * 0.55;
      spinners[3].rotation.y = -elapsed * 0.48;
      spinners[4].rotation.z = elapsed * 0.25;
      updateConduits(conduits, elapsed);
    },
  };
}

/**
 * SCENE 03 — INSIDE THE SYSTEM
 * 3D Interactive System Flow: USER -> APPLICATION -> OPERATING SYSTEM -> HARDWARE -> RESULT
 */
function buildScene03(mats: MaterialLibrary): SceneBundle {
  const group = new THREE.Group();
  const conduits: AnimatedConduit[] = [];
  const interactiveRoots: THREE.Object3D[] = [];

  addMuseumFloor(group, mats);

  // Subtle curved stage floor band
  const stageRing = new THREE.Mesh(
    new THREE.TorusGeometry(5.6, 0.035, 10, 80, Math.PI * 0.9),
    mats.emissiveBlue,
  );
  stageRing.rotation.x = Math.PI / 2;
  stageRing.rotation.z = Math.PI * 0.05;
  stageRing.position.set(0, 0.03, 0.4);
  group.add(stageRing);

  // 1. USER Station (Left)
  const userGroup = new THREE.Group();
  const userPed = createPedestal(mats, 1.55, 0.26, 'cyan');
  userGroup.add(userPed);
  const userKb = createKeyboard(mats, 'modern');
  userKb.scale.setScalar(0.86);
  userKb.position.set(-0.2, 0.3, 0.45);
  userGroup.add(userKb);
  const userMouse = createMouse(mats, 'modern');
  userMouse.position.set(0.75, 0.3, 0.48);
  userGroup.add(userMouse);
  // Stylized holographic touch display frame & user visor emblem
  const touchFrame = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.9, 0.06), mats.gunmetal);
  touchFrame.position.set(0, 1.15, -0.35);
  touchFrame.rotation.x = -0.18;
  userGroup.add(touchFrame);
  const touchScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.78), mats.screenWeb);
  touchScreen.position.set(0, 1.15, -0.31);
  touchScreen.rotation.x = -0.18;
  userGroup.add(touchScreen);
  // Stylized sculpted user figure ring behind console
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 20), mats.emissiveCyan);
  head.position.set(0, 2.08, -0.58);
  userGroup.add(head);
  const shoulders = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.1, 14, 28, Math.PI),
    mats.brushedAluminum,
  );
  shoulders.position.set(0, 1.58, -0.58);
  userGroup.add(shoulders);

  userGroup.position.set(-4.65, 0, 0.6);
  userGroup.rotation.y = 0.32;
  tagInteractive(userGroup, 'flow-user', 'USER');
  group.add(userGroup);
  interactiveRoots.push(userGroup);

  // 2. APPLICATION Station (Mid-Left)
  const appGroup = new THREE.Group();
  appGroup.add(createPedestal(mats, 1.5, 0.26, 'blue'));
  const appPanels: THREE.Mesh[] = [];
  const layerConfigs = [
    { z: -0.35, y: 1.52, scale: 1.0, mat: mats.screenAppStack },
    { z: 0.02, y: 1.38, scale: 0.9, mat: mats.screenOffice },
    { z: 0.38, y: 1.24, scale: 0.8, mat: mats.glassHologram },
  ];
  layerConfigs.forEach((cfg) => {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.85 * cfg.scale, 1.15 * cfg.scale, 0.05), mats.gunmetal);
    frame.position.set(0, cfg.y, cfg.z);
    frame.castShadow = true;
    appGroup.add(frame);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(1.74 * cfg.scale, 1.04 * cfg.scale), cfg.mat);
    face.position.set(0, cfg.y, cfg.z + 0.032);
    appGroup.add(face);
    appPanels.push(frame);
  });
  appGroup.position.set(-1.55, 0, -0.55);
  appGroup.rotation.y = 0.14;
  tagInteractive(appGroup, 'flow-app', 'APPLICATION');
  group.add(appGroup);
  interactiveRoots.push(appGroup);

  // 3. OPERATING SYSTEM Core Station (Mid-Right)
  const osGroup = new THREE.Group();
  osGroup.add(createPedestal(mats, 1.65, 0.26, 'violet'));
  const { group: osCore, spinners } = createOsCore(mats, 1.02);
  osCore.position.set(0, 1.72, 0);
  osGroup.add(osCore);
  osGroup.position.set(1.55, 0, -0.55);
  osGroup.rotation.y = -0.14;
  tagInteractive(osGroup, 'flow-os', 'OPERATING SYSTEM');
  group.add(osGroup);
  interactiveRoots.push(osGroup);

  // 4. HARDWARE Motherboard Station (Right)
  const hwGroup = new THREE.Group();
  hwGroup.add(createPedestal(mats, 1.72, 0.26, 'blue'));
  const mobo = createMotherboard(mats, 0.98);
  mobo.position.set(0, 1.18, 0);
  mobo.rotation.x = 0.58;
  mobo.rotation.y = -0.15;
  hwGroup.add(mobo);
  hwGroup.position.set(4.65, 0, 0.6);
  hwGroup.rotation.y = -0.32;
  tagInteractive(hwGroup, 'flow-hardware', 'HARDWARE');
  group.add(hwGroup);
  interactiveRoots.push(hwGroup);

  // Forward Command Conduits (Cyan / Blue)
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(-3.3, 1.45, 0.2),
        new THREE.Vector3(-2.6, 1.75, -0.25),
        new THREE.Vector3(-2.15, 1.55, -0.45),
      ],
      'cyan',
      3,
      0.55,
      0.04,
    ),
  );
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(-0.7, 1.55, -0.55),
        new THREE.Vector3(0, 1.85, -0.85),
        new THREE.Vector3(0.75, 1.72, -0.55),
      ],
      'blue',
      3,
      0.55,
      0.04,
    ),
  );
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(2.35, 1.65, -0.35),
        new THREE.Vector3(3.15, 1.82, 0.05),
        new THREE.Vector3(3.65, 1.4, 0.4),
      ],
      'violet',
      3,
      0.55,
      0.04,
    ),
  );

  // Active stage glowing halo rings positioned beneath each pedestal
  const stageHalos = new Map<string, THREE.Mesh>();
  const makeStageHalo = (nodeId: string, parent: THREE.Group, radius: number, colorHex: number) => {
    const haloMat = new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
    });
    const halo = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.065, 10, 48), haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = 0.08;
    parent.add(halo);
    stageHalos.set(nodeId, halo);
  };

  makeStageHalo('flow-user', userGroup, 1.82, 0x00e5ff);
  makeStageHalo('flow-app', appGroup, 1.76, 0x287bff);
  makeStageHalo('flow-os', osGroup, 1.92, 0x815cff);
  makeStageHalo('flow-hardware', hwGroup, 1.98, 0x287bff);

  // Return Response Conduits (HARDWARE -> OS -> APPLICATION -> USER) alongside forward Requests
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(3.65, 1.05, 0.65),
        new THREE.Vector3(3.05, 0.92, 0.25),
        new THREE.Vector3(2.35, 1.15, -0.15),
      ],
      'violet',
      2,
      0.5,
      0.025,
    ),
  );
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(0.75, 1.15, -0.35),
        new THREE.Vector3(0, 0.92, -0.15),
        new THREE.Vector3(-0.7, 1.15, -0.35),
      ],
      'violet',
      2,
      0.5,
      0.025,
    ),
  );
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(-2.15, 1.15, -0.25),
        new THREE.Vector3(-2.75, 0.92, 0.15),
        new THREE.Vector3(-3.3, 1.05, 0.45),
      ],
      'cyan',
      2,
      0.5,
      0.025,
    ),
  );

  // Return Result Arch Conduit (sweeping high arc showing Result back to User)
  conduits.push(
    createDataConduit(
      group,
      mats,
      [
        new THREE.Vector3(4.5, 2.05, 0.5),
        new THREE.Vector3(2.2, 3.35, 1.15),
        new THREE.Vector3(0, 3.65, 1.35),
        new THREE.Vector3(-2.2, 3.35, 1.15),
        new THREE.Vector3(-4.5, 2.05, 0.5),
      ],
      'cyan',
      4,
      0.34,
      0.032,
      false,
    ),
  );

  // 3D Label Anchors for Flow Stages
  const mkAnchor = (parent: THREE.Group, y: number) => {
    const a = new THREE.Object3D();
    a.position.set(0, y, 0);
    parent.add(a);
    return a;
  };
  const labelAnchors: LabelAnchorSpec[] = [
    { id: 'flow-user', label: 'USER', sublabel: '1 · Request Input', anchor: mkAnchor(userGroup, 2.55), accent: 'cyan' },
    { id: 'flow-app', label: 'APPLICATION', sublabel: '2 · System Call', anchor: mkAnchor(appGroup, 2.4), accent: 'blue' },
    { id: 'flow-os', label: 'OS KERNEL', sublabel: '3 · Resource Manager', anchor: mkAnchor(osGroup, 3.0), accent: 'violet' },
    { id: 'flow-hardware', label: 'HARDWARE', sublabel: '4 · Execution', anchor: mkAnchor(hwGroup, 2.35), accent: 'blue' },
  ];

  return {
    id: 3,
    group,
    interactiveRoots,
    labelAnchors,
    update: (elapsed, delta, activeNodeId) => {
      osCore.position.y = 1.72 + Math.sin(elapsed * 1.4) * 0.1;
      spinners[0].rotation.y = elapsed * (activeNodeId === 'flow-os' ? 1.65 : 0.7);
      spinners[1].rotation.x = -elapsed * 0.45;
      spinners[2].rotation.z = elapsed * 0.65;
      spinners[3].rotation.y = -elapsed * 0.5;
      spinners[4].rotation.z = elapsed * 0.3;

      appPanels.forEach((p, idx) => {
        p.position.y = 1.52 - idx * 0.14 + Math.sin(elapsed * 1.5 + idx * 0.8) * 0.05;
      });
      mobo.position.y = 1.18 + Math.sin(elapsed * 1.2) * 0.06;

      // Animate pedestal active highlight halos smoothly
      stageHalos.forEach((halo, id) => {
        const mat = halo.material as THREE.MeshBasicMaterial;
        const isResultActive = activeNodeId === 'flow-result';
        const targetOpacity =
          activeNodeId === id ? 0.92 : isResultActive ? 0.48 : 0.08;
        mat.opacity = delta > 0
          ? THREE.MathUtils.damp(mat.opacity, targetOpacity, 6.5, delta)
          : targetOpacity;
        const targetScale = activeNodeId === id ? 1.06 + Math.sin(elapsed * 3.5) * 0.03 : 1.0;
        halo.scale.setScalar(
          delta > 0 ? THREE.MathUtils.damp(halo.scale.x, targetScale, 6.5, delta) : targetScale,
        );
      });

      updateConduits(conduits, elapsed);
    },
  };
}

/**
 * SCENE 04 — SYSTEM SHOWCASE
 * Three illuminated exhibition zones: MS-DOS (CRT), Windows (Modern Desktop), macOS (All-in-One).
 */
function buildScene04(mats: MaterialLibrary): SceneBundle {
  const group = new THREE.Group();
  const interactiveRoots: THREE.Object3D[] = [];
  const allFans: THREE.Object3D[] = [];

  addMuseumFloor(group, mats);

  // Subtle curved exhibition backdrop divider wall segments
  const arcWall = new THREE.Mesh(
    new THREE.CylinderGeometry(11.5, 11.5, 4.2, 48, 1, true, Math.PI * 0.72, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({
      color: 0x071226,
      roughness: 0.75,
      metalness: 0.25,
      side: THREE.BackSide,
    }),
  );
  arcWall.position.y = 2.1;
  group.add(arcWall);

  // ZONE A — MS-DOS (Left)
  const dosGroup = new THREE.Group();
  dosGroup.add(createPedestal(mats, 2.05, 0.26, 'cyan'));
  const deskDos = new THREE.Mesh(new THREE.BoxGeometry(3.05, 0.08, 1.85), mats.vintageDarkBeige);
  deskDos.position.set(0, 0.56, 0);
  deskDos.castShadow = true;
  deskDos.receiveShadow = true;
  dosGroup.add(deskDos);

  const crt = createCrtMonitor(mats);
  crt.scale.setScalar(0.86);
  crt.position.set(-0.35, 0.6, -0.15);
  dosGroup.add(crt);

  const dosTower = createVintageTower(mats);
  dosTower.scale.setScalar(0.76);
  dosTower.position.set(0.95, 0.6, -0.18);
  dosGroup.add(dosTower);

  const dosKb = createKeyboard(mats, 'vintage');
  dosKb.scale.setScalar(0.82);
  dosKb.position.set(-0.3, 0.6, 0.6);
  dosGroup.add(dosKb);

  dosGroup.position.set(-4.75, 0, 0.25);
  dosGroup.rotation.y = 0.28;
  tagInteractive(dosGroup, 'zone-dos', 'MS-DOS');
  group.add(dosGroup);
  interactiveRoots.push(dosGroup);

  // ZONE B — WINDOWS (Center)
  const winGroup = new THREE.Group();
  winGroup.add(createPedestal(mats, 2.2, 0.26, 'blue'));
  const deskWin = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.08, 1.9), mats.darkChassis);
  deskWin.position.set(0, 0.56, 0);
  deskWin.castShadow = true;
  deskWin.receiveShadow = true;
  winGroup.add(deskWin);

  const winMon = createMonitor(mats, mats.screenWindows, 2.15, 1.24);
  winMon.scale.setScalar(0.88);
  winMon.position.set(-0.42, 0.6, -0.25);
  winGroup.add(winMon);

  const { group: winTower, fans: winFans } = createPcTower(mats);
  winTower.scale.setScalar(0.76);
  winTower.position.set(1.12, 0.6, -0.15);
  winTower.rotation.y = -0.22;
  winGroup.add(winTower);
  allFans.push(...winFans);

  const winKb = createKeyboard(mats, 'modern');
  winKb.scale.setScalar(0.82);
  winKb.position.set(-0.42, 0.6, 0.55);
  winGroup.add(winKb);

  const winMouse = createMouse(mats, 'modern');
  winMouse.position.set(0.56, 0.6, 0.56);
  winGroup.add(winMouse);

  winGroup.position.set(0, 0, -0.45);
  tagInteractive(winGroup, 'zone-windows', 'Windows');
  group.add(winGroup);
  interactiveRoots.push(winGroup);

  // ZONE C — macOS (Right)
  const macGroup = new THREE.Group();
  macGroup.add(createPedestal(mats, 2.05, 0.26, 'violet'));
  const deskMac = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.08, 1.75), mats.darkChassis);
  deskMac.position.set(0, 0.56, 0);
  deskMac.castShadow = true;
  deskMac.receiveShadow = true;
  macGroup.add(deskMac);

  const imac = createAllInOneMac(mats, mats.screenMacOs, 0.88);
  imac.position.set(0, 0.6, -0.22);
  macGroup.add(imac);

  const macKb = createKeyboard(mats, 'mac');
  macKb.scale.setScalar(0.82);
  macKb.position.set(-0.22, 0.6, 0.52);
  macGroup.add(macKb);

  const macMouse = createMouse(mats, 'mac');
  macMouse.position.set(0.68, 0.6, 0.54);
  macGroup.add(macMouse);

  macGroup.position.set(4.75, 0, 0.25);
  macGroup.rotation.y = -0.28;
  tagInteractive(macGroup, 'zone-macos', 'macOS');
  group.add(macGroup);
  interactiveRoots.push(macGroup);

  return {
    id: 4,
    group,
    interactiveRoots,
    update: (_elapsed, delta) => {
      allFans.forEach((f) => {
        f.rotation.z += delta * 5.0;
      });
    },
  };
}

/**
 * SCENE 05 — ADVANTAGES & LIMITATIONS
 * Architectural 3D comparison sculpture: Two monolith towers balanced on a central fulcrum.
 */
function buildScene05(mats: MaterialLibrary): SceneBundle {
  const group = new THREE.Group();
  const interactiveRoots: THREE.Object3D[] = [];
  const conduits: AnimatedConduit[] = [];

  addMuseumFloor(group, mats);

  // Central precision fulcrum column
  const centerBase = createPedestal(mats, 1.25, 0.35, 'blue');
  group.add(centerBase);
  const fulcrum = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.28, 3.6, 8), mats.gunmetal);
  fulcrum.position.y = 2.0;
  fulcrum.castShadow = true;
  group.add(fulcrum);

  const beam = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 0.24), mats.brushedAluminum);
  beam.position.y = 3.75;
  group.add(beam);

  const centerNode = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), mats.emissiveWhite);
  centerNode.position.y = 3.75;
  group.add(centerNode);

  // LEFT MONOLITH — ADVANTAGES (Ascending glowing crystalline towers)
  const advGroup = new THREE.Group();
  advGroup.add(createPedestal(mats, 2.0, 0.28, 'cyan'));
  const advBars = [1.55, 2.15, 2.75];
  advBars.forEach((h, i) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.66, h, 0.66), mats.darkChassis);
    pillar.position.set(-0.78 + i * 0.78, 0.28 + h / 2, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    advGroup.add(pillar);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.08, 0.7), mats.emissiveCyan);
    cap.position.set(-0.78 + i * 0.78, 0.32 + h, 0);
    advGroup.add(cap);

    const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mats.glassHologram);
    prism.position.set(-0.78 + i * 0.78, 0.8 + h, 0);
    advGroup.add(prism);
  });
  advGroup.position.set(-3.1, 0, 0);
  tagInteractive(advGroup, 'side-advantages', 'Advantages');
  group.add(advGroup);
  interactiveRoots.push(advGroup);

  // RIGHT MONOLITH — LIMITATIONS (Interlocking constraint rings & segmented gates)
  const limGroup = new THREE.Group();
  limGroup.add(createPedestal(mats, 2.0, 0.28, 'violet'));
  const limHeights = [2.45, 2.05, 1.65];
  limHeights.forEach((h, i) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, h, 6), mats.darkChassis);
    pillar.position.set(-0.78 + i * 0.78, 0.28 + h / 2, 0);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    limGroup.add(pillar);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 10, 28), mats.emissiveViolet);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-0.78 + i * 0.78, 0.52 + h * 0.65, 0);
    limGroup.add(ring);
  });
  const barrierRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.04, 12, 48), mats.emissiveViolet);
  barrierRing.position.set(0, 1.85, 0);
  barrierRing.rotation.y = Math.PI / 6;
  limGroup.add(barrierRing);

  limGroup.position.set(3.1, 0, 0);
  tagInteractive(limGroup, 'side-limitations', 'Limitations');
  group.add(limGroup);
  interactiveRoots.push(limGroup);

  conduits.push(
    createDataConduit(
      group,
      mats,
      [new THREE.Vector3(-3.1, 3.3, 0), new THREE.Vector3(-1.4, 3.9, 0), new THREE.Vector3(0, 3.75, 0)],
      'cyan',
      2,
      0.35,
      0.025,
    ),
  );
  conduits.push(
    createDataConduit(
      group,
      mats,
      [new THREE.Vector3(3.1, 3.1, 0), new THREE.Vector3(1.4, 3.9, 0), new THREE.Vector3(0, 3.75, 0)],
      'violet',
      2,
      0.35,
      0.025,
    ),
  );

  return {
    id: 5,
    group,
    interactiveRoots,
    update: (elapsed) => {
      centerNode.rotation.y = elapsed * 0.9;
      centerNode.rotation.x = elapsed * 0.5;
      barrierRing.rotation.y = elapsed * 0.4;
      updateConduits(conduits, elapsed);
    },
  };
}

/**
 * SCENE 06 — REAL WORLD APPLICATIONS
 * Digital workspace floor with 4 sculpted real-world computer stations.
 */
function buildScene06(mats: MaterialLibrary): SceneBundle {
  const group = new THREE.Group();
  const interactiveRoots: THREE.Object3D[] = [];
  const allFans: THREE.Object3D[] = [];

  addMuseumFloor(group, mats);

  // Studio central ring inlay
  const ring = new THREE.Mesh(new THREE.TorusGeometry(5.2, 0.032, 10, 80), mats.emissiveCyan);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.025;
  group.add(ring);

  const makeDesk = (w: number, d: number) => {
    const dg = new THREE.Group();
    const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, d), mats.darkChassis);
    top.position.y = 0.68;
    top.castShadow = true;
    top.receiveShadow = true;
    dg.add(top);
    [-w / 2 + 0.16, w / 2 - 0.16].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.66, d * 0.72), mats.gunmetal);
      leg.position.set(lx, 0.33, 0);
      leg.castShadow = true;
      dg.add(leg);
    });
    return dg;
  };

  // 1. Office Workstation (Back Left)
  const officeGroup = new THREE.Group();
  officeGroup.add(createPedestal(mats, 1.95, 0.12, 'cyan'));
  officeGroup.add(makeDesk(2.85, 1.55));
  const offMon = createMonitor(mats, mats.screenOffice, 2.15, 1.24);
  offMon.scale.setScalar(0.84);
  offMon.position.set(-0.2, 0.72, -0.22);
  officeGroup.add(offMon);
  const offKb = createKeyboard(mats, 'modern');
  offKb.scale.setScalar(0.75);
  offKb.position.set(-0.2, 0.72, 0.44);
  officeGroup.add(offKb);
  const offMouse = createMouse(mats, 'modern');
  offMouse.position.set(0.68, 0.72, 0.45);
  officeGroup.add(offMouse);
  officeGroup.position.set(-3.6, 0, -0.8);
  officeGroup.rotation.y = 0.35;
  tagInteractive(officeGroup, 'app-office', 'Office Workstation');
  group.add(officeGroup);
  interactiveRoots.push(officeGroup);

  // 2. Student Laptop (Front Left)
  const studentGroup = new THREE.Group();
  studentGroup.add(createPedestal(mats, 1.55, 0.12, 'blue'));
  studentGroup.add(makeDesk(2.2, 1.35));
  const laptop = createLaptop(mats, mats.screenStudent);
  laptop.position.set(0, 0.72, 0.05);
  studentGroup.add(laptop);
  studentGroup.position.set(-1.15, 0, 1.65);
  studentGroup.rotation.y = 0.18;
  tagInteractive(studentGroup, 'app-student', 'Student Laptop');
  group.add(studentGroup);
  interactiveRoots.push(studentGroup);

  // 3. Creative / Personal Desktop (Back Right)
  const creativeGroup = new THREE.Group();
  creativeGroup.add(createPedestal(mats, 2.05, 0.12, 'violet'));
  creativeGroup.add(makeDesk(3.1, 1.6));
  const creMon = createMonitor(mats, mats.screenCreative, 2.42, 1.24);
  creMon.scale.setScalar(0.84);
  creMon.position.set(-0.4, 0.72, -0.25);
  creativeGroup.add(creMon);
  const { group: creTower, fans: creFans } = createPcTower(mats);
  creTower.scale.setScalar(0.7);
  creTower.position.set(1.06, 0.72, -0.15);
  creTower.rotation.y = -0.2;
  creativeGroup.add(creTower);
  allFans.push(...creFans);
  const creKb = createKeyboard(mats, 'modern');
  creKb.scale.setScalar(0.75);
  creKb.position.set(-0.42, 0.72, 0.45);
  creativeGroup.add(creKb);
  creativeGroup.position.set(3.65, 0, -0.8);
  creativeGroup.rotation.y = -0.35;
  tagInteractive(creativeGroup, 'app-creative', 'Creative Desktop');
  group.add(creativeGroup);
  interactiveRoots.push(creativeGroup);

  // 4. General Web & Daily PC (Front Right)
  const webGroup = new THREE.Group();
  webGroup.add(createPedestal(mats, 1.65, 0.12, 'cyan'));
  webGroup.add(makeDesk(2.35, 1.4));
  const webMac = createAllInOneMac(mats, mats.screenWeb, 0.74);
  webMac.position.set(0, 0.72, -0.15);
  webGroup.add(webMac);
  const webKb = createKeyboard(mats, 'mac');
  webKb.scale.setScalar(0.7);
  webKb.position.set(-0.15, 0.72, 0.45);
  webGroup.add(webKb);
  webGroup.position.set(1.35, 0, 1.7);
  webGroup.rotation.y = -0.18;
  tagInteractive(webGroup, 'app-web', 'General Web PC');
  group.add(webGroup);
  interactiveRoots.push(webGroup);

  return {
    id: 6,
    group,
    interactiveRoots,
    update: (_elapsed, delta) => {
      allFans.forEach((f) => {
        f.rotation.z += delta * 5.2;
      });
    },
  };
}

/**
 * SCENE 07 — THE FINAL CONNECTION
 * Monumental CPU floating at center connected via sweeping light arcs to miniature silhouettes of every device.
 */
function buildScene07(mats: MaterialLibrary, particleCount: number): SceneBundle {
  const group = new THREE.Group();
  const conduits: AnimatedConduit[] = [];

  addMuseumFloor(group, mats);
  const stars = createStarfield(Math.floor(particleCount * 0.9), 8, 32);
  group.add(stars);

  const { group: centralCpu, innerRings } = createHeroCpu(mats, 1.28);
  centralCpu.position.set(0, 2.0, 0);
  centralCpu.rotation.x = 0.24;
  group.add(centralCpu);

  // Orbiting miniature devices representing all scenes
  const satellites: THREE.Object3D[] = [
    createCrtMonitor(mats),
    createMonitor(mats, mats.screenWindows, 2.2, 1.25),
    createAllInOneMac(mats, mats.screenMacOs, 0.85),
    createLaptop(mats, mats.screenStudent),
    createKeyboard(mats, 'modern'),
    createOsCore(mats, 0.72).group,
  ];

  const orbitRadius = 6.2;
  const satEntries: Array<{ obj: THREE.Object3D; angle: number; baseY: number }> = [];
  satellites.forEach((sat, i) => {
    const angle = (i / satellites.length) * Math.PI * 2;
    sat.scale.multiplyScalar(0.55);
    const baseY = 1.05 + (i % 2) * 0.8;
    sat.position.set(Math.cos(angle) * orbitRadius, baseY, Math.sin(angle) * orbitRadius);
    sat.lookAt(0, baseY, 0);
    group.add(sat);
    satEntries.push({ obj: sat, angle, baseY });

    conduits.push(
      createDataConduit(
        group,
        mats,
        [
          new THREE.Vector3(Math.cos(angle) * 1.9, 2.0, Math.sin(angle) * 1.9),
          new THREE.Vector3(Math.cos(angle) * 3.8, baseY + 1.5, Math.sin(angle) * 3.8),
          new THREE.Vector3(Math.cos(angle) * (orbitRadius - 0.5), baseY + 0.3, Math.sin(angle) * (orbitRadius - 0.5)),
        ],
        i % 3 === 0 ? 'cyan' : i % 3 === 1 ? 'blue' : 'violet',
        2,
        0.34,
        0.024,
      ),
    );
  });

  return {
    id: 7,
    group,
    interactiveRoots: [],
    setParticleRatio: (ratio: number) => {
      stars.geometry.setDrawRange(
        0,
        Math.floor(Math.floor(particleCount * 0.9) * THREE.MathUtils.clamp(ratio, 0.25, 1)),
      );
    },
    update: (elapsed) => {
      centralCpu.rotation.y = elapsed * 0.14;
      centralCpu.position.y = 2.0 + Math.sin(elapsed * 0.85) * 0.15;
      innerRings[0].rotation.z = elapsed * 0.38;
      innerRings[1].rotation.z = -elapsed * 0.28;
      innerRings[2].rotation.z = elapsed * 0.16;
      stars.rotation.y = -elapsed * 0.014;
      satEntries.forEach((s, idx) => {
        s.obj.position.y = s.baseY + Math.sin(elapsed * 1.1 + idx) * 0.16;
      });
      updateConduits(conduits, elapsed);
    },
  };
}

export function buildAllScenes(mats: MaterialLibrary, particleCount = 420): Map<SceneId, SceneBundle> {
  const map = new Map<SceneId, SceneBundle>();
  map.set(1, buildScene01(mats, particleCount));
  map.set(2, buildScene02(mats));
  map.set(3, buildScene03(mats));
  map.set(4, buildScene04(mats));
  map.set(5, buildScene05(mats));
  map.set(6, buildScene06(mats));
  map.set(7, buildScene07(mats, particleCount));
  return map;
}

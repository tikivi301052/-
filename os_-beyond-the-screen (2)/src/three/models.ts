import * as THREE from 'three';
import { MaterialLibrary } from './materials';

const _dummy = new THREE.Object3D();

export interface AnimatedConduit {
  curve: THREE.CatmullRomCurve3;
  pulses: THREE.Mesh[];
  speed: number;
  reverse?: boolean;
}

export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !(mesh.userData && mesh.userData.sharedGeometry)) {
      geometries.add(mesh.geometry);
    }
  });
  geometries.forEach((g) => g.dispose());
}

export function tagInteractive(group: THREE.Object3D, nodeId: string, label?: string): void {
  group.userData.nodeId = nodeId;
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.nodeId = nodeId;
      if (label) child.userData.label = label;
    }
  });
}

export function addContactShadow(parent: THREE.Group, mats: MaterialLibrary, radiusX: number, radiusZ: number, y = 0.012): THREE.Mesh {
  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  const mesh = new THREE.Mesh(geo, mats.contactShadow);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.renderOrder = 0;
  parent.add(mesh);
  return mesh;
}

export function createPedestal(
  mats: MaterialLibrary,
  radius: number,
  height = 0.24,
  accent: 'cyan' | 'blue' | 'violet' = 'cyan',
): THREE.Group {
  const g = new THREE.Group();
  const baseMat = mats.darkChassis;
  const ringMat =
    accent === 'cyan' ? mats.emissiveCyan : accent === 'violet' ? mats.emissiveViolet : mats.emissiveBlue;

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.96, radius * 1.04, height, 48), baseMat);
  plinth.position.y = height / 2;
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  g.add(plinth);

  const topDisc = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 0.92, 0.03, 48), mats.pedestalTop);
  topDisc.position.y = height + 0.015;
  topDisc.receiveShadow = true;
  g.add(topDisc);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.95, 0.018, 12, 64), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = height + 0.008;
  g.add(ring);

  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.02, 0.012, 10, 64), mats.gunmetal);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.025;
  g.add(baseRing);

  return g;
}

/**
 * Hero monumental CPU with layered PCB substrate, gold pins (InstancedMesh),
 * silicon die, brushed laser-etched IHS, SMD capacitors, copper heatpipes, and orbital rings.
 */
export function createHeroCpu(mats: MaterialLibrary, scale = 1): { group: THREE.Group; innerRings: THREE.Object3D[] } {
  const group = new THREE.Group();
  const innerRings: THREE.Object3D[] = [];

  // PCB Substrate with chamfered thickness
  const subShape = new THREE.Shape();
  const s = 1.65;
  const r = 0.14;
  subShape.moveTo(-s + r, -s);
  subShape.lineTo(s - r, -s);
  subShape.quadraticCurveTo(s, -s, s, -s + r);
  subShape.lineTo(s, s - r);
  subShape.quadraticCurveTo(s, s, s - r, s);
  subShape.lineTo(-s + r, s);
  subShape.quadraticCurveTo(-s, s, -s, s - r);
  subShape.lineTo(-s, -s + r);
  subShape.quadraticCurveTo(-s, -s, -s + r, -s);

  const subGeo = new THREE.ExtrudeGeometry(subShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  subGeo.center();
  const substrate = new THREE.Mesh(subGeo, mats.pcb);
  substrate.rotation.x = -Math.PI / 2;
  substrate.castShadow = true;
  substrate.receiveShadow = true;
  group.add(substrate);

  // Gold contact pin grid on underside using InstancedMesh
  const pinCountPerSide = 12;
  const totalPins = pinCountPerSide * pinCountPerSide;
  const pinGeo = new THREE.BoxGeometry(0.065, 0.12, 0.065);
  const pins = new THREE.InstancedMesh(pinGeo, mats.goldPin, totalPins);
  let idx = 0;
  for (let x = 0; x < pinCountPerSide; x++) {
    for (let z = 0; z < pinCountPerSide; z++) {
      const px = (x - (pinCountPerSide - 1) / 2) * 0.24;
      const pz = (z - (pinCountPerSide - 1) / 2) * 0.24;
      _dummy.position.set(px, -0.14, pz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      pins.setMatrixAt(idx++, _dummy.matrix);
    }
  }
  pins.instanceMatrix.needsUpdate = true;
  pins.computeBoundingSphere();
  group.add(pins);

  // Recessed dark carrier rim
  const rim = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.09, 2.68), mats.gunmetal);
  rim.position.y = 0.12;
  group.add(rim);

  // Glowing silicon die border beneath IHS
  const dieGlow = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.12, 1.38), mats.emissiveCyan);
  dieGlow.position.y = 0.2;
  group.add(dieGlow);

  // Inner die lattice bars
  const dieCore = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.16, 1.16), mats.matteBlack);
  dieCore.position.y = 0.22;
  group.add(dieCore);

  // Integrated Heat Spreader (IHS) floating slightly for exploded high-tech look
  const ihsGeo = new THREE.BoxGeometry(2.26, 0.18, 2.26);
  const ihsSideMat = mats.brushedAluminum;
  const ihs = new THREE.Mesh(ihsGeo, [
    ihsSideMat,
    ihsSideMat,
    mats.cpuIhs,
    ihsSideMat,
    ihsSideMat,
    ihsSideMat,
  ]);
  ihs.position.y = 0.38;
  ihs.castShadow = true;
  ihs.receiveShadow = true;
  group.add(ihs);

  // SMD Capacitors around IHS using InstancedMesh
  const capGeo = new THREE.BoxGeometry(0.09, 0.08, 0.15);
  const capCount = 32;
  const caps = new THREE.InstancedMesh(capGeo, mats.copper, capCount);
  let ci = 0;
  for (let side = 0; side < 4; side++) {
    for (let k = 0; k < 8; k++) {
      const offset = (k - 3.5) * 0.27;
      const dist = 1.44;
      let cx = 0;
      let cz = 0;
      let ry = 0;
      if (side === 0) {
        cx = offset;
        cz = dist;
      } else if (side === 1) {
        cx = offset;
        cz = -dist;
      } else if (side === 2) {
        cx = dist;
        cz = offset;
        ry = Math.PI / 2;
      } else {
        cx = -dist;
        cz = offset;
        ry = Math.PI / 2;
      }
      _dummy.position.set(cx, 0.125, cz);
      _dummy.rotation.set(0, ry, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      caps.setMatrixAt(ci++, _dummy.matrix);
    }
  }
  caps.instanceMatrix.needsUpdate = true;
  caps.computeBoundingSphere();
  group.add(caps);

  // Corner copper heatsink brackets
  const cornerGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.16, 6);
  const corners = [
    [-1.42, 0.15, -1.42],
    [1.42, 0.15, -1.42],
    [-1.42, 0.15, 1.42],
    [1.42, 0.15, 1.42],
  ];
  corners.forEach(([x, y, z]) => {
    const bolt = new THREE.Mesh(cornerGeo, mats.chrome);
    bolt.position.set(x, y, z);
    group.add(bolt);
  });

  // 4 sweeping copper heatpipes radiating slightly from substrate corners
  const pipeOffsets: Array<[number, number, number]> = [
    [1, 0, 1],
    [-1, 0, 1],
    [1, 0, -1],
    [-1, 0, -1],
  ];
  pipeOffsets.forEach(([sx, , sz]) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.9, 0.15, sz * 0.9),
      new THREE.Vector3(sx * 1.55, 0.18, sz * 1.55),
      new THREE.Vector3(sx * 1.95, 0.02, sz * 1.65),
      new THREE.Vector3(sx * 2.15, -0.35, sz * 1.4),
    ]);
    const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.055, 10, false), mats.copper);
    group.add(pipe);
  });

  // Orbital energy gimbal rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.026, 12, 84), mats.emissiveCyan);
  ring1.rotation.x = Math.PI / 2.2;
  group.add(ring1);
  innerRings.push(ring1);

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.02, 12, 96), mats.emissiveViolet);
  ring2.rotation.x = -Math.PI / 2.6;
  ring2.rotation.y = Math.PI / 6;
  group.add(ring2);
  innerRings.push(ring2);

  const ring3 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.018, 10, 72), mats.gunmetal);
  ring3.rotation.x = Math.PI / 2;
  ring3.position.y = -0.35;
  group.add(ring3);
  innerRings.push(ring3);

  group.scale.setScalar(scale);
  return { group, innerRings };
}

/**
 * Detailed mechanical keyboard with angled chassis, bevel frame, 60+ individual keycaps
 * via InstancedMesh, distinct Enter/Shift/Spacebar keys, and RGB backlight strip.
 */
export function createKeyboard(
  mats: MaterialLibrary,
  style: 'modern' | 'vintage' | 'mac' = 'modern',
): THREE.Group {
  const g = new THREE.Group();
  const isVintage = style === 'vintage';
  const isMac = style === 'mac';

  const bodyW = isVintage ? 1.85 : isMac ? 1.56 : 1.72;
  const bodyD = isVintage ? 0.72 : isMac ? 0.56 : 0.64;
  const bodyH = isVintage ? 0.14 : isMac ? 0.045 : 0.095;

  const chassisMat = isVintage ? mats.vintageBeige : isMac ? mats.silverMac : mats.darkChassis;
  const keyMat = isVintage ? mats.keycapVintage : isMac ? mats.keycapMac : mats.keycapDark;

  // Main angled chassis
  const base = new THREE.Mesh(new THREE.BoxGeometry(bodyW, bodyH, bodyD), chassisMat);
  base.position.y = bodyH / 2;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Subtle recessed key deck plate
  const plateMat = isVintage ? mats.vintageDarkBeige : isMac ? mats.gunmetal : mats.matteBlack;
  const plate = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.08, 0.018, bodyD - 0.08), plateMat);
  plate.position.y = bodyH + 0.004;
  g.add(plate);

  // RGB backlight diffuser rim for modern keyboard
  if (style === 'modern') {
    const rgb = new THREE.Mesh(new THREE.BoxGeometry(bodyW - 0.03, 0.016, bodyD - 0.03), mats.emissiveCyan);
    rgb.position.y = bodyH * 0.62;
    g.add(rgb);
    // Faint rear light bar
    const bar = new THREE.Mesh(new THREE.BoxGeometry(bodyW * 0.9, 0.012, 0.02), mats.emissiveViolet);
    bar.position.set(0, bodyH + 0.015, -bodyD / 2 + 0.05);
    g.add(bar);
  }

  // Instanced individual sculpted keycaps (top 4 rows)
  const keyGeo = new THREE.BoxGeometry(0.082, isMac ? 0.022 : 0.045, 0.078);
  const cols = isVintage ? 14 : 13;
  const rows = 4;
  const keyInst = new THREE.InstancedMesh(keyGeo, keyMat, cols * rows);
  let ki = 0;
  const startX = -((cols - 1) * 0.105) / 2;
  const startZ = -0.175;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Leave gap for Enter on row 2 right end
      const isEnterSlot = r === 2 && c === cols - 1;
      const sx = isEnterSlot ? 1.5 : 1;
      const px = startX + c * 0.105 + (r === 2 ? 0.01 : 0);
      const pz = startZ + r * 0.095;
      _dummy.position.set(px, bodyH + (isMac ? 0.02 : 0.032), pz);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(sx, 1, 1);
      _dummy.updateMatrix();
      keyInst.setMatrixAt(ki++, _dummy.matrix);
    }
  }
  keyInst.instanceMatrix.needsUpdate = true;
  keyInst.computeBoundingSphere();
  keyInst.castShadow = true;
  g.add(keyInst);

  // Legend overlay decal strip (subtle, crisp legends)
  if (style === 'modern') {
    const legendPlane = new THREE.Mesh(new THREE.PlaneGeometry(bodyW * 0.78, bodyD * 0.62), mats.keycapLegend);
    legendPlane.rotation.x = -Math.PI / 2;
    legendPlane.position.set(0, bodyH + 0.0565, -0.025);
    legendPlane.material.transparent = true;
    legendPlane.material.opacity = 0.55;
    legendPlane.material.polygonOffset = true;
    legendPlane.material.polygonOffsetFactor = -1;
    g.add(legendPlane);
  }

  // Distinct Spacebar, Left Shift, Enter keys
  const spaceBar = new THREE.Mesh(
    new THREE.BoxGeometry(isVintage ? 0.68 : 0.6, isMac ? 0.022 : 0.048, 0.082),
    style === 'modern' ? mats.gunmetal : keyMat,
  );
  spaceBar.position.set(0, bodyH + (isMac ? 0.02 : 0.033), startZ + 4 * 0.095);
  spaceBar.castShadow = true;
  g.add(spaceBar);

  const lShift = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, isMac ? 0.022 : 0.048, 0.08),
    style === 'modern' ? mats.emissiveBlue : keyMat,
  );
  lShift.position.set(startX + 0.06, bodyH + (isMac ? 0.02 : 0.033), startZ + 3 * 0.095);
  g.add(lShift);

  const enterKey = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, isMac ? 0.022 : 0.05, 0.082),
    style === 'modern' ? mats.emissiveCyan : keyMat,
  );
  enterKey.position.set(startX + (cols - 1.35) * 0.105, bodyH + (isMac ? 0.02 : 0.034), startZ + 2 * 0.095);
  g.add(enterKey);

  // Subtle modifier keys flanking spacebar
  [-0.58, -0.43, 0.43, 0.58].forEach((mx) => {
    const mod = new THREE.Mesh(new THREE.BoxGeometry(0.11, isMac ? 0.022 : 0.045, 0.08), keyMat);
    mod.position.set(mx, bodyH + (isMac ? 0.02 : 0.032), startZ + 4 * 0.095);
    g.add(mod);
  });

  // Tilt keyboard gently toward user
  g.rotation.x = isVintage ? 0.13 : isMac ? 0.05 : 0.09;
  return g;
}

/**
 * Ergonomic sculpted mouse with rounded shell, split left/right buttons,
 * metallic scroll wheel, and subtle rim highlight.
 */
export function createMouse(
  mats: MaterialLibrary,
  style: 'modern' | 'vintage' | 'mac' = 'modern',
): THREE.Group {
  const g = new THREE.Group();
  const isMac = style === 'mac';
  const isVintage = style === 'vintage';

  const bodyMat = isVintage ? mats.vintageBeige : isMac ? mats.silverMac : mats.darkChassis;

  // Sculpted dome shell
  const shellGeo = new THREE.SphereGeometry(0.16, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.52);
  shellGeo.scale(0.95, isMac ? 0.42 : 0.65, 1.55);
  const shell = new THREE.Mesh(shellGeo, bodyMat);
  shell.position.y = 0.015;
  shell.castShadow = true;
  shell.receiveShadow = true;
  g.add(shell);

  // Base glide plate
  const basePlate = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.018, 24), mats.matteBlack);
  basePlate.scale.set(0.98, 1, 1.55);
  basePlate.position.y = 0.009;
  g.add(basePlate);

  // Split button seam line
  if (!isMac) {
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.015, 0.19), mats.matteBlack);
    seam.position.set(0, isVintage ? 0.085 : 0.105, -0.095);
    g.add(seam);

    // Metallic Scroll Wheel
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.018, 16), mats.chrome);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, isVintage ? 0.092 : 0.112, -0.085);
    g.add(wheel);
  } else {
    // Sleek smooth glass top cap for Mac Magic Mouse feel
    const cap = new THREE.Mesh(
      new THREE.SphereGeometry(0.155, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.48),
      mats.glassPanel,
    );
    cap.scale.set(0.94, 0.44, 1.54);
    cap.position.y = 0.018;
    g.add(cap);
  }

  // Subtle side accent light for modern mouse
  if (style === 'modern') {
    const glow = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.008, 8, 32), mats.emissiveCyan);
    glow.rotation.x = Math.PI / 2;
    glow.scale.set(0.96, 1.55, 1);
    glow.position.y = 0.019;
    g.add(glow);
  }

  return g;
}

/**
 * Modern thin-bezel monitor with metallic stand, sculpted base, power LED, and crisp screen texture.
 */
export function createMonitor(
  mats: MaterialLibrary,
  screenMat: THREE.Material,
  width = 2.65,
  height = 1.52,
): THREE.Group {
  const g = new THREE.Group();

  // Weighted brushed metallic base
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.045, 0.65), mats.gunmetal);
  base.position.set(0, 0.0225, 0);
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Tapered stand column
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.72, 0.09), mats.brushedAluminum);
  stand.position.set(0, 0.38, -0.18);
  stand.rotation.x = 0.14;
  stand.castShadow = true;
  g.add(stand);

  // Hinge bracket
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.24, 16), mats.chrome);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.74, -0.12);
  g.add(hinge);

  // Outer bezel frame
  const panelY = 0.74 + height * 0.38;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, height + 0.14, 0.085), mats.darkChassis);
  frame.position.set(0, panelY, -0.02);
  frame.castShadow = true;
  frame.receiveShadow = true;
  g.add(frame);

  // Rear cooling vent bulge
  const rear = new THREE.Mesh(new THREE.BoxGeometry(width * 0.62, height * 0.56, 0.07), mats.matteBlack);
  rear.position.set(0, panelY, -0.09);
  g.add(rear);

  // Active Display Screen
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(width, height), screenMat);
  screen.position.set(0, panelY + 0.015, 0.025);
  g.add(screen);

  // Chin trim & power button LED
  const chinBar = new THREE.Mesh(new THREE.BoxGeometry(width + 0.12, 0.065, 0.09), mats.gunmetal);
  chinBar.position.set(0, panelY - height / 2 - 0.04, -0.018);
  g.add(chinBar);

  const led = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.02, 12), mats.emissiveCyan);
  led.rotation.x = Math.PI / 2;
  led.position.set(width / 2 - 0.12, panelY - height / 2 - 0.04, 0.026);
  g.add(led);

  return g;
}

export interface ExplodeTarget {
  obj: THREE.Object3D;
  restPos: THREE.Vector3;
  explodedOffset: THREE.Vector3;
  restRot?: THREE.Euler;
  explodedRotOffset?: THREE.Euler;
}

export interface LabelAnchorSpec {
  id: string;
  label: string;
  sublabel?: string;
  anchor: THREE.Object3D;
  accent: 'cyan' | 'blue' | 'violet';
}

export interface PcTowerRig {
  group: THREE.Group;
  fans: THREE.Object3D[];
  explodeTargets: ExplodeTarget[];
  labelAnchors: LabelAnchorSpec[];
  internalRoots: THREE.Object3D[];
}

/**
 * Modern Gaming / Workstation PC Tower with tempered glass side panel,
 * internal motherboard, GPU, RAM sticks, NVMe SSD, CPU tower cooler, PSU,
 * 4 spinning RGB cooling fans, and reversible Exploded View targets.
 */
export function createPcTower(mats: MaterialLibrary, enableInternalTags = false): PcTowerRig {
  const g = new THREE.Group();
  const fans: THREE.Object3D[] = [];
  const explodeTargets: ExplodeTarget[] = [];
  const labelAnchors: LabelAnchorSpec[] = [];
  const internalRoots: THREE.Object3D[] = [];

  const registerExplode = (
    obj: THREE.Object3D,
    ox: number,
    oy: number,
    oz: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => {
    explodeTargets.push({
      obj,
      restPos: obj.position.clone(),
      explodedOffset: new THREE.Vector3(ox, oy, oz),
      restRot: obj.rotation.clone(),
      explodedRotOffset: new THREE.Euler(rx, ry, rz),
    });
  };

  const w = 0.88;
  const h = 1.88;
  const d = 1.65;

  // Rubber feet
  [
    [-0.32, -0.65],
    [0.32, -0.65],
    [-0.32, 0.65],
    [0.32, 0.65],
  ].forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.06, 12), mats.matteBlack);
    foot.position.set(fx, 0.03, fz);
    g.add(foot);
  });

  // Back, Top, Bottom, Right Solid Metal Panels
  const bottom = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), mats.darkChassis);
  bottom.position.y = 0.09;
  bottom.castShadow = true;
  bottom.receiveShadow = true;
  g.add(bottom);

  const topGroup = new THREE.Group();
  const top = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), mats.darkChassis);
  top.position.y = h + 0.03;
  top.castShadow = true;
  topGroup.add(top);

  // Top I/O power button & USB ports move with top panel
  const pwrBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.015, 16), mats.emissiveCyan);
  pwrBtn.position.set(0.22, h + 0.065, d / 2 - 0.18);
  topGroup.add(pwrBtn);
  [-0.08, 0.02].forEach((ux) => {
    const usb = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.012, 0.025), mats.emissiveBlue);
    usb.position.set(ux, h + 0.065, d / 2 - 0.18);
    topGroup.add(usb);
  });
  g.add(topGroup);
  registerExplode(topGroup, 0, 0.42, 0);

  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), mats.gunmetal);
  backPanel.position.set(0, h / 2 + 0.06, -d / 2 + 0.03);
  g.add(backPanel);
  registerExplode(backPanel, 0.18, 0, -0.35);

  const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(0.05, h, d), mats.darkChassis);
  rightPanel.position.set(w / 2 - 0.025, h / 2 + 0.06, 0);
  rightPanel.castShadow = true;
  g.add(rightPanel);
  registerExplode(rightPanel, 0.55, 0, 0);

  // Front perforated mesh bezel with accent light strips
  const frontGroup = new THREE.Group();
  const frontBezel = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.08), mats.matteBlack);
  frontBezel.position.set(0, h / 2 + 0.06, d / 2 - 0.04);
  frontGroup.add(frontBezel);
  [-w / 2 + 0.06, w / 2 - 0.06].forEach((sx) => {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.024, h * 0.88, 0.02), mats.emissiveCyan);
    strip.position.set(sx, h / 2 + 0.06, d / 2 + 0.004);
    frontGroup.add(strip);
  });
  g.add(frontGroup);
  registerExplode(frontGroup, 0.15, 0, 0.62);

  // PSU Shroud + Detailed Power Supply Unit (PSU)
  const shroud = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, 0.34, d - 0.2), mats.matteBlack);
  shroud.position.set(0, 0.27, -0.02);
  g.add(shroud);
  registerExplode(shroud, 0.22, -0.1, 0);

  const psuGroup = new THREE.Group();
  const psuBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.28, 0.58), mats.gunmetal);
  psuBody.castShadow = true;
  psuGroup.add(psuBody);
  const psuLabel = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.12, 0.36), mats.emissiveCyan);
  psuLabel.position.set(-0.285, 0.02, 0);
  psuGroup.add(psuLabel);
  const psuGrille = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 16), mats.matteBlack);
  psuGrille.position.set(0, 0.145, 0);
  psuGroup.add(psuGrille);
  psuGroup.position.set(0.04, 0.28, -0.34);
  if (enableInternalTags) {
    tagInteractive(psuGroup, 's2-part-psu', 'Power Supply (PSU)');
    internalRoots.push(psuGroup);
  }
  g.add(psuGroup);
  registerExplode(psuGroup, -0.95, -0.12, -0.28);

  const psuAnchor = new THREE.Object3D();
  psuAnchor.position.set(-0.18, 0, 0);
  psuGroup.add(psuAnchor);
  labelAnchors.push({ id: 's2-part-psu', label: 'PSU', sublabel: 'Power Supply', anchor: psuAnchor, accent: 'cyan' });

  // Internal Motherboard
  const moboGroup = new THREE.Group();
  const mobo = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.15, 0.96), mats.pcb);
  mobo.castShadow = true;
  moboGroup.add(mobo);
  // Subtle VRM heatsink detail on motherboard
  const vrm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.32, 0.12), mats.gunmetal);
  vrm.position.set(-0.04, 0.28, -0.34);
  moboGroup.add(vrm);
  // PCIe steel reinforced slot bar
  const pcieSlot = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.56), mats.chrome);
  pcieSlot.position.set(-0.04, -0.24, -0.05);
  moboGroup.add(pcieSlot);
  moboGroup.position.set(0.32, 1.12, -0.18);
  if (enableInternalTags) {
    tagInteractive(moboGroup, 's2-part-mobo', 'Motherboard');
    internalRoots.push(moboGroup);
  }
  g.add(moboGroup);
  registerExplode(moboGroup, -0.28, 0.06, 0);

  const moboAnchor = new THREE.Object3D();
  moboAnchor.position.set(-0.04, 0.45, -0.32);
  moboGroup.add(moboAnchor);
  labelAnchors.push({ id: 's2-part-mobo', label: 'Motherboard', sublabel: 'Mainboard', anchor: moboAnchor, accent: 'cyan' });

  // CPU Package + Tower Cooler + Glowing Ring
  const cpuGroup = new THREE.Group();
  const cpuDie = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.24, 0.24), mats.cpuIhs);
  cpuDie.position.set(0.16, 0, 0);
  cpuGroup.add(cpuDie);
  const cooler = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.34), mats.brushedAluminum);
  cooler.castShadow = true;
  cpuGroup.add(cooler);
  const coolerRing = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.018, 10, 28), mats.emissiveCyan);
  coolerRing.rotation.y = Math.PI / 2;
  coolerRing.position.set(-0.145, 0, 0);
  cpuGroup.add(coolerRing);
  cpuGroup.position.set(0.14, 1.38, -0.22);
  if (enableInternalTags) {
    tagInteractive(cpuGroup, 's2-part-cpu', 'CPU & Cooler');
    internalRoots.push(cpuGroup);
  }
  g.add(cpuGroup);
  registerExplode(cpuGroup, -0.82, 0.26, -0.18);

  const cpuAnchor = new THREE.Object3D();
  cpuAnchor.position.set(-0.15, 0.08, 0);
  cpuGroup.add(cpuAnchor);
  labelAnchors.push({ id: 's2-part-cpu', label: 'CPU', sublabel: 'Processor & Cooler', anchor: cpuAnchor, accent: 'cyan' });

  // 4 Vertical RAM Sticks with violet/cyan heatspreaders
  const ramGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const stick = new THREE.Group();
    const ram = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.36, 0.024), mats.gunmetal);
    stick.add(ram);
    const ramLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.018, 0.34, 0.018),
      i % 2 === 0 ? mats.emissiveCyan : mats.emissiveViolet,
    );
    ramLed.position.set(-0.06, 0, 0);
    stick.add(ramLed);
    stick.position.set(0, 0, i * 0.045);
    ramGroup.add(stick);
    registerExplode(stick, -i * 0.09, 0.08 * (i % 2), i * 0.055);
  }
  ramGroup.position.set(0.24, 1.38, 0.04);
  if (enableInternalTags) {
    tagInteractive(ramGroup, 's2-part-ram', 'RAM');
    internalRoots.push(ramGroup);
  }
  g.add(ramGroup);
  registerExplode(ramGroup, -1.12, 0.24, 0.28);

  const ramAnchor = new THREE.Object3D();
  ramAnchor.position.set(-0.14, 0.16, 0.14);
  ramGroup.add(ramAnchor);
  labelAnchors.push({ id: 's2-part-ram', label: 'RAM', sublabel: 'DDR5 Memory', anchor: ramAnchor, accent: 'violet' });

  // NVMe M.2 SSD mounted on motherboard
  const ssdGroup = new THREE.Group();
  const ssdBody = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.09, 0.38), mats.copper);
  ssdBody.castShadow = true;
  ssdGroup.add(ssdBody);
  const ssdChip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.055, 0.12), mats.matteBlack);
  ssdChip.position.set(-0.004, 0, -0.06);
  ssdGroup.add(ssdChip);
  const ssdLed = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.015, 0.08), mats.emissiveBlue);
  ssdLed.position.set(-0.022, 0.022, 0.12);
  ssdGroup.add(ssdLed);
  ssdGroup.position.set(0.26, 1.06, 0.06);
  if (enableInternalTags) {
    tagInteractive(ssdGroup, 's2-part-ssd', 'SSD (NVMe)');
    internalRoots.push(ssdGroup);
  }
  g.add(ssdGroup);
  registerExplode(ssdGroup, -0.88, -0.05, 0.42);

  const ssdAnchor = new THREE.Object3D();
  ssdAnchor.position.set(-0.05, 0, 0.08);
  ssdGroup.add(ssdAnchor);
  labelAnchors.push({ id: 's2-part-ssd', label: 'SSD', sublabel: 'NVMe Storage', anchor: ssdAnchor, accent: 'blue' });

  // Dual-fan GPU horizontally mounted
  const gpuGroup = new THREE.Group();
  const gpu = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.86), mats.gunmetal);
  gpu.castShadow = true;
  gpuGroup.add(gpu);
  const gpuStrip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.032, 0.72), mats.emissiveViolet);
  gpuStrip.position.set(-0.212, 0.02, 0);
  gpuGroup.add(gpuStrip);
  // Subtle underside fan accents
  [-0.2, 0.2].forEach((fz) => {
    const gRing = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.01, 8, 20), mats.emissiveBlue);
    gRing.rotation.x = Math.PI / 2;
    gRing.position.set(0, -0.072, fz);
    gpuGroup.add(gRing);
  });
  gpuGroup.position.set(0.11, 0.88, -0.04);
  if (enableInternalTags) {
    tagInteractive(gpuGroup, 's2-part-gpu', 'GPU');
    internalRoots.push(gpuGroup);
  }
  g.add(gpuGroup);
  registerExplode(gpuGroup, -1.35, -0.14, 0.28, 0, 0.14, 0);

  const gpuAnchor = new THREE.Object3D();
  gpuAnchor.position.set(-0.24, 0, 0.18);
  gpuGroup.add(gpuAnchor);
  labelAnchors.push({ id: 's2-part-gpu', label: 'GPU', sublabel: 'Graphics Card', anchor: gpuAnchor, accent: 'violet' });

  // Cooling Fans (3 Front Intake + 1 Rear Exhaust)
  const makeFan = (x: number, y: number, z: number, ry: number, ringMat: THREE.Material, radius = 0.2) => {
    const fGroup = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.022, 10, 28), ringMat);
    fGroup.add(housing);
    const rotor = new THREE.Group();
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.04, 14), mats.chrome);
    hub.rotation.x = Math.PI / 2;
    rotor.add(hub);
    for (let b = 0; b < 7; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.038, radius * 0.78, 0.012), mats.matteBlack);
      const a = (b / 7) * Math.PI * 2;
      blade.position.set(Math.cos(a) * radius * 0.48, Math.sin(a) * radius * 0.48, 0);
      blade.rotation.z = a + 0.45;
      blade.rotation.y = 0.35;
      rotor.add(blade);
    }
    fGroup.add(rotor);
    fGroup.position.set(x, y, z);
    fGroup.rotation.y = ry;
    g.add(fGroup);
    fans.push(rotor);
    return fGroup;
  };

  const fanFront1 = makeFan(0, 1.48, d / 2 - 0.1, 0, mats.emissiveCyan);
  const fanFront2 = makeFan(0, 1.0, d / 2 - 0.1, 0, mats.emissiveBlue);
  const fanFront3 = makeFan(0, 0.52, d / 2 - 0.1, 0, mats.emissiveViolet);
  const fanRear = makeFan(0, 1.42, -d / 2 + 0.09, 0, mats.emissiveCyan, 0.16);

  registerExplode(fanFront1, 0.06, 0.08, 0.42);
  registerExplode(fanFront2, 0.06, 0, 0.42);
  registerExplode(fanFront3, 0.06, -0.08, 0.42);
  registerExplode(fanRear, -0.06, 0.12, -0.45);

  if (enableInternalTags) {
    [fanFront1, fanFront2, fanFront3, fanRear].forEach((fg) => {
      tagInteractive(fg, 's2-part-fan', 'Cooling Fan');
      internalRoots.push(fg);
    });
  }
  const fanAnchor = new THREE.Object3D();
  fanAnchor.position.set(0, 0.12, 0.08);
  fanFront1.add(fanAnchor);
  labelAnchors.push({ id: 's2-part-fan', label: 'Cooling Fan', sublabel: 'Thermal Airflow', anchor: fanAnchor, accent: 'blue' });

  // Tempered Glass Side Panel (left side facing viewer)
  const glass = new THREE.Mesh(new THREE.BoxGeometry(0.03, h - 0.08, d - 0.08), mats.glassPanel);
  glass.position.set(-w / 2 + 0.015, h / 2 + 0.06, 0);
  glass.renderOrder = 4;
  g.add(glass);
  registerExplode(glass, -1.95, 0.04, 0.35, 0, 0.18, 0.04);

  return { group: g, fans, explodeTargets, labelAnchors, internalRoots };
}

/**
 * Detailed standalone Motherboard diorama (used in Scene 3 Hardware node).
 */
export function createMotherboard(mats: MaterialLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();

  const pcb = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 2.1), mats.pcb);
  pcb.castShadow = true;
  pcb.receiveShadow = true;
  g.add(pcb);

  // CPU Socket & Heatsink
  const socket = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.68), mats.gunmetal);
  socket.position.set(-0.22, 0.09, -0.2);
  g.add(socket);

  const coolerBase = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.24, 0.56), mats.brushedAluminum);
  coolerBase.position.set(-0.22, 0.22, -0.2);
  coolerBase.castShadow = true;
  g.add(coolerBase);

  const coolerCap = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 10, 28), mats.emissiveCyan);
  coolerCap.rotation.x = Math.PI / 2;
  coolerCap.position.set(-0.22, 0.35, -0.2);
  g.add(coolerCap);

  // VRM Aluminum Heatsinks
  const vrm1 = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.92), mats.gunmetal);
  vrm1.position.set(-0.92, 0.16, -0.22);
  g.add(vrm1);
  const vrm2 = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.18, 0.2), mats.gunmetal);
  vrm2.position.set(-0.22, 0.14, -0.78);
  g.add(vrm2);

  // 4 RAM DIMM Slots & Modules
  for (let i = 0; i < 4; i++) {
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.06, 0.92), mats.matteBlack);
    slot.position.set(0.38 + i * 0.11, 0.08, -0.2);
    g.add(slot);
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.28, 0.86), i % 2 === 0 ? mats.emissiveBlue : mats.emissiveCyan);
    stick.position.set(0.38 + i * 0.11, 0.22, -0.2);
    g.add(stick);
  }

  // PCIe Slot & GPU Card
  const pcie = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.06, 0.08), mats.chrome);
  pcie.position.set(-0.1, 0.08, 0.45);
  g.add(pcie);
  const gpu = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.34, 0.22), mats.darkChassis);
  gpu.position.set(-0.08, 0.26, 0.45);
  gpu.castShadow = true;
  g.add(gpu);
  const gpuLed = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.032, 0.02), mats.emissiveViolet);
  gpuLed.position.set(-0.08, 0.42, 0.565);
  g.add(gpuLed);

  // NVMe M.2 Storage Drive
  const ssd = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.18), mats.copper);
  ssd.position.set(-0.45, 0.075, 0.15);
  g.add(ssd);

  // Electrolytic Capacitors (InstancedMesh)
  const capGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.13, 12);
  const capPositions: Array<[number, number]> = [
    [-0.72, -0.58], [-0.72, -0.4], [-0.72, -0.22], [-0.72, -0.04],
    [-0.72, 0.14], [0.95, -0.62], [0.95, -0.44], [0.95, -0.26],
    [0.95, -0.08], [0.95, 0.55], [0.95, 0.72], [0.76, 0.72],
    [0.56, 0.72], [0.36, 0.72], [0.16, 0.72], [-0.95, 0.72],
  ];
  const caps = new THREE.InstancedMesh(capGeo, mats.chrome, capPositions.length);
  capPositions.forEach(([cx, cz], i) => {
    _dummy.position.set(cx, 0.115, cz);
    _dummy.rotation.set(0, 0, 0);
    _dummy.scale.set(1, 1, 1);
    _dummy.updateMatrix();
    caps.setMatrixAt(i, _dummy.matrix);
  });
  caps.instanceMatrix.needsUpdate = true;
  caps.computeBoundingSphere();
  g.add(caps);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Vintage beige CRT Monitor for MS-DOS showcase (deep sculpted rear, convex screen,
 * front contrast knobs, side ventilation slots, swivel base).
 */
export function createCrtMonitor(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  // Swivel base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.11, 24), mats.vintageDarkBeige);
  base.position.y = 0.055;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.12, 16), mats.vintageDarkBeige);
  neck.position.y = 0.15;
  g.add(neck);

  // Main thick front CRT bezel casing
  const frontBox = new THREE.Mesh(new THREE.BoxGeometry(1.76, 1.48, 0.52), mats.vintageBeige);
  frontBox.position.set(0, 0.92, 0.12);
  frontBox.castShadow = true;
  frontBox.receiveShadow = true;
  g.add(frontBox);

  // Deep tapered rear cathode tube enclosure
  const rearBox = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.12, 0.92), mats.vintageBeige);
  rearBox.position.set(0, 0.94, -0.52);
  rearBox.castShadow = true;
  g.add(rearBox);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.68, 0.34), mats.vintageDarkBeige);
  tail.position.set(0, 0.94, -1.06);
  g.add(tail);

  // Recessed inner dark bezel frame
  const recess = new THREE.Mesh(new THREE.BoxGeometry(1.48, 1.16, 0.08), mats.vintageDarkBeige);
  recess.position.set(0, 0.98, 0.36);
  g.add(recess);

  // Curved phosphor green CRT screen
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.34, 1.02), mats.screenMsDos);
  screen.position.set(0, 0.98, 0.408);
  g.add(screen);

  // Front ventilation grilles, rotary knobs & power LED
  for (let i = 0; i < 4; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.04, 12), mats.vintageDarkBeige);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.32 + i * 0.11, 0.3, 0.385);
    g.add(knob);
  }
  const pwrLed = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.024, 0.02), mats.emissiveGreen);
  pwrLed.position.set(0.72, 0.3, 0.385);
  g.add(pwrLed);

  // Side cooling vent slots
  for (let v = 0; v < 6; v++) {
    const ventL = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.028, 0.46), mats.matteBlack);
    ventL.position.set(-0.69, 0.68 + v * 0.1, -0.52);
    g.add(ventL);
    const ventR = ventL.clone();
    ventR.position.x = 0.69;
    g.add(ventR);
  }

  return g;
}

/**
 * Vintage beige retro computer tower with floppy drive bays, turbo button & vents.
 */
export function createVintageTower(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.62, 1.48), mats.vintageBeige);
  body.position.y = 0.81;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.64, 0.1), mats.vintageDarkBeige);
  bezel.position.set(0, 0.82, 0.72);
  g.add(bezel);

  // 5.25" & 3.5" Floppy drive bays
  [1.36, 1.12].forEach((by) => {
    const bay = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.06), mats.matteBlack);
    bay.position.set(0, by, 0.76);
    g.add(bay);
    const slot = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.022, 0.02), mats.gunmetal);
    slot.position.set(-0.02, by + 0.015, 0.795);
    g.add(slot);
  });

  // Turbo & Reset buttons + Green power LED
  const turboBtn = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 0.05), mats.vintageBeige);
  turboBtn.position.set(-0.18, 0.82, 0.78);
  g.add(turboBtn);
  const resetBtn = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.05), mats.copper);
  resetBtn.position.set(0.02, 0.82, 0.78);
  g.add(resetBtn);
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.028, 0.02), mats.emissiveGreen);
  led.position.set(0.24, 0.82, 0.785);
  g.add(led);

  // Lower air intake slats
  for (let i = 0; i < 8; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.022, 0.03), mats.matteBlack);
    slat.position.set(0, 0.24 + i * 0.055, 0.765);
    g.add(slat);
  }

  return g;
}

/**
 * Sleek silver aluminum All-in-One iMac-style computer for macOS showcase.
 */
export function createAllInOneMac(
  mats: MaterialLibrary,
  screenMat: THREE.Material,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();

  // Bent L-shaped aluminum foot
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.032, 0.66), mats.silverMac);
  foot.position.set(0, 0.016, -0.02);
  foot.castShadow = true;
  foot.receiveShadow = true;
  g.add(foot);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.042), mats.silverMac);
  stand.position.set(0, 0.38, -0.22);
  stand.rotation.x = 0.22;
  stand.castShadow = true;
  g.add(stand);

  // Ultra-thin aluminum chassis
  const panelY = 1.32;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(2.42, 1.56, 0.058), mats.silverMac);
  chassis.position.set(0, panelY, -0.04);
  chassis.castShadow = true;
  g.add(chassis);

  // Chin panel
  const chin = new THREE.Mesh(new THREE.BoxGeometry(2.42, 0.22, 0.062), mats.chrome);
  chin.position.set(0, panelY - 0.67, -0.038);
  g.add(chin);

  // Glossy black display bezel + screen
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.38, 1.31, 0.02), mats.matteBlack);
  bezel.position.set(0, panelY + 0.1, -0.008);
  g.add(bezel);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(2.26, 1.22), screenMat);
  screen.position.set(0, panelY + 0.1, 0.006);
  g.add(screen);

  // Tiny center webcam dot
  const cam = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.01, 12), mats.emissiveCyan);
  cam.rotation.x = Math.PI / 2;
  cam.position.set(0, panelY + 0.73, 0.006);
  g.add(cam);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Sleek aluminum laptop for Scene 6 (Student online learning).
 */
export function createLaptop(mats: MaterialLibrary, screenMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();

  // Base deck
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.075, 1.18), mats.brushedAluminum);
  base.position.y = 0.0375;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Keyboard recess + Instanced keycaps
  const keyGeo = new THREE.BoxGeometry(0.088, 0.016, 0.082);
  const keys = new THREE.InstancedMesh(keyGeo, mats.matteBlack, 12 * 4);
  let i = 0;
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 12; c++) {
      _dummy.position.set(-0.62 + c * 0.112, 0.082, -0.34 + r * 0.105);
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      keys.setMatrixAt(i++, _dummy.matrix);
    }
  }
  keys.instanceMatrix.needsUpdate = true;
  keys.computeBoundingSphere();
  g.add(keys);

  // Wide glass trackpad
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.01, 0.36), mats.gunmetal);
  pad.position.set(0, 0.078, 0.32);
  g.add(pad);

  // Hinge bar
  const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.48, 16), mats.gunmetal);
  hinge.rotation.z = Math.PI / 2;
  hinge.position.set(0, 0.08, -0.56);
  g.add(hinge);

  // Tilted lid + display
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.08, -0.56);
  lidGroup.rotation.x = -0.26;

  const lid = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.12, 0.048), mats.brushedAluminum);
  lid.position.set(0, 0.56, 0);
  lid.castShadow = true;
  lidGroup.add(lid);

  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.99), screenMat);
  screen.position.set(0, 0.57, 0.028);
  lidGroup.add(screen);

  g.add(lidGroup);
  return g;
}

/**
 * Multi-layered holographic Operating System Core with counter-rotating metallic rings.
 */
export function createOsCore(
  mats: MaterialLibrary,
  scale = 1,
): { group: THREE.Group; spinners: THREE.Object3D[] } {
  const group = new THREE.Group();
  const spinners: THREE.Object3D[] = [];

  const innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mats.emissiveCyan);
  group.add(innerCore);
  spinners.push(innerCore);

  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 1), mats.glassHologram);
  shell.renderOrder = 3;
  group.add(shell);

  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.72, 1),
    new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    }),
  );
  group.add(wire);
  spinners.push(wire);

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.026, 12, 64), mats.emissiveViolet);
  ringA.rotation.x = Math.PI / 3;
  group.add(ringA);
  spinners.push(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.022, 12, 72), mats.brushedAluminum);
  ringB.rotation.x = -Math.PI / 4;
  ringB.rotation.y = Math.PI / 3;
  group.add(ringB);
  spinners.push(ringB);

  const ringC = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.018, 10, 80), mats.emissiveBlue);
  ringC.rotation.x = Math.PI / 2;
  group.add(ringC);
  spinners.push(ringC);

  group.scale.setScalar(scale);
  return { group, spinners };
}

/**
 * Curved glowing data conduit with animated pulse spheres traveling along the path.
 */
export function createDataConduit(
  parent: THREE.Group,
  mats: MaterialLibrary,
  points: THREE.Vector3[],
  accent: 'cyan' | 'blue' | 'violet' = 'cyan',
  pulseCount = 3,
  speed = 0.28,
  tubeRadius = 0.032,
  reverse = false,
): AnimatedConduit {
  const curve = new THREE.CatmullRomCurve3(points);
  const tubeGeo = new THREE.TubeGeometry(curve, 36, tubeRadius, 10, false);
  const tubeMat = new THREE.MeshBasicMaterial({
    color: accent === 'cyan' ? 0x00e5ff : accent === 'violet' ? 0x815cff : 0x287bff,
    transparent: true,
    opacity: 0.34,
  });
  const tube = new THREE.Mesh(tubeGeo, tubeMat);
  parent.add(tube);

  const pulses: THREE.Mesh[] = [];
  const pGeo = new THREE.SphereGeometry(tubeRadius * 2.55, 12, 12);
  const pMat = accent === 'cyan' ? mats.emissiveCyan : accent === 'violet' ? mats.emissiveViolet : mats.emissiveWhite;
  for (let i = 0; i < pulseCount; i++) {
    const p = new THREE.Mesh(pGeo, pMat);
    p.userData.offset = i / pulseCount;
    parent.add(p);
    pulses.push(p);
  }

  return { curve, pulses, speed, reverse };
}

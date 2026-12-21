import * as THREE from 'three';
import {
  createContactShadowTexture,
  createCpuIhsTexture,
  createGridFloorTexture,
  createKeycapLegendTexture,
  createMacOsScreenTexture,
  createMsDosScreenTexture,
  createPcbTexture,
  createWindowsScreenTexture,
  createAppScreenTexture,
} from './textures';

export interface MaterialLibrary {
  anisotropy: number;
  isSoftwareGl: boolean;
  darkChassis: THREE.MeshStandardMaterial;
  matteBlack: THREE.MeshStandardMaterial;
  gunmetal: THREE.MeshPhysicalMaterial;
  brushedAluminum: THREE.MeshPhysicalMaterial;
  silverMac: THREE.MeshPhysicalMaterial;
  chrome: THREE.MeshStandardMaterial;
  copper: THREE.MeshPhysicalMaterial;
  goldPin: THREE.MeshStandardMaterial;
  vintageBeige: THREE.MeshStandardMaterial;
  vintageDarkBeige: THREE.MeshStandardMaterial;
  glassPanel: THREE.MeshPhysicalMaterial;
  glassHologram: THREE.MeshPhysicalMaterial;
  pcb: THREE.MeshStandardMaterial;
  cpuIhs: THREE.MeshPhysicalMaterial;
  keycapDark: THREE.MeshStandardMaterial;
  keycapLegend: THREE.MeshStandardMaterial;
  keycapVintage: THREE.MeshStandardMaterial;
  keycapMac: THREE.MeshStandardMaterial;
  emissiveCyan: THREE.MeshStandardMaterial;
  emissiveBlue: THREE.MeshStandardMaterial;
  emissiveViolet: THREE.MeshStandardMaterial;
  emissiveWhite: THREE.MeshStandardMaterial;
  emissiveGreen: THREE.MeshStandardMaterial;
  floorGrid: THREE.MeshStandardMaterial;
  pedestalTop: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  screenMsDos: THREE.MeshStandardMaterial;
  screenWindows: THREE.MeshStandardMaterial;
  screenMacOs: THREE.MeshStandardMaterial;
  screenOsDemo: THREE.MeshStandardMaterial;
  screenOffice: THREE.MeshStandardMaterial;
  screenStudent: THREE.MeshStandardMaterial;
  screenCreative: THREE.MeshStandardMaterial;
  screenWeb: THREE.MeshStandardMaterial;
  screenAppStack: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(anisotropy: number, isSoftwareGl: boolean): MaterialLibrary {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const pcbTex = createPcbTexture(anisotropy);
  const ihsTex = createCpuIhsTexture(anisotropy);
  const keycapTex = createKeycapLegendTexture(anisotropy);
  const gridTex = createGridFloorTexture(anisotropy);
  const shadowTex = createContactShadowTexture();

  const screenDosTex = createMsDosScreenTexture(anisotropy);
  const screenWinTex = createWindowsScreenTexture(anisotropy);
  const screenMacTex = createMacOsScreenTexture(anisotropy);
  const screenOsDemoTex = createAppScreenTexture('os-demo', anisotropy);
  const screenOfficeTex = createAppScreenTexture('office', anisotropy);
  const screenStudentTex = createAppScreenTexture('student', anisotropy);
  const screenCreativeTex = createAppScreenTexture('creative', anisotropy);
  const screenWebTex = createAppScreenTexture('web', anisotropy);
  const screenAppStackTex = createAppScreenTexture('app-stack', anisotropy);

  const makeScreenMat = (tex: THREE.Texture, emissiveIntensity = 0.88) =>
    reg(
      new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity,
        roughness: 0.14,
        metalness: 0.08,
      }),
    );

  return {
    anisotropy,
    isSoftwareGl,
    darkChassis: reg(
      new THREE.MeshStandardMaterial({
        color: 0x0f1829,
        roughness: 0.42,
        metalness: 0.55,
      }),
    ),
    matteBlack: reg(
      new THREE.MeshStandardMaterial({
        color: 0x111722,
        roughness: 0.72,
        metalness: 0.12,
      }),
    ),
    gunmetal: reg(
      new THREE.MeshPhysicalMaterial({
        color: 0x263246,
        roughness: 0.28,
        metalness: 0.86,
        clearcoat: 0.25,
        clearcoatRoughness: 0.3,
      }),
    ),
    brushedAluminum: reg(
      new THREE.MeshPhysicalMaterial({
        color: 0xaab9cc,
        roughness: 0.22,
        metalness: 0.92,
        anisotropy: isSoftwareGl ? 0 : 0.7,
        clearcoat: 0.2,
      }),
    ),
    silverMac: reg(
      new THREE.MeshPhysicalMaterial({
        color: 0xcbd5e2,
        roughness: 0.2,
        metalness: 0.88,
        clearcoat: 0.35,
        clearcoatRoughness: 0.18,
      }),
    ),
    chrome: reg(
      new THREE.MeshStandardMaterial({
        color: 0xe6eef8,
        roughness: 0.12,
        metalness: 0.96,
      }),
    ),
    copper: reg(
      new THREE.MeshPhysicalMaterial({
        color: 0xc97b4b,
        roughness: 0.24,
        metalness: 0.94,
        anisotropy: isSoftwareGl ? 0 : 0.65,
      }),
    ),
    goldPin: reg(
      new THREE.MeshStandardMaterial({
        color: 0xe5b84b,
        roughness: 0.22,
        metalness: 0.95,
      }),
    ),
    vintageBeige: reg(
      new THREE.MeshStandardMaterial({
        color: 0xcbc2ad,
        roughness: 0.68,
        metalness: 0.04,
      }),
    ),
    vintageDarkBeige: reg(
      new THREE.MeshStandardMaterial({
        color: 0x99907d,
        roughness: 0.78,
        metalness: 0.06,
      }),
    ),
    glassPanel: reg(
      new THREE.MeshPhysicalMaterial({
        color: 0x8ad8ff,
        roughness: 0.08,
        metalness: 0.05,
        transparent: true,
        opacity: isSoftwareGl ? 0.26 : 0.22,
        depthWrite: false,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        ior: 1.52,
      }),
    ),
    glassHologram: reg(
      new THREE.MeshPhysicalMaterial({
        color: 0x163866,
        emissive: 0x00a8e8,
        emissiveIntensity: 0.25,
        roughness: 0.12,
        metalness: 0.15,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
        clearcoat: 0.9,
      }),
    ),
    pcb: reg(
      new THREE.MeshStandardMaterial({
        map: pcbTex,
        roughness: 0.56,
        metalness: 0.22,
      }),
    ),
    cpuIhs: reg(
      new THREE.MeshPhysicalMaterial({
        map: ihsTex,
        roughness: 0.22,
        metalness: 0.88,
        clearcoat: 0.35,
        clearcoatRoughness: 0.2,
      }),
    ),
    keycapDark: reg(
      new THREE.MeshStandardMaterial({
        color: 0x1d273a,
        roughness: 0.62,
        metalness: 0.1,
      }),
    ),
    keycapLegend: reg(
      new THREE.MeshStandardMaterial({
        map: keycapTex,
        roughness: 0.55,
        metalness: 0.08,
      }),
    ),
    keycapVintage: reg(
      new THREE.MeshStandardMaterial({
        color: 0xbcb29a,
        roughness: 0.72,
        metalness: 0.02,
      }),
    ),
    keycapMac: reg(
      new THREE.MeshStandardMaterial({
        color: 0xe6edf6,
        roughness: 0.48,
        metalness: 0.05,
      }),
    ),
    emissiveCyan: reg(
      new THREE.MeshStandardMaterial({
        color: 0x00e5ff,
        emissive: 0x00e5ff,
        emissiveIntensity: 1.45,
        roughness: 0.2,
        metalness: 0.1,
      }),
    ),
    emissiveBlue: reg(
      new THREE.MeshStandardMaterial({
        color: 0x287bff,
        emissive: 0x287bff,
        emissiveIntensity: 1.35,
        roughness: 0.22,
        metalness: 0.1,
      }),
    ),
    emissiveViolet: reg(
      new THREE.MeshStandardMaterial({
        color: 0x815cff,
        emissive: 0x815cff,
        emissiveIntensity: 1.35,
        roughness: 0.22,
        metalness: 0.1,
      }),
    ),
    emissiveWhite: reg(
      new THREE.MeshStandardMaterial({
        color: 0xf4f8ff,
        emissive: 0xdff5ff,
        emissiveIntensity: 1.15,
        roughness: 0.2,
      }),
    ),
    emissiveGreen: reg(
      new THREE.MeshStandardMaterial({
        color: 0x4bff9e,
        emissive: 0x4bff9e,
        emissiveIntensity: 1.0,
        roughness: 0.25,
      }),
    ),
    floorGrid: reg(
      new THREE.MeshStandardMaterial({
        map: gridTex,
        roughness: 0.58,
        metalness: 0.35,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    ),
    pedestalTop: reg(
      new THREE.MeshStandardMaterial({
        color: 0x0e1a32,
        roughness: 0.34,
        metalness: 0.58,
      }),
    ),
    contactShadow: reg(
      new THREE.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      }),
    ),
    screenMsDos: makeScreenMat(screenDosTex, 0.92),
    screenWindows: makeScreenMat(screenWinTex, 0.95),
    screenMacOs: makeScreenMat(screenMacTex, 0.95),
    screenOsDemo: makeScreenMat(screenOsDemoTex, 0.9),
    screenOffice: makeScreenMat(screenOfficeTex, 0.85),
    screenStudent: makeScreenMat(screenStudentTex, 0.85),
    screenCreative: makeScreenMat(screenCreativeTex, 0.92),
    screenWeb: makeScreenMat(screenWebTex, 0.85),
    screenAppStack: makeScreenMat(screenAppStackTex, 0.85),
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}

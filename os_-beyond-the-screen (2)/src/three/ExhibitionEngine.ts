import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CameraPreset,
  QualityLevel,
  SCENES,
  SceneId,
} from '../data/exhibitionData';
import { createMaterialLibrary, MaterialLibrary } from './materials';
import { disposeObject3D } from './models';
import { buildAllScenes, SceneBundle } from './scenes';
import { disposeAllProceduralTextures } from './textures';

export interface ProjectedLabel {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  y: number;
  visible: boolean;
  accent: 'cyan' | 'blue' | 'violet';
}

export interface EngineCallbacks {
  onSelectNode: (nodeId: string | null) => void;
  onHoverNode: (nodeId: string | null, label: string | null, x: number, y: number) => void;
  onContextLost: (lost: boolean) => void;
  onUserInterruptCamera?: () => void;
  onProjectedLabels?: (labels: ProjectedLabel[]) => void;
}

// Reusable module-scope math helpers (zero GC inside render loop)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _startCamPos = new THREE.Vector3();
const _startLookAt = new THREE.Vector3();
const _worldPos = new THREE.Vector3();
const _pointer = new THREE.Vector2();

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class ExhibitionEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private materials: MaterialLibrary;
  private bundles: Map<SceneId, SceneBundle>;
  private keyLight: THREE.DirectionalLight;
  private raycaster = new THREE.Raycaster();
  private callbacks: EngineCallbacks;

  private isSoftwareGl: boolean;
  private currentSceneId: SceneId = 1;
  private selectedNodeId: string | null = null;
  private quality: QualityLevel = 'medium';
  private isPlaying = true;
  private disposed = false;

  private frameId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private transitionActive = false;
  private transitionElapsed = 0;
  private transitionDuration = 0.95;
  private transitionArcLift = 0.35;
  private lastHoverCheck = 0;
  private lastLabelPush = 0;
  private pointerDownPos = { x: 0, y: 0 };
  private hoveredNodeId: string | null = null;
  private savedEmissive: Map<THREE.MeshStandardMaterial, number> = new Map();
  private labelPool: ProjectedLabel[] = [];

  private onResizeBound: () => void;
  private onPointerMoveBound: (e: PointerEvent) => void;
  private onPointerDownBound: (e: PointerEvent) => void;
  private onPointerUpBound: (e: PointerEvent) => void;
  private onContextLostBound: (e: Event) => void;
  private onContextRestoredBound: () => void;

  constructor(container: HTMLElement, callbacks: EngineCallbacks, initialScene: SceneId = 1) {
    this.container = container;
    this.callbacks = callbacks;
    this.currentSceneId = initialScene;
    this.isSoftwareGl = detectSoftwareGl();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050b18);
    this.scene.fog = new THREE.FogExp2(0x050b18, 0.026);

    this.camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 140);
    const initPreset = SCENES.find((s) => s.id === initialScene)!.defaultCamera;
    this.camera.position.set(...initPreset.position);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setSize(width, height);
    // Medium starting quality caps pixel ratio cleanly for ordinary school laptops
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.4));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    // Mandatory Studio Environment Reflection (RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Balanced 3-Point Warm/Cool Exhibition Lighting Rig
    const hemi = new THREE.HemisphereLight(0x6fb1ff, 0x0a1428, 0.72);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xfff1dc, 1.55);
    this.keyLight.position.set(7.5, 11.5, 8.5);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 1;
    this.keyLight.shadow.camera.far = 36;
    const d = 10.5;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    const rimCyan = new THREE.DirectionalLight(0x00e5ff, 0.95);
    rimCyan.position.set(-8.5, 5.5, -7.5);
    this.scene.add(rimCyan);

    const rimViolet = new THREE.DirectionalLight(0x815cff, 0.72);
    rimViolet.position.set(8.5, 4.0, -8.0);
    this.scene.add(rimViolet);

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.minDistance = 2.8;
    this.controls.maxDistance = 22;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.target.set(...initPreset.target);
    this.controls.update();

    this.controls.addEventListener('start', () => {
      // Immediately respect manual camera control and stop automatic tour flight
      if (this.transitionActive) {
        this.transitionActive = false;
      }
      this.callbacks.onUserInterruptCamera?.();
    });

    // Materials & Scenes
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.materials = createMaterialLibrary(maxAniso, this.isSoftwareGl);
    this.bundles = buildAllScenes(this.materials, 420);

    this.bundles.forEach((bundle, id) => {
      bundle.group.visible = id === initialScene;
      this.scene.add(bundle.group);
    });

    // Apply initial recommended Medium quality particle ratio
    this.setQuality('medium');

    _targetCamPos.set(...initPreset.position);
    _targetLookAt.set(...initPreset.target);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind events
    this.onResizeBound = this.handleResize.bind(this);
    this.onPointerMoveBound = this.handlePointerMove.bind(this);
    this.onPointerDownBound = this.handlePointerDown.bind(this);
    this.onPointerUpBound = this.handlePointerUp.bind(this);
    this.onContextLostBound = (e: Event) => {
      e.preventDefault();
      this.callbacks.onContextLost(true);
    };
    this.onContextRestoredBound = () => {
      this.callbacks.onContextLost(false);
    };

    window.addEventListener('resize', this.onResizeBound);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointermove', this.onPointerMoveBound);
    canvas.addEventListener('pointerdown', this.onPointerDownBound);
    canvas.addEventListener('pointerup', this.onPointerUpBound);
    canvas.addEventListener('webglcontextlost', this.onContextLostBound);
    canvas.addEventListener('webglcontextrestored', this.onContextRestoredBound);

    this.lastTime = performance.now();
    this.tick();
  }

  public setScene(sceneId: SceneId): void {
    if (this.currentSceneId === sceneId) {
      this.resetCamera();
      return;
    }
    this.clearHighlight();
    this.currentSceneId = sceneId;
    this.selectedNodeId = null;
    this.bundles.forEach((bundle, id) => {
      bundle.group.visible = id === sceneId;
    });
    const meta = SCENES.find((s) => s.id === sceneId)!;
    this.flyTo(meta.defaultCamera, 1.05);
    this.callbacks.onHoverNode(null, null, 0, 0);
    this.callbacks.onProjectedLabels?.([]);
  }

  public setSelectedNode(nodeId: string | null): void {
    this.selectedNodeId = nodeId;
  }

  public setExplodeAmount(amount: number): void {
    const s2 = this.bundles.get(2);
    s2?.setExplodeTarget?.(amount);
  }

  public setPlaying(playing: boolean): void {
    this.isPlaying = playing;
  }

  public setQuality(quality: QualityLevel): void {
    this.quality = quality;
    const particleRatio = quality === 'low' ? 0.4 : quality === 'medium' ? 0.72 : 1.0;
    this.bundles.forEach((b) => b.setParticleRatio?.(particleRatio));

    if (this.isSoftwareGl) {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.keyLight.castShadow = false;
      return;
    }
    if (quality === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = false;
      this.keyLight.castShadow = false;
    } else if (quality === 'medium') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.4));
      this.renderer.shadowMap.enabled = true;
      this.keyLight.castShadow = true;
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      this.renderer.shadowMap.enabled = true;
      this.keyLight.castShadow = true;
    }
    this.renderer.setSize(
      this.container.clientWidth || window.innerWidth,
      this.container.clientHeight || window.innerHeight,
    );
  }

  public flyTo(preset: CameraPreset, durationSec?: number): void {
    _startCamPos.copy(this.camera.position);
    _startLookAt.copy(this.controls.target);
    _targetCamPos.set(...preset.position);
    _targetLookAt.set(...preset.target);

    const dist = _startCamPos.distanceTo(_targetCamPos);
    this.transitionDuration = durationSec ?? THREE.MathUtils.clamp(0.55 + dist * 0.08, 0.65, 1.45);
    this.transitionArcLift = THREE.MathUtils.clamp(dist * 0.06, 0.08, 0.85);
    this.transitionElapsed = 0;
    this.transitionActive = true;
  }

  public resetCamera(): void {
    const meta = SCENES.find((s) => s.id === this.currentSceneId)!;
    this.flyTo(meta.defaultCamera, 0.9);
  }

  private handleResize(): void {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    if (!this.isSoftwareGl) {
      this.setQuality(this.quality);
    }
  }

  private updatePointer(e: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    _pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private getCurrentInteractiveRoots(): THREE.Object3D[] {
    return this.bundles.get(this.currentSceneId)?.interactiveRoots || [];
  }

  private findInteractiveHit(e: PointerEvent): { nodeId: string; label: string; root: THREE.Object3D } | null {
    const roots = this.getCurrentInteractiveRoots();
    if (roots.length === 0) return null;
    this.updatePointer(e);
    this.raycaster.setFromCamera(_pointer, this.camera);
    const hits = this.raycaster.intersectObjects(roots, true);
    if (hits.length === 0) return null;
    const hitObj = hits[0].object;
    const nodeId = hitObj.userData?.nodeId as string | undefined;
    if (!nodeId) return null;
    const label = (hitObj.userData?.label as string) || nodeId;
    const root = roots.find((r) => r.userData?.nodeId === nodeId) || hitObj;
    return { nodeId, label, root };
  }

  private clearHighlight(): void {
    this.savedEmissive.forEach((origIntensity, mat) => {
      mat.emissiveIntensity = origIntensity;
    });
    this.savedEmissive.clear();
    this.hoveredNodeId = null;
    this.renderer.domElement.style.cursor = 'grab';
  }

  private applyHighlight(root: THREE.Object3D): void {
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.material && !Array.isArray(mesh.material)) {
        const mat = mesh.material as THREE.MeshStandardMaterial;
        if (mat.emissive && mat.emissiveIntensity > 0.4) {
          if (!this.savedEmissive.has(mat)) {
            this.savedEmissive.set(mat, mat.emissiveIntensity);
          }
          mat.emissiveIntensity = Math.min(2.2, this.savedEmissive.get(mat)! + 0.55);
        }
      }
    });
  }

  private handlePointerMove(e: PointerEvent): void {
    const now = performance.now();
    if (now - this.lastHoverCheck < 45) return;
    this.lastHoverCheck = now;

    const hit = this.findInteractiveHit(e);
    if (!hit) {
      if (this.hoveredNodeId) {
        this.clearHighlight();
        this.callbacks.onHoverNode(null, null, 0, 0);
      }
      return;
    }

    if (hit.nodeId !== this.hoveredNodeId) {
      this.clearHighlight();
      this.hoveredNodeId = hit.nodeId;
      this.applyHighlight(hit.root);
    }
    this.renderer.domElement.style.cursor = 'pointer';
    this.callbacks.onHoverNode(hit.nodeId, hit.label, e.clientX, e.clientY);
  }

  private handlePointerDown(e: PointerEvent): void {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  }

  private handlePointerUp(e: PointerEvent): void {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (Math.hypot(dx, dy) > 6) return;

    const hit = this.findInteractiveHit(e);
    if (hit) {
      this.callbacks.onSelectNode(hit.nodeId);
    }
  }

  private pushProjectedLabels(now: number, bundle: SceneBundle): void {
    if (!this.callbacks.onProjectedLabels) return;
    if (now - this.lastLabelPush < 32) return;
    this.lastLabelPush = now;

    const anchors = bundle.labelAnchors;
    if (!anchors || anchors.length === 0) {
      if (this.labelPool.length > 0) {
        this.labelPool.length = 0;
        this.callbacks.onProjectedLabels([]);
      }
      return;
    }

    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;

    while (this.labelPool.length < anchors.length) {
      this.labelPool.push({ id: '', label: '', x: 0, y: 0, visible: false, accent: 'cyan' });
    }
    this.labelPool.length = anchors.length;

    for (let i = 0; i < anchors.length; i++) {
      const a = anchors[i];
      a.anchor.getWorldPosition(_worldPos);
      _worldPos.project(this.camera);

      const visible =
        _worldPos.z >= -1 &&
        _worldPos.z <= 1 &&
        _worldPos.x >= -1.05 &&
        _worldPos.x <= 1.05 &&
        _worldPos.y >= -1.05 &&
        _worldPos.y <= 1.05;

      const slot = this.labelPool[i];
      slot.id = a.id;
      slot.label = a.label;
      slot.sublabel = a.sublabel;
      slot.accent = a.accent;
      slot.x = (_worldPos.x * 0.5 + 0.5) * width;
      slot.y = (-_worldPos.y * 0.5 + 0.5) * height;
      slot.visible = visible;
    }

    this.callbacks.onProjectedLabels(this.labelPool);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 6);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 6);
  }

  private tick = (): void => {
    if (this.disposed) return;

    const now = performance.now();
    const delta = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;

    if (this.isPlaying) {
      this.elapsed += delta;
    }

    // Gentle cinematic camera breathing in Hero (Scene 01) and Finale (Scene 07)
    if (
      this.isPlaying &&
      !this.transitionActive &&
      (this.currentSceneId === 1 || this.currentSceneId === 7)
    ) {
      this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, 0, 2, delta);
      if (this.currentSceneId === 1) {
        const targetZ = 12.2 + Math.sin(this.elapsed * 0.24) * 1.1;
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, targetZ, 0.45, delta);
        this.camera.position.x = THREE.MathUtils.damp(
          this.camera.position.x,
          Math.sin(this.elapsed * 0.2) * 2.2,
          0.4,
          delta,
        );
      } else {
        this.camera.position.x = THREE.MathUtils.damp(
          this.camera.position.x,
          Math.sin(this.elapsed * 0.14) * 4.2,
          0.35,
          delta,
        );
        this.camera.position.y = THREE.MathUtils.damp(
          this.camera.position.y,
          4.9 + Math.sin(this.elapsed * 0.2) * 0.22,
          0.4,
          delta,
        );
      }
    }

    // Cinematic eased cubic arc camera transitions
    if (this.transitionActive) {
      this.transitionElapsed += delta;
      const rawT = Math.min(this.transitionElapsed / this.transitionDuration, 1);
      const easedT = easeInOutCubic(rawT);
      const arcLift = Math.sin(rawT * Math.PI) * this.transitionArcLift;

      this.camera.position.lerpVectors(_startCamPos, _targetCamPos, easedT);
      this.camera.position.y += arcLift;
      this.controls.target.lerpVectors(_startLookAt, _targetLookAt, easedT);

      if (rawT >= 1) {
        this.transitionActive = false;
      }
    }

    // Update active scene animation
    const activeBundle = this.bundles.get(this.currentSceneId);
    if (activeBundle) {
      activeBundle.update(this.elapsed, this.isPlaying ? delta : 0, this.selectedNodeId);
      this.pushProjectedLabels(now, activeBundle);
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResizeBound);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointermove', this.onPointerMoveBound);
    canvas.removeEventListener('pointerdown', this.onPointerDownBound);
    canvas.removeEventListener('pointerup', this.onPointerUpBound);
    canvas.removeEventListener('webglcontextlost', this.onContextLostBound);
    canvas.removeEventListener('webglcontextrestored', this.onContextRestoredBound);

    this.controls.dispose();
    this.bundles.forEach((b) => disposeObject3D(b.group));
    this.bundles.clear();
    this.materials.dispose();
    disposeAllProceduralTextures();
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}

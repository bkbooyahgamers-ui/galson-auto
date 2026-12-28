import React, {useEffect, useRef, useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {DRACOLoader} from 'three/addons/loaders/DRACOLoader.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Pause,
  Play,
  Eye,
} from 'lucide-react';
import {
  PAINT_SWATCHES,
  SHOWCASE_HOTSPOTS,
  type HotspotKey,
} from '../data/galsonData';
import {buildMechanicalInternals} from './three/buildMechanicalInternals';
import {buildShowroomStudio} from './three/buildShowroomStudio';
import {
  createAutomotiveStudioEnvironment,
  createBrakeRotorMaps,
  createCarbonFiberMaps,
  createEpoxyFloorMaps,
  createMetallicFlakeMaps,
  createTireMaps,
} from './three/pbrStudioAssets';

// Reusable math objects allocated once outside animation loops (zero GC churn)
const _targetCamPos = new THREE.Vector3();
const _targetLookAt = new THREE.Vector3();
const _projVec = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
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

/**
 * Converts `ferrari_ao.png` (dark shadow on white background) into an inverted-alpha
 * contact shadow canvas texture so it composites cleanly onto a dark showroom floor.
 */
function buildContactShadowTexture(image: HTMLImageElement): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = image.naturalWidth || image.width || 512;
  canvas.height = image.naturalHeight || image.height || 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = (d[i] + d[i + 1] + d[i + 2]) / 3;
      const alpha = Math.max(0, Math.min(255, Math.round((255 - lum) * 1.15)));
      d[i] = 0;
      d[i + 1] = 0;
      d[i + 2] = 0;
      d[i + 3] = alpha;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const HOTSPOT_SPECS: Record<HotspotKey, {label: string; value: string}[]> = {
  overview: [
    {label: 'Coverage', value: 'Foreign & Domestic'},
    {label: 'Facility', value: 'Mechanical + Body'},
  ],
  engine: [
    {label: 'Diagnostics', value: 'Module + Waveform'},
    {label: 'Service', value: '20k–120k Intervals'},
  ],
  brakes: [
    {label: 'Hardware', value: 'Pads, Rotors & Calipers'},
    {label: 'Hydraulics', value: 'DOT Fluid Exchange'},
  ],
  suspension: [
    {label: 'Components', value: 'Wishbones & Coilovers'},
    {label: 'Calibration', value: 'OEM Torque Spec'},
  ],
  wheels: [
    {label: 'Alignment', value: '2-Wheel & 4-Wheel'},
    {label: 'Sensors', value: 'TPMS Service'},
  ],
  body: [
    {label: 'Paint System', value: 'Water-Borne PPG'},
    {label: 'Claims', value: 'Insurance Coordinated'},
  ],
};

const HOTSPOT_TAGS: Record<HotspotKey, string> = {
  overview: '01 · Interactive 3D Studio',
  engine: '02 · Mid-Rear V8 Bay',
  brakes: '03 · Stopping Hardware',
  suspension: '04 · Chassis Geometry',
  wheels: '05 · Rolling Assembly',
  body: '06 · Collision & Refinish',
};

export function AutomotiveShowcase3D({
  onNavigate,
  embedded = false,
}: {
  onNavigate: (path: string) => void;
  embedded?: boolean;
}) {
  const [activeId, setActiveId] = useState<HotspotKey>('overview');
  const [paintIndex, setPaintIndex] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [xrayOverride, setXrayOverride] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [modelLoaded, setModelLoaded] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mountRef = useRef<HTMLDivElement>(null);
  const pinElsRef = useRef<Partial<Record<HotspotKey, HTMLButtonElement | null>>>({});
  const activeIdRef = useRef<HotspotKey>('overview');
  const autoRotateRef = useRef(false);
  const xrayOverrideRef = useRef(false);
  const paintIndexRef = useRef(0);

  // Imperative bridge refs to trigger scene transitions without recreating WebGL
  const sceneCtrlRef = useRef<{
    selectHotspot: (id: HotspotKey) => void;
    applyPaint: (index: number) => void;
    setAutoRotate: (enabled: boolean) => void;
    setXray: (enabled: boolean) => void;
    resetView: () => void;
  } | null>(null);

  const activeHotspot =
    SHOWCASE_HOTSPOTS.find((h) => h.id === activeId) ?? SHOWCASE_HOTSPOTS[0];
  const activePaint = PAINT_SWATCHES[paintIndex];

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    xrayOverrideRef.current = xrayOverride;
  }, [xrayOverride]);

  useEffect(() => {
    paintIndexRef.current = paintIndex;
  }, [paintIndex]);

  // Keyboard shortcut: H toggles dock visibility
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return;
      if (e.key === 'h' || e.key === 'H') {
        setDockOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let disposed = false;
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let transitionActive = false;
    let lastTime = performance.now();

    const isSoftwareGl = detectSoftwareWebGL();

    // Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || 800, container.clientHeight || 450);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Scene & horizon-matched dark architectural studio backdrop
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x09090b);
    scene.fog = new THREE.FogExp2(0x09090b, 0.024);

    // Custom high-contrast dark automotive softbox studio environment (zero external HDRs)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();
    const envTarget = createAutomotiveStudioEnvironment(renderer);
    scene.environment = envTarget.texture;
    scene.environmentIntensity = 1.25;

    // Procedural PBR texture engine (micro-flake paint, carbon weave, epoxy floor, real tire tread, cross-drilled brake rotors)
    const flakeMaps = createMetallicFlakeMaps(maxAnisotropy);
    const carbonMaps = createCarbonFiberMaps(maxAnisotropy);
    const epoxyMaps = createEpoxyFloorMaps(maxAnisotropy);
    const tireMaps = createTireMaps(maxAnisotropy);
    const rotorMaps = createBrakeRotorMaps(maxAnisotropy);

    // Camera
    const initHotspot = SHOWCASE_HOTSPOTS[0];
    const camera = new THREE.PerspectiveCamera(
      36,
      (container.clientWidth || 800) / (container.clientHeight || 450),
      0.1,
      60,
    );
    camera.position.set(...initHotspot.cameraPos);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...initHotspot.targetPos);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.075;
    controls.rotateSpeed = 0.72;
    controls.zoomSpeed = 0.85;
    controls.enablePan = false;
    controls.minDistance = 1.6;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.1;
    controls.update();

    // Balanced 3-point warm/cool studio lighting rig (1 shadow caster)
    const hemiLight = new THREE.HemisphereLight(0xf2f2f5, 0x161a20, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff4e5, 2.5);
    keyLight.position.set(4.5, 7.2, -3.5);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 20;
    keyLight.shadow.camera.left = -4.2;
    keyLight.shadow.camera.right = 4.2;
    keyLight.shadow.camera.top = 4.2;
    keyLight.shadow.camera.bottom = -4.2;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdcdce2, 1.05);
    fillLight.position.set(-5.0, 3.2, 4.0);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xe8e8ec, 1.45);
    rimLight.position.set(-3.2, 3.8, -5.2);
    scene.add(rimLight);

    // Enclosed architectural Galson Auto & Body showroom detailing bay
    const softboxDisposables: {dispose: () => void}[] = [];
    const showroomStudio = buildShowroomStudio(maxAnisotropy, () => {
      if (!disposed) requestRender();
    });
    scene.add(showroomStudio.group);

    // Glossy dark epoxy showroom floor with lightweight 512px real-time mirror reflector (GPU only)
    const floorGeo = new THREE.CircleGeometry(10.5, 72);
    let reflector: Reflector | null = null;
    if (!isSoftwareGl) {
      reflector = new Reflector(floorGeo, {
        clipBias: 0.003,
        textureWidth: 512,
        textureHeight: 512,
        color: 0x26262b,
      });
      reflector.rotation.x = -Math.PI / 2;
      reflector.position.y = 0;
      scene.add(reflector);
    }

    const floorMat = new THREE.MeshStandardMaterial({
      map: epoxyMaps.map,
      roughnessMap: epoxyMaps.roughnessMap,
      roughness: isSoftwareGl ? 0.22 : 0.16,
      metalness: 0.42,
      transparent: !isSoftwareGl,
      opacity: isSoftwareGl ? 1.0 : 0.78,
      envMapIntensity: 1.15,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = isSoftwareGl ? 0 : 0.002;
    floor.receiveShadow = true;
    scene.add(floor);

    // Subtle metallic turntable rim bevel
    const rimGeo = new THREE.RingGeometry(3.46, 3.53, 96);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x4e4e54,
      metalness: 0.9,
      roughness: 0.24,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const rimRing = new THREE.Mesh(rimGeo, rimMat);
    rimRing.rotation.x = -Math.PI / 2;
    rimRing.position.y = 0.005;
    scene.add(rimRing);

    // Mechanical internals (mid-rear 4.5L DOHC V8 + 4-corner forged suspension + world-aligned Brembo brakes)
    const internals = buildMechanicalInternals(maxAnisotropy);
    scene.add(internals.engineGroup);
    scene.add(internals.suspensionGroup);
    scene.add(internals.brakesGroup);

    // Shared mutable PBR materials calibrated for high surface contrast
    const initialSwatch = PAINT_SWATCHES[paintIndexRef.current];
    const bodyMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(initialSwatch.hex),
      metalness: initialSwatch.metalness,
      roughness: Math.min(1, initialSwatch.roughness * 1.45),
      normalMap: flakeMaps.normalMap,
      normalScale: new THREE.Vector2(0.32, 0.32),
      roughnessMap: flakeMaps.roughnessMap,
      clearcoat: 1.0,
      clearcoatRoughness: 0.032,
      clearcoatNormalMap: flakeMaps.clearcoatNormalMap,
      clearcoatNormalScale: new THREE.Vector2(0.07, 0.07),
      envMapIntensity: 1.65,
      transparent: false,
      opacity: 1,
    });
    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(0x141212),
      metalness: 0.28,
      roughness: 0.04,
      transparent: true,
      opacity: 0.42,
      clearcoat: 1.0,
      clearcoatRoughness: 0.02,
      envMapIntensity: 1.9,
      depthWrite: false,
    });
    const carbonTrimMaterial = new THREE.MeshPhysicalMaterial({
      map: carbonMaps.map,
      roughnessMap: carbonMaps.roughnessMap,
      color: 0xffffff,
      metalness: 0.32,
      roughness: 0.45,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.3,
    });
    const detailsMaterial = new THREE.MeshStandardMaterial({
      color: 0x19191d,
      metalness: 0.45,
      roughness: 0.46,
    });
    const tireMaterial = new THREE.MeshStandardMaterial({
      map: tireMaps.map,
      bumpMap: tireMaps.bumpMap,
      bumpScale: 0.018,
      roughnessMap: tireMaps.roughnessMap,
      color: 0xffffff,
      metalness: 0.06,
      roughness: 0.74,
      envMapIntensity: 0.92,
    });
    const brakeRotorMaterial = new THREE.MeshStandardMaterial({
      map: rotorMaps.map,
      bumpMap: rotorMaps.bumpMap,
      bumpScale: 0.008,
      color: 0xd0d2d6,
      metalness: 0.92,
      roughness: 0.3,
      envMapIntensity: 1.45,
    });
    const chromeMaterial = new THREE.MeshStandardMaterial({
      color: 0xeef0f4,
      metalness: 1.0,
      roughness: 0.06,
      envMapIntensity: 1.85,
    });
    const wiperMaterial = new THREE.MeshStandardMaterial({
      color: 0x141416,
      metalness: 0.08,
      roughness: 0.85,
    });
    const rimMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xd9dce2,
      metalness: 0.96,
      roughness: 0.14,
      anisotropy: 0.65,
      clearcoat: 0.5,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.65,
    });
    const caliperMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xe40000,
      metalness: 0.42,
      roughness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.45,
    });
    const lugNutMaterial = new THREE.MeshStandardMaterial({
      color: 0x242428,
      metalness: 0.94,
      roughness: 0.24,
    });
    const headlightMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xfbfbff,
      emissive: 0xffffff,
      emissiveIntensity: 0.95,
      metalness: 0.2,
      roughness: 0.06,
      clearcoat: 1.0,
    });
    const taillightMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x99060e,
      emissive: 0xe40000,
      emissiveIntensity: 1.3,
      metalness: 0.18,
      roughness: 0.08,
      clearcoat: 1.0,
    });
    const seatLeatherMaterial = new THREE.MeshStandardMaterial({
      color: new THREE.Color(initialSwatch.seatHex),
      metalness: 0.04,
      roughness: 0.66,
      envMapIntensity: 0.55,
    });

    const wheelNodes: THREE.Object3D[] = [];
    const shellMaterialSet = new Set<THREE.Material>([
      bodyMaterial,
      carbonTrimMaterial,
      detailsMaterial,
      chromeMaterial,
      wiperMaterial,
      headlightMaterial,
      taillightMaterial,
      seatLeatherMaterial,
    ]);
    const wheelMaterialSet = new Set<THREE.Material>([
      rimMaterial,
      lugNutMaterial,
      tireMaterial,
    ]);
    const shellMeshes: THREE.Mesh[] = [];
    const wheelMeshes: THREE.Mesh[] = [];
    const extraDisposables: {dispose: () => void}[] = [];

    let curShellOp = 1;
    let tgtShellOp = 1;
    let curGlassOp = 0.42;
    let tgtGlassOp = 0.42;
    let curEngineOp = 1;
    let tgtEngineOp = 1;
    let curSuspOp = 1;
    let tgtSuspOp = 1;
    let curBrakeOp = 1;
    let tgtBrakeOp = 1;
    let curWheelOp = 1;
    let tgtWheelOp = 1;
    let lastShellGhost = false;
    let lastWheelGhost = false;

    let shadowMesh: THREE.Mesh | null = null;
    let loadedCarScene: THREE.Group | null = null;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    // Update projected 3D pin positions directly on DOM nodes (zero React re-renders per frame!)
    const updateProjectedPins = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 10 || h < 10) return;

      for (const hs of SHOWCASE_HOTSPOTS) {
        if (hs.id === 'overview') continue;
        const el = pinElsRef.current[hs.id];
        if (!el) continue;
        _projVec.set(hs.anchorWorld[0], hs.anchorWorld[1], hs.anchorWorld[2]);
        _projVec.project(camera);
        const visible =
          _projVec.z >= -1 &&
          _projVec.z <= 1 &&
          _projVec.x >= -0.96 &&
          _projVec.x <= 0.96 &&
          _projVec.y >= -0.92 &&
          _projVec.y <= 0.92;
        if (visible) {
          const px = (_projVec.x * 0.5 + 0.5) * w;
          const py = (-_projVec.y * 0.5 + 0.5) * h;
          el.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%)`;
          el.style.opacity = '1';
          el.style.pointerEvents = 'auto';
        } else {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
        }
      }
    };

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = window.requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;

        let needsAnotherFrame = false;

        // Smooth camera preset transition
        if (transitionActive) {
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            _targetCamPos.x,
            6.5,
            dt,
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            _targetCamPos.y,
            6.5,
            dt,
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            _targetCamPos.z,
            6.5,
            dt,
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            _targetLookAt.x,
            7.0,
            dt,
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            _targetLookAt.y,
            7.0,
            dt,
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            _targetLookAt.z,
            7.0,
            dt,
          );
          const camDist = camera.position.distanceTo(_targetCamPos);
          const tgtDist = controls.target.distanceTo(_targetLookAt);
          if (camDist < 0.015 && tgtDist < 0.015) {
            transitionActive = false;
          } else {
            needsAnotherFrame = true;
          }
        }

        // Smooth full-car subsystem isolation & ghosting (zero opaque blockers!)
        const dampVal = (cur: number, tgt: number) =>
          Math.abs(cur - tgt) > 0.004 ? THREE.MathUtils.damp(cur, tgt, 8.0, dt) : tgt;

        const nextShell = dampVal(curShellOp, tgtShellOp);
        if (nextShell !== curShellOp) {
          curShellOp = nextShell;
          const isGhost = curShellOp < 0.99;
          if (isGhost !== lastShellGhost) {
            lastShellGhost = isGhost;
            shellMaterialSet.forEach((mat) => {
              mat.transparent = isGhost;
              mat.depthWrite = !isGhost;
              mat.needsUpdate = true;
            });
            for (const m of shellMeshes) m.renderOrder = isGhost ? 2 : 0;
          }
          shellMaterialSet.forEach((mat) => {
            mat.opacity = curShellOp;
          });
          needsAnotherFrame = true;
        }

        const nextGlass = dampVal(curGlassOp, tgtGlassOp);
        if (nextGlass !== curGlassOp) {
          curGlassOp = nextGlass;
          glassMaterial.opacity = curGlassOp;
          needsAnotherFrame = true;
        }

        const nextWheel = dampVal(curWheelOp, tgtWheelOp);
        if (nextWheel !== curWheelOp) {
          curWheelOp = nextWheel;
          const isGhost = curWheelOp < 0.99;
          if (isGhost !== lastWheelGhost) {
            lastWheelGhost = isGhost;
            wheelMaterialSet.forEach((mat) => {
              mat.transparent = isGhost;
              mat.depthWrite = !isGhost;
              mat.needsUpdate = true;
            });
            for (const m of wheelMeshes) m.renderOrder = isGhost ? 2 : 0;
          }
          wheelMaterialSet.forEach((mat) => {
            mat.opacity = curWheelOp;
          });
          needsAnotherFrame = true;
        }

        const nextEngine = dampVal(curEngineOp, tgtEngineOp);
        if (nextEngine !== curEngineOp) {
          curEngineOp = nextEngine;
          internals.setOpacity('engine', curEngineOp);
          needsAnotherFrame = true;
        }

        const nextSusp = dampVal(curSuspOp, tgtSuspOp);
        if (nextSusp !== curSuspOp) {
          curSuspOp = nextSusp;
          internals.setOpacity('suspension', curSuspOp);
          needsAnotherFrame = true;
        }

        const nextBrake = dampVal(curBrakeOp, tgtBrakeOp);
        if (nextBrake !== curBrakeOp) {
          curBrakeOp = nextBrake;
          internals.setOpacity('brakes', curBrakeOp);
          needsAnotherFrame = true;
        }

        // Subtle live running V8 gear, cam sprocket, pulley & differential animation when inspecting Engine or Cutaway
        const runEngine =
          !isSoftwareGl && (activeIdRef.current === 'engine' || xrayOverrideRef.current);
        if (runEngine) {
          for (const g of internals.spinningGears) {
            if (g.axis === 'x') g.mesh.rotation.x += dt * 1.45 * g.ratio;
            else g.mesh.rotation.z += dt * 1.45 * g.ratio;
          }
          needsAnotherFrame = true;
        }

        // Subtle auto-rotate & live damping
        controls.autoRotate = !isSoftwareGl && autoRotateRef.current && !transitionActive;
        if (controls.autoRotate) {
          needsAnotherFrame = true;
        }

        const changed = controls.update();
        if (changed && !isSoftwareGl) {
          needsAnotherFrame = true;
        }

        renderer.render(scene, camera);
        updateProjectedPins();

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsAnotherFrame) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };

    const computeTargetsForState = (id: HotspotKey, xray: boolean) => {
      if (xray) {
        // Cutaway mode: faint ghost shell & translucent wheels reveal ALL 3 mechanical systems at 100%!
        tgtShellOp = 0.1;
        tgtGlassOp = 0.07;
        tgtEngineOp = 1;
        tgtSuspOp = 1;
        tgtBrakeOp = 1;
        tgtWheelOp = 0.25;
        return;
      }
      if (id === 'engine') {
        tgtShellOp = 0.08;
        tgtGlassOp = 0.06;
        tgtEngineOp = 1;
        tgtSuspOp = 0.1;
        tgtBrakeOp = 0.08;
        tgtWheelOp = 0.1;
      } else if (id === 'brakes') {
        tgtShellOp = 0.08;
        tgtGlassOp = 0.06;
        tgtEngineOp = 0.08;
        tgtSuspOp = 0.14;
        tgtBrakeOp = 1;
        tgtWheelOp = 0.09;
      } else if (id === 'suspension') {
        tgtShellOp = 0.08;
        tgtGlassOp = 0.06;
        tgtEngineOp = 0.12;
        tgtSuspOp = 1;
        tgtBrakeOp = 0.14;
        tgtWheelOp = 0.09;
      } else if (id === 'wheels') {
        tgtShellOp = 0.14;
        tgtGlassOp = 0.1;
        tgtEngineOp = 0.1;
        tgtSuspOp = 0.12;
        tgtBrakeOp = 0.85;
        tgtWheelOp = 1;
      } else {
        // Overview & Exterior Body: full solid showroom car
        tgtShellOp = 1;
        tgtGlassOp = 0.42;
        tgtEngineOp = 1;
        tgtSuspOp = 1;
        tgtBrakeOp = 1;
        tgtWheelOp = 1;
      }
    };

    const selectHotspot = (id: HotspotKey) => {
      const hs = SHOWCASE_HOTSPOTS.find((h) => h.id === id) ?? SHOWCASE_HOTSPOTS[0];
      _targetCamPos.set(...hs.cameraPos);
      _targetLookAt.set(...hs.targetPos);
      transitionActive = true;
      computeTargetsForState(id, xrayOverrideRef.current);
      requestRender();
    };

    const applyPaint = (idx: number) => {
      const sw = PAINT_SWATCHES[idx] ?? PAINT_SWATCHES[0];
      bodyMaterial.color.set(sw.hex);
      bodyMaterial.metalness = sw.metalness;
      bodyMaterial.roughness = Math.min(1, sw.roughness * 1.45);
      bodyMaterial.needsUpdate = true;

      // Sync interior leather seats & steering trim to match the selected exterior paint finish
      seatLeatherMaterial.color.set(sw.seatHex);
      seatLeatherMaterial.needsUpdate = true;
      requestRender();
    };

    sceneCtrlRef.current = {
      selectHotspot,
      applyPaint,
      setAutoRotate: (enabled: boolean) => {
        autoRotateRef.current = enabled;
        controls.autoRotate = !isSoftwareGl && enabled;
        requestRender();
      },
      setXray: (enabled: boolean) => {
        xrayOverrideRef.current = enabled;
        computeTargetsForState(activeIdRef.current, enabled);
        requestRender();
      },
      resetView: () => {
        setActiveId('overview');
        setXrayOverride(false);
        xrayOverrideRef.current = false;
        selectHotspot('overview');
      },
    };

    // Cancel camera preset glides when the user grabs the model
    const onControlsStart = () => {
      transitionActive = false;
    };
    const onControlsChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlsStart);
    controls.addEventListener('change', onControlsChange);

    // Load local contact shadow AO texture
    const texLoader = new THREE.TextureLoader();
    texLoader.load('/models/ferrari_ao.png', (loadedTex) => {
      if (disposed) {
        loadedTex.dispose();
        return;
      }
      const img = loadedTex.image as HTMLImageElement;
      const aoCanvasTex = buildContactShadowTexture(img);
      loadedTex.dispose();
      extraDisposables.push(aoCanvasTex);

      const shadowGeo = new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: aoCanvasTex,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      extraDisposables.push(shadowGeo, shadowMat);
      shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
      shadowMesh.rotation.x = -Math.PI / 2;
      shadowMesh.position.y = 0.008;
      scene.add(shadowMesh);
      requestRender();
    });

    // Load real Ferrari 458 Italia GLB with local Draco decoder
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('/draco/gltf/');
    const gltfLoader = new GLTFLoader();
    gltfLoader.setDRACOLoader(dracoLoader);

    gltfLoader.load(
      '/models/ferrari.glb',
      (gltf) => {
        if (disposed) return;
        const carModel = gltf.scene;
        loadedCarScene = carModel;

        carModel.traverse((child) => {
          if (!(child instanceof THREE.Mesh)) return;
          child.castShadow = !isSoftwareGl;
          child.receiveShadow = !isSoftwareGl;

          const name = (child.name || '').toLowerCase();
          const matName =
            child.material && !Array.isArray(child.material)
              ? (child.material.name || '').toLowerCase()
              : '';

          if (name === 'body' || matName === 'body_color') {
            child.material = bodyMaterial;
            shellMeshes.push(child);
          } else if (name === 'glass' || matName === 'glass_gray') {
            child.material = glassMaterial;
            child.renderOrder = 4;
          } else if (name.includes('carbon') || matName === 'carbon_fiber') {
            child.material = carbonTrimMaterial;
            shellMeshes.push(child);
          } else if (name === 'tire' || matName === 'tires') {
            if (name === 'wipers') {
              child.material = wiperMaterial;
              shellMeshes.push(child);
            } else if (name === 'grills') {
              child.material = detailsMaterial;
              shellMeshes.push(child);
            } else {
              // Exact-fit factory GLB tires with realistic vulcanized charcoal rubber PBR finish
              child.visible = true;
              child.material = tireMaterial;
              wheelMeshes.push(child);
            }
          } else if (name === 'brake') {
            // Hide plain single-disc GLB rotor so our detailed world-aligned 2-piece floating drilled rotor displays cleanly
            child.visible = false;
          } else if (name === 'brakes' || name === 'lights_red' || matName === 'taillight_glass') {
            // Rear 3rd brake light strip & taillights
            child.material = taillightMaterial;
            shellMeshes.push(child);
          } else if (name === 'chrome' || matName === 'metal_chrome') {
            child.material = chromeMaterial;
            shellMeshes.push(child);
          } else if (name === 'nuts') {
            child.material = lugNutMaterial;
            wheelMeshes.push(child);
          } else if (name === 'rim_fl' || name === 'rim_fr' || name === 'rim_rl' || name === 'rim_rr' || name === 'wheel') {
            child.material = rimMaterial;
            wheelMeshes.push(child);
          } else if (name === 'centre') {
            // Preserve Ferrari yellow wheel center caps and allow them to ghost cleanly with wheels!
            if (child.material && !Array.isArray(child.material)) {
              wheelMaterialSet.add(child.material);
            }
            wheelMeshes.push(child);
          } else if (name === 'leds' || name === 'lights' || matName === 'turn_signal_led') {
            child.material = headlightMaterial;
            shellMeshes.push(child);
          } else if (name === 'plastic_gray' || name === 'grills' || name === 'blue' || matName === '_0098_dodgerblue') {
            // Recolor plastic trim, grills, and stray dodger-blue mesh to Galson satin dark graphite
            child.material = detailsMaterial;
            shellMeshes.push(child);
          } else if (
            name === 'trim' ||
            name === 'steering_trim' ||
            name === 'leather' ||
            matName === 'leather_red'
          ) {
            // Bind sculpted bucket seats, door inserts, and steering accents to live color-synced leather
            child.material = seatLeatherMaterial;
            shellMeshes.push(child);
          } else {
            // Collect ALL remaining interior/carpet/dash/floorpan GLB materials so ghosting fades the entire car!
            if (child.material && !Array.isArray(child.material)) {
              shellMaterialSet.add(child.material);
            }
            shellMeshes.push(child);
          }
        });

        for (const wName of ['wheel_fl', 'wheel_fr', 'wheel_rl', 'wheel_rr']) {
          const wNode = carModel.getObjectByName(wName);
          if (wNode) wheelNodes.push(wNode);
        }

        // Ground car flush onto turntable floor (y = 0)
        const box = new THREE.Box3().setFromObject(carModel);
        if (Number.isFinite(box.min.y)) {
          carModel.position.y -= box.min.y;
        }
        carModel.updateMatrixWorld(true);

        // Slight shadow align to match car center
        if (shadowMesh) {
          shadowMesh.position.y = 0.008;
        }

        scene.add(carModel);
        if (!isSoftwareGl) {
          renderer.shadowMap.needsUpdate = true;
          renderer.compile(scene, camera);
        }
        setModelLoaded(true);
        setLoadProgress(100);
        dracoLoader.dispose();
        requestRender();
      },
      (progress) => {
        if (disposed) return;
        if (progress.total > 0) {
          setLoadProgress(Math.round((progress.loaded / progress.total) * 100));
        }
      },
      (err) => {
        if (disposed) return;
        console.error('Failed to load 3D vehicle model:', err);
        setLoadError('Unable to load the interactive 3D vehicle model.');
        dracoLoader.dispose();
      },
    );

    // Resize observer
    const resizeObserver = new ResizeObserver(() => {
      if (disposed || !container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w < 10 || h < 10) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlsStart);
      controls.removeEventListener('change', onControlsChange);
      controls.dispose();
      dracoLoader.dispose();
      sceneCtrlRef.current = null;

      internals.dispose();
      showroomStudio.dispose();
      flakeMaps.dispose();
      carbonMaps.dispose();
      epoxyMaps.dispose();
      tireMaps.dispose();
      rotorMaps.dispose();
      if (reflector) {
        reflector.getRenderTarget().dispose();
        reflector.dispose();
      }
      floorGeo.dispose();
      floorMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      bodyMaterial.dispose();
      glassMaterial.dispose();
      carbonTrimMaterial.dispose();
      detailsMaterial.dispose();
      tireMaterial.dispose();
      brakeRotorMaterial.dispose();
      chromeMaterial.dispose();
      wiperMaterial.dispose();
      lugNutMaterial.dispose();
      rimMaterial.dispose();
      caliperMaterial.dispose();
      headlightMaterial.dispose();
      taillightMaterial.dispose();
      seatLeatherMaterial.dispose();
      envTarget.dispose();
      for (const d of [...softboxDisposables, ...extraDisposables]) {
        d.dispose();
      }
      if (loadedCarScene) {
        loadedCarScene.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.geometry?.dispose();
          }
        });
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleSelectHotspot = (id: HotspotKey) => {
    setActiveId(id);
    sceneCtrlRef.current?.selectHotspot(id);
  };

  const handlePaintChange = (idx: number) => {
    setPaintIndex(idx);
    sceneCtrlRef.current?.applyPaint(idx);
  };

  const handleToggleAutoRotate = () => {
    setAutoRotate((prev) => {
      const next = !prev;
      sceneCtrlRef.current?.setAutoRotate(next);
      return next;
    });
  };

  const handleToggleXray = () => {
    setXrayOverride((prev) => {
      const next = !prev;
      sceneCtrlRef.current?.setXray(next);
      return next;
    });
  };

  const handleReset = () => {
    setAutoRotate(false);
    sceneCtrlRef.current?.setAutoRotate(false);
    sceneCtrlRef.current?.resetView();
  };

  return (
    <section
      id="studio-3d"
      aria-label="Interactive 3D Vehicle Architecture Showcase"
      className={
        embedded
          ? 'bg-[#0A0A0C] min-h-screen lg:h-screen w-full p-2 sm:p-3 flex flex-col lg:overflow-hidden'
          : 'bg-[#0A0A0C] border-t border-b border-[#C4CBD1]/10 py-16 sm:py-20 lg:py-24'
      }
    >
      <div
        className={
          embedded
            ? 'flex-1 min-h-0 w-full flex flex-col'
            : 'max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 space-y-8'
        }
      >
        {/* Header (hidden inside iframe embed so Elementor owns page headings) */}
        {!embedded && (
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <p className="text-xs font-medium tracking-wide text-[#858D96]">
                Interactive 3D Vehicle Architecture · Real-Time WebGL
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold tracking-tight text-[#F5F7FA] leading-[1.08]">
                Precision in every detail.
              </h2>
            </div>
            <p className="text-sm text-[#858D96] max-w-md leading-relaxed">
              Drag to orbit 360° around a real-scale sports coupe with PBR clearcoat finishes, a
              detailed mid-rear V8 bay, and forged coilover suspension. Select any system below to
              inspect it up close.
            </p>
          </div>
        )}

        {/* Main 3D Viewport + Right Detail Card */}
        <div
          className={
            embedded
              ? 'flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch'
              : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch'
          }
        >
          <div
            className={
              embedded
                ? 'lg:col-span-9 relative rounded-lg border border-[#C4CBD1]/14 bg-[#0A0A0C] overflow-hidden min-h-[380px] sm:min-h-[460px] lg:min-h-0 lg:h-full'
                : 'lg:col-span-9 relative rounded-lg border border-[#C4CBD1]/14 bg-[#0A0A0C] overflow-hidden min-h-[420px] sm:min-h-[540px] lg:min-h-[600px]'
            }
          >
            {/* Isolated WebGL Canvas Container */}
            <div
              ref={mountRef}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing"
            />

            {/* Minimal Top-Left Static Badge (No backdrop-blur over WebGL, no pulsing dots) */}
            <div className="pointer-events-none absolute top-4 left-4 z-20 flex flex-col gap-1 px-3.5 py-2 rounded bg-[#101014]/88 border border-[#C4CBD1]/14">
              <span className="text-[11px] font-mono tracking-wide text-[#C4CBD1] uppercase">
                {activePaint.name} · 3D Studio
              </span>
              <span className="text-[11px] text-[#858D96]">
                Drag to rotate · Scroll to zoom · Press H for dock
              </span>
            </div>

            {/* Projected 3D Hotspot Pins (updated directly via DOM refs — zero React re-render jank) */}
            {modelLoaded && (
              <div
                className={`pointer-events-none absolute inset-0 z-10 ${
                  activeId === 'overview' ? 'hidden sm:block' : 'hidden'
                }`}
              >
                {SHOWCASE_HOTSPOTS.filter((hs) => hs.id !== 'overview').map((hs) => (
                  <button
                    key={hs.id}
                    ref={(el) => {
                      pinElsRef.current[hs.id] = el;
                    }}
                    type="button"
                    onClick={() => handleSelectHotspot(hs.id)}
                    style={{opacity: 0, pointerEvents: 'none', willChange: 'transform'}}
                    className="absolute top-0 left-0 inline-flex items-center gap-1.5 cursor-pointer group transition-opacity duration-150"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#101014]/90 border-2 border-[#E40000] flex items-center justify-center transition-transform group-hover:scale-110">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#F5F7FA]" />
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-medium bg-[#101014]/90 border border-[#C4CBD1]/20 text-[#F5F7FA] rounded whitespace-nowrap group-hover:border-[#E40000] transition-colors">
                      {hs.label}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {/* Loading / Error Overlay */}
            {!modelLoaded && !loadError && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0A0A0C]/92 gap-4">
                <div className="w-48 h-1 bg-[#1D242C] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#E40000] transition-all duration-200"
                    style={{width: `${Math.max(10, loadProgress)}%`}}
                  />
                </div>
                <p className="text-xs font-mono text-[#C4CBD1]">
                  Loading 3D studio vehicle… {loadProgress > 0 ? `${loadProgress}%` : ''}
                </p>
              </div>
            )}

            {loadError && (
              <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0A0A0C]/95 px-6 text-center">
                <p className="text-sm text-[#C4CBD1]">{loadError}</p>
              </div>
            )}

            {/* Collapsible Bottom-Center Control Dock (Solid/RGBA — no backdrop-filter over WebGL) */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2 max-w-[94%] w-max">
              <button
                type="button"
                onClick={() => setDockOpen((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#101014]/92 border border-[#C4CBD1]/20 text-[11px] font-medium text-[#C4CBD1] hover:text-[#F5F7FA] hover:border-[#E40000] transition-colors cursor-pointer"
              >
                {dockOpen ? (
                  <>
                    <ChevronDown className="w-3.5 h-3.5" />
                    Hide Controls
                  </>
                ) : (
                  <>
                    <ChevronUp className="w-3.5 h-3.5" />
                    Show Controls
                  </>
                )}
              </button>

              {dockOpen && (
                <div className="rounded-lg bg-[#101014]/92 border border-[#C4CBD1]/18 px-3 py-2.5 flex flex-wrap items-center justify-center gap-3 shadow-2xl">
                  {/* Camera Hotspot Tabs */}
                  <div className="flex flex-wrap items-center justify-center gap-1">
                    {SHOWCASE_HOTSPOTS.map((hs) => {
                      const isActive = hs.id === activeId;
                      return (
                        <button
                          key={hs.id}
                          type="button"
                          onClick={() => handleSelectHotspot(hs.id)}
                          className={`px-2.5 py-1.5 text-[11px] font-medium rounded transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#E40000] text-[#F5F7FA]'
                              : 'text-[#C4CBD1] hover:bg-[#1C222A] hover:text-[#F5F7FA]'
                          }`}
                        >
                          {hs.label}
                        </button>
                      );
                    })}
                  </div>

                  <span className="hidden sm:block w-px h-5 bg-[#C4CBD1]/16" aria-hidden="true" />

                  {/* Real PPG Paint Finish Swatches */}
                  <div className="flex items-center gap-1.5" role="group" aria-label="Paint finish">
                    {PAINT_SWATCHES.map((sw, idx) => {
                      const selected = idx === paintIndex;
                      return (
                        <button
                          key={sw.name}
                          type="button"
                          title={sw.name}
                          aria-label={sw.name}
                          onClick={() => handlePaintChange(idx)}
                          className={`w-5 h-5 rounded-full border transition-transform cursor-pointer ${
                            selected
                              ? 'border-[#F5F7FA] scale-110 ring-2 ring-[#E40000]/70'
                              : 'border-[#C4CBD1]/35 hover:scale-105'
                          }`}
                          style={{backgroundColor: sw.hex}}
                        />
                      );
                    })}
                  </div>

                  <span className="hidden sm:block w-px h-5 bg-[#C4CBD1]/16" aria-hidden="true" />

                  {/* Utility Actions */}
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleToggleXray}
                      title="Toggle cutaway shell"
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                        xrayOverride
                          ? 'bg-[#E40000] border-[#E40000] text-[#F5F7FA]'
                          : 'bg-[#141418] border-[#C4CBD1]/18 text-[#C4CBD1] hover:text-[#F5F7FA] hover:border-[#E40000]'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Cutaway
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleAutoRotate}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
                        autoRotate
                          ? 'bg-[#E40000] border-[#E40000] text-[#F5F7FA]'
                          : 'bg-[#141418] border-[#C4CBD1]/18 text-[#C4CBD1] hover:text-[#F5F7FA] hover:border-[#E40000]'
                      }`}
                    >
                      {autoRotate ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      {autoRotate ? 'Pause' : 'Rotate'}
                    </button>

                    <button
                      type="button"
                      onClick={handleReset}
                      aria-label="Reset camera view"
                      title="Reset camera view"
                      className="inline-flex items-center justify-center w-8 h-8 rounded bg-[#141418] border border-[#C4CBD1]/18 text-[#C4CBD1] hover:text-[#F5F7FA] hover:border-[#E40000] transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Detail Panel (Outside WebGL canvas, subtle thin glass) */}
          <div className="lg:col-span-3 glass-panel rounded-lg p-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <p className="text-xs font-mono text-[#E40000]">{HOTSPOT_TAGS[activeId]}</p>
              <h3 className="text-2xl font-semibold text-[#F5F7FA] leading-tight">
                {activeHotspot.title}
              </h3>
              <p className="text-sm text-[#C4CBD1]/85 leading-relaxed">
                {activeHotspot.description}
              </p>

              <div className="pt-4 border-t border-[#C4CBD1]/12 space-y-3">
                {HOTSPOT_SPECS[activeId].map((sp) => (
                  <div key={sp.label} className="flex items-center justify-between text-xs gap-3">
                    <span className="text-[#858D96]">{sp.label}</span>
                    <span className="text-[#F5F7FA] font-medium text-right">{sp.value}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between text-xs gap-3 pt-2 border-t border-[#C4CBD1]/10">
                  <span className="text-[#858D96]">Active Finish</span>
                  <span className="inline-flex items-center gap-1.5 text-[#F5F7FA] font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#F5F7FA]/40"
                      style={{backgroundColor: activePaint.hex}}
                    />
                    {activePaint.name}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs gap-3">
                  <span className="text-[#858D96]">Seat Interior</span>
                  <span className="inline-flex items-center gap-1.5 text-[#F5F7FA] font-medium">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-[#F5F7FA]/40"
                      style={{backgroundColor: activePaint.seatHex}}
                    />
                    {activePaint.seatName}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#C4CBD1]/12">
              {embedded ? (
                <a
                  href={`${typeof window !== 'undefined' ? window.location.origin : ''}/services/${activeHotspot.serviceSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-xs font-semibold rounded transition-colors"
                >
                  {activeHotspot.serviceLabel}
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate(`/services/${activeHotspot.serviceSlug}`)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#E40000] hover:bg-[#B80000] text-[#F5F7FA] text-xs font-semibold rounded transition-colors cursor-pointer"
                >
                  {activeHotspot.serviceLabel}
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              )}
              <p className="text-[11px] text-[#858D96] leading-relaxed text-center">
                Real-time WebGL 3D showcase featuring an illustrative mid-engine sports coupe.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

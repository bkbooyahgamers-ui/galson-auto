import * as THREE from 'three';

export interface MechanicalInternalsResult {
  engineGroup: THREE.Group;
  suspensionGroup: THREE.Group;
  brakesGroup: THREE.Group;
  spinningGears: {mesh: THREE.Object3D; ratio: number; axis?: 'x' | 'z'}[];
  setOpacity: (subsystem: 'engine' | 'suspension' | 'brakes', alpha: number) => void;
  dispose: () => void;
}

/** Exact wheel hub centers measured directly from `public/models/ferrari.glb` (world space, front = -Z, rear = +Z). */
export const WHEEL_HUB_COORDS: {
  id: 'fl' | 'fr' | 'rl' | 'rr';
  x: number;
  y: number;
  z: number;
  side: -1 | 1;
  isRear: boolean;
  rotorRadius: number;
}[] = [
  {id: 'fl', x: -0.835, y: 0.358, z: -1.155, side: -1, isRear: false, rotorRadius: 0.195},
  {id: 'fr', x: 0.828, y: 0.361, z: -1.154, side: 1, isRear: false, rotorRadius: 0.195},
  {id: 'rl', x: -0.821, y: 0.358, z: 1.495, side: -1, isRear: true, rotorRadius: 0.186},
  {id: 'rr', x: 0.824, y: 0.358, z: 1.496, side: 1, isRear: true, rotorRadius: 0.186},
];

function createCarbonWeaveTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#0f1014';
    ctx.fillRect(0, 0, size, size);
    const step = 12;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const diag = ((x + y) / step) % 2 === 0;
        const g = diag
          ? ctx.createLinearGradient(x, y, x + step, y + step)
          : ctx.createLinearGradient(x + step, y, x, y + step);
        g.addColorStop(0, '#101216');
        g.addColorStop(0.5, diag ? '#2d3139' : '#1f2329');
        g.addColorStop(1, '#0d0f12');
        ctx.fillStyle = g;
        ctx.fillRect(x, y, step, step);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function createCrinkleBumpTexture(): THREE.DataTexture {
  const size = 256;
  const data = new Uint8Array(size * size * 4);
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < size * size; i++) {
    const v = Math.floor(85 + rand() * 145);
    data[i * 4] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.needsUpdate = true;
  return tex;
}

function createBrushedMetalTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#c8ccd2';
    ctx.fillRect(0, 0, w, h);
    let seed = 9182;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let y = 0; y < h; y++) {
      const shade = 175 + Math.floor((rand() - 0.5) * 48);
      ctx.fillStyle = `rgb(${shade},${shade + 1},${shade + 3})`;
      ctx.fillRect(0, y, w, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createEngineSpecBadgeTexture(): THREE.CanvasTexture {
  const w = 512;
  const h = 160;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#121215';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#e40000';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = '#e40000';
    ctx.fillRect(28, 34, 6, 92);

    ctx.fillStyle = '#f5f5f7';
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText('V8 · 4.5L DOHC', 54, 80);

    ctx.fillStyle = '#c4c7ce';
    ctx.font = '600 22px monospace';
    ctx.fillText('32-VALVE · DRY SUMP · GALSON', 54, 120);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRotorFaceTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 512;
  const cx = size / 2;
  const cy = size / 2;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#8e9096';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#999999';
    bCtx.fillRect(0, 0, size, size);

    // Fine concentric lathe-turned carbon-ceramic / steel braking track
    for (let r = 105; r < size * 0.49; r += 2) {
      const lum = 122 + Math.round(Math.sin(r * 0.85) * 26 + Math.cos(r * 2.4) * 14);
      cCtx.strokeStyle = `rgb(${lum},${lum - 1},${lum - 4})`;
      cCtx.lineWidth = 1.5;
      cCtx.beginPath();
      cCtx.arc(cx, cy, r, 0, Math.PI * 2);
      cCtx.stroke();

      const bl = 148 + Math.round(Math.sin(r * 1.1) * 32);
      bCtx.strokeStyle = `rgb(${bl},${bl},${bl})`;
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      bCtx.arc(cx, cy, r, 0, Math.PI * 2);
      bCtx.stroke();
    }

    // Center anodized aluminum hat dark band
    cCtx.fillStyle = '#202024';
    cCtx.beginPath();
    cCtx.arc(cx, cy, size * 0.255, 0, Math.PI * 2);
    cCtx.fill();

    // Cross-drilled ventilation holes + J-hook cooling slots
    const groups = 12;
    for (let s = 0; s < groups; s++) {
      const a0 = (s / groups) * Math.PI * 2;
      for (let d = 0; d < 3; d++) {
        const rad = size * (0.31 + d * 0.056);
        const ang = a0 + d * 0.085;
        const hx = cx + Math.cos(ang) * rad;
        const hy = cy + Math.sin(ang) * rad;
        cCtx.fillStyle = '#111113';
        cCtx.beginPath();
        cCtx.arc(hx, hy, 5.0, 0, Math.PI * 2);
        cCtx.fill();
        bCtx.fillStyle = '#080808';
        bCtx.beginPath();
        bCtx.arc(hx, hy, 5.4, 0, Math.PI * 2);
        bCtx.fill();
      }
      // Subtle curved J-slot groove alternating between drill rows
      const sa = a0 + Math.PI / groups;
      cCtx.strokeStyle = '#1b1b1f';
      cCtx.lineWidth = 3.2;
      cCtx.beginPath();
      cCtx.arc(
        cx + Math.cos(sa) * size * 0.36,
        cy + Math.sin(sa) * size * 0.36,
        24,
        sa - 0.55,
        sa + 0.55,
      );
      cCtx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;

  return {map, bumpMap};
}

function createCaliperLogoTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#d40000';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GALSON GT', w / 2, h / 2 + 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedBoxShape(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/** Builds an authentic chamfered extruded toothed gear with lightweight spoked cutouts. */
function createGearGeometry(
  outerR: number,
  rootR: number,
  teeth: number,
  thickness: number,
  boreR: number,
  spokes = 5,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.78;
    const p0x = Math.cos(a0) * rootR;
    const p0y = Math.sin(a0) * rootR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  // Central axle bore hole
  const bore = new THREE.Path();
  bore.absarc(0, 0, boreR, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // CNC lightweight lightening holes between spokes
  if (spokes > 0 && rootR > boreR * 2.2) {
    const holeR = (rootR - boreR) * 0.24;
    const holeRing = boreR + (rootR - boreR) * 0.56;
    for (let s = 0; s < spokes; s++) {
      const sa = (s / spokes) * Math.PI * 2;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(sa) * holeRing, Math.sin(sa) * holeRing, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: Math.min(0.0028, thickness * 0.16),
    bevelSize: Math.min(0.0024, (outerR - rootR) * 0.18),
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.translate(0, 0, -thickness / 2);
  return geo;
}

function createHelixSpringGeometry(
  radius: number,
  height: number,
  turns: number,
  wireRadius: number,
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  const samples = turns * 20;
  for (let i = 0; i <= samples; i++) {
    const t = i / samples;
    const angle = t * turns * Math.PI * 2;
    pts.push(
      new THREE.Vector3(Math.cos(angle) * radius, (t - 0.5) * height, Math.sin(angle) * radius),
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, samples, wireRadius, 10, false);
}

/** Fine CNC-lathed screw thread maps for adjustable threaded coilover bodies. */
function createCoiloverThreadMaps(): {map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture} {
  const w = 128;
  const h = 256;
  const col = document.createElement('canvas');
  col.width = w;
  col.height = h;
  const cCtx = col.getContext('2d');

  const bmp = document.createElement('canvas');
  bmp.width = w;
  bmp.height = h;
  const bCtx = bmp.getContext('2d');

  if (cCtx && bCtx) {
    cCtx.fillStyle = '#c8a248';
    cCtx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, w, h);

    for (let y = 0; y < h; y += 6) {
      cCtx.fillStyle = '#7c6020';
      cCtx.fillRect(0, y, w, 2);
      cCtx.fillStyle = '#e6c873';
      cCtx.fillRect(0, y + 2, w, 2);

      bCtx.fillStyle = '#181818';
      bCtx.fillRect(0, y, w, 2);
      bCtx.fillStyle = '#efefef';
      bCtx.fillRect(0, y + 2, w, 2);
    }
  }
  const map = new THREE.CanvasTexture(col);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 2);

  const bumpMap = new THREE.CanvasTexture(bmp);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 2);
  return {map, bumpMap};
}

/** Multi-rib corrugated rubber accordion bellows (steering rack & CV axle dust boots). */
function createBellowsGeometry(
  length: number,
  rSmall: number,
  rLarge: number,
  ribs = 5,
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = ribs * 4;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const y = (t - 0.5) * length;
    const wave = Math.sin(t * ribs * Math.PI * 2);
    const taper = rSmall + (rLarge - rSmall) * t;
    const amp = 0.0065 * (0.45 + 0.55 * t);
    pts.push(new THREE.Vector2(Math.max(0.004, taper + wave * amp), y));
  }
  return new THREE.LatheGeometry(pts, 18);
}

/** Creates an authentic curved monobloc 6-piston Brembo-style caliper profile extruded with chamfers. */
function createMonoblocCaliperGeometry(outerR: number, innerR: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const startAngle = -0.64;
  const endAngle = 0.64;
  const segs = 18;
  for (let i = 0; i <= segs; i++) {
    const a = startAngle + (i / segs) * (endAngle - startAngle);
    const x = Math.cos(a) * outerR;
    const y = Math.sin(a) * outerR;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  for (let i = segs; i >= 0; i--) {
    const a = startAngle + (i / segs) * (endAngle - startAngle);
    const x = Math.cos(a) * innerR;
    const y = Math.sin(a) * innerR;
    shape.lineTo(x, y);
  }
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.011,
    bevelSize: 0.008,
    bevelSegments: 3,
    curveSegments: 16,
  });
  geo.translate(0, 0, -depth / 2);
  return geo;
}

/**
 * Helper to orient a cylinder/tube seamlessly between two exact 3D points (zero floating parts!).
 */
function buildStrutBetween(
  pA: THREE.Vector3,
  pB: THREE.Vector3,
  radiusTop: number,
  radiusBot: number,
  mat: THREE.Material,
  trackGeo: <T extends THREE.BufferGeometry>(g: T) => T,
  radialSegments = 10,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(pB, pA);
  const len = dir.length();
  const geo = trackGeo(new THREE.CylinderGeometry(radiusTop, radiusBot, len, radialSegments));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(pA).addScaledVector(dir, 0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return mesh;
}

/**
 * Builds engineering-grade multi-part mechanical assemblies aligned directly to `ferrari.glb`:
 * 1. Mid-rear 4.5L DOHC V8 engine with beveled crinkle-red valve covers, 8 equal-length tubular
 *    exhaust headers weaving into 4-into-1 collectors, serpentine pulley drive, carbon airboxes,
 *    dual fuel rails + 8 injectors, braided hoses, machined spec badge, and 60+ InstancedMesh bolts.
 * 2. 4-corner forged double-wishbone suspension with cast CNC uprights, threaded coilover dampers,
 *    helical springs, preload collars, Heim ball joints, tie rods, sway bars + end-links, and subframe.
 * 3. World-aligned 2-piece floating cross-drilled brake rotors + sculpted 6-piston Brembo-style
 *    curved monobloc calipers + braided stainless brake lines (NOT clipped inside rotated wheel nodes!).
 */
export function buildMechanicalInternals(maxAnisotropy = 4): MechanicalInternalsResult {
  const disposables: {dispose: () => void}[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    disposables.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    disposables.push(m);
    return m;
  };

  const carbonTex = createCarbonWeaveTexture();
  const crinkleBump = createCrinkleBumpTexture();
  const brushedTex = createBrushedMetalTexture();
  const specBadgeTex = createEngineSpecBadgeTexture();
  const rotorTexPair = createRotorFaceTexture(maxAnisotropy);
  const caliperLogoTex = createCaliperLogoTexture();
  disposables.push(
    carbonTex,
    crinkleBump,
    brushedTex,
    specBadgeTex,
    rotorTexPair.map,
    rotorTexPair.bumpMap,
    caliperLogoTex,
  );

  // High-contrast physically calibrated automotive engineering materials
  const castAlumMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x62676f,
      roughnessMap: brushedTex,
      metalness: 0.84,
      roughness: 0.48,
    }),
  );
  const machinedBilletMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4d8de,
      map: brushedTex,
      metalness: 0.96,
      roughness: 0.19,
      clearcoat: 0.35,
    }),
  );
  const chromeRodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0f2f5,
      metalness: 1.0,
      roughness: 0.05,
    }),
  );
  const crinkleRedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc20c14,
      metalness: 0.22,
      roughness: 0.62,
      bumpMap: crinkleBump,
      bumpScale: 0.011,
    }),
  );
  const anodizedRedMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe40000,
      metalness: 0.72,
      roughness: 0.22,
      clearcoat: 0.85,
      clearcoatRoughness: 0.08,
    }),
  );
  const goldAnodizedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xc9a24c,
      metalness: 0.92,
      roughness: 0.26,
    }),
  );
  const titaniumHeatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb0906e,
      metalness: 0.94,
      roughness: 0.28,
    }),
  );
  const carbonMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: carbonTex,
      color: 0xffffff,
      metalness: 0.36,
      roughness: 0.26,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    }),
  );
  const darkRubberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x161619,
      metalness: 0.05,
      roughness: 0.86,
    }),
  );
  const braidedSteelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xaab0b8,
      metalness: 0.92,
      roughness: 0.36,
      bumpMap: crinkleBump,
      bumpScale: 0.006,
    }),
  );
  const coilRedMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xe40000,
      metalness: 0.35,
      roughness: 0.28,
      clearcoat: 0.8,
    }),
  );
  const subframeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x26262b,
      metalness: 0.78,
      roughness: 0.44,
    }),
  );
  const caliperRedMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd80008,
      metalness: 0.36,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );
  const rotorDiscMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: rotorTexPair.map,
      bumpMap: rotorTexPair.bumpMap,
      bumpScale: 0.01,
      color: 0xd8dade,
      metalness: 0.92,
      roughness: 0.3,
    }),
  );
  const rotorHatMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x232328,
      metalness: 0.88,
      roughness: 0.34,
    }),
  );

  const spinningGears: {mesh: THREE.Object3D; ratio: number; axis?: 'x' | 'z'}[] = [];

  // Reusable InstancedMesh bolt collector across engine bay
  const boltMatrices: THREE.Matrix4[] = [];
  const _bDummy = new THREE.Object3D();
  const addBolt = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, scale = 1) => {
    _bDummy.position.set(x, y, z);
    _bDummy.rotation.set(rx, ry, rz);
    _bDummy.scale.setScalar(scale);
    _bDummy.updateMatrix();
    boltMatrices.push(_bDummy.matrix.clone());
  };

  // ===========================================================================
  // 1. Mid-Rear 4.5L 90° DOHC V8 Engine Assembly
  // ===========================================================================
  const engineGroup = new THREE.Group();
  engineGroup.name = 'galson_v8_engine';
  engineGroup.position.set(0, 0.47, 1.08);
  engineGroup.rotation.x = 0.055;

  // Beveled cast-aluminum engine crankcase block
  const blockShape = createRoundedBoxShape(0.42, 0.24, 0.03);
  const blockGeo = trackGeo(
    new THREE.ExtrudeGeometry(blockShape, {
      depth: 0.54,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.012,
      bevelSegments: 2,
    }),
  );
  blockGeo.translate(0, 0, -0.27);
  engineGroup.add(new THREE.Mesh(blockGeo, castAlumMat));

  // Finned dry-sump oil pan beneath crankcase
  const sumpMesh = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.38, 0.055, 0.52)),
    castAlumMat,
  );
  sumpMesh.position.set(0, -0.14, 0);
  engineGroup.add(sumpMesh);
  for (let i = -4; i <= 4; i++) {
    const fin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.012, 0.012)), machinedBilletMat);
    fin.position.set(0, -0.17, i * 0.055);
    engineGroup.add(fin);
  }

  // Ribbed bellhousing + 7-speed dual-clutch transaxle extending toward rear axle
  const bellGeo = trackGeo(new THREE.CylinderGeometry(0.165, 0.145, 0.14, 24));
  const bellMesh = new THREE.Mesh(bellGeo, castAlumMat);
  bellMesh.rotation.x = Math.PI / 2;
  bellMesh.position.set(0, -0.01, 0.34);
  engineGroup.add(bellMesh);

  const transGeo = trackGeo(new THREE.CylinderGeometry(0.115, 0.142, 0.36, 20));
  const transMesh = new THREE.Mesh(transGeo, castAlumMat);
  transMesh.rotation.x = Math.PI / 2;
  transMesh.position.set(0, -0.01, 0.55);
  engineGroup.add(transMesh);
  // Radial structural cooling ribs on transaxle case
  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.132 - i * 0.004, 0.009, 6, 20)),
      machinedBilletMat,
    );
    rib.position.set(0, -0.01, 0.4 + i * 0.052);
    engineGroup.add(rib);
  }

  // Front engine timing housing + 4 exposed DOHC camshaft sprocket gears + toothed timing belts +
  // ribbed serpentine belt drive + alternator w/ exposed copper windings & cooling fan!
  const timingPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.42, 0.26, 0.028)),
    castAlumMat,
  );
  timingPlate.position.set(0, 0.015, -0.285);
  engineGroup.add(timingPlate);

  // Subtle recessed timing gear backing flanges on both banks
  const gearCamGeo = trackGeo(createGearGeometry(0.056, 0.047, 24, 0.018, 0.013, 5));
  const gearCrankGeo = trackGeo(createGearGeometry(0.044, 0.036, 18, 0.022, 0.012, 0));
  const gearIdlerGeo = trackGeo(createGearGeometry(0.028, 0.022, 14, 0.018, 0.008, 0));
  const copperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xb86f34,
      metalness: 0.92,
      roughness: 0.3,
    }),
  );

  // Crankshaft main timing drive sprocket + harmonic damper pulley
  const crankGear = new THREE.Group();
  crankGear.position.set(0, -0.05, -0.312);
  crankGear.add(new THREE.Mesh(gearCrankGeo, machinedBilletMat));
  const crankHub = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.018, 0.018, 0.03, 12)),
    anodizedRedMat,
  );
  crankHub.rotation.x = Math.PI / 2;
  crankGear.add(crankHub);
  engineGroup.add(crankGear);
  spinningGears.push({mesh: crankGear, ratio: 1.0});

  // Twin upper DOHC camshaft gears per bank (4 camshaft sprockets total — 2:1 crank ratio!)
  for (const side of [-1, 1] as const) {
    const camPositions: [number, number][] = [
      [side * 0.145, 0.178], // intake cam
      [side * 0.252, 0.095], // exhaust cam
    ];
    for (const [cx, cy] of camPositions) {
      const cam = new THREE.Group();
      cam.position.set(cx, cy, -0.312);
      cam.add(new THREE.Mesh(gearCamGeo, machinedBilletMat));

      const camInnerRing = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.026, 0.006, 8, 18)),
        anodizedRedMat,
      );
      camInnerRing.position.z = 0.008;
      cam.add(camInnerRing);

      const camBolt = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.028, 6)),
        goldAnodizedMat,
      );
      camBolt.rotation.x = Math.PI / 2;
      cam.add(camBolt);

      engineGroup.add(cam);
      spinningGears.push({mesh: cam, ratio: 0.5});
    }

    // Timing tensioner & idler gear keeping each bank's belt taut
    const idler = new THREE.Group();
    idler.position.set(side * 0.102, 0.055, -0.312);
    idler.add(new THREE.Mesh(gearIdlerGeo, goldAnodizedMat));
    engineGroup.add(idler);
    spinningGears.push({mesh: idler, ratio: -1.25});

    // Dedicated continuous toothed timing belt looping Crank -> Idler -> Intake Cam -> Exhaust Cam!
    // Built at local z=0 so scaling Z widens belt thickness without shifting Z position.
    const timingBeltCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(side * 0.028, -0.072, 0),
        new THREE.Vector3(side * 0.102, 0.025, 0),
        new THREE.Vector3(side * 0.105, 0.195, 0),
        new THREE.Vector3(side * 0.188, 0.218, 0),
        new THREE.Vector3(side * 0.295, 0.125, 0),
        new THREE.Vector3(side * 0.275, 0.042, 0),
      ],
      true,
    );
    const tBelt = new THREE.Mesh(
      trackGeo(new THREE.TubeGeometry(timingBeltCurve, 44, 0.0085, 6, true)),
      darkRubberMat,
    );
    tBelt.position.z = -0.312;
    tBelt.scale.z = 1.65;
    engineGroup.add(tBelt);
  }

  // Outer accessory serpentine belt drive plane (offset forward at z = -0.344)
  const accessoryPulleys: {x: number; y: number; r: number; ratio: number; isAlternator?: boolean}[] = [
    {x: 0, y: -0.05, r: 0.064, ratio: 1.0},                        // Harmonic balancer
    {x: -0.175, y: 0.025, r: 0.036, ratio: 1.85, isAlternator: true}, // Alternator
    {x: 0.185, y: -0.02, r: 0.042, ratio: 1.4},                     // Water pump
    {x: 0.095, y: -0.09, r: 0.026, ratio: -2.1},                    // Spring tensioner
  ];
  for (const p of accessoryPulleys) {
    const pGrp = new THREE.Group();
    pGrp.position.set(p.x, p.y, -0.344);
    const pBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(p.r, p.r, 0.026, 24)),
      machinedBilletMat,
    );
    pBody.rotation.x = Math.PI / 2;
    pGrp.add(pBody);

    // Belt rib groove flange lips
    for (const fz of [-0.011, 0.011]) {
      const flange = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(p.r + 0.002, 0.003, 6, 24)),
        castAlumMat,
      );
      flange.position.z = fz;
      pGrp.add(flange);
    }

    const hub = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(p.r * 0.42, p.r * 0.42, 0.032, 12)),
      anodizedRedMat,
    );
    hub.rotation.x = Math.PI / 2;
    pGrp.add(hub);

    // 4 mounting bolts on pulley face so spin motion reads crisp and mechanical
    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2;
      const bolt = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.0045, 0.0045, 0.034, 6)),
        goldAnodizedMat,
      );
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(Math.cos(ba) * p.r * 0.62, Math.sin(ba) * p.r * 0.62, 0);
      pGrp.add(bolt);
    }

    // Real alternator housing behind pulley with visible copper windings & cooling fins
    if (p.isAlternator) {
      const altCase = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.056, 0.056, 0.095, 16)),
        castAlumMat,
      );
      altCase.rotation.x = Math.PI / 2;
      altCase.position.set(p.x, p.y, -0.275);
      engineGroup.add(altCase);

      const copperRing = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 0.052, 16)),
        copperMat,
      );
      copperRing.rotation.x = Math.PI / 2;
      copperRing.position.set(p.x, p.y, -0.285);
      engineGroup.add(copperRing);

      // Rotating fan blades behind pulley
      for (let f = 0; f < 6; f++) {
        const blade = new THREE.Mesh(
          trackGeo(new THREE.BoxGeometry(0.012, 0.078, 0.006)),
          chromeRodMat,
        );
        blade.rotation.z = (f / 6) * Math.PI;
        blade.position.z = 0.019;
        pGrp.add(blade);
      }
    }

    engineGroup.add(pGrp);
    spinningGears.push({mesh: pGrp, ratio: p.ratio});
  }

  // Tightly-wrapped multi-ribbed accessory serpentine belt (local z=0, positioned at -0.344)
  const beltCurve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-0.048, -0.102, 0),
      new THREE.Vector3(-0.212, 0.025, 0),
      new THREE.Vector3(-0.155, 0.062, 0),
      new THREE.Vector3(0.185, 0.024, 0),
      new THREE.Vector3(0.228, -0.022, 0),
      new THREE.Vector3(0.115, -0.112, 0),
    ],
    true,
  );
  const serpBelt = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(beltCurve, 48, 0.0085, 6, true)),
    darkRubberMat,
  );
  serpBelt.position.z = -0.344;
  serpBelt.scale.z = 1.85;
  engineGroup.add(serpBelt);

  // Rear exposed differential ring gear + pinion gear on the transaxle case
  const diffHolder = new THREE.Group();
  diffHolder.position.set(0.075, -0.01, 0.56);
  diffHolder.rotation.y = Math.PI / 2;
  const diffRingGeo = trackGeo(createGearGeometry(0.088, 0.076, 30, 0.024, 0.032, 6));
  const diffRing = new THREE.Mesh(diffRingGeo, machinedBilletMat);
  diffHolder.add(diffRing);
  engineGroup.add(diffHolder);
  spinningGears.push({mesh: diffRing, ratio: 0.35});

  const pinionGeo = trackGeo(createGearGeometry(0.038, 0.03, 14, 0.028, 0.012, 0));
  const pinionGear = new THREE.Mesh(pinionGeo, goldAnodizedMat);
  pinionGear.position.set(0.042, -0.01, 0.455);
  engineGroup.add(pinionGear);
  spinningGears.push({mesh: pinionGear, ratio: -0.75});

  // Twin chamfered V8 cylinder banks at ±45° with crinkle-red cam covers, coil packs, fuel rails & 8-tube equal-length headers
  const headShape = createRoundedBoxShape(0.185, 0.092, 0.018);
  const headGeo = trackGeo(
    new THREE.ExtrudeGeometry(headShape, {depth: 0.52, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.006, bevelSegments: 2}),
  );
  headGeo.translate(0, 0, -0.26);

  const coverShape = createRoundedBoxShape(0.175, 0.068, 0.02);
  const coverGeo = trackGeo(
    new THREE.ExtrudeGeometry(coverShape, {depth: 0.5, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.008, bevelSegments: 2}),
  );
  coverGeo.translate(0, 0, -0.25);

  const plenumShape = createRoundedBoxShape(0.108, 0.068, 0.022);
  const plenumGeo = trackGeo(
    new THREE.ExtrudeGeometry(plenumShape, {depth: 0.44, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 3}),
  );
  plenumGeo.translate(0, 0, -0.22);

  for (const side of [-1, 1] as const) {
    const bank = new THREE.Group();
    bank.position.set(side * 0.188, 0.108, 0);
    bank.rotation.z = -side * (Math.PI / 4.35);

    bank.add(new THREE.Mesh(headGeo, machinedBilletMat));

    const cover = new THREE.Mesh(coverGeo, crinkleRedMat);
    cover.position.set(0, 0.078, 0);
    bank.add(cover);

    // Machined valve-cover ribs + spark plug coilvalley rail
    for (let r = 0; r < 4; r++) {
      const rib = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.012, 0.014, 0.46)),
        machinedBilletMat,
      );
      rib.position.set(side * (-0.055 + r * 0.036), 0.121, 0);
      bank.add(rib);
    }

    // 4 Red-top Coil-on-Plug packs + 4 Injectors + 4 Curved Intake Runners + 4 Equal-Length Exhaust Headers per side!
    for (let c = 0; c < 4; c++) {
      const zOff = -0.175 + c * 0.116;

      // Coil pack housing + red anodized cap
      const coilBase = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.032, 0.028, 0.034)),
        darkRubberMat,
      );
      coilBase.position.set(side * 0.008, 0.126, zOff);
      bank.add(coilBase);

      const coilTop = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.024, 0.01, 0.026)),
        anodizedRedMat,
      );
      coilTop.position.set(side * 0.008, 0.143, zOff);
      bank.add(coilTop);

      // Billet intake velocity runner linking head up to central plenum
      const runnerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * -0.078, 0.05, zOff),
        new THREE.Vector3(side * -0.14, 0.105, zOff),
        new THREE.Vector3(side * -0.11, 0.17, zOff),
      ]);
      bank.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(runnerCurve, 10, 0.021, 10, false)),
          machinedBilletMat,
        ),
      );

      // Fuel injector body below fuel rail
      const inj = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.009, 0.007, 0.042, 8)),
        goldAnodizedMat,
      );
      inj.position.set(side * -0.118, 0.092, zOff);
      inj.rotation.z = side * 0.65;
      bank.add(inj);

      // Sweeping heat-tinted titanium exhaust header tube curving down & rearward into 4-into-1 collector
      const headerCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.092, 0.005, zOff),
        new THREE.Vector3(side * 0.175, -0.035, zOff + 0.02),
        new THREE.Vector3(side * 0.165, -0.125, zOff * 0.45 + 0.12),
        new THREE.Vector3(side * 0.11, -0.165, 0.28),
      ]);
      bank.add(
        new THREE.Mesh(
          trackGeo(new THREE.TubeGeometry(headerCurve, 18, 0.0175, 10, false)),
          titaniumHeatMat,
        ),
      );
    }

    // Bilateral anodized fuel rail spanning all 4 injectors
    const fuelRail = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.44, 12)),
      anodizedRedMat,
    );
    fuelRail.rotation.x = Math.PI / 2;
    fuelRail.position.set(side * -0.132, 0.115, 0);
    bank.add(fuelRail);

    // Valve cover flange bolts in bank-local coordinates approximated in engine space
    for (let b = 0; b < 5; b++) {
      addBolt(side * 0.275, 0.145, -0.22 + b * 0.11, 0, 0, -side * 0.72, 0.9);
      addBolt(side * 0.145, 0.215, -0.22 + b * 0.11, 0, 0, -side * 0.72, 0.9);
    }

    engineGroup.add(bank);

    // Sculpted beveled twin Ferrari-style crinkle-red intake plenums
    const plenum = new THREE.Mesh(plenumGeo, crinkleRedMat);
    plenum.position.set(side * 0.098, 0.248, -0.01);
    plenum.rotation.z = -side * 0.11;
    engineGroup.add(plenum);

    for (let r = 0; r < 3; r++) {
      const pRib = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.011, 0.011, 0.4)),
        machinedBilletMat,
      );
      pRib.position.set(side * (0.072 + r * 0.026), 0.292, -0.01);
      engineGroup.add(pRib);
    }

    // Drive-by-wire CNC throttle body + red silicone boot + curved carbon intake duct
    const tb = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.068, 18)),
      machinedBilletMat,
    );
    tb.rotation.x = Math.PI / 2;
    tb.position.set(side * 0.105, 0.248, 0.24);
    engineGroup.add(tb);

    const tbCoupler = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.039, 0.039, 0.026, 18)),
      anodizedRedMat,
    );
    tbCoupler.rotation.x = Math.PI / 2;
    tbCoupler.position.set(side * 0.105, 0.248, 0.278);
    engineGroup.add(tbCoupler);

    const intakeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.105, 0.248, 0.285),
      new THREE.Vector3(side * 0.22, 0.225, 0.36),
      new THREE.Vector3(side * 0.33, 0.175, 0.26),
    ]);
    engineGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(intakeCurve, 18, 0.031, 12, false)),
        carbonMat,
      ),
    );

    // Sculpted beveled carbon-fiber side airbox housing
    const abShape = createRoundedBoxShape(0.145, 0.115, 0.026);
    const abGeo = trackGeo(
      new THREE.ExtrudeGeometry(abShape, {depth: 0.34, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.008, bevelSegments: 2}),
    );
    abGeo.translate(0, 0, -0.17);
    const airbox = new THREE.Mesh(abGeo, carbonMat);
    airbox.position.set(side * 0.34, 0.145, 0.11);
    airbox.rotation.y = side * 0.1;
    engineGroup.add(airbox);

    // Braided stainless steel coolant/oil lines with gold AN fittings
    const hoseCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.3, 0.14, -0.19),
      new THREE.Vector3(side * 0.37, 0.21, -0.04),
      new THREE.Vector3(side * 0.27, 0.24, 0.09),
    ]);
    engineGroup.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(hoseCurve, 16, 0.011, 8, false)),
        braidedSteelMat,
      ),
    );
    const fitting = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.024, 6)),
      goldAnodizedMat,
    );
    fitting.position.set(side * 0.3, 0.14, -0.19);
    engineGroup.add(fitting);

    // 4-into-1 exhaust collector & muffler canister curving to triple center tips
    const collector = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.048, 0.064, 0.14, 16)),
      titaniumHeatMat,
    );
    collector.rotation.x = Math.PI / 2;
    collector.position.set(side * 0.25, -0.08, 0.36);
    engineGroup.add(collector);

    const muffler = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.072, 0.072, 0.22, 20)),
      titaniumHeatMat,
    );
    muffler.rotation.z = Math.PI / 2;
    muffler.position.set(side * 0.22, -0.07, 0.56);
    engineGroup.add(muffler);
  }

  // Central carbon plenum bridge + engraved "V8 · 4.5L DOHC · GALSON" spec badge
  const bridge = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.018, 0.38)),
    carbonMat,
  );
  bridge.position.set(0, 0.295, -0.01);
  engineGroup.add(bridge);

  const badge = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(0.16, 0.05)),
    trackMat(new THREE.MeshBasicMaterial({map: specBadgeTex})),
  );
  badge.rotation.x = -Math.PI / 2;
  badge.rotation.z = Math.PI / 2;
  badge.position.set(0, 0.306, -0.01);
  engineGroup.add(badge);

  // Billet oil filler cap & aluminum coolant expansion tank with pressurized red cap
  const oilCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 16)),
    machinedBilletMat,
  );
  oilCap.position.set(-0.24, 0.238, -0.22);
  engineGroup.add(oilCap);
  const oilCapTop = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 6)),
    anodizedRedMat,
  );
  oilCapTop.position.set(-0.24, 0.256, -0.22);
  engineGroup.add(oilCapTop);

  const coolantTank = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.052, 0.048, 0.12, 20)),
    machinedBilletMat,
  );
  coolantTank.position.set(0.32, 0.12, -0.24);
  engineGroup.add(coolantTank);
  const coolantCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.028, 0.028, 0.022, 16)),
    anodizedRedMat,
  );
  coolantCap.position.set(0.32, 0.19, -0.24);
  engineGroup.add(coolantCap);

  // Structural tubular anodized red X-brace with CNC tower mounting plates
  const pFL = new THREE.Vector3(-0.42, 0.31, -0.18);
  const pFR = new THREE.Vector3(0.42, 0.31, -0.18);
  const pRL = new THREE.Vector3(-0.42, 0.31, 0.22);
  const pRR = new THREE.Vector3(0.42, 0.31, 0.22);
  engineGroup.add(buildStrutBetween(pFL, pRR, 0.013, 0.013, anodizedRedMat, trackGeo, 12));
  engineGroup.add(buildStrutBetween(pFR, pRL, 0.013, 0.013, anodizedRedMat, trackGeo, 12));
  for (const pt of [pFL, pFR, pRL, pRR]) {
    const plate = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.032, 0.036, 0.018, 12)),
      machinedBilletMat,
    );
    plate.position.copy(pt);
    engineGroup.add(plate);
    addBolt(pt.x + 0.015, pt.y + 0.012, pt.z, 0, 0, 0, 1);
    addBolt(pt.x - 0.015, pt.y + 0.012, pt.z, 0, 0, 0, 1);
  }

  // Triple titanium center exhaust tips protruding beneath rear diffuser
  const tipOuterGeo = trackGeo(new THREE.CylinderGeometry(0.028, 0.026, 0.18, 18, 1, true));
  const tipInnerGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.15, 16));
  for (const tx of [-0.068, 0, 0.068]) {
    const outer = new THREE.Mesh(tipOuterGeo, chromeRodMat);
    outer.rotation.x = Math.PI / 2;
    outer.position.set(tx, -0.095, 0.72);
    engineGroup.add(outer);

    const inner = new THREE.Mesh(tipInnerGeo, darkRubberMat);
    inner.rotation.x = Math.PI / 2;
    inner.position.set(tx, -0.095, 0.695);
    engineGroup.add(inner);
  }

  // Single InstancedMesh draw call for all engine bay hex socket fasteners
  if (boltMatrices.length > 0) {
    const boltGeo = trackGeo(new THREE.CylinderGeometry(0.0085, 0.0085, 0.014, 6));
    const boltsMesh = new THREE.InstancedMesh(boltGeo, chromeRodMat, boltMatrices.length);
    boltMatrices.forEach((m, i) => boltsMesh.setMatrixAt(i, m));
    boltsMesh.instanceMatrix.needsUpdate = true;
    boltsMesh.computeBoundingSphere();
    engineGroup.add(boltsMesh);
  }

  // ===========================================================================
  // 2. Engineering-Grade 4-Corner Forged Double-Wishbone Suspension,
  //    Steering Rack & Pinion, Remote-Reservoir Coilovers & CV Half-Shafts
  // ===========================================================================
  const suspensionGroup = new THREE.Group();
  suspensionGroup.name = 'galson_suspension_assembly';

  const threadMaps = createCoiloverThreadMaps();
  disposables.push(threadMaps.map, threadMaps.bumpMap);

  const threadedCoilMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: threadMaps.map,
      bumpMap: threadMaps.bumpMap,
      bumpScale: 0.012,
      color: 0xffffff,
      metalness: 0.9,
      roughness: 0.28,
    }),
  );
  const bumpStopMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd99b26,
      metalness: 0.05,
      roughness: 0.72,
    }),
  );
  const helperSpringMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x222328,
      metalness: 0.45,
      roughness: 0.38,
    }),
  );

  // Reusable precision geometries
  const mainSpringGeo = trackGeo(createHelixSpringGeometry(0.045, 0.165, 6.5, 0.0085));
  const helperSpringGeo = trackGeo(createHelixSpringGeometry(0.043, 0.052, 3.2, 0.0052));
  const collarGeo = trackGeo(createGearGeometry(0.056, 0.05, 16, 0.014, 0.032, 0));
  const perchDividerGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.052, 0.012, 20));
  const topHatGeo = trackGeo(new THREE.CylinderGeometry(0.068, 0.062, 0.022, 20));
  const jointGeo = trackGeo(new THREE.SphereGeometry(0.019, 14, 10));
  const bushGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.022, 0.046, 14));
  const rackBootGeo = trackGeo(createBellowsGeometry(0.115, 0.017, 0.03, 6));
  const cvBootInnerGeo = trackGeo(createBellowsGeometry(0.088, 0.024, 0.042, 5));
  const cvBootOuterGeo = trackGeo(createBellowsGeometry(0.082, 0.024, 0.04, 5));
  const hexNutGeo = trackGeo(new THREE.CylinderGeometry(0.011, 0.011, 0.022, 6));

  // Sculpted hourglass forged CNC upright / steering knuckle with caliper mount ears
  const uprightShape = new THREE.Shape();
  uprightShape.moveTo(-0.028, -0.125);
  uprightShape.lineTo(0.028, -0.125);
  uprightShape.lineTo(0.042, -0.055);
  uprightShape.lineTo(0.034, 0.055);
  uprightShape.lineTo(0.026, 0.135);
  uprightShape.lineTo(-0.026, 0.135);
  uprightShape.lineTo(-0.036, 0.055);
  uprightShape.lineTo(-0.042, -0.055);
  uprightShape.closePath();
  const uprightHole = new THREE.Path();
  uprightHole.absarc(0, -0.005, 0.019, 0, Math.PI * 2, true);
  uprightShape.holes.push(uprightHole);
  const knuckleGeo = trackGeo(
    new THREE.ExtrudeGeometry(uprightShape, {
      depth: 0.072,
      bevelEnabled: true,
      bevelThickness: 0.009,
      bevelSize: 0.007,
      bevelSegments: 2,
    }),
  );
  knuckleGeo.translate(0, 0, -0.036);

  // Reusable InstancedMesh fastener collector for suspension chassis hardware
  const susBoltMatrices: THREE.Matrix4[] = [];
  const _sDummy = new THREE.Object3D();
  const addSusBolt = (x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, s = 1) => {
    _sDummy.position.set(x, y, z);
    _sDummy.rotation.set(rx, ry, rz);
    _sDummy.scale.setScalar(s);
    _sDummy.updateMatrix();
    susBoltMatrices.push(_sDummy.matrix.clone());
  };

  // Helper: build flat CNC-forged wishbone arm beam between two 3D points
  const buildForgedArm = (pA: THREE.Vector3, pB: THREE.Vector3, thickness: number, width: number) => {
    const dir = new THREE.Vector3().subVectors(pB, pA);
    const len = dir.length();
    const beamShape = createRoundedBoxShape(width, len, width * 0.35);
    const beamGeo = trackGeo(
      new THREE.ExtrudeGeometry(beamShape, {
        depth: thickness,
        bevelEnabled: true,
        bevelThickness: 0.004,
        bevelSize: 0.003,
        bevelSegments: 2,
      }),
    );
    beamGeo.translate(0, 0, -thickness / 2);
    const mesh = new THREE.Mesh(beamGeo, machinedBilletMat);
    mesh.position.copy(pA).addScaledVector(dir, 0.5);
    mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return mesh;
  };

  // Hydroformed multi-part aluminum front & rear subframe cradles
  const crossBeamShape = createRoundedBoxShape(0.88, 0.058, 0.014);
  const crossBeamGeo = trackGeo(
    new THREE.ExtrudeGeometry(crossBeamShape, {
      depth: 0.068,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    }),
  );
  crossBeamGeo.translate(0, 0, -0.034);

  for (const [subZ, halfW, isRearSub] of [
    [-1.154, 0.43, false],
    [1.495, 0.42, true],
  ] as const) {
    // Front & rear chamfered main subframe crossmembers
    for (const dz of [-0.165, 0.165]) {
      const beam = new THREE.Mesh(crossBeamGeo, subframeMat);
      beam.position.set(0, 0.255, subZ + dz);
      suspensionGroup.add(beam);
    }

    // Side longitudinal chassis rails + upper forged shock tower braces + anodized mount pucks
    for (const side of [-1, 1] as const) {
      suspensionGroup.add(
        buildForgedArm(
          new THREE.Vector3(side * halfW, 0.255, subZ - 0.19),
          new THREE.Vector3(side * halfW, 0.255, subZ + 0.19),
          0.048,
          0.058,
        ),
        // Dual triangulated upper shock tower legs
        buildStrutBetween(
          new THREE.Vector3(side * halfW, 0.265, subZ - 0.13),
          new THREE.Vector3(side * (halfW + 0.06), 0.635, subZ),
          0.017,
          0.019,
          subframeMat,
          trackGeo,
          12,
        ),
        buildStrutBetween(
          new THREE.Vector3(side * halfW, 0.265, subZ + 0.13),
          new THREE.Vector3(side * (halfW + 0.06), 0.635, subZ),
          0.017,
          0.019,
          subframeMat,
          trackGeo,
          12,
        ),
      );
      // Red anodized subframe isolator bushing pucks on all 4 corners of each cradle
      for (const dz of [-0.165, 0.165]) {
        const puck = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.036, 0.036, 0.078, 16)),
          anodizedRedMat,
        );
        puck.position.set(side * halfW, 0.255, subZ + dz);
        suspensionGroup.add(puck);
        addSusBolt(side * halfW, 0.298, subZ + dz, 0, 0, 0, 1.3);
      }
    }

    // Upper cross-bay strut tower tie bar linking left & right camber mounts
    suspensionGroup.add(
      buildStrutBetween(
        new THREE.Vector3(-(halfW + 0.06), 0.635, subZ),
        new THREE.Vector3(halfW + 0.06, 0.635, subZ),
        0.014,
        0.014,
        isRearSub ? subframeMat : anodizedRedMat,
        trackGeo,
        12,
      ),
    );

    // Swept curved blade-style anti-roll (sway) bar + CNC pillow-block D-brackets + Heim end-links
    const swayZ = subZ + (isRearSub ? -0.195 : 0.215);
    const swayCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-(halfW + 0.18), 0.245, subZ + (isRearSub ? -0.09 : 0.09)),
      new THREE.Vector3(-(halfW + 0.06), 0.225, swayZ),
      new THREE.Vector3(-0.14, 0.21, swayZ + (isRearSub ? -0.025 : 0.025)),
      new THREE.Vector3(0.14, 0.21, swayZ + (isRearSub ? -0.025 : 0.025)),
      new THREE.Vector3(halfW + 0.06, 0.225, swayZ),
      new THREE.Vector3(halfW + 0.18, 0.245, subZ + (isRearSub ? -0.09 : 0.09)),
    ]);
    suspensionGroup.add(
      new THREE.Mesh(trackGeo(new THREE.TubeGeometry(swayCurve, 34, 0.0135, 10, false)), anodizedRedMat),
    );

    for (const side of [-1, 1] as const) {
      // CNC pillow-block sway bar mounting bracket
      const clamp = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.044, 0.052, 0.048)),
        machinedBilletMat,
      );
      clamp.position.set(side * 0.28, 0.23, swayZ + (isRearSub ? -0.01 : 0.01));
      suspensionGroup.add(clamp);

      // Adjustable vertical Heim-joint end-link connecting sway blade straight to lower wishbone
      const linkBot = new THREE.Vector3(side * (halfW + 0.18), 0.245, subZ + (isRearSub ? -0.09 : 0.09));
      const linkTop = new THREE.Vector3(side * (halfW + 0.22), 0.275, subZ + (isRearSub ? -0.05 : 0.05));
      suspensionGroup.add(buildStrutBetween(linkBot, linkTop, 0.0085, 0.0085, chromeRodMat, trackGeo, 8));
      for (const ep of [linkBot, linkTop]) {
        const heim = new THREE.Mesh(
          trackGeo(new THREE.SphereGeometry(0.013, 10, 8)),
          goldAnodizedMat,
        );
        heim.position.copy(ep);
        suspensionGroup.add(heim);
      }
    }
  }

  // Front Electric/Hydraulic Steering Rack & Pinion Assembly + Steering Column Shaft
  {
    const rackZ = -1.275;
    const rackY = 0.295;
    // Main cast aluminum rack tube
    const rackTube = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.024, 0.024, 0.72, 16)),
      castAlumMat,
    );
    rackTube.rotation.z = Math.PI / 2;
    rackTube.position.set(0, rackY, rackZ);
    suspensionGroup.add(rackTube);

    // Finned cooling/structural ribs along center steering rack body
    for (let i = -3; i <= 3; i++) {
      const rib = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.026, 0.004, 6, 16)),
        machinedBilletMat,
      );
      rib.rotation.y = Math.PI / 2;
      rib.position.set(i * 0.068, rackY, rackZ);
      suspensionGroup.add(rib);
    }

    // Left-hand pinion gearbox tower + intermediate steering shaft + U-joint knuckle
    const pinionTower = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.028, 0.032, 0.11, 14)),
      castAlumMat,
    );
    pinionTower.position.set(-0.22, rackY + 0.045, rackZ + 0.02);
    pinionTower.rotation.x = 0.52;
    suspensionGroup.add(pinionTower);

    suspensionGroup.add(
      buildStrutBetween(
        new THREE.Vector3(-0.22, rackY + 0.088, rackZ + 0.055),
        new THREE.Vector3(-0.34, 0.56, -0.82),
        0.011,
        0.011,
        chromeRodMat,
        trackGeo,
        10,
      ),
    );
    const uJoint = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.04, 10)),
      goldAnodizedMat,
    );
    uJoint.position.set(-0.22, rackY + 0.088, rackZ + 0.055);
    uJoint.rotation.x = 0.52;
    suspensionGroup.add(uJoint);

    // Bilateral corrugated rubber accordion steering rack bellows boots + clamps
    for (const side of [-1, 1] as const) {
      const boot = new THREE.Mesh(rackBootGeo, darkRubberMat);
      boot.rotation.z = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      boot.position.set(side * 0.39, rackY, rackZ);
      suspensionGroup.add(boot);

      const clamp = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.028, 0.0035, 6, 16)),
        chromeRodMat,
      );
      clamp.rotation.y = Math.PI / 2;
      clamp.position.set(side * 0.342, rackY, rackZ);
      suspensionGroup.add(clamp);
    }
  }

  // Per-corner Forged Double-Wishbone + Upright + Remote-Reservoir Piggyback Coilover + CV Shaft
  for (const hub of WHEEL_HUB_COORDS) {
    const s = hub.side;
    const subX = s * (hub.isRear ? 0.42 : 0.43);
    const knuckleX = hub.x - s * 0.118;

    // Sculpted forged CNC upright / steering knuckle
    const upright = new THREE.Mesh(knuckleGeo, machinedBilletMat);
    upright.position.set(knuckleX, hub.y + 0.005, hub.z);
    suspensionGroup.add(upright);

    // Hub bearing flange ring + 4 hex wheel-bearing bolts
    const bearingFlange = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.068, 0.062, 0.036, 20)),
      castAlumMat,
    );
    bearingFlange.rotation.z = Math.PI / 2;
    bearingFlange.position.set(knuckleX + s * 0.048, hub.y, hub.z);
    suspensionGroup.add(bearingFlange);

    for (let b = 0; b < 4; b++) {
      const ba = (b / 4) * Math.PI * 2 + Math.PI / 4;
      addSusBolt(
        knuckleX + s * 0.032,
        hub.y + Math.sin(ba) * 0.056,
        hub.z + Math.cos(ba) * 0.056,
        0,
        0,
        Math.PI / 2,
        1.05,
      );
    }

    // Bearing hub spindle connecting upright directly into brake rotor hat
    suspensionGroup.add(
      buildStrutBetween(
        new THREE.Vector3(knuckleX, hub.y, hub.z),
        new THREE.Vector3(hub.x - s * 0.018, hub.y, hub.z),
        0.048,
        0.054,
        castAlumMat,
        trackGeo,
        16,
      ),
    );

    // Sculpted Upper & Lower Forged Billet A-Arms with Gusset Webbing, Clevis Ears & Heim Ball Joints
    for (const [yIn, yOut, thickness, armW] of [
      [0.445, hub.y + 0.132, 0.024, 0.034],
      [0.255, hub.y - 0.115, 0.028, 0.042],
    ] as const) {
      const jointPos = new THREE.Vector3(knuckleX, yOut, hub.z);
      const subFront = new THREE.Vector3(subX, yIn, hub.z - 0.165);
      const subRear = new THREE.Vector3(subX, yIn, hub.z + 0.165);

      suspensionGroup.add(
        buildForgedArm(subFront, jointPos, thickness, armW),
        buildForgedArm(subRear, jointPos, thickness, armW),
        // Central A-arm cross-brace stiffening web
        buildForgedArm(
          subFront.clone().lerp(jointPos, 0.45),
          subRear.clone().lerp(jointPos, 0.45),
          thickness * 0.72,
          armW * 0.65,
        ),
      );

      for (const sp of [subFront, subRear]) {
        const bush = new THREE.Mesh(bushGeo, darkRubberMat);
        bush.rotation.x = Math.PI / 2;
        bush.position.copy(sp);
        suspensionGroup.add(bush);

        const bushCore = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.013, 0.013, 0.054, 12)),
          anodizedRedMat,
        );
        bushCore.rotation.x = Math.PI / 2;
        bushCore.position.copy(sp);
        suspensionGroup.add(bushCore);
      }

      // Outer gold Heim spherical ball joint + black rubber dust boot + hex lock nut
      const ballJoint = new THREE.Mesh(jointGeo, goldAnodizedMat);
      ballJoint.position.copy(jointPos);
      suspensionGroup.add(ballJoint);

      const dustBoot = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.012, 0.02, 0.016, 12)),
        darkRubberMat,
      );
      dustBoot.position.set(jointPos.x, jointPos.y + (yOut > hub.y ? -0.016 : 0.016), jointPos.z);
      suspensionGroup.add(dustBoot);
    }

    // Threaded Steering Tie Rod (front) or Toe-Control Link (rear) with Gold Hex Adjuster Sleeve
    const tieIn = new THREE.Vector3(
      hub.isRear ? subX : s * 0.435,
      hub.isRear ? 0.285 : 0.295,
      hub.isRear ? hub.z + 0.145 : -1.275,
    );
    const tieOut = new THREE.Vector3(knuckleX, 0.34, hub.z + (hub.isRear ? 0.072 : -0.078));
    suspensionGroup.add(buildStrutBetween(tieIn, tieOut, 0.009, 0.009, chromeRodMat, trackGeo, 10));

    const tieMid = tieIn.clone().lerp(tieOut, 0.55);
    const tieDir = new THREE.Vector3().subVectors(tieOut, tieIn).normalize();
    const adjuster = new THREE.Mesh(hexNutGeo, goldAnodizedMat);
    adjuster.scale.set(1.05, 2.2, 1.05);
    adjuster.position.copy(tieMid);
    adjuster.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tieDir);
    suspensionGroup.add(adjuster);

    const outerTieBall = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.015, 10, 8)),
      goldAnodizedMat,
    );
    outerTieBall.position.copy(tieOut);
    suspensionGroup.add(outerTieBall);

    // Rear Heavy-Duty Transaxle Output Flange + Corrugated CV Axle Boots + Half-Shaft
    if (hub.isRear) {
      const innerCV = new THREE.Vector3(s * 0.145, 0.455, 1.61);
      const outerCV = new THREE.Vector3(knuckleX, hub.y, hub.z);
      const axleDir = new THREE.Vector3().subVectors(outerCV, innerCV);
      const axleQuat = new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        axleDir.clone().normalize(),
      );

      // Output flange cup on transaxle
      const diffCup = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.044, 0.038, 0.045, 16)),
        castAlumMat,
      );
      diffCup.rotation.z = Math.PI / 2;
      diffCup.position.copy(innerCV);
      suspensionGroup.add(diffCup);

      // Gunmetal constant-velocity shaft
      suspensionGroup.add(
        buildStrutBetween(innerCV, outerCV, 0.0195, 0.0195, subframeMat, trackGeo, 14),
      );

      // Corrugated Inner & Outer CV rubber bellows boots with stainless crimp bands
      const inBoot = new THREE.Mesh(cvBootInnerGeo, darkRubberMat);
      inBoot.position.copy(innerCV).addScaledVector(axleDir, 0.12);
      inBoot.quaternion.copy(axleQuat);
      suspensionGroup.add(inBoot);

      const outBoot = new THREE.Mesh(cvBootOuterGeo, darkRubberMat);
      outBoot.position.copy(outerCV).addScaledVector(axleDir, -0.11);
      outBoot.quaternion.copy(axleQuat).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI, 0, 0)));
      suspensionGroup.add(outBoot);
    }

    // Öhlins/Moton GT3 Remote-Reservoir Piggyback Threaded Coilover Assembly
    const botPt = new THREE.Vector3(knuckleX - s * 0.045, hub.y - 0.105, hub.z);
    const topPt = new THREE.Vector3(s * (hub.isRear ? 0.48 : 0.49), 0.655, hub.z);
    const dir = new THREE.Vector3().subVectors(topPt, botPt);
    const strutLen = dir.length();
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());

    const strutGrp = new THREE.Group();
    strutGrp.position.copy(botPt).addScaledVector(dir, 0.5);
    strutGrp.quaternion.copy(quat);

    // Lower clevis eye fork bolted to lower wishbone
    const clevis = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.046, 0.056, 0.042)),
      machinedBilletMat,
    );
    clevis.position.y = -strutLen * 0.44;
    strutGrp.add(clevis);

    // Mirror chrome hardened piston rod
    strutGrp.add(
      new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.0125, 0.0125, strutLen * 0.88, 12)), chromeRodMat),
    );

    // CNC Threaded Gold Anodized Damper Body
    const shockBody = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.031, 0.029, 0.24, 20)),
      threadedCoilMat,
    );
    shockBody.position.y = -0.04;
    strutGrp.add(shockBody);

    // Amber polyurethane progressive bump-stop inside coil
    const bumpStop = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.02, 0.024, 0.038, 14)),
      bumpStopMat,
    );
    bumpStop.position.y = 0.095;
    strutGrp.add(bumpStop);

    // Progressive red main helical coil spring
    const mainSpring = new THREE.Mesh(mainSpringGeo, coilRedMat);
    mainSpring.position.y = 0.048;
    strutGrp.add(mainSpring);

    // Secondary lower black helper/tender spring + billet divider perch
    const helperSpring = new THREE.Mesh(helperSpringGeo, helperSpringMat);
    helperSpring.position.y = -0.068;
    strutGrp.add(helperSpring);

    const divider = new THREE.Mesh(perchDividerGeo, machinedBilletMat);
    divider.position.y = -0.038;
    strutGrp.add(divider);

    // Dual serrated locking preload collars + top spring hat
    for (const cy of [-0.106, -0.09, 0.138]) {
      const collar = new THREE.Mesh(collarGeo, anodizedRedMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = cy;
      strutGrp.add(collar);
    }

    // Remote piggyback nitrogen reservoir canister strapped via twin billet clamps!
    const resX = -s * 0.072;
    const resZ = hub.isRear ? -0.042 : 0.042;
    const canister = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.023, 0.023, 0.145, 18)),
      goldAnodizedMat,
    );
    canister.position.set(resX, 0.015, resZ);
    strutGrp.add(canister);

    // Cooling sleeve ribs + red anodized compression-damping adjuster dial on canister top
    for (const ry of [-0.035, 0.005, 0.045]) {
      const fin = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.025, 0.0038, 6, 18)),
        subframeMat,
      );
      fin.rotation.x = Math.PI / 2;
      fin.position.set(resX, ry, resZ);
      strutGrp.add(fin);
    }
    const dialKnob = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.018, 0.02, 12)),
      anodizedRedMat,
    );
    dialKnob.position.set(resX, 0.094, resZ);
    strutGrp.add(dialKnob);

    // Machined twin bridge clamps + braided stainless hydraulic hose feeding reservoir
    for (const clampY of [-0.025, 0.05]) {
      strutGrp.add(
        buildStrutBetween(
          new THREE.Vector3(0, clampY, 0),
          new THREE.Vector3(resX, clampY, resZ),
          0.009,
          0.009,
          machinedBilletMat,
          trackGeo,
          8,
        ),
      );
    }
    const resHose = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.09, 0),
      new THREE.Vector3(resX * 0.85, -0.095, resZ * 1.15),
      new THREE.Vector3(resX, -0.058, resZ),
    ]);
    strutGrp.add(
      new THREE.Mesh(
        trackGeo(new THREE.TubeGeometry(resHose, 14, 0.0055, 8, false)),
        braidedSteelMat,
      ),
    );

    // Chamfered CNC camber-plate top hat + central anodized nut + 4 studs
    const topHat = new THREE.Mesh(topHatGeo, machinedBilletMat);
    topHat.position.y = strutLen * 0.465;
    strutGrp.add(topHat);

    const topNut = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 6)),
      anodizedRedMat,
    );
    topNut.position.y = strutLen * 0.495;
    strutGrp.add(topNut);

    for (let st = 0; st < 4; st++) {
      const sa = (st / 4) * Math.PI * 2;
      const stud = new THREE.Mesh(hexNutGeo, chromeRodMat);
      stud.scale.setScalar(0.65);
      stud.position.set(Math.cos(sa) * 0.048, strutLen * 0.485, Math.sin(sa) * 0.048);
      strutGrp.add(stud);
    }

    suspensionGroup.add(strutGrp);
  }

  // Single InstancedMesh draw call for all suspension hex fasteners
  if (susBoltMatrices.length > 0) {
    const susBoltGeo = trackGeo(new THREE.CylinderGeometry(0.009, 0.009, 0.016, 6));
    const susBoltsMesh = new THREE.InstancedMesh(susBoltGeo, chromeRodMat, susBoltMatrices.length);
    susBoltMatrices.forEach((m, i) => susBoltsMesh.setMatrixAt(i, m));
    susBoltsMesh.instanceMatrix.needsUpdate = true;
    susBoltsMesh.computeBoundingSphere();
    suspensionGroup.add(susBoltsMesh);
  }

  // ===========================================================================
  // 3. World-Aligned 2-Piece Floating Rotors + 6-Piston Brembo Monobloc Calipers
  // ===========================================================================
  const brakesGroup = new THREE.Group();
  brakesGroup.name = 'galson_brakes_assembly';

  const caliperLogoMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: caliperLogoTex,
    }),
  );

  for (const hub of WHEEL_HUB_COORDS) {
    const s = hub.side;
    const R = hub.rotorRadius;
    const cornerBrake = new THREE.Group();
    cornerBrake.position.set(hub.x - s * 0.012, hub.y, hub.z);

    // 2-piece floating cross-drilled carbon-ceramic/steel rotor disc (world-space crisp alignment!)
    const rotorDisc = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(R, R, 0.028, 36)),
      rotorDiscMat,
    );
    rotorDisc.rotation.z = Math.PI / 2;
    cornerBrake.add(rotorDisc);

    // Anodized dark aluminum floating rotor hat + 10 bobbin rivets
    const hatR = R * 0.51;
    const hat = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(hatR, hatR, 0.044, 24)),
      rotorHatMat,
    );
    hat.rotation.z = Math.PI / 2;
    hat.position.x = s * 0.008;
    cornerBrake.add(hat);

    const bobbinGeo = trackGeo(new THREE.CylinderGeometry(0.007, 0.007, 0.036, 8));
    for (let b = 0; b < 10; b++) {
      const ba = (b / 10) * Math.PI * 2;
      const bob = new THREE.Mesh(bobbinGeo, chromeRodMat);
      bob.rotation.z = Math.PI / 2;
      bob.position.set(s * 0.005, Math.sin(ba) * (hatR + 0.004), Math.cos(ba) * (hatR + 0.004));
      cornerBrake.add(bob);
    }

    // Real curved monobloc 6-piston Brembo-style caliper hugging outer edge of rotor.
    // createMonoblocCaliperGeometry centers its arc on +X; rotating Y by -PI/2 maps +X -> +Z cleanly.
    const calGeo = trackGeo(createMonoblocCaliperGeometry(R + 0.024, R - 0.056, 0.072));
    const calHolder = new THREE.Group();
    const calMesh = new THREE.Mesh(calGeo, caliperRedMat);
    calMesh.rotation.y = -Math.PI / 2; // arc now sits cleanly at +Z in Y-Z wheel plane!
    calHolder.add(calMesh);

    // Front wheels place caliper on rearward edge (+Z); rear wheels rotate 180° onto forward edge (-Z).
    // Account for that Y=PI flip so outer faceplate, bolts, and inboard brake hose land on the exact side.
    const ls = hub.isRear ? -s : s;
    const logoPlane = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(0.125, 0.032)),
      caliperLogoMat,
    );
    logoPlane.position.set(ls * 0.049, 0, R - 0.016);
    logoPlane.rotation.y = ls * (Math.PI / 2);
    logoPlane.rotation.z = ls > 0 ? Math.PI / 2 : -Math.PI / 2;
    calHolder.add(logoPlane);

    // Machined bridge bolts + stainless bleed nipples along outer caliper bridge
    const bleedGeo = trackGeo(new THREE.CylinderGeometry(0.006, 0.006, 0.024, 8));
    for (const dy of [-0.05, 0, 0.05]) {
      const bolt = new THREE.Mesh(bleedGeo, chromeRodMat);
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(ls * 0.044, dy, R - 0.012);
      calHolder.add(bolt);
    }

    // Braided stainless steel flexible brake line anchored directly to top-inner caliper port
    const hoseStart = new THREE.Vector3(-ls * 0.032, 0.088, R - 0.018);
    const hoseMid = new THREE.Vector3(-ls * 0.145, 0.125, R * 0.72);
    const hoseEnd = new THREE.Vector3(-ls * 0.24, 0.095, 0.04);
    calHolder.add(
      new THREE.Mesh(
        trackGeo(
          new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3([hoseStart, hoseMid, hoseEnd]),
            14,
            0.0055,
            8,
            false,
          ),
        ),
        braidedSteelMat,
      ),
    );

    // Front wheels place caliper on rearward edge (+Z); rear wheels rotate 180° onto forward edge (-Z)
    if (hub.isRear) {
      calHolder.rotation.y = Math.PI;
      calHolder.rotation.x = -0.14;
    } else {
      calHolder.rotation.x = 0.14;
    }
    cornerBrake.add(calHolder);

    brakesGroup.add(cornerBrake);
  }

  // Clone materials per subsystem so Engine, Suspension, and Brakes can each ghost independently!
  const isolateGroupMaterials = (grp: THREE.Group): THREE.Material[] => {
    const cache = new Map<THREE.Material, THREE.Material>();
    grp.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.material && !Array.isArray(obj.material)) {
        const orig = obj.material;
        let cloned = cache.get(orig);
        if (!cloned) {
          const next = orig.clone() as THREE.Material;
          cloned = next;
          cache.set(orig, next);
          disposables.push(next);
        }
        obj.material = cloned;
      }
    });
    return Array.from(cache.values());
  };

  const subsystemMats: Record<'engine' | 'suspension' | 'brakes', THREE.Material[]> = {
    engine: isolateGroupMaterials(engineGroup),
    suspension: isolateGroupMaterials(suspensionGroup),
    brakes: isolateGroupMaterials(brakesGroup),
  };
  const subsystemGroups: Record<'engine' | 'suspension' | 'brakes', THREE.Group> = {
    engine: engineGroup,
    suspension: suspensionGroup,
    brakes: brakesGroup,
  };
  const lastGhostState: Record<'engine' | 'suspension' | 'brakes', boolean> = {
    engine: false,
    suspension: false,
    brakes: false,
  };

  const setOpacity = (subsystem: 'engine' | 'suspension' | 'brakes', alpha: number) => {
    const clamped = Math.max(0, Math.min(1, alpha));
    const isGhost = clamped < 0.99;
    const mats = subsystemMats[subsystem];
    if (isGhost !== lastGhostState[subsystem]) {
      lastGhostState[subsystem] = isGhost;
      for (const m of mats) {
        m.transparent = isGhost;
        m.depthWrite = !isGhost;
        m.needsUpdate = true;
      }
      subsystemGroups[subsystem].renderOrder = isGhost ? 2 : 0;
    }
    for (const m of mats) {
      m.opacity = clamped;
    }
  };

  return {
    engineGroup,
    suspensionGroup,
    brakesGroup,
    spinningGears,
    setOpacity,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}

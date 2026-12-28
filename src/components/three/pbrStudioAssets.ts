import * as THREE from 'three';

export interface MetallicFlakeMaps {
  normalMap: THREE.DataTexture;
  roughnessMap: THREE.DataTexture;
  clearcoatNormalMap: THREE.DataTexture;
  dispose: () => void;
}

export interface CarbonFiberMaps {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

export interface EpoxyFloorMaps {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/** Deterministic fast PRNG so procedural PBR textures are repeatable and crisp. */
function makeSeededRandom(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates paired tileable metallic automotive paint micro-flake maps:
 * - normalMap (linear): tilted micro-aluminum flakes that catch softbox sparkle
 * - roughnessMap (linear): micro-flake roughness dip vs resin matrix
 * - clearcoatNormalMap (linear): ultra-subtle liquid urethane orange-peel undulation
 */
export function createMetallicFlakeMaps(maxAnisotropy: number): MetallicFlakeMaps {
  const size = 512;
  const rand = makeSeededRandom(948721);

  const normalData = new Uint8Array(size * size * 4);
  const roughData = new Uint8Array(size * size * 4);

  // Fill neutral metallic resin base first
  for (let i = 0; i < size * size; i++) {
    const idx = i * 4;
    // Slight micro-grain tilt
    const jx = (rand() - 0.5) * 0.1;
    const jy = (rand() - 0.5) * 0.1;
    const jz = Math.sqrt(Math.max(0.01, 1 - jx * jx - jy * jy));
    normalData[idx] = Math.round((jx * 0.5 + 0.5) * 255);
    normalData[idx + 1] = Math.round((jy * 0.5 + 0.5) * 255);
    normalData[idx + 2] = Math.round((jz * 0.5 + 0.5) * 255);
    normalData[idx + 3] = 255;

    // Matrix roughness ~0.92 (multiplied by material.roughness)
    const rVal = Math.round(224 + rand() * 28);
    roughData[idx] = rVal;
    roughData[idx + 1] = rVal;
    roughData[idx + 2] = rVal;
    roughData[idx + 3] = 255;
  }

  // Stamp dense tileable micro-aluminum flakes (fine base flakes + sparse glints)
  const flakeCount = 34000;
  for (let f = 0; f < flakeCount; f++) {
    const isGlint = rand() > 0.86;
    const px = Math.floor(rand() * size);
    const py = Math.floor(rand() * size);
    const radius = isGlint ? 1 : 0;

    // Random tilted normal vector simulating an angled metallic aluminum flake
    const angle = rand() * Math.PI * 2;
    const tilt = isGlint ? 0.28 + rand() * 0.26 : 0.12 + rand() * 0.22;
    const nx = Math.cos(angle) * tilt;
    const ny = Math.sin(angle) * tilt;
    const nz = Math.sqrt(Math.max(0.05, 1 - nx * nx - ny * ny));

    const rn = Math.round((nx * 0.5 + 0.5) * 255);
    const gn = Math.round((ny * 0.5 + 0.5) * 255);
    const bn = Math.round((nz * 0.5 + 0.5) * 255);

    // Flakes have sharply lower roughness than surrounding resin binder
    const roughByte = isGlint
      ? Math.round(115 + rand() * 45)
      : Math.round(165 + rand() * 42);

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (radius > 0 && dx * dx + dy * dy > 1.3) continue;
        const tx = (px + dx + size) % size;
        const ty = (py + dy + size) % size;
        const idx = (ty * size + tx) * 4;
        normalData[idx] = rn;
        normalData[idx + 1] = gn;
        normalData[idx + 2] = bn;
        normalData[idx + 3] = 255;

        roughData[idx] = roughByte;
        roughData[idx + 1] = roughByte;
        roughData[idx + 2] = roughByte;
        roughData[idx + 3] = 255;
      }
    }
  }

  const normalMap = new THREE.DataTexture(normalData, size, size, THREE.RGBAFormat);
  normalMap.colorSpace = THREE.NoColorSpace;
  normalMap.wrapS = THREE.RepeatWrapping;
  normalMap.wrapT = THREE.RepeatWrapping;
  normalMap.repeat.set(24, 24);
  normalMap.minFilter = THREE.LinearMipmapLinearFilter;
  normalMap.magFilter = THREE.LinearFilter;
  normalMap.generateMipmaps = true;
  normalMap.anisotropy = maxAnisotropy;
  normalMap.needsUpdate = true;

  const roughnessMap = new THREE.DataTexture(roughData, size, size, THREE.RGBAFormat);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(24, 24);
  roughnessMap.minFilter = THREE.LinearMipmapLinearFilter;
  roughnessMap.magFilter = THREE.LinearFilter;
  roughnessMap.generateMipmaps = true;
  roughnessMap.anisotropy = maxAnisotropy;
  roughnessMap.needsUpdate = true;

  // Ultra-subtle tileable clearcoat orange-peel normal map (smooth periodic harmonics)
  const ccSize = 256;
  const ccData = new Uint8Array(ccSize * ccSize * 4);
  const twoPi = Math.PI * 2;
  for (let y = 0; y < ccSize; y++) {
    for (let x = 0; x < ccSize; x++) {
      const u = x / ccSize;
      const v = y / ccSize;
      const gx =
        Math.cos(twoPi * (u * 6 + v * 2)) * 0.018 +
        Math.sin(twoPi * (u * 11 - v * 7)) * 0.012 +
        Math.cos(twoPi * (u * 3 - v * 9)) * 0.01;
      const gy =
        Math.sin(twoPi * (v * 6 + u * 3)) * 0.018 +
        Math.cos(twoPi * (v * 10 + u * 5)) * 0.012 +
        Math.sin(twoPi * (u * 8 + v * 4)) * 0.01;
      const gz = Math.sqrt(Math.max(0.01, 1 - gx * gx - gy * gy));
      const idx = (y * ccSize + x) * 4;
      ccData[idx] = Math.round((gx * 0.5 + 0.5) * 255);
      ccData[idx + 1] = Math.round((gy * 0.5 + 0.5) * 255);
      ccData[idx + 2] = Math.round((gz * 0.5 + 0.5) * 255);
      ccData[idx + 3] = 255;
    }
  }
  const clearcoatNormalMap = new THREE.DataTexture(ccData, ccSize, ccSize, THREE.RGBAFormat);
  clearcoatNormalMap.colorSpace = THREE.NoColorSpace;
  clearcoatNormalMap.wrapS = THREE.RepeatWrapping;
  clearcoatNormalMap.wrapT = THREE.RepeatWrapping;
  clearcoatNormalMap.repeat.set(14, 14);
  clearcoatNormalMap.minFilter = THREE.LinearMipmapLinearFilter;
  clearcoatNormalMap.magFilter = THREE.LinearFilter;
  clearcoatNormalMap.generateMipmaps = true;
  clearcoatNormalMap.anisotropy = maxAnisotropy;
  clearcoatNormalMap.needsUpdate = true;

  return {
    normalMap,
    roughnessMap,
    clearcoatNormalMap,
    dispose: () => {
      normalMap.dispose();
      roughnessMap.dispose();
      clearcoatNormalMap.dispose();
    },
  };
}

/**
 * Generates a woven carbon fiber sRGB diffuse + linear roughness pair for exterior trim.
 */
export function createCarbonFiberMaps(maxAnisotropy: number): CarbonFiberMaps {
  const size = 256;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const cCtx = colCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  if (cCtx && rCtx) {
    cCtx.fillStyle = '#0f1216';
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#555555';
    rCtx.fillRect(0, 0, size, size);

    const step = 16;
    for (let y = 0; y < size; y += step) {
      for (let x = 0; x < size; x += step) {
        const diag = ((x + y) / step) % 2 === 0;
        const grad = diag
          ? cCtx.createLinearGradient(x, y, x + step, y + step)
          : cCtx.createLinearGradient(x + step, y, x, y + step);
        grad.addColorStop(0, '#12151a');
        grad.addColorStop(0.5, diag ? '#2d333d' : '#20252d');
        grad.addColorStop(1, '#0e1115');
        cCtx.fillStyle = grad;
        cCtx.fillRect(x, y, step, step);

        rCtx.fillStyle = diag ? '#3a3a3a' : '#707070';
        rCtx.fillRect(x, y, step, step);
      }
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(8, 8);
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(8, 8);
  roughnessMap.anisotropy = maxAnisotropy;

  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Generates glossy dark epoxy showroom floor maps with delicate concentric
 * studio turntable markings and subtle micro-grain roughness variation.
 */
export function createEpoxyFloorMaps(maxAnisotropy: number): EpoxyFloorMaps {
  const size = 1024;
  const colCanvas = document.createElement('canvas');
  colCanvas.width = size;
  colCanvas.height = size;
  const ctx = colCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  const rand = makeSeededRandom(31059);

  if (ctx) {
    const cx = size / 2;
    const cy = size / 2;
    const grad = ctx.createRadialGradient(cx, cy, size * 0.03, cx, cy, size * 0.5);
    grad.addColorStop(0, '#1e1e22');
    grad.addColorStop(0.35, '#131316');
    grad.addColorStop(0.75, '#0b0b0d');
    grad.addColorStop(1, '#08080a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);

    // Subtle poured epoxy concrete micro-mottling
    for (let i = 0; i < 650; i++) {
      const rx = rand() * size;
      const ry = rand() * size;
      const rr = 14 + rand() * 54;
      const alpha = 0.016 + rand() * 0.02;
      const g = ctx.createRadialGradient(rx, ry, 0, rx, ry, rr);
      g.addColorStop(0, rand() > 0.5 ? `rgba(210,210,215,${alpha})` : `rgba(0,0,0,${alpha})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle concrete expansion grid joints (architectural dealership bay scale)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1.5;
    for (let p = size / 8; p < size; p += size / 8) {
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(size, p);
      ctx.stroke();
    }

    // Precision concentric showroom turntable rings
    ctx.strokeStyle = 'rgba(220, 222, 226, 0.14)';
    ctx.lineWidth = 2;
    for (const r of [size * 0.25, size * 0.34, size * 0.45]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Radial degree tick marks along main turntable ring
    ctx.strokeStyle = 'rgba(220, 222, 226, 0.18)';
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2;
      const major = i % 6 === 0;
      ctx.lineWidth = major ? 2 : 1;
      const r1 = size * (major ? 0.312 : 0.326);
      const r2 = size * 0.34;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
  }

  if (rCtx) {
    // Glossy polished showroom epoxy with subtle satin tire-polish swirl variation
    rCtx.fillStyle = '#282828';
    rCtx.fillRect(0, 0, size, size);
    for (let i = 0; i < 500; i++) {
      const rx = rand() * size;
      const ry = rand() * size;
      const rr = 18 + rand() * 68;
      const shade = rand() > 0.5 ? 'rgba(95,95,95,0.09)' : 'rgba(15,15,15,0.12)';
      const g = rCtx.createRadialGradient(rx, ry, 0, rx, ry, rr);
      g.addColorStop(0, shade);
      g.addColorStop(1, 'rgba(40,40,40,0)');
      rCtx.fillStyle = g;
      rCtx.beginPath();
      rCtx.arc(rx, ry, rr, 0, Math.PI * 2);
      rCtx.fill();
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.anisotropy = maxAnisotropy;

  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

export interface TireMaps {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates realistic performance tire rubber PBR maps:
 * vulcanized charcoal albedo, asymmetric tread grooves/sipes bump, and satin-matte rubber sheen.
 */
export function createTireMaps(maxAnisotropy: number): TireMaps {
  const w = 512;
  const h = 512;
  const rand = makeSeededRandom(55109);

  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const cCtx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');

  if (cCtx && bCtx && rCtx) {
    cCtx.fillStyle = '#202226';
    cCtx.fillRect(0, 0, w, h);
    bCtx.fillStyle = '#b8b8b8';
    bCtx.fillRect(0, 0, w, h);
    rCtx.fillStyle = '#bcbcbc';
    rCtx.fillRect(0, 0, w, h);

    // Fine vulcanized rubber micro-grain across entire surface
    for (let i = 0; i < 6500; i++) {
      const gx = rand() * w;
      const gy = rand() * h;
      const v = 26 + Math.floor(rand() * 18);
      cCtx.fillStyle = `rgb(${v},${v + 1},${v + 3})`;
      cCtx.fillRect(gx, gy, 2, 2);

      const bv = 162 + Math.floor(rand() * 38);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(gx, gy, 2, 2);
    }

    // 4 deep circumferential water-evacuation grooves
    const channels = [w * 0.24, w * 0.41, w * 0.59, w * 0.76];
    for (const cx of channels) {
      bCtx.fillStyle = '#181818';
      bCtx.fillRect(cx - 8, 0, 16, h);
      cCtx.fillStyle = '#0c0d0f';
      cCtx.fillRect(cx - 7, 0, 14, h);
      rCtx.fillStyle = '#f0f0f0';
      rCtx.fillRect(cx - 8, 0, 16, h);
    }

    // Angled sport tread blocks & lateral sipes
    bCtx.strokeStyle = '#202020';
    cCtx.strokeStyle = '#0a0a0c';
    bCtx.lineWidth = 7;
    cCtx.lineWidth = 5;
    for (let y = -64; y < h + 64; y += 36) {
      // Left shoulder
      bCtx.beginPath();
      bCtx.moveTo(0, y + 18);
      bCtx.lineTo(w * 0.23, y);
      bCtx.stroke();
      cCtx.beginPath();
      cCtx.moveTo(0, y + 18);
      cCtx.lineTo(w * 0.23, y);
      cCtx.stroke();

      // Right shoulder
      bCtx.beginPath();
      bCtx.moveTo(w, y + 18);
      bCtx.lineTo(w * 0.77, y);
      bCtx.stroke();
      cCtx.beginPath();
      cCtx.moveTo(w, y + 18);
      cCtx.lineTo(w * 0.77, y);
      cCtx.stroke();

      // Center rib diagonal sipes
      bCtx.lineWidth = 3.5;
      bCtx.beginPath();
      bCtx.moveTo(w * 0.42, y + 12);
      bCtx.lineTo(w * 0.58, y);
      bCtx.stroke();
      bCtx.lineWidth = 7;
    }

    // Satin tire-shine edges mimicking dressed performance sidewalls
    const sheenL = rCtx.createLinearGradient(0, 0, w * 0.16, 0);
    sheenL.addColorStop(0, '#787878');
    sheenL.addColorStop(1, 'rgba(212,212,212,0)');
    rCtx.fillStyle = sheenL;
    rCtx.fillRect(0, 0, w * 0.16, h);

    const sheenR = rCtx.createLinearGradient(w, 0, w * 0.84, 0);
    sheenR.addColorStop(0, '#787878');
    sheenR.addColorStop(1, 'rgba(212,212,212,0)');
    rCtx.fillStyle = sheenR;
    rCtx.fillRect(w * 0.84, 0, w * 0.16, h);
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1, 5);
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1, 5);
  bumpMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(1, 5);
  roughnessMap.anisotropy = maxAnisotropy;

  return {
    map,
    bumpMap,
    roughnessMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
      roughnessMap.dispose();
    },
  };
}

export interface BrakeRotorMaps {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates radial brushed carbon-ceramic / steel cross-drilled brake rotor textures.
 */
export function createBrakeRotorMaps(maxAnisotropy: number): BrakeRotorMaps {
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
    cCtx.fillStyle = '#8b8e92';
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#a0a0a0';
    bCtx.fillRect(0, 0, size, size);

    // Concentric brushed lathe grooves
    for (let r = 80; r < size * 0.48; r += 2.2) {
      const lum = 115 + Math.round(Math.sin(r * 0.7) * 28 + Math.cos(r * 2.1) * 14);
      cCtx.strokeStyle = `rgb(${lum},${lum - 1},${lum - 3})`;
      cCtx.lineWidth = 1.6;
      cCtx.beginPath();
      cCtx.arc(cx, cy, r, 0, Math.PI * 2);
      cCtx.stroke();

      const bl = 140 + Math.round(Math.sin(r * 1.1) * 32);
      bCtx.strokeStyle = `rgb(${bl},${bl},${bl})`;
      bCtx.lineWidth = 1.4;
      bCtx.beginPath();
      bCtx.arc(cx, cy, r, 0, Math.PI * 2);
      bCtx.stroke();
    }

    // Dark anodized aluminum rotor hat center
    cCtx.fillStyle = '#242428';
    cCtx.beginPath();
    cCtx.arc(cx, cy, size * 0.21, 0, Math.PI * 2);
    cCtx.fill();

    // Cross-drilled ventilation holes (curved radial rows)
    const spokes = 12;
    for (let s = 0; s < spokes; s++) {
      const baseAngle = (s / spokes) * Math.PI * 2;
      for (let d = 0; d < 4; d++) {
        const rad = size * (0.26 + d * 0.055);
        const ang = baseAngle + d * 0.095;
        const hx = cx + Math.cos(ang) * rad;
        const hy = cy + Math.sin(ang) * rad;
        cCtx.fillStyle = '#141416';
        cCtx.beginPath();
        cCtx.arc(hx, hy, 5.2, 0, Math.PI * 2);
        cCtx.fill();

        bCtx.fillStyle = '#0c0c0c';
        bCtx.beginPath();
        bCtx.arc(hx, hy, 5.4, 0, Math.PI * 2);
        bCtx.fill();
      }
    }
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.colorSpace = THREE.NoColorSpace;
  bumpMap.anisotropy = maxAnisotropy;

  return {
    map,
    bumpMap,
    dispose: () => {
      map.dispose();
      bumpMap.dispose();
    },
  };
}

export interface ShowroomWallMaps {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  dispose: () => void;
}

/**
 * Generates dark architectural brushed concrete panel texture for the curved showroom bay wall.
 */
export function createShowroomWallMaps(maxAnisotropy: number): ShowroomWallMaps {
  const w = 1024;
  const h = 512;
  const rand = makeSeededRandom(88317);

  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const ctx = colCanvas.getContext('2d');

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = w;
  roughCanvas.height = h;
  const rCtx = roughCanvas.getContext('2d');

  if (ctx && rCtx) {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0f0f12');
    grad.addColorStop(0.55, '#19191d');
    grad.addColorStop(0.92, '#131316');
    grad.addColorStop(1, '#09090b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    rCtx.fillStyle = '#c8c8c8';
    rCtx.fillRect(0, 0, w, h);

    // Subtle micro-concrete trowel mottling
    for (let i = 0; i < 900; i++) {
      const rx = rand() * w;
      const ry = rand() * h;
      const rr = 12 + rand() * 58;
      const alpha = 0.02 + rand() * 0.026;
      const g = ctx.createRadialGradient(rx, ry, 0, rx, ry, rr);
      g.addColorStop(0, rand() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fill();

      const rg = rCtx.createRadialGradient(rx, ry, 0, rx, ry, rr);
      rg.addColorStop(0, rand() > 0.5 ? 'rgba(235,235,235,0.16)' : 'rgba(145,145,145,0.16)');
      rg.addColorStop(1, 'rgba(200,200,200,0)');
      rCtx.fillStyle = rg;
      rCtx.beginPath();
      rCtx.arc(rx, ry, rr, 0, Math.PI * 2);
      rCtx.fill();
    }

    // Architectural vertical precast wall panel seams
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.lineWidth = 3;
    for (let x = 0; x <= w; x += w / 8) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x + 2, 0);
      ctx.lineTo(x + 2, h);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.lineWidth = 3;
    }

    // Horizontal datum reveal line
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.48)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, h * 0.48);
    ctx.lineTo(w, h * 0.48);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.ClampToEdgeWrapping;
  map.repeat.set(4, 1);
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.colorSpace = THREE.NoColorSpace;
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.ClampToEdgeWrapping;
  roughnessMap.repeat.set(4, 1);
  roughnessMap.anisotropy = maxAnisotropy;

  return {
    map,
    roughnessMap,
    dispose: () => {
      map.dispose();
      roughnessMap.dispose();
    },
  };
}

/**
 * Builds a high-contrast dark automotive photography lightroom scene
 * with crisp neutral white softbox LED lightbars and subtle Galson Red rim accent,
 * then bakes it via PMREMGenerator for authentic clearcoat reflections.
 */
export function createAutomotiveStudioEnvironment(
  renderer: THREE.WebGLRenderer,
): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x060608);

  const disposables: {dispose: () => void}[] = [];
  const addPanel = (
    w: number,
    h: number,
    pos: [number, number, number],
    lookAt: [number, number, number],
    colorHex: number,
    intensity: number,
  ) => {
    const geo = new THREE.PlaneGeometry(w, h);
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(colorHex).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    disposables.push(geo, mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Dark concrete floor bounce so lower sills and wheels retain rich sculpted shape
  addPanel(28, 28, [0, -3.5, 0], [0, 0, 0], 0x1a1a1d, 1.15);

  // Overhead dark studio ceiling bounce
  addPanel(20, 20, [0, 10, 0], [0, 0, 0], 0x1b1b20, 1.5);

  // Primary twin bright overhead automotive LED softboxes (neutral 5600K daylight)
  addPanel(13.0, 1.45, [0, 6.2, -1.6], [0, 0.5, -0.5], 0xffffff, 5.4);
  addPanel(13.0, 1.35, [0, 6.2, 2.2], [0, 0.5, 1.0], 0xf6f6f8, 4.6);

  // Crisp narrow specular accent strips flanking overhead roof line
  addPanel(13.5, 0.36, [-4.2, 5.5, 0.2], [0, 0.6, 0.2], 0xffffff, 5.0);
  addPanel(13.5, 0.36, [4.2, 5.5, 0.2], [0, 0.6, 0.2], 0xfffaf2, 4.8);

  // Long neutral horizon side strip panels — classic sweeping automotive door reflections
  addPanel(15.0, 0.72, [9.5, 1.55, 0], [0, 0.7, 0], 0xfff8ee, 3.8);
  addPanel(15.0, 0.62, [-9.5, 1.45, 0], [0, 0.7, 0], 0xf2f2f6, 3.4);

  // Secondary soft fill cards below horizon for lower sculpted rocker definition
  addPanel(11.0, 0.9, [8.5, 0.35, 0.5], [0, 0.4, 0], 0x45454b, 1.9);
  addPanel(11.0, 0.9, [-8.5, 0.35, -0.5], [0, 0.4, 0], 0x3b3b42, 1.7);

  // Warm front key softbox & subtle Galson Red low rear showroom accent reflection
  addPanel(6.8, 2.4, [2.0, 2.8, -9.8], [0, 0.6, 0], 0xfff6e8, 4.5);
  addPanel(8.0, 1.8, [-1.5, 2.5, 9.8], [0, 0.6, 0], 0xe8e8ed, 3.5);
  addPanel(10.0, 0.45, [0, 0.55, 10.2], [0, 0.5, 0], 0xe40000, 1.85);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(envScene, 0.024);
  pmrem.dispose();
  for (const d of disposables) {
    d.dispose();
  }
  return envRT;
}

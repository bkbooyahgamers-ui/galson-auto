import * as THREE from 'three';
import {createShowroomWallMaps} from './pbrStudioAssets';

export interface ShowroomStudioBundle {
  group: THREE.Group;
  dispose: () => void;
}

const GALSON_LOGO_URL = '/assets/aistudio/file_00000000d32c92119c3c315590da8005_f64e7eb4.png';

/**
 * Builds an enclosed, photorealistic dark architectural Galson Auto & Body
 * detailing bay / showroom cyclorama so the car never floats in an empty void:
 * - Curved micro-concrete precast perimeter wall with acoustic slat pillars (InstancedMesh)
 * - Recessed glowing linear + hexagonal ceiling LED light canopy
 * - Subtle Galson Red (#E40000) floor baseboard & display turntable perimeter strips
 * - Illuminated back-wall Galson Auto & Body dealership logo lightbox
 */
export function buildShowroomStudio(
  maxAnisotropy: number,
  onTextureReady?: () => void,
): ShowroomStudioBundle {
  const group = new THREE.Group();
  group.name = 'galson_showroom_bay';

  const disposables: {dispose: () => void}[] = [];
  const track = <T extends {dispose: () => void}>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const wallMaps = createShowroomWallMaps(maxAnisotropy);
  track(wallMaps);

  const bayRadius = 11.4;
  const bayHeight = 5.4;

  // 1. Curved architectural precast micro-concrete showroom wall
  const wallGeo = track(new THREE.CylinderGeometry(bayRadius, bayRadius, bayHeight, 72, 1, true));
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      map: wallMaps.map,
      roughnessMap: wallMaps.roughnessMap,
      roughness: 0.88,
      metalness: 0.08,
      side: THREE.BackSide,
    }),
  );
  const wallMesh = new THREE.Mesh(wallGeo, wallMat);
  wallMesh.position.y = bayHeight / 2;
  wallMesh.receiveShadow = true;
  group.add(wallMesh);

  // Dark matte ceiling cap sealing the architectural bay
  const ceilGeo = track(new THREE.CircleGeometry(bayRadius + 0.2, 64));
  const ceilMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x0b0b0d,
      roughness: 0.94,
      metalness: 0.05,
    }),
  );
  const ceilMesh = new THREE.Mesh(ceilGeo, ceilMat);
  ceilMesh.rotation.x = Math.PI / 2;
  ceilMesh.position.y = bayHeight;
  group.add(ceilMesh);

  // 2. Vertical architectural slat pilasters around perimeter (1 InstancedMesh draw call)
  const slatCount = 36;
  const slatGeo = track(new THREE.BoxGeometry(0.16, bayHeight - 0.15, 0.24));
  const slatMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x16161a,
      metalness: 0.45,
      roughness: 0.62,
    }),
  );
  const slats = new THREE.InstancedMesh(slatGeo, slatMat, slatCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < slatCount; i++) {
    const angle = (i / slatCount) * Math.PI * 2;
    // Leave clean clear wall span directly behind the illuminated logo sign
    const x = Math.cos(angle) * (bayRadius - 0.14);
    const z = Math.sin(angle) * (bayRadius - 0.14);
    dummy.position.set(x, bayHeight / 2, z);
    dummy.rotation.set(0, -angle + Math.PI / 2, 0);
    // Slightly hide slats behind the hero signage area (+Z rear wall)
    const isBehindSign = z > bayRadius * 0.85 && Math.abs(x) < 3.4;
    dummy.scale.set(isBehindSign ? 0.001 : 1, 1, isBehindSign ? 0.001 : 1);
    dummy.updateMatrix();
    slats.setMatrixAt(i, dummy.matrix);
  }
  slats.instanceMatrix.needsUpdate = true;
  slats.computeBoundingSphere();
  group.add(slats);

  // 3. Razor-thin Galson Red recessed perimeter baseboard LED strip
  const redStripGeo = track(new THREE.TorusGeometry(bayRadius - 0.1, 0.022, 8, 96));
  const redLedMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe40000,
    }),
  );
  const redBaseboard = new THREE.Mesh(redStripGeo, redLedMat);
  redBaseboard.rotation.x = Math.PI / 2;
  redBaseboard.position.y = 0.08;
  group.add(redBaseboard);

  // Second subtle red accent crown groove higher along the bay wall
  const redCrown = new THREE.Mesh(
    track(new THREE.TorusGeometry(bayRadius - 0.12, 0.014, 6, 96)),
    redLedMat,
  );
  redCrown.rotation.x = Math.PI / 2;
  redCrown.position.y = 3.85;
  group.add(redCrown);

  // Display turntable razor-thin recessed Galson Red ring flanking brushed stainless rim
  const ttRedGeo = track(new THREE.RingGeometry(3.43, 3.455, 96));
  const ttRedMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe40000,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  const ttRedRing = new THREE.Mesh(ttRedGeo, ttRedMat);
  ttRedRing.rotation.x = -Math.PI / 2;
  ttRedRing.position.y = 0.006;
  group.add(ttRedRing);

  // 4. Overhead architectural detailing-bay LED linear canopy + steel truss frames
  const ledWhiteMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xfbfbff,
      side: THREE.DoubleSide,
    }),
  );
  const steelFrameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x151518,
      metalness: 0.85,
      roughness: 0.42,
    }),
  );

  const barGeo = track(new THREE.PlaneGeometry(6.8, 0.18));
  const housingGeo = track(new THREE.BoxGeometry(6.98, 0.06, 0.28));
  for (const zOff of [-2.4, -0.8, 0.8, 2.4]) {
    const housing = new THREE.Mesh(housingGeo, steelFrameMat);
    housing.position.set(0, 4.18, zOff);
    group.add(housing);

    const bar = new THREE.Mesh(barGeo, ledWhiteMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0, 4.14, zOff);
    group.add(bar);
  }

  // Side ceiling tie beams framing the LED light canopy
  const crossGeo = track(new THREE.BoxGeometry(0.16, 0.12, 5.2));
  for (const xOff of [-3.46, 3.46]) {
    const beam = new THREE.Mesh(crossGeo, steelFrameMat);
    beam.position.set(xOff, 4.2, 0);
    group.add(beam);
  }

  // Signature recessed vertical side studio lightboxes on left/right walls (clean reflections)
  const vBoxFrameGeo = track(new THREE.BoxGeometry(0.1, 2.6, 0.16));
  const vBoxStripGeo = track(new THREE.PlaneGeometry(0.08, 2.45));
  for (const side of [-1, 1]) {
    for (const zOff of [-3.4, 0, 3.4]) {
      const ang = Math.atan2(zOff, side * bayRadius);
      const lx = Math.cos(ang) * (bayRadius - 0.18);
      const lz = Math.sin(ang) * (bayRadius - 0.18);

      const frame = new THREE.Mesh(vBoxFrameGeo, steelFrameMat);
      frame.position.set(lx, 1.95, lz);
      frame.lookAt(0, 1.95, 0);
      group.add(frame);

      const strip = new THREE.Mesh(vBoxStripGeo, ledWhiteMat);
      strip.position.set(lx * 0.992, 1.95, lz * 0.992);
      strip.lookAt(0, 1.95, 0);
      group.add(strip);
    }
  }

  // 5. Real Galson Auto & Body Illuminated Dealership Logo Wall Sign (directly behind car)
  const signFrameGeo = track(new THREE.BoxGeometry(4.9, 1.78, 0.14));
  const signFrameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x202024,
      metalness: 0.88,
      roughness: 0.3,
    }),
  );
  const signFrame = new THREE.Mesh(signFrameGeo, signFrameMat);
  signFrame.position.set(0, 2.35, bayRadius - 0.25);
  group.add(signFrame);

  // Subtle red halo trim behind the illuminated dealership sign
  const haloGeo = track(new THREE.PlaneGeometry(5.06, 1.92));
  const haloMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xe40000,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
    }),
  );
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.set(0, 2.35, bayRadius - 0.33);
  group.add(haloMesh);

  const logoTexLoader = new THREE.TextureLoader();
  logoTexLoader.load(GALSON_LOGO_URL, (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    track(tex);

    const logoFaceGeo = track(new THREE.PlaneGeometry(4.62, 1.54));
    const logoFaceMat = track(
      new THREE.MeshBasicMaterial({
        map: tex,
        toneMapped: false,
      }),
    );
    const logoFace = new THREE.Mesh(logoFaceGeo, logoFaceMat);
    logoFace.position.set(0, 2.35, bayRadius - 0.335);
    logoFace.rotation.y = Math.PI; // face inward toward the car & camera
    group.add(logoFace);
    onTextureReady?.();
  });

  // 6. Subtle twin overhead architectural steel support columns framing the back bay
  const colGeo = track(new THREE.BoxGeometry(0.45, bayHeight, 0.45));
  for (const xCol of [-4.2, 4.2]) {
    const col = new THREE.Mesh(colGeo, steelFrameMat);
    col.position.set(xCol, bayHeight / 2, bayRadius - 0.32);
    group.add(col);
  }

  return {
    group,
    dispose: () => {
      for (const d of disposables) {
        d.dispose();
      }
    },
  };
}

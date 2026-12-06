import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { BokehPass } from 'three/examples/jsm/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

export type ProceduralModelOptions = {
  wireframe?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
  textureSize?: number;
  textureAnisotropy?: number;
  qualityPriority?: 'reference-fidelity' | 'balanced';
};

export type ProceduralModelRuntime = {
  nodes: Record<string, THREE.Object3D>;
  meshes: Record<string, THREE.Mesh>;
  sockets: Record<string, THREE.Object3D>;
  colliders: Record<string, unknown>;
  destructionGroups: Record<string, THREE.Object3D[]>;
};

type SculptMaterialSpec = Record<string, any>;

// bevelEnabled defaults to true on THREE.ExtrudeGeometry and rounds every
// corner — sharp/pointed profiles (blades, fork tines, spikes) need
// bevelEnabled: false plus lineTo()-only path segments near the tip, since a
// curve command cannot produce a true converging point.
function buildExtrudeShape(points: [number, number][], holes?: [number, number][][]): THREE.Shape {
  const shape = new THREE.Shape();
  if (points.length > 0) {
    shape.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i += 1) {
      shape.lineTo(points[i][0], points[i][1]);
    }
  }
  // Cutouts (e.g. an oval wire-cutter hole) as THREE.Path added to shape.holes —
  // dep-free boolean subtraction via the tessellator, no CSG library needed.
  for (const loop of holes ?? []) {
    if (loop.length < 3) continue;
    const path = new THREE.Path();
    path.moveTo(loop[0][0], loop[0][1]);
    for (let i = 1; i < loop.length; i += 1) path.lineTo(loop[i][0], loop[i][1]);
    path.closePath();
    shape.holes.push(path);
  }
  return shape;
}

// Build an N-gon oval loop (for hole authoring from a compact {cx,cy,rx,ry} descriptor).
function ovalLoop(cx: number, cy: number, rx: number, ry: number, seg = 24): [number, number][] {
  const loop: [number, number][] = [];
  for (let i = 0; i < seg; i += 1) {
    const a = (i / seg) * Math.PI * 2;
    loop.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return loop;
}

function buildExtrudeGeometry(profile: { points: [number, number][]; depth: number; holes?: [number, number][][]; ovalHoles?: { cx: number; cy: number; rx: number; ry: number }[] }): THREE.ExtrudeGeometry {
  const holes = [...(profile.holes ?? []), ...((profile.ovalHoles ?? []).map((o) => ovalLoop(o.cx, o.cy, o.rx, o.ry)))];
  const shape = buildExtrudeShape(profile.points, holes);
  return new THREE.ExtrudeGeometry(shape, {
    depth: profile.depth,
    bevelEnabled: false,
    steps: 1,
  });
}

function buildLatheGeometry(profile: { points: [number, number][]; segments?: number }): THREE.LatheGeometry {
  const points = profile.points.map(([x, y]) => new THREE.Vector2(Math.max(0.0001, x), y));
  return new THREE.LatheGeometry(points, profile.segments ?? 24);
}

type TaperedStation = { position: [number, number, number]; rx: number; rz: number; twist?: number };

// Frames come from PARALLEL TRANSPORT, not from a Frenet frame. A Frenet frame is defined by
// the curve's normal, which flips sign wherever the path has an inflection or straightens out,
// and every flip twists the surface 180 degrees within one segment. Carrying the previous frame
// forward and removing only its along-path component keeps the twist continuous. THREE's own
// extrudePath and TubeGeometry do not expose this, which is why this is hand-built.
function buildTaperedSweepGeometry(
  sweep: { stations: TaperedStation[]; radialSegments?: number; capEnds?: boolean },
): THREE.BufferGeometry {
  const stations = sweep.stations;
  if (stations.length < 2) throw new Error('tapered-sweep needs at least two stations');
  const radial = Math.max(3, sweep.radialSegments ?? 10);
  const centres = stations.map((s) => new THREE.Vector3(...s.position));

  const tangents = centres.map((_, i) => {
    const prev = centres[Math.max(0, i - 1)];
    const next = centres[Math.min(centres.length - 1, i + 1)];
    const t = next.clone().sub(prev);
    // Coincident neighbours would normalise to NaN and poison every downstream vertex.
    return t.lengthSq() < 1e-12 ? new THREE.Vector3(0, 1, 0) : t.normalize();
  });

  // Seed a reference axis that is not parallel to the first tangent, or the first cross
  // product is degenerate and the whole sweep collapses to a line.
  let ref = new THREE.Vector3(0, 0, 1);
  if (Math.abs(tangents[0].dot(ref)) > 0.9) ref = new THREE.Vector3(1, 0, 0);

  const normals: THREE.Vector3[] = [];
  const binormals: THREE.Vector3[] = [];
  let carried = ref.clone().sub(tangents[0].clone().multiplyScalar(ref.dot(tangents[0]))).normalize();
  for (let i = 0; i < tangents.length; i += 1) {
    const t = tangents[i];
    // Project the carried frame back onto the plane perpendicular to this tangent.
    const n = carried.clone().sub(t.clone().multiplyScalar(carried.dot(t)));
    if (n.lengthSq() < 1e-12) {
      const fallback = Math.abs(t.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      n.copy(fallback.sub(t.clone().multiplyScalar(fallback.dot(t))));
    }
    n.normalize();
    normals.push(n);
    binormals.push(new THREE.Vector3().crossVectors(t, n).normalize());
    carried = n;
  }

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const ringStart: number[] = [];
  const isPoint: boolean[] = [];

  for (let i = 0; i < stations.length; i += 1) {
    const st = stations[i];
    const v = i / (stations.length - 1);
    ringStart.push(positions.length / 3);
    // A station whose section has collapsed emits ONE vertex, not a ring of radius zero.
    // A degenerate ring still carries `radial` coincident vertices and `radial` zero-area
    // triangles, so the lock ends in a blunt cap the width of the floating-point noise
    // rather than at a point -- and a hair lock, a horn or a blade tip has to reach a point.
    if (st.rx <= 1e-6 && st.rz <= 1e-6) {
      isPoint.push(true);
      positions.push(centres[i].x, centres[i].y, centres[i].z);
      uvs.push(0.5, v);
      continue;
    }
    isPoint.push(false);
    const twist = ((st.twist ?? 0) * Math.PI) / 180;
    for (let j = 0; j <= radial; j += 1) {
      const theta = (j / radial) * Math.PI * 2 + twist;
      const offset = normals[i].clone().multiplyScalar(Math.cos(theta) * st.rx)
        .add(binormals[i].clone().multiplyScalar(Math.sin(theta) * st.rz));
      const p = centres[i].clone().add(offset);
      positions.push(p.x, p.y, p.z);
      uvs.push(j / radial, v);
    }
  }

  for (let i = 0; i < stations.length - 1; i += 1) {
    const a0 = ringStart[i];
    const b0 = ringStart[i + 1];
    if (isPoint[i] && isPoint[i + 1]) continue;   // two collapsed stations bound nothing
    for (let j = 0; j < radial; j += 1) {
      // Wound so the face normal points radially OUTWARD.
      //
      // Ring vertices advance from `normal` toward `binormal`, and binormal is
      // tangent x normal, so increasing theta runs counter-clockwise seen from the
      // far end of the segment. Taking the ring-to-ring edge first therefore puts
      // the cross product on the inside. Measured as signed volume on the built
      // mesh: every tapered-sweep came out negative -- a torso at -0.0674 and a
      // tail at -0.0044 against a positive ellipsoid head -- so every sweep this
      // generator has ever emitted rendered its back faces, with normals pointing
      // into the solid and every lighting judgement made on the wrong surface.
      if (isPoint[i]) indices.push(a0, b0 + j + 1, b0 + j);
      else if (isPoint[i + 1]) indices.push(a0 + j, a0 + j + 1, b0);
      else indices.push(a0 + j, a0 + j + 1, b0 + j, a0 + j + 1, b0 + j + 1, b0 + j);
    }
  }

  if (sweep.capEnds ?? true) {
    for (const end of [0, stations.length - 1]) {
      if (isPoint[end]) continue;   // a point end is already closed
      const centreIndex = positions.length / 3;
      positions.push(centres[end].x, centres[end].y, centres[end].z);
      uvs.push(0.5, end === 0 ? 0 : 1);
      const base = ringStart[end];
      for (let j = 0; j < radial; j += 1) {
        if (end === 0) indices.push(centreIndex, base + j + 1, base + j);
        else indices.push(centreIndex, base + j, base + j + 1);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function readLayerNumber(value: unknown, keys: string[], fallback: number): number {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    for (const key of keys) {
      if (typeof record[key] === 'number') return record[key] as number;
    }
  }
  return fallback;
}

function hexToRgb(hex: string): [number, number, number] {
  const normalized = /^#[0-9a-f]{3}$/i.test(hex)
    ? '#' + hex.slice(1).split('').map((part) => part + part).join('')
    : hex;
  const value = /^#[0-9a-f]{6}$/i.test(normalized) ? Number.parseInt(normalized.slice(1), 16) : 0x8a7a5f;
  return [clampAlbedoChannel((value >> 16) & 255), clampAlbedoChannel((value >> 8) & 255), clampAlbedoChannel(value & 255)];
}

function materialPalette(spec: SculptMaterialSpec): string[] {
  const palette = spec.colorVariation?.palette;
  if (Array.isArray(palette) && palette.length > 0) return palette.filter((value) => typeof value === 'string');
  const secondary = spec.albedo?.secondary;
  const colors = [spec.baseColor ?? spec.color ?? spec.albedo?.dominant, ...(Array.isArray(secondary) ? secondary : [])];
  return colors.filter((value): value is string => typeof value === 'string' && value.startsWith('#'));
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function clampAlbedoChannel(value: number): number {
  return Math.max(30, Math.min(240, Math.round(value)));
}

function clampPbrF0(value: number): number {
  return Math.max(0.02, Math.min(1, value));
}

function clampPbrIor(value: number): number {
  return Math.max(1, Math.min(2.5, value));
}

function clampPbrMetalness(value: number): number {
  return value >= 0.5 ? 1 : 0;
}

function clampedAlbedoColor(spec: SculptMaterialSpec): THREE.Color {
  const source = typeof spec.baseColor === 'string' ? spec.baseColor : '#8A7A5F';
  // setStyle with an explicit SRGBColorSpace, NOT the numeric constructor.
  //
  // `new THREE.Color(r, g, b)` treats its arguments as LINEAR working-space components,
  // while an authored `baseColor` hex is sRGB. Feeding one to the other skipped the
  // transfer function and lifted every dark albedo: #2e2a28, authored as a near-black
  // vinyl, rendered at roughly sRGB 0.46 — a mid grey. The error is largest exactly where
  // it matters most, because the transfer curve is steepest near black.
  return new THREE.Color().setStyle(source, THREE.SRGBColorSpace);
}

function smoothCurve(value: number): number {
  return value * value * (3 - 2 * value);
}

function periodicHash(x: number, y: number, seed: number, periodX: number, periodY: number): number {
  const wrappedX = ((x % periodX) + periodX) % periodX;
  const wrappedY = ((y % periodY) + periodY) % periodY;
  let value = Math.imul(wrappedX + seed * 17, 374761393) ^ Math.imul(wrappedY + seed * 31, 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
}

function periodicValueNoise(u: number, v: number, seed: number, periodX: number, periodY: number): number {
  const x = u * periodX;
  const y = v * periodY;
  const x0 = Math.floor(x);
  const y0 = Math.floor(y);
  const tx = smoothCurve(x - x0);
  const ty = smoothCurve(y - y0);
  const a = periodicHash(x0, y0, seed, periodX, periodY);
  const b = periodicHash(x0 + 1, y0, seed, periodX, periodY);
  const c = periodicHash(x0, y0 + 1, seed, periodX, periodY);
  const d = periodicHash(x0 + 1, y0 + 1, seed, periodX, periodY);
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, tx), THREE.MathUtils.lerp(c, d, tx), ty);
}

type SurfaceBand = {
  frequency: number;
  amplitude: number;
  stretchX: number;
  stretchY: number;
  ridge: boolean;
};

function surfaceBands(spec: SculptMaterialSpec): SurfaceBand[] {
  const source = Array.isArray(spec.surfaceFrequencyBands) ? spec.surfaceFrequencyBands : [];
  const parsed = source.flatMap((item: unknown) => {
    if (!item || typeof item !== 'object') return [];
    const band = item as Record<string, unknown>;
    const frequency = typeof band.frequency === 'number' ? band.frequency : 0;
    const amplitude = typeof band.amplitude === 'number' ? band.amplitude : 0;
    if (frequency <= 0 || amplitude <= 0) return [];
    const stretch = Array.isArray(band.stretch) ? band.stretch : [1, 1];
    const description = `${String(band.pattern ?? '')} ${String(band.role ?? '')}`.toLowerCase();
    return [{
      frequency,
      amplitude,
      stretchX: typeof stretch[0] === 'number' ? Math.max(0.1, stretch[0]) : 1,
      stretchY: typeof stretch[1] === 'number' ? Math.max(0.1, stretch[1]) : 1,
      ridge: /(ridge|groove|grain|fiber|striated|crack)/.test(description),
    }];
  });
  return parsed.length > 0 ? parsed : [
    { frequency: 2, amplitude: 0.42, stretchX: 1, stretchY: 1, ridge: false },
    { frequency: 12, amplitude: 0.22, stretchX: 1, stretchY: 1, ridge: false },
    { frequency: 56, amplitude: 0.08, stretchX: 1, stretchY: 1, ridge: false },
  ];
}

function sampleSurface(u: number, v: number, bands: SurfaceBand[], seed: number): number {
  let value = 0;
  let weight = 0;
  for (let index = 0; index < bands.length; index += 1) {
    const band = bands[index];
    const periodX = Math.max(1, Math.round(band.frequency * band.stretchX));
    const periodY = Math.max(1, Math.round(band.frequency * band.stretchY));
    let sample = periodicValueNoise(u, v, seed + index * 1013, periodX, periodY);
    if (band.ridge) sample = 1 - Math.abs(sample * 2 - 1);
    value += sample * band.amplitude;
    weight += band.amplitude;
  }
  return weight > 0 ? clamp01(value / weight) : 0.5;
}

function mixPalette(colors: [number, number, number][], value: number): [number, number, number] {
  if (colors.length === 1) return colors[0];
  const scaled = clamp01(value) * (colors.length - 1);
  const index = Math.min(colors.length - 2, Math.floor(scaled));
  const mix = scaled - index;
  const a = colors[index];
  const b = colors[index + 1];
  return [
    Math.round(THREE.MathUtils.lerp(a[0], b[0], mix)),
    Math.round(THREE.MathUtils.lerp(a[1], b[1], mix)),
    Math.round(THREE.MathUtils.lerp(a[2], b[2], mix)),
  ];
}

type ColorGradientStop = { offset: number; color: string };
type ColorGradientSpec = {
  type: 'linear' | 'radial';
  axis: [number, number];
  stops: ColorGradientStop[];
};

function parseRgba(value: string): [number, number, number] {
  const match = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(value);
  if (!match) return [138, 122, 95];
  return [clampAlbedoChannel(Number(match[1])), clampAlbedoChannel(Number(match[2])), clampAlbedoChannel(Number(match[3]))];
}

// Analytical per-pixel gradient sample. The extraction schema's colorGradient carries
// exact rgba(...) stop colors (see extract_part_color_recipe.py), so this samples the
// same trend directly in JS math rather than round-tripping through a Canvas 2D
// createLinearGradient/createRadialGradient object — same visual result, and it composes
// directly with the existing noise/height-correlated colorVariation blend below.
function sampleColorGradient(gradient: ColorGradientSpec, u: number, v: number): [number, number, number] {
  const stops = gradient.stops.length >= 2 ? gradient.stops : [{ offset: 0, color: 'rgba(138,122,95,1)' }, { offset: 1, color: 'rgba(138,122,95,1)' }];
  let t: number;
  if (gradient.type === 'radial') {
    const [cx, cy] = gradient.axis;
    const dx = u - cx;
    const dy = v - cy;
    const maxRadius = Math.max(0.001, Math.hypot(Math.max(cx, 1 - cx), Math.max(cy, 1 - cy)));
    t = clamp01(Math.hypot(dx, dy) / maxRadius);
  } else {
    const [ax, ay] = gradient.axis;
    const projection = (u - 0.5) * ax + (v - 0.5) * ay;
    const maxProjection = 0.5 * (Math.abs(ax) + Math.abs(ay)) || 0.5;
    t = clamp01(projection / maxProjection + 0.5);
  }
  const scaled = t * (stops.length - 1);
  const index = Math.min(stops.length - 2, Math.max(0, Math.floor(scaled)));
  const mix = scaled - index;
  const a = parseRgba(stops[index].color);
  const b = parseRgba(stops[index + 1].color);
  return [
    THREE.MathUtils.lerp(a[0], b[0], mix),
    THREE.MathUtils.lerp(a[1], b[1], mix),
    THREE.MathUtils.lerp(a[2], b[2], mix),
  ];
}

function writePixel(data: Uint8ClampedArray, offset: number, red: number, green: number, blue: number): void {
  data[offset] = Math.max(0, Math.min(255, Math.round(red)));
  data[offset + 1] = Math.max(0, Math.min(255, Math.round(green)));
  data[offset + 2] = Math.max(0, Math.min(255, Math.round(blue)));
  data[offset + 3] = 255;
}

function makeCanvas(size: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  return canvas;
}

function createMapTexture(
  canvas: HTMLCanvasElement,
  colorSpace: THREE.ColorSpace,
  spec: SculptMaterialSpec,
  options: ProceduralModelOptions,
): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  const projection = spec.textureProjection && typeof spec.textureProjection === 'object' ? spec.textureProjection : {};
  const repeat = Array.isArray(projection.repeat) ? projection.repeat : [2, 2];
  texture.colorSpace = colorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(
    typeof repeat[0] === 'number' ? repeat[0] : 2,
    typeof repeat[1] === 'number' ? repeat[1] : 2,
  );
  texture.anisotropy = Math.max(1, Math.round(options.textureAnisotropy ?? projection.anisotropy ?? 8));
  texture.needsUpdate = true;
  return texture;
}

type ProceduralTextureSet = {
  albedo: THREE.Texture;
  roughness: THREE.Texture;
  height: THREE.Texture;
  normal: THREE.Texture;
  ao: THREE.Texture;
  source: 'reference-pixel-extraction' | 'procedural';
};

function referenceMapUrl(spec: SculptMaterialSpec, channel: string): string | null {
  const reference = spec.referencePbr;
  if (!reference || typeof reference !== 'object') return null;
  if (reference.usable === false) return null;
  const confidence = typeof reference.confidence === 'number'
    ? reference.confidence
    : (typeof reference.estimatedFidelity === 'number' ? reference.estimatedFidelity : 0);
  const threshold = typeof reference.targetThreshold === 'number' ? reference.targetThreshold : 0.7;
  if (confidence < threshold) return null;
  const maps = reference.maps;
  if (!maps || typeof maps !== 'object') return null;
  const map = (maps as Record<string, unknown>)[channel];
  if (!map || typeof map !== 'object') return null;
  const record = map as Record<string, unknown>;
  const url = typeof record.url === 'string' && record.url.trim() ? record.url : record.path;
  return typeof url === 'string' && url.trim() ? url : null;
}

function createLoadedMapTexture(
  url: string,
  colorSpace: THREE.ColorSpace,
  spec: SculptMaterialSpec,
  options: ProceduralModelOptions,
): THREE.Texture {
  const texture = new THREE.TextureLoader().load(url);
  const projection = spec.textureProjection && typeof spec.textureProjection === 'object' ? spec.textureProjection : {};
  const repeat = Array.isArray(projection.repeat) ? projection.repeat : [1, 1];
  texture.colorSpace = colorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(
    typeof repeat[0] === 'number' ? repeat[0] : 1,
    typeof repeat[1] === 'number' ? repeat[1] : 1,
  );
  texture.anisotropy = Math.max(1, Math.round(options.textureAnisotropy ?? projection.anisotropy ?? 8));
  texture.needsUpdate = true;
  return texture;
}

function makeReferenceTextureSet(spec: SculptMaterialSpec, options: ProceduralModelOptions): ProceduralTextureSet | null {
  const albedo = referenceMapUrl(spec, 'albedo');
  const roughness = referenceMapUrl(spec, 'roughness');
  const height = referenceMapUrl(spec, 'height');
  const normal = referenceMapUrl(spec, 'normal');
  const ao = referenceMapUrl(spec, 'ao');
  if (!albedo || !roughness || !height || !normal || !ao) return null;
  return {
    albedo: createLoadedMapTexture(albedo, THREE.SRGBColorSpace, spec, options),
    roughness: createLoadedMapTexture(roughness, THREE.NoColorSpace, spec, options),
    height: createLoadedMapTexture(height, THREE.NoColorSpace, spec, options),
    normal: createLoadedMapTexture(normal, THREE.NoColorSpace, spec, options),
    ao: createLoadedMapTexture(ao, THREE.NoColorSpace, spec, options),
    source: 'reference-pixel-extraction',
  };
}

function makeProceduralTextureSet(
  id: string,
  spec: SculptMaterialSpec,
  options: ProceduralModelOptions,
): ProceduralTextureSet | null {
  if (typeof document === 'undefined') return null;
  const qualityFirst = (options.qualityPriority ?? 'reference-fidelity') === 'reference-fidelity';
  const requested = options.textureSize ?? spec.textureResolution;
  const requestedSize = typeof requested === 'number' && Number.isFinite(requested)
    ? requested
    : (qualityFirst ? 1024 : 512);
  const size = Math.max(256, Math.min(2048, 2 ** Math.round(Math.log2(requestedSize))));
  const canvases = {
    albedo: makeCanvas(size),
    roughness: makeCanvas(size),
    height: makeCanvas(size),
    normal: makeCanvas(size),
    ao: makeCanvas(size),
  };
  const contexts = {
    albedo: canvases.albedo.getContext('2d'),
    roughness: canvases.roughness.getContext('2d'),
    height: canvases.height.getContext('2d'),
    normal: canvases.normal.getContext('2d'),
    ao: canvases.ao.getContext('2d'),
  };
  if (!contexts.albedo || !contexts.roughness || !contexts.height || !contexts.normal || !contexts.ao) return null;
  const images = {
    albedo: contexts.albedo.createImageData(size, size),
    roughness: contexts.roughness.createImageData(size, size),
    height: contexts.height.createImageData(size, size),
    normal: contexts.normal.createImageData(size, size),
    ao: contexts.ao.createImageData(size, size),
  };
  const seed = hashString(id);
  const bands = surfaceBands(spec);
  const heightField = new Float32Array(size * size);
  const roughnessField = new Float32Array(size * size);
  const palette = materialPalette(spec);
  const fallback = typeof spec.baseColor === 'string' ? spec.baseColor : '#8A7A5F';
  const colors = (palette.length >= 2 ? palette : [fallback, '#6E614B', '#A08F70']).map(hexToRgb);
  const baseRoughness = clamp01(readLayerNumber(spec.roughness, ['base'], 0.76));
  const roughnessVariation = clamp01(readLayerNumber(spec.roughness, ['variation'], 0.18));
  const colorAmplitude = clamp01(readLayerNumber(spec.colorVariation, ['amplitude', 'variation'], 0.18));
  const heightCorrelation = clamp01(readLayerNumber(spec.colorVariation, ['heightCorrelation'], 0.3));
  const colorGradient: ColorGradientSpec | undefined = spec.colorGradient;
  for (let y = 0; y < size; y += 1) {
    const v = y / size;
    for (let x = 0; x < size; x += 1) {
      const u = x / size;
      const index = y * size + x;
      const height = sampleSurface(u, v, bands, seed + 101);
      const roughNoise = sampleSurface(u, v, bands, seed + 7001);
      const colorNoise = sampleSurface(u, v, bands, seed + 15013);
      heightField[index] = height;
      roughnessField[index] = clamp01(baseRoughness + (roughNoise - 0.5) * roughnessVariation * 2);
      let color: [number, number, number];
      if (colorGradient) {
        // Evidence-derived spatial gradient (Plan 1.3 Workstream C) takes priority
        // over the noise-based palette blend below — it is a measured trend, not a guess.
        color = sampleColorGradient(colorGradient, u, v);
      } else {
        const paletteValue = clamp01(
          0.5 + (colorNoise - 0.5) * colorAmplitude * 2 + (height - 0.5) * heightCorrelation
        );
        color = mixPalette(colors, paletteValue);
      }
      writePixel(images.albedo.data, index * 4, color[0], color[1], color[2]);
    }
  }
  const normalStrength = Math.max(0.05, readLayerNumber(spec.normal, ['strength', 'amplitude'], 0.35));
  const aoStrength = clamp01(readLayerNumber(spec.ambientOcclusion, ['cavityStrength', 'strength'], 0.35));
  for (let y = 0; y < size; y += 1) {
    const up = ((y - 1 + size) % size) * size;
    const down = ((y + 1) % size) * size;
    for (let x = 0; x < size; x += 1) {
      const left = (x - 1 + size) % size;
      const right = (x + 1) % size;
      const index = y * size + x;
      const center = heightField[index];
      const dx = (heightField[y * size + right] - heightField[y * size + left]) * normalStrength * 6;
      const dy = (heightField[down + x] - heightField[up + x]) * normalStrength * 6;
      const inverseLength = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const normalX = -dx * inverseLength;
      const normalY = -dy * inverseLength;
      const normalZ = inverseLength;
      const neighborAverage = (
        heightField[y * size + left] + heightField[y * size + right]
        + heightField[up + x] + heightField[down + x]
      ) * 0.25;
      const cavity = Math.max(0, neighborAverage - center);
      const ao = clamp01(1 - aoStrength * (cavity * 12 + (1 - center) * 0.16));
      const offset = index * 4;
      const heightByte = center * 255;
      const roughnessByte = roughnessField[index] * 255;
      writePixel(images.height.data, offset, heightByte, heightByte, heightByte);
      writePixel(images.roughness.data, offset, roughnessByte, roughnessByte, roughnessByte);
      writePixel(
        images.normal.data, offset,
        (normalX * 0.5 + 0.5) * 255,
        (normalY * 0.5 + 0.5) * 255,
        (normalZ * 0.5 + 0.5) * 255,
      );
      writePixel(images.ao.data, offset, ao * 255, ao * 255, ao * 255);
    }
  }
  contexts.albedo.putImageData(images.albedo, 0, 0);
  contexts.roughness.putImageData(images.roughness, 0, 0);
  contexts.height.putImageData(images.height, 0, 0);
  contexts.normal.putImageData(images.normal, 0, 0);
  contexts.ao.putImageData(images.ao, 0, 0);
  return {
    albedo: createMapTexture(canvases.albedo, THREE.SRGBColorSpace, spec, options),
    roughness: createMapTexture(canvases.roughness, THREE.NoColorSpace, spec, options),
    height: createMapTexture(canvases.height, THREE.NoColorSpace, spec, options),
    normal: createMapTexture(canvases.normal, THREE.NoColorSpace, spec, options),
    ao: createMapTexture(canvases.ao, THREE.NoColorSpace, spec, options),
    source: 'procedural',
  };
}

function createSculptMaterial(id: string, spec: SculptMaterialSpec, options: ProceduralModelOptions, denseComponent = false): THREE.MeshPhysicalMaterial {
  // A material that declares -- with evidence -- that its subject carries no texture
  // detail gets NO texture set. Synthesising one anyway is not a harmless default: the
  // branch below then forces color to white and roughness to 1 and reads both from the
  // generated maps, so the authored albedo and the reference-derived roughness are both
  // discarded, and the model gains mottling the reference does not have. Measured on the
  // tuxedo cat, whose black fur rendered as speckled grey-and-white from a palette that
  // only ever described two flat regions.
  const textureless = (spec.textureless as { declared?: boolean } | undefined)?.declared === true;
  const textures = textureless
    ? null
    : makeReferenceTextureSet(spec, options) ?? makeProceduralTextureSet(id, spec, options);
  const material = new THREE.MeshPhysicalMaterial({
    color: textures ? 0xffffff : clampedAlbedoColor(spec),
    roughness: textures ? 1 : clamp01(readLayerNumber(spec.roughness, ['base'], 0.76)),
    metalness: clampPbrMetalness(readLayerNumber(spec.metalness, ['base'], 0.0)),
    clearcoat: clamp01(readLayerNumber(spec.clearcoat, ['base', 'amount'], 0)),
    clearcoatRoughness: clamp01(readLayerNumber(spec.clearcoatRoughness, ['base'], 0.25)),
    transmission: clamp01(readLayerNumber(spec.transmission, ['base', 'amount'], 0)),
    ior: clampPbrIor(readLayerNumber(spec.ior, ['base', 'value'], 1.5)),
    thickness: Math.max(0, readLayerNumber(spec.thickness, ['base', 'amount'], 0)),
    attenuationDistance: Math.max(0.001, readLayerNumber(spec.attenuationDistance, ['base', 'value'], Infinity)),
    attenuationColor: new THREE.Color(typeof spec.attenuationColor === 'string' ? spec.attenuationColor : '#ffffff'),
    sheen: clamp01(readLayerNumber(spec.sheen, ['base', 'amount'], 0)),
    sheenColor: new THREE.Color(typeof spec.sheenColor === 'string' ? spec.sheenColor : '#ffffff'),
    sheenRoughness: clamp01(readLayerNumber(spec.sheenRoughness, ['base'], 1.0)),
    iridescence: clamp01(readLayerNumber(spec.iridescence, ['base', 'amount'], 0)),
    iridescenceIOR: clampPbrIor(readLayerNumber(spec.iridescenceIOR, ['base', 'value'], 1.3)),
    anisotropy: clamp01(readLayerNumber(spec.anisotropy, ['base', 'amount'], 0)),
    anisotropyRotation: readLayerNumber(spec.anisotropy, ['rotation'], 0),
    specularIntensity: clampPbrF0(readLayerNumber(spec.specularF0 ?? spec.f0 ?? spec.specularIntensity, ['base', 'value'], 1.0)),
    specularColor: new THREE.Color(typeof spec.specularColor === 'string' ? spec.specularColor : '#ffffff'),
    emissive: new THREE.Color(typeof spec.emissive === 'string' ? spec.emissive : '#000000'),
    emissiveIntensity: Math.max(0, readLayerNumber(spec.emissiveIntensity, ['base'], 1.0)),
    opacity: clamp01(readLayerNumber(spec.opacity, ['base'], 1)),
    transparent: readLayerNumber(spec.transmission, ['base', 'amount'], 0) > 0 || readLayerNumber(spec.opacity, ['base'], 1) < 1,
    alphaTest: Math.max(0, readLayerNumber(spec.alpha, ['cutoff', 'alphaTest'], 0)),
    wireframe: options.wireframe ?? false,
    side: spec.doubleSided === true ? THREE.DoubleSide : THREE.FrontSide,
    flatShading: spec.flatShading === true,
  });
  if (textures) {
    material.map = textures.albedo;
    material.roughnessMap = textures.roughness;
    material.normalMap = textures.normal;
    material.normalScale.setScalar(Math.max(0.05, readLayerNumber(spec.normal, ['strength', 'amplitude'], 0.35)));
    material.aoMap = textures.ao;
    material.aoMap.channel = 0;
    material.aoMapIntensity = readLayerNumber(spec.ambientOcclusion, ['cavityStrength', 'strength'], 0.35);
    const denseMesh = denseComponent || spec.denseMesh === true || spec.geometryDensity === 'dense' || spec.topologyClass === 'dense';
    const bumpScale = Math.max(0, readLayerNumber(spec.bump, ['amplitude', 'strength'], 0));
    const effectiveBumpScale = denseMesh ? Math.max(0.05, bumpScale) : bumpScale;
    if (effectiveBumpScale > 0) {
      material.bumpMap = textures.height;
      material.bumpScale = effectiveBumpScale;
    }
    const displacementScale = Math.max(0, readLayerNumber(spec.displacement, ['amplitude', 'strength'], 0));
    const effectiveDisplacementScale = denseMesh ? Math.max(0.005, displacementScale) : displacementScale;
    if (effectiveDisplacementScale > 0) {
      material.displacementMap = textures.height;
      material.displacementScale = effectiveDisplacementScale;
      material.displacementBias = -effectiveDisplacementScale * 0.5;
    }
  }
  material.envMapIntensity = readLayerNumber(spec, ['envMapIntensity'], 0.8);
  material.userData.sculptMaterial = spec;
  material.userData.proceduralMapsIndependent = true;
  material.userData.pbrConstraints = { albedoRange: [30, 240], binaryMetalness: true, f0Range: [0.02, 1], iorRange: [1, 2.5] };
  material.userData.pbrTextureSource = textures?.source ?? 'flat-fallback';
  material.userData.referencePbr = spec.referencePbr ?? null;
  material.userData.referenceMaterialId = spec.referenceMaterialId ?? spec.materialReference?.profileId ?? null;
  material.userData.materialEvidence = spec.materialEvidence ?? null;
  material.userData.validationViews = spec.materialReference?.validationViews ?? [];
  material.needsUpdate = true;
  return material;
}

type AttachmentEndpoint = {
  start: THREE.Vector3;
  midpoint: THREE.Vector3;
  quaternion: THREE.Quaternion;
  length: number;
  baseRadius: number;
  endRadius: number;
};

function readVector3(value: unknown, fallback: [number, number, number]): THREE.Vector3 {
  if (Array.isArray(value) && value.length === 3 && value.every((item) => typeof item === 'number')) {
    return new THREE.Vector3(value[0], value[1], value[2]);
  }
  return new THREE.Vector3(fallback[0], fallback[1], fallback[2]);
}

function readNumber(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function makeAttachmentEndpoint(attachment: unknown): AttachmentEndpoint | null {
  if (!attachment || typeof attachment !== 'object') return null;
  const record = attachment as Record<string, unknown>;
  const start = readVector3(record.localStart, [0, 0, 0]);
  const end = readVector3(record.localEnd, [0, 1, 0]);
  const delta = end.clone().sub(start);
  const length = delta.length();
  if (length <= 0.0001) return null;
  const direction = delta.clone().normalize();
  const quaternion = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction);
  const baseRadius = Math.max(0.005, readNumber(record.baseRadius, 0.06));
  const endRadius = Math.max(0.003, readNumber(record.endRadius, baseRadius * 0.55));
  return {
    start,
    midpoint: delta.multiplyScalar(0.5),
    quaternion,
    length,
    baseRadius,
    endRadius,
  };
}

// Generated from ObjectSculptSpec target: Mahabharata War Chariot
// Sculpt build pass: optimization-pass
// This factory is intentionally pass-gated. Finish browser screenshot review before unlocking deeper passes.
export function createMahabharataWarChariotModel(options: ProceduralModelOptions = {}): THREE.Group {
  const root = new THREE.Group();
  root.name = "Mahabharata War Chariot";
  root.userData.reconstructionEvidence = {"itemFamily": null, "subtype": null, "componentAdapter": null, "route": null, "exactnessTier": null, "referenceCamera": {"solved": false, "fovDegrees": 40.0, "aspect": 1.0, "orientation": {"yaw": 0.0, "pitch": 0.0, "roll": 0.0}, "positionHint": [0.0, 0.0, 3.0], "note": "For likeness work, solve the reference camera (forge/stage1_intake/solve_camera_pose.py) so the review render aligns with the photo and the reference can be projected. Confirm by overlay review."}, "approximationNotes": []};
  root.userData.materialPipeline = {};
  root.userData.materialReferenceRegistry = null;

  const materialMap: Record<string, THREE.Material> = {};
  materialMap["gold"] = createSculptMaterial(
    "gold",
    {"id": "gold", "name": "Polished gold", "type": "standard", "shaderModel": "MeshStandardMaterial / PBR approximation", "baseColor": "#D9A441", "color": "#D9A441", "albedo": {"dominant": "#D9A441", "secondary": ["#F5D27A", "#7A4E14"], "samplingNotes": "sampled from the reference painting, highlights/shadows excluded"}, "colorVariation": {"palette": ["#D9A441", "#F5D27A", "#7A4E14"], "pattern": "mottled", "amplitude": 0.06, "heightCorrelation": 0.2}, "textureResolution": 1024, "textureProjection": {"mode": "uv", "repeat": [2.0, 2.0], "anisotropy": 8, "texelDensityIntent": "Preserve stable world/object-scale detail; do not stretch micro detail with component scale."}, "surfaceFrequencyBands": [{"id": "macro", "frequency": 2.0, "amplitude": 0.42, "role": "broad color and height breakup"}, {"id": "meso", "frequency": 12.0, "amplitude": 0.22, "role": "ridges, pores, grain, dents, or equivalent visible relief"}, {"id": "micro", "frequency": 56.0, "amplitude": 0.08, "role": "highlight breakup visible under grazing light"}], "roughness": {"base": 0.32, "variation": 0.08, "map": "independent-procedural-field", "localResponse": "rougher in recesses"}, "metalness": {"base": 1.0, "variation": 0.0}, "normal": {"pattern": "derived-from-independent-height-field", "strength": 0.35, "scale": 24.0, "space": "tangent"}, "bump": {"pattern": "none", "amplitude": 0.0, "scale": 1.0}, "displacement": {"pattern": "none", "amplitude": 0.0, "scale": 1.0, "silhouetteAffects": false}, "ambientOcclusion": {"cavityStrength": 0.25, "contactShadowBias": 0.35, "notes": "Darken creases, seams, intersections, and recessed local features."}, "wear": {"edgeWear": 0.0, "scratches": [], "chips": []}, "dirt": {"amount": 0.0, "cavityBias": 0.0, "color": "#2F2A22"}, "localOverrides": [{"id": "gold-recess-darkening", "region": "cavities and undersides", "channel": "albedo", "effect": "darken 15%", "evidenceRefs": ["full-object"]}], "shaderNotes": ["Prefer MeshPhysicalMaterial when clearcoat, sheen, transmission, or thin-surface response is observed; otherwise use MeshStandardMaterial-compatible PBR channels.", "Generate albedo, roughness, height/normal, and AO independently; never alias albedo into roughness.", "Use normal/bump/displacement only when they map to observed surface relief.", "Use displacement geometry when the observed relief changes the close-up silhouette; texture-only relief is insufficient there."], "notes": "dominant metal of car, canopy, wheels", "referencePbr": {"version": "1.0", "sourceImage": "/home/claude/i2t/work/crops/gold.png", "extractor": "stage1_intake/extract_pbr_evidence.py", "method": "single-image pixel evidence with de-lighting estimate; not photogrammetry", "usable": true, "verdict": "pass", "confidence": 0.829, "estimatedFidelity": 0.829, "targetThreshold": 0.7, "hardLimit": "A single image cannot uniquely recover true albedo/roughness/normal/AO; maps are reference-derived estimates.", "maps": {"albedo": {"path": "/home/claude/i2t/work/pbr/gold/gold_albedo.png", "url": "gold_albedo.png", "channel": "albedo", "source": "reference-pixel-extraction"}, "roughness": {"path": "/home/claude/i2t/work/pbr/gold/gold_roughness.png", "url": "gold_roughness.png", "channel": "roughness", "source": "reference-pixel-extraction"}, "height": {"path": "/home/claude/i2t/work/pbr/gold/gold_height.png", "url": "gold_height.png", "channel": "height", "source": "reference-pixel-extraction"}, "normal": {"path": "/home/claude/i2t/work/pbr/gold/gold_normal.png", "url": "gold_normal.png", "channel": "normal", "source": "reference-pixel-extraction"}, "ao": {"path": "/home/claude/i2t/work/pbr/gold/gold_ao.png", "url": "gold_ao.png", "channel": "ao", "source": "reference-pixel-extraction"}}, "diagnostics": {"sourceWidth": 80, "sourceHeight": 40, "mapSize": 1024, "cropBBoxPixels": {"x": 0, "y": 0, "width": 80, "height": 40}, "mask": {"backgroundColor": "#AE9072", "backgroundNoise": 103.194, "transparentPixelFraction": 0.0, "foregroundCoverage": 0.9681}, "mapStats": {"valueRange": 0.5767, "heightP90Gradient": 0.068, "roughnessBase": 0.74, "roughnessVariation": 0.13, "normalStrength": 0.236, "blurRadius": 21}, "palette": ["#925F27", "#D6A660", "#B48345", "#F2C87F", "#724011"]}, "warnings": ["image is not clearly isolated from background; using most pixels as material evidence", "object/background separation is weak", "single-image inverse rendering cannot prove true physical PBR; confidence is capped"]}},
    options
  );
  materialMap["gold-dark"] = createSculptMaterial(
    "gold-dark",
    {"id": "gold-dark", "name": "Antique gold trim", "type": "standard", "shaderModel": "MeshStandardMaterial / PBR approximation", "baseColor": "#A8721E", "color": "#A8721E", "albedo": {"dominant": "#A8721E", "secondary": ["#C99030", "#5E3A0E"], "samplingNotes": "sampled from the reference painting, highlights/shadows excluded"}, "colorVariation": {"palette": ["#A8721E", "#C99030", "#5E3A0E"], "pattern": "mottled", "amplitude": 0.06, "heightCorrelation": 0.2}, "textureResolution": 1024, "textureProjection": {"mode": "uv", "repeat": [2.0, 2.0], "anisotropy": 8, "texelDensityIntent": "Preserve stable world/object-scale detail; do not stretch micro detail with component scale."}, "surfaceFrequencyBands": [{"id": "macro", "frequency": 2.0, "amplitude": 0.42, "role": "broad color and height breakup"}, {"id": "meso", "frequency": 12.0, "amplitude": 0.22, "role": "ridges, pores, grain, dents, or equivalent visible relief"}, {"id": "micro", "frequency": 56.0, "amplitude": 0.08, "role": "highlight breakup visible under grazing light"}], "roughness": {"base": 0.45, "variation": 0.08, "map": "independent-procedural-field", "localResponse": "rougher in recesses"}, "metalness": {"base": 1.0, "variation": 0.0}, "normal": {"pattern": "derived-from-independent-height-field", "strength": 0.35, "scale": 24.0, "space": "tangent"}, "bump": {"pattern": "none", "amplitude": 0.0, "scale": 1.0}, "displacement": {"pattern": "none", "amplitude": 0.0, "scale": 1.0, "silhouetteAffects": false}, "ambientOcclusion": {"cavityStrength": 0.25, "contactShadowBias": 0.35, "notes": "Darken creases, seams, intersections, and recessed local features."}, "wear": {"edgeWear": 0.0, "scratches": [], "chips": []}, "dirt": {"amount": 0.0, "cavityBias": 0.0, "color": "#2F2A22"}, "localOverrides": [{"id": "gold-dark-recess-darkening", "region": "cavities and undersides", "channel": "albedo", "effect": "darken 15%", "evidenceRefs": ["full-object"]}], "shaderNotes": ["Prefer MeshPhysicalMaterial when clearcoat, sheen, transmission, or thin-surface response is observed; otherwise use MeshStandardMaterial-compatible PBR channels.", "Generate albedo, roughness, height/normal, and AO independently; never alias albedo into roughness.", "Use normal/bump/displacement only when they map to observed surface relief.", "Use displacement geometry when the observed relief changes the close-up silhouette; texture-only relief is insufficient there."], "notes": "trims, spokes, embossed bands", "referencePbr": {"version": "1.0", "sourceImage": "/home/claude/i2t/work/crops/gold.png", "extractor": "stage1_intake/extract_pbr_evidence.py", "method": "single-image pixel evidence with de-lighting estimate; not photogrammetry", "usable": true, "verdict": "pass", "confidence": 0.829, "estimatedFidelity": 0.829, "targetThreshold": 0.7, "hardLimit": "A single image cannot uniquely recover true albedo/roughness/normal/AO; maps are reference-derived estimates.", "maps": {"albedo": {"path": "/home/claude/i2t/work/pbr/gold-dark/gold-dark_albedo.png", "url": "gold-dark_albedo.png", "channel": "albedo", "source": "reference-pixel-extraction"}, "roughness": {"path": "/home/claude/i2t/work/pbr/gold-dark/gold-dark_roughness.png", "url": "gold-dark_roughness.png", "channel": "roughness", "source": "reference-pixel-extraction"}, "height": {"path": "/home/claude/i2t/work/pbr/gold-dark/gold-dark_height.png", "url": "gold-dark_height.png", "channel": "height", "source": "reference-pixel-extraction"}, "normal": {"path": "/home/claude/i2t/work/pbr/gold-dark/gold-dark_normal.png", "url": "gold-dark_normal.png", "channel": "normal", "source": "reference-pixel-extraction"}, "ao": {"path": "/home/claude/i2t/work/pbr/gold-dark/gold-dark_ao.png", "url": "gold-dark_ao.png", "channel": "ao", "source": "reference-pixel-extraction"}}, "diagnostics": {"sourceWidth": 80, "sourceHeight": 40, "mapSize": 1024, "cropBBoxPixels": {"x": 0, "y": 0, "width": 80, "height": 40}, "mask": {"backgroundColor": "#AE9072", "backgroundNoise": 103.194, "transparentPixelFraction": 0.0, "foregroundCoverage": 0.9681}, "mapStats": {"valueRange": 0.5767, "heightP90Gradient": 0.068, "roughnessBase": 0.74, "roughnessVariation": 0.13, "normalStrength": 0.236, "blurRadius": 21}, "palette": ["#925F27", "#D6A660", "#B48345", "#F2C87F", "#724011"]}, "warnings": ["image is not clearly isolated from background; using most pixels as material evidence", "object/background separation is weak", "single-image inverse rendering cannot prove true physical PBR; confidence is capped"]}},
    options
  );
  materialMap["red-cloth"] = createSculptMaterial(
    "red-cloth",
    {"id": "red-cloth", "name": "Red-orange cloth", "type": "standard", "shaderModel": "MeshStandardMaterial / PBR approximation", "baseColor": "#C8401E", "color": "#C8401E", "albedo": {"dominant": "#C8401E", "secondary": ["#E86A2A", "#8A2410"], "samplingNotes": "sampled from the reference painting, highlights/shadows excluded"}, "colorVariation": {"palette": ["#C8401E", "#E86A2A", "#8A2410"], "pattern": "mottled", "amplitude": 0.06, "heightCorrelation": 0.2}, "textureResolution": 1024, "textureProjection": {"mode": "uv", "repeat": [2.0, 2.0], "anisotropy": 8, "texelDensityIntent": "Preserve stable world/object-scale detail; do not stretch micro detail with component scale."}, "surfaceFrequencyBands": [{"id": "macro", "frequency": 2.0, "amplitude": 0.42, "role": "broad color and height breakup"}, {"id": "meso", "frequency": 12.0, "amplitude": 0.22, "role": "ridges, pores, grain, dents, or equivalent visible relief"}, {"id": "micro", "frequency": 56.0, "amplitude": 0.08, "role": "highlight breakup visible under grazing light"}], "roughness": {"base": 0.82, "variation": 0.08, "map": "independent-procedural-field", "localResponse": "rougher in recesses"}, "metalness": {"base": 0.0, "variation": 0.0}, "normal": {"pattern": "derived-from-independent-height-field", "strength": 0.35, "scale": 24.0, "space": "tangent"}, "bump": {"pattern": "none", "amplitude": 0.0, "scale": 1.0}, "displacement": {"pattern": "none", "amplitude": 0.0, "scale": 1.0, "silhouetteAffects": false}, "ambientOcclusion": {"cavityStrength": 0.25, "contactShadowBias": 0.35, "notes": "Darken creases, seams, intersections, and recessed local features."}, "wear": {"edgeWear": 0.0, "scratches": [], "chips": []}, "dirt": {"amount": 0.0, "cavityBias": 0.0, "color": "#2F2A22"}, "localOverrides": [{"id": "red-cloth-recess-darkening", "region": "cavities and undersides", "channel": "albedo", "effect": "darken 15%", "evidenceRefs": ["full-object"]}], "shaderNotes": ["Prefer MeshPhysicalMaterial when clearcoat, sheen, transmission, or thin-surface response is observed; otherwise use MeshStandardMaterial-compatible PBR channels.", "Generate albedo, roughness, height/normal, and AO independently; never alias albedo into roughness.", "Use normal/bump/displacement only when they map to observed surface relief.", "Use displacement geometry when the observed relief changes the close-up silhouette; texture-only relief is insufficient there."], "notes": "drape and panel insets", "referencePbr": {"version": "1.0", "sourceImage": "/home/claude/i2t/work/crops/red.png", "extractor": "stage1_intake/extract_pbr_evidence.py", "method": "single-image pixel evidence with de-lighting estimate; not photogrammetry", "usable": true, "verdict": "pass", "confidence": 0.751, "estimatedFidelity": 0.751, "targetThreshold": 0.7, "hardLimit": "A single image cannot uniquely recover true albedo/roughness/normal/AO; maps are reference-derived estimates.", "maps": {"albedo": {"path": "/home/claude/i2t/work/pbr/red-cloth/red-cloth_albedo.png", "url": "red-cloth_albedo.png", "channel": "albedo", "source": "reference-pixel-extraction"}, "roughness": {"path": "/home/claude/i2t/work/pbr/red-cloth/red-cloth_roughness.png", "url": "red-cloth_roughness.png", "channel": "roughness", "source": "reference-pixel-extraction"}, "height": {"path": "/home/claude/i2t/work/pbr/red-cloth/red-cloth_height.png", "url": "red-cloth_height.png", "channel": "height", "source": "reference-pixel-extraction"}, "normal": {"path": "/home/claude/i2t/work/pbr/red-cloth/red-cloth_normal.png", "url": "red-cloth_normal.png", "channel": "normal", "source": "reference-pixel-extraction"}, "ao": {"path": "/home/claude/i2t/work/pbr/red-cloth/red-cloth_ao.png", "url": "red-cloth_ao.png", "channel": "ao", "source": "reference-pixel-extraction"}}, "diagnostics": {"sourceWidth": 24, "sourceHeight": 16, "mapSize": 1024, "cropBBoxPixels": {"x": 0, "y": 0, "width": 24, "height": 16}, "mask": {"backgroundColor": "#983E1E", "backgroundNoise": 52.583, "transparentPixelFraction": 0.0, "foregroundCoverage": 0.9896}, "mapStats": {"valueRange": 0.1431, "heightP90Gradient": 0.03281, "roughnessBase": 0.703, "roughnessVariation": 0.058, "normalStrength": 0.195, "blurRadius": 21}, "palette": ["#A43011", "#BD3C14", "#7B4036", "#AB472C", "#625D78"]}, "warnings": ["image is not clearly isolated from background; using most pixels as material evidence", "object/background separation is weak", "single-image inverse rendering cannot prove true physical PBR; confidence is capped", "low value range weakens height/roughness inference"]}},
    options
  );
  materialMap["saffron"] = createSculptMaterial(
    "saffron",
    {"id": "saffron", "name": "Saffron pennant cloth", "type": "standard", "shaderModel": "MeshStandardMaterial / PBR approximation", "baseColor": "#E8662A", "color": "#E8662A", "albedo": {"dominant": "#E8662A", "secondary": ["#F08A3A", "#B4441A"], "samplingNotes": "sampled from the reference painting, highlights/shadows excluded"}, "colorVariation": {"palette": ["#E8662A", "#F08A3A", "#B4441A"], "pattern": "mottled", "amplitude": 0.06, "heightCorrelation": 0.2}, "textureResolution": 1024, "textureProjection": {"mode": "uv", "repeat": [2.0, 2.0], "anisotropy": 8, "texelDensityIntent": "Preserve stable world/object-scale detail; do not stretch micro detail with component scale."}, "surfaceFrequencyBands": [{"id": "macro", "frequency": 2.0, "amplitude": 0.42, "role": "broad color and height breakup"}, {"id": "meso", "frequency": 12.0, "amplitude": 0.22, "role": "ridges, pores, grain, dents, or equivalent visible relief"}, {"id": "micro", "frequency": 56.0, "amplitude": 0.08, "role": "highlight breakup visible under grazing light"}], "roughness": {"base": 0.8, "variation": 0.08, "map": "independent-procedural-field", "localResponse": "rougher in recesses"}, "metalness": {"base": 0.0, "variation": 0.0}, "normal": {"pattern": "derived-from-independent-height-field", "strength": 0.35, "scale": 24.0, "space": "tangent"}, "bump": {"pattern": "none", "amplitude": 0.0, "scale": 1.0}, "displacement": {"pattern": "none", "amplitude": 0.0, "scale": 1.0, "silhouetteAffects": false}, "ambientOcclusion": {"cavityStrength": 0.25, "contactShadowBias": 0.35, "notes": "Darken creases, seams, intersections, and recessed local features."}, "wear": {"edgeWear": 0.0, "scratches": [], "chips": []}, "dirt": {"amount": 0.0, "cavityBias": 0.0, "color": "#2F2A22"}, "localOverrides": [{"id": "saffron-recess-darkening", "region": "cavities and undersides", "channel": "albedo", "effect": "darken 15%", "evidenceRefs": ["full-object"]}], "shaderNotes": ["Prefer MeshPhysicalMaterial when clearcoat, sheen, transmission, or thin-surface response is observed; otherwise use MeshStandardMaterial-compatible PBR channels.", "Generate albedo, roughness, height/normal, and AO independently; never alias albedo into roughness.", "Use normal/bump/displacement only when they map to observed surface relief.", "Use displacement geometry when the observed relief changes the close-up silhouette; texture-only relief is insufficient there."], "notes": "swallow-tail pennant", "referencePbr": {"version": "1.0", "sourceImage": "/home/claude/i2t/work/crops/saffron.png", "extractor": "stage1_intake/extract_pbr_evidence.py", "method": "single-image pixel evidence with de-lighting estimate; not photogrammetry", "usable": true, "verdict": "pass", "confidence": 0.751, "estimatedFidelity": 0.751, "targetThreshold": 0.7, "hardLimit": "A single image cannot uniquely recover true albedo/roughness/normal/AO; maps are reference-derived estimates.", "maps": {"albedo": {"path": "/home/claude/i2t/work/pbr/saffron/saffron_albedo.png", "url": "saffron_albedo.png", "channel": "albedo", "source": "reference-pixel-extraction"}, "roughness": {"path": "/home/claude/i2t/work/pbr/saffron/saffron_roughness.png", "url": "saffron_roughness.png", "channel": "roughness", "source": "reference-pixel-extraction"}, "height": {"path": "/home/claude/i2t/work/pbr/saffron/saffron_height.png", "url": "saffron_height.png", "channel": "height", "source": "reference-pixel-extraction"}, "normal": {"path": "/home/claude/i2t/work/pbr/saffron/saffron_normal.png", "url": "saffron_normal.png", "channel": "normal", "source": "reference-pixel-extraction"}, "ao": {"path": "/home/claude/i2t/work/pbr/saffron/saffron_ao.png", "url": "saffron_ao.png", "channel": "ao", "source": "reference-pixel-extraction"}}, "diagnostics": {"sourceWidth": 28, "sourceHeight": 18, "mapSize": 1024, "cropBBoxPixels": {"x": 0, "y": 0, "width": 28, "height": 18}, "mask": {"backgroundColor": "#B33516", "backgroundNoise": 36.674, "transparentPixelFraction": 0.0, "foregroundCoverage": 1.0}, "mapStats": {"valueRange": 0.1646, "heightP90Gradient": 0.02511, "roughnessBase": 0.699, "roughnessVariation": 0.05, "normalStrength": 0.186, "blurRadius": 21}, "palette": ["#B83713", "#A92E0D", "#CB4919", "#882817", "#9A341E"]}, "warnings": ["image is not clearly isolated from background; using most pixels as material evidence", "object/background separation is weak", "single-image inverse rendering cannot prove true physical PBR; confidence is capped", "low value range weakens height/roughness inference"]}},
    options
  );
  materialMap["ivory"] = createSculptMaterial(
    "ivory",
    {"id": "ivory", "name": "Ivory yak-tail plume", "type": "standard", "shaderModel": "MeshStandardMaterial / PBR approximation", "baseColor": "#F2EDE4", "color": "#F2EDE4", "albedo": {"dominant": "#F2EDE4", "secondary": ["#FFFFFF", "#CFC6B6"], "samplingNotes": "sampled from the reference painting, highlights/shadows excluded"}, "colorVariation": {"palette": ["#F2EDE4", "#FFFFFF", "#CFC6B6"], "pattern": "mottled", "amplitude": 0.06, "heightCorrelation": 0.2}, "textureResolution": 1024, "textureProjection": {"mode": "uv", "repeat": [2.0, 2.0], "anisotropy": 8, "texelDensityIntent": "Preserve stable world/object-scale detail; do not stretch micro detail with component scale."}, "surfaceFrequencyBands": [{"id": "macro", "frequency": 2.0, "amplitude": 0.42, "role": "broad color and height breakup"}, {"id": "meso", "frequency": 12.0, "amplitude": 0.22, "role": "ridges, pores, grain, dents, or equivalent visible relief"}, {"id": "micro", "frequency": 56.0, "amplitude": 0.08, "role": "highlight breakup visible under grazing light"}], "roughness": {"base": 0.9, "variation": 0.08, "map": "independent-procedural-field", "localResponse": "rougher in recesses"}, "metalness": {"base": 0.0, "variation": 0.0}, "normal": {"pattern": "derived-from-independent-height-field", "strength": 0.35, "scale": 24.0, "space": "tangent"}, "bump": {"pattern": "none", "amplitude": 0.0, "scale": 1.0}, "displacement": {"pattern": "none", "amplitude": 0.0, "scale": 1.0, "silhouetteAffects": false}, "ambientOcclusion": {"cavityStrength": 0.25, "contactShadowBias": 0.35, "notes": "Darken creases, seams, intersections, and recessed local features."}, "wear": {"edgeWear": 0.0, "scratches": [], "chips": []}, "dirt": {"amount": 0.0, "cavityBias": 0.0, "color": "#2F2A22"}, "localOverrides": [{"id": "ivory-recess-darkening", "region": "cavities and undersides", "channel": "albedo", "effect": "darken 15%", "evidenceRefs": ["full-object"]}], "shaderNotes": ["Prefer MeshPhysicalMaterial when clearcoat, sheen, transmission, or thin-surface response is observed; otherwise use MeshStandardMaterial-compatible PBR channels.", "Generate albedo, roughness, height/normal, and AO independently; never alias albedo into roughness.", "Use normal/bump/displacement only when they map to observed surface relief.", "Use displacement geometry when the observed relief changes the close-up silhouette; texture-only relief is insufficient there."], "notes": "chamara plume", "referencePbr": {"version": "1.0", "sourceImage": "/home/claude/i2t/work/crops/ivory.png", "extractor": "stage1_intake/extract_pbr_evidence.py", "method": "single-image pixel evidence with de-lighting estimate; not photogrammetry", "usable": true, "verdict": "pass", "confidence": 0.86, "estimatedFidelity": 0.86, "targetThreshold": 0.7, "hardLimit": "A single image cannot uniquely recover true albedo/roughness/normal/AO; maps are reference-derived estimates.", "maps": {"albedo": {"path": "/home/claude/i2t/work/pbr/ivory/ivory_albedo.png", "url": "ivory_albedo.png", "channel": "albedo", "source": "reference-pixel-extraction"}, "roughness": {"path": "/home/claude/i2t/work/pbr/ivory/ivory_roughness.png", "url": "ivory_roughness.png", "channel": "roughness", "source": "reference-pixel-extraction"}, "height": {"path": "/home/claude/i2t/work/pbr/ivory/ivory_height.png", "url": "ivory_height.png", "channel": "height", "source": "reference-pixel-extraction"}, "normal": {"path": "/home/claude/i2t/work/pbr/ivory/ivory_normal.png", "url": "ivory_normal.png", "channel": "normal", "source": "reference-pixel-extraction"}, "ao": {"path": "/home/claude/i2t/work/pbr/ivory/ivory_ao.png", "url": "ivory_ao.png", "channel": "ao", "source": "reference-pixel-extraction"}}, "diagnostics": {"sourceWidth": 20, "sourceHeight": 20, "mapSize": 1024, "cropBBoxPixels": {"x": 0, "y": 0, "width": 20, "height": 20}, "mask": {"backgroundColor": "#C5B19D", "backgroundNoise": 77.589, "transparentPixelFraction": 0.0, "foregroundCoverage": 0.73}, "mapStats": {"valueRange": 0.7092, "heightP90Gradient": 0.03484, "roughnessBase": 0.7, "roughnessVariation": 0.069, "normalStrength": 0.197, "blurRadius": 21}, "palette": ["#C8B195", "#AA9178", "#563921", "#F1DBBC", "#896B4D"]}, "warnings": ["single-image inverse rendering cannot prove true physical PBR; confidence is capped"]}},
    options
  );
  materialMap["pearl"] = createSculptMaterial(
    "pearl",
    {"id": "pearl", "name": "Pearl beads", "type": "standard", "shaderModel": "MeshStandardMaterial / PBR approximation", "baseColor": "#F4EFE2", "color": "#F4EFE2", "albedo": {"dominant": "#F4EFE2", "secondary": ["#FFFFFF", "#D8CFBC"], "samplingNotes": "sampled from the reference painting, highlights/shadows excluded"}, "colorVariation": {"palette": ["#F4EFE2", "#FFFFFF", "#D8CFBC"], "pattern": "mottled", "amplitude": 0.06, "heightCorrelation": 0.2}, "textureResolution": 1024, "textureProjection": {"mode": "uv", "repeat": [2.0, 2.0], "anisotropy": 8, "texelDensityIntent": "Preserve stable world/object-scale detail; do not stretch micro detail with component scale."}, "surfaceFrequencyBands": [{"id": "macro", "frequency": 2.0, "amplitude": 0.42, "role": "broad color and height breakup"}, {"id": "meso", "frequency": 12.0, "amplitude": 0.22, "role": "ridges, pores, grain, dents, or equivalent visible relief"}, {"id": "micro", "frequency": 56.0, "amplitude": 0.08, "role": "highlight breakup visible under grazing light"}], "roughness": {"base": 0.35, "variation": 0.08, "map": "independent-procedural-field", "localResponse": "rougher in recesses"}, "metalness": {"base": 0.0, "variation": 0.0}, "normal": {"pattern": "derived-from-independent-height-field", "strength": 0.35, "scale": 24.0, "space": "tangent"}, "bump": {"pattern": "none", "amplitude": 0.0, "scale": 1.0}, "displacement": {"pattern": "none", "amplitude": 0.0, "scale": 1.0, "silhouetteAffects": false}, "ambientOcclusion": {"cavityStrength": 0.25, "contactShadowBias": 0.35, "notes": "Darken creases, seams, intersections, and recessed local features."}, "wear": {"edgeWear": 0.0, "scratches": [], "chips": []}, "dirt": {"amount": 0.0, "cavityBias": 0.0, "color": "#2F2A22"}, "localOverrides": [{"id": "pearl-recess-darkening", "region": "cavities and undersides", "channel": "albedo", "effect": "darken 15%", "evidenceRefs": ["full-object"]}], "shaderNotes": ["Prefer MeshPhysicalMaterial when clearcoat, sheen, transmission, or thin-surface response is observed; otherwise use MeshStandardMaterial-compatible PBR channels.", "Generate albedo, roughness, height/normal, and AO independently; never alias albedo into roughness.", "Use normal/bump/displacement only when they map to observed surface relief.", "Use displacement geometry when the observed relief changes the close-up silhouette; texture-only relief is insufficient there."], "notes": "rim bead row", "referencePbr": {"version": "1.0", "sourceImage": "/home/claude/i2t/work/crops/ivory.png", "extractor": "stage1_intake/extract_pbr_evidence.py", "method": "single-image pixel evidence with de-lighting estimate; not photogrammetry", "usable": true, "verdict": "pass", "confidence": 0.86, "estimatedFidelity": 0.86, "targetThreshold": 0.7, "hardLimit": "A single image cannot uniquely recover true albedo/roughness/normal/AO; maps are reference-derived estimates.", "maps": {"albedo": {"path": "/home/claude/i2t/work/pbr/pearl/pearl_albedo.png", "url": "pearl_albedo.png", "channel": "albedo", "source": "reference-pixel-extraction"}, "roughness": {"path": "/home/claude/i2t/work/pbr/pearl/pearl_roughness.png", "url": "pearl_roughness.png", "channel": "roughness", "source": "reference-pixel-extraction"}, "height": {"path": "/home/claude/i2t/work/pbr/pearl/pearl_height.png", "url": "pearl_height.png", "channel": "height", "source": "reference-pixel-extraction"}, "normal": {"path": "/home/claude/i2t/work/pbr/pearl/pearl_normal.png", "url": "pearl_normal.png", "channel": "normal", "source": "reference-pixel-extraction"}, "ao": {"path": "/home/claude/i2t/work/pbr/pearl/pearl_ao.png", "url": "pearl_ao.png", "channel": "ao", "source": "reference-pixel-extraction"}}, "diagnostics": {"sourceWidth": 20, "sourceHeight": 20, "mapSize": 1024, "cropBBoxPixels": {"x": 0, "y": 0, "width": 20, "height": 20}, "mask": {"backgroundColor": "#C5B19D", "backgroundNoise": 77.589, "transparentPixelFraction": 0.0, "foregroundCoverage": 0.73}, "mapStats": {"valueRange": 0.7092, "heightP90Gradient": 0.03484, "roughnessBase": 0.7, "roughnessVariation": 0.069, "normalStrength": 0.197, "blurRadius": 21}, "palette": ["#C8B195", "#AA9178", "#563921", "#F1DBBC", "#896B4D"]}, "warnings": ["single-image inverse rendering cannot prove true physical PBR; confidence is capped"]}},
    options
  );

  const nodes: Record<string, THREE.Object3D> = { root };
  const meshes: Record<string, THREE.Mesh> = {};
  const sockets: Record<string, THREE.Object3D> = {};
  const colliders: Record<string, unknown> = {};
  const destructionGroups: Record<string, THREE.Object3D[]> = {};

  const endpoint_root_0 = makeAttachmentEndpoint(null);
  const node_root_0 = new THREE.Group();
  node_root_0.name = "Car deck__pivot";
  node_root_0.scale.set(1, 1, 1);
  if (endpoint_root_0) {
    node_root_0.position.copy(endpoint_root_0.start);
    node_root_0.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_root_0.position.set(0.0, 0.0, 0.0);
    node_root_0.rotation.set(0.0, 0.0, 0.0);
  }
  node_root_0.userData.sculptComponent = {"id": "root", "name": "Car deck", "level": "macro", "role": "root", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Car deck: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": null, "attachment": null, "dimensions": {"width": 1.5, "height": 0.16, "depth": 2.0, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "root", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_root_0.userData.actionProfile = {"animationRole": "root", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_root_0);
  nodes["root"] = node_root_0;
  const mesh_root_0Geometry = endpoint_root_0
    ? new THREE.CylinderGeometry(endpoint_root_0.endRadius, endpoint_root_0.baseRadius, endpoint_root_0.length, 16, 6)
    : new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
  if (!endpoint_root_0) {
    mesh_root_0Geometry.scale(1.5, 0.16, 2.0);
  }
  const mesh_root_0 = new THREE.Mesh(
    mesh_root_0Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_root_0.name = "Car deck";
  if (endpoint_root_0) {
    mesh_root_0.position.copy(endpoint_root_0.midpoint);
    mesh_root_0.quaternion.copy(endpoint_root_0.quaternion);
  }
  mesh_root_0.castShadow = options.castShadow ?? true;
  mesh_root_0.receiveShadow = options.receiveShadow ?? true;
  mesh_root_0.userData.sculptComponent = {"id": "root", "name": "Car deck", "level": "macro", "role": "root", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Car deck: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": null, "attachment": null, "dimensions": {"width": 1.5, "height": 0.16, "depth": 2.0, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "root", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_root_0.add(mesh_root_0);
  meshes["root"] = mesh_root_0;
  colliders["root"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_root_0);

  const endpoint_panel_l_1 = makeAttachmentEndpoint(null);
  const node_panel_l_1 = new THREE.Group();
  node_panel_l_1.name = "Side panel l__pivot";
  node_panel_l_1.scale.set(1, 1, 1);
  if (endpoint_panel_l_1) {
    node_panel_l_1.position.copy(endpoint_panel_l_1.start);
    node_panel_l_1.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_panel_l_1.position.set(0.74, 0.44, 0.0);
    node_panel_l_1.rotation.set(0.0, 0.0, 0.0);
  }
  node_panel_l_1.userData.sculptComponent = {"id": "panel-l", "name": "Side panel l", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Side panel l: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.74, 0.08, 0.0], "localEnd": [0.74, 0.8, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.06, "height": 0.72, "depth": 2.0, "units": "m", "confidence": 0.75}, "transform": {"position": [0.74, 0.44, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_l_1.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_panel_l_1);
  nodes["panel-l"] = node_panel_l_1;
  const mesh_panel_l_1Geometry = endpoint_panel_l_1
    ? new THREE.CylinderGeometry(endpoint_panel_l_1.endRadius, endpoint_panel_l_1.baseRadius, endpoint_panel_l_1.length, 16, 6)
    : new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
  if (!endpoint_panel_l_1) {
    mesh_panel_l_1Geometry.scale(0.06, 0.72, 2.0);
  }
  const mesh_panel_l_1 = new THREE.Mesh(
    mesh_panel_l_1Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_panel_l_1.name = "Side panel l";
  if (endpoint_panel_l_1) {
    mesh_panel_l_1.position.copy(endpoint_panel_l_1.midpoint);
    mesh_panel_l_1.quaternion.copy(endpoint_panel_l_1.quaternion);
  }
  mesh_panel_l_1.castShadow = options.castShadow ?? true;
  mesh_panel_l_1.receiveShadow = options.receiveShadow ?? true;
  mesh_panel_l_1.userData.sculptComponent = {"id": "panel-l", "name": "Side panel l", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Side panel l: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.74, 0.08, 0.0], "localEnd": [0.74, 0.8, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.06, "height": 0.72, "depth": 2.0, "units": "m", "confidence": 0.75}, "transform": {"position": [0.74, 0.44, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_l_1.add(mesh_panel_l_1);
  meshes["panel-l"] = mesh_panel_l_1;
  colliders["panel-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_panel_l_1);

  const endpoint_panel_inset_l_2 = makeAttachmentEndpoint(null);
  const node_panel_inset_l_2 = new THREE.Group();
  node_panel_inset_l_2.name = "Panel red inset l__pivot";
  node_panel_inset_l_2.scale.set(1, 1, 1);
  if (endpoint_panel_inset_l_2) {
    node_panel_inset_l_2.position.copy(endpoint_panel_inset_l_2.start);
    node_panel_inset_l_2.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_panel_inset_l_2.position.set(0.7622, 0.42, 0.0);
    node_panel_inset_l_2.rotation.set(0.0, 0.0, 0.0);
  }
  node_panel_inset_l_2.userData.sculptComponent = {"id": "panel-inset-l", "name": "Panel red inset l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Panel red inset l: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7622, 0.21, 0.0], "localEnd": [0.7622, 0.63, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.03, "height": 0.42, "depth": 1.6, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7622, 0.42, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "red-cloth", "materialLayers": ["red-cloth"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(200, 64, 30, 1.0)", "secondaryAlbedo": "rgba(232, 106, 42, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_inset_l_2.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_panel_inset_l_2);
  nodes["panel-inset-l"] = node_panel_inset_l_2;
  const mesh_panel_inset_l_2Geometry = endpoint_panel_inset_l_2
    ? new THREE.CylinderGeometry(endpoint_panel_inset_l_2.endRadius, endpoint_panel_inset_l_2.baseRadius, endpoint_panel_inset_l_2.length, 16, 6)
    : new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
  if (!endpoint_panel_inset_l_2) {
    mesh_panel_inset_l_2Geometry.scale(0.03, 0.42, 1.6);
  }
  const mesh_panel_inset_l_2 = new THREE.Mesh(
    mesh_panel_inset_l_2Geometry,
    materialMap["red-cloth"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_panel_inset_l_2.name = "Panel red inset l";
  if (endpoint_panel_inset_l_2) {
    mesh_panel_inset_l_2.position.copy(endpoint_panel_inset_l_2.midpoint);
    mesh_panel_inset_l_2.quaternion.copy(endpoint_panel_inset_l_2.quaternion);
  }
  mesh_panel_inset_l_2.castShadow = options.castShadow ?? true;
  mesh_panel_inset_l_2.receiveShadow = options.receiveShadow ?? true;
  mesh_panel_inset_l_2.userData.sculptComponent = {"id": "panel-inset-l", "name": "Panel red inset l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Panel red inset l: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7622, 0.21, 0.0], "localEnd": [0.7622, 0.63, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.03, "height": 0.42, "depth": 1.6, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7622, 0.42, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "red-cloth", "materialLayers": ["red-cloth"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(200, 64, 30, 1.0)", "secondaryAlbedo": "rgba(232, 106, 42, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_inset_l_2.add(mesh_panel_inset_l_2);
  meshes["panel-inset-l"] = mesh_panel_inset_l_2;
  colliders["panel-inset-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_panel_inset_l_2);

  const attachment_panel_rail_l_3 = {"parentSocket": "root", "parentId": "root", "localStart": [0.74, 0.82, -1.05], "localEnd": [0.74, 0.82, 1.05], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]};
  const endpoint_panel_rail_l_3 = makeAttachmentEndpoint(attachment_panel_rail_l_3);
  const node_panel_rail_l_3 = new THREE.Group();
  node_panel_rail_l_3.name = "Panel top rail l__pivot";
  node_panel_rail_l_3.scale.set(1, 1, 1);
  if (endpoint_panel_rail_l_3) {
    node_panel_rail_l_3.position.copy(endpoint_panel_rail_l_3.start);
    node_panel_rail_l_3.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_panel_rail_l_3.position.set(0.74, 0.82, 0.0);
    node_panel_rail_l_3.rotation.set(0.0, 0.0, 0.0);
  }
  node_panel_rail_l_3.userData.sculptComponent = {"id": "panel-rail-l", "name": "Panel top rail l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Panel top rail l: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.74, 0.82, -1.05], "localEnd": [0.74, 0.82, 1.05], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.09, "height": 2.1, "depth": 0.09, "units": "m", "confidence": 0.75}, "transform": {"position": [0.74, 0.82, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_rail_l_3.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_panel_rail_l_3);
  nodes["panel-rail-l"] = node_panel_rail_l_3;
  const mesh_panel_rail_l_3Geometry = endpoint_panel_rail_l_3
    ? new THREE.CylinderGeometry(endpoint_panel_rail_l_3.endRadius, endpoint_panel_rail_l_3.baseRadius, endpoint_panel_rail_l_3.length, 16, 6)
    : new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 8);
  if (!endpoint_panel_rail_l_3) {
    mesh_panel_rail_l_3Geometry.scale(0.09, 2.1, 0.09);
  }
  const mesh_panel_rail_l_3 = new THREE.Mesh(
    mesh_panel_rail_l_3Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_panel_rail_l_3.name = "Panel top rail l";
  if (endpoint_panel_rail_l_3) {
    mesh_panel_rail_l_3.position.copy(endpoint_panel_rail_l_3.midpoint);
    mesh_panel_rail_l_3.quaternion.copy(endpoint_panel_rail_l_3.quaternion);
  }
  mesh_panel_rail_l_3.castShadow = options.castShadow ?? true;
  mesh_panel_rail_l_3.receiveShadow = options.receiveShadow ?? true;
  mesh_panel_rail_l_3.userData.sculptComponent = {"id": "panel-rail-l", "name": "Panel top rail l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Panel top rail l: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.74, 0.82, -1.05], "localEnd": [0.74, 0.82, 1.05], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.09, "height": 2.1, "depth": 0.09, "units": "m", "confidence": 0.75}, "transform": {"position": [0.74, 0.82, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_rail_l_3.add(mesh_panel_rail_l_3);
  meshes["panel-rail-l"] = mesh_panel_rail_l_3;
  colliders["panel-rail-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_panel_rail_l_3);

  const endpoint_drape_l_4 = makeAttachmentEndpoint(null);
  const node_drape_l_4 = new THREE.Group();
  node_drape_l_4.name = "Red drape l__pivot";
  node_drape_l_4.scale.set(1, 1, 1);
  if (endpoint_drape_l_4) {
    node_drape_l_4.position.copy(endpoint_drape_l_4.start);
    node_drape_l_4.rotation.set(0.06, 0.0, 0.0);
  } else {
    node_drape_l_4.position.set(0.7844, 0.62, -0.35);
    node_drape_l_4.rotation.set(0.06, 0.0, 0.0);
  }
  node_drape_l_4.userData.sculptComponent = {"id": "drape-l", "name": "Red drape l", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Red drape l: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7844, 0.4503, -0.3602], "localEnd": [0.7844, 0.7897, -0.3398], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.04, "height": 0.34, "depth": 0.9, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7844, 0.62, -0.35], "rotation": [0.06, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "red-cloth", "materialLayers": ["red-cloth"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "red-drape", "description": "red cloth over the panel top edge"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(200, 64, 30, 1.0)", "secondaryAlbedo": "rgba(232, 106, 42, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_drape_l_4.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_drape_l_4);
  nodes["drape-l"] = node_drape_l_4;
  const mesh_drape_l_4Geometry = endpoint_drape_l_4
    ? new THREE.CylinderGeometry(endpoint_drape_l_4.endRadius, endpoint_drape_l_4.baseRadius, endpoint_drape_l_4.length, 16, 6)
    : new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
  if (!endpoint_drape_l_4) {
    mesh_drape_l_4Geometry.scale(0.04, 0.34, 0.9);
  }
  const mesh_drape_l_4 = new THREE.Mesh(
    mesh_drape_l_4Geometry,
    materialMap["red-cloth"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_drape_l_4.name = "Red drape l";
  if (endpoint_drape_l_4) {
    mesh_drape_l_4.position.copy(endpoint_drape_l_4.midpoint);
    mesh_drape_l_4.quaternion.copy(endpoint_drape_l_4.quaternion);
  }
  mesh_drape_l_4.castShadow = options.castShadow ?? true;
  mesh_drape_l_4.receiveShadow = options.receiveShadow ?? true;
  mesh_drape_l_4.userData.sculptComponent = {"id": "drape-l", "name": "Red drape l", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Red drape l: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7844, 0.4503, -0.3602], "localEnd": [0.7844, 0.7897, -0.3398], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.04, "height": 0.34, "depth": 0.9, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7844, 0.62, -0.35], "rotation": [0.06, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "red-cloth", "materialLayers": ["red-cloth"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "red-drape", "description": "red cloth over the panel top edge"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(200, 64, 30, 1.0)", "secondaryAlbedo": "rgba(232, 106, 42, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_drape_l_4.add(mesh_drape_l_4);
  meshes["drape-l"] = mesh_drape_l_4;
  colliders["drape-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_drape_l_4);

  const endpoint_rosette_l0_5 = makeAttachmentEndpoint(null);
  const node_rosette_l0_5 = new THREE.Group();
  node_rosette_l0_5.name = "Panel rosette l0__pivot";
  node_rosette_l0_5.scale.set(1, 1, 1);
  if (endpoint_rosette_l0_5) {
    node_rosette_l0_5.position.copy(endpoint_rosette_l0_5.start);
    node_rosette_l0_5.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_rosette_l0_5.position.set(0.7918000000000001, 0.42, -0.55);
    node_rosette_l0_5.rotation.set(0.0, 0.0, 0.0);
  }
  node_rosette_l0_5.userData.sculptComponent = {"id": "rosette-l0", "name": "Panel rosette l0", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette l0: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7918, 0.32, -0.55], "localEnd": [0.7918, 0.52, -0.55], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7918000000000001, 0.42, -0.55], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_l0_5.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_rosette_l0_5);
  nodes["rosette-l0"] = node_rosette_l0_5;
  const mesh_rosette_l0_5Geometry = endpoint_rosette_l0_5
    ? new THREE.CylinderGeometry(endpoint_rosette_l0_5.endRadius, endpoint_rosette_l0_5.baseRadius, endpoint_rosette_l0_5.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.1575, 12, 48);
  if (!endpoint_rosette_l0_5) {
    mesh_rosette_l0_5Geometry.scale(0.2, 0.2, 0.2);
  }
  const mesh_rosette_l0_5 = new THREE.Mesh(
    mesh_rosette_l0_5Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_rosette_l0_5.name = "Panel rosette l0";
  if (endpoint_rosette_l0_5) {
    mesh_rosette_l0_5.position.copy(endpoint_rosette_l0_5.midpoint);
    mesh_rosette_l0_5.quaternion.copy(endpoint_rosette_l0_5.quaternion);
  }
  mesh_rosette_l0_5.castShadow = options.castShadow ?? true;
  mesh_rosette_l0_5.receiveShadow = options.receiveShadow ?? true;
  mesh_rosette_l0_5.userData.sculptComponent = {"id": "rosette-l0", "name": "Panel rosette l0", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette l0: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7918, 0.32, -0.55], "localEnd": [0.7918, 0.52, -0.55], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7918000000000001, 0.42, -0.55], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_l0_5.add(mesh_rosette_l0_5);
  meshes["rosette-l0"] = mesh_rosette_l0_5;
  colliders["rosette-l0"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_rosette_l0_5);

  const endpoint_rosette_l1_6 = makeAttachmentEndpoint(null);
  const node_rosette_l1_6 = new THREE.Group();
  node_rosette_l1_6.name = "Panel rosette l1__pivot";
  node_rosette_l1_6.scale.set(1, 1, 1);
  if (endpoint_rosette_l1_6) {
    node_rosette_l1_6.position.copy(endpoint_rosette_l1_6.start);
    node_rosette_l1_6.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_rosette_l1_6.position.set(0.7918000000000001, 0.42, 0.0);
    node_rosette_l1_6.rotation.set(0.0, 0.0, 0.0);
  }
  node_rosette_l1_6.userData.sculptComponent = {"id": "rosette-l1", "name": "Panel rosette l1", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette l1: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7918, 0.32, 0.0], "localEnd": [0.7918, 0.52, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7918000000000001, 0.42, 0.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_l1_6.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_rosette_l1_6);
  nodes["rosette-l1"] = node_rosette_l1_6;
  const mesh_rosette_l1_6Geometry = endpoint_rosette_l1_6
    ? new THREE.CylinderGeometry(endpoint_rosette_l1_6.endRadius, endpoint_rosette_l1_6.baseRadius, endpoint_rosette_l1_6.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.1575, 12, 48);
  if (!endpoint_rosette_l1_6) {
    mesh_rosette_l1_6Geometry.scale(0.2, 0.2, 0.2);
  }
  const mesh_rosette_l1_6 = new THREE.Mesh(
    mesh_rosette_l1_6Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_rosette_l1_6.name = "Panel rosette l1";
  if (endpoint_rosette_l1_6) {
    mesh_rosette_l1_6.position.copy(endpoint_rosette_l1_6.midpoint);
    mesh_rosette_l1_6.quaternion.copy(endpoint_rosette_l1_6.quaternion);
  }
  mesh_rosette_l1_6.castShadow = options.castShadow ?? true;
  mesh_rosette_l1_6.receiveShadow = options.receiveShadow ?? true;
  mesh_rosette_l1_6.userData.sculptComponent = {"id": "rosette-l1", "name": "Panel rosette l1", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette l1: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7918, 0.32, 0.0], "localEnd": [0.7918, 0.52, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7918000000000001, 0.42, 0.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_l1_6.add(mesh_rosette_l1_6);
  meshes["rosette-l1"] = mesh_rosette_l1_6;
  colliders["rosette-l1"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_rosette_l1_6);

  const endpoint_rosette_l2_7 = makeAttachmentEndpoint(null);
  const node_rosette_l2_7 = new THREE.Group();
  node_rosette_l2_7.name = "Panel rosette l2__pivot";
  node_rosette_l2_7.scale.set(1, 1, 1);
  if (endpoint_rosette_l2_7) {
    node_rosette_l2_7.position.copy(endpoint_rosette_l2_7.start);
    node_rosette_l2_7.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_rosette_l2_7.position.set(0.7918000000000001, 0.42, 0.55);
    node_rosette_l2_7.rotation.set(0.0, 0.0, 0.0);
  }
  node_rosette_l2_7.userData.sculptComponent = {"id": "rosette-l2", "name": "Panel rosette l2", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette l2: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7918, 0.32, 0.55], "localEnd": [0.7918, 0.52, 0.55], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7918000000000001, 0.42, 0.55], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_l2_7.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_rosette_l2_7);
  nodes["rosette-l2"] = node_rosette_l2_7;
  const mesh_rosette_l2_7Geometry = endpoint_rosette_l2_7
    ? new THREE.CylinderGeometry(endpoint_rosette_l2_7.endRadius, endpoint_rosette_l2_7.baseRadius, endpoint_rosette_l2_7.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.1575, 12, 48);
  if (!endpoint_rosette_l2_7) {
    mesh_rosette_l2_7Geometry.scale(0.2, 0.2, 0.2);
  }
  const mesh_rosette_l2_7 = new THREE.Mesh(
    mesh_rosette_l2_7Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_rosette_l2_7.name = "Panel rosette l2";
  if (endpoint_rosette_l2_7) {
    mesh_rosette_l2_7.position.copy(endpoint_rosette_l2_7.midpoint);
    mesh_rosette_l2_7.quaternion.copy(endpoint_rosette_l2_7.quaternion);
  }
  mesh_rosette_l2_7.castShadow = options.castShadow ?? true;
  mesh_rosette_l2_7.receiveShadow = options.receiveShadow ?? true;
  mesh_rosette_l2_7.userData.sculptComponent = {"id": "rosette-l2", "name": "Panel rosette l2", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette l2: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.7918, 0.32, 0.55], "localEnd": [0.7918, 0.52, 0.55], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.7918000000000001, 0.42, 0.55], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_l2_7.add(mesh_rosette_l2_7);
  meshes["rosette-l2"] = mesh_rosette_l2_7;
  colliders["rosette-l2"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_rosette_l2_7);

  const attachment_skirt_l_8 = {"parentSocket": "root", "parentId": "root", "localStart": [0.74, -0.1, -1.0], "localEnd": [0.74, -0.1, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]};
  const endpoint_skirt_l_8 = makeAttachmentEndpoint(attachment_skirt_l_8);
  const node_skirt_l_8 = new THREE.Group();
  node_skirt_l_8.name = "Scalloped skirt l__pivot";
  node_skirt_l_8.scale.set(1, 1, 1);
  if (endpoint_skirt_l_8) {
    node_skirt_l_8.position.copy(endpoint_skirt_l_8.start);
    node_skirt_l_8.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_skirt_l_8.position.set(0.74, -0.1, 0.0);
    node_skirt_l_8.rotation.set(0.0, 0.0, 0.0);
  }
  node_skirt_l_8.userData.sculptComponent = {"id": "skirt-l", "name": "Scalloped skirt l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Scalloped skirt l: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.74, -0.1, -1.0], "localEnd": [0.74, -0.1, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.12, "height": 2.0, "depth": 0.12, "units": "m", "confidence": 0.75}, "transform": {"position": [0.74, -0.1, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_skirt_l_8.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_skirt_l_8);
  nodes["skirt-l"] = node_skirt_l_8;
  const mesh_skirt_l_8Geometry = endpoint_skirt_l_8
    ? new THREE.CylinderGeometry(endpoint_skirt_l_8.endRadius, endpoint_skirt_l_8.baseRadius, endpoint_skirt_l_8.length, 16, 6)
    : new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 8);
  if (!endpoint_skirt_l_8) {
    mesh_skirt_l_8Geometry.scale(0.12, 2.0, 0.12);
  }
  const mesh_skirt_l_8 = new THREE.Mesh(
    mesh_skirt_l_8Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_skirt_l_8.name = "Scalloped skirt l";
  if (endpoint_skirt_l_8) {
    mesh_skirt_l_8.position.copy(endpoint_skirt_l_8.midpoint);
    mesh_skirt_l_8.quaternion.copy(endpoint_skirt_l_8.quaternion);
  }
  mesh_skirt_l_8.castShadow = options.castShadow ?? true;
  mesh_skirt_l_8.receiveShadow = options.receiveShadow ?? true;
  mesh_skirt_l_8.userData.sculptComponent = {"id": "skirt-l", "name": "Scalloped skirt l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Scalloped skirt l: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.74, -0.1, -1.0], "localEnd": [0.74, -0.1, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.12, "height": 2.0, "depth": 0.12, "units": "m", "confidence": 0.75}, "transform": {"position": [0.74, -0.1, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_skirt_l_8.add(mesh_skirt_l_8);
  meshes["skirt-l"] = mesh_skirt_l_8;
  colliders["skirt-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_skirt_l_8);

  const endpoint_panel_r_9 = makeAttachmentEndpoint(null);
  const node_panel_r_9 = new THREE.Group();
  node_panel_r_9.name = "Side panel r__pivot";
  node_panel_r_9.scale.set(1, 1, 1);
  if (endpoint_panel_r_9) {
    node_panel_r_9.position.copy(endpoint_panel_r_9.start);
    node_panel_r_9.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_panel_r_9.position.set(-0.74, 0.44, 0.0);
    node_panel_r_9.rotation.set(0.0, 0.0, 0.0);
  }
  node_panel_r_9.userData.sculptComponent = {"id": "panel-r", "name": "Side panel r", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Side panel r: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.74, 0.08, 0.0], "localEnd": [-0.74, 0.8, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.06, "height": 0.72, "depth": 2.0, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.74, 0.44, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_r_9.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_panel_r_9);
  nodes["panel-r"] = node_panel_r_9;
  const mesh_panel_r_9Geometry = endpoint_panel_r_9
    ? new THREE.CylinderGeometry(endpoint_panel_r_9.endRadius, endpoint_panel_r_9.baseRadius, endpoint_panel_r_9.length, 16, 6)
    : new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
  if (!endpoint_panel_r_9) {
    mesh_panel_r_9Geometry.scale(0.06, 0.72, 2.0);
  }
  const mesh_panel_r_9 = new THREE.Mesh(
    mesh_panel_r_9Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_panel_r_9.name = "Side panel r";
  if (endpoint_panel_r_9) {
    mesh_panel_r_9.position.copy(endpoint_panel_r_9.midpoint);
    mesh_panel_r_9.quaternion.copy(endpoint_panel_r_9.quaternion);
  }
  mesh_panel_r_9.castShadow = options.castShadow ?? true;
  mesh_panel_r_9.receiveShadow = options.receiveShadow ?? true;
  mesh_panel_r_9.userData.sculptComponent = {"id": "panel-r", "name": "Side panel r", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Side panel r: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.74, 0.08, 0.0], "localEnd": [-0.74, 0.8, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.06, "height": 0.72, "depth": 2.0, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.74, 0.44, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_r_9.add(mesh_panel_r_9);
  meshes["panel-r"] = mesh_panel_r_9;
  colliders["panel-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_panel_r_9);

  const endpoint_panel_inset_r_10 = makeAttachmentEndpoint(null);
  const node_panel_inset_r_10 = new THREE.Group();
  node_panel_inset_r_10.name = "Panel red inset r__pivot";
  node_panel_inset_r_10.scale.set(1, 1, 1);
  if (endpoint_panel_inset_r_10) {
    node_panel_inset_r_10.position.copy(endpoint_panel_inset_r_10.start);
    node_panel_inset_r_10.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_panel_inset_r_10.position.set(-0.7622, 0.42, 0.0);
    node_panel_inset_r_10.rotation.set(0.0, 0.0, 0.0);
  }
  node_panel_inset_r_10.userData.sculptComponent = {"id": "panel-inset-r", "name": "Panel red inset r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Panel red inset r: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7622, 0.21, 0.0], "localEnd": [-0.7622, 0.63, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.03, "height": 0.42, "depth": 1.6, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7622, 0.42, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "red-cloth", "materialLayers": ["red-cloth"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(200, 64, 30, 1.0)", "secondaryAlbedo": "rgba(232, 106, 42, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_inset_r_10.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_panel_inset_r_10);
  nodes["panel-inset-r"] = node_panel_inset_r_10;
  const mesh_panel_inset_r_10Geometry = endpoint_panel_inset_r_10
    ? new THREE.CylinderGeometry(endpoint_panel_inset_r_10.endRadius, endpoint_panel_inset_r_10.baseRadius, endpoint_panel_inset_r_10.length, 16, 6)
    : new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
  if (!endpoint_panel_inset_r_10) {
    mesh_panel_inset_r_10Geometry.scale(0.03, 0.42, 1.6);
  }
  const mesh_panel_inset_r_10 = new THREE.Mesh(
    mesh_panel_inset_r_10Geometry,
    materialMap["red-cloth"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_panel_inset_r_10.name = "Panel red inset r";
  if (endpoint_panel_inset_r_10) {
    mesh_panel_inset_r_10.position.copy(endpoint_panel_inset_r_10.midpoint);
    mesh_panel_inset_r_10.quaternion.copy(endpoint_panel_inset_r_10.quaternion);
  }
  mesh_panel_inset_r_10.castShadow = options.castShadow ?? true;
  mesh_panel_inset_r_10.receiveShadow = options.receiveShadow ?? true;
  mesh_panel_inset_r_10.userData.sculptComponent = {"id": "panel-inset-r", "name": "Panel red inset r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Panel red inset r: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7622, 0.21, 0.0], "localEnd": [-0.7622, 0.63, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.03, "height": 0.42, "depth": 1.6, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7622, 0.42, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "red-cloth", "materialLayers": ["red-cloth"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(200, 64, 30, 1.0)", "secondaryAlbedo": "rgba(232, 106, 42, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_inset_r_10.add(mesh_panel_inset_r_10);
  meshes["panel-inset-r"] = mesh_panel_inset_r_10;
  colliders["panel-inset-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_panel_inset_r_10);

  const attachment_panel_rail_r_11 = {"parentSocket": "root", "parentId": "root", "localStart": [-0.74, 0.82, -1.05], "localEnd": [-0.74, 0.82, 1.05], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]};
  const endpoint_panel_rail_r_11 = makeAttachmentEndpoint(attachment_panel_rail_r_11);
  const node_panel_rail_r_11 = new THREE.Group();
  node_panel_rail_r_11.name = "Panel top rail r__pivot";
  node_panel_rail_r_11.scale.set(1, 1, 1);
  if (endpoint_panel_rail_r_11) {
    node_panel_rail_r_11.position.copy(endpoint_panel_rail_r_11.start);
    node_panel_rail_r_11.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_panel_rail_r_11.position.set(-0.74, 0.82, 0.0);
    node_panel_rail_r_11.rotation.set(0.0, 0.0, 0.0);
  }
  node_panel_rail_r_11.userData.sculptComponent = {"id": "panel-rail-r", "name": "Panel top rail r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Panel top rail r: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.74, 0.82, -1.05], "localEnd": [-0.74, 0.82, 1.05], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.09, "height": 2.1, "depth": 0.09, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.74, 0.82, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_rail_r_11.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_panel_rail_r_11);
  nodes["panel-rail-r"] = node_panel_rail_r_11;
  const mesh_panel_rail_r_11Geometry = endpoint_panel_rail_r_11
    ? new THREE.CylinderGeometry(endpoint_panel_rail_r_11.endRadius, endpoint_panel_rail_r_11.baseRadius, endpoint_panel_rail_r_11.length, 16, 6)
    : new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 8);
  if (!endpoint_panel_rail_r_11) {
    mesh_panel_rail_r_11Geometry.scale(0.09, 2.1, 0.09);
  }
  const mesh_panel_rail_r_11 = new THREE.Mesh(
    mesh_panel_rail_r_11Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_panel_rail_r_11.name = "Panel top rail r";
  if (endpoint_panel_rail_r_11) {
    mesh_panel_rail_r_11.position.copy(endpoint_panel_rail_r_11.midpoint);
    mesh_panel_rail_r_11.quaternion.copy(endpoint_panel_rail_r_11.quaternion);
  }
  mesh_panel_rail_r_11.castShadow = options.castShadow ?? true;
  mesh_panel_rail_r_11.receiveShadow = options.receiveShadow ?? true;
  mesh_panel_rail_r_11.userData.sculptComponent = {"id": "panel-rail-r", "name": "Panel top rail r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Panel top rail r: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.74, 0.82, -1.05], "localEnd": [-0.74, 0.82, 1.05], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.09, "height": 2.1, "depth": 0.09, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.74, 0.82, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_rail_r_11.add(mesh_panel_rail_r_11);
  meshes["panel-rail-r"] = mesh_panel_rail_r_11;
  colliders["panel-rail-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_panel_rail_r_11);

  const endpoint_drape_r_12 = makeAttachmentEndpoint(null);
  const node_drape_r_12 = new THREE.Group();
  node_drape_r_12.name = "Red drape r__pivot";
  node_drape_r_12.scale.set(1, 1, 1);
  if (endpoint_drape_r_12) {
    node_drape_r_12.position.copy(endpoint_drape_r_12.start);
    node_drape_r_12.rotation.set(0.06, 0.0, 0.0);
  } else {
    node_drape_r_12.position.set(-0.7844, 0.62, -0.35);
    node_drape_r_12.rotation.set(0.06, 0.0, 0.0);
  }
  node_drape_r_12.userData.sculptComponent = {"id": "drape-r", "name": "Red drape r", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Red drape r: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7844, 0.4503, -0.3602], "localEnd": [-0.7844, 0.7897, -0.3398], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.04, "height": 0.34, "depth": 0.9, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7844, 0.62, -0.35], "rotation": [0.06, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "red-cloth", "materialLayers": ["red-cloth"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "red-drape", "description": "red cloth over the panel top edge"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(200, 64, 30, 1.0)", "secondaryAlbedo": "rgba(232, 106, 42, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_drape_r_12.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_drape_r_12);
  nodes["drape-r"] = node_drape_r_12;
  const mesh_drape_r_12Geometry = endpoint_drape_r_12
    ? new THREE.CylinderGeometry(endpoint_drape_r_12.endRadius, endpoint_drape_r_12.baseRadius, endpoint_drape_r_12.length, 16, 6)
    : new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
  if (!endpoint_drape_r_12) {
    mesh_drape_r_12Geometry.scale(0.04, 0.34, 0.9);
  }
  const mesh_drape_r_12 = new THREE.Mesh(
    mesh_drape_r_12Geometry,
    materialMap["red-cloth"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_drape_r_12.name = "Red drape r";
  if (endpoint_drape_r_12) {
    mesh_drape_r_12.position.copy(endpoint_drape_r_12.midpoint);
    mesh_drape_r_12.quaternion.copy(endpoint_drape_r_12.quaternion);
  }
  mesh_drape_r_12.castShadow = options.castShadow ?? true;
  mesh_drape_r_12.receiveShadow = options.receiveShadow ?? true;
  mesh_drape_r_12.userData.sculptComponent = {"id": "drape-r", "name": "Red drape r", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Red drape r: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7844, 0.4503, -0.3602], "localEnd": [-0.7844, 0.7897, -0.3398], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.04, "height": 0.34, "depth": 0.9, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7844, 0.62, -0.35], "rotation": [0.06, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "red-cloth", "materialLayers": ["red-cloth"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "red-drape", "description": "red cloth over the panel top edge"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(200, 64, 30, 1.0)", "secondaryAlbedo": "rgba(232, 106, 42, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_drape_r_12.add(mesh_drape_r_12);
  meshes["drape-r"] = mesh_drape_r_12;
  colliders["drape-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_drape_r_12);

  const endpoint_rosette_r0_13 = makeAttachmentEndpoint(null);
  const node_rosette_r0_13 = new THREE.Group();
  node_rosette_r0_13.name = "Panel rosette r0__pivot";
  node_rosette_r0_13.scale.set(1, 1, 1);
  if (endpoint_rosette_r0_13) {
    node_rosette_r0_13.position.copy(endpoint_rosette_r0_13.start);
    node_rosette_r0_13.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_rosette_r0_13.position.set(-0.7918000000000001, 0.42, -0.55);
    node_rosette_r0_13.rotation.set(0.0, 0.0, 0.0);
  }
  node_rosette_r0_13.userData.sculptComponent = {"id": "rosette-r0", "name": "Panel rosette r0", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette r0: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7918, 0.32, -0.55], "localEnd": [-0.7918, 0.52, -0.55], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7918000000000001, 0.42, -0.55], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_r0_13.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_rosette_r0_13);
  nodes["rosette-r0"] = node_rosette_r0_13;
  const mesh_rosette_r0_13Geometry = endpoint_rosette_r0_13
    ? new THREE.CylinderGeometry(endpoint_rosette_r0_13.endRadius, endpoint_rosette_r0_13.baseRadius, endpoint_rosette_r0_13.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.1575, 12, 48);
  if (!endpoint_rosette_r0_13) {
    mesh_rosette_r0_13Geometry.scale(0.2, 0.2, 0.2);
  }
  const mesh_rosette_r0_13 = new THREE.Mesh(
    mesh_rosette_r0_13Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_rosette_r0_13.name = "Panel rosette r0";
  if (endpoint_rosette_r0_13) {
    mesh_rosette_r0_13.position.copy(endpoint_rosette_r0_13.midpoint);
    mesh_rosette_r0_13.quaternion.copy(endpoint_rosette_r0_13.quaternion);
  }
  mesh_rosette_r0_13.castShadow = options.castShadow ?? true;
  mesh_rosette_r0_13.receiveShadow = options.receiveShadow ?? true;
  mesh_rosette_r0_13.userData.sculptComponent = {"id": "rosette-r0", "name": "Panel rosette r0", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette r0: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7918, 0.32, -0.55], "localEnd": [-0.7918, 0.52, -0.55], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7918000000000001, 0.42, -0.55], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_r0_13.add(mesh_rosette_r0_13);
  meshes["rosette-r0"] = mesh_rosette_r0_13;
  colliders["rosette-r0"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_rosette_r0_13);

  const endpoint_rosette_r1_14 = makeAttachmentEndpoint(null);
  const node_rosette_r1_14 = new THREE.Group();
  node_rosette_r1_14.name = "Panel rosette r1__pivot";
  node_rosette_r1_14.scale.set(1, 1, 1);
  if (endpoint_rosette_r1_14) {
    node_rosette_r1_14.position.copy(endpoint_rosette_r1_14.start);
    node_rosette_r1_14.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_rosette_r1_14.position.set(-0.7918000000000001, 0.42, 0.0);
    node_rosette_r1_14.rotation.set(0.0, 0.0, 0.0);
  }
  node_rosette_r1_14.userData.sculptComponent = {"id": "rosette-r1", "name": "Panel rosette r1", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette r1: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7918, 0.32, 0.0], "localEnd": [-0.7918, 0.52, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7918000000000001, 0.42, 0.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_r1_14.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_rosette_r1_14);
  nodes["rosette-r1"] = node_rosette_r1_14;
  const mesh_rosette_r1_14Geometry = endpoint_rosette_r1_14
    ? new THREE.CylinderGeometry(endpoint_rosette_r1_14.endRadius, endpoint_rosette_r1_14.baseRadius, endpoint_rosette_r1_14.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.1575, 12, 48);
  if (!endpoint_rosette_r1_14) {
    mesh_rosette_r1_14Geometry.scale(0.2, 0.2, 0.2);
  }
  const mesh_rosette_r1_14 = new THREE.Mesh(
    mesh_rosette_r1_14Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_rosette_r1_14.name = "Panel rosette r1";
  if (endpoint_rosette_r1_14) {
    mesh_rosette_r1_14.position.copy(endpoint_rosette_r1_14.midpoint);
    mesh_rosette_r1_14.quaternion.copy(endpoint_rosette_r1_14.quaternion);
  }
  mesh_rosette_r1_14.castShadow = options.castShadow ?? true;
  mesh_rosette_r1_14.receiveShadow = options.receiveShadow ?? true;
  mesh_rosette_r1_14.userData.sculptComponent = {"id": "rosette-r1", "name": "Panel rosette r1", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette r1: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7918, 0.32, 0.0], "localEnd": [-0.7918, 0.52, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7918000000000001, 0.42, 0.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_r1_14.add(mesh_rosette_r1_14);
  meshes["rosette-r1"] = mesh_rosette_r1_14;
  colliders["rosette-r1"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_rosette_r1_14);

  const endpoint_rosette_r2_15 = makeAttachmentEndpoint(null);
  const node_rosette_r2_15 = new THREE.Group();
  node_rosette_r2_15.name = "Panel rosette r2__pivot";
  node_rosette_r2_15.scale.set(1, 1, 1);
  if (endpoint_rosette_r2_15) {
    node_rosette_r2_15.position.copy(endpoint_rosette_r2_15.start);
    node_rosette_r2_15.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_rosette_r2_15.position.set(-0.7918000000000001, 0.42, 0.55);
    node_rosette_r2_15.rotation.set(0.0, 0.0, 0.0);
  }
  node_rosette_r2_15.userData.sculptComponent = {"id": "rosette-r2", "name": "Panel rosette r2", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette r2: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7918, 0.32, 0.55], "localEnd": [-0.7918, 0.52, 0.55], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7918000000000001, 0.42, 0.55], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_r2_15.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_rosette_r2_15);
  nodes["rosette-r2"] = node_rosette_r2_15;
  const mesh_rosette_r2_15Geometry = endpoint_rosette_r2_15
    ? new THREE.CylinderGeometry(endpoint_rosette_r2_15.endRadius, endpoint_rosette_r2_15.baseRadius, endpoint_rosette_r2_15.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.1575, 12, 48);
  if (!endpoint_rosette_r2_15) {
    mesh_rosette_r2_15Geometry.scale(0.2, 0.2, 0.2);
  }
  const mesh_rosette_r2_15 = new THREE.Mesh(
    mesh_rosette_r2_15Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_rosette_r2_15.name = "Panel rosette r2";
  if (endpoint_rosette_r2_15) {
    mesh_rosette_r2_15.position.copy(endpoint_rosette_r2_15.midpoint);
    mesh_rosette_r2_15.quaternion.copy(endpoint_rosette_r2_15.quaternion);
  }
  mesh_rosette_r2_15.castShadow = options.castShadow ?? true;
  mesh_rosette_r2_15.receiveShadow = options.receiveShadow ?? true;
  mesh_rosette_r2_15.userData.sculptComponent = {"id": "rosette-r2", "name": "Panel rosette r2", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Panel rosette r2: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.35}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.7918, 0.32, 0.55], "localEnd": [-0.7918, 0.52, 0.55], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 0.2, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.7918000000000001, 0.42, 0.55], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "panel-rosettes", "description": "embossed rosette"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rosette_r2_15.add(mesh_rosette_r2_15);
  meshes["rosette-r2"] = mesh_rosette_r2_15;
  colliders["rosette-r2"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_rosette_r2_15);

  const attachment_skirt_r_16 = {"parentSocket": "root", "parentId": "root", "localStart": [-0.74, -0.1, -1.0], "localEnd": [-0.74, -0.1, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]};
  const endpoint_skirt_r_16 = makeAttachmentEndpoint(attachment_skirt_r_16);
  const node_skirt_r_16 = new THREE.Group();
  node_skirt_r_16.name = "Scalloped skirt r__pivot";
  node_skirt_r_16.scale.set(1, 1, 1);
  if (endpoint_skirt_r_16) {
    node_skirt_r_16.position.copy(endpoint_skirt_r_16.start);
    node_skirt_r_16.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_skirt_r_16.position.set(-0.74, -0.1, 0.0);
    node_skirt_r_16.rotation.set(0.0, 0.0, 0.0);
  }
  node_skirt_r_16.userData.sculptComponent = {"id": "skirt-r", "name": "Scalloped skirt r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Scalloped skirt r: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.74, -0.1, -1.0], "localEnd": [-0.74, -0.1, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.12, "height": 2.0, "depth": 0.12, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.74, -0.1, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_skirt_r_16.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_skirt_r_16);
  nodes["skirt-r"] = node_skirt_r_16;
  const mesh_skirt_r_16Geometry = endpoint_skirt_r_16
    ? new THREE.CylinderGeometry(endpoint_skirt_r_16.endRadius, endpoint_skirt_r_16.baseRadius, endpoint_skirt_r_16.length, 16, 6)
    : new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 8);
  if (!endpoint_skirt_r_16) {
    mesh_skirt_r_16Geometry.scale(0.12, 2.0, 0.12);
  }
  const mesh_skirt_r_16 = new THREE.Mesh(
    mesh_skirt_r_16Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_skirt_r_16.name = "Scalloped skirt r";
  if (endpoint_skirt_r_16) {
    mesh_skirt_r_16.position.copy(endpoint_skirt_r_16.midpoint);
    mesh_skirt_r_16.quaternion.copy(endpoint_skirt_r_16.quaternion);
  }
  mesh_skirt_r_16.castShadow = options.castShadow ?? true;
  mesh_skirt_r_16.receiveShadow = options.receiveShadow ?? true;
  mesh_skirt_r_16.userData.sculptComponent = {"id": "skirt-r", "name": "Scalloped skirt r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Scalloped skirt r: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.74, -0.1, -1.0], "localEnd": [-0.74, -0.1, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.12, "height": 2.0, "depth": 0.12, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.74, -0.1, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_skirt_r_16.add(mesh_skirt_r_16);
  meshes["skirt-r"] = mesh_skirt_r_16;
  colliders["skirt-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_skirt_r_16);

  const endpoint_panel_front_17 = makeAttachmentEndpoint(null);
  const node_panel_front_17 = new THREE.Group();
  node_panel_front_17.name = "Front panel__pivot";
  node_panel_front_17.scale.set(1, 1, 1);
  if (endpoint_panel_front_17) {
    node_panel_front_17.position.copy(endpoint_panel_front_17.start);
    node_panel_front_17.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_panel_front_17.position.set(0.0, 0.38, 1.0);
    node_panel_front_17.rotation.set(0.0, 0.0, 0.0);
  }
  node_panel_front_17.userData.sculptComponent = {"id": "panel-front", "name": "Front panel", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Front panel: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 0.08, 1.0], "localEnd": [0.0, 0.68, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.5, "height": 0.6, "depth": 0.06, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.38, 1.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_front_17.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_panel_front_17);
  nodes["panel-front"] = node_panel_front_17;
  const mesh_panel_front_17Geometry = endpoint_panel_front_17
    ? new THREE.CylinderGeometry(endpoint_panel_front_17.endRadius, endpoint_panel_front_17.baseRadius, endpoint_panel_front_17.length, 16, 6)
    : new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
  if (!endpoint_panel_front_17) {
    mesh_panel_front_17Geometry.scale(1.5, 0.6, 0.06);
  }
  const mesh_panel_front_17 = new THREE.Mesh(
    mesh_panel_front_17Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_panel_front_17.name = "Front panel";
  if (endpoint_panel_front_17) {
    mesh_panel_front_17.position.copy(endpoint_panel_front_17.midpoint);
    mesh_panel_front_17.quaternion.copy(endpoint_panel_front_17.quaternion);
  }
  mesh_panel_front_17.castShadow = options.castShadow ?? true;
  mesh_panel_front_17.receiveShadow = options.receiveShadow ?? true;
  mesh_panel_front_17.userData.sculptComponent = {"id": "panel-front", "name": "Front panel", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "box", "topologyClass": "assembled-solid", "topologyRationale": "Front panel: built from a box because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 0.08, 1.0], "localEnd": [0.0, 0.68, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.5, "height": 0.6, "depth": 0.06, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.38, 1.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_panel_front_17.add(mesh_panel_front_17);
  meshes["panel-front"] = mesh_panel_front_17;
  colliders["panel-front"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_panel_front_17);

  const endpoint_prow_scroll_18 = makeAttachmentEndpoint(null);
  const node_prow_scroll_18 = new THREE.Group();
  node_prow_scroll_18.name = "Upturned prow scroll__pivot";
  node_prow_scroll_18.scale.set(1, 1, 1);
  if (endpoint_prow_scroll_18) {
    node_prow_scroll_18.position.copy(endpoint_prow_scroll_18.start);
    node_prow_scroll_18.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_prow_scroll_18.position.set(0.0, 0.7, 1.0);
    node_prow_scroll_18.rotation.set(0.0, 0.0, 0.0);
  }
  node_prow_scroll_18.userData.sculptComponent = {"id": "prow-scroll", "name": "Upturned prow scroll", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "tapered-sweep", "topologyClass": "assembled-solid", "topologyRationale": "Upturned prow scroll: built from a tapered-sweep because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "taperedSweep": {"stations": [{"position": [0, 0, 0], "rx": 0.07, "rz": 0.07}, {"position": [0, 0.18, 0.25], "rx": 0.061666666666666675, "rz": 0.061666666666666675}, {"position": [0, 0.45, 0.38], "rx": 0.05333333333333334, "rz": 0.05333333333333334}, {"position": [0, 0.62, 0.3], "rx": 0.0425, "rz": 0.0425}, {"position": [0, 0.55, 0.18], "rx": 0.03, "rz": 0.03}], "radialSegments": 12, "capEnds": true}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 0.2, 1.0], "localEnd": [0.0, 1.2, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1, "height": 1, "depth": 1, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.7, 1.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_prow_scroll_18.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_prow_scroll_18);
  nodes["prow-scroll"] = node_prow_scroll_18;
  const mesh_prow_scroll_18Geometry = endpoint_prow_scroll_18
    ? new THREE.CylinderGeometry(endpoint_prow_scroll_18.endRadius, endpoint_prow_scroll_18.baseRadius, endpoint_prow_scroll_18.length, 16, 6)
    : buildTaperedSweepGeometry({"stations": [{"position": [0, 0, 0], "rx": 0.07, "rz": 0.07}, {"position": [0, 0.18, 0.25], "rx": 0.061666666666666675, "rz": 0.061666666666666675}, {"position": [0, 0.45, 0.38], "rx": 0.05333333333333334, "rz": 0.05333333333333334}, {"position": [0, 0.62, 0.3], "rx": 0.0425, "rz": 0.0425}, {"position": [0, 0.55, 0.18], "rx": 0.03, "rz": 0.03}], "radialSegments": 12, "capEnds": true});
  if (!endpoint_prow_scroll_18) {
    mesh_prow_scroll_18Geometry.scale(1.0, 1.0, 1.0);
  }
  const mesh_prow_scroll_18 = new THREE.Mesh(
    mesh_prow_scroll_18Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_prow_scroll_18.name = "Upturned prow scroll";
  if (endpoint_prow_scroll_18) {
    mesh_prow_scroll_18.position.copy(endpoint_prow_scroll_18.midpoint);
    mesh_prow_scroll_18.quaternion.copy(endpoint_prow_scroll_18.quaternion);
  }
  mesh_prow_scroll_18.castShadow = options.castShadow ?? true;
  mesh_prow_scroll_18.receiveShadow = options.receiveShadow ?? true;
  mesh_prow_scroll_18.userData.sculptComponent = {"id": "prow-scroll", "name": "Upturned prow scroll", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "tapered-sweep", "topologyClass": "assembled-solid", "topologyRationale": "Upturned prow scroll: built from a tapered-sweep because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "taperedSweep": {"stations": [{"position": [0, 0, 0], "rx": 0.07, "rz": 0.07}, {"position": [0, 0.18, 0.25], "rx": 0.061666666666666675, "rz": 0.061666666666666675}, {"position": [0, 0.45, 0.38], "rx": 0.05333333333333334, "rz": 0.05333333333333334}, {"position": [0, 0.62, 0.3], "rx": 0.0425, "rz": 0.0425}, {"position": [0, 0.55, 0.18], "rx": 0.03, "rz": 0.03}], "radialSegments": 12, "capEnds": true}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 0.2, 1.0], "localEnd": [0.0, 1.2, 1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1, "height": 1, "depth": 1, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.7, 1.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_prow_scroll_18.add(mesh_prow_scroll_18);
  meshes["prow-scroll"] = mesh_prow_scroll_18;
  colliders["prow-scroll"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_prow_scroll_18);

  const endpoint_rear_scroll_19 = makeAttachmentEndpoint(null);
  const node_rear_scroll_19 = new THREE.Group();
  node_rear_scroll_19.name = "Rear makara scroll__pivot";
  node_rear_scroll_19.scale.set(1, 1, 1);
  if (endpoint_rear_scroll_19) {
    node_rear_scroll_19.position.copy(endpoint_rear_scroll_19.start);
    node_rear_scroll_19.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_rear_scroll_19.position.set(0.0, 0.55, -1.0);
    node_rear_scroll_19.rotation.set(0.0, 0.0, 0.0);
  }
  node_rear_scroll_19.userData.sculptComponent = {"id": "rear-scroll", "name": "Rear makara scroll", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "tapered-sweep", "topologyClass": "assembled-solid", "topologyRationale": "Rear makara scroll: built from a tapered-sweep because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "taperedSweep": {"stations": [{"position": [0, 0, 0], "rx": 0.08, "rz": 0.08}, {"position": [0, 0.1, -0.3], "rx": 0.07333333333333333, "rz": 0.07333333333333333}, {"position": [0, 0.35, -0.5], "rx": 0.06666666666666667, "rz": 0.06666666666666667}, {"position": [0, 0.6, -0.42], "rx": 0.06, "rz": 0.06}, {"position": [0, 0.55, -0.25], "rx": 0.0475, "rz": 0.0475}, {"position": [0, 0.4, -0.28], "rx": 0.035, "rz": 0.035}], "radialSegments": 12, "capEnds": true}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 0.05, -1.0], "localEnd": [0.0, 1.05, -1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1, "height": 1, "depth": 1, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.55, -1.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "rear-scroll", "description": "curled scroll at the rear"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rear_scroll_19.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_rear_scroll_19);
  nodes["rear-scroll"] = node_rear_scroll_19;
  const mesh_rear_scroll_19Geometry = endpoint_rear_scroll_19
    ? new THREE.CylinderGeometry(endpoint_rear_scroll_19.endRadius, endpoint_rear_scroll_19.baseRadius, endpoint_rear_scroll_19.length, 16, 6)
    : buildTaperedSweepGeometry({"stations": [{"position": [0, 0, 0], "rx": 0.08, "rz": 0.08}, {"position": [0, 0.1, -0.3], "rx": 0.07333333333333333, "rz": 0.07333333333333333}, {"position": [0, 0.35, -0.5], "rx": 0.06666666666666667, "rz": 0.06666666666666667}, {"position": [0, 0.6, -0.42], "rx": 0.06, "rz": 0.06}, {"position": [0, 0.55, -0.25], "rx": 0.0475, "rz": 0.0475}, {"position": [0, 0.4, -0.28], "rx": 0.035, "rz": 0.035}], "radialSegments": 12, "capEnds": true});
  if (!endpoint_rear_scroll_19) {
    mesh_rear_scroll_19Geometry.scale(1.0, 1.0, 1.0);
  }
  const mesh_rear_scroll_19 = new THREE.Mesh(
    mesh_rear_scroll_19Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_rear_scroll_19.name = "Rear makara scroll";
  if (endpoint_rear_scroll_19) {
    mesh_rear_scroll_19.position.copy(endpoint_rear_scroll_19.midpoint);
    mesh_rear_scroll_19.quaternion.copy(endpoint_rear_scroll_19.quaternion);
  }
  mesh_rear_scroll_19.castShadow = options.castShadow ?? true;
  mesh_rear_scroll_19.receiveShadow = options.receiveShadow ?? true;
  mesh_rear_scroll_19.userData.sculptComponent = {"id": "rear-scroll", "name": "Rear makara scroll", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "tapered-sweep", "topologyClass": "assembled-solid", "topologyRationale": "Rear makara scroll: built from a tapered-sweep because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "taperedSweep": {"stations": [{"position": [0, 0, 0], "rx": 0.08, "rz": 0.08}, {"position": [0, 0.1, -0.3], "rx": 0.07333333333333333, "rz": 0.07333333333333333}, {"position": [0, 0.35, -0.5], "rx": 0.06666666666666667, "rz": 0.06666666666666667}, {"position": [0, 0.6, -0.42], "rx": 0.06, "rz": 0.06}, {"position": [0, 0.55, -0.25], "rx": 0.0475, "rz": 0.0475}, {"position": [0, 0.4, -0.28], "rx": 0.035, "rz": 0.035}], "radialSegments": 12, "capEnds": true}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 0.05, -1.0], "localEnd": [0.0, 1.05, -1.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1, "height": 1, "depth": 1, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.55, -1.0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "rear-scroll", "description": "curled scroll at the rear"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_rear_scroll_19.add(mesh_rear_scroll_19);
  meshes["rear-scroll"] = mesh_rear_scroll_19;
  colliders["rear-scroll"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_rear_scroll_19);

  const endpoint_chamara_20 = makeAttachmentEndpoint(null);
  const node_chamara_20 = new THREE.Group();
  node_chamara_20.name = "Yak-tail chamara plume__pivot";
  node_chamara_20.scale.set(1, 1, 1);
  if (endpoint_chamara_20) {
    node_chamara_20.position.copy(endpoint_chamara_20.start);
    node_chamara_20.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_chamara_20.position.set(0.0, 0.75, -1.15);
    node_chamara_20.rotation.set(0.0, 0.0, 0.0);
  }
  node_chamara_20.userData.sculptComponent = {"id": "chamara", "name": "Yak-tail chamara plume", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "tapered-sweep", "topologyClass": "continuous-sculpt", "topologyRationale": "Yak-tail chamara plume: built from a tapered-sweep because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "taperedSweep": {"stations": [{"position": [0, 0, 0], "rx": 0.05, "rz": 0.05}, {"position": [0, 0.1, -0.25], "rx": 0.1575, "rz": 0.1575}, {"position": [0, 0.05, -0.55], "rx": 0.1325, "rz": 0.1325}, {"position": [0, -0.15, -0.8], "rx": 0.009999999999999995, "rz": 0.009999999999999995}], "radialSegments": 12, "capEnds": true}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 0.25, -1.15], "localEnd": [0.0, 1.25, -1.15], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1, "height": 1, "depth": 1, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.75, -1.15], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "ivory", "materialLayers": ["ivory"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "chamara-plume", "description": "white yak-tail plume"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(242, 237, 228, 1.0)", "secondaryAlbedo": "rgba(255, 255, 255, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_chamara_20.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_chamara_20);
  nodes["chamara"] = node_chamara_20;
  const mesh_chamara_20Geometry = endpoint_chamara_20
    ? new THREE.CylinderGeometry(endpoint_chamara_20.endRadius, endpoint_chamara_20.baseRadius, endpoint_chamara_20.length, 16, 6)
    : buildTaperedSweepGeometry({"stations": [{"position": [0, 0, 0], "rx": 0.05, "rz": 0.05}, {"position": [0, 0.1, -0.25], "rx": 0.1575, "rz": 0.1575}, {"position": [0, 0.05, -0.55], "rx": 0.1325, "rz": 0.1325}, {"position": [0, -0.15, -0.8], "rx": 0.009999999999999995, "rz": 0.009999999999999995}], "radialSegments": 12, "capEnds": true});
  if (!endpoint_chamara_20) {
    mesh_chamara_20Geometry.scale(1.0, 1.0, 1.0);
  }
  const mesh_chamara_20 = new THREE.Mesh(
    mesh_chamara_20Geometry,
    materialMap["ivory"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_chamara_20.name = "Yak-tail chamara plume";
  if (endpoint_chamara_20) {
    mesh_chamara_20.position.copy(endpoint_chamara_20.midpoint);
    mesh_chamara_20.quaternion.copy(endpoint_chamara_20.quaternion);
  }
  mesh_chamara_20.castShadow = options.castShadow ?? true;
  mesh_chamara_20.receiveShadow = options.receiveShadow ?? true;
  mesh_chamara_20.userData.sculptComponent = {"id": "chamara", "name": "Yak-tail chamara plume", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "tapered-sweep", "topologyClass": "continuous-sculpt", "topologyRationale": "Yak-tail chamara plume: built from a tapered-sweep because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "taperedSweep": {"stations": [{"position": [0, 0, 0], "rx": 0.05, "rz": 0.05}, {"position": [0, 0.1, -0.25], "rx": 0.1575, "rz": 0.1575}, {"position": [0, 0.05, -0.55], "rx": 0.1325, "rz": 0.1325}, {"position": [0, -0.15, -0.8], "rx": 0.009999999999999995, "rz": 0.009999999999999995}], "radialSegments": 12, "capEnds": true}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 0.25, -1.15], "localEnd": [0.0, 1.25, -1.15], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1, "height": 1, "depth": 1, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.75, -1.15], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "ivory", "materialLayers": ["ivory"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "chamara-plume", "description": "white yak-tail plume"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(242, 237, 228, 1.0)", "secondaryAlbedo": "rgba(255, 255, 255, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_chamara_20.add(mesh_chamara_20);
  meshes["chamara"] = mesh_chamara_20;
  colliders["chamara"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_chamara_20);

  const attachment_axle_21 = {"parentSocket": "root", "parentId": "root", "localStart": [1.15, -0.08, -0.1], "localEnd": [-1.15, -0.08, -0.1], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]};
  const endpoint_axle_21 = makeAttachmentEndpoint(attachment_axle_21);
  const node_axle_21 = new THREE.Group();
  node_axle_21.name = "Axle__pivot";
  node_axle_21.scale.set(1, 1, 1);
  if (endpoint_axle_21) {
    node_axle_21.position.copy(endpoint_axle_21.start);
    node_axle_21.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_axle_21.position.set(0.0, -0.08, -0.1);
    node_axle_21.rotation.set(0.0, 0.0, 0.0);
  }
  node_axle_21.userData.sculptComponent = {"id": "axle", "name": "Axle", "level": "macro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Axle: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [1.15, -0.08, -0.1], "localEnd": [-1.15, -0.08, -0.1], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.12, "height": 2.3, "depth": 0.12, "units": "m", "confidence": 0.75}, "transform": {"position": [0, -0.08, -0.1], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_axle_21.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_axle_21);
  nodes["axle"] = node_axle_21;
  const mesh_axle_21Geometry = endpoint_axle_21
    ? new THREE.CylinderGeometry(endpoint_axle_21.endRadius, endpoint_axle_21.baseRadius, endpoint_axle_21.length, 16, 6)
    : new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 8);
  if (!endpoint_axle_21) {
    mesh_axle_21Geometry.scale(0.12, 2.3, 0.12);
  }
  const mesh_axle_21 = new THREE.Mesh(
    mesh_axle_21Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_axle_21.name = "Axle";
  if (endpoint_axle_21) {
    mesh_axle_21.position.copy(endpoint_axle_21.midpoint);
    mesh_axle_21.quaternion.copy(endpoint_axle_21.quaternion);
  }
  mesh_axle_21.castShadow = options.castShadow ?? true;
  mesh_axle_21.receiveShadow = options.receiveShadow ?? true;
  mesh_axle_21.userData.sculptComponent = {"id": "axle", "name": "Axle", "level": "macro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Axle: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [1.15, -0.08, -0.1], "localEnd": [-1.15, -0.08, -0.1], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.06, "endRadius": 0.06, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.12, "height": 2.3, "depth": 0.12, "units": "m", "confidence": 0.75}, "transform": {"position": [0, -0.08, -0.1], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_axle_21.add(mesh_axle_21);
  meshes["axle"] = mesh_axle_21;
  colliders["axle"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_axle_21);

  const endpoint_wheel_l_22 = makeAttachmentEndpoint(null);
  const node_wheel_l_22 = new THREE.Group();
  node_wheel_l_22.name = "Wheel l__pivot";
  node_wheel_l_22.scale.set(1, 1, 1);
  if (endpoint_wheel_l_22) {
    node_wheel_l_22.position.copy(endpoint_wheel_l_22.start);
    node_wheel_l_22.rotation.set(0.0, 1.5707963267948966, 0.0);
  } else {
    node_wheel_l_22.position.set(1.0, -0.08, -0.1);
    node_wheel_l_22.rotation.set(0.0, 1.5707963267948966, 0.0);
  }
  node_wheel_l_22.userData.sculptComponent = {"id": "wheel-l", "name": "Wheel l", "level": "macro", "role": "rotator", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Wheel l: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.13}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [1.0, -0.98, -0.1], "localEnd": [1.0, 0.82, -0.1], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.8, "height": 1.8, "depth": 0.9, "units": "m", "confidence": 0.75}, "transform": {"position": [1.0, -0.08, -0.1], "rotation": [0, 1.5707963267948966, 0]}, "actionProfile": {"animationRole": "rotator", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 0, 1], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "wheel-felloe-tyre", "description": "thick felloe"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_wheel_l_22.userData.actionProfile = {"animationRole": "rotator", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 0, 1], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_wheel_l_22);
  nodes["wheel-l"] = node_wheel_l_22;
  const mesh_wheel_l_22Geometry = endpoint_wheel_l_22
    ? new THREE.CylinderGeometry(endpoint_wheel_l_22.endRadius, endpoint_wheel_l_22.baseRadius, endpoint_wheel_l_22.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.0585, 12, 48);
  if (!endpoint_wheel_l_22) {
    mesh_wheel_l_22Geometry.scale(1.8, 1.8, 0.9);
  }
  const mesh_wheel_l_22 = new THREE.Mesh(
    mesh_wheel_l_22Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_wheel_l_22.name = "Wheel l";
  if (endpoint_wheel_l_22) {
    mesh_wheel_l_22.position.copy(endpoint_wheel_l_22.midpoint);
    mesh_wheel_l_22.quaternion.copy(endpoint_wheel_l_22.quaternion);
  }
  mesh_wheel_l_22.castShadow = options.castShadow ?? true;
  mesh_wheel_l_22.receiveShadow = options.receiveShadow ?? true;
  mesh_wheel_l_22.userData.sculptComponent = {"id": "wheel-l", "name": "Wheel l", "level": "macro", "role": "rotator", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Wheel l: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.13}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [1.0, -0.98, -0.1], "localEnd": [1.0, 0.82, -0.1], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.8, "height": 1.8, "depth": 0.9, "units": "m", "confidence": 0.75}, "transform": {"position": [1.0, -0.08, -0.1], "rotation": [0, 1.5707963267948966, 0]}, "actionProfile": {"animationRole": "rotator", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 0, 1], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "wheel-felloe-tyre", "description": "thick felloe"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_wheel_l_22.add(mesh_wheel_l_22);
  meshes["wheel-l"] = mesh_wheel_l_22;
  colliders["wheel-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_wheel_l_22);

  const endpoint_tyre_l_23 = makeAttachmentEndpoint(null);
  const node_tyre_l_23 = new THREE.Group();
  node_tyre_l_23.name = "Tyre ring l__pivot";
  node_tyre_l_23.scale.set(1, 1, 1);
  if (endpoint_tyre_l_23) {
    node_tyre_l_23.position.copy(endpoint_tyre_l_23.start);
    node_tyre_l_23.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_tyre_l_23.position.set(0.0, 0.0, 0.0);
    node_tyre_l_23.rotation.set(0.0, 0.0, 0.0);
  }
  node_tyre_l_23.userData.sculptComponent = {"id": "tyre-l", "name": "Tyre ring l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Tyre ring l: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.07}, "parent": "wheel-l", "attachment": {"parentSocket": "wheel-l", "parentId": "wheel-l", "localStart": [0.0, -0.975, 0.0], "localEnd": [0.0, 0.975, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.95, "height": 1.95, "depth": 0.7, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_tyre_l_23.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["wheel-l"] ?? root).add(node_tyre_l_23);
  nodes["tyre-l"] = node_tyre_l_23;
  const mesh_tyre_l_23Geometry = endpoint_tyre_l_23
    ? new THREE.CylinderGeometry(endpoint_tyre_l_23.endRadius, endpoint_tyre_l_23.baseRadius, endpoint_tyre_l_23.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.0315, 12, 48);
  if (!endpoint_tyre_l_23) {
    mesh_tyre_l_23Geometry.scale(1.95, 1.95, 0.7);
  }
  const mesh_tyre_l_23 = new THREE.Mesh(
    mesh_tyre_l_23Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_tyre_l_23.name = "Tyre ring l";
  if (endpoint_tyre_l_23) {
    mesh_tyre_l_23.position.copy(endpoint_tyre_l_23.midpoint);
    mesh_tyre_l_23.quaternion.copy(endpoint_tyre_l_23.quaternion);
  }
  mesh_tyre_l_23.castShadow = options.castShadow ?? true;
  mesh_tyre_l_23.receiveShadow = options.receiveShadow ?? true;
  mesh_tyre_l_23.userData.sculptComponent = {"id": "tyre-l", "name": "Tyre ring l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Tyre ring l: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.07}, "parent": "wheel-l", "attachment": {"parentSocket": "wheel-l", "parentId": "wheel-l", "localStart": [0.0, -0.975, 0.0], "localEnd": [0.0, 0.975, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.95, "height": 1.95, "depth": 0.7, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_tyre_l_23.add(mesh_tyre_l_23);
  meshes["tyre-l"] = mesh_tyre_l_23;
  colliders["tyre-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_tyre_l_23);

  const endpoint_inner_ring_l_24 = makeAttachmentEndpoint(null);
  const node_inner_ring_l_24 = new THREE.Group();
  node_inner_ring_l_24.name = "Inner decorative ring l__pivot";
  node_inner_ring_l_24.scale.set(1, 1, 1);
  if (endpoint_inner_ring_l_24) {
    node_inner_ring_l_24.position.copy(endpoint_inner_ring_l_24.start);
    node_inner_ring_l_24.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_inner_ring_l_24.position.set(0.0, 0.0, 0.0);
    node_inner_ring_l_24.rotation.set(0.0, 0.0, 0.0);
  }
  node_inner_ring_l_24.userData.sculptComponent = {"id": "inner-ring-l", "name": "Inner decorative ring l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Inner decorative ring l: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.08}, "parent": "wheel-l", "attachment": {"parentSocket": "wheel-l", "parentId": "wheel-l", "localStart": [0.0, -0.4, 0.0], "localEnd": [0.0, 0.4, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.8, "height": 0.8, "depth": 0.5, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_inner_ring_l_24.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["wheel-l"] ?? root).add(node_inner_ring_l_24);
  nodes["inner-ring-l"] = node_inner_ring_l_24;
  const mesh_inner_ring_l_24Geometry = endpoint_inner_ring_l_24
    ? new THREE.CylinderGeometry(endpoint_inner_ring_l_24.endRadius, endpoint_inner_ring_l_24.baseRadius, endpoint_inner_ring_l_24.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.036, 12, 48);
  if (!endpoint_inner_ring_l_24) {
    mesh_inner_ring_l_24Geometry.scale(0.8, 0.8, 0.5);
  }
  const mesh_inner_ring_l_24 = new THREE.Mesh(
    mesh_inner_ring_l_24Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_inner_ring_l_24.name = "Inner decorative ring l";
  if (endpoint_inner_ring_l_24) {
    mesh_inner_ring_l_24.position.copy(endpoint_inner_ring_l_24.midpoint);
    mesh_inner_ring_l_24.quaternion.copy(endpoint_inner_ring_l_24.quaternion);
  }
  mesh_inner_ring_l_24.castShadow = options.castShadow ?? true;
  mesh_inner_ring_l_24.receiveShadow = options.receiveShadow ?? true;
  mesh_inner_ring_l_24.userData.sculptComponent = {"id": "inner-ring-l", "name": "Inner decorative ring l", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Inner decorative ring l: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.08}, "parent": "wheel-l", "attachment": {"parentSocket": "wheel-l", "parentId": "wheel-l", "localStart": [0.0, -0.4, 0.0], "localEnd": [0.0, 0.4, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.8, "height": 0.8, "depth": 0.5, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_inner_ring_l_24.add(mesh_inner_ring_l_24);
  meshes["inner-ring-l"] = mesh_inner_ring_l_24;
  colliders["inner-ring-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_inner_ring_l_24);

  const endpoint_hub_l_25 = makeAttachmentEndpoint(null);
  const node_hub_l_25 = new THREE.Group();
  node_hub_l_25.name = "Hub l__pivot";
  node_hub_l_25.scale.set(1, 1, 1);
  if (endpoint_hub_l_25) {
    node_hub_l_25.position.copy(endpoint_hub_l_25.start);
    node_hub_l_25.rotation.set(1.5707963267948966, 0.0, 0.0);
  } else {
    node_hub_l_25.position.set(0.0, 0.0, 0.0);
    node_hub_l_25.rotation.set(1.5707963267948966, 0.0, 0.0);
  }
  node_hub_l_25.userData.sculptComponent = {"id": "hub-l", "name": "Hub l", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Hub l: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.12, -0.6], [0.5, -0.4], [0.5, 0.0], [0.38, 0.25], [0.42, 0.4], [0.12, 0.6], [0.02, 0.62]], "segments": 28}}, "parent": "wheel-l", "attachment": {"parentSocket": "wheel-l", "parentId": "wheel-l", "localStart": [0.0, -0.0, -0.18], "localEnd": [0.0, 0.0, 0.18], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.36, "height": 0.36, "depth": 0.36, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_hub_l_25.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["wheel-l"] ?? root).add(node_hub_l_25);
  nodes["hub-l"] = node_hub_l_25;
  const mesh_hub_l_25Geometry = endpoint_hub_l_25
    ? new THREE.CylinderGeometry(endpoint_hub_l_25.endRadius, endpoint_hub_l_25.baseRadius, endpoint_hub_l_25.length, 16, 6)
    : buildLatheGeometry({"points": [[0.12, -0.6], [0.5, -0.4], [0.5, 0.0], [0.38, 0.25], [0.42, 0.4], [0.12, 0.6], [0.02, 0.62]], "segments": 28});
  if (!endpoint_hub_l_25) {
    mesh_hub_l_25Geometry.scale(0.36, 0.36, 0.36);
  }
  const mesh_hub_l_25 = new THREE.Mesh(
    mesh_hub_l_25Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_hub_l_25.name = "Hub l";
  if (endpoint_hub_l_25) {
    mesh_hub_l_25.position.copy(endpoint_hub_l_25.midpoint);
    mesh_hub_l_25.quaternion.copy(endpoint_hub_l_25.quaternion);
  }
  mesh_hub_l_25.castShadow = options.castShadow ?? true;
  mesh_hub_l_25.receiveShadow = options.receiveShadow ?? true;
  mesh_hub_l_25.userData.sculptComponent = {"id": "hub-l", "name": "Hub l", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Hub l: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.12, -0.6], [0.5, -0.4], [0.5, 0.0], [0.38, 0.25], [0.42, 0.4], [0.12, 0.6], [0.02, 0.62]], "segments": 28}}, "parent": "wheel-l", "attachment": {"parentSocket": "wheel-l", "parentId": "wheel-l", "localStart": [0.0, -0.0, -0.18], "localEnd": [0.0, 0.0, 0.18], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.36, "height": 0.36, "depth": 0.36, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_hub_l_25.add(mesh_hub_l_25);
  meshes["hub-l"] = mesh_hub_l_25;
  colliders["hub-l"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_hub_l_25);

  const endpoint_wheel_r_26 = makeAttachmentEndpoint(null);
  const node_wheel_r_26 = new THREE.Group();
  node_wheel_r_26.name = "Wheel r__pivot";
  node_wheel_r_26.scale.set(1, 1, 1);
  if (endpoint_wheel_r_26) {
    node_wheel_r_26.position.copy(endpoint_wheel_r_26.start);
    node_wheel_r_26.rotation.set(0.0, 1.5707963267948966, 0.0);
  } else {
    node_wheel_r_26.position.set(-1.0, -0.08, -0.1);
    node_wheel_r_26.rotation.set(0.0, 1.5707963267948966, 0.0);
  }
  node_wheel_r_26.userData.sculptComponent = {"id": "wheel-r", "name": "Wheel r", "level": "macro", "role": "rotator", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Wheel r: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.13}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-1.0, -0.98, -0.1], "localEnd": [-1.0, 0.82, -0.1], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.8, "height": 1.8, "depth": 0.9, "units": "m", "confidence": 0.75}, "transform": {"position": [-1.0, -0.08, -0.1], "rotation": [0, 1.5707963267948966, 0]}, "actionProfile": {"animationRole": "rotator", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 0, 1], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "wheel-felloe-tyre", "description": "thick felloe"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_wheel_r_26.userData.actionProfile = {"animationRole": "rotator", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 0, 1], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_wheel_r_26);
  nodes["wheel-r"] = node_wheel_r_26;
  const mesh_wheel_r_26Geometry = endpoint_wheel_r_26
    ? new THREE.CylinderGeometry(endpoint_wheel_r_26.endRadius, endpoint_wheel_r_26.baseRadius, endpoint_wheel_r_26.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.0585, 12, 48);
  if (!endpoint_wheel_r_26) {
    mesh_wheel_r_26Geometry.scale(1.8, 1.8, 0.9);
  }
  const mesh_wheel_r_26 = new THREE.Mesh(
    mesh_wheel_r_26Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_wheel_r_26.name = "Wheel r";
  if (endpoint_wheel_r_26) {
    mesh_wheel_r_26.position.copy(endpoint_wheel_r_26.midpoint);
    mesh_wheel_r_26.quaternion.copy(endpoint_wheel_r_26.quaternion);
  }
  mesh_wheel_r_26.castShadow = options.castShadow ?? true;
  mesh_wheel_r_26.receiveShadow = options.receiveShadow ?? true;
  mesh_wheel_r_26.userData.sculptComponent = {"id": "wheel-r", "name": "Wheel r", "level": "macro", "role": "rotator", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Wheel r: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.13}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-1.0, -0.98, -0.1], "localEnd": [-1.0, 0.82, -0.1], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.8, "height": 1.8, "depth": 0.9, "units": "m", "confidence": 0.75}, "transform": {"position": [-1.0, -0.08, -0.1], "rotation": [0, 1.5707963267948966, 0]}, "actionProfile": {"animationRole": "rotator", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 0, 1], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "wheel-felloe-tyre", "description": "thick felloe"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_wheel_r_26.add(mesh_wheel_r_26);
  meshes["wheel-r"] = mesh_wheel_r_26;
  colliders["wheel-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_wheel_r_26);

  const endpoint_tyre_r_27 = makeAttachmentEndpoint(null);
  const node_tyre_r_27 = new THREE.Group();
  node_tyre_r_27.name = "Tyre ring r__pivot";
  node_tyre_r_27.scale.set(1, 1, 1);
  if (endpoint_tyre_r_27) {
    node_tyre_r_27.position.copy(endpoint_tyre_r_27.start);
    node_tyre_r_27.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_tyre_r_27.position.set(0.0, 0.0, 0.0);
    node_tyre_r_27.rotation.set(0.0, 0.0, 0.0);
  }
  node_tyre_r_27.userData.sculptComponent = {"id": "tyre-r", "name": "Tyre ring r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Tyre ring r: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.07}, "parent": "wheel-r", "attachment": {"parentSocket": "wheel-r", "parentId": "wheel-r", "localStart": [0.0, -0.975, 0.0], "localEnd": [0.0, 0.975, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.95, "height": 1.95, "depth": 0.7, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_tyre_r_27.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["wheel-r"] ?? root).add(node_tyre_r_27);
  nodes["tyre-r"] = node_tyre_r_27;
  const mesh_tyre_r_27Geometry = endpoint_tyre_r_27
    ? new THREE.CylinderGeometry(endpoint_tyre_r_27.endRadius, endpoint_tyre_r_27.baseRadius, endpoint_tyre_r_27.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.0315, 12, 48);
  if (!endpoint_tyre_r_27) {
    mesh_tyre_r_27Geometry.scale(1.95, 1.95, 0.7);
  }
  const mesh_tyre_r_27 = new THREE.Mesh(
    mesh_tyre_r_27Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_tyre_r_27.name = "Tyre ring r";
  if (endpoint_tyre_r_27) {
    mesh_tyre_r_27.position.copy(endpoint_tyre_r_27.midpoint);
    mesh_tyre_r_27.quaternion.copy(endpoint_tyre_r_27.quaternion);
  }
  mesh_tyre_r_27.castShadow = options.castShadow ?? true;
  mesh_tyre_r_27.receiveShadow = options.receiveShadow ?? true;
  mesh_tyre_r_27.userData.sculptComponent = {"id": "tyre-r", "name": "Tyre ring r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Tyre ring r: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.07}, "parent": "wheel-r", "attachment": {"parentSocket": "wheel-r", "parentId": "wheel-r", "localStart": [0.0, -0.975, 0.0], "localEnd": [0.0, 0.975, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.95, "height": 1.95, "depth": 0.7, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_tyre_r_27.add(mesh_tyre_r_27);
  meshes["tyre-r"] = mesh_tyre_r_27;
  colliders["tyre-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_tyre_r_27);

  const endpoint_inner_ring_r_28 = makeAttachmentEndpoint(null);
  const node_inner_ring_r_28 = new THREE.Group();
  node_inner_ring_r_28.name = "Inner decorative ring r__pivot";
  node_inner_ring_r_28.scale.set(1, 1, 1);
  if (endpoint_inner_ring_r_28) {
    node_inner_ring_r_28.position.copy(endpoint_inner_ring_r_28.start);
    node_inner_ring_r_28.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_inner_ring_r_28.position.set(0.0, 0.0, 0.0);
    node_inner_ring_r_28.rotation.set(0.0, 0.0, 0.0);
  }
  node_inner_ring_r_28.userData.sculptComponent = {"id": "inner-ring-r", "name": "Inner decorative ring r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Inner decorative ring r: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.08}, "parent": "wheel-r", "attachment": {"parentSocket": "wheel-r", "parentId": "wheel-r", "localStart": [0.0, -0.4, 0.0], "localEnd": [0.0, 0.4, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.8, "height": 0.8, "depth": 0.5, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_inner_ring_r_28.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["wheel-r"] ?? root).add(node_inner_ring_r_28);
  nodes["inner-ring-r"] = node_inner_ring_r_28;
  const mesh_inner_ring_r_28Geometry = endpoint_inner_ring_r_28
    ? new THREE.CylinderGeometry(endpoint_inner_ring_r_28.endRadius, endpoint_inner_ring_r_28.baseRadius, endpoint_inner_ring_r_28.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.036, 12, 48);
  if (!endpoint_inner_ring_r_28) {
    mesh_inner_ring_r_28Geometry.scale(0.8, 0.8, 0.5);
  }
  const mesh_inner_ring_r_28 = new THREE.Mesh(
    mesh_inner_ring_r_28Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_inner_ring_r_28.name = "Inner decorative ring r";
  if (endpoint_inner_ring_r_28) {
    mesh_inner_ring_r_28.position.copy(endpoint_inner_ring_r_28.midpoint);
    mesh_inner_ring_r_28.quaternion.copy(endpoint_inner_ring_r_28.quaternion);
  }
  mesh_inner_ring_r_28.castShadow = options.castShadow ?? true;
  mesh_inner_ring_r_28.receiveShadow = options.receiveShadow ?? true;
  mesh_inner_ring_r_28.userData.sculptComponent = {"id": "inner-ring-r", "name": "Inner decorative ring r", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Inner decorative ring r: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.08}, "parent": "wheel-r", "attachment": {"parentSocket": "wheel-r", "parentId": "wheel-r", "localStart": [0.0, -0.4, 0.0], "localEnd": [0.0, 0.4, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.8, "height": 0.8, "depth": 0.5, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_inner_ring_r_28.add(mesh_inner_ring_r_28);
  meshes["inner-ring-r"] = mesh_inner_ring_r_28;
  colliders["inner-ring-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_inner_ring_r_28);

  const endpoint_hub_r_29 = makeAttachmentEndpoint(null);
  const node_hub_r_29 = new THREE.Group();
  node_hub_r_29.name = "Hub r__pivot";
  node_hub_r_29.scale.set(1, 1, 1);
  if (endpoint_hub_r_29) {
    node_hub_r_29.position.copy(endpoint_hub_r_29.start);
    node_hub_r_29.rotation.set(1.5707963267948966, 0.0, 0.0);
  } else {
    node_hub_r_29.position.set(0.0, 0.0, 0.0);
    node_hub_r_29.rotation.set(1.5707963267948966, 0.0, 0.0);
  }
  node_hub_r_29.userData.sculptComponent = {"id": "hub-r", "name": "Hub r", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Hub r: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.12, -0.6], [0.5, -0.4], [0.5, 0.0], [0.38, 0.25], [0.42, 0.4], [0.12, 0.6], [0.02, 0.62]], "segments": 28}}, "parent": "wheel-r", "attachment": {"parentSocket": "wheel-r", "parentId": "wheel-r", "localStart": [0.0, -0.0, -0.18], "localEnd": [0.0, 0.0, 0.18], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.36, "height": 0.36, "depth": 0.36, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_hub_r_29.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["wheel-r"] ?? root).add(node_hub_r_29);
  nodes["hub-r"] = node_hub_r_29;
  const mesh_hub_r_29Geometry = endpoint_hub_r_29
    ? new THREE.CylinderGeometry(endpoint_hub_r_29.endRadius, endpoint_hub_r_29.baseRadius, endpoint_hub_r_29.length, 16, 6)
    : buildLatheGeometry({"points": [[0.12, -0.6], [0.5, -0.4], [0.5, 0.0], [0.38, 0.25], [0.42, 0.4], [0.12, 0.6], [0.02, 0.62]], "segments": 28});
  if (!endpoint_hub_r_29) {
    mesh_hub_r_29Geometry.scale(0.36, 0.36, 0.36);
  }
  const mesh_hub_r_29 = new THREE.Mesh(
    mesh_hub_r_29Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_hub_r_29.name = "Hub r";
  if (endpoint_hub_r_29) {
    mesh_hub_r_29.position.copy(endpoint_hub_r_29.midpoint);
    mesh_hub_r_29.quaternion.copy(endpoint_hub_r_29.quaternion);
  }
  mesh_hub_r_29.castShadow = options.castShadow ?? true;
  mesh_hub_r_29.receiveShadow = options.receiveShadow ?? true;
  mesh_hub_r_29.userData.sculptComponent = {"id": "hub-r", "name": "Hub r", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Hub r: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.12, -0.6], [0.5, -0.4], [0.5, 0.0], [0.38, 0.25], [0.42, 0.4], [0.12, 0.6], [0.02, 0.62]], "segments": 28}}, "parent": "wheel-r", "attachment": {"parentSocket": "wheel-r", "parentId": "wheel-r", "localStart": [0.0, -0.0, -0.18], "localEnd": [0.0, 0.0, 0.18], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.36, "height": 0.36, "depth": 0.36, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_hub_r_29.add(mesh_hub_r_29);
  meshes["hub-r"] = mesh_hub_r_29;
  colliders["hub-r"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_hub_r_29);

  const endpoint_column_0_30 = makeAttachmentEndpoint(null);
  const node_column_0_30 = new THREE.Group();
  node_column_0_30.name = "Canopy column 0__pivot";
  node_column_0_30.scale.set(1, 1, 1);
  if (endpoint_column_0_30) {
    node_column_0_30.position.copy(endpoint_column_0_30.start);
    node_column_0_30.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_column_0_30.position.set(0.62, 1.15, -0.85);
    node_column_0_30.rotation.set(0.0, 0.0, 0.0);
  }
  node_column_0_30.userData.sculptComponent = {"id": "column-0", "name": "Canopy column 0", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Canopy column 0: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 0.075, -0.85], "localEnd": [0.62, 2.225, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 2.15, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 1.15, -0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "column-capitals", "description": "turned baluster with capital"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_column_0_30.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_column_0_30);
  nodes["column-0"] = node_column_0_30;
  const mesh_column_0_30Geometry = endpoint_column_0_30
    ? new THREE.CylinderGeometry(endpoint_column_0_30.endRadius, endpoint_column_0_30.baseRadius, endpoint_column_0_30.length, 16, 6)
    : buildLatheGeometry({"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20});
  if (!endpoint_column_0_30) {
    mesh_column_0_30Geometry.scale(0.2, 2.15, 0.2);
  }
  const mesh_column_0_30 = new THREE.Mesh(
    mesh_column_0_30Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_column_0_30.name = "Canopy column 0";
  if (endpoint_column_0_30) {
    mesh_column_0_30.position.copy(endpoint_column_0_30.midpoint);
    mesh_column_0_30.quaternion.copy(endpoint_column_0_30.quaternion);
  }
  mesh_column_0_30.castShadow = options.castShadow ?? true;
  mesh_column_0_30.receiveShadow = options.receiveShadow ?? true;
  mesh_column_0_30.userData.sculptComponent = {"id": "column-0", "name": "Canopy column 0", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Canopy column 0: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 0.075, -0.85], "localEnd": [0.62, 2.225, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 2.15, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 1.15, -0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "column-capitals", "description": "turned baluster with capital"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_column_0_30.add(mesh_column_0_30);
  meshes["column-0"] = mesh_column_0_30;
  colliders["column-0"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_column_0_30);

  const endpoint_column_1_31 = makeAttachmentEndpoint(null);
  const node_column_1_31 = new THREE.Group();
  node_column_1_31.name = "Canopy column 1__pivot";
  node_column_1_31.scale.set(1, 1, 1);
  if (endpoint_column_1_31) {
    node_column_1_31.position.copy(endpoint_column_1_31.start);
    node_column_1_31.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_column_1_31.position.set(-0.62, 1.15, -0.85);
    node_column_1_31.rotation.set(0.0, 0.0, 0.0);
  }
  node_column_1_31.userData.sculptComponent = {"id": "column-1", "name": "Canopy column 1", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Canopy column 1: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.62, 0.075, -0.85], "localEnd": [-0.62, 2.225, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 2.15, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.62, 1.15, -0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "column-capitals", "description": "turned baluster with capital"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_column_1_31.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_column_1_31);
  nodes["column-1"] = node_column_1_31;
  const mesh_column_1_31Geometry = endpoint_column_1_31
    ? new THREE.CylinderGeometry(endpoint_column_1_31.endRadius, endpoint_column_1_31.baseRadius, endpoint_column_1_31.length, 16, 6)
    : buildLatheGeometry({"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20});
  if (!endpoint_column_1_31) {
    mesh_column_1_31Geometry.scale(0.2, 2.15, 0.2);
  }
  const mesh_column_1_31 = new THREE.Mesh(
    mesh_column_1_31Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_column_1_31.name = "Canopy column 1";
  if (endpoint_column_1_31) {
    mesh_column_1_31.position.copy(endpoint_column_1_31.midpoint);
    mesh_column_1_31.quaternion.copy(endpoint_column_1_31.quaternion);
  }
  mesh_column_1_31.castShadow = options.castShadow ?? true;
  mesh_column_1_31.receiveShadow = options.receiveShadow ?? true;
  mesh_column_1_31.userData.sculptComponent = {"id": "column-1", "name": "Canopy column 1", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Canopy column 1: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.62, 0.075, -0.85], "localEnd": [-0.62, 2.225, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 2.15, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.62, 1.15, -0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "column-capitals", "description": "turned baluster with capital"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_column_1_31.add(mesh_column_1_31);
  meshes["column-1"] = mesh_column_1_31;
  colliders["column-1"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_column_1_31);

  const endpoint_column_2_32 = makeAttachmentEndpoint(null);
  const node_column_2_32 = new THREE.Group();
  node_column_2_32.name = "Canopy column 2__pivot";
  node_column_2_32.scale.set(1, 1, 1);
  if (endpoint_column_2_32) {
    node_column_2_32.position.copy(endpoint_column_2_32.start);
    node_column_2_32.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_column_2_32.position.set(0.62, 1.15, 0.85);
    node_column_2_32.rotation.set(0.0, 0.0, 0.0);
  }
  node_column_2_32.userData.sculptComponent = {"id": "column-2", "name": "Canopy column 2", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Canopy column 2: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 0.075, 0.85], "localEnd": [0.62, 2.225, 0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 2.15, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 1.15, 0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "column-capitals", "description": "turned baluster with capital"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_column_2_32.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_column_2_32);
  nodes["column-2"] = node_column_2_32;
  const mesh_column_2_32Geometry = endpoint_column_2_32
    ? new THREE.CylinderGeometry(endpoint_column_2_32.endRadius, endpoint_column_2_32.baseRadius, endpoint_column_2_32.length, 16, 6)
    : buildLatheGeometry({"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20});
  if (!endpoint_column_2_32) {
    mesh_column_2_32Geometry.scale(0.2, 2.15, 0.2);
  }
  const mesh_column_2_32 = new THREE.Mesh(
    mesh_column_2_32Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_column_2_32.name = "Canopy column 2";
  if (endpoint_column_2_32) {
    mesh_column_2_32.position.copy(endpoint_column_2_32.midpoint);
    mesh_column_2_32.quaternion.copy(endpoint_column_2_32.quaternion);
  }
  mesh_column_2_32.castShadow = options.castShadow ?? true;
  mesh_column_2_32.receiveShadow = options.receiveShadow ?? true;
  mesh_column_2_32.userData.sculptComponent = {"id": "column-2", "name": "Canopy column 2", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Canopy column 2: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 0.075, 0.85], "localEnd": [0.62, 2.225, 0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 2.15, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 1.15, 0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "column-capitals", "description": "turned baluster with capital"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_column_2_32.add(mesh_column_2_32);
  meshes["column-2"] = mesh_column_2_32;
  colliders["column-2"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_column_2_32);

  const endpoint_column_3_33 = makeAttachmentEndpoint(null);
  const node_column_3_33 = new THREE.Group();
  node_column_3_33.name = "Canopy column 3__pivot";
  node_column_3_33.scale.set(1, 1, 1);
  if (endpoint_column_3_33) {
    node_column_3_33.position.copy(endpoint_column_3_33.start);
    node_column_3_33.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_column_3_33.position.set(-0.62, 1.15, 0.85);
    node_column_3_33.rotation.set(0.0, 0.0, 0.0);
  }
  node_column_3_33.userData.sculptComponent = {"id": "column-3", "name": "Canopy column 3", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Canopy column 3: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.62, 0.075, 0.85], "localEnd": [-0.62, 2.225, 0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 2.15, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.62, 1.15, 0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "column-capitals", "description": "turned baluster with capital"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_column_3_33.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_column_3_33);
  nodes["column-3"] = node_column_3_33;
  const mesh_column_3_33Geometry = endpoint_column_3_33
    ? new THREE.CylinderGeometry(endpoint_column_3_33.endRadius, endpoint_column_3_33.baseRadius, endpoint_column_3_33.length, 16, 6)
    : buildLatheGeometry({"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20});
  if (!endpoint_column_3_33) {
    mesh_column_3_33Geometry.scale(0.2, 2.15, 0.2);
  }
  const mesh_column_3_33 = new THREE.Mesh(
    mesh_column_3_33Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_column_3_33.name = "Canopy column 3";
  if (endpoint_column_3_33) {
    mesh_column_3_33.position.copy(endpoint_column_3_33.midpoint);
    mesh_column_3_33.quaternion.copy(endpoint_column_3_33.quaternion);
  }
  mesh_column_3_33.castShadow = options.castShadow ?? true;
  mesh_column_3_33.receiveShadow = options.receiveShadow ?? true;
  mesh_column_3_33.userData.sculptComponent = {"id": "column-3", "name": "Canopy column 3", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Canopy column 3: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.42, -0.47], [0.3, -0.44], [0.24, -0.3], [0.32, -0.22], [0.2, -0.15], [0.18, 0.3], [0.3, 0.36], [0.22, 0.4], [0.45, 0.46], [0.5, 0.5]], "segments": 20}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-0.62, 0.075, 0.85], "localEnd": [-0.62, 2.225, 0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.2, "height": 2.15, "depth": 0.2, "units": "m", "confidence": 0.75}, "transform": {"position": [-0.62, 1.15, 0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "column-capitals", "description": "turned baluster with capital"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_column_3_33.add(mesh_column_3_33);
  meshes["column-3"] = mesh_column_3_33;
  colliders["column-3"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_column_3_33);

  const endpoint_canopy_dome_34 = makeAttachmentEndpoint(null);
  const node_canopy_dome_34 = new THREE.Group();
  node_canopy_dome_34.name = "Bell dome canopy__pivot";
  node_canopy_dome_34.scale.set(1, 1, 1);
  if (endpoint_canopy_dome_34) {
    node_canopy_dome_34.position.copy(endpoint_canopy_dome_34.start);
    node_canopy_dome_34.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_canopy_dome_34.position.set(0.0, 2.25, 0.0);
    node_canopy_dome_34.rotation.set(0.0, 0.0, 0.0);
  }
  node_canopy_dome_34.userData.sculptComponent = {"id": "canopy-dome", "name": "Bell dome canopy", "level": "macro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "continuous-sculpt", "topologyRationale": "Bell dome canopy: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, 0.0], [0.48, 0.05], [0.42, 0.08], [0.44, 0.14], [0.44, 0.22], [0.42, 0.34], [0.37, 0.48], [0.29, 0.6], [0.19, 0.69], [0.09, 0.74], [0.0, 0.76]], "segments": 48}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 1.625, 0.0], "localEnd": [0.0, 2.875, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 2.5, "height": 1.25, "depth": 2.9, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 2.25, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "dome-lotus-ribs", "description": "embossed bands"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_canopy_dome_34.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_canopy_dome_34);
  nodes["canopy-dome"] = node_canopy_dome_34;
  const mesh_canopy_dome_34Geometry = endpoint_canopy_dome_34
    ? new THREE.CylinderGeometry(endpoint_canopy_dome_34.endRadius, endpoint_canopy_dome_34.baseRadius, endpoint_canopy_dome_34.length, 16, 6)
    : buildLatheGeometry({"points": [[0.5, 0.0], [0.48, 0.05], [0.42, 0.08], [0.44, 0.14], [0.44, 0.22], [0.42, 0.34], [0.37, 0.48], [0.29, 0.6], [0.19, 0.69], [0.09, 0.74], [0.0, 0.76]], "segments": 48});
  if (!endpoint_canopy_dome_34) {
    mesh_canopy_dome_34Geometry.scale(2.5, 1.25, 2.9);
  }
  const mesh_canopy_dome_34 = new THREE.Mesh(
    mesh_canopy_dome_34Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_canopy_dome_34.name = "Bell dome canopy";
  if (endpoint_canopy_dome_34) {
    mesh_canopy_dome_34.position.copy(endpoint_canopy_dome_34.midpoint);
    mesh_canopy_dome_34.quaternion.copy(endpoint_canopy_dome_34.quaternion);
  }
  mesh_canopy_dome_34.castShadow = options.castShadow ?? true;
  mesh_canopy_dome_34.receiveShadow = options.receiveShadow ?? true;
  mesh_canopy_dome_34.userData.sculptComponent = {"id": "canopy-dome", "name": "Bell dome canopy", "level": "macro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "continuous-sculpt", "topologyRationale": "Bell dome canopy: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, 0.0], [0.48, 0.05], [0.42, 0.08], [0.44, 0.14], [0.44, 0.22], [0.42, 0.34], [0.37, 0.48], [0.29, 0.6], [0.19, 0.69], [0.09, 0.74], [0.0, 0.76]], "segments": 48}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 1.625, 0.0], "localEnd": [0.0, 2.875, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 2.5, "height": 1.25, "depth": 2.9, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 2.25, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "dome-lotus-ribs", "description": "embossed bands"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_canopy_dome_34.add(mesh_canopy_dome_34);
  meshes["canopy-dome"] = mesh_canopy_dome_34;
  colliders["canopy-dome"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_canopy_dome_34);

  const endpoint_dome_rim_35 = makeAttachmentEndpoint(null);
  const node_dome_rim_35 = new THREE.Group();
  node_dome_rim_35.name = "Flared rim band__pivot";
  node_dome_rim_35.scale.set(1, 1, 1);
  if (endpoint_dome_rim_35) {
    node_dome_rim_35.position.copy(endpoint_dome_rim_35.start);
    node_dome_rim_35.rotation.set(1.5707963267948966, 0.0, 0.0);
  } else {
    node_dome_rim_35.position.set(0.0, 2.27, 0.0);
    node_dome_rim_35.rotation.set(1.5707963267948966, 0.0, 0.0);
  }
  node_dome_rim_35.userData.sculptComponent = {"id": "dome-rim", "name": "Flared rim band", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Flared rim band: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.05}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 2.27, -1.475], "localEnd": [0.0, 2.27, 1.475], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 2.95, "height": 2.95, "depth": 2.95, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 2.27, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_dome_rim_35.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_dome_rim_35);
  nodes["dome-rim"] = node_dome_rim_35;
  const mesh_dome_rim_35Geometry = endpoint_dome_rim_35
    ? new THREE.CylinderGeometry(endpoint_dome_rim_35.endRadius, endpoint_dome_rim_35.baseRadius, endpoint_dome_rim_35.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.0225, 12, 48);
  if (!endpoint_dome_rim_35) {
    mesh_dome_rim_35Geometry.scale(2.95, 2.95, 2.95);
  }
  const mesh_dome_rim_35 = new THREE.Mesh(
    mesh_dome_rim_35Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_dome_rim_35.name = "Flared rim band";
  if (endpoint_dome_rim_35) {
    mesh_dome_rim_35.position.copy(endpoint_dome_rim_35.midpoint);
    mesh_dome_rim_35.quaternion.copy(endpoint_dome_rim_35.quaternion);
  }
  mesh_dome_rim_35.castShadow = options.castShadow ?? true;
  mesh_dome_rim_35.receiveShadow = options.receiveShadow ?? true;
  mesh_dome_rim_35.userData.sculptComponent = {"id": "dome-rim", "name": "Flared rim band", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Flared rim band: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.05}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 2.27, -1.475], "localEnd": [0.0, 2.27, 1.475], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 2.95, "height": 2.95, "depth": 2.95, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 2.27, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_dome_rim_35.add(mesh_dome_rim_35);
  meshes["dome-rim"] = mesh_dome_rim_35;
  colliders["dome-rim"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_dome_rim_35);

  const endpoint_dome_band_36 = makeAttachmentEndpoint(null);
  const node_dome_band_36 = new THREE.Group();
  node_dome_band_36.name = "Embossed dome band__pivot";
  node_dome_band_36.scale.set(1, 1, 1);
  if (endpoint_dome_band_36) {
    node_dome_band_36.position.copy(endpoint_dome_band_36.start);
    node_dome_band_36.rotation.set(1.5707963267948966, 0.0, 0.0);
  } else {
    node_dome_band_36.position.set(0.0, 2.62, 0.0);
    node_dome_band_36.rotation.set(1.5707963267948966, 0.0, 0.0);
  }
  node_dome_band_36.userData.sculptComponent = {"id": "dome-band", "name": "Embossed dome band", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Embossed dome band: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.04}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 2.62, -1.175], "localEnd": [0.0, 2.62, 1.175], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 2.35, "height": 2.35, "depth": 2.35, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 2.62, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_dome_band_36.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_dome_band_36);
  nodes["dome-band"] = node_dome_band_36;
  const mesh_dome_band_36Geometry = endpoint_dome_band_36
    ? new THREE.CylinderGeometry(endpoint_dome_band_36.endRadius, endpoint_dome_band_36.baseRadius, endpoint_dome_band_36.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.018, 12, 48);
  if (!endpoint_dome_band_36) {
    mesh_dome_band_36Geometry.scale(2.35, 2.35, 2.35);
  }
  const mesh_dome_band_36 = new THREE.Mesh(
    mesh_dome_band_36Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_dome_band_36.name = "Embossed dome band";
  if (endpoint_dome_band_36) {
    mesh_dome_band_36.position.copy(endpoint_dome_band_36.midpoint);
    mesh_dome_band_36.quaternion.copy(endpoint_dome_band_36.quaternion);
  }
  mesh_dome_band_36.castShadow = options.castShadow ?? true;
  mesh_dome_band_36.receiveShadow = options.receiveShadow ?? true;
  mesh_dome_band_36.userData.sculptComponent = {"id": "dome-band", "name": "Embossed dome band", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Embossed dome band: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.04}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 2.62, -1.175], "localEnd": [0.0, 2.62, 1.175], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 2.35, "height": 2.35, "depth": 2.35, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 2.62, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_dome_band_36.add(mesh_dome_band_36);
  meshes["dome-band"] = mesh_dome_band_36;
  colliders["dome-band"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_dome_band_36);

  const endpoint_dome_band2_37 = makeAttachmentEndpoint(null);
  const node_dome_band2_37 = new THREE.Group();
  node_dome_band2_37.name = "Upper dome band__pivot";
  node_dome_band2_37.scale.set(1, 1, 1);
  if (endpoint_dome_band2_37) {
    node_dome_band2_37.position.copy(endpoint_dome_band2_37.start);
    node_dome_band2_37.rotation.set(1.5707963267948966, 0.0, 0.0);
  } else {
    node_dome_band2_37.position.set(0.0, 2.92, 0.0);
    node_dome_band2_37.rotation.set(1.5707963267948966, 0.0, 0.0);
  }
  node_dome_band2_37.userData.sculptComponent = {"id": "dome-band2", "name": "Upper dome band", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Upper dome band: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.05}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 2.92, -0.75], "localEnd": [0.0, 2.92, 0.75], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.5, "height": 1.5, "depth": 1.5, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 2.92, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_dome_band2_37.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_dome_band2_37);
  nodes["dome-band2"] = node_dome_band2_37;
  const mesh_dome_band2_37Geometry = endpoint_dome_band2_37
    ? new THREE.CylinderGeometry(endpoint_dome_band2_37.endRadius, endpoint_dome_band2_37.baseRadius, endpoint_dome_band2_37.length, 16, 6)
    : new THREE.TorusGeometry(0.45, 0.0225, 12, 48);
  if (!endpoint_dome_band2_37) {
    mesh_dome_band2_37Geometry.scale(1.5, 1.5, 1.5);
  }
  const mesh_dome_band2_37 = new THREE.Mesh(
    mesh_dome_band2_37Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_dome_band2_37.name = "Upper dome band";
  if (endpoint_dome_band2_37) {
    mesh_dome_band2_37.position.copy(endpoint_dome_band2_37.midpoint);
    mesh_dome_band2_37.quaternion.copy(endpoint_dome_band2_37.quaternion);
  }
  mesh_dome_band2_37.castShadow = options.castShadow ?? true;
  mesh_dome_band2_37.receiveShadow = options.receiveShadow ?? true;
  mesh_dome_band2_37.userData.sculptComponent = {"id": "dome-band2", "name": "Upper dome band", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "torus", "topologyClass": "assembled-solid", "topologyRationale": "Upper dome band: built from a torus because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "torusTubeRatio": 0.05}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 2.92, -0.75], "localEnd": [0.0, 2.92, 0.75], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1.5, "height": 1.5, "depth": 1.5, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 2.92, 0], "rotation": [1.5707963267948966, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_dome_band2_37.add(mesh_dome_band2_37);
  meshes["dome-band2"] = mesh_dome_band2_37;
  colliders["dome-band2"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_dome_band2_37);

  const endpoint_finial_38 = makeAttachmentEndpoint(null);
  const node_finial_38 = new THREE.Group();
  node_finial_38.name = "Tiered kalasha finial__pivot";
  node_finial_38.scale.set(1, 1, 1);
  if (endpoint_finial_38) {
    node_finial_38.position.copy(endpoint_finial_38.start);
    node_finial_38.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_finial_38.position.set(0.0, 3.6, 0.0);
    node_finial_38.rotation.set(0.0, 0.0, 0.0);
  }
  node_finial_38.userData.sculptComponent = {"id": "finial", "name": "Tiered kalasha finial", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Tiered kalasha finial: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.45, -0.44], [0.3, -0.4], [0.38, -0.34], [0.25, -0.28], [0.42, -0.18], [0.45, -0.08], [0.3, 0.02], [0.18, 0.08], [0.28, 0.14], [0.12, 0.2], [0.06, 0.4], [0.0, 0.5]], "segments": 32}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 3.125, 0.0], "localEnd": [0.0, 4.075, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.42, "height": 0.95, "depth": 0.42, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 3.6, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "finial-kalasha", "description": "stacked rings + kalasha + spike"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_finial_38.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_finial_38);
  nodes["finial"] = node_finial_38;
  const mesh_finial_38Geometry = endpoint_finial_38
    ? new THREE.CylinderGeometry(endpoint_finial_38.endRadius, endpoint_finial_38.baseRadius, endpoint_finial_38.length, 16, 6)
    : buildLatheGeometry({"points": [[0.5, -0.5], [0.45, -0.44], [0.3, -0.4], [0.38, -0.34], [0.25, -0.28], [0.42, -0.18], [0.45, -0.08], [0.3, 0.02], [0.18, 0.08], [0.28, 0.14], [0.12, 0.2], [0.06, 0.4], [0.0, 0.5]], "segments": 32});
  if (!endpoint_finial_38) {
    mesh_finial_38Geometry.scale(0.42, 0.95, 0.42);
  }
  const mesh_finial_38 = new THREE.Mesh(
    mesh_finial_38Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_finial_38.name = "Tiered kalasha finial";
  if (endpoint_finial_38) {
    mesh_finial_38.position.copy(endpoint_finial_38.midpoint);
    mesh_finial_38.quaternion.copy(endpoint_finial_38.quaternion);
  }
  mesh_finial_38.castShadow = options.castShadow ?? true;
  mesh_finial_38.receiveShadow = options.receiveShadow ?? true;
  mesh_finial_38.userData.sculptComponent = {"id": "finial", "name": "Tiered kalasha finial", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "lathe", "topologyClass": "assembled-solid", "topologyRationale": "Tiered kalasha finial: built from a lathe because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "latheProfile": {"points": [[0.5, -0.5], [0.45, -0.44], [0.3, -0.4], [0.38, -0.34], [0.25, -0.28], [0.42, -0.18], [0.45, -0.08], [0.3, 0.02], [0.18, 0.08], [0.28, 0.14], [0.12, 0.2], [0.06, 0.4], [0.0, 0.5]], "segments": 32}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, 3.125, 0.0], "localEnd": [0.0, 4.075, 0.0], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.42, "height": 0.95, "depth": 0.42, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 3.6, 0], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "finial-kalasha", "description": "stacked rings + kalasha + spike"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_finial_38.add(mesh_finial_38);
  meshes["finial"] = mesh_finial_38;
  colliders["finial"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_finial_38);

  const attachment_flag_mast_39 = {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 1.4, -0.85], "localEnd": [0.62, 5.0, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.03, "endRadius": 0.03, "evidenceRefs": ["full-object"]};
  const endpoint_flag_mast_39 = makeAttachmentEndpoint(attachment_flag_mast_39);
  const node_flag_mast_39 = new THREE.Group();
  node_flag_mast_39.name = "Flag mast__pivot";
  node_flag_mast_39.scale.set(1, 1, 1);
  if (endpoint_flag_mast_39) {
    node_flag_mast_39.position.copy(endpoint_flag_mast_39.start);
    node_flag_mast_39.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_flag_mast_39.position.set(0.62, 3.2, -0.85);
    node_flag_mast_39.rotation.set(0.0, 0.0, 0.0);
  }
  node_flag_mast_39.userData.sculptComponent = {"id": "flag-mast", "name": "Flag mast", "level": "macro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Flag mast: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 1.4, -0.85], "localEnd": [0.62, 5.0, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.03, "endRadius": 0.03, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.06, "height": 3.6, "depth": 0.06, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 3.2, -0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_flag_mast_39.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_flag_mast_39);
  nodes["flag-mast"] = node_flag_mast_39;
  const mesh_flag_mast_39Geometry = endpoint_flag_mast_39
    ? new THREE.CylinderGeometry(endpoint_flag_mast_39.endRadius, endpoint_flag_mast_39.baseRadius, endpoint_flag_mast_39.length, 16, 6)
    : new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 8);
  if (!endpoint_flag_mast_39) {
    mesh_flag_mast_39Geometry.scale(0.06, 3.6, 0.06);
  }
  const mesh_flag_mast_39 = new THREE.Mesh(
    mesh_flag_mast_39Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_flag_mast_39.name = "Flag mast";
  if (endpoint_flag_mast_39) {
    mesh_flag_mast_39.position.copy(endpoint_flag_mast_39.midpoint);
    mesh_flag_mast_39.quaternion.copy(endpoint_flag_mast_39.quaternion);
  }
  mesh_flag_mast_39.castShadow = options.castShadow ?? true;
  mesh_flag_mast_39.receiveShadow = options.receiveShadow ?? true;
  mesh_flag_mast_39.userData.sculptComponent = {"id": "flag-mast", "name": "Flag mast", "level": "macro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Flag mast: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 1.4, -0.85], "localEnd": [0.62, 5.0, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.03, "endRadius": 0.03, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.06, "height": 3.6, "depth": 0.06, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 3.2, -0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_flag_mast_39.add(mesh_flag_mast_39);
  meshes["flag-mast"] = mesh_flag_mast_39;
  colliders["flag-mast"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_flag_mast_39);

  const endpoint_pennant_40 = makeAttachmentEndpoint(null);
  const node_pennant_40 = new THREE.Group();
  node_pennant_40.name = "Swallow-tail pennant__pivot";
  node_pennant_40.scale.set(1, 1, 1);
  if (endpoint_pennant_40) {
    node_pennant_40.position.copy(endpoint_pennant_40.start);
    node_pennant_40.rotation.set(0.0, -1.5707963267948966, 0.0);
  } else {
    node_pennant_40.position.set(0.62, 4.25, -0.83);
    node_pennant_40.rotation.set(0.0, -1.5707963267948966, 0.0);
  }
  node_pennant_40.userData.sculptComponent = {"id": "pennant", "name": "Swallow-tail pennant", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "extrude", "topologyClass": "assembled-solid", "topologyRationale": "Swallow-tail pennant: built from a extrude because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "profile2D": {"points": [[0, 0], [0, 0.62], [0.95, 0.5], [0.7, 0.3], [1.0, 0.08], [0.0, 0.0]], "depth": 0.02}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 3.75, -0.83], "localEnd": [0.62, 4.75, -0.83], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1, "height": 1, "depth": 1, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 4.25, -0.83], "rotation": [0, -1.5707963267948966, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "saffron", "materialLayers": ["saffron"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "swallowtail-pennant", "description": "saffron swallow-tail"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(232, 102, 42, 1.0)", "secondaryAlbedo": "rgba(240, 138, 58, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_pennant_40.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_pennant_40);
  nodes["pennant"] = node_pennant_40;
  const mesh_pennant_40Geometry = endpoint_pennant_40
    ? new THREE.CylinderGeometry(endpoint_pennant_40.endRadius, endpoint_pennant_40.baseRadius, endpoint_pennant_40.length, 16, 6)
    : buildExtrudeGeometry({"points": [[0, 0], [0, 0.62], [0.95, 0.5], [0.7, 0.3], [1.0, 0.08], [0.0, 0.0]], "depth": 0.02});
  if (!endpoint_pennant_40) {
    mesh_pennant_40Geometry.scale(1.0, 1.0, 1.0);
  }
  const mesh_pennant_40 = new THREE.Mesh(
    mesh_pennant_40Geometry,
    materialMap["saffron"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_pennant_40.name = "Swallow-tail pennant";
  if (endpoint_pennant_40) {
    mesh_pennant_40.position.copy(endpoint_pennant_40.midpoint);
    mesh_pennant_40.quaternion.copy(endpoint_pennant_40.quaternion);
  }
  mesh_pennant_40.castShadow = options.castShadow ?? true;
  mesh_pennant_40.receiveShadow = options.receiveShadow ?? true;
  mesh_pennant_40.userData.sculptComponent = {"id": "pennant", "name": "Swallow-tail pennant", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "extrude", "topologyClass": "assembled-solid", "topologyRationale": "Swallow-tail pennant: built from a extrude because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry", "profile2D": {"points": [[0, 0], [0, 0.62], [0.95, 0.5], [0.7, 0.3], [1.0, 0.08], [0.0, 0.0]], "depth": 0.02}}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 3.75, -0.83], "localEnd": [0.62, 4.75, -0.83], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 1, "height": 1, "depth": 1, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 4.25, -0.83], "rotation": [0, -1.5707963267948966, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "saffron", "materialLayers": ["saffron"], "deformations": [], "joints": [], "seams": [], "localFeatures": [{"id": "swallowtail-pennant", "description": "saffron swallow-tail"}], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(232, 102, 42, 1.0)", "secondaryAlbedo": "rgba(240, 138, 58, 1.0)", "materialClass": "fabric", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_pennant_40.add(mesh_pennant_40);
  meshes["pennant"] = mesh_pennant_40;
  colliders["pennant"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_pennant_40);

  const endpoint_flag_knob_41 = makeAttachmentEndpoint(null);
  const node_flag_knob_41 = new THREE.Group();
  node_flag_knob_41.name = "Mast top knob__pivot";
  node_flag_knob_41.scale.set(1, 1, 1);
  if (endpoint_flag_knob_41) {
    node_flag_knob_41.position.copy(endpoint_flag_knob_41.start);
    node_flag_knob_41.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_flag_knob_41.position.set(0.62, 5.02, -0.85);
    node_flag_knob_41.rotation.set(0.0, 0.0, 0.0);
  }
  node_flag_knob_41.userData.sculptComponent = {"id": "flag-knob", "name": "Mast top knob", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "sphere", "topologyClass": "assembled-solid", "topologyRationale": "Mast top knob: built from a sphere because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 4.96, -0.85], "localEnd": [0.62, 5.08, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.12, "height": 0.12, "depth": 0.12, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 5.02, -0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_flag_knob_41.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_flag_knob_41);
  nodes["flag-knob"] = node_flag_knob_41;
  const mesh_flag_knob_41Geometry = endpoint_flag_knob_41
    ? new THREE.CylinderGeometry(endpoint_flag_knob_41.endRadius, endpoint_flag_knob_41.baseRadius, endpoint_flag_knob_41.length, 16, 6)
    : new THREE.SphereGeometry(0.5, 32, 20);
  if (!endpoint_flag_knob_41) {
    mesh_flag_knob_41Geometry.scale(0.12, 0.12, 0.12);
  }
  const mesh_flag_knob_41 = new THREE.Mesh(
    mesh_flag_knob_41Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_flag_knob_41.name = "Mast top knob";
  if (endpoint_flag_knob_41) {
    mesh_flag_knob_41.position.copy(endpoint_flag_knob_41.midpoint);
    mesh_flag_knob_41.quaternion.copy(endpoint_flag_knob_41.quaternion);
  }
  mesh_flag_knob_41.castShadow = options.castShadow ?? true;
  mesh_flag_knob_41.receiveShadow = options.receiveShadow ?? true;
  mesh_flag_knob_41.userData.sculptComponent = {"id": "flag-knob", "name": "Mast top knob", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "sphere", "topologyClass": "assembled-solid", "topologyRationale": "Mast top knob: built from a sphere because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.62, 4.96, -0.85], "localEnd": [0.62, 5.08, -0.85], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.12, "height": 0.12, "depth": 0.12, "units": "m", "confidence": 0.75}, "transform": {"position": [0.62, 5.02, -0.85], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_flag_knob_41.add(mesh_flag_knob_41);
  meshes["flag-knob"] = mesh_flag_knob_41;
  colliders["flag-knob"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_flag_knob_41);

  const attachment_pole_42 = {"parentSocket": "root", "parentId": "root", "localStart": [0.0, -0.0544, 0.9751], "localEnd": [0.0, 0.4544, 3.5249], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]};
  const endpoint_pole_42 = makeAttachmentEndpoint(attachment_pole_42);
  const node_pole_42 = new THREE.Group();
  node_pole_42.name = "Draught pole__pivot";
  node_pole_42.scale.set(1, 1, 1);
  if (endpoint_pole_42) {
    node_pole_42.position.copy(endpoint_pole_42.start);
    node_pole_42.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_pole_42.position.set(0.0, 0.2, 2.25);
    node_pole_42.rotation.set(0.0, 0.0, 0.0);
  }
  node_pole_42.userData.sculptComponent = {"id": "pole", "name": "Draught pole", "level": "macro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Draught pole: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, -0.0544, 0.9751], "localEnd": [0.0, 0.4544, 3.5249], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.09, "height": 2.6, "depth": 0.09, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.2, 2.25], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_pole_42.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_pole_42);
  nodes["pole"] = node_pole_42;
  const mesh_pole_42Geometry = endpoint_pole_42
    ? new THREE.CylinderGeometry(endpoint_pole_42.endRadius, endpoint_pole_42.baseRadius, endpoint_pole_42.length, 16, 6)
    : new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 8);
  if (!endpoint_pole_42) {
    mesh_pole_42Geometry.scale(0.09, 2.6, 0.09);
  }
  const mesh_pole_42 = new THREE.Mesh(
    mesh_pole_42Geometry,
    materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_pole_42.name = "Draught pole";
  if (endpoint_pole_42) {
    mesh_pole_42.position.copy(endpoint_pole_42.midpoint);
    mesh_pole_42.quaternion.copy(endpoint_pole_42.quaternion);
  }
  mesh_pole_42.castShadow = options.castShadow ?? true;
  mesh_pole_42.receiveShadow = options.receiveShadow ?? true;
  mesh_pole_42.userData.sculptComponent = {"id": "pole", "name": "Draught pole", "level": "macro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Draught pole: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [0.0, -0.0544, 0.9751], "localEnd": [0.0, 0.4544, 3.5249], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.045, "endRadius": 0.045, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.09, "height": 2.6, "depth": 0.09, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.2, 2.25], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold-dark", "materialLayers": ["gold-dark"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(168, 114, 30, 1.0)", "secondaryAlbedo": "rgba(201, 144, 48, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_pole_42.add(mesh_pole_42);
  meshes["pole"] = mesh_pole_42;
  colliders["pole"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_pole_42);

  const attachment_yoke_43 = {"parentSocket": "root", "parentId": "root", "localStart": [1.2, 0.45, 3.5], "localEnd": [-1.2, 0.45, 3.5], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.04, "endRadius": 0.04, "evidenceRefs": ["full-object"]};
  const endpoint_yoke_43 = makeAttachmentEndpoint(attachment_yoke_43);
  const node_yoke_43 = new THREE.Group();
  node_yoke_43.name = "Yoke beam__pivot";
  node_yoke_43.scale.set(1, 1, 1);
  if (endpoint_yoke_43) {
    node_yoke_43.position.copy(endpoint_yoke_43.start);
    node_yoke_43.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_yoke_43.position.set(0.0, 0.45, 3.5);
    node_yoke_43.rotation.set(0.0, 0.0, 0.0);
  }
  node_yoke_43.userData.sculptComponent = {"id": "yoke", "name": "Yoke beam", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Yoke beam: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [1.2, 0.45, 3.5], "localEnd": [-1.2, 0.45, 3.5], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.04, "endRadius": 0.04, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.08, "height": 2.4, "depth": 0.08, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.45, 3.5], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_yoke_43.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_yoke_43);
  nodes["yoke"] = node_yoke_43;
  const mesh_yoke_43Geometry = endpoint_yoke_43
    ? new THREE.CylinderGeometry(endpoint_yoke_43.endRadius, endpoint_yoke_43.baseRadius, endpoint_yoke_43.length, 16, 6)
    : new THREE.CylinderGeometry(0.5, 0.5, 1, 24, 8);
  if (!endpoint_yoke_43) {
    mesh_yoke_43Geometry.scale(0.08, 2.4, 0.08);
  }
  const mesh_yoke_43 = new THREE.Mesh(
    mesh_yoke_43Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_yoke_43.name = "Yoke beam";
  if (endpoint_yoke_43) {
    mesh_yoke_43.position.copy(endpoint_yoke_43.midpoint);
    mesh_yoke_43.quaternion.copy(endpoint_yoke_43.quaternion);
  }
  mesh_yoke_43.castShadow = options.castShadow ?? true;
  mesh_yoke_43.receiveShadow = options.receiveShadow ?? true;
  mesh_yoke_43.userData.sculptComponent = {"id": "yoke", "name": "Yoke beam", "level": "meso", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "cylinder", "topologyClass": "assembled-solid", "topologyRationale": "Yoke beam: built from a cylinder because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [1.2, 0.45, 3.5], "localEnd": [-1.2, 0.45, 3.5], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.04, "endRadius": 0.04, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.08, "height": 2.4, "depth": 0.08, "units": "m", "confidence": 0.75}, "transform": {"position": [0, 0.45, 3.5], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_yoke_43.add(mesh_yoke_43);
  meshes["yoke"] = mesh_yoke_43;
  colliders["yoke"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_yoke_43);

  const endpoint_yoke_cap_0_44 = makeAttachmentEndpoint(null);
  const node_yoke_cap_0_44 = new THREE.Group();
  node_yoke_cap_0_44.name = "Yoke end cap 0__pivot";
  node_yoke_cap_0_44.scale.set(1, 1, 1);
  if (endpoint_yoke_cap_0_44) {
    node_yoke_cap_0_44.position.copy(endpoint_yoke_cap_0_44.start);
    node_yoke_cap_0_44.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_yoke_cap_0_44.position.set(-1.1, 0.45, 3.5);
    node_yoke_cap_0_44.rotation.set(0.0, 0.0, 0.0);
  }
  node_yoke_cap_0_44.userData.sculptComponent = {"id": "yoke-cap-0", "name": "Yoke end cap 0", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "sphere", "topologyClass": "assembled-solid", "topologyRationale": "Yoke end cap 0: built from a sphere because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-1.1, 0.38, 3.5], "localEnd": [-1.1, 0.52, 3.5], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.14, "height": 0.14, "depth": 0.14, "units": "m", "confidence": 0.75}, "transform": {"position": [-1.1, 0.45, 3.5], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_yoke_cap_0_44.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_yoke_cap_0_44);
  nodes["yoke-cap-0"] = node_yoke_cap_0_44;
  const mesh_yoke_cap_0_44Geometry = endpoint_yoke_cap_0_44
    ? new THREE.CylinderGeometry(endpoint_yoke_cap_0_44.endRadius, endpoint_yoke_cap_0_44.baseRadius, endpoint_yoke_cap_0_44.length, 16, 6)
    : new THREE.SphereGeometry(0.5, 32, 20);
  if (!endpoint_yoke_cap_0_44) {
    mesh_yoke_cap_0_44Geometry.scale(0.14, 0.14, 0.14);
  }
  const mesh_yoke_cap_0_44 = new THREE.Mesh(
    mesh_yoke_cap_0_44Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_yoke_cap_0_44.name = "Yoke end cap 0";
  if (endpoint_yoke_cap_0_44) {
    mesh_yoke_cap_0_44.position.copy(endpoint_yoke_cap_0_44.midpoint);
    mesh_yoke_cap_0_44.quaternion.copy(endpoint_yoke_cap_0_44.quaternion);
  }
  mesh_yoke_cap_0_44.castShadow = options.castShadow ?? true;
  mesh_yoke_cap_0_44.receiveShadow = options.receiveShadow ?? true;
  mesh_yoke_cap_0_44.userData.sculptComponent = {"id": "yoke-cap-0", "name": "Yoke end cap 0", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "sphere", "topologyClass": "assembled-solid", "topologyRationale": "Yoke end cap 0: built from a sphere because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [-1.1, 0.38, 3.5], "localEnd": [-1.1, 0.52, 3.5], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.14, "height": 0.14, "depth": 0.14, "units": "m", "confidence": 0.75}, "transform": {"position": [-1.1, 0.45, 3.5], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_yoke_cap_0_44.add(mesh_yoke_cap_0_44);
  meshes["yoke-cap-0"] = mesh_yoke_cap_0_44;
  colliders["yoke-cap-0"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_yoke_cap_0_44);

  const endpoint_yoke_cap_1_45 = makeAttachmentEndpoint(null);
  const node_yoke_cap_1_45 = new THREE.Group();
  node_yoke_cap_1_45.name = "Yoke end cap 1__pivot";
  node_yoke_cap_1_45.scale.set(1, 1, 1);
  if (endpoint_yoke_cap_1_45) {
    node_yoke_cap_1_45.position.copy(endpoint_yoke_cap_1_45.start);
    node_yoke_cap_1_45.rotation.set(0.0, 0.0, 0.0);
  } else {
    node_yoke_cap_1_45.position.set(1.1, 0.45, 3.5);
    node_yoke_cap_1_45.rotation.set(0.0, 0.0, 0.0);
  }
  node_yoke_cap_1_45.userData.sculptComponent = {"id": "yoke-cap-1", "name": "Yoke end cap 1", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "sphere", "topologyClass": "assembled-solid", "topologyRationale": "Yoke end cap 1: built from a sphere because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [1.1, 0.38, 3.5], "localEnd": [1.1, 0.52, 3.5], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.14, "height": 0.14, "depth": 0.14, "units": "m", "confidence": 0.75}, "transform": {"position": [1.1, 0.45, 3.5], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_yoke_cap_1_45.userData.actionProfile = {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}};
  (nodes["root"] ?? root).add(node_yoke_cap_1_45);
  nodes["yoke-cap-1"] = node_yoke_cap_1_45;
  const mesh_yoke_cap_1_45Geometry = endpoint_yoke_cap_1_45
    ? new THREE.CylinderGeometry(endpoint_yoke_cap_1_45.endRadius, endpoint_yoke_cap_1_45.baseRadius, endpoint_yoke_cap_1_45.length, 16, 6)
    : new THREE.SphereGeometry(0.5, 32, 20);
  if (!endpoint_yoke_cap_1_45) {
    mesh_yoke_cap_1_45Geometry.scale(0.14, 0.14, 0.14);
  }
  const mesh_yoke_cap_1_45 = new THREE.Mesh(
    mesh_yoke_cap_1_45Geometry,
    materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 })
  );
  mesh_yoke_cap_1_45.name = "Yoke end cap 1";
  if (endpoint_yoke_cap_1_45) {
    mesh_yoke_cap_1_45.position.copy(endpoint_yoke_cap_1_45.midpoint);
    mesh_yoke_cap_1_45.quaternion.copy(endpoint_yoke_cap_1_45.quaternion);
  }
  mesh_yoke_cap_1_45.castShadow = options.castShadow ?? true;
  mesh_yoke_cap_1_45.receiveShadow = options.receiveShadow ?? true;
  mesh_yoke_cap_1_45.userData.sculptComponent = {"id": "yoke-cap-1", "name": "Yoke end cap 1", "level": "micro", "role": "structure", "importance": 1.0, "confidence": 0.75, "primitive": "sphere", "topologyClass": "assembled-solid", "topologyRationale": "Yoke end cap 1: built from a sphere because the painted form reads as that solid.", "geometryDescriptor": {"topologyIntent": "low-poly blockout with bevel-ready edges", "edgeTreatment": {"type": "none", "bevelRadius": 0.0, "segments": 1}, "deformationStack": [], "uvStrategy": "generated procedural coordinates", "normalStrategy": "vertex normals from generated geometry"}, "parent": "root", "attachment": {"parentSocket": "root", "parentId": "root", "localStart": [1.1, 0.38, 3.5], "localEnd": [1.1, 0.52, 3.5], "contactType": "embed", "embedDepth": 0.02, "gapTolerance": 0.01, "baseRadius": 0.05, "endRadius": 0.05, "evidenceRefs": ["full-object"]}, "dimensions": {"width": 0.14, "height": 0.14, "depth": 0.14, "units": "m", "confidence": 0.75}, "transform": {"position": [1.1, 0.45, 3.5], "rotation": [0, 0, 0]}, "actionProfile": {"animationRole": "structure", "pivot": {"mode": "center", "localPosition": [0, 0, 0], "axis": [0, 1, 0], "confidence": 0.5}, "transformChannels": {"translate": true, "rotate": true, "scale": true, "bend": false, "twist": false, "detach": false, "visibility": true, "materialState": true}, "sockets": [], "collider": {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"}, "constraints": [], "destruction": {"breakable": false, "fractureGroup": "root", "seamRefs": [], "detachableFragments": [], "breakImpulse": 0.0, "debrisMaterial": "base"}}, "material": "gold", "materialLayers": ["gold"], "deformations": [], "joints": [], "seams": [], "localFeatures": [], "surfaceDetail": {"macroRoughness": 0.0, "microRoughness": 0.0, "bumpAmplitude": 0.0, "normalPattern": "", "displacementPattern": "", "occlusionPattern": "", "edgeWearPattern": "", "notes": ""}, "evidenceRefs": ["full-object"], "details": [], "fidelityTier": "form", "colorMaterialRecipe": {"dominantAlbedo": "rgba(217, 164, 65, 1.0)", "secondaryAlbedo": "rgba(245, 210, 122, 1.0)", "materialClass": "metal", "materialClassConfidence": 0.8, "evidenceRefs": ["full-object"]}};
  node_yoke_cap_1_45.add(mesh_yoke_cap_1_45);
  meshes["yoke-cap-1"] = mesh_yoke_cap_1_45;
  colliders["yoke-cap-1"] = {"type": "box", "offset": [0, 0, 0], "scale": [1, 1, 1], "isTrigger": false, "notes": "box proxy"};
  destructionGroups["root"] ??= [];
  destructionGroups["root"].push(node_yoke_cap_1_45);

  // repetition system: spokes-l (InstancedMesh, radial, count=16, level=micro)
  {
    const parent = nodes["wheel-l"] ?? root;
    const geo = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
    const mat = materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 });
    // Contract (PLAN_1.5 WS-E): instanceScale is ABSOLUTE, in the parent pivot's
    // local units -- it is never multiplied by the parent component's own declared
    // dimensional scale. This falls out of the same fix as componentTree: the pivot
    // Group this cluster is parented to always carries identity scale (dimensions are
    // baked into that component's OWN geometry, not exposed on the Group), so an
    // instanced fastener/tooth/spoke sized [0.05, 0.05, 0.05] renders at exactly that
    // size regardless of how non-uniformly its host component is shaped, and a
    // `radial` ring's placement stays circular instead of being squashed into an
    // ellipse by a non-uniform host.
    const scl = [0.8, 0.045, 0.045];
    const axis = new THREE.Vector3(0.0, 0.0, 1.0).normalize();
    const radius = 0.8;
    const seed = Math.abs(axis.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    const perp = new THREE.Vector3().crossVectors(axis, seed).normalize();
    // One InstancedMesh = one draw call for all repeated parts (teeth/fasteners/spokes),
    // replacing the former per-instance Mesh clone loop (real-time perf principle).
    const cluster = new THREE.InstancedMesh(geo, mat, 16);
    const _m = new THREE.Matrix4();
    const _p = new THREE.Vector3();
    const _q = new THREE.Quaternion();
    const _s = new THREE.Vector3(scl[0], scl[1], scl[2]);
    for (let i = 0; i < 16; i++) {
      const ang = ((0.0) + (i * 360) / 16) * Math.PI / 180;
      const dir = perp.clone().applyQuaternion(new THREE.Quaternion().setFromAxisAngle(axis, ang));
      _p.copy(radius > 0 ? dir.clone().multiplyScalar(radius * 0.5) : new THREE.Vector3());
      _q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
      _m.compose(_p, _q, _s);
      cluster.setMatrixAt(i, _m);
    }
    cluster.instanceMatrix.needsUpdate = true;
    cluster.castShadow = options.castShadow ?? true;
    cluster.receiveShadow = options.receiveShadow ?? true;
    cluster.name = "spokes-l";
    parent.add(cluster);
  }

  // repetition system: spokes-r (InstancedMesh, radial, count=16, level=micro)
  {
    const parent = nodes["wheel-r"] ?? root;
    const geo = new THREE.BoxGeometry(1, 1, 1, 4, 4, 4);
    const mat = materialMap["gold-dark"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 });
    // Contract (PLAN_1.5 WS-E): instanceScale is ABSOLUTE, in the parent pivot's
    // local units -- it is never multiplied by the parent component's own declared
    // dimensional scale. This falls out of the same fix as componentTree: the pivot
    // Group this cluster is parented to always carries identity scale (dimensions are
    // baked into that component's OWN geometry, not exposed on the Group), so an
    // instanced fastener/tooth/spoke sized [0.05, 0.05, 0.05] renders at exactly that
    // size regardless of how non-uniformly its host component is shaped, and a
    // `radial` ring's placement stays circular instead of being squashed into an
    // ellipse by a non-uniform host.
    const scl = [0.8, 0.045, 0.045];
    const axis = new THREE.Vector3(0.0, 0.0, 1.0).normalize();
    const radius = 0.8;
    const seed = Math.abs(axis.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    const perp = new THREE.Vector3().crossVectors(axis, seed).normalize();
    // One InstancedMesh = one draw call for all repeated parts (teeth/fasteners/spokes),
    // replacing the former per-instance Mesh clone loop (real-time perf principle).
    const cluster = new THREE.InstancedMesh(geo, mat, 16);
    const _m = new THREE.Matrix4();
    const _p = new THREE.Vector3();
    const _q = new THREE.Quaternion();
    const _s = new THREE.Vector3(scl[0], scl[1], scl[2]);
    for (let i = 0; i < 16; i++) {
      const ang = ((0.0) + (i * 360) / 16) * Math.PI / 180;
      const dir = perp.clone().applyQuaternion(new THREE.Quaternion().setFromAxisAngle(axis, ang));
      _p.copy(radius > 0 ? dir.clone().multiplyScalar(radius * 0.5) : new THREE.Vector3());
      _q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
      _m.compose(_p, _q, _s);
      cluster.setMatrixAt(i, _m);
    }
    cluster.instanceMatrix.needsUpdate = true;
    cluster.castShadow = options.castShadow ?? true;
    cluster.receiveShadow = options.receiveShadow ?? true;
    cluster.name = "spokes-r";
    parent.add(cluster);
  }

  // repetition system: rim-pearls (InstancedMesh, radial, count=36, level=micro)
  {
    const parent = nodes["dome-rim"] ?? root;
    const geo = new THREE.SphereGeometry(0.5, 32, 20);
    const mat = materialMap["pearl"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 });
    // Contract (PLAN_1.5 WS-E): instanceScale is ABSOLUTE, in the parent pivot's
    // local units -- it is never multiplied by the parent component's own declared
    // dimensional scale. This falls out of the same fix as componentTree: the pivot
    // Group this cluster is parented to always carries identity scale (dimensions are
    // baked into that component's OWN geometry, not exposed on the Group), so an
    // instanced fastener/tooth/spoke sized [0.05, 0.05, 0.05] renders at exactly that
    // size regardless of how non-uniformly its host component is shaped, and a
    // `radial` ring's placement stays circular instead of being squashed into an
    // ellipse by a non-uniform host.
    const scl = [0.075, 0.075, 0.075];
    const axis = new THREE.Vector3(0.0, 0.0, 1.0).normalize();
    const radius = 2.72;
    const seed = Math.abs(axis.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    const perp = new THREE.Vector3().crossVectors(axis, seed).normalize();
    // One InstancedMesh = one draw call for all repeated parts (teeth/fasteners/spokes),
    // replacing the former per-instance Mesh clone loop (real-time perf principle).
    const cluster = new THREE.InstancedMesh(geo, mat, 36);
    const _m = new THREE.Matrix4();
    const _p = new THREE.Vector3();
    const _q = new THREE.Quaternion();
    const _s = new THREE.Vector3(scl[0], scl[1], scl[2]);
    for (let i = 0; i < 36; i++) {
      const ang = ((0.0) + (i * 360) / 36) * Math.PI / 180;
      const dir = perp.clone().applyQuaternion(new THREE.Quaternion().setFromAxisAngle(axis, ang));
      _p.copy(radius > 0 ? dir.clone().multiplyScalar(radius * 0.5) : new THREE.Vector3());
      _q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
      _m.compose(_p, _q, _s);
      cluster.setMatrixAt(i, _m);
    }
    cluster.instanceMatrix.needsUpdate = true;
    cluster.castShadow = options.castShadow ?? true;
    cluster.receiveShadow = options.receiveShadow ?? true;
    cluster.name = "rim-pearls";
    parent.add(cluster);
  }

  // repetition system: tassel-fringe (InstancedMesh, radial, count=28, level=micro)
  {
    const parent = nodes["dome-rim"] ?? root;
    const geo = new THREE.ConeGeometry(0.5, 1, 24, 1);
    const mat = materialMap["gold"] ?? new THREE.MeshStandardMaterial({ color: 0x888888 });
    // Contract (PLAN_1.5 WS-E): instanceScale is ABSOLUTE, in the parent pivot's
    // local units -- it is never multiplied by the parent component's own declared
    // dimensional scale. This falls out of the same fix as componentTree: the pivot
    // Group this cluster is parented to always carries identity scale (dimensions are
    // baked into that component's OWN geometry, not exposed on the Group), so an
    // instanced fastener/tooth/spoke sized [0.05, 0.05, 0.05] renders at exactly that
    // size regardless of how non-uniformly its host component is shaped, and a
    // `radial` ring's placement stays circular instead of being squashed into an
    // ellipse by a non-uniform host.
    const scl = [0.07, 0.07, 0.07];
    const axis = new THREE.Vector3(0.0, 0.0, 1.0).normalize();
    const radius = 2.8;
    const seed = Math.abs(axis.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
    const perp = new THREE.Vector3().crossVectors(axis, seed).normalize();
    // One InstancedMesh = one draw call for all repeated parts (teeth/fasteners/spokes),
    // replacing the former per-instance Mesh clone loop (real-time perf principle).
    const cluster = new THREE.InstancedMesh(geo, mat, 28);
    const _m = new THREE.Matrix4();
    const _p = new THREE.Vector3();
    const _q = new THREE.Quaternion();
    const _s = new THREE.Vector3(scl[0], scl[1], scl[2]);
    for (let i = 0; i < 28; i++) {
      const ang = ((6.0) + (i * 360) / 28) * Math.PI / 180;
      const dir = perp.clone().applyQuaternion(new THREE.Quaternion().setFromAxisAngle(axis, ang));
      _p.copy(radius > 0 ? dir.clone().multiplyScalar(radius * 0.5) : new THREE.Vector3());
      _q.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir);
      _m.compose(_p, _q, _s);
      cluster.setMatrixAt(i, _m);
    }
    cluster.instanceMatrix.needsUpdate = true;
    cluster.castShadow = options.castShadow ?? true;
    cluster.receiveShadow = options.receiveShadow ?? true;
    cluster.name = "tassel-fringe";
    parent.add(cluster);
  }

  root.userData.sculptRuntime = { nodes, meshes, sockets, colliders, destructionGroups } satisfies ProceduralModelRuntime;
  root.userData.lookDevTargets = {"qualityPriority": "reference-fidelity", "materialPass": {"albedoPaletteRequired": true, "roughnessVariationRequired": true, "normalOrBumpRequired": true, "localOverridesRequired": true, "minimumTextureResolution": 1024, "preferredTextureResolution": 2048, "independentMapChannels": ["albedo", "roughness", "height", "normal", "ambient-occlusion"], "requiredSurfaceFrequencyBands": ["macro", "meso", "micro"], "geometryReliefRequiredWhenSilhouetteAffected": true, "referencePbrExtraction": {"requiredWhenSourceImagePresent": true, "targetThreshold": 0.7, "stopOnLowConfidence": true, "script": "forge/stage1_intake/extract_pbr_evidence.py", "acceptedLimitation": "single-image extraction is reference-derived inference, not exact photogrammetry"}, "mustAvoid": ["single flat albedo per material", "uniform roughness", "albedo texture reused as roughness/height/normal/AO", "single-frequency random noise", "plastic-looking smooth bark, stone, cloth, foliage, or aged material", "local color/detail described only in prose without material masks", "claiming exact PBR recovery when confidence is below the target threshold"]}, "lightingPass": {"requiredTerms": ["key light", "fill light", "rim or environment light", "exposure", "tone mapping", "background", "contact shadow"], "mustAvoid": ["ambient-only lighting", "flat value range", "missing contact shadow", "reference lighting copied without separating material readability"]}, "screenshotReview": ["Compare albedo palette and local color zones.", "Compare roughness/normal/bump response under light.", "Compare cavity dirt, edge wear, stains, moss, scratches, or other local masks.", "Compare key/fill/rim structure, exposure, tone mapping, background, and contact shadows.", "Capture a neutral-light render to verify material readability without reference lighting.", "Capture a grazing-light close-up to expose flat normals, uniform roughness, tiling, and plastic highlights.", "Capture a reference-matched render from the same camera framing as the source."]};
  root.userData.actionReadiness = {
    note: 'Use root.userData.sculptRuntime.nodes for transforms, sockets for attachments, colliders for physics proxies, and destructionGroups for breakable sets.',
  };
  return root;
}

export function createMahabharataWarChariotLookDevLights(
  mode: 'neutral' | 'grazing' | 'reference' = 'neutral',
): THREE.Group {
  const lights = new THREE.Group();
  lights.name = "Mahabharata War Chariot look-dev lights";
  const hemi = new THREE.HemisphereLight(
    mode === 'reference' ? 0xfff0d6 : 0xf2f4ff,
    0x363b42,
    mode === 'grazing' ? 0.28 : mode === 'reference' ? 0.72 : 0.85,
  );
  lights.add(hemi);
  const key = new THREE.DirectionalLight(
    mode === 'reference' ? 0xffcf8a : 0xfff4e8,
    mode === 'grazing' ? 4.2 : mode === 'reference' ? 2.6 : 2.15,
  );
  if (mode === 'grazing') key.position.set(7.5, 1.1, 4.0);
  else if (mode === 'reference') key.position.set(-4.5, 7.5, 5.0);
  else key.position.set(-4.0, 6.0, 5.5);
  key.castShadow = true;
  key.shadow.mapSize.set(4096, 4096);
  key.shadow.bias = -0.00025;
  key.shadow.normalBias = 0.018;
  key.shadow.radius = 7;
  key.shadow.blurSamples = 24;
  key.shadow.camera.near = 0.5;
  key.shadow.camera.far = 30;
  key.shadow.camera.left = -2.6;
  key.shadow.camera.right = 2.6;
  key.shadow.camera.top = 2.6;
  key.shadow.camera.bottom = -2.6;
  key.shadow.camera.updateProjectionMatrix();
  lights.add(key);
  const fill = new THREE.DirectionalLight(0xa8c4ff, mode === 'grazing' ? 0.12 : 0.42);
  fill.position.set(4.0, 3.0, 3.5);
  lights.add(fill);
  const rim = new THREE.DirectionalLight(0xfff1c4, mode === 'grazing' ? 0.28 : 0.85);
  rim.position.set(0.5, 4.5, -6.0);
  lights.add(rim);
  lights.userData.reviewMode = mode;
  lights.userData.lightingFromPhoto = [{"id": "key", "type": "directional", "direction": "upper camera-left, warm late sun", "color": "#FFE2B0", "intensity": 2.4, "notes": "hard key giving gold its hot highlights"}, {"id": "fill", "type": "hemisphere", "sky": "#9FB6E0", "ground": "#B07A40", "intensity": 0.8, "notes": "blue sky fill from the cloudy sky, warm dust bounce"}, {"id": "rim", "type": "directional", "direction": "behind, camera-right", "color": "#FFFFFF", "intensity": 1.2, "notes": "rim on the dome edge"}, {"id": "tone", "type": "environment", "notes": "ACES filmic tone mapping, exposure 1.0; ground contact shadow + ambient occlusion under the car and wheels"}];
  lights.userData.lookDevTargets = {"qualityPriority": "reference-fidelity", "materialPass": {"albedoPaletteRequired": true, "roughnessVariationRequired": true, "normalOrBumpRequired": true, "localOverridesRequired": true, "minimumTextureResolution": 1024, "preferredTextureResolution": 2048, "independentMapChannels": ["albedo", "roughness", "height", "normal", "ambient-occlusion"], "requiredSurfaceFrequencyBands": ["macro", "meso", "micro"], "geometryReliefRequiredWhenSilhouetteAffected": true, "referencePbrExtraction": {"requiredWhenSourceImagePresent": true, "targetThreshold": 0.7, "stopOnLowConfidence": true, "script": "forge/stage1_intake/extract_pbr_evidence.py", "acceptedLimitation": "single-image extraction is reference-derived inference, not exact photogrammetry"}, "mustAvoid": ["single flat albedo per material", "uniform roughness", "albedo texture reused as roughness/height/normal/AO", "single-frequency random noise", "plastic-looking smooth bark, stone, cloth, foliage, or aged material", "local color/detail described only in prose without material masks", "claiming exact PBR recovery when confidence is below the target threshold"]}, "lightingPass": {"requiredTerms": ["key light", "fill light", "rim or environment light", "exposure", "tone mapping", "background", "contact shadow"], "mustAvoid": ["ambient-only lighting", "flat value range", "missing contact shadow", "reference lighting copied without separating material readability"]}, "screenshotReview": ["Compare albedo palette and local color zones.", "Compare roughness/normal/bump response under light.", "Compare cavity dirt, edge wear, stains, moss, scratches, or other local masks.", "Compare key/fill/rim structure, exposure, tone mapping, background, and contact shadows.", "Capture a neutral-light render to verify material readability without reference lighting.", "Capture a grazing-light close-up to expose flat normals, uniform roughness, tiling, and plastic highlights.", "Capture a reference-matched render from the same camera framing as the source."]};
  return lights;
}

// PBR materials (clearcoat/iridescence/transmission/anisotropy) need an environment
// map to visually behave as intended — call this once per renderer and assign the
// result to scene.environment before rendering. No external HDR asset required.
export function createMahabharataWarChariotEnvironment(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  return texture;
}

// Plan 1.3 §3.2 — auto-framing by bounding box. The Divine Eye can only compare a
// render to the reference if the object is FRAMED consistently (an object framed
// differently scores as wrong even when its shape is right). This positions the camera
// deterministically from the object's bounding box so it fills the frame at a stable
// margin, and sets near/far to the object scale. Call after adding the model to the
// scene, and again on resize (after updating camera.aspect).
export function frameMahabharataWarChariotCamera(
  camera: THREE.PerspectiveCamera,
  object: THREE.Object3D,
  options: { margin?: number; azimuthDeg?: number; elevationDeg?: number } = {},
): void {
  const box = new THREE.Box3().setFromObject(object);
  if (box.isEmpty()) return;
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const margin = options.margin ?? 1.15;
  const maxDim = Math.max(size.x, size.y, size.z) * margin;
  const fov = (camera.fov * Math.PI) / 180;
  // distance so the largest object dimension fits vertically in the frame
  const distance = (maxDim / 2) / Math.tan(fov / 2);
  const az = ((options.azimuthDeg ?? 0) * Math.PI) / 180;
  const el = ((options.elevationDeg ?? 0) * Math.PI) / 180;
  const dir = new THREE.Vector3(
    Math.sin(az) * Math.cos(el),
    Math.sin(el),
    Math.cos(az) * Math.cos(el),
  );
  camera.position.copy(center).addScaledVector(dir, distance);
  camera.near = Math.max(0.01, distance - maxDim);
  camera.far = distance + maxDim * 2;
  camera.lookAt(center);
  camera.updateProjectionMatrix();
}

// Plan 1.3 §3.2c — PRESENTATION composer (DOF + bloom). CRITICAL (R-POSTFX): this is
// for the showcase/hero render ONLY. The Divine Eye's EVALUATION render MUST use a
// plain renderer with NO composer — bloom blows highlights and DOF blurs edges, which
// would corrupt the deterministic IoU/DCD/edge/blowout signals. Enable dof/bloom ONLY
// when the reference photo actually exhibits them (detect_reference_effects.py authorizes).
export function createMahabharataWarChariotPresentationComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  options: { dof?: boolean; bloom?: boolean; bloomStrength?: number; dofFocus?: number; dofAperture?: number } = {},
): EffectComposer {
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  if (options.dof) {
    composer.addPass(new BokehPass(scene, camera, {
      focus: options.dofFocus ?? 10.0,
      aperture: options.dofAperture ?? 0.0002,
      maxblur: 0.01,
    }));
  }
  if (options.bloom) {
    const size = new THREE.Vector2();
    renderer.getSize(size);
    composer.addPass(new UnrealBloomPass(size, options.bloomStrength ?? 0.4, 0.4, 0.85));
  }
  return composer;
}

export function configureMahabharataWarChariotRenderer(renderer: THREE.WebGLRenderer): void {
  // Load-bearing for view-dependent finishes (anodized / Doppler): without ACES + sRGB
  // the environment reflection reads flat/washed instead of a believable metal response.
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
}

export function createMahabharataWarChariotInspectControls(
  camera: THREE.Camera,
  domElement: HTMLElement,
): OrbitControls {
  // View-dependent finishes only read correctly once the user orbits — their color
  // comes from the environment reflection, not albedo, so free rotation matters here.
  const controls = new OrbitControls(camera, domElement);
  controls.enableDamping = true;
  controls.minDistance = 1.0;
  controls.maxDistance = 8.0;
  controls.autoRotate = false;
  return controls;
}

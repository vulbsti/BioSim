import * as T from "three";
import type { VesselGraph } from "../physical/vessel-flow";
import { biconcaveDisc } from "./cells";
import { protein } from "./muscleProteins";
import { signalStation, veinAt, trunkAt, type IsletOutlet } from "./insulinRoute";
import type { stations } from "./vascular";

// The liver's vessel walls and contents share a signed centreline distance.
// During this replay all sizes and spacing are illustrative. A sampled
// outlet joins halfway along its own segment and cannot light its upstream arm.
export function portalPhase(segment: VesselGraph["segments"][number], mm: number, entry = 0) {
  return mm < 0 && entry < 0
    ? veinAt + (trunkAt - veinAt) * T.MathUtils.clamp(1 - mm / entry, 0, 1)
    : signalStation(segment, mm);
}

// The surrounding atlas supplies its own lighting. Shade both small
// shapes in view space, including when the observer turns the body.
function material(lit: boolean) {
  return new T.ShaderMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: true,
    side: T.FrontSide,
    uniforms: { signal: { value: lit } },
    vertexShader: `
      varying vec3 N;
      varying vec3 pigment;
      void main(){
        N=normalize(normalMatrix*mat3(instanceMatrix)*normal);
        pigment=instanceColor;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 N;
      varying vec3 pigment;
      uniform bool signal;
      void main(){
        vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
        float rim=pow(1.-clamp(n.z,0.,1.),2.);
        float key=max(dot(n,vec3(-.3,.64,.7)),0.);
        float glint=pow(max(dot(n,normalize(vec3(-.29,.47,.86))),0.),22.);
        vec3 c=signal?pigment*(.98+.44*key)+.38*rim:pigment*(.61+.5*key)+vec3(.11,.033,.025)*rim+.29*glint;
        gl_FragColor=vec4(c,1.);
      }`,
  });
}

// The graph assigns one radius to a whole segment. In the atlas a
// branch can taper sharply. Measure clearance to that part's own
// triangles at its centreline stations once, on first inspection.
type VesselSurface = { geometry: T.BufferGeometry; start: number; count: number };
function fitStation(surface: VesselSurface) {
  const { geometry: g, start, count } = surface,
    index = g.index!,
    points = g.getAttribute("position");
  const tri = new T.Triangle(),
    foot = new T.Vector3();
  return (centre: T.Vector3) => {
    let closest = Infinity;
    for (let i = start; i < start + count; i += 3) {
      tri.a.fromBufferAttribute(points, index.getX(i));
      tri.b.fromBufferAttribute(points, index.getX(i + 1));
      tri.c.fromBufferAttribute(points, index.getX(i + 2));
      tri.closestPointToPoint(centre, foot);
      const sq = foot.distanceToSquared(centre);
      if (sq < closest) closest = sq;
    }
    return Math.sqrt(closest);
  };
}
export function portalBlood(
  graph: VesselGraph,
  paths: ReturnType<typeof stations>,
  surfaces?: Map<string, VesselSurface>,
) {
  const group = new T.Group();
  group.name = "Blood in the liver vessels";
  group.renderOrder = 11;
  const cells = new T.InstancedMesh(biconcaveDisc(20, 14), material(false), 960);
  // Start a local depth pass inside the transparent cutaway. Surrounding
  // anatomy may already have written depth in front of the opened vein.
  cells.onBeforeRender = (renderer) => renderer.clearDepth();
  const peptide = protein("D", true);
  peptide.center();
  peptide.computeBoundingSphere();
  const shrink = 1 / peptide.boundingSphere!.radius;
  peptide.scale(shrink, shrink, shrink);
  const insulin = new T.InstancedMesh(peptide, material(true), 384);
  for (const batch of [cells, insulin]) {
    batch.frustumCulled = false;
    batch.renderOrder = batch === cells ? 5 : 6;
    batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
    batch.setColorAt(0, new T.Color());
    group.add(batch);
  }
  const all = [...paths.values()]
    .flat()
    .map((l) => ({ ...l, fit: undefined as [number, number] | undefined }));
  const inflow = all.filter((l) => graph.segments[l.segment].circuit === "portal");
  // These are separate vessels. The graph has no liver capillary bridge.
  const outflow = all.filter(
    (l) => graph.segments[l.segment].circuit === "venous" && graph.segments[l.segment].share.hepatic,
  );
  const shift = new T.Vector3(),
    tangent = new T.Vector3(),
    east = new T.Vector3(),
    north = new T.Vector3();
  const axis = new T.Vector3(0, 1, 0),
    up = new T.Vector3(0, 0, 1),
    side = new T.Vector3(1, 0, 0);
  const o = new T.Object3D(),
    pigment = new T.Color();
  // A train is defined in vessel coordinates. A cell leaving one span
  // enters the next at the same station instead of starting a new loop.
  function draw(
    at: number,
    sections: readonly number[],
    levels: Float32Array,
    signal: number | { leaving: number; mixed: number },
    via?: IsletOutlet,
    chosen = "",
  ) {
    // Match the magnified wall's saturating display. Keep the sample
    // fixed to a passing group so it does not flicker as the camera turns.
    const returning = typeof signal !== "number";
    cells.count = insulin.count = 0;
    for (const l of returning ? outflow : inflow) {
      const id = l.segment,
        s = graph.segments[id];
      const section = sections[id];
      if (
        (returning ? section !== 2 && section !== 6 : section !== 1) ||
        !levels[id] ||
        (chosen && s.part !== chosen)
      )
        continue;
      const amount = returning ? (section === 6 ? signal.leaving : signal.mixed) : signal;
      const density = amount / (amount + 5);
      if (!l.fit) {
        const surface = surfaces?.get(s.part),
          sample = surface && fitStation(surface);
        l.fit = sample
          ? [sample(l.from), sample(tangent.copy(l.from).addScaledVector(l.dir, l.span))]
          : [s.radiusMm, s.radiusMm];
      }
      const a = l.base * l.sign,
        b = a + l.span * l.sign;
      const lo = Math.max(Math.min(a, b), !returning && via?.segment === id ? via.mm : -Infinity),
        hi = Math.max(a, b);
      if (lo >= hi) continue;
      tangent.copy(l.dir).multiplyScalar(l.sign);
      east.crossVectors(tangent, Math.abs(tangent.z) > 0.87 ? side : up).normalize();
      north.crossVectors(tangent, east);
      const strands = s.radiusMm > 9 ? 5 : s.radiusMm > 3.6 ? 3 : s.radiusMm > 2.65 ? 2 : 1;
      for (let lane = 0; lane < strands; lane++) {
        const step = 6.57 + lane * 0.52;
        const offset = at * ((returning ? 1700 : 1940) - 94 * lane) + lane * 2.36;
        for (let i = Math.floor((lo - offset) / step); ; i++) {
          const d = i * step + offset + step * 0.31 * Math.sin(i * 23.19 + lane * 14.82);
          if (d >= hi) break;
          if (d < lo) continue;
          const local = (d - a) * l.sign;
          const r = Math.min(s.radiusMm, T.MathUtils.lerp(l.fit[0], l.fit[1], local / l.span));
          if (r < 0.16) continue;
          // Only the plasma carries insulin. Leave the discs opaque
          // and show folded protein between them as the signal arrives.
          const age = at - (returning ? signalStation(s, d) : portalPhase(s, d, via?.mm));
          const cargo =
            (lane === 0 || (returning && r > 4.9 && lane === 2)) &&
            r > 1.22 &&
            age >= -0.003 &&
            age < 0.039 &&
            T.MathUtils.euclideanModulo(i * 0.61803 + lane * 0.22, 1) < density;
          const size = Math.min(r * (strands === 1 ? 0.649 : 0.488), 2.29);
          const angle = 0.75 + (lane * 2 * Math.PI) / strands + 1.14 * Math.sin(i * 16.83 + 0.092 * d);
          shift.copy(east).multiplyScalar(Math.cos(angle)).addScaledVector(north, Math.sin(angle));
          o.position
            .copy(l.from)
            .addScaledVector(l.dir, local)
            .addScaledVector(shift, r * (strands === 1 ? 0.18 : 0.4 + 0.095 * Math.sin(i * 1.95)));
          o.quaternion.setFromUnitVectors(axis, tangent);
          o.rotateY(i * 2.396 + lane);
          o.rotateX(0.82 + 0.67 * Math.cos(d * 0.115 + i * 4.6));
          o.scale.setScalar(size * (0.86 + 0.132 * Math.sin(i * 9.6 + lane)));
          o.updateMatrix();
          if (cells.count < cells.instanceMatrix.count) {
            cells.setColorAt(cells.count, pigment.setRGB(0.63 + 0.077 * Math.cos(i), 0.112, 0.143));
            cells.setMatrixAt(cells.count++, o.matrix);
          }
          if (cargo && insulin.count < insulin.instanceMatrix.count) {
            o.position
              .copy(l.from)
              .addScaledVector(l.dir, local)
              .addScaledVector(shift, -0.22 * r)
              .addScaledVector(north, (lane === 0 ? 0.25 : -0.25) * r);
            o.scale.setScalar(Math.min(r * 0.52, returning ? 3.42 : 2.77));
            o.rotateY(at * 67 + 1.61 * i);
            o.updateMatrix();
            insulin.setColorAt(insulin.count, pigment.setRGB(0.25, 1, 0.89));
            insulin.setMatrixAt(insulin.count++, o.matrix);
          }
        }
      }
    }
    for (const batch of [cells, insulin]) {
      batch.visible = batch.count > 0;

      batch.instanceMatrix.needsUpdate = true;
      batch.instanceColor!.needsUpdate = true;
    }
  }
  return {
    group,
    draw,
    cells,
    insulin,
    dispose() {
      group.removeFromParent();
      for (const batch of [cells, insulin]) {
        batch.geometry.dispose();
        batch.material.dispose();
        batch.dispose();
      }
    },
  };
}

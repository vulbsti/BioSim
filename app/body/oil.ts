import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { v3, pi, cos, sin, sat, smooth, noise, type diorama } from "./tissue";
import { instancedEnd } from "./intestine";
import type { Frame } from "./model";

// A greatly enlarged, repeated example at the chosen meal instant. Only
// the solver changes the meal. A stroke of the slider just poses the oil.
export function oilPhase(f: Frame, phase: number) {
  const disperse = smooth(0.2, 0.49, phase);
  const active = f.dispersedFat > 1e-4 && f.splitting > 0;
  const exposed = active ? smooth(0.49, 0.88, phase) : 0;
  const activity = active ? sat(f.lipase / 1.6) : 0;
  const cleaved = 1 - Math.exp(-exposed * activity * 1.85);
  const material = smooth(0, 0.04, f.gutFat);
  return {
    disperse,
    cleaved,
    activity,
    material,
    radius: material * Math.cbrt(1 - cleaved),
    x: -73 + phase * 139 + Math.sin(phase * 2 * pi) * 6,
    y: 4 - 18 * phase + 6 * sin(phase * 2 * pi),
    z: 23 + 2 * sin(6 * phase),
    coating: smooth(0.47, 0.59, phase) * smooth(0.97, 0.85, phase) * activity,
  };
}
const lobes = [
  [-21, 6, -3, 8.8],
  [-12, -12, 3, 8.2],
  [0, 2, 8, 10.4],
  [7, -16, -3, 7],
  [20, 5, 0, 9.7],
  [-4, 19, -2, 6.9],
  [20, 19, 2, 4.8],
  [24, -11, 1, 5.6],
];
// Signed tetrahedra against the origin. A changing isosurface would
// otherwise appear to lose oil as the necks form, before cleavage starts.
export function drawnVolume(positions: Float32Array, vertices: number) {
  let v = 0;
  const p = positions;
  for (let i = 0; i < vertices * 3; i += 9) {
    v +=
      p[i] * (p[i + 4] * p[i + 8] - p[i + 5] * p[i + 7]) +
      p[i + 1] * (p[i + 5] * p[i + 6] - p[i + 3] * p[i + 8]) +
      p[i + 2] * (p[i + 3] * p[i + 7] - p[i + 4] * p[i + 6]);
  }
  return Math.abs(v) / 6;
}
const extent = 39;
export function oilCluster({ add }: ReturnType<typeof diorama>) {
  const oil = new T.MeshPhysicalMaterial({
    color: 0xffae20,
    emissive: 0x341407,
    roughness: 0.2,
    transmission: 0.34,
    thickness: 1.5,
    ior: 1.45,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  });
  oil.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
   float grazing=1.-max(dot(normal,normalize(vViewPosition)),0.);
   float edge=pow(grazing,2.);
   float reflection=pow(smoothstep(.61,.96,normal.y+.25*normal.x+.33*normal.z),2.);
   outgoingLight=mix(outgoingLight,vec3(.9,.22,.012),edge*.67);
   outgoingLight+=vec3(1.,.68,.25)*edge*.6+vec3(1.,.89,.58)*reflection*.39;
   #include <opaque_fragment>`,
    );
  };
  const pool = add("oil", new MarchingCubes(46, oil, false, false, 17000));
  pool.scale.set(extent, extent * 0.81, extent * 0.72);
  pool.isolation = 62;
  const bead = (x: number, y: number, z: number, r: number) => {
    if (r > 0.1)
      pool.addBall(
        0.5 + x / (2 * extent),
        0.5 + y / (2 * extent),
        0.5 + z / (2 * extent),
        (pool.isolation + 28) * (r / (2 * extent)) ** 2,
        28,
      );
  };
  const enzyme = add(
    "lipase",
    new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 1),
      new T.MeshStandardMaterial({ color: 0x68fbdc, roughness: 0.38, emissive: 0x144845 }),
      180,
    ),
  );
  const carriers = add(
    "products",
    new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 1),
      new T.MeshStandardMaterial({ color: 0xffed99, emissive: 0x452c02, roughness: 0.31 }),
      260,
    ),
  );
  const m = new T.Object3D();
  const centers = lobes.map(() => v3());
  const sizes = new Float32Array(lobes.length);
  const offset = v3(),
    normal = v3();

  return (f: Frame, t: number) => {
    const p = oilPhase(f, t),
      fan = p.disperse;
    const amplitude = smooth(0, 0.074, t) * smooth(1, 0.92, t);
    const r = p.radius * amplitude;
    pool.visible = r > 0.11;
    if (!pool.visible) {
      instancedEnd(enzyme, 0);
      instancedEnd(carriers, 0);
      return;
    }
    pool.reset();
    pool.position.set(p.x, p.y, p.z);
    // One connected interface elongates into several rounded lobes and
    // the necks retract. The inferred oil mass is never read from geometry.
    bead(0, 0, 0, r * 17.9 * (1 - smooth(0, 0.75, fan)));
    for (const [i, [x, y, z, base]] of lobes.entries()) {
      const w = sin(12 * t + i * 1.2);
      const center = centers[i].set((x + 1.4 * w) * fan, (y + 1.7 * cos(17 * t + i)) * fan, z * fan);
      const size = r * base * smooth(-0.12, 0.71, fan) * (1 + 0.046 * w);
      sizes[i] = size;
      bead(center.x, center.y, center.z, size);
    }
    pool.update();
    const volume = drawnVolume(pool.positionArray, pool.count);
    const radius = 17.3 * r;
    const scale = volume > 1e-6 ? Math.cbrt((4 * pi * radius ** 3) / (3 * volume)) : extent;
    pool.scale.set(scale, 0.89 * scale, 0.8 * scale);
    let used = 0;
    // Use the same local direction on the same daughter for every pose.
    // Vertex indices would move to unrelated locations after remeshing.
    const number = 56 * p.coating * amplitude;
    for (let i = 0; i < Math.ceil(number) && pool.count > 3; i++) {
      const k = i % lobes.length;
      const z = noise(i + 101) * 1.57 - 0.57;
      const angle = i * 2.394 + sin(2 * pi * t + i) * 0.17;
      const rad = Math.sqrt(1 - z * z);
      normal.set(cos(angle) * rad, sin(angle) * rad, z);
      offset
        .copy(centers[k])
        .addScaledVector(normal, sizes[k])
        .divideScalar(extent)
        .multiply(pool.scale)
        .add(pool.position);
      for (let j = 0; j < 3; j++) {
        m.position.copy(offset).addScaledVector(normal, 0.52 + 0.37 * j);
        m.position.x += j === 1 ? 0.85 : j === 2 ? -0.6 : 0;
        m.scale.set(1.42 - j * 0.22, 1.12 - j * 0.15, 0.97).multiplyScalar(sat(number - i));
        m.rotation.set(0, i, 2 * t + i);
        m.updateMatrix();
        enzyme.setMatrixAt(used++, m.matrix);
      }
    }
    instancedEnd(enzyme, used);
    used = 0;
    // Products take the last step toward the lining in much smaller
    // mixed micelles. Each symbol has a gold core and a ring of bile salts.
    const n = Math.round(39 * p.cleaved * amplitude);
    for (let i = 0; i < n; i++) {
      const a = (noise(101 + i) * 0.42 + t * 2.4) % 1;
      const x = p.x + 12 + 24 * a + 12 * sin(i * 4.7 + 3 * t),
        y = p.y - 4 - 20 * a + 19 * cos(i * 2.4);
      const scale = smooth(0.0, 0.12, a) * smooth(1, 0.82, a) * (0.65 + noise(i + 10) * 0.67);
      for (let j = 0; j < 6; j++) {
        const u = j * pi * 0.4 + t * 7;
        const d = j === 0 ? 0 : 1.24 * scale;
        m.position.set(x + d * cos(u), y + d * sin(u), 20 - 24 * a + 3 * sin(i));
        m.scale.setScalar((j ? 0.53 : 1.02) * scale);
        m.updateMatrix();
        carriers.setMatrixAt(used++, m.matrix);
      }
    }
    instancedEnd(carriers, used);
  };
}

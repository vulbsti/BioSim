import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { v3, pi, cos, sin, sat, smooth, noise, type diorama } from "./tissue";
import { lipasePair, surfaceProbe } from "./lipaseContact";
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
      lipasePair(),
      new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, emissive: 0x123437 }),
      56,
    ),
  );
  const carriers = add(
    "products",
    new T.InstancedMesh(
      new T.IcosahedronGeometry(1, 1),
      new T.MeshStandardMaterial({ emissive: 0x2a2005, roughness: 0.31 }),
      260,
    ),
  );
  const m = new T.Object3D();
  const centers = lobes.map(() => v3());
  const bind = surfaceProbe(pool, extent);
  const core = new T.Color(0xffdf64),
    salt = new T.Color(0xb1fa83);
  for (let j = 0; j < 260; j++) carriers.setColorAt(j, j % 6 === 0 ? core : salt);
  const inward = v3(0, 0, -1),
    outside = v3(),
    path = v3();
  const plug = new T.Quaternion(),
    spin = new T.Quaternion();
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
      bead(center.x, center.y, center.z, size);
    }
    pool.update();
    const volume = drawnVolume(pool.positionArray, pool.count);
    const radius = 17.3 * r;
    const scale = volume > 1e-6 ? Math.cbrt((4 * pi * radius ** 3) / (3 * volume)) : extent;
    pool.scale.set(scale, 0.89 * scale, 0.8 * scale);
    // Keep a given enzyme on the same daughter during shrinkage.
    // The enlarged paired silhouette is oriented with the active side
    // touching the interface. Its exact orientation is illustrative.
    const count = 56 * p.coating * amplitude;
    const released = Math.min(39 * p.cleaved, 56 * p.activity) * amplitude;
    let sites = 0,
      products = 0;
    for (let i = 0; i < Math.ceil(Math.max(count, released)) && pool.count > 3; i++) {
      const k = i % lobes.length;
      // Distribute contacts around each daughter independently, even
      // when few sites are occupied in a low-activity comparison.
      const ring = Math.floor(i / lobes.length);
      const z = [0.63, 0.32, -0.12, 0.84, -0.5, 0.04, -0.78][ring] + 0.16 * (noise(i + 101) - 0.5);
      const theta = k * 2.03 + ring * 2.394 + sin(2 * pi * t + i) * 0.17;
      const rad = Math.sqrt(1 - z * z);
      normal.set(cos(theta) * rad, sin(theta) * rad, z);
      if (!bind(centers[k], normal, offset)) continue;
      outside.copy(normal).divide(pool.scale).normalize();
      if (i < count) {
        m.position.copy(offset);
        spin.setFromAxisAngle(inward, theta * 2 + t * 0.76);
        m.quaternion.copy(plug.setFromUnitVectors(inward, outside)).multiply(spin);
        m.scale.setScalar(0.56 * sat(count - i));
        m.updateMatrix();
        enzyme.setMatrixAt(sites++, m.matrix);
      }
      if (i >= released) continue;
      // Start on this contact. Products leave the oil and associate
      // with bile salts in the surrounding liquid. Their gold cores and
      // green rims match the close-up at the brush border.
      const age = released - i;
      const head = smooth(0, 5, age);
      const travel = smooth(3, 30, age + smooth(0.82, 0.96, t) * 6);
      const side = centers[k].x + 4 * normal.x > 0 ? 1 : -1;
      path.copy(offset).addScaledVector(outside, head * 4.7);
      const lane = smooth(0, 0.71, travel);
      path.x += lane * (p.x + side * (23 + 12 * noise(i + 64)) - path.x);
      path.y += travel * (p.y + 7 - 31 * noise(48 + i) - path.y) + 3.5 * sin(travel * 2 * pi);
      path.z += 8 * sin(pi * travel) + travel * (2 - path.z);
      const scale = smooth(0, 1, age) * (0.76 + noise(i + 10) * 0.51) * (1 - 0.75 * smooth(0.84, 1, travel));
      m.quaternion.identity();
      for (let j = 0; j < 6; j++) {
        const u = j * pi * 0.4 + t * 7;
        const d = j === 0 ? 0 : 1.47 * scale * head;
        m.position.set(path.x + d * cos(u), path.y + d * sin(u), path.z + 0.6 * d * cos(u + theta));
        m.scale.setScalar((j ? 0.58 * head : 1.02) * scale);
        m.updateMatrix();
        carriers.setMatrixAt(products++, m.matrix);
      }
    }
    instancedEnd(enzyme, sites);
    instancedEnd(carriers, products);
  };
}

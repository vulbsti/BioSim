import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { noise, smooth, tissue, v3 } from "./tissue";
import {
  type NerveKit,
  type Centre,
  offset,
  path,
  sleeve,
  trunk,
  bundleCentre,
  sleeveMaterial,
} from "./nerveWall";

type Place = { y: number; z: number; r: number };
// A representative cross section. Keep one prominent bundle and a
// free rim for the vasa nervorum. Numbers and proportions are schematic.
export function pack(size: number, first: Place, large: number, small: number, limit: number) {
  const circles = [first];
  for (let i = 0; i < 2100 && circles.length < limit; i++) {
    const a = 2 * Math.PI * noise(14 + i * 7);
    const r = large - (large - small) * Math.min(1, Math.sqrt(i * 0.002));
    const d = (size - r) * Math.sqrt(noise(i + 37)),
      y = Math.sin(a) * d,
      z = Math.cos(a) * d;
    if (circles.every((p) => Math.hypot(y - p.y, z - p.z) > r + p.r + small * 0.2)) circles.push({ y, z, r });
  }
  return circles.slice(1);
}
function caps(kit: NerveKit, discs: { p: T.Vector3; r: number; c: T.Color }[]) {
  const g = new T.CircleGeometry(1, 24);
  const m = new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: 0.52 });
  const mesh = kit.add("bundle", new T.InstancedMesh(g, m, discs.length));
  const tr = new T.Matrix4(),
    rotation = new T.Quaternion().setFromAxisAngle(v3(0, 1, 0), Math.PI / 2);
  discs.forEach(({ p, r, c }, i) => {
    mesh.setMatrixAt(i, tr.compose(p, rotation, v3(r, r, 1)));
    mesh.setColorAt(i, c);
  });
  mesh.instanceMatrix.needsUpdate = true;
}
function circles(kit: NerveKit, centres: { c: Centre; r: number }[], length: number) {
  const discs: { p: T.Vector3; r: number; c: T.Color }[] = [];
  for (const [idx, { c, r }] of centres.entries()) {
    const count = r < 0.09 ? 0 : Math.round(19 + 132 * r);
    for (const sign of [-1, 1]) {
      const end = c(sign * length);
      discs.push({ p: end, r: r * 1.003, c: new T.Color(0xe8b790) });
      discs.push({
        p: end.clone().add(v3(0.002 * sign, 0, 0)),
        r: r * (count ? 0.901 : 0.61),
        c: new T.Color(0xa96548),
      });
      for (let j = 0; j < count; j++) {
        const a = j * 2.399 + idx,
          b = r * 0.861 * Math.sqrt((j + 0.1) / count);
        const p = end.clone().add(v3(0.004 * sign, b * Math.cos(a), b * Math.sin(a)));
        const size = ((0.64 + 0.21 * noise(j + idx)) * r) / Math.sqrt(count);
        discs.push({ p, r: size, c: new T.Color(j % 5 ? 0xf9dfae : 0xebb489) });
        discs.push({ p: p.clone().add(v3(0.001 * sign, 0, 0)), r: size * 0.55, c: new T.Color(0x8b543c) });
      }
    }
  }
  caps(kit, discs);
}
function combine(kit: NerveKit, id: string, paths: T.BufferGeometry[], m: T.Material) {
  const g = mergeGeometries(paths);
  for (const part of paths) part.dispose();
  return kit.add(id, new T.Mesh(g, m));
}
export function nerveBundle(kit: NerveKit) {
  const length = 3.98,
    first = { y: 0.05, z: 0.72, r: 0.466 };
  const outer = sleeve(kit, "outer", trunk, 1.44, 1.31, -4.02, 4.02, sleeveMaterial(0xc48475, 9), 88, 98);
  const inside = sleeve(
    kit,
    "bundle",
    bundleCentre,
    first.r,
    first.r - 0.034,
    -length,
    length,
    sleeveMaterial(0xf3d4aa, 24),
    97,
    75,
  );
  const placed = pack(1.268, first, 0.427, 0.123, 22);
  const tubes = placed.map(({ y, z, r }) => ({ c: offset(trunk, y, z, 0.009), r }));
  const cream = tissue(0xe7bf9b, "fluid", 0.39, 13, 0.0091);
  const fibres: T.BufferGeometry[] = [];
  for (const { c, r } of tubes) {
    fibres.push(path(c, -length, length, r, 49, 26));
    for (let j = 0; j < 11; j++) {
      const theta = 0.3 + j * 2.399;
      const fine = (x: number) => {
        const a = theta + 0.11 * x + 0.09 * Math.sin(x * 2.51 + theta);
        return c(x).add(v3(0, Math.sin(a) * r, Math.cos(a) * r));
      };
      fibres.push(path(fine, -length, length, 0.0042, 34, 4));
    }
  }
  combine(kit, "bundle", fibres, cream);
  circles(kit, tubes, length);
  const surrounding = pack(0.411, { y: 0.065, z: 0.262, r: 0.099 }, 0.071, 0.028, 46);
  const outerAxons = surrounding.map(({ y, z, r }) => ({ c: offset(bundleCentre, y, z, 0.002), r }));
  const threads = outerAxons.map(({ c, r }) => path(c, -length, length, r, 62, 9));
  combine(kit, "bundle", threads, tissue(0xcfa179, "fluid", 0.42, 35, 0.0031));
  circles(kit, outerAxons, length);
  const vasa = [0x992936, 0x6d4159, 0xbb4e47];
  for (let j = 0; j < 3; j++) {
    const vessels: T.BufferGeometry[] = [];
    const point = (x: number, b: number) => {
      const a =
        (j === 0 ? 1.29 : j === 1 ? -1.246 : 0.58) +
        0.06 * Math.cos(x * 1.97 + j) +
        0.08 * Math.sin(x * 0.94 + j) +
        b;
      return trunk(x).add(v3(0, Math.sin(a) * 1.204, Math.cos(a) * 1.204));
    };
    vessels.push(path((x) => point(x, 0), -3.97, 3.97, j === 2 ? 0.019 : 0.033, 112, 9));
    for (let i = 0; i < 7; i++) {
      const x0 = i - 3.75;
      vessels.push(
        path(
          (x) => point(x, (x - x0) * (0.12 + 0.228 * noise(i + j * 8)) * (i % 2 ? 1 : -1)),
          x0,
          x0 + 0.93,
          0.008,
          21,
          6,
        ),
      );
    }
    combine(kit, "outer", vessels, tissue(vasa[j], "vessel", 0.31, 29, 0.004));
  }
  return (opening: number) => {
    outer.change(smooth(0, 0.61, opening));
    inside.change(smooth(0.22, 0.85, opening));
  };
}

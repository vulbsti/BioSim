import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { cos, noise, pi, sheet, sin, smooth, tissue, v3 } from "./tissue";

export const vesicleRadius = 0.79;
export const dockingPhase = 0.457;
type Add = <M extends T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>>(
  mesh: M,
  part: string,
  parent: T.Group,
) => M;

// The same section as the brush and the nucleus. The open side faces
// the visitor. The meal is at +X and tissue fluid is at -X.
export function fatAssembly(inside: T.Group, detail: Add, base: number) {
  const inverse = inside.matrix.clone().invert(),
    p = v3();
  function part(g: T.BufferGeometry, color: number, label: string) {
    const m = detail(new T.Mesh(g, tissue(color, "vessel", 0.32, 6, 0.018)), "packing", inside);
    m.userData.organelle = label;
    m.material.emissive.setHex(color);
    return m;
  }
  // Branches of the ER pass behind the sample and curl up to it on
  // either side. Their ends feed the same site of particle formation.
  const net: T.BufferGeometry[] = [];
  for (let j = 0; j < 8; j++) {
    const side = j % 2 ? -1 : 1;
    const row = Math.floor(j / 2);
    const path = Array.from({ length: 21 }, (_, i) => {
      const u = i / 20;
      return v3(
        3.42 - 2.13 * u + 0.1 * sin(11 * u + j),
        0.39 + side * (0.31 + row * 0.143 + 0.13 * cos(11 * u + row * 0.5) + 0.22 * sin(pi * u)),
        -1.18 + 1.22 * u + 0.14 * sin(9 * u + j * 0.5),
      );
    });
    net.push(new T.TubeGeometry(new T.CatmullRomCurve3(path), 39, 0.063 + 0.014 * noise(j + 12), 9));
    const end = path[20];
    net.push(new T.SphereGeometry(0.096, 12, 8).translate(end.x, end.y, end.z));
  }
  const er = part(mergeGeometries(net), 0xf79f71, "ER");
  // Flattened Golgi sacs seen in section. The lips swell and turn
  // toward the emerging vesicle, with round buds at the margins.
  const stack: T.BufferGeometry[] = [];
  for (let i = 0; i < 6; i++) {
    const sac = sheet(34, 20);
    const at = (s: number, phi: number) => {
      const d = sin(s * pi),
        y = cos(s * pi);
      const rim = 0.72 + 0.28 * cos(5 * pi * s + 0.6 * i);
      const width = (0.079 + 0.082 * y ** 6) * Math.pow(d, 0.28);
      return v3(
        0.48 - 0.233 * i - 0.46 * y * y + 0.061 * sin(7 * s + i * 0.34) + width * cos(phi) * rim,
        0.47 + (0.91 + 0.12 * sin(i * 2.3)) * y - 0.075 * i,
        -0.62 + 0.24 * y * y + (0.75 + 0.081 * sin(i)) * sin(phi) * Math.pow(d, 0.35),
      );
    };
    for (let a = 0; a <= sac.rows; a++)
      for (let b = 0; b <= sac.columns; b++) {
        const v = at(a / sac.rows, (2 * pi * b) / sac.columns);
        sac.points.setXYZ(a * (sac.columns + 1) + b, v.x, v.y, v.z);
      }
    sac.finish();
    sac.g.deleteAttribute("color");
    stack.push(sac.g);
    for (const s of [0.047, 0.953]) {
      const v = at(s, 1.54);
      stack.push(new T.SphereGeometry(0.118 + 0.034 * cos(i + 4 * s), 15, 10).translate(v.x, v.y, v.z));
    }
  }
  const golgi = part(mergeGeometries(stack), 0xe47284, "Golgi");
  // A few other lipids join the one we followed from the brush. This
  // is an enlarged sample, not the composition of one chylomicron.
  const lipids = detail(
    new T.InstancedMesh(new T.SphereGeometry(1, 10, 8), tissue(0xffb93c, "fluid", 0.24, 7, 0.013), 18),
    "packing",
    inside,
  );
  lipids.userData.organelle = "lipids";
  lipids.frustumCulled = false;
  const pose = new T.Object3D();
  const bag = sheet(30, 22);
  const vesicle = part(bag.g, 0x58c4bf, "vesicle");
  vesicle.material.vertexColors = true;
  vesicle.frustumCulled = false;
  // Two carriers at different times. The second membrane first touches
  // the basal surface, then opens into it. Its lip stays at that surface
  // as the gold cargo moves on without the green membrane.
  function membrane(t: number) {
    const erTrip = smooth(0.308, 0.343, t) * smooth(0.374, 0.354, t);
    const secretion = smooth(0.383, 0.419, t) * smooth(0.539, 0.513, t);
    vesicle.visible = erTrip + secretion > 0.001;
    if (!vesicle.visible) return;
    const r = vesicleRadius * (erTrip + secretion);
    const fuse = smooth(dockingPhase, 0.499, t);
    const start = pi * 0.5 * fuse,
      flatten = 1 - smooth(0.498, 0.537, t);
    vesicle.position.copy(p);
    if (t >= dockingPhase) vesicle.position.x = base + r * cos(start);
    for (let i = 0; i <= bag.rows; i++) {
      const u = i / bag.rows,
        theta = start + (pi - start) * u;
      const radius = r * sin(theta) * (1 + 0.043 * sin(5 * theta));
      for (let j = 0; j <= bag.columns; j++) {
        const phi = -0.13 + ((pi + 0.26) * j) / bag.columns;
        const index = i * (bag.columns + 1) + j;
        const edge = j === 0 || j === bag.columns || (fuse > 0 && i === 0);
        bag.points.setXYZ(index, -r * cos(theta) * flatten, radius * cos(phi), -radius * sin(phi));
        const shine = edge ? 2.8 : 0.53 + 0.32 * cos(theta);
        bag.color.setXYZ(index, shine, shine, shine);
      }
    }
    bag.finish();
    vesicle.material.emissiveIntensity = 0.17 + 0.28 * fuse;
  }
  return (t: number, position?: T.Vector3) => {
    er.visible = golgi.visible = !!position;
    lipids.visible = vesicle.visible = false;
    if (!position) return;
    p.copy(position).applyMatrix4(inverse);
    er.material.emissiveIntensity = 0.07 + 0.55 * smooth(0.224, 0.284, t) * smooth(0.355, 0.307, t);
    golgi.material.emissiveIntensity = 0.088 + 0.55 * smooth(0.319, 0.364, t) * smooth(0.428, 0.389, t);
    lipids.visible = t > 0.248 && t < 0.353;
    if (lipids.visible) {
      for (let i = 0; i < lipids.count; i++) {
        const a = i * 2.4,
          z = noise(i + 34);
        const u = smooth(0.248 + 0.03 * z, 0.324 + 0.029 * z, t);
        pose.position.set(2.14 + 0.76 * cos(a), 0.4 + 0.79 * sin(a), -0.31 + 0.23 * cos(2 * a)).lerp(p, u);
        pose.scale.setScalar((0.072 + 0.056 * z) * sin(pi * u));
        pose.updateMatrix();
        lipids.setMatrixAt(i, pose.matrix);
      }
      lipids.instanceMatrix.needsUpdate = true;
    }
    membrane(t);
  };
}

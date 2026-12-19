import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { diorama, tissue, v3, type InteriorScene } from "./tissue";
import { globe } from "./eyes";
import { pupilAt } from "../simulation/lightResponse";
import { eveningAt } from "../simulation/evening";

// One right sympathetic route, enlarged for inspection. Brainstem, eye,
// optic nerve, skull base, vertebrae, carotid and pineal share atlas mm.
// Coloured fibres, nuclei, cord and small blood vessels are reconstructions.
export function circadianScene(meshes?: BodyMeshes): InteriorScene {
  const d = diorama();
  const left = globe(d, "left", true),
    right = globe(d, "right", true);
  function context(color: number, opacity: number) {
    const m = tissue(color, "vessel", 0.57, 0.58, 0.03);
    m.opacity = opacity;
    m.transparent = true;
    m.depthWrite = false;
    m.side = T.FrontSide;
    return m;
  }
  const bone = context(0xa2c8d6, 0.095),
    brain = context(0xc4908b, 0.18),
    spine = context(0xe8d1ae, 0.17),
    vein = context(0xdf6460, 0.28);
  function atlas(n: number | string, m: T.Material, site = "") {
    const source = meshes?.structures.get(typeof n === "string" ? n : "FJ" + n);
    if (!source) return;
    const obj = d.add(site, new T.Mesh(refine(source, 1), m));
    if (!site) obj.renderOrder = -2;
  }
  for (const n of [
    3199, 3200, 3265, 3269, 3272, 3287, 3371, 3375, 3378, 3392, 3394, 3274, 3380, 3281, 3386, 3309, 3289,
  ])
    atlas(n, bone);
  for (const n of [1760, 1808, 1770, 1817, 1775, 1822, 1742, 1830, 1831]) atlas(n, brain);
  for (const n of [3176, 3177, 3161, 3164, 3167, 3170, 3172, 3158]) atlas(n, spine);
  for (const n of [2808, 2440, 2772, 2541]) atlas(n, context(0xac8875, 0.073));
  for (const n of [1682, "RECON-ICA-R", 3564]) atlas(n, vein);
  function lit(base: number, color: number) {
    const m = tissue(base, "vessel", 0.43, 2.8, 0.067);
    m.emissive.setHex(color);
    return m;
  }
  const eye = lit(0x92484a, 0x239ce4),
    optic = lit(0x777782, 0x0db5fc);
  for (const n of [1316, 1367]) atlas(n, eye, "retina");
  for (const n of [1313, 1364, 1771, 1818]) atlas(n, optic, "retina");
  const clock = lit(0x765f94, 0xb780ff),
    descending = lit(0x83543b, 0xed680c),
    sympathetic = lit(0x8a6e54, 0xffa62c),
    gland = lit(0xa45243, 0xff972b),
    blood = lit(0x4f273f, 0x9668ff);
  const path = (p: number[][]) => new T.CatmullRomCurve3(p.map(([x, y, z]) => v3(x, y, z)));
  function tube(site: string, m: T.Material, r: number, pts: number[][]) {
    const mesh = d.add(
      site,
      new T.Mesh(new T.TubeGeometry(path(pts), Math.max(16, pts.length * 8), r, 10), m),
    );
    if (!site) mesh.renderOrder = -2;
    return mesh;
  }
  function node(site: string, m: T.Material, at: number[], r: number[]) {
    const o = d.add(site, new T.Mesh(new T.SphereGeometry(1, 32, 22), m));
    o.position.fromArray(at);
    o.scale.fromArray(r);
    return o;
  }
  // The descending tract fits the canal rather than the spinous processes.
  const cord = [
    [0, 1546, -41],
    [0, 1529, -37],
    [0, 1512, -35],
    [0, 1497, -32],
    [0, 1482, -30],
    [0, 1464, -31],
    [0, 1449, -35],
    [0, 1431, -41],
  ];
  tube("", context(0xf6ded7, 0.42), 5.25, cord);
  for (let i = 0; i < 7; i++) {
    const [, y, z] = cord[i + 1];
    for (const a of [-1, 1]) {
      tube("", brain, 1.55, [
        [0, y, z],
        [6 * a, y, z + 2],
        [14 * a, y - 1, z + 3],
        [20 * a, y - 6, z + 7],
      ]);
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * 1.55 - 0.65;
    tube("retina", optic, 0.76, [
      [sign * 7, 1617, 9],
      [sign * 4, 1617, 6],
      [x, 1620, 4],
    ]);
    node("clock", clock, [x, 1620.6, 4], [1.5, 2.08, 2.88]);
    tube("clock", clock, 1.18, [
      [x, 1620.9, 4],
      [x * 1.48, 1624, 3],
      [x * 1.46, 1626, -1],
    ]);
  }
  node("relay", descending, [-3, 1626, -1], [2.88, 2.3, 3.61]);
  tube("relay", descending, 1.63, [
    [-3, 1626, -1],
    [-6, 1619, -14],
    [-8, 1601, -25],
    [-7, 1580, -32],
    [-4, 1560, -39],
    ...cord.slice(0, -1).map(([, y, z]) => [-2.4, y, z]),
    [-3, 1441, -39],
  ]);
  node("relay", descending, [-3, 1441, -39], [2.3, 3.1, 2.4]);
  tube("relay", descending, 1.53, [
    [-3, 1441, -39],
    [-14, 1440, -34],
    [-24, 1445, -21],
    [-24, 1455, -12],
    [-23, 1471, -10],
    [-22, 1494, -10],
    [-26, 1522, -8],
  ]);
  node("neck", sympathetic, [-26, 1522, -8], [3.19, 10.8, 3.9]).rotation.z = 0.15;
  // A small plexus follows the internal carotid into the skull.
  for (let j = 0; j < 4; j++) {
    const u = (j * Math.PI) / 2,
      x = 2 * Math.cos(u),
      z = 2 * Math.sin(u);
    tube("neck", sympathetic, 0.64, [
      [-26 + x, 1526, -8 + z],
      [-31 + x, 1544, 2.4 + z],
      [-26 + z, 1560, 2 - x],
      [-18 - x, 1578, -5 - z],
      [-16 - x, 1592, -1 - z],
      [-16, 1603, 7 - z],
      [-17 + x, 1613, 5 + z],
      [-15 + x, 1613, -16 + z],
      [-11 + x, 1619, -30 + z],
      [-6, 1623 + x, -37 + z],
      [-2.4, 1623 + x, -37 + z],
    ]);
  }
  const twigs = lit(0xb4624e, 0xffb756);
  const organ = refine(meshes!.get("pineal")!.geometry, 2);
  d.add("gland", new T.Mesh(organ, gland));
  for (const sign of [-1, 1]) {
    tube("gland", blood, 0.97, [
      [sign * 2, 1624, -35],
      [sign * 3.6, 1625, -38],
      [sign * 2, 1622, -41],
      [-0.56, 1619, -43],
    ]);
    for (let i = 0; i < 4; i++) {
      const y = 1620 + 1.26 * i;
      tube("gland", twigs, 0.24, [
        [sign * 1.7, y, -40],
        [sign * 3.3, y, -36],
        [sign * 2.6, y + 0.7, -33],
      ]);
    }
  }
  atlas(4654, blood, "gland");
  atlas(4705, blood, "gland");
  atlas(4690, context(0x8862a5, 0.48));
  // Move anatomy once. Leave the light directions relative to the origin.
  const content = new T.Group();
  for (const c of [...d.group.children]) if (!(c instanceof T.Light)) content.add(c);
  content.position.y = -1540;
  d.group.add(content);
  return {
    group: d.group,
    dispose: d.dispose,
    pick: d.pick,
    update(_f, _dt, _b, target, _opening, t = 10.5 / 24, _lag, study) {
      const v = eveningAt(t, study?.evening);
      bone.opacity = 0.07 + 0.075 * v.light;
      const stimulus = v.light > 0.5 ? 1600 : 0;
      left(pupilAt(stimulus, "left", "none"));
      right(pupilAt(stimulus, "right", "none"));
      eye.emissiveIntensity = 1.23 * v.light;
      optic.emissiveIntensity = 1.6 * v.light;
      clock.emissiveIntensity = 0.22 + 0.91 * v.clock;
      descending.emissiveIntensity = 1.22 * v.relay;
      sympathetic.emissiveIntensity = 1.3 * v.relay;
      twigs.emissiveIntensity = v.relay;
      gland.emissiveIntensity = 1.64 * v.release;
      blood.emissiveIntensity = 1.19 * v.blood;
      d.focus(target);
    },
  };
}

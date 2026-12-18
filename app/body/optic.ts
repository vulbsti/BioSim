import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { refine } from "../pulse/refine";
import { globe } from "./eyes";
import { diorama, tissue, v3, type InteriorScene } from "./tissue";
import { pupilAt, type Eye, type LightResponse } from "../simulation/lightResponse";

// Atlas coordinates in mm. Ganglia, nerves, chiasm, tracts and midbrain
// retain their registrations. Thin coloured branches completing the circuit
// are illustrations. This stimulus covers nasal and temporal retina together.
export function opticScene(meshes?: BodyMeshes): InteriorScene {
  const d = diorama(),
    pulses: ((f: LightResponse) => void)[] = [];
  const left = globe(d, "left", true),
    right = globe(d, "right", true);
  const blue = 0x22c9ef,
    amber = 0xff711a;
  function pulse(color: number, active: (f: LightResponse) => boolean, base = 0x9d8472) {
    const m = tissue(base, "vessel", 0.42, 2.6);
    m.emissive.setHex(color);
    pulses.push((f) => {
      m.emissiveIntensity = active(f) ? 0.76 : 0;
    });
    return m;
  }
  function part(name: string, id: number, m: T.Material) {
    const g = meshes?.structures.get("FJ" + id);
    if (g) d.add(name, new T.Mesh(refine(g, 1), m));
  }
  function fibre(name: string, m: T.Material, r: number, coords: number[][]) {
    const path = new T.CatmullRomCurve3(coords.map(([x, y, z]) => v3(x, y, z)));
    d.add(name, new T.Mesh(new T.TubeGeometry(path, 52, r, 10), m));
  }
  function relay(m: T.Material, x: number, y: number, z: number) {
    d.add("brain", new T.Mesh(new T.SphereGeometry(1.96, 24, 14), m)).position.set(x, y, z);
  }
  const centre = pulse(blue, (f) => f.midbrain, 0x819baf);
  const crossing = pulse(blue, (f) => f.right.sensory || f.left.sensory, 0x9f9376);
  const exit = pulse(amber, (f) => f.midbrain, 0xcf9966);
  const grey = tissue(0xb78178, "vessel", 0.61, 1.6);
  grey.transparent = true;
  grey.opacity = 0.24;
  grey.depthWrite = false;
  function branch(side: Eye) {
    const l = side === "left",
      s = l ? 1 : -1;
    const input = pulse(blue, (f) => f[side].sensory, 0x9b9086);
    part(
      "retina",
      l ? 1316 : 1367,
      pulse(0xff7b15, (f) => f[side].lit, 0x9b4731),
    );
    part("optic", l ? 1313 : 1364, input);
    part("cross", l ? 1771 : 1818, crossing);
    part("cross", l ? 1773 : 1820, centre);
    part("brain", l ? 1770 : 1817, grey);
    // From the optic tract into pretectal grey, projecting to both sides.
    fibre("brain", centre, 1.06, [
      [18 * s, 1618, -24],
      [14 * s, 1620, -27],
      [7 * s, 1620, -28],
    ]);
    relay(centre, 7 * s, 1620, -28);
    for (const to of [s, -s]) {
      fibre("brain", exit, 0.76, [
        [7 * s, 1620, -28],
        [6 * to, 1624, -23],
        [3 * to, 1620, -17],
      ]);
    }
    relay(exit, 3 * s, 1620, -17);
    const output = pulse(amber, (f) => f[side].motor, 0xc9935b);
    const ganglion = l ? 23.1 : -25.4;
    part("motor", l ? 1288 : 1339, output);
    part("motor", l ? 1319 : 1370, output);
    fibre("motor", output, 1.15, [
      [3 * s, 1620, -17],
      [4 * s, 1613, -13],
      [6 * s, 1610, -8],
      [10 * s, 1609, 0],
      [13 * s, 1609, 14],
      [18 * s, 1603, 24],
      [ganglion, 1603, 32],
    ]);
    // A magnified terminal branch continues from each ganglion toward the iris.
    const x = l ? 29.1 : -30.4;
    fibre("motor", output, 0.53, [
      [ganglion, 1603, 32],
      [x, 1603, 42],
      [x + 5 * s, 1606, 49],
      [x + 6 * s, 1603.6, 56],
      [x + 3 * s, 1601, 61.3],
    ]);
  }
  branch("left");
  branch("right");
  const content = new T.Group();
  for (const c of [...d.group.children]) if (!(c instanceof T.Light)) content.add(c);
  content.position.set(0.65, -1604, -18);
  const stand = new T.Group();
  stand.add(content);
  stand.rotation.x = 1.19;
  d.group.add(stand);
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(_, dt, b, target, o, t, delayed, study) {
      const f = study?.light ?? pupilAt(450, "right", "none");
      left(f);
      right(f);
      for (const act of pulses) act(f);
      d.focus(target);
    },
  };
}

import * as T from "three";
import { smooth, v3 } from "./tissue";
import { spot, type Section } from "./cells";
import { strut, sphereAt, combined } from "./starch";
import coords from "./gastricPump.json" with { type: "json" };

// Two resolved reference positions. 6JXH K A1112 is at the origin.
// The coloured routes only illustrate direction through a vestibule.
export const nm = (p: number[]) => v3().fromArray(p).multiplyScalar(0.01);
const exit = new T.CatmullRomCurve3([
  nm(coords.glutamate),
  v3(0.03, 0.042, 0.17),
  v3(-0.12, 0.51, 0.36),
  v3(-0.28, 1.33, 0.6),
  v3(-0.39, 2.28, 1.08),
  v3(-1.65, 3.68, 1.49),
  v3(-2.55, 5.38, 1.71),
]);
const entry = new T.CatmullRomCurve3([
  v3(2.8, 5.5, 1.8),
  v3(1.7, 3.7, 1.5),
  v3(0.67, 2.6, 0.94),
  v3(0.06, 1.39, 0.71),
  v3(0.03, 0.61, 0.3),
  v3(0, 0.24, 0.13),
  v3(),
]);
export function gastricGateAt(t: number, blocked = false) {
  const passed = blocked ? 0 : smooth(0.065, 0.409, t);
  const returning = blocked ? 0 : smooth(0.39, 0.717, t);
  const held = blocked ? 0 : smooth(0.645, 0.862, t);
  return {
    held,
    h: exit.getPoint(passed),
    k: entry.getPoint(returning),
    released: passed === 1,
    occupied: blocked,
    seated: returning === 1,
  };
}

function blocker(d: Section) {
  const atoms = coords.ligand.map(nm);
  const bonds = combined(coords.bonds.map(([a, b]) => strut(atoms[a], atoms[b], 0.037)));
  const palette: Record<string, number> = { C: 0x6ceac1, O: 0xff4e47, N: 0x659dff, S: 0xf9b939, F: 0xadea53 };
  const solid = d.add("site", new T.Mesh(bonds, spot(0xc1e6e3, 0.28)));
  const surfaces = Object.entries(palette).map(([element, color]) => {
    const list = atoms.flatMap((p, i) =>
      coords.types[i] === element ? [sphereAt(p, element === "S" ? 0.102 : 0.073)] : [],
    );
    if (list.length) return d.add("site", new T.Mesh(combined(list), spot(color, 0.24)));
  });
  return (active: boolean) => {
    solid.visible = active;
    for (const s of surfaces) if (s) s.visible = active;
  };
}
function contacts(d: Section) {
  const paint = spot(0xee5c49, 0.34),
    bond = spot(0xd2e8da, 0.21);
  const ligands = coords.oxygens.map((pair) => pair.map(nm));
  const o = d.add("site", new T.Mesh(combined(ligands.map(([, p]) => sphereAt(p, 0.069))), paint));
  const stem = d.add("site", new T.Mesh(combined(ligands.map(([a, b]) => strut(a, b, 0.034))), bond));
  return (show: boolean) => {
    o.visible = stem.visible = show;
  };
}
export function pocket(d: Section) {
  const occupied = blocker(d),
    grip = contacts(d);
  const glow = (id: string, color: number, size: number) => {
    const ion = d.add(id, new T.Mesh(new T.SphereGeometry(size, 30, 22), spot(color, 0.76)));
    const halo = spot(color, 1);
    halo.opacity = 0.17;
    halo.transparent = true;
    halo.depthWrite = false;
    const shell = d.add(id, new T.Mesh(new T.SphereGeometry(size * 1.46, 25, 18), halo));
    return (p: T.Vector3, r: number, visible = true) => {
      ion.visible = shell.visible = visible;
      ion.userData.status =
        id === "hydrogen"
          ? p.y > 2.28
            ? "In gland"
            : p.y > 0.15
              ? "Leaving"
              : "At site"
          : p.y > 2.28
            ? "In gland"
            : p.y > 0.02
              ? "Entering"
              : "Held";
      ion.position.copy(p);
      ion.scale.setScalar(r);
      shell.position.copy(p);
      shell.scale.copy(ion.scale);
    };
  };
  const h = glow("hydrogen", 0xffb73c, 0.325),
    k = glow("potassium", 0xb18aff, 0.379);
  return (q: ReturnType<typeof gastricGateAt>) => {
    occupied(q.occupied);
    grip(q.held > 0.925);
    h(q.h, 0.44 + 0.56 * smooth(0.19, 2, q.h.y), !q.occupied);
    k(q.k, 0.39 + 0.61 * smooth(0.21, 2, q.k.y));
  };
}

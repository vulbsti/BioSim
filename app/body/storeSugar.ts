import * as T from "three";
import folds from "./glucoseFolds.json" with { type: "json" };
import data from "./glycogenFold.json" with { type: "json" };
import liver from "./liverStorageFolds.json" with { type: "json" };
import { referenceFold } from "./branchTip";
import { unit, ligand, attachedO, glycogenFragment } from "./sugarChain";
import { combined, strut, sphereAt } from "./starch";
import { spot } from "./cells";
import { diorama, v3, smooth, sin, type InteriorScene } from "./tissue";

// Net group transfers only. Both positions are occupied briefly.
// The phosphate that leaves the sugar with UDP came from the mutase.
export function storageEvent(t: number) {
  const six = smooth(0.105, 0.155, t) * (1 - smooth(0.4, 0.43, t));
  const one = smooth(0.305, 0.343, t) * (1 - smooth(0.832, 0.857, t));
  const carried = smooth(0.568, 0.611, t);
  const longer = smooth(0.86, 0.897, t);
  return { six, one, carried, longer };
}

export function storeSugarScene(): InteriorScene {
  const scene = diorama(),
    { group, add, focus, dispose } = scene;
  const chain = new T.Group();
  const body = glycogenFragment(scene);
  const branch = new Set<T.Material>();
  for (const m of [...group.children])
    if (m.name === "branch" || m.name === "glycogen") {
      chain.add(m);
      if (m instanceof T.Mesh) branch.add(m.material);
    }
  group.add(chain);
  // Each travelling piece shares the incoming ring's local frame.
  const frame = new T.Group();
  group.add(frame);
  const part = (id: string, geometry: T.BufferGeometry, color: number, shine = 0.31) =>
    add(id, new T.Mesh(geometry, spot(color, shine)), frame);
  part("unit", body.carbon, 0xffc343, 0.53);
  part("unit", body.oxygen, 0xff7048, 0.34);
  const sixAt = unit[8].clone().add(v3(-0.122, 0.065, 0.077));
  const oneAt = ligand[data.names.indexOf("PB")];
  const axis = v3(0, 1, 0);
  function bond(id: string, a: T.Vector3, b: T.Vector3, color: number, r = 0.032) {
    const m = part(id, new T.CylinderGeometry(1, 1, 1, 16), color, 0.42);
    m.position.lerpVectors(a, b, 0.5);
    m.quaternion.setFromUnitVectors(axis, b.clone().sub(a).normalize());
    return (amount: number, slide?: T.Vector3) => {
      m.visible = amount > 0.001;
      m.scale.set(r * amount, a.distanceTo(b), r * amount);
      if (slide) m.position.lerpVectors(a, b, 0.5).add(slide);
    };
  }
  function phosphorus(id: string, p: T.Vector3, color: number) {
    // Distinct phosphate markers, including two projecting oxygens.
    const arms = [v3(0.064, 0.113, 0.042), v3(-0.066, -0.086, 0.112)];
    return part(
      id,
      combined([
        sphereAt(p, 0.091),
        ...arms.flatMap((v) => {
          const end = p.clone().add(v);
          return [sphereAt(end, 0.045), strut(p, end, 0.027)];
        }),
      ]),
      color,
    );
  }
  const p6 = phosphorus("p6", sixAt, 0x6fc5ff);
  const sixBond = bond("p6", sixAt, unit[8], 0xa9e7ff);
  // ATP/ADP is a marker with a fused base, a sugar and phosphate groups.
  const a = sixAt.clone().add(v3(-0.254, -0.112, -0.01));
  const b = a.clone().add(v3(-0.126, -0.248, 0.05));
  const atp = part(
    "donor",
    combined([
      sphereAt(a, 0.091),
      sphereAt(b, 0.091),
      strut(a, b, 0.033),
      strut(b, b.clone().add(v3(0.015, -0.181, 0.11 - b.z)), 0.041),
      ...[5, 6, 5].map((n, i) =>
        new T.TorusGeometry(0.116, 0.039, 8, n).translate(
          b.x + 0.015 + i * 0.064,
          b.y - 0.244 - i * 0.18,
          0.11,
        ),
      ),
    ]),
    0xe292ac,
  );
  const donated = bond("donor", a, sixAt, 0xf39bb1);

  // Use the nucleotide and the beta phosphate from the same reference
  // as the branch study. The other two groups on UTP leave together.
  const beta = new Set(["PB", "O1B", "O2B", "O3B"]);
  const fragment = (end: boolean) => {
    const keep = (i: number) => beta.has(data.names[i]) === end;
    const pieces: T.BufferGeometry[] = ligand.flatMap((p, i) =>
      keep(i) ? [sphereAt(p, data.names[i].startsWith("P") ? 0.09 : 0.057)] : [],
    );
    for (const [i, j] of data.links) if (keep(i) && keep(j)) pieces.push(strut(ligand[i], ligand[j], 0.03));
    return combined(pieces);
  };
  const p1 = part("p1", fragment(true), 0xc5a0ff, 0.44);
  const oneBond = bond("p1", unit[0], ligand[data.names.indexOf("O3B")], 0xf1c3ff, 0.041);
  const udp = part("partner", fragment(false), 0x40c4ab);
  const joinAt = ligand[data.names.indexOf("O3A")];
  const nLink = bond("partner", oneAt, joinAt, 0x83f2ca, 0.032);
  const ppA = joinAt.clone().add(v3(0.103, -0.15, -0.062)),
    ppB = ppA.clone().add(v3(0.211, -0.146, 0.123));
  const pair = part(
    "partner",
    combined([sphereAt(ppA, 0.087), sphereAt(ppB, 0.087), strut(ppA, ppB, 0.031)]),
    0x52cdc1,
  );
  const pyrophosphate = bond("partner", joinAt, ppA, 0x62dabc);
  const endLink = bond(
    "glycogen",
    unit[0],
    attachedO.clone().applyAxisAngle(v3(1, 0, 0), 0.51),
    0xffec86,
    0.052,
  );

  const proteins = (
    [
      [folds.hexokinase, 0x35658a, 0, 0.246, "muscle"],
      [liver.glucokinase, 0x35658a, 0, 0.246, "liver"],
      [folds.mutase, 0x685590, 0.246, 0.498],
      [folds.uridyl, 0x336c65, 0.498, 0.715],
      [data.synthase, 0x254c6c, 0.715, 1, "muscle"],
      [liver.synthase, 0x256c69, 0.715, 1, "liver"],
    ] as const
  ).map(([fold, color, start, end, organ]) => ({
    m: add("enzyme", referenceFold(fold, color, 0.042)),
    start,
    end,
    organ,
  }));
  const { PI } = Math;
  return {
    group,
    dispose,
    pick(ray) {
      const id = scene.pick(ray);
      return id === "branch" ? "glycogen" : id;
    },
    update(_f, _dt, _breath, target, _cut, t = 0.035, _late, d) {
      const { six, one, carried, longer } = storageEvent(t);
      const meet = smooth(0.675, 0.825, t);
      // Leave space for the first fork to the right as the chain comes
      // in. The transform is common to the approaching chain, travelling
      // sugar, enzyme and link. Inspecting a part cannot change it.
      group.scale.setScalar(1 - 0.292 * meet);
      group.position.set(-0.297 * meet, -0.091 * meet, 0);
      const leave = smooth(0.865, 0.991, t);
      frame.rotation.set(
        -0.51 + 0.4 * (1 - meet) * sin(t * 11),
        -0.21 * (1 - meet),
        0.126 * sin(t * 14) * (1 - meet),
      );
      frame.position.set(-0.055 * (1 - meet), 0.085 * sin(t * 19) * (1 - meet), 0);
      // The reference ribbons move past the traveller. There is no
      // assertion about the relative position of these enzymes in a cell.
      for (const { m, start, end, organ } of proteins) {
        if (organ && organ !== (d?.liverSugar ? "liver" : "muscle")) {
          m.visible = false;
          continue;
        }
        const entry = start ? 1 - smooth(start - 0.06, start + 0.05, t) : 0;
        const exit = end === 1 ? 0 : smooth(end - 0.05, end + 0.06, t);
        m.visible = entry < 1 && exit < 1;
        if (!m.visible) continue;
        const drift = exit - entry;
        m.position.set(-4.7 * drift, 0.11 * sin(t * PI * 6), -2.12 - 0.5 * Math.abs(drift));
        m.rotation.set(0.123 * sin(t * 10), 0.325 * drift, 0.18 * sin(t * 14));
      }
      const approach = 1 - smooth(0.024, 0.106, t);
      const adp = smooth(0.117, 0.246, t);
      atp.position.set(-0.254 * approach - 1.12 * adp, 0.226 * approach + 0.688 * adp, -0.41 * adp);
      atp.visible = adp < 1;
      donated(1 - smooth(0.091, 0.119, t), atp.position);
      const taken = smooth(0.42, 0.478, t);
      p6.position.set(-0.254 * approach - 0.83 * taken, 0.226 * approach + 0.82 * taken, -1.66 * taken);
      p6.visible = taken < 1;
      sixBond(six);
      const give = 1 - smooth(0.212, 0.309, t);
      p1.position.set(3.1 * give - 0.91 * leave, 0.055 * give - 0.537 * leave, -1.65 * give + 0.102 * leave);
      p1.visible = give < 1;
      oneBond(one);
      const enter = 1 - smooth(0.503, 0.579, t);
      udp.position.copy(p1.position).addScaledVector(v3(-1.44, -0.81, 0.023), enter);
      udp.visible = enter < 1;
      const pp = smooth(0.56, 0.677, t);
      pair.position.copy(udp.position).addScaledVector(v3(1.65, -0.72, 0.68), pp);
      pair.visible = enter < 1 && pp < 1;
      pyrophosphate(enter < 1 ? 1 - smooth(0.545, 0.578, t) : 0, udp.position);
      nLink(carried, p1.position);
      chain.position.set(2.81 * (1 - meet), 0.2 * (1 - meet), -0.7 * (1 - meet));
      for (const m of chain.children) m.visible = t >= 0.645;
      endLink(longer);
      focus(target, target === "glycogen" ? branch : undefined);
    },
  };
}

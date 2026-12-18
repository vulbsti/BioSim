import * as T from "three";
import { sheet, sin, cos, noise, pi, sat, smooth, tissue, diorama, type InteriorScene, v3 } from "./tissue";
import { scatter, smallBall, spot, type Section } from "./cells";
import { assembly } from "./hemoglobin";
import { redCell } from "./redCell";
import { engulf, engulfment, type Stages } from "./engulf";

// A lobulated nucleus, vesicles and folds of endoplasmic reticulum in
// the tissue cut. Expose the pocket and keep its axis clear during closure.
function cellInterior(s: Section) {
  const nuc = sheet(52, 67);
  for (let i = 0; i <= nuc.rows; i++) {
    const a = (pi * i) / nuc.rows,
      w = sin(a);
    for (let j = 0; j <= nuc.columns; j++) {
      const t = (pi * 2 * j) / nuc.columns;
      const k = i * (nuc.columns + 1) + j;
      const q = w * (1 + 0.044 * cos(7 * t + 4 * a) + 0.033 * sin(14 * t - 13 * a));
      const cavity = 1.86 * Math.exp(-3.7 * cos(a) ** 2);
      nuc.points.setXYZ(k, -5.9 + 1.96 * q * cos(t) - cavity, 4.38 * cos(a) - 0.36, 0.27 + 1.27 * q * sin(t));
      const grain = 0.92 + 0.1 * noise(k + 120);
      nuc.color.setXYZ(k, grain, grain, grain);
    }
  }
  nuc.finish();
  s.add("macrophage", new T.Mesh(nuc.g, tissue(0x56335c, "edge", 0.32, 9.5, 0.015)));
  const folds = tissue(0xc27aa6, "vessel", 0.39, 6, 0.01);
  for (let n = 0; n < 4; n++) {
    const p = new T.CatmullRomCurve3(
      Array.from({ length: 33 }, (_, j) => {
        const a = pi * (j / 32 - 0.5);
        return v3(
          -5.48 - (4.3 + 0.29 * n) * cos(a) + 0.11 * sin(14 * a),
          -0.23 + (4.82 + 0.37 * n) * sin(a),
          0.44 + 0.19 * cos(12 * a + n),
        );
      }),
    );
    s.add("macrophage", new T.Mesh(new T.TubeGeometry(p, 68, 0.114, 9), folds));
  }
  const inclusions = scatter(
    s,
    "macrophage",
    new T.SphereGeometry(1, 14, 10),
    tissue(0x9f7a98, "vessel", 0.34, 5, 0.016),
    800,
  );
  for (let k = 0; k < 780; k++) {
    const a = 2 * pi * noise(k),
      q = Math.sqrt(noise(k + 0.21));
    const x = -4.65 + 5.96 * cos(a) * q,
      y = 6.36 * sin(a) * q;
    if (x > -4.2 && Math.abs(y) < 4.75) continue;
    const r = 0.027 + 0.21 * noise(k + 0.6) ** 4;
    inclusions.put(x, y, 0.14 + 0.065 * cos(y * x), r, 0.74 * r, 0.83 * r, k);
  }
  inclusions.end();
}

// A lysosome arrives from the cytoplasm and fuses at the edge of the
// sealed compartment. Keep the cell recognizable until fusion begins.
function contents(s: Section) {
  const r = redCell();
  const b = r.update(0);
  r.geometry.translate(-(b.left + b.right) / 2, 0, 0);
  const paint = tissue(0xb9131a, "edge", 0.38, 4, 0.003);
  const disc = s.add("cell", new T.Mesh(r.geometry, paint));
  const lysosomes = scatter(
    s,
    "vesicle",
    new T.SphereGeometry(1, 32, 23),
    tissue(0xd79647, "vessel", 0.32, 11, 0.012),
    6,
  );
  const enzymes = scatter(s, "vesicle", smallBall(), spot(0xffb967, 0.22), 120);
  const digest = scatter(
    s,
    "cell",
    new T.SphereGeometry(1, 13, 10),
    tissue(0x9c1c26, "vessel", 0.46, 5, 0.012),
    235,
  );
  const blood = new T.Color(0xb6131a),
    brown = new T.Color(0x601027);
  return (t: number, d: Stages) => {
    disc.position.set(d.cellX, 0.17 * sin(6 * t), 0.04);
    disc.rotation.set(0.36 + 0.17 * sin(10 * t), 0.2 * cos(6 * t), 0.42 - 0.6 * d.pull, "ZYX");
    disc.visible = d.digest < 1;
    const size = Math.max(0.001, 1 - d.digest);
    disc.scale.set(size, size * (1 - 0.16 * d.digest), size * (1 + 0.62 * d.digest));
    paint.color.copy(blood).lerp(brown, d.digest);
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1;
      const a = side * (1.98 + 0.25 * (i >> 1));
      const reach = smooth(0.39 + 0.022 * i, 0.55 + 0.018 * i, t);
      const empty = smooth(0.49 + 0.017 * i, 0.56 + 0.023 * i, t);
      const x = (-5.45 + 1.94 * (i >> 1)) * (1 - reach) + reach * (d.cx + cos(a) * (d.radius - 0.55));
      const y = side * (5.93 - 0.7 * (i >> 1)) * (1 - reach) + reach * sin(a) * (d.radius - 0.55);
      const r = (0.49 + 0.12 * noise(1.92 + i)) * (1 - empty);
      if (r > 0.009) lysosomes.put(x, y, 0.52, r);
      const delivery = smooth(0.47 + 0.019 * i, 0.62 + 0.022 * i, t);
      const extent = delivery * (0.24 + 0.68 * noise(i + 7));
      for (let j = 0; j < 17; j++) {
        const turn = pi * 2 * noise(i * 102 + j);
        const px = cos(turn),
          py = sin(turn);
        const q = 0.35 * (1 - delivery);
        const rad = 0.076 * (1 - smooth(0.68, 0.78, t));
        if (rad > 0.003)
          enzymes.put(
            x + px * q + extent * (d.cx - x),
            y + py * q - extent * y,
            0.86 + 0.18 * noise(i + j),
            rad,
          );
      }
    }
    lysosomes.end();
    enzymes.end();
    const fragment = smooth(0.51, 0.63, t) * (1 - smooth(0.71, 0.81, t));
    if (fragment > 0)
      for (let i = 0; i < 230; i++) {
        const a = noise(i + 4) * 2 * pi + t * 3;
        const r = 0.82 * d.radius * Math.sqrt(noise(i + 0.026));
        const size = fragment * (0.067 + 0.302 * noise(i + 0.63));
        digest.put(
          d.cx + cos(a) * r,
          sin(a) * r,
          0.34 + 0.88 * noise(i + 0.9),
          size,
          size * 0.7,
          size * 0.63,
          a + 1.39,
        );
      }
    digest.end();
  };
}

// Enlarge one heme from the same 2DN1 reference as Hemoglobin. Fit its
// ring plane to the cut and keep the iron at the measured center. Opening
// at the alpha bridge is schematic. The products are not atom models.
function heme(s: Section) {
  const chain = assembly()[0],
    center = chain.heme[chain.elements.indexOf("FE")];
  const atoms = chain.heme.map((p) => p.clone().sub(center));
  const nitro = atoms.filter((_, i) => chain.elements[i] === "N");
  const normal = v3().crossVectors(nitro[0], nitro[1]).normalize();
  const turn = new T.Quaternion().setFromUnitVectors(normal, v3(0, 0, 1));
  for (const p of atoms) p.applyQuaternion(turn);
  const assemblyNode = new T.Group();
  s.group.add(assemblyNode);
  const atom = spot(0xe99664, 0.14),
    bond = spot(0xd56c36, 0.24);
  const nodes = s.add(
    "heme",
    new T.InstancedMesh(new T.SphereGeometry(0.59, 16, 11), atom, atoms.length - 1),
    assemblyNode,
  );
  const bars = s.add(
    "heme",
    new T.InstancedMesh(new T.CylinderGeometry(0.27, 0.27, 1, 7), bond, chain.bonds.length),
    assemblyNode,
  );
  const helper = new T.Object3D();
  const vertical = v3(0, 1, 0),
    axis = v3(0, 0, 1);
  const pivot = atoms[0].clone().normalize(); // CHA in the first 2DN1 heme
  const tilted = atoms.map((p) => p.clone());
  const angles = atoms.map((p) => Math.atan2(pivot.x * p.y - pivot.y * p.x, pivot.x * p.x + pivot.y * p.y));
  for (let i = 0; i < atoms.length - 1; i++)
    nodes.setColorAt(i, new T.Color(chain.elements[i] === "N" ? 0x8fdcff : 0xfff0c1));
  const fresh = atom.color.clone(),
    link = bond.color.clone(),
    spent = new T.Color(0x439779);
  let previous = -1;
  const reaction = (q: number) => {
    if (q === previous) return;
    previous = q;
    for (let i = 0; i < atoms.length - 1; i++) {
      const a = angles[i];
      const move = q * Math.sign(a) * 0.74 * (1 - Math.abs(a) / pi);
      const position = tilted[i].copy(atoms[i]).applyAxisAngle(axis, move);
      helper.position.copy(position);
      helper.scale.setScalar(i === 0 ? Math.max(0.001, 1 - 2 * q) : 1);
      helper.updateMatrix();
      nodes.setMatrixAt(i, helper.matrix);
    }
    chain.bonds.forEach(([a, b], i) => {
      const line = v3().subVectors(tilted[a], tilted[b]);
      const broken = a === 0 || b === atoms.length - 1;
      const w = broken ? Math.max(0.001, 1 - 2 * q) : 1;
      helper.position.copy(tilted[a]).lerp(tilted[b], 0.5);
      helper.scale.set(w, line.length(), w);
      helper.quaternion.setFromUnitVectors(vertical, line.normalize());
      helper.updateMatrix();
      bars.setMatrixAt(i, helper.matrix);
    });
    nodes.instanceMatrix.needsUpdate = bars.instanceMatrix.needsUpdate = true;
    nodes.boundingSphere = bars.boundingSphere = null;
    atom.color.copy(fresh).lerp(spent, q);
    bond.color.copy(link).lerp(spent, q);
  };
  const fe = s.add("iron", new T.Mesh(new T.SphereGeometry(1, 27, 18), spot(0xffba2b, 0.53)));
  return (t: number, d: Stages) => {
    const grow = smooth(0.625, 0.725, t);
    reaction(d.openRing);
    const x = d.cx + 1.77 * d.heme,
      y = -0.36 + 2.18 * d.heme;
    const scale = 0.382 * grow;
    assemblyNode.position.set(x - 1.59 * d.release, y + 1.73 * d.release, 1.84);
    assemblyNode.rotation.set(0.21 * cos(8 * t), -0.38 + 0.46 * d.heme, 2.67 * t);
    assemblyNode.scale.setScalar(scale * (1 - 0.27 * d.release));
    nodes.visible = bars.visible = grow > 0.01;
    fe.visible = grow > 0.01;
    fe.scale.setScalar(scale * (1.47 + 0.23 * d.release));
    fe.position.set(x + 1.58 * d.release, y - 2.42 * d.release, 1.84 - 0.72 * d.release);
  };
}

export function macrophageScene(): InteriorScene {
  const scene = diorama();
  const body = engulf(scene);
  cellInterior(scene);
  const fill = contents(scene),
    ring = heme(scene);
  return {
    group: scene.group,
    pick: scene.pick,
    dispose: scene.dispose,
    update(_f, _dt, _breath, target, _opening, at = 0.16) {
      const t = sat(at),
        d = engulfment(t);
      body.update(d);
      fill(t, d);
      ring(t, d);
      scene.focus(target);
    },
  };
}

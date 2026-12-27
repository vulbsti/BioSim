import * as T from "three";
import { diorama, tissue, v3, sin, cos, pi, smooth, noise, type InteriorScene } from "./tissue";
import { cellGeometry, oxygenSites, oxygenPerPair } from "./micro";
import { runSample } from "./circuitStudy";

// A close camera travels with an illustrative red cell. Counts refer to
// equal volumes of blood, not to molecules on a single membrane.
export function circuitCell(): InteriorScene {
  const d = diorama();
  const profile = cellGeometry(),
    seat = oxygenSites(profile);
  const face = tissue(0xcc2010, "vessel", 0.37, 2.1, 0.035);
  const cell = d.add("cell", new T.Mesh(profile, face));
  const arterial = new T.Color(0xcb2615),
    spent = new T.Color(0x540125);
  const lumen = d.add(
    "wall",
    new T.Mesh(
      new T.CylinderGeometry(0.84, 0.84, 6, 84, 1, true, 0, 2 * pi),
      tissue(0x812039, "vessel", 0.43, 1.15, 0.06),
    ),
  );
  lumen.rotation.z = pi / 2;
  lumen.material.side = T.BackSide;
  const oval = new T.SphereGeometry(1, 36, 20);
  const endothelium = tissue(0xab3448, "vessel", 0.4, 1.42, 0.055);
  const lining = Array.from({ length: 44 }, (_, i) => {
    const m = d.add("wall", new T.Mesh(oval, endothelium));
    const a = pi * (0.049 + 0.091 * (i % 11));
    const r = 0.85 + 0.03 * noise(40 + i);
    m.rotation.set(pi / 2 - a, 0, 0.07 * sin(6 * i));
    m.scale.set(0.66 + 0.11 * noise(i + 70), 0.148 + 0.054 * noise(50 + i), 0.116 + 0.072 * noise(61 + i));
    m.position.set(0, r * cos(a), -r * sin(a));
    return m;
  });
  const others = [-1, 1].map(() => d.add("blood", new T.Mesh(profile, face)));
  const blue = new T.MeshStandardMaterial({
    color: 0x50e7ff,
    roughness: 0.21,
    emissive: 0x0a92e0,
    emissiveIntensity: 0.91,
  });
  const sphere = new T.SphereGeometry(0.042, 24, 18);
  const pairs = Array.from({ length: 5 }, () => {
    const o = new T.Group();
    for (const sign of [-1, 1]) {
      const atom = d.add("oxygen", new T.Mesh(sphere, blue), o);
      atom.position.x = sign * 0.034;
    }
    d.group.add(o);
    return o;
  });
  const spot = v3();
  return {
    ...d,
    update(f, _, __, target, ___, t = 0) {
      const { low, filled, id, part, tint } = runSample(f, t);
      const load = id === "lung",
        release = id === "muscle";
      const exchange = load || release;
      const angle = 2 * pi * t;
      const bend = exchange ? sin(part * pi) ** 2 : 0;
      face.color.copy(spent).lerp(arterial, tint);
      endothelium.color.set(0x942336).lerp(new T.Color(load ? 0xe68d80 : 0xb34926), bend);
      for (const [j, m] of lining.entries()) {
        m.position.x = ((Math.floor(j / 11) + t * 12 + noise(j % 11) * 2) % 4) - 2;
      }
      for (const [i, m] of others.entries()) {
        m.position.set(
          (i ? 1 : -1) * (0.91 + 0.09 * sin(4 * angle + i)),
          0.07 * cos(angle * 3 + i),
          -0.165 - 0.21 * sin(angle * 2 + i),
        );
        m.rotation.set(0.67 * sin(angle * 2 + i), 0.32, 0.74 + 0.38 * cos(i + angle * 3));
      }
      cell.position.set(0.026 * cos(angle * 5), 0.044 * sin(angle * 3), 0.046 * cos(angle * 4));
      cell.rotation.set(1.05 + 0.296 * sin(angle * 3), angle * 2, 0.21 * cos(angle * 2));
      cell.scale.set(1 - 0.09 * bend, 1 + 0.15 * bend, 1 + 0.04 * bend);
      cell.updateMatrix();
      // A positive remainder can be less than half a symbol. Preserve
      // it with a smaller symbol. The area of each group scales with
      // its share of the original sample even when counts round.
      const retained = low / oxygenPerPair;
      const lost = Math.max(0, f.content / oxygenPerPair - retained);
      const kept = retained > 0 ? Math.max(1, Math.round(retained)) : 0;
      const given = lost > 0 ? Math.max(1, Math.round(lost)) : 0;
      const full = kept + given;
      for (const [j, pair] of pairs.entries()) {
        const moving = j >= kept;
        const depart = 0.05 + (0.36 * (j - kept)) / Math.max(1, full - kept - 1);
        const u = exchange ? smooth(depart, depart + 0.55, release ? 1 - filled : filled) : filled;
        const gap = moving ? (release ? u : 1 - u) : 0;
        pair.visible = j < full && gap < 0.997;
        if (!pair.visible) continue;
        pair.scale.setScalar(Math.sqrt(moving ? lost / given : retained / kept));
        seat(cell, j, spot).applyMatrix4(cell.matrix);
        pair.position.copy(spot);
        pair.position.z += 0.025;
        pair.position.y += (release ? -1.16 : 1.16) * gap;
        pair.position.x += 0.24 * sin(2 * angle + j) * sin(gap * pi);
        pair.rotation.set(0.22 * sin(angle + j), 0.27 * cos(angle + 2 * j), angle * 2 + 0.7 * j + 4 * gap);
      }
      d.focus(target);
    },
  };
}

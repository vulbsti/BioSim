import * as T from "three";
import { scatter, smallBall, spot, type Section } from "./cells";
import { diorama, noise, smooth, tissue, pi, sin, cos, type InteriorScene } from "./tissue";
import { cleftAt, glutamate, receptors, count, roofY, floorY, type ContactFrame } from "./smellRelease";
import { terminalSection } from "./synapticVesicle";

// Cation entry is distinct from diffusion of transmitter. Receptor
// gates sit on the receiving membrane. Calcium enters the other cell.
function channels(s: Section, ca: boolean) {
  const id = ca ? "calcium" : "gate",
    h = ca ? -1 : 1,
    y = ca ? floorY : roofY;
  const seats = ca ? [-4.82, 4.67] : receptors;
  const shell = tissue(ca ? 0x8471ca : 0xd65f2a, "vessel", 0.36, 4.12, 0.056);
  shell.emissive.setHex(ca ? 0x6633aa : 0xfa5a10);
  const protein = scatter(s, id, new T.SphereGeometry(1, 12, 10), shell, 432);
  // A tap through the bore belongs to this protein, even where the
  // background would otherwise be visible through its open center.
  const hit = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
  const bore = new T.CylinderGeometry(0.276, 0.276, 1.73, 12);
  for (const x of seats) {
    const m = s.add(id, new T.Mesh(bore, hit));
    m.position.set(x, y - 0.29 * h, 0.22);
  }
  const stream = scatter(s, id, smallBall(), spot(ca ? 0xbfbaff : 0xffcf36, 0.74), 144);
  return (q: ContactFrame) => {
    const open = ca ? q.trigger : q.gate;
    shell.emissiveIntensity = 0.44 * open;
    for (const x of seats) {
      for (let j = 0; j < 5; j++) {
        const a = (j + 0.64) * pi * 0.4;
        for (let i = 0; i <= 10; i++) {
          const u = i / 10,
            k = 61 * x + 27 * j + i;
          const r = 0.28 + 0.17 * open + 0.24 * sin(4 * u) + 0.046 * noise(k);
          const b = a + 0.37 * sin(u * 5);
          const sz = 0.154 + 0.073 * noise(k + 72) + 0.112 * sin(u * 6.2 + 0.2);
          protein.put(
            x + r * cos(b),
            y + h * (-1.34 + u * 2.08),
            0.19 + r * sin(b),
            sz,
            0.238,
            sz,
            0.3 * sin(3 * b),
            0.14 * cos(a),
            a,
          );
        }
      }
      for (let n = 0; n < 32; n++) {
        const a = noise(11 * n + 2) * pi * 2;
        const u = (q.t * 3.2 + noise(n + 89 * x)) % 1;
        const r = open * (0.083 + 0.092 * noise(n)) * smooth(0, 0.15, u) * (1 - smooth(0.68, 1, u));
        if (r < 0.012) continue;
        const off = 0.099 + 1.74 * smooth(0.55, 1, u);
        stream.put(
          x + off * sin(a),
          y + h * (-1.51 + u * 5.6),
          0.33 + off * cos(a),
          r,
          r * 1.53,
          r,
          0.26 * sin(a),
        );
      }
    }
    protein.end();
    stream.end();
  };
}
export function smellContact(): InteriorScene {
  const s = diorama(),
    wall = terminalSection(s);
  const calcium = channels(s, true),
    gate = channels(s, false);
  const messenger = scatter(s, "glutamate", new T.IcosahedronGeometry(1, 1), spot(0xfce6a4, 0.24), count * 3);
  return {
    group: s.group,
    pick: s.pick,
    dispose: s.dispose,
    update(_frame, _dt, _breath, target, opening, t = 0.527, _delay, d) {
      const q = cleftAt(t, d?.blocked, d?.held);
      wall(q, opening);
      calcium(q);
      gate(q);
      for (let i = 0; i < count; i++) {
        const { pos, show } = glutamate(q, i);
        if (show < 0.08) continue;
        const a = i * 2.4 + 0.7 * sin(21 * t + i);
        for (let k = -1; k <= 1; k++) {
          const r = show * (k === 0 ? 0.109 : 0.081);
          messenger.put(
            pos.x + 0.109 * k * cos(a),
            pos.y + 0.109 * k * sin(a),
            pos.z + k * 0.022,
            r,
            r * 1.2,
            r,
            a,
          );
        }
      }
      messenger.end();
      s.focus(target);
    },
  };
}

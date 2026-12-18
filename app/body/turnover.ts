import * as T from "three";
import { v3, sin, cos, pi, smooth } from "./tissue";
import { smallBall, scatter, spot, type Section } from "./cells";

// Markers illustrate the transport order, not a binding trajectory.
// A round of the mammalian c8 ring corresponds to eight proton passages
// and three catalytic events in this tightly coupled example.
export function turnover(scene: Section, offset?: T.Vector3) {
  const path = offset ? "ions" : "inlet";
  const h = scatter(scene, path, smallBall(), spot(0xffb645, 0.91), 13);
  const halo = scatter(
    scene,
    path,
    smallBall(),
    new T.MeshBasicMaterial({
      color: 0xffbe60,
      opacity: 0.2,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
    13,
  );
  const adp = scatter(scene, "atp", smallBall(), spot(0x80b1fa, 0.55), 12);
  const atp = scatter(scene, "atp", smallBall(), spot(0xffdc5f, 0.65), 15);
  // The camera looks across the membrane, with the matrix above it.
  if (offset) for (const s of [h, halo, atp, adp]) s.mesh.position.copy(offset);
  const entry = v3(3.1, -5.5, -2.7);
  const exit = v3(3.6, 5.5, 1.8);
  const current = v3();
  return (turns: number, halt: boolean) => {
    const pulses = [0, 0, 0];
    if (!halt) {
      for (let i = 0; i < 8; i++) {
        const t = (turns + i / 8) % 1;
        // Each proton enters and leaves along different half-channels
        // adjacent to subunit a. There is no open central pore.
        const a = 2 * pi * (t - 0.5);
        const p = current.set(-2.14 * cos(a), -0.43 + 0.2 * sin(2 * a), 2.14 * sin(a));
        if (t < 0.084) p.lerp(entry, 1 - smooth(0.002, 0.084, t));
        if (t > 0.916) p.lerp(exit, smooth(0.916, 0.999, t));
        const r = 0.295 * smooth(0, 0.017, t) * (1 - smooth(0.986, 1, t));
        h.put(p.x, p.y, p.z, r);
        halo.put(p.x, p.y, p.z, r * 1.75);
      }
      // One open beta site, one binding ADP + phosphate and one releasing
      // ATP. Offsets in the matrix are exaggerated to make all three legible.
      for (let j = 0; j < 3; j++) {
        const t = (1 + turns - j / 3) % 1;
        const a = pi / 3 - (2 * pi * j) / 3;
        const out = smooth(0.68, 0.98, t);
        const incoming = 1 - smooth(0.03, 0.31, t);
        const distance = 5.48 + incoming * 4.65 + out * 5.95;
        const x = cos(a) * distance;
        const y = 11.2 + out * 4.33 - incoming * 2.94;
        const z = sin(a) * distance;
        const sz = 0.49 * smooth(0.02, 0.1, t) * (1 - smooth(0.87, 1, t));
        const formation = smooth(0.37, 0.54, t);
        const drift = 1 - smooth(0.11, 0.4, t);
        const mass = t > 0.485 ? atp : adp;
        mass.put(x, y + 0.27, z, sz * 1.44, sz * 1.3, sz);
        for (let n = 0; n < 3; n++) {
          const ball = n === 2 ? atp : mass;
          const offset = n === 2 ? drift : 0;
          ball.put(
            x + 0.26 * cos(a) * n + offset * 1.52,
            y - 0.5 - 0.38 * n + offset * 1.38,
            z + sin(a) * n * 0.26,
            sz * 0.74,
          );
        }
        pulses[j] = formation * (1 - smooth(0.68, 0.86, t));
      }
    }
    for (const s of [h, halo, atp, adp]) s.end();
    return pulses;
  };
}

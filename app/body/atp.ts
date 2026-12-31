import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import model from "./atpSynthase.json" with { type: "json" };
import { v3, pi, cos, sin, noise, diorama, type InteriorScene } from "./tissue";
import { smallBall, scatter, spot, type Section } from "./cells";
import { ribbon } from "./hemoglobin";
import { tempo } from "./mitochondrion";
import { turnover } from "./turnover";

type Subunit = keyof typeof model;
export function backbone(runs: { path: number[][]; helix: number[][] }[]) {
  const data = runs.map((run) =>
    ribbon(
      run.path.map(([x, y, z]) => v3(x, y, z).multiplyScalar(0.1)),
      run.helix,
      2,
      6,
      1.38,
    ),
  );
  const g = mergeGeometries(data);
  for (const d of data) d.dispose();
  // Render in nm.
  g.scale(0.1, 0.1, 0.1);
  return g;
}
// Human ATP synthase, state 1 (8H9S). This is a rigid, illustrative
// central rotation. No interpolation of binding-site conformations.
function enzyme(scene: Section, offset?: T.Vector3) {
  function add(keys: Subunit[], part: string, color: number) {
    const dye = spot(color, 0.065);
    dye.side = T.DoubleSide;
    const m = scene.add(offset ? "motor" : part, new T.Mesh(backbone(keys.flatMap((k) => model[k])), dye));
    if (offset) m.position.copy(offset);
    return m;
  }
  const brace = add(["A", "B", "C", "L", "X", "Y", "Z", "AA", "BA"], "brace", 0xae91ea);
  const channel = add(["W"], "inlet", 0xf28f4c);
  const rotor = [
    add(["J"], "rotor", 0x43edcb),
    add(["U", "V"], "rotor", 0x529aa5),
    add(["M", "O", "Q", "S"], "rotor", 0x38deaf),
    add(["N", "P", "R", "T"], "rotor", 0x278e90),
  ];
  const alpha = add(["D", "E", "F"], "head", 0xb4525d);
  const beta = (["H", "I", "G"] as const).map((k) => add([k], "head", 0xf39976));
  return { brace, channel, rotor, alpha, beta };
}
function bilayer(scene: Section) {
  const head = scatter(scene, "membrane", smallBall(), spot(0x4f6897, 0.03), 2800);
  const lipid = scatter(scene, "membrane", new T.CylinderGeometry(1, 0.7, 1, 5), spot(0x384466, 0.04), 5500);
  for (let u = -22; u <= 22; u++)
    for (let v = -14; v <= 12; v++) {
      const x = u * 0.61 + 0.075 * sin(u * v),
        z = v * 0.58 + 0.06 * cos(v * 3 - u);
      // Open the foreground leaflet so both the c ring and half-channels
      // remain visible. The protein is set in a stylized membrane patch.
      const edge = Math.hypot(x / 13.4, z / 8.25);
      if (
        edge > 1 ||
        Math.hypot(x, z) < 2.53 ||
        Math.hypot(x - 4, z) < 3.8 ||
        (z > 0 && Math.abs(x - 1) < 5.4 + z * 0.4)
      )
        continue;
      const base = -0.13 + 0.2 * sin(x * 0.69 + z * 0.4) + 0.12 * sin(z * 1.18 + x * 0.21);
      for (const side of [-1, 1]) {
        const y = base + side * (1.65 + 0.12 * noise(u + v * 45));
        const r = 0.305 + 0.035 * noise(x * 13 + z * 7);
        head.put(x, y, z, r);
        for (const j of [-1, 1])
          lipid.put(x + j * 0.112, (y + base) * 0.5, z, 0.087, 1.66, 0.085, 0.08 * cos(x + z));
      }
    }
  head.end();
  lipid.end();
}
export function motor(scene: Section, offset?: T.Vector3) {
  const parts = enzyme(scene, offset);
  const step = turnover(scene, offset);
  return (turns: number, halted = false) => {
    for (const obj of parts.rotor) obj.rotation.y = turns * 2 * pi;
    const pulse = step(turns, halted);
    for (const [i, m] of parts.beta.entries()) m.material.emissiveIntensity = 0.045 + 0.46 * pulse[i];
  };
}
export function atpScene(): InteriorScene {
  const scene = diorama(),
    { group, pick, dispose } = scene;
  bilayer(scene);
  const step = motor(scene);
  let turns = 0;
  return {
    group,
    pick,
    dispose,
    update(f, dt, _breath, target, _opening, _elapsed, _late, study) {
      const halted = !!study?.noGradient;
      if (study?.cellFuel || study?.musclePower !== undefined) turns = _elapsed ?? 0;
      else if (!halted) turns = (turns + dt * tempo(f.muscleUse) * 0.26) % 1;
      scene.focus(target);
      step(turns, halted);
    },
  };
}

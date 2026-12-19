import * as T from "three";
import { type Section, scatter, smallBall, spot } from "./cells";
import { budCell } from "./tasteCells";
import type { TastePulse } from "./tasteSignal";
import { tissue, v3, bump, sin, cos, noise, pi, smooth } from "./tissue";

const cell = budCell(0.69);
export const releaseSite = cell.center.clone().add(v3(cell.rx * 0.54, 0, cell.rz * 0.86));
const contact = releaseSite.clone().add(v3(5.1, -0.21, 2.99));
export function tasteNerve(s: Section) {
  const end = tissue(0xe6a76f, "vessel", 0.29, 2, 0.063);
  const fiber = tissue(0xeca468, "vessel", 0.31, 2.7, 0.079);
  // An asymmetric ending curves into the axon, with its broadest face
  // opposite the release site. The separation is enlarged for inspection.
  const shape = new T.SphereGeometry(1, 49, 27);
  const vertices = shape.getAttribute("position");
  for (let i = 0; i < vertices.count; i++) {
    const x = vertices.getX(i),
      y = vertices.getY(i),
      z = vertices.getZ(i);
    const k =
      0.91 + 0.042 * cos(5 * x + 4 * y) + 0.061 * sin(2 * x + 5 * z - 4 * y) + 0.042 * cos(11 * z + 7 * y);
    vertices.setXYZ(
      i,
      2.37 * k * x - 0.605 * y,
      2.74 * k * y - 0.35 * x,
      1.68 * k * z + 0.26 * sin(4 * x - 3 * y),
    );
  }
  shape.computeVertexNormals();
  const start = s.add("fiber", new T.Mesh(shape, end));
  start.position.copy(contact);
  const path = new T.CatmullRomCurve3([
    contact,
    v3(6, -13, 13),
    v3(9.5, -17.7, 13.31),
    v3(8, -25, 12),
    v3(4.8, -30.8, 8.8),
    v3(8.2, -36.2, 6),
    v3(23.1, -39, 3.6),
    v3(42.2, -37.4, -2.3),
    v3(49, -40.7, -6),
  ]);
  const base = fiber.onBeforeCompile;
  const pulse = { value: 0 };
  fiber.onBeforeCompile = (shader, renderer) => {
    base(shader, renderer);
    shader.uniforms.transmit = pulse;
    shader.fragmentShader =
      "uniform float transmit;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
     #include <emissivemap_fragment>
     float d=surfaceUV.x-transmit;
     totalEmissiveRadiance+=vec3(1.,.76,.22)*exp(-d*d*89.);
   `,
      );
  };
  fiber.customProgramCacheKey = () => "gustatory-pulse";
  const trace = new T.TubeGeometry(path, 126, 1.04, 20);
  const main = s.add("fiber", new T.Mesh(trace, fiber));
  main.userData.signal = pulse;
  const second = tissue(0xc6754d, "vessel", 0.36, 2.3, 0.056);
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4;
    const branch = new T.CatmullRomCurve3([
      v3(13 * cos(a), -9 + 5 * sin(i), 12 * sin(a)),
      v3(10 * cos(a + 0.1), -20.7, 9 * sin(a + 0.04) + 1),
      v3(3 + 6 * cos(a), -28, 5 * sin(a) + 4),
      v3(7 + cos(a), -34 + sin(a), 4.25),
      v3(20, -39.6 + 1.2 * cos(a), 1.4 + 0.98 * sin(a)),
      v3(36, -37.8 + cos(a), -4 + 1.44 * sin(a)),
    ]);
    s.add("neighbors", new T.Mesh(new T.TubeGeometry(branch, 63, 0.39 + 0.27 * noise(i), 9), second));
  }
  const entry = spot(0xdfafff, 0.32);
  const pore = scatter(s, "atp", smallBall(), entry, 12);
  const gapEnd = releaseSite.clone().lerp(contact, 0.611);
  for (let j = 0; j < 6; j++) {
    const a = (pi * j) / 3;
    for (const p of [releaseSite, gapEnd])
      pore.put(p.x - 0.41 * cos(a), p.y + 0.63 * sin(a), p.z + 0.38 * cos(a), 0.25, 0.27, 0.295);
  }
  pore.end();
  const antenna = scatter(
    s,
    "fiber",
    new T.CapsuleGeometry(0.155, 0.39, 5, 10),
    tissue(0xffd196, "vessel", 0.23, 1.5, 0.47),
    25,
  );
  for (let j = 0; j < 5; j++) {
    const a = (2 * pi * j) / 5;
    const v = releaseSite.clone().lerp(contact, 0.641);
    antenna.put(
      v.x - 0.51 * cos(a),
      v.y + 0.78 * sin(a),
      v.z + 0.6 * cos(a),
      1.03,
      1,
      1,
      -1.491,
      0.61,
      0.12 * sin(a),
    );
  }
  antenna.end();
  const messenger = spot(0xcb87ff, 0.68);
  const atp = scatter(s, "atp", new T.IcosahedronGeometry(1, 1), messenger, 16);
  return (q: TastePulse) => {
    const u = smooth(0.5, 0.742, q.t);
    for (let i = 0; i < 13 && !q.held; i++) {
      const a = 2.41 * i;
      const progress = u * 2.21 - 0.097 * i;
      if (progress < 0 || progress >= 1) continue;
      const v = releaseSite.clone().lerp(gapEnd, progress);
      const r = 0.13 + 0.46 * sin(pi * progress);
      atp.put(v.x - 0.52 * r * cos(a), v.y + r * sin(a), v.z + r * cos(a) * 0.8, 0.288, 0.24, 0.29);
    }
    atp.end();
    atp.mesh.userData.messenger = true;
    messenger.emissiveIntensity = q.atp * 0.82 + 0.57;
    pulse.value = q.held ? -1 : 1.54 * smooth(0.608, 1.026, q.t) - 0.24;
    entry.emissiveIntensity = q.atp * 0.82 + 0.056;
    end.emissive.set(0xffad45);
    end.emissiveIntensity = q.nerve * (0.25 + 0.94 * bump((q.t - 0.735) / 0.064));
  };
}

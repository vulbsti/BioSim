import * as T from "three";
import { scatter, spot, smallBall, type Section } from "./cells";
import { tissue, sheet, pi, cos, sin, noise, v3, smooth } from "./tissue";
import { source, front, floor, betaEvent } from "./betaPacket";

// The pore and sac are a meridional cut open towards the camera.
// The same instantaneous radius determines the holes in both surfaces.
// Pancreatic and nerve granules share the opening geometry. The
// surrounding tissue and the source of the calcium signal differ.
export function betaFusion(s: Section, nerve = false) {
  const extent = nerve ? 9.4 : 16;
  const sphere = smallBall();
  const skin = sheet(22, 76),
    sac = sheet(52, 40),
    neck = sheet(24, 40);
  const membrane = tissue(0xe4966d, "edge", 0.35, 5, 0.037);
  s.add("pore", new T.Mesh(skin.g, membrane));
  const bag = s.add("packet", new T.Mesh(sac.g, tissue(0x71999d, "edge", 0.3, 3.6, 0.026)));
  const tube = s.add("pore", new T.Mesh(neck.g, tissue(0xf4ac7f, "edge", 0.34, 5, 0.04)));
  const rim = scatter(s, "packet", sphere, tissue(0xd5ece0, "fluid", 0.32, 1, 0.018), 108);
  const join = scatter(s, "pore", sphere, tissue(0xf8bd85, "vessel", 0.38, 3, 0.017), 512);
  const core = s.add(
    "packet",
    new T.Mesh(new T.IcosahedronGeometry(1, 2), tissue(0x218e87, "fluid", 0.33, 16, 0.031)),
  );
  const grains = scatter(s, "packet", new T.IcosahedronGeometry(1, 0), spot(0x63c8b0, 0.065), 390);
  if (!nerve) isletBank(s);
  const proteins = scatter(
    s,
    "trigger",
    new T.SphereGeometry(1, 12, 10),
    tissue(0x8176b2, "vessel", 0.38, 4, 0.05),
    72,
  );
  const ions = scatter(s, "trigger", sphere, spot(0xb3bfff, 0.55), 95);
  const slots = nerve ? [-7.64, 3.38, 6.47] : [-8.21, 3.66, 9.4];
  return (time: number, held: boolean) => {
    const state = betaEvent(time, held);
    const { radius, center, shell, stored } = state;
    const calcium = nerve && held ? 0 : state.calcium;
    // Sheet spanning the cell face with a half-disc cut out in front.
    for (let j = 0; j <= skin.columns; j++) {
      const a = (pi * j) / skin.columns,
        x = cos(a),
        z = sin(a);
      const limit = Math.min(
        (extent - Math.sign(x) * source) / Math.max(0.0001, Math.abs(x)),
        (front + 6.7) / Math.max(0.0001, z),
      );
      for (let i = 0; i <= skin.rows; i++) {
        const k = i * (skin.columns + 1) + j;
        const r = radius + (limit - radius) * (i / skin.rows) ** 1.55;
        const light = 1 - 0.44 * z - (0.17 * i) / skin.rows;
        skin.points.setXYZ(
          k,
          source + r * x,
          floor + 0.11 * sin(0.76 * r * x) * sin(0.88 * z * r),
          front - z * r,
        );
        skin.color.setXYZ(k, light, light, light);
      }
    }
    skin.finish();
    for (const side of [-1, 1]) {
      const end = extent - source * side;
      for (let i = 0; i <= (end - radius) / 0.187; i++) {
        const x = source + (radius + i * 0.187) * side;
        for (const sign of [-1, 1]) join.put(x, floor + 0.133 * sign, front, 0.098, 0.112, 0.125);
      }
    }
    const start = Math.asin(Math.min(0.96, (radius * 0.67) / Math.max(0.02, shell)));
    bag.visible = shell > 0.025;
    if (bag.visible) {
      for (let i = 0; i <= sac.rows; i++) {
        const a = start + ((pi - start) * i) / sac.rows;
        const y = center - shell * cos(a),
          r = shell * sin(a);
        for (let j = 0; j <= sac.columns; j++) {
          const b = (j * pi) / sac.columns,
            k = i * (sac.columns + 1) + j;
          const light = 0.43 + 0.61 * cos(b) ** 2;
          sac.points.setXYZ(k, source + r * cos(b), y, front - r * sin(b));
          sac.color.setXYZ(k, light, light, light);
        }
        for (const side of [-1, 1]) rim.put(source + side * r, y, front, 0.126, 0.126, 0.11);
      }
      sac.finish();
    }
    tube.visible = radius > 0.007;
    if (tube.visible) {
      const end = center - shell * cos(start);
      const cap = shell * sin(start);
      for (let i = 0; i <= neck.rows; i++) {
        const u = i / neck.rows,
          y = floor + u * (end - floor);
        const r = (radius + (cap - radius) * u) * (1 - 0.19 * sin(u * pi));
        for (let j = 0; j <= neck.columns; j++) {
          const a = (pi * j) / neck.columns,
            k = i * (neck.columns + 1) + j;
          const light = 0.66 + 0.37 * cos(a) ** 2;
          neck.points.setXYZ(k, source + r * cos(a), y, front - r * sin(a));
          neck.color.setXYZ(k, light, light, light);
        }
        if (i % 2 === 0)
          for (const side of [-1, 1]) join.put(source + r * side, y, front, 0.131, 0.13, 0.131);
      }
      neck.finish();
    }
    join.end();
    rim.end();
    const r = 2.31 * Math.cbrt(stored);
    core.visible = r > 0.01;
    core.scale.set(r, r, r * 0.77);
    core.position.copy(v3(source, center - 0.67 * (1 - stored), 0.68));
    for (let j = 0; j < 376 * stored; j++) {
      const u = (j + 0.24) / (376 * stored + 0.32);
      const a = j * 2.39996;
      const spread = Math.sqrt(u);
      const d = 0.102 + 0.095 * noise(j * 27);
      grains.put(
        source + r * spread * cos(a),
        core.position.y + r * spread * sin(a),
        0.77 + r * 0.76 * Math.sqrt(1 - u),
        d,
        d * 0.78,
        d,
        a,
        0.21 * j,
      );
    }
    grains.end();
    for (const x of slots) {
      for (const sign of [-1, 1]) {
        for (let j = 0; j < 8; j++) {
          const r = 0.29 + 0.17 * cos(0.94 * j);
          proteins.put(
            x + sign * (0.36 + 0.17 * (1 - calcium) + 0.18 * cos(0.93 * j)),
            floor + 0.19 * j - 0.7,
            front + 0.14,
            r,
            0.234,
            r,
            0.21 * j,
          );
        }
      }
      for (let j = 0; j < 28; j++) {
        const phase = (time * 4.21 + noise(j * 134 + x)) % 1;
        const fan = smooth(0.38, 0.91, phase);
        const size = 0.132 * calcium * smooth(0, 0.11, phase) * (1 - smooth(0.8, 1, phase));
        if (size > 0.003)
          ions.put(
            x + sin(9.8 * j + time * 8) * (0.064 + 1.9 * fan),
            floor - 1.65 + phase * 5.55,
            front + 0.13 + fan * cos(9 * j),
            size,
          );
      }
    }
    proteins.end();
    ions.end();
  };
}

function isletBank(s: Section) {
  // Other granules behind this section give a cue to scale. They
  // remain intact in both conditions.
  const bodies = scatter(
    s,
    "packet",
    new T.SphereGeometry(1, 30, 22),
    tissue(0x606767, "vessel", 0.53, 6, 0.043),
    8,
  );
  const cut = scatter(
    s,
    "packet",
    new T.SphereGeometry(1, 20, 14),
    tissue(0x30706d, "vessel", 0.38, 8, 0.051),
    8,
  );
  for (const [x, y, z, r] of [
    [-12, 4.42, -3.2, 2.64],
    [9.6, 6, -4.3, 2.76],
    [4.1, 8, -4.1, 1.89],
    [-8.35, 8, -5.1, 1.86],
    [13.7, 3.7, -4.1, 1.49],
  ]) {
    bodies.put(x, y, z, r, r * 0.97, 0.67 * r);
    cut.put(x, y, z + 0.52 * r, r * 0.68, r * 0.7, r * 0.39);
  }
  bodies.end();
  cut.end();
  const cyto = sheet(28, 70);
  for (let i = 0; i <= cyto.rows; i++)
    for (let j = 0; j <= cyto.columns; j++) {
      const k = i * (cyto.columns + 1) + j,
        x = (j / cyto.columns) * 32 - 16,
        u = i / cyto.rows;
      const y = floor + u * (10.37 + 0.43 * sin(x * 0.75) + 0.23 * cos(x * 1.43));
      const shade = 0.39 + 0.3 * sin(pi * u) + 0.17 * cos(0.6 * x + 2 * u);
      cyto.points.setXYZ(
        k,
        x,
        y,
        -6.6 + 0.17 * sin(x + 2 * y) + 0.26 * sin(x * 0.7 - y * 0.44) + 2.5 * smooth(12, 16, Math.abs(x)),
      );
      cyto.color.setXYZ(k, shade, shade * 0.9, shade * 0.92);
    }
  cyto.finish();
  s.add("pore", new T.Mesh(cyto.g, tissue(0xc86352, "mucosa", 0.47, 3.4, 0.12)));
}

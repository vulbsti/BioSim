import * as T from "three";
import { type Section, scatter, smallBall, channel, spot } from "./cells";
import { v3, noise, sin, cos, pi, tissue, sheet, smooth } from "./tissue";
export const half = 45;
export const top = (x: number) => -6.2 + 1.41 * sin(x * 0.174) + 0.52 * cos(0.32 * x) + 0.18 * sin(x * 1.43);
export function gastricSurface(d: Section, radius = half) {
  const n = Math.round((13 * radius) / half),
    step = (radius * 2) / n;
  // Fit neighbouring cells to the same irregular borders. The broad,
  // granule-rich pole faces the gel and narrows near the lower nucleus.
  const edge = (j: number) =>
    -radius + j * step + (j === 0 || j === n ? 0 : step * 0.24 * (noise(j + 41.12) - 0.5));
  const lean = (x: number) => 1.38 * sin(0.224 * x) + 0.24 * sin(0.74 * x);
  const paint = tissue(0xffebe2, "edge", 0.36, 2.2, 0.045);
  const nuclei = scatter(d, "cells", new T.SphereGeometry(1, 22, 16), spot(0x592b54, 0.08), n * 3);
  const chromatin = scatter(d, "cells", smallBall(), spot(0x966092, 0.04), n * 50);
  const packets = tissue(0xffedda, "vessel", 0.39, 3.27, 0.03);
  const droplets = scatter(d, "secretion", smallBall(), packets, n * 56);
  const cap = scatter(
    d,
    "secretion",
    new T.SphereGeometry(1, 28, 19),
    tissue(0xeab499, "vessel", 0.38, 1.52, 0.052),
    n,
  );
  const brush = scatter(d, "cells", smallBall(), spot(0xdd9072, 0.078), n * 39);
  const join = scatter(d, "cells", smallBall(), spot(0xb36946, 0.036), n * 7);
  const junction = scatter(d, "cells", smallBall(), spot(0x873840, 0.067), n * 2);
  const bodies: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  const pores: Array<{ x: number; y: number }> = [];
  // Lamina propria between the epithelium and the exposed vessel.
  const support = sheet(62, 140);
  for (let i = 0, k = 0; i <= support.rows; i++) {
    const a = (pi * 2 * i) / support.rows;
    for (let j = 0; j <= support.columns; j++, k++) {
      const x = (2 * radius * j) / support.columns - radius;
      const w = 0.46 * sin(0.37 * x + a * 5) + 0.49 * cos(x * 0.731 - 2 * a);
      const y = -22.3 + 12.96 * cos(a) + 0.53 * w;
      support.points.setXYZ(k, x, y, -7.86 + (6.67 + w) * sin(a));
      const c = 0.53 + 0.14 * sin(16 * a + 0.46 * x) + 0.073 * noise(k);
      support.color.setXYZ(k, c, 0.48 * c, 0.38 * c);
    }
  }
  support.finish();
  d.add("cells", new T.Mesh(support.g, tissue(0xeac1a8, "edge", 0.45, 3.5, 0.1)));
  const stroma = scatter(d, "cells", smallBall(), spot(0x68353b, 0.05), 172);
  for (let i = 0; i < 165; i++) {
    const x = radius * (2 * noise(i + 12) - 1);
    stroma.put(x, -26.8 - 4 * noise(i + 9), -1.35, 1.1, 0.27, 0.39, 0.42 * cos(x));
  }
  stroma.end();
  // Surface mucous cells have an apical store of secretory material and
  // a lower, elongated nucleus. Keep the supporting vessel below them.
  for (let c = 0; c < n; c++) {
    const left = edge(c),
      right = edge(c + 1);
    const x = (left + right) / 2,
      width = right - left;
    const length = 20.8 + 1.44 * cos(0.36 * x) + 0.85 * (noise(c + 3) - 0.5);
    const y = top(x),
      basal = x + lean(x);
    const store = 7.6 + 3.42 * noise(c + 5.22);
    const cell = sheet(32, 44);
    for (let i = 0, k = 0; i <= cell.rows; i++) {
      const u = i / cell.rows,
        w = 0.97 + 0.048 * sin(u * 3.41) + 0.02 * sin(16 * u + c);
      for (let j = 0; j <= cell.columns; j++, k++) {
        const angle = (2 * pi * j) / cell.columns;
        const dx = Math.sign(cos(angle)) * Math.abs(cos(angle)) ** 0.7;
        const px = x + dx * width * 0.508 * w;
        const a = px + lean(px) * u;
        const z = sin(angle);
        const b = top(a) - u * length - 0.76 * dx * dx + 0.09 * sin(j * 3 + u * 12) + 1.16 * z;
        cell.points.setXYZ(k, a, b, -4.91 + z * 5.43 + sin(u * 4) * 0.43);
        const shell =
          (0.61 + 0.19 * cos(1.8 * dx) + 0.06 * sin(u * 7 + c) + 0.066 * noise(j + 41 * c)) * (1 - 0.32 * u);
        const pale = 1 - smooth(0.17, 0.64, u + dx * dx * 0.32);
        const channel = 0.56 + 0.34 * cos(3 * dx + sin(u * 8 + c));
        const tone = shell * (0.87 + 0.14 * channel + 0.07 * noise(c + 6.66));
        cell.color.setXYZ(k, tone, 0.29 * tone + 0.28 * pale, 0.25 * tone + 0.16 * pale);
      }
    }
    cell.finish();
    bodies.push(d.add("cells", new T.Mesh(cell.g, paint)));
    const b = y - length * (0.693 + 0.085 * noise(c + 7.13)),
      z = 0.35 + 0.21 * sin(c);
    nuclei.put(
      basal,
      b,
      z,
      1.53 + 0.52 * noise(c + 9),
      3.04 + 0.87 * noise(c + 6.4),
      1.04,
      0.17 * cos(x) + 0.076,
    );
    nuclei.put(basal - 0.52, b + 0.39, z + 1, 0.56, 0.72, 0.51, 0.23 * c);
    for (let i = 0; i < 25; i++) {
      const a = i * 2.39,
        r = 0.96 * noise(i * 3 + c);
      chromatin.put(
        basal + 1.58 * r * cos(a),
        b + 2.8 * r * sin(a),
        z + 1.08 - 0.28 * r,
        0.09,
        0.19,
        0.17,
        a,
      );
    }
    cap.put(x + 0.19 * lean(x), y - 0.43 * store, 0.47, width * 0.35, 0.51 * store, 1.06, 0.07 * lean(x));
    for (let j = 0; j < 48; j++) {
      const t = 117 * c + j;
      const theta = j * 2.39996 + c + 0.39 * sin(t + 3 * c);
      const rho = Math.sqrt((j + 0.53) / 48);
      const depth = 0.49 + 0.45 * rho * sin(theta);
      const taper = 0.94 - 0.36 * depth * depth;
      const v = 0.42 * rho * cos(theta) + 0.04 * (noise(t + 8.73) - 0.5);
      const a = x + v * width * taper + 0.3 * lean(x) * depth;
      const size = (0.22 + 0.39 * noise(t + 33)) * taper;
      const tone = 0.54 + 0.46 * noise(t + 12.13);
      droplets.mesh.setColorAt(c * 48 + j, new T.Color(tone, 0.94 * tone, 0.77 * tone));
      droplets.put(
        a,
        top(a) - depth * store,
        1.22 + 0.56 * noise(t + 6.12) - 0.78 * rho ** 4,
        size,
        size * (1.08 + 0.4 * noise(t + 7)),
        size,
        0.3 * t,
      );
    }
    for (let j = 0; j < 25; j++) {
      const px = left + (width * j) / 25;
      brush.put(px, top(px) + 0.13, 0.91, 0.11, 0.42 + 0.4 * noise(j + 8 * c), 0.19, 0.17 * sin(px));
    }
    junction.put(right, top(right) - 0.68, 0.8, 0.22, 1.17, 0.33, 0.13 * sin(x));
    join.put(x, y - 0.59, -3.79, width * 0.495, 1.12, 4.74, 0.02);
    join.put(basal, y - length, -4.72, width * 0.51, 1.59, 4.8, 0.17 * cos(c));
    pores.push({ x, y });
  }
  for (const list of [nuclei, chromatin, cap, droplets, brush, junction, join]) list.end();
  const red = channel(
    d,
    "blood",
    (u) =>
      v3(
        2 * radius * u - radius,
        -33.65 + 0.81 * sin(10 * u) + 0.71 * sin(16 * u + 1.1) + 0.26 * sin(37 * u),
        1.5,
      ),
    4.64,
    16,
    true,
  );
  // A pale mucin packet approaches the membrane, opens into a wisp and
  // joins the gel. This local loop is independent of buffer replenishment.
  // Overlapping lobes lose their outline as the contents disperse.
  // Let their colour fall off at grazing angles and catch on fine strands.
  function wisp(hue: number, opacity: number) {
    const paint = tissue(hue, "fluid", 0.5, 1.8, 0.008);
    paint.transparent = true;
    paint.depthWrite = false;
    paint.opacity = opacity;
    paint.side = T.FrontSide;
    paint.customProgramCacheKey = () => "foveolar-wash";
    const compile = paint.onBeforeCompile;
    paint.onBeforeCompile = (shader, renderer) => {
      compile.call(paint, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        float edge=clamp(dot(normal,normalize(vViewPosition)),0.,1.);
        diffuseColor.a*=edge*edge*(.12+.84*medium+.46*speck);
        outgoingLight=mix(outgoingLight,diffuseColor.rgb,.57);
        #include <opaque_fragment>`,
      );
    };
    return paint;
  }
  const release = wisp(0xffe7af, 0.29);
  const mucus = scatter(d, "secretion", new T.SphereGeometry(1, 12, 9), release, n * 8);
  mucus.mesh.userData.mucus = true;
  mucus.mesh.renderOrder = 1;
  const mist = wisp(0x6ce2dd, 0.46);
  const stream = scatter(d, "secretion", smallBall(), mist, pores.length * 5);
  stream.mesh.userData.buffer = true;
  const draw = (t: number, low: boolean) => {
    red(t * 0.62);
    for (const { x, y } of pores) {
      const phase = (1.52 * t + noise(12 + x)) % 1;
      const opened = smooth(0.16, 0.7, phase);
      const size = smooth(0, 0.21, phase) * smooth(1, 0.65, phase);
      const px = x + 0.74 * cos(x);
      const h = y - 1.85 + 2.36 * smooth(0.01, 0.29, phase);
      for (let j = 0; j < 8; j++) {
        const f = j / 7;
        const radius = size * (0.65 + 0.44 * opened) * (0.91 + 0.15 * cos(f * 5.1 + x));
        const sway = opened * f;
        mucus.put(
          px + sway * (1.46 * sin(1.9 * x + 3 * f) + 0.82),
          h + 3.57 * sway,
          1.46 + f * 0.48,
          radius * (1.14 + f * 1.39),
          size * (0.75 + 0.52 * opened),
          radius,
          0.48 * sin(f * 5 + x),
        );
      }
      for (let j = 0; j < 4; j++) {
        const u = (3.4 * t + j / 4 + noise(2 * x)) % 1;
        const s = (0.88 + 1.51 * u) * Math.sqrt(sin(u * pi)) * (low ? 0.35 : 1);
        stream.put(
          x + 1.82 * sin(x * 0.8 + u * 4),
          y + 4.6 * u,
          1.02,
          s * 1.34,
          s * 1.29,
          s,
          0.45 * sin(u + x),
        );
      }
    }
    stream.end();
    mucus.end();
  };
  // These batches store consecutive instances for each epithelial cell.
  // Keep the correspondence through a tap on a granule or a moving wisp.
  const rows = [
    [nuclei.mesh, 2],
    [chromatin.mesh, 25],
    [cap.mesh, 1],
    [droplets.mesh, 48],
    [brush.mesh, 25],
    [junction.mesh, 1],
    [join.mesh, 2],
    [mucus.mesh, 8],
    [stream.mesh, 4],
  ] as const;
  return Object.assign(draw, { bodies, rows, pores });
}

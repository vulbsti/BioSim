import * as T from "three";
import { type diorama, sheet, smooth, sin, cos, pi, sat } from "./tissue";

type Wall = (x: number, angle: number, t: number) => number;
const down = 1.5 * pi;

// Wet cross sections follow the moving haustra. Hydration sets the height
// of a free surface. Colour and the pulse on the cut face explain uptake.
// Section dimensions illustrate the sample, not a measured water level.
export function colonFluid(d: ReturnType<typeof diorama>, base: (x: number) => number, lining: Wall) {
  const arc = 32,
    face = 12,
    top = 32,
    surface = sheet(128, arc + face + top);
  const paint = new T.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.14,
    side: T.DoubleSide,
    transparent: true,
    opacity: 0.7,
    depthWrite: false,
  });
  paint.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying float section;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nsection=uv.y;");
    shader.fragmentShader =
      "varying float section;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float crest=smoothstep(.55,.59,section);
      float glint=pow(clamp(1.-abs(dot(normal,normalize(vViewPosition))),0.,1.),3.);
      outgoingLight+=vec3(.19,.48,.56)*(glint+.08)*crest;
      diffuseColor.a*=.52+.25*glint+.23*crest;
      #include <opaque_fragment>
    `,
      );
  };
  const pool = d.add("water", new T.Mesh(surface.g, paint));
  pool.renderOrder = 2;
  const { color, points } = surface;
  let middle = 0,
    span = 0,
    depth = 0,
    rate = 0,
    cut = 2 * pi;
  const inner = (x: number, phi: number, t: number) => lining(x, phi, t) - 0.2;
  function waterline(x: number, t: number, floor: number) {
    const u = Math.abs((x - middle) / span);
    const wave = 0.64 * sin(0.187 * x - 1.7 * t) + 0.42 * cos(0.37 * x + t);
    // Dissipate the shallow film across the shoulders of the moving
    // sample. Raised ridges can separate the remaining pockets.
    const reach = -39 + 32 * depth + wave - (16 + 24 * depth) * u ** 2.4;
    return floor + Math.max(0, reach - floor) * smooth(1, 0.79, u);
  }
  // Solve the two contacts on each side of the gutter. The mucus
  // relief is irregular, so an ellipse slips through the ridges.
  function rim(x: number, t: number, side: number, dy: number) {
    let lo = 0,
      hi = 2.34;
    for (let k = 0; k < 11; k++) {
      const mid = 0.5 * (lo + hi);
      if (-cos(mid) * inner(x, down + side * mid, t) < dy) lo = mid;
      else hi = mid;
    }
    return down + side * lo;
  }
  function frontAt(x: number, t: number) {
    return cut > 2 * pi - 0.01 ? Infinity : cos(cut) * inner(x, cut, t);
  }
  function fill(
    t: number,
    center: number,
    width: number,
    level: number,
    uptake: number,
    visible: boolean,
    opening: number,
  ) {
    pool.visible = visible;
    middle = center;
    span = width * 1.46;
    depth = level;
    rate = sat(uptake / 16);
    cut = 2 * pi - 1.37 * opening;
    if (!visible) return;
    for (let i = 0; i <= surface.rows; i++) {
      const x = Math.max(-103.65, Math.min(103.65, center + ((i * 2) / surface.rows - 1) * span)),
        y0 = base(x);
      const bottom = y0 - inner(x, down, t),
        line = waterline(x, t, bottom);
      const dy = line - y0;
      const from = line > bottom ? rim(x, t, -1, dy) : down,
        front = line > bottom ? rim(x, t, 1, dy) : down,
        to = Math.min(front, cut);
      const row = i * (surface.columns + 1);
      for (let j = 0; j <= arc; j++) {
        const phi = from + ((to - from) * j) / arc,
          r = inner(x, phi, t);
        points.setXYZ(row + j, x, y0 + sin(phi) * r, cos(phi) * r);
        const light = 0.63 + 0.18 * sin(3 * phi + 0.3 * x - t);
        color.setXYZ(row + j, 0.045 * light, 0.31 * light, 0.37 * light);
      }
      const start = points.getZ(row),
        end = points.getZ(row + arc),
        low = points.getY(row + arc);
      // Use the wall cut to open the front of the water at the same time.
      for (let j = 1; j < face; j++) {
        const v = j / face,
          k = row + arc + j;
        points.setXYZ(k, x, low + (line - low) * v, end);
        const band = sin(0.42 * x + v * 8 - t) + 0.52 * cos(0.85 * x - 2.1 * t - v * 3);
        const light = 0.59 + 0.45 * v + 0.078 * band;
        color.setXYZ(k, 0.067 * light, 0.39 * light, 0.46 * light);
      }
      for (let j = 0; j <= top; j++) {
        const v = j / top,
          z = end + (start - end) * v;
        const ripple =
          0.56 * sin(0.4 * x + 0.29 * z - 1.6 * t) +
          0.65 * sin(0.163 * x - 0.26 * z + t) +
          0.26 * cos(z * 0.67 + x * 0.3 - 2 * t);
        const edge = Math.pow(2 * v - 1, 14);
        const y = line + sat((line - bottom) / 8) * (0.57 * ripple - 0.48) * (1 - edge);
        const phi = Math.atan2(y - y0, z);
        const scale = Math.min(1, inner(x, phi, t) / Math.max(0.001, Math.hypot(z, y - y0)));
        const k = row + arc + face + j;
        points.setXYZ(k, x, y0 + (y - y0) * scale, z * scale);
        const light = 0.7 + 0.27 * ripple + 0.83 * edge;
        color.setXYZ(k, 0.14 * light + 0.16 * edge, 0.54 * light, 0.52 * light);
      }
    }
    surface.finish();
  }
  // Only in contact and while the tracked sample is still giving up water.
  function contact(x: number, angle: number, t: number) {
    if (!rate || Math.abs(x - middle) >= span) return 0;
    const y0 = base(x),
      bottom = y0 - inner(x, down, t);
    return Math.sqrt(rate) * smooth(0, 3, waterline(x, t, bottom) - y0 - sin(angle) * inner(x, angle, t));
  }
  return { pool, fill, contact, frontAt };
}

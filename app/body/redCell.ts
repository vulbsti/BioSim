import { sheet, cos, sin, sqrt, pi, sat, smooth } from "./tissue";

// The reference slit in Pivkin et al. (2016), in micrometres. The paper
// uses a relatively wide opening. This is not an anatomical mean.
export const slit = { height: 1.2, width: 4, length: 1.89 };
const end = slit.length / 2;
const radius = 3.91;
const mix = (a: number, b: number, q: number) => a + (b - a) * q;
// Normal biconcave profile, Evans & Fung. q is squared radial distance
// in the face of the disc as a fraction of the radius squared.
const thickness = (q: number) => 0.5 * (0.81 + q * (7.83 - 4.39 * q));

export function passLabel(t: number, held: boolean) {
  if (t < 0.2) return "Approach";
  if (held) return t < 0.4 ? "Press" : "Held back";
  if (t < 0.33) return "Enter";
  if (t < 0.67) return "Squeeze";
  if (t < 0.8) return "Release";
  return "Free";
}

// The two lobes share a single closed surface. Its rings are sections
// perpendicular to the direction of travel. Rescale only the free lobes
// to keep the enclosed volume of the incoming disc as material moves.
// The path is authored, not a membrane force or transit-time solver.
export function redCell() {
  const rows = 144,
    around = 48;
  const skin = sheet(rows, around);
  const cs = Array.from({ length: around + 1 }, (_, j) => cos((2 * pi * j) / around));
  const sn = Array.from({ length: around + 1 }, (_, j) => -sin((2 * pi * j) / around));
  const xRay = new Float64Array(rows + 1);
  const areas = new Float64Array(rows + 1);
  const freedom = new Float64Array(rows + 1);
  let initial = 0;
  function update(fraction: number, held = false) {
    const t = sat(fraction);
    const reverse = !held && t > 0.5;
    const time = reverse ? 1 - t : t;
    const turn = held
      ? 0.07 * smooth(0.18, 0.36, t)
      : 0.15 * smooth(0.21, 0.342, time) + 0.85 * smooth(0.31, 0.5, time) ** 2.6;
    const engage = held ? smooth(0.2, 0.43, t) : smooth(0.2, 0.34, time);
    const inside = held ? 0.38 * engage : engage;
    const through = held ? 0 : 0.5 - 0.5 * cos(pi * smooth(0.32, 0.68, t));
    const forward = reverse ? 1 - through : through;
    const shift = 3.85 * (1 - smooth(0, 0.2, time));
    const span = mix(2 * radius, 5.73, turn);
    const back = -end - span * Math.cbrt(1 - forward) - shift;
    const front = -end + 2 * end * inside + 5.73 * Math.cbrt(forward) - shift;
    const left = reverse ? -front : back,
      right = reverse ? -back : front;
    const tilt = (reverse ? -0.98 : -0.78) * (1 - turn) * (1 - smooth(0.1, 0.22, time));
    const c = cos(tilt),
      s = sin(tilt);
    for (let i = 0; i <= rows; i++) xRay[i] = mix(left, right, 0.5 - 0.5 * cos((pi * i) / rows));
    // Include the two lips explicitly, even on an oblique camera.
    for (const lip of [-end, end]) {
      if (lip <= left || lip >= right) continue;
      const i = Math.round((rows * Math.acos(1 - (2 * (lip - left)) / (right - left))) / pi);
      if (i > 0 && i < rows) xRay[i] = lip;
    }
    let constant = 0,
      linear = 0,
      quadratic = 0;
    for (let i = 0; i <= rows; i++) {
      const x = xRay[i];
      const far = reverse ? -x : x;
      const tip = front - far,
        tail = far - back;
      const exit = far > end;
      const outside = Math.max(0, Math.abs(x) - end);
      const u = exit ? 1 - (2 * tip) / (front - end) : (2 * tail) / (Math.min(-end, front) - back) - 1;
      const rho = sqrt(Math.max(0, 1 - u * u)) * (1 - 0.76 * engage * smooth(0.45, 0, outside));
      const rounding = exit ? 1 : turn;
      const lobe = Math.cbrt(exit ? forward : 1 - forward);
      const tipScale = sqrt(sat(Math.min(tip, tail) / 0.38));
      const neck =
        (0.84 + 0.16 * smooth(0, end, Math.abs(x))) *
        tipScale *
        smooth(0, 0.32, engage) *
        Math.exp(-outside * outside * 1.65);
      const width = (exit ? 3.08 : mix(radius, 3.08, turn)) * lobe;
      const free = (freedom[i] = smooth(0, 0.46, outside));
      const dy = width * rho;
      // Keep a finite waist while both lobes are present. A cap grows
      // gradually at the far lip as the leading membrane emerges.
      const yScale = Math.hypot(dy, 0.52 * neck);
      const overlap = 1 - 0.18 * smooth(0.7, 0.12, outside) * engage;
      const pigment = 0.91 + 0.12 * free + 0.05 * turn - 0.13 * neck;
      let area = 0,
        py = 0,
        pz = 0;
      for (let j = 0; j <= around; j++) {
        const k = i * (around + 1) + j;
        const radial = Math.min(1, u * u + rho * rho * cs[j] * cs[j]);
        const excess = thickness(radial);
        const dz = lobe * mix(excess, 2.41, rounding) * rho;
        const y = yScale * cs[j],
          z = Math.hypot(dz, 1.58 * neck) * sn[j];
        skin.points.setXYZ(k, x, c * y - s * z, s * y + c * z);
        const depth = 1 - (1 - rounding) * 0.52 * smooth(0.49, 0.055, radial);
        skin.color.setXYZ(k, pigment * depth, 0.85 * overlap * depth, 0.86 * overlap);
        if (j) area += pz * y - py * z;
        py = y;
        pz = z;
      }
      areas[i] = area * 0.5;
      if (i) {
        const dx = (x - xRay[i - 1]) * 0.5;
        const prev = freedom[i - 1];
        constant += dx * (areas[i] + areas[i - 1]);
        linear += 2 * dx * (areas[i] * free + areas[i - 1] * prev);
        quadratic += dx * (areas[i] * free * free + areas[i - 1] * prev * prev);
      }
    }
    if (!initial) initial = constant;
    const adjust =
      (2 * (initial - constant)) / (linear + sqrt(linear * linear + 4 * quadratic * (initial - constant)));
    for (let i = 0; i <= rows; i++) {
      const a = 1 + adjust * freedom[i];
      for (let j = 0; j <= around; j++) {
        const k = i * (around + 1) + j;
        skin.points.setY(k, skin.points.getY(k) * a);
        skin.points.setZ(k, skin.points.getZ(k) * a);
      }
    }
    skin.finish();
    return { left, right };
  }
  update(0);
  return { geometry: skin.g, update };
}

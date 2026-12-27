import * as T from "three";
import reduced from "./hemoglobinSurface.json" with { type: "json" };

// Matched to the ribbon convention used by assembly() in hemoglobin.ts.
// One smoothed, decimated surface per chain. Coordinates in tenths of Å.
export const chainColors = [0xe95748, 0x8975d4, 0xff9356, 0xaa88eb];
export function globinGeometry(index: number, center: T.Vector3) {
  return proteinSurface(reduced[index % 2], chainColors[index], center, index >= 2);
}

export function proteinSurface(
  { p, f }: { p: number[]; f: number[] },
  colorCode: number,
  center = new T.Vector3(),
  twin = false,
) {
  const g = new T.BufferGeometry();
  const xyz = new T.BufferAttribute(new Float32Array((p.length * 3) / 4), 3);
  const color = new T.BufferAttribute(new Float32Array((p.length * 3) / 4), 3);
  const hue = new T.Color(colorCode);
  for (let i = 0, k = 0; i < p.length; i += 4, k++) {
    const x = p[i] / 10,
      y = p[i + 1] / 10,
      z = p[i + 2] / 10;
    const shade = (p[i + 3] * 0.01) ** 2.05;
    xyz.setXYZ(k, (!twin ? x : y) - center.x, (!twin ? y : x) - center.y, (!twin ? z : -z) - center.z);
    color.setXYZ(k, hue.r * shade, hue.g * shade, hue.b * shade);
  }
  // Lightly relax long simplification edges without shrinking the lobes.
  const offsets = new Float32Array(xyz.count * 3),
    degrees = new Uint16Array(xyz.count);
  for (const i of f) degrees[i]++;
  for (const gain of [0.41, -0.36, 0.37, -0.32]) {
    offsets.fill(0);
    for (let i = 0; i < f.length; i++) {
      const a = f[i],
        b = f[i % 3 === 2 ? i - 2 : i + 1];
      for (let c = 0; c < 3; c++) offsets[a * 3 + c] += xyz.array[b * 3 + c] - xyz.array[a * 3 + c];
    }
    for (let i = 0; i < xyz.count; i++) {
      if (!degrees[i]) continue;
      for (let c = 0; c < 3; c++) xyz.array[i * 3 + c] += (gain * offsets[i * 3 + c]) / degrees[i];
    }
  }
  g.setIndex(f);
  g.setAttribute("position", xyz);
  g.setAttribute("color", color);
  g.computeVertexNormals();
  return g;
}

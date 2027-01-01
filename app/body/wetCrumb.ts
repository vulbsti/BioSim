import * as T from "three";
import { smooth, sin, cos, type sheet } from "./tissue";

// Two complementary faces of one soft crumb. The outside takes up
// liquid first. The join yields in patches, then both torn faces
// remain visible. This local motion owns no part of the meal clock.
export function wetCrumb(shell: ReturnType<typeof sheet>, midpoint: number, join: number) {
  const { g, points } = shell;
  const rest = points.clone();
  g.setAttribute("dryPoint", rest);
  const absorbed = new T.BufferAttribute(new Float32Array(points.count), 1).setUsage(T.DynamicDrawUsage);
  g.setAttribute("absorbed", absorbed);
  const soak = new Float32Array(points.count);
  const lip = new Float32Array(points.count);
  const hold = new Float32Array(points.count);
  const grain = new Float32Array(points.count);
  for (let i = 0; i < points.count; i++) {
    const row = Math.floor(i / (shell.columns + 1));
    const inside = Math.max(0, (row - join) / (shell.rows - join));
    const x = rest.getX(i) + midpoint,
      y = rest.getY(i),
      z = rest.getZ(i);
    const pore =
      0.51 * sin(0.79 * y - 0.23 * x + 0.4 * z) +
      0.32 * cos(1.4 * z - 0.52 * y) +
      0.17 * sin(x * 3 + y - 0.83 * z);
    grain[i] = pore;
    // Wetting spreads down from the top and reaches deeper into
    // the fresh face as it opens. Use one coordinate at the join.
    soak[i] = 0.175 - 0.022 * y + 0.006 * x + 0.09 * pore + inside * 0.59;
    lip[i] = smooth(join - 24, join, row);
    hold[i] = 0.088 + 0.071 * pore - 0.007 * y + 0.026 * cos(0.47 * y - 1.16 * z);
  }
  const mate = new T.Matrix4();
  const carry = new T.Vector3();
  return function soften(
    t: number,
    broken: number,
    tear: number,
    here: T.Mesh,
    other: T.Mesh,
    otherMid: number,
  ) {
    const soakTime = 0.61 * t + 0.21 * broken;
    const tension = smooth(0.0, 0.13, tear) * (1 - smooth(0.24, 0.53, tear));
    const bend = sin(6.4 * t + 0.33);
    // Work in the local frame so a smear can stay attached briefly
    // to its matching point, even as the two halves begin to turn.
    if (tear > 0 && tear < 0.53) mate.copy(here.matrix).invert().multiply(other.matrix);
    for (let i = 0; i < points.count; i++) {
      const x = rest.getX(i) + midpoint,
        y = rest.getY(i),
        z = rest.getZ(i);
      const wet = smooth(-0.08, 0.13, soakTime - soak[i]);
      const patch = grain[i];
      absorbed.setX(i, wet);
      const swollen = wet * (0.112 + 0.054 * patch);
      const X = x * (1 + 0.048 * wet) + 0.19 * wet * patch + 0.13 * bend * wet * y;
      const Y = y * (1 + swollen) + wet * (0.007 * x * x * bend + 0.24 * patch) - 0.24 * wet;
      const Z = z * (1 + swollen - 0.024 * bend) + wet * (0.029 * x + 0.17 * patch);
      let px = X - midpoint,
        py = Y,
        pz = Z;
      if (tear > 0 && tear < 0.53 && lip[i]) {
        const resistance = Math.max(0.014, hold[i]);
        const joined = 1 - smooth(resistance, resistance + 0.105, tear);
        const bridge = lip[i] * 0.5 * (joined + 0.09 * tension * (1 - joined));
        if (bridge > 0) {
          carry.set(X - otherMid, Y, Z).applyMatrix4(mate);
          px += bridge * (carry.x - px);
          py += bridge * (carry.y - py);
          pz += bridge * (carry.z - pz);
        }
      }
      points.setXYZ(i, px, py, pz);
    }
    absorbed.needsUpdate = true;
    shell.finish();
  };
}

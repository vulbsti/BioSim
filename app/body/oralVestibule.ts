import * as T from "three";
import type { Section } from "./cells";
import { moveWithJaw } from "./cheek";
import type { Chewing } from "./jaw";
import { tissue, sheet, smooth, bump, sin, cos, pi } from "./tissue";

// Local illustration of the vestibule. Follow the turn of the gingiva
// toward each premolar. Retain the far lining and a short return around
// the duct, with a rolled cut on the working side to expose the food.
export function oralVestibule(s: Section, group: T.Group, outlet: T.Vector3, section = false) {
  function lining(left: boolean, continuation = false) {
    const wall = sheet(64, 64);
    const sign = left ? 1 : -1;
    for (let i = 0; i <= wall.rows; i++) {
      const v = i / wall.rows;
      const arch = sin(pi * v);
      const edge = left
        ? outlet.z - 10.4 + 23 * bump(v / 0.272) + 6 * bump((v - 0.308) / 0.127) + 21 * bump((1 - v) / 0.213)
        : 72 - 6 * v;
      for (let j = 0; j <= wall.columns; j++) {
        const u = j / wall.columns,
          k = i * (wall.columns + 1) + j;
        const posterior = continuation ? 0 : 1 - smooth(0, 0.36, u);
        const roll = continuation ? 1 - smooth(0, 0.067, u) : smooth(0.925, 1, u);
        const z =
          (continuation ? edge + (72 - 6 * v - edge) * u : 21.8 + (edge - 21.8) * u) - 1.36 * roll * roll;
        const front = smooth(46, 72, z);
        const y =
          1555.2 -
          33.8 * v +
          posterior * (10.8 * v - 2.8) -
          front * (4 + 3 * v) +
          0.53 * sin(0.158 * z + v * 4) * arch;
        const fold = sin(y * 1.35 + sin(0.26 * z) * 1.38) + 0.43 * sin(0.39 * y + 0.58 * z);
        const furrow = bump((y - 1536.8 - 0.91 * sin(0.23 * z)) / 1.15);
        const lip = 1.1 * sin(pi * roll);
        const near = left ? bump((z - outlet.z) / 6) * bump((y - outlet.y) / 5) : 0;
        const x =
          31.4 - 10.6 * posterior - 14 * front + 6.26 * arch - 0.6 * furrow + 0.31 * fold + lip - 2.25 * roll;
        wall.points.setXYZ(k, sign * (x * (1 - near) + (outlet.x - 0.43) * near), y, z);
        const shine = 0.62 + 0.32 * arch + 0.085 * fold - 0.18 * furrow + 0.24 * lip;
        const value = shine * (left ? 0.83 : 0.47) * (1 - 0.56 * posterior);
        wall.color.setXYZ(k, value, value * (0.85 + 0.18 * lip), value * (0.89 + 0.17 * lip));
      }
    }
    wall.finish();
    const paint = tissue(0xbb5653, "mucosa", 0.299, 1.83, 0.051);
    // A translucent continuation makes the cheek's whole sweep visible
    // on selection. Leave the bite and the duct pickable behind it.
    if (continuation) {
      paint.opacity = 0.47;
      paint.transparent = true;
      paint.depthWrite = false;
    }
    const m = s.add(section ? "jaw" : "buccal", new T.Mesh(wall.g, paint), group);
    m.userData.passThrough = continuation;
    m.userData.reference = continuation ? "cheek-window" : left ? "working-cheek" : "far-cheek";
    if (section) return () => {};
    const move = moveWithJaw(wall.g, "cheek");
    return (q: Chewing, visible: boolean) => {
      m.visible = visible;
      if (visible) move(q);
    };
  }
  if (section) {
    lining(false);
    return () => {};
  }
  const near = lining(true),
    far = lining(false),
    window = lining(true, true);
  return (q: Chewing, visible: boolean, focused: boolean) => {
    near(q, visible);
    far(q, visible);
    window(q, visible && focused);
  };
}

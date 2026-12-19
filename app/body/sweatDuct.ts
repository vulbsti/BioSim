import * as T from "three";
import { sheet, tissue, pi, noise, smooth, bump, sin, cos, diorama, type InteriorScene } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import { along, polar, extent, radius, ductWall } from "./sweatDuctWall";
import { localSweat, primary, type Solute } from "./sweatPatch";

function lumen(d: Section) {
  const front = sheet(166, 38),
    m = tissue(0xffffff, "fluid", 0.182, 15, 0.003);
  m.vertexColors = true;
  m.transparent = true;
  m.opacity = 0.89;
  m.depthWrite = false;
  d.add("water", new T.Mesh(front.g, m)).renderOrder = 1;
  const streaks = scatter(d, "water", smallBall(), tissue(0x97e1e5, "fluid", 0.19, 21, 0.003), 176);
  return (t: number, rate: number) => {
    const wave = extent * (t * 1.54 - 0.77);
    for (let i = 0; i <= front.rows; i++) {
      const x = extent * ((i / front.rows) * 2 - 1),
        r = radius(x);
      for (let j = 0; j <= front.columns; j++) {
        const y = (j / front.columns) * 2 - 1,
          k = i * (front.columns + 1) + j;
        const ripple =
          0.018 * sin(14 * x + 4 * cos(y * 7 + x) - t * 39 * rate) + 0.013 * cos(y * 21 - 11 * x + t * 31);
        const crest = bump((x - wave + 0.583 * y * y + 0.13 * sin(3 * y + 8 * t)) * 0.725);
        const pos = along(x, r * y, 0.027 + (1 - y * y) * (0.056 + 0.088 * crest) + ripple);
        front.points.setXYZ(k, pos.x, pos.y, pos.z);
        const shade = 0.145 + 0.039 * cos(19 * y + 4 * cos(2 * x)) + ripple;
        front.color.setXYZ(k, 0.022 + 0.022 * crest, shade + 0.41 * crest, shade * 1.23 + 0.67 * crest);
      }
    }
    front.finish();
    for (let i = 0; i < 176; i++) {
      const u = (noise(i * 8.11 + 0.02) + t * 0.55 * rate * (0.51 + 0.54 * noise(i + 0.23))) % 1;
      const x = extent * (u * 2 - 1),
        y = radius(x) * 1.886 * (noise(i * 19.39) - 0.5);
      const pos = along(x, y, 0.165),
        r = (0.019 + 0.097 * noise(i + 61.81)) * smooth(1, 0.957, Math.abs(2 * u - 1));
      streaks.put(pos.x, pos.y, pos.z, r, 0.009, 0.01, Math.atan(0.318 * cos(x * 0.64) + 0.085));
    }
    streaks.end();
  };
}
const ports = [-3.66, -2.489, -1.371, -0.263, 0.99, 2.03];
function gateX(j: number, ion: Solute, side: number) {
  return ports[j] + (ion === "sodium" ? -0.173 : 0.17) + 0.136 * side;
}
function sites(d: Section, ion: Solute) {
  const sodium = ion === "sodium";
  const path = tissue(sodium ? 0xe28742 : 0x904ebd, "vessel", 0.27, 23, 0.005);
  const gate = scatter(d, ion, smallBall(), path, 156);
  const focus = tissue(sodium ? 0xffaf54 : 0xdda0ff, "fluid", 0.389, 11, 0.001);
  focus.opacity = 0.41;
  focus.transparent = true;
  focus.depthWrite = false;
  const link = scatter(d, ion, smallBall(), focus, 126);
  const mark = new T.Color();
  return (open: number, head: number, visible: boolean) => {
    let entry = 0,
      n = 0;
    if (open > 0.15)
      for (const side of [-1, 1])
        for (let j = 0; j < ports.length; j++) {
          const x = gateX(j, ion, side);
          const tilt = Math.atan(0.318 * cos(x * 0.64) + 0.085);
          const shade = (s: number) => 0.795 + (visible ? 1.59 * bump((head - x - s) * 1.91) : 0);
          const a = side * (open * pi * 0.5 - 0.111);
          for (let k = 0; k < 2; k++) {
            const base = radius(x) + k * 1.297;
            for (const sign of [-1, 1]) {
              for (let l = -1; l <= 1; l++) {
                const pos = polar(x + sign * (0.057 + 0.031 * Math.abs(l)), base + l * 0.094, a);
                gate.mesh.setColorAt(entry++, mark.setScalar(shade(0.12 + k * 0.963)));
                gate.put(
                  pos.x,
                  pos.y,
                  pos.z,
                  0.054,
                  0.091,
                  0.068,
                  tilt - sign * l * 0.26 * side,
                  side * (open - 1) * pi * 0.5,
                );
              }
            }
            if (sodium && k === 1) {
              const pos = polar(x + 0.132, base - 0.087, a - 0.04 * side);
              gate.mesh.setColorAt(entry++, mark.setScalar(shade(1.13)));
              gate.put(pos.x, pos.y, pos.z, 0.087, 0.101, 0.084, tilt);
            }
          }
          for (let i = 0; i < 8; i++) {
            const u = i / 7;
            const pos = polar(x + 0.082 * sin(u * pi) * cos(9 * u + j), radius(x) + 0.162 + u * 0.93, a);
            link.mesh.setColorAt(n++, mark.setScalar(shade(0.213 + 0.733 * u)));
            link.put(
              pos.x,
              pos.y,
              pos.z,
              0.047 + 0.034 * sin(pi * u),
              0.128,
              0.018,
              tilt,
              side * (open - 1) * pi * 0.5,
            );
          }
        }
    if (gate.mesh.instanceColor) gate.mesh.instanceColor.needsUpdate = true;
    if (link.mesh.instanceColor) link.mesh.instanceColor.needsUpdate = true;
    gate.end();
    link.end();
  };
}
function salt(d: Section, ion: Solute) {
  const sodium = ion === "sodium",
    count = primary[ion] / 5;
  const color = sodium ? 0xffb450 : 0xe09aff;
  const mat = tissue(color, "vessel", 0.253, 16, 0.002);
  mat.emissive.setHex(sodium ? 0xfb650b : 0xb047eb);
  mat.emissiveIntensity = 0.86;
  const ions = scatter(d, ion, smallBall(), mat, count * 4),
    portsAt = sites(d, ion);
  return (t: number, open: number, report: ReturnType<typeof localSweat>) => {
    const measurement = report[ion];
    portsAt(open, extent * (t * 1.54 - 0.77), !!measurement);
    if (!measurement || open < 0.15) {
      ions.end();
      return;
    }
    // In a cross-section of fixed volume each set of four enlarged
    // markers represents 5 mmol/L. Only outlet concentration is supplied.
    const carry = measurement.concentration / 5;
    for (let j = 0; j < count * 4; j++) {
      const id = j + (sodium ? 17 : 885);
      const side = j % 2 === 0 ? 1 : -1;
      const lane = 0.039 + 0.768 * noise(id * 6.21);
      const offset = 1.11 * (noise(id * 1.37) + noise(id + 113) - 1) - 0.6 * lane * lane;
      const x = extent * (1.54 * t - 0.77) + offset;
      const cx = gateX(Math.floor(j / 2) % ports.length, ion, side);
      const u = Math.floor(j / 4) < carry ? 0 : smooth(-0.68, 1.845, x - cx);
      const route = smooth(0, 0.16, u);
      const emitted = smooth(0.755, 1, u);
      const px =
        x * (1 - route) +
        cx * route +
        0.058 * cos(id + u * 22) * sin(pi * u) +
        emitted * 1.104 * (noise(id) - 0.5);
      const py = radius(px),
        angle = side * (open * pi * 0.5 - 0.194);
      const travel = smooth(0.016, 0.287, u),
        finish = smooth(0.294, 0.879, u);
      const into = polar(
        px,
        py * (0.53 + 0.467 * travel) + finish * 1.303 + emitted * (0.123 + 0.359 * noise(id + 0.51)),
        angle,
      );
      const here = along(px, side * (lane * py + 0.104 * sin(id + t * 16)), 0.249 + 0.066 * noise(id + 1));
      here.lerp(into, smooth(0.004, 0.201, u));
      const r = 0.053 * (0.726 + 0.473 * noise(id * 7.91)) * (1 - 0.37 * emitted);
      ions.put(here.x, here.y, here.z, r, r * 0.91, r, 0.58 * sin(id));
    }
    ions.end();
  };
}
export function sweatDuct(): InteriorScene {
  const d = diorama();
  const wall = ductWall(d),
    water = lumen(d),
    sodium = salt(d, "sodium"),
    chloride = salt(d, "chloride");
  return {
    group: d.group,
    pick: d.pick,
    dispose: d.dispose,
    update(_f, _dt, _beat, target, open, t = 0.52, _late, study) {
      const patch = localSweat(study?.patch ?? "a");
      wall(open);
      water(t, Math.sqrt(patch.ml / 0.1));
      sodium(t, open, patch);
      chloride(t, open, patch);
      d.focus(target);
    },
  };
}

import * as T from "three";
import { chamber, regionAt, diameterFraction } from "../simulation/smallAirway";
import { v3, smooth, sin, cos, pi, sheet, tissue, diorama, type InteriorScene } from "./tissue";
import { type Section, scatter, spot } from "./cells";
import { air, lining, type Surface, type Inside } from "./clearance";
import { sleeve } from "./airPockets";

const point: Surface = (u, a, r, p) =>
  p.set(-72 + 111 * u, 1.5 * sin(6 * u) + r * sin(a), 1.3 * cos(5.2 * u) - r * cos(a));
export function lumen(u: number, a: number, tight: number) {
  const d = diameterFraction(u, tight);
  const fold = cos(10 * a + 0.37 * sin(a * 3 + u * 6) + 0.37 * cos(9 * u)) + 0.34 * sin(6 * a - 4 * u);
  const relief = 0.95 + 0.32 * sin(14 * u - a) + 1.7 * (1 - d);
  return 20 * d + relief * fold + 0.24 * cos(a * 17 - u * 19);
}
function outer(u: number, a: number, tight: number) {
  const d = diameterFraction(u, tight);
  return 27.8 - 12.6 * (1 - d) + 0.32 * cos(a * 8 + u * 15) + 0.52 * cos(5 * u - a * 3);
}

function walls(scene: Section) {
  const axis = v3();
  const inner = tissue(0xc56557, "mucosa", 0.42, 0.67, 0.18);
  const film = tissue(0x9adad1, "fluid", 0.145, 0.82);
  film.transparent = true;
  film.opacity = 0.2;
  film.depthWrite = false;
  const muscle = tissue(0xa73735, "muscle", 0.48, 0.77);
  const face = tissue(0xd77d69, "edge", 0.41, 0.77);
  const coat = sheet(82, 142),
    surface = sheet(82, 142),
    gel = sheet(54, 116);
  const wall = scene.add("muscle", new T.Mesh(coat.g, muscle));
  const floor = scene.add("lining", new T.Mesh(surface.g, inner));
  const layer = scene.add("mucus", new T.Mesh(gel.g, film));
  layer.renderOrder = 2;
  // Pick through the clear film. Its suspended particles are still targets.
  layer.name = "";
  const edges = [0, 1, 2, 3].map((idx) => {
    const grid = sheet(idx < 2 ? 88 : 142, 17);
    const mesh = scene.add("lining", new T.Mesh(grid.g, face));
    return { grid, idx, mesh };
  });
  const elastin = scatter(scene, "muscle", new T.SphereGeometry(1, 7, 4), spot(0xb94849, 0.01), 5100);
  const cells = scatter(scene, "lining", new T.IcosahedronGeometry(1, 0), spot(0xc27363, 0.03), 6700);
  return (arc: number, narrow: number, r: Inside, time: number, target: string, changed: boolean) => {
    if (changed) {
      for (const g of [surface, coat]) {
        for (let i = 0; i <= g.rows; i++) {
          const u = i / g.rows;
          for (let j = 0; j <= g.columns; j++) {
            const a = arc * ((2 * j) / g.columns - 1);
            const radius = g === coat ? outer(u, a, narrow) : r(u, a);
            point(u, a, radius, axis);
            const idx = i * (g.columns + 1) + j;
            const factor =
              g === coat
                ? 0.83 + 0.15 * sin(u * 51 + a * 2)
                : 0.83 + 0.16 * (20 * diameterFraction(u, narrow) - radius);
            g.points.setXYZ(idx, axis.x, axis.y, axis.z);
            g.color.setXYZ(idx, factor, factor * 0.88, factor * 0.94);
          }
        }
        g.finish();
      }
      for (const { grid, idx, mesh } of edges) {
        mesh.visible = idx >= 2 || arc < pi;
        for (let i = 0; i <= grid.rows; i++) {
          const t = i / grid.rows,
            u = idx >= 2 ? idx - 2 : t,
            a = idx < 2 ? arc * (idx * 2 - 1) : arc * (2 * t - 1);
          const top = outer(u, a, narrow),
            bottom = r(u, a);
          for (let j = 0; j <= grid.columns; j++) {
            const v = j / grid.columns;
            point(u, a, bottom + (top - bottom) * v, axis);
            const k = i * (grid.columns + 1) + j;
            grid.points.setXYZ(k, axis.x, axis.y, axis.z);
            const epithelium = 1 - smooth(0.17, 0.22, v),
              band = smooth(0.49, 0.57, v) - smooth(0.89, 0.99, v);
            const tint = 0.83 + 0.065 * cos(225 * t + v * 6) + 0.19 * epithelium - 0.41 * band;
            grid.color.setXYZ(k, tint + 0.21 * band, tint * (0.68 + 0.25 * epithelium), tint * 0.72);
          }
        }
        grid.finish();
      }
      // Muscular fascicles encircle the tube, separate from the longitudinal folds.
      for (let i = 0; i < 46; i++) {
        for (let j = 0; j < 91; j++) {
          const a = ((j / 91) * 2 - 1) * arc;
          const u = (i + 0.5 + 0.51 * sin(3 * a + 7 * i)) / 46;
          const tight = 1 - diameterFraction(u, narrow);
          point(u, a, outer(u, a, narrow) + 0.18, axis);
          elastin.put(
            axis.x,
            axis.y,
            axis.z,
            1.1 + 0.55 * tight,
            2.31,
            0.54 + 0.37 * tight,
            0.038 * cos(i + j * 0.18),
            a,
          );
        }
      }
      elastin.end();
      for (let i = 0; i < 78; i++) {
        for (let j = 0; j < 78; j++) {
          const u = (i + 0.5 + 0.21 * sin(j * 2 + i)) / 78;
          const a = (((j + 0.48 + 0.19 * cos(i * 2 + j)) / 78) * 2 - 1) * arc;
          point(u, a, r(u, a) + 0.39, axis);
          cells.put(
            axis.x,
            axis.y,
            axis.z,
            0.88,
            0.88 * diameterFraction(u, narrow),
            0.52 + 0.11 * sin(3 * i + j),
            0.28 * sin(i + j),
            a,
          );
        }
      }
      cells.end();
      wall.visible = floor.visible = true;
    }
    for (let i = 0; i <= gel.rows; i++) {
      const u = i / gel.rows;
      for (let j = 0; j <= gel.columns; j++) {
        const a = arc * ((j / gel.columns) * 2 - 1);
        point(u, a, r(u, a) - 1.66 + 0.11 * cos(11 * a + u * 43 + 2.51 * time), axis);
        gel.points.setXYZ(i * (gel.columns + 1) + j, axis.x, axis.y, axis.z);
      }
    }
    gel.finish();
    film.opacity = target === "mucus" ? 0.67 : target ? 0.032 : 0.215;
  };
}

// Looking down the passage, the wall continues around a dividing ridge
// into two darker daughter airways. The expanded sacs are drawn only in
// the external section, which compresses the remaining distance.
function fork(scene: Section) {
  const mat = tissue(0xbd6358, "mucosa", 0.5, 0.36);
  const tubes = [-1, 1].map((side) => {
    const g = sheet(46, 142);
    const p = v3();
    for (let i = 0; i <= g.rows; i++) {
      const t = i / g.rows;
      const shift = smooth(0, 0.65, t);
      for (let j = 0; j <= g.columns; j++) {
        const a = (2 * pi * j) / g.columns;
        if (j <= 71) point(1, side * a, lumen(1, side * a, 0), p);
        else {
          const top = point(1, pi, lumen(1, pi, 0), p);
          top.lerp(point(1, 0, lumen(1, 0, 0), v3()), (1 + cos(a)) * 0.5);
        }
        const radius = (10.2 + 0.6 * sin(11 * a - t * 3)) * (1 - smooth(0.79, 1, t));
        const bump = sin(a) < 0 ? -0.85 * sin(a) * sin(a) * (1 - t) ** 4 : 0;
        p.x += 41 * t + bump;
        p.y += (side * (12.8 + 7 * t * t + radius * sin(a)) - p.y) * shift;
        p.z += (-radius * cos(a) - p.z) * shift;
        const k = i * (g.columns + 1) + j;
        g.points.setXYZ(k, p.x, p.y, p.z);
        const shade = 0.91 * (1 - smooth(0.03, 0.72, t)) + 0.036;
        g.color.setXYZ(k, shade, shade * 0.85, shade * 0.82);
      }
    }
    g.finish();
    return scene.add("sacs", new T.Mesh(g.g, mat));
  });
  return (visible: boolean) => {
    for (const t of tubes) t.visible = visible;
  };
}
// Compress the following divisions. The same alveolar mouths appear
// in the enlarged passage. Keep both inlets joined as the sacs expand.
function downstream(scene: Section) {
  const p = v3(),
    q = v3();
  const branches = [-1, 1].map((side) => {
    const out = new T.Group();
    scene.group.add(out);
    const peek = sleeve(scene, out, true);
    const g = sheet(22, 84),
      m = scene.add("sacs", new T.Mesh(g.g, tissue(0xffffff, "mucosa", 0.44, 0.61)));
    return { side, g, m, out, peek };
  });
  return (full: number, tidal: number, bore: boolean) => {
    const scale = Math.cbrt(0.83 + 0.72 * full * Math.min(1.19, tidal / 930));
    for (const { side, g, m, out, peek } of branches) {
      peek(1, !bore);
      m.visible = !bore;
      if (bore) continue;
      const radius = 7.45 * scale;
      out.position.set(55.5, side * 13.75 * scale, 0.34);
      out.scale.set(6.47 * scale, side * radius, radius);
      for (let j = 0; j <= g.columns; j++) {
        const a = ((j / g.columns) * 2 - 1) * pi * 0.536;
        if (a >= 0) point(1, side * a, lumen(1, side * a, 0), p);
        else {
          point(1, pi, lumen(1, pi, 0), p);
          p.lerp(point(1, 0, lumen(1, 0, 0), q), (1 + cos(a)) * 0.5);
          p.x += 2.71 * sin(a) ** 2;
        }
        for (let i = 0; i <= g.rows; i++) {
          const t = i / g.rows,
            w = smooth(0, 1, t);
          const k = i * (g.columns + 1) + j;
          const r = radius + 0.52 * sin(9 * a + 6 * t) * sin(t * pi);
          const y = out.position.y + side * r * sin(a),
            z = out.position.z - r * cos(a);
          g.points.setXYZ(k, p.x + (out.position.x - p.x) * t, p.y + (y - p.y) * w, p.z + (z - p.z) * w);
          const shade = 0.71 + 0.065 * sin(12 * a - t * 2) + 0.12 * cos(t * pi);
          g.color.setXYZ(k, shade, 0.296 * shade, 0.226 * shade);
        }
      }
      g.finish();
    }
  };
}
export function bronchioleScene(): InteriorScene {
  const scene = diorama();
  const structure = walls(scene),
    clear = lining(scene, point),
    flow = air(scene, point),
    fill = downstream(scene),
    split = fork(scene);
  let prior = -1;
  let time = 0;
  const { group, pick, focus, dispose } = scene;
  return {
    group,
    pick,
    dispose,
    update(f, dt, _breath, target, _opening, _elapsed, _late, study, cycle) {
      const unit = study?.branch ?? chamber(f.breaths, 0),
        narrow = unit.narrow;
      const arc = study?.lumen ? pi : pi * 0.536;
      const current = regionAt(unit, cycle?.phase ?? 0.22);
      group.rotation.y = study?.lumen ? pi * 0.5 : 0;
      const r: Inside = (u, a) => lumen(u, a, narrow);
      focus(target);
      time += dt;
      const key = narrow + (study?.lumen ? 100 : 0);
      structure(arc, narrow, r, time, target, key !== prior);
      prior = key;
      clear(time, arc, r);
      flow(current.fill, current.flow, r, !!study?.lumen, target);
      fill(current.fill, f.tidal, !!study?.lumen);
      split(!!study?.lumen);
    },
  };
}

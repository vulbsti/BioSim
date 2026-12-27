import * as T from "three";
import { diorama, sheet, tissue, v3, pi, noise, cos, sin, smooth } from "./tissue";
import { scatter } from "./cells";
import { fleck, filmHeight, filmTravel, lining, type Inside, type Surface } from "./clearance";
import { airwayLining, airwayFilm } from "./airwayLining";
import { columns } from "./ciliaryStroke";

// Hold the wall at the midpoint of this fleck's journey. The section is
// cut out of the same folded tube and rotated so that mucus moves left.
export function filmProfile(point: Surface) {
  const s = diorama(),
    group = new T.Group();
  group.name = "film section";
  group.add(...s.group.children.slice(), s.group);
  let low = 0,
    high = 0,
    front = 0,
    lastId = 0,
    lastNarrow = -1;
  const width = 0.244;
  const visible = (u: number, a: number) => u >= low && u <= high && a >= front && a <= front + width;
  const clear = lining(s, point, visible);
  const { mat } = airwayLining(),
    { film, slide } = airwayFilm();
  const edge = tissue(0xf2988a, "edge", 0.42, 2.4, 0.089);
  const roof = sheet(158, 15),
    face = sheet(360, 47),
    gel = sheet(160, 18),
    rim = sheet(160, 9);
  const nucleus = tissue(0x713049, "vessel", 0.48, 2.7, 0.07);
  const bodies = scatter(s, "lining", new T.SphereGeometry(1, 20, 14), nucleus, 28);
  const grain = tissue(0x451938, "vessel", 0.42, 2.3, 0.036);
  const dots = scatter(s, "lining", new T.SphereGeometry(1, 10, 7), grain, 56);
  s.add("lining", new T.Mesh(roof.g, mat));
  s.add("lining", new T.Mesh(face.g, edge));
  film.transparent = true;
  film.depthWrite = false;
  film.opacity = 0.61;
  film.color.setHex(0x75d6cd);
  const water = sheet(160, 8);
  const liquid = tissue(0x519abb, "fluid", 0.5, 0.6, 0.038);
  liquid.transparent = true;
  liquid.opacity = 0.26;
  liquid.depthWrite = false;
  const fluid = s.add("", new T.Mesh(water.g, liquid));
  fluid.renderOrder = 4;
  const lid = s.add("mucus", new T.Mesh(gel.g, film));
  const band = s.add("mucus", new T.Mesh(rim.g, film));
  lid.renderOrder = 5;
  band.renderOrder = 6;
  const p = v3();
  function sample(grid: typeof roof, pos: (u: number, t: number, k: number) => number) {
    const uv = grid.g.getAttribute("uv");
    for (let i = 0, k = 0; i <= grid.rows; i++) {
      const u = low + ((high - low) * i) / grid.rows;
      for (let j = 0; j <= grid.columns; j++, k++) {
        const a = pos(u, j / grid.columns, k);
        grid.points.setXYZ(k, p.x, p.y, p.z);
        uv.setXY(k, u, 0.5 + a / (2 * pi));
      }
    }
    uv.needsUpdate = true;
    grid.finish();
  }
  function profile(r: Inside, a0: number) {
    sample(roof, (u, t) => {
      const a = front + width * t;
      point(u, a, r(u, a), p);
      return a;
    });
    // Scalloped apical surfaces lead into neighbouring cell bodies.
    sample(face, (u, t, k) => {
      const col = u * columns + 0.067 * sin(9 * t + 45 * u) * t;
      const phase = col - Math.floor(col);
      const round = sin(pi * phase);
      const border = smooth(0, 0.28, round);
      const tone =
        (0.56 + 0.41 * border) *
        (0.74 + 0.2 * noise(Math.floor(col) + 31) + 0.1 * cos(22 * t)) *
        (1 - 0.48 * t);
      face.color.setXYZ(k, tone, tone * (0.82 + 0.18 * round), tone * (0.95 + 0.14 * t));
      const a = front - 0.018 * round * smooth(0, 0.12, t);
      point(u, a, r(u, front) + 4.5 * t, p);
      return front;
    });
    for (let i = Math.ceil(low * columns - 0.5); i + 0.5 < high * columns; i++) {
      const u = (i + 0.5) / columns;
      const d = 1.51 + noise(i + 301) * 1.75;
      const a = front - 0.017;
      const long = 0.58 + 0.34 * noise(i + 13);
      point(u, a, r(u, front) + d, p);
      bodies.put(p.x, p.y, p.z, 0.43 + 0.12 * noise(i), long, 0.113, 0, pi * 0.5 + a0);
      for (const delta of [-0.22, 0.22]) {
        point(u + 0.001 * sin(18 * i + delta * 7), a - 0.006, r(u, front) + d + long * delta, p);
        dots.put(p.x, p.y, p.z, 0.092 * noise(i + 89) + 0.048, 0.11, 0.04, 0, pi * 0.5 + a0);
      }
    }
    bodies.end();
    dots.end();
  }
  function update(
    id: number,
    beat: number,
    arc: number,
    radius: Inside,
    patch: string,
    chosen: number,
    narrow: number,
  ) {
    const anchor = fleck(id, 0.5, arc),
      a = anchor.a;
    // Keep the longitudinal fold on this meridian. Open out the
    // neighbouring ridges in depth so the film never hides its own cut.
    const r: Inside = (u) => radius(u, a);
    if (lastId !== id || lastNarrow !== narrow) {
      const mid = Math.max(0.128, Math.min(0.842, anchor.u));
      low = Math.max(0.006, mid - 0.176);
      high = Math.min(0.993, mid + 0.176);
      front = Math.max(-arc, Math.min(arc - width, a - 0.048));
      s.group.rotation.x = -pi * 0.5 - a;
      point(mid, a, r(mid, a), p);
      s.group.position.copy(p.applyEuler(s.group.rotation)).negate();
      profile(r, a);
      lastId = id;
      lastNarrow = narrow;
    }
    s.focus(patch);
    const under = patch && patch !== "lining";
    for (const m of [mat, edge, nucleus, grain]) {
      m.opacity = under ? 0.68 : 1;
      m.depthWrite = true;
    }
    clear(beat, arc, r, patch, chosen, true);
    const travel = filmTravel(beat);
    slide(travel);
    liquid.opacity = patch === "lining" ? 0.12 : 0.32;
    film.opacity = patch === "cilia" || patch === "lining" ? 0.41 : chosen ? 0.56 : 0.71;
    sample(water, (u, t) => {
      point(u, front, r(u, front) - t * (filmHeight(u, front, travel) - 0.33), p);
      return front + 0.074 * t;
    });
    sample(gel, (u, t) => {
      const a = front + t * width;
      point(u, a, r(u, a) - filmHeight(u, a, travel) - 0.73, p);
      return a;
    });
    sample(rim, (u, t) => {
      const h = filmHeight(u, front, travel) - 0.33 + 1.06 * t;
      point(u, front, r(u, front) - h, p);
      return front - 0.125 * (1 - t);
    });
  }
  return {
    group,
    update,
    dispose: s.dispose,
    pick(ray: T.Raycaster) {
      // Dust embedded in the translucent gel takes precedence over its surface.
      const grain = ray.intersectObject(s.group.getObjectByName("mucus")!, false)[0];
      if (grain?.instanceId !== undefined) return "dust-" + (grain.instanceId + 1);
      return s.pick(ray);
    },
  };
}

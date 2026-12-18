import { foodLoad } from "./recipe";
import * as T from "three";
import {
  v3,
  sheet,
  tissue,
  diorama,
  noise,
  smooth,
  bump,
  pi,
  sin,
  cos,
  sqrt,
  sat,
  min,
  max,
  type InteriorScene,
} from "./tissue";
import type { Frame } from "./model";

export function intestinalState(f: Frame) {
  const water = f.water + f.intestinalWater + f.absorbed > 0;
  const food = foodLoad(f);
  const amount = water ? f.intestinalWater : food.gut;
  const incoming = water ? f.drinkOutflow : food.leaving;
  const uptake = water ? f.waterUptake : food.blood;
  return {
    water,
    amount,
    incoming,
    uptake,
    load: sqrt(sat(amount / (water ? 315 : 39))),
    source: sqrt(sat(incoming / (water ? 54 : 2.5))),
    flux: sqrt(sat(uptake / (water ? 23 : 1))),
    visible: amount > (water ? 0.12 : 0.007),
  };
}
export function villusShape() {
  const profile = [
    [0, 0.002],
    [0.28, 0.025],
    [0.348, 0.16],
    [0.376, 0.57],
    [0.31, 0.86],
    [0.26, 0.927],
    [0.21, 0.97],
    [0, 1.013],
  ];
  const g = new T.LatheGeometry(
    profile.map((a) => new T.Vector2(...a)),
    8,
  );
  g.translate(0, -0.08, 0);
  return g;
}
export function instancedEnd(m: T.InstancedMesh, n: number) {
  m.count = n;
  m.visible = n > 0;
  m.instanceMatrix.needsUpdate = true;
  m.boundingSphere = null;
}

const rows = 208,
  cols = 100;
// A representative passage. Folds and individual finger-like projections
// sample the same inner surface and move with the muscular wall.
export function intestineScene(tunnel = false): InteriorScene {
  const base = diorama(),
    { group, add, focus, pick, dispose } = base;
  const body = new T.Group();
  group.add(body);
  const inner = sheet(rows, cols),
    outer = sheet(rows, 56),
    rims = [sheet(rows, 14), sheet(rows, 14)];
  const ends = [sheet(12, cols), sheet(12, cols)];
  const warm = tissue(0xf28464, "mucosa", 0.37),
    serosa = tissue(0xc85d50, "muscle", 0.45);
  const edge = tissue(0xfeb18d, "edge", 0.43);
  add("folds", new T.Mesh(inner.g, warm), body);
  add("wall", new T.Mesh(outer.g, serosa), body);
  for (const g of [...rims, ...ends]) add("wall", new T.Mesh(g.g, edge), body);
  const tuft = tissue(0xf98a6a, "fluid", 0.55);
  const pile = add("villi", new T.InstancedMesh(villusShape(), tuft, 3000), body);
  for (let i = 0; i < pile.count; i++)
    pile.setColorAt(i, new T.Color().setScalar(0.56 + 0.48 * noise(3 + i)));

  const mush = sheet(rows, 32),
    surface = sheet(rows, 26),
    section = sheet(rows, 12);
  const meal = tissue(0xb85a20, "chyme", 0.27),
    drink = tissue(0x469db6, "fluid", 0.15);
  drink.transparent = !tunnel;
  drink.opacity = tunnel ? 1 : 0.7;
  drink.depthWrite = tunnel;
  const waterMeshes = [mush, surface, section].map((g) => add("contents", new T.Mesh(g.g, drink), body));
  const mealMeshes = [mush, surface, section].map((g) => add("contents", new T.Mesh(g.g, meal), body));
  const cell = new T.SphereGeometry(1, 12, 9);
  const pieces = add(
    "contents",
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), tissue(0xf8c078, "morsel", 0.42, 4), 170),
    body,
  );
  const bubbles = add("contents", new T.InstancedMesh(cell, tissue(0xccf4ff, "fluid", 0.16), 115), body);
  // A chain of collecting vessels under the lining. A thin cut edge exposes
  // where the absorbed material goes instead of drawing a path over the organ.
  const blood = tissue(0x9a2634, "vessel", 0.36);
  const fine = tissue(0xea4e44, "vessel", 0.36);
  const veins = [sheet(rows, 13), sheet(rows, 11)];
  add("blood", new T.Mesh(veins[0].g, blood), body);
  add("blood", new T.Mesh(veins[1].g, fine), body);
  const flux = add(
    "uptake",
    new T.InstancedMesh(
      cell,
      new T.MeshStandardMaterial({ color: 0xffda66, emissive: 0xff9b20, emissiveIntensity: 0.45 }),
      184,
    ),
    body,
  );
  const streaks = add("blood", new T.InstancedMesh(cell, tissue(0xf2794f, "vessel", 0.24), 34), body);
  const obj = new T.Object3D(),
    axis = v3(0, 1, 0),
    up = v3();
  const contour = Array.from({ length: rows + 1 }, (_, i) => {
    const u = i / rows,
      x = (u - 0.5) * 205;
    return {
      i,
      u,
      x,
      y: 5 * cos(6.12 * u) + 8 * sin(5.7 * u) - 2,
      z: 7 * cos(6.3 * u) - 1,
      r: 34,
      wave: 0,
      pool: 0,
    };
  });
  type Row = (typeof contour)[number];
  function ridge(u: number, a: number) {
    const choose = sin(a * 4 + u * 14) + 0.5 * sin(7 * a - 32 * u);
    const g = (17 * u + 0.142 * choose + 0.14 * sin(38 * u) + 0.042 * cos(11 * a + 78 * u)) * pi;
    const l = 0.46 + 0.5 * cos(u * 25 + 3 * a);
    return (4.8 + 2.8 * l) * cos(g) ** 6 + 1.7 * cos(1.54 * g + sin(9 * a)) ** 4 + 0.6 * choose;
  }
  let previousAngle = -1;
  const elevations = new Float32Array((rows + 1) * (cols + 1));
  const colors = [0xec947b, 0x9d4140, 0xf8c59a, 0xffad86, 0xe87458].map((x) => new T.Color(x));
  function perimeter(open: number) {
    const angle = (j: number, total: number) => -open + ((pi + 2 * open) * j) / total;
    const changed = previousAngle !== open;
    const mask = (a: number, s: Row) => s.r - 3.15 - ridge(s.u, a);
    const rimPoint = (g: typeof inner, s: Row, k: number, a: number, q: number) => {
      const D = s.r * (1 - q) + q * mask(a, s);
      g.points.setXYZ(k, s.x, s.y + D * cos(a), s.z - D * sin(a));
      const c = colors[Math.round(4 * q)];
      g.color.setXYZ(k, c.r, c.g, c.b);
    };
    for (const s of contour) {
      for (let j = 0; j <= cols; j++) {
        const k = s.i * (cols + 1) + j;
        const a = angle(j, cols);
        if (changed) elevations[k] = ridge(s.u, a);
        const r = s.r - 3.15 - elevations[k];
        inner.points.setXYZ(k, s.x, s.y + r * cos(a), s.z - r * sin(a));
        if (changed) {
          const b = 0.5 + 0.067 * elevations[k] + 0.13 * cos(a + 4);
          inner.color.setXYZ(k, b, b * 0.86, b * 0.74);
        }
      }
      for (let j = 0; j <= outer.columns; j++) {
        const a = angle(j, outer.columns);
        outer.points.setXYZ(s.i * (outer.columns + 1) + j, s.x, s.y + s.r * cos(a), s.z - s.r * sin(a));
      }
      for (const side of [0, 1]) {
        const g = rims[side];
        for (let j = 0; j <= g.columns; j++)
          rimPoint(g, s, s.i * (g.columns + 1) + j, angle(side, 1), j / g.columns);
      }
    }
    for (let side = 0; side < 2; side++) {
      const g = ends[side];
      for (let i = 0; i <= g.rows; i++)
        for (let j = 0; j <= g.columns; j++)
          rimPoint(g, contour[rows * side], i * (g.columns + 1) + j, angle(j, g.columns), i / g.rows);
    }
    for (const g of [inner, outer, ...rims, ...ends]) g.finish();
    previousAngle = open;
    let p = 0;
    for (let i = 0; i < rows; i += 2) {
      const s = contour[i];
      for (let j = 0; j < 28; j++) {
        const a = angle((j + 0.22 + 0.55 * noise(p)) / 28, 1);
        const x = (noise(p * 5 + 15) - 0.5) * 1.33;
        const d = mask(a, s) + 0.22;
        obj.position.set(s.x + x, s.y + d * cos(a), s.z - d * sin(a));
        obj.quaternion.setFromUnitVectors(axis, up.set(0.31 * sin(p + 6 * s.u), -cos(a), sin(a)).normalize());
        const r = 0.66 + 0.37 * noise(p + 101);
        obj.scale.set(r, 1.15 + 0.98 * noise(p + 83), r);
        obj.updateMatrix();
        pile.setMatrixAt(p++, obj.matrix);
      }
    }
    instancedEnd(pile, p);
  }
  function bloodVessels(time: number) {
    // Keep the communicating vessels attached to the underside of each fold.
    for (const [n, g] of veins.entries()) {
      for (const s of contour) {
        const y = s.y - s.r - 1.1 - 3.25 * n + 0.72 * sin(25 * s.u + n);
        for (let j = 0; j <= g.columns; j++) {
          const a = (2 * pi * j) / g.columns,
            r = n ? 1.03 : 1.81;
          g.points.setXYZ(s.i * (g.columns + 1) + j, s.x, y + cos(a) * r, s.z + sin(a) * r - 0.9);
        }
      }
      g.finish();
    }
    for (let i = 0; i < 34; i++) {
      const u = (i / 34 + time * 0.16) % 1,
        s = contour[Math.floor(u * rows)];
      obj.position.set((u - 0.5) * 205, s.y - s.r - 1.12 + 0.72 * sin(25 * u), s.z + 0.69);
      obj.rotation.set(0.5, 0.1, -0.27);
      obj.scale.set(1.13, 0.68, 0.25);
      obj.updateMatrix();
      streaks.setMatrixAt(i, obj.matrix);
    }
    instancedEnd(streaks, 34);
  }

  function fluid(load: ReturnType<typeof intestinalState>, time: number, open: number) {
    for (const m of mealMeshes) m.visible = load.visible && !load.water;
    for (const m of waterMeshes) m.visible = load.visible && load.water;
    if (!load.visible) {
      for (const m of [pieces, bubbles, flux]) instancedEnd(m, 0);
      return;
    }
    for (const s of contour) {
      const r = s.r - 3.27;
      const level =
        load.load * (0.67 + 0.17 * cos((s.u - 0.137 * time) * 21) + 0.04 * sin(81 * s.u - time * 4));
      // Propelled wave over the folded surface. The entering portion
      // depends on upstream transfer, the remaining pool on inventory.
      s.pool = max(3.1, min(r * 1.16, 3 + r * (0.62 * level + 0.31 * load.source * Math.exp(-s.u * 7))));
      const h = s.y - r + s.pool;
      const start = Math.acos(sat(1 - s.pool / r));
      const cut = min(open, start);
      const near = s.z + r * sin(cut),
        far = s.z - r * sin(start);
      for (let j = 0; j <= mush.columns; j++) {
        const a = -start + ((start + cut) * j) / mush.columns;
        mush.points.setXYZ(s.i * (mush.columns + 1) + j, s.x, s.y - r * cos(a), s.z + r * sin(a));
      }
      for (let j = 0; j <= surface.columns; j++) {
        const u = j / surface.columns;
        const y =
          h +
          sin(pi * u) * (0.52 * sin(71 * s.u + 8 * u - 5 * time) + 0.47 * cos(109 * s.u + 11 * u - 6 * time));
        surface.points.setXYZ(s.i * (surface.columns + 1) + j, s.x, y, far + u * (near - far));
      }
      for (let j = 0; j <= section.columns; j++) {
        const u = j / section.columns;
        const dy = h - (s.y - r * cos(cut));
        const k = s.i * (section.columns + 1) + j;
        section.points.setXYZ(
          k,
          s.x,
          h - dy * u,
          near + sin(pi * u) * (0.56 + 0.43 * cos(66 * s.u - 5 * time)),
        );
        section.color.setXYZ(k, 1 - 0.28 * u, 1 - 0.39 * u, 1 - 0.4 * u);
      }
    }
    for (const g of [mush, surface, section]) g.finish();
    const n = Math.floor((load.water ? 85 : 152) * load.load);
    for (let i = 0; i < n; i++) {
      const u = (noise(i + 0.5) + time * (0.073 + 0.04 * load.source) + 0.011 * sin(3 * time + i * 81)) % 1;
      const s = contour[Math.round(u * rows)];
      const size = (0.4 + 1.03 * noise(273 + i)) * (load.water ? 0.71 : 1) * sat(28 * min(u, 1 - u));
      const z = (noise(8 * i + 0.1) - 0.95) * 0.66 * sqrt(max(0, 2 * s.r * s.pool - s.pool * s.pool));
      obj.position.set((u - 0.5) * 205, s.y - s.r + 3.42 + s.pool + 0.41 * sin(i + time * 8), s.z + z);
      obj.rotation.set(i * 0.4 + time, i * 5, sin(time * 2 + 23 * i));
      obj.scale.set(size, size * (load.water ? 1 : 0.68), size);
      obj.updateMatrix();
      (load.water ? bubbles : pieces).setMatrixAt(i, obj.matrix);
    }
    instancedEnd(pieces, load.water ? 0 : n);
    instancedEnd(bubbles, load.water ? n : 0);
    // Mark absorption where the pool meets the lining. Pulse down the
    // wall into its vascular bed. The combined flux is for the entire gut.
    const mat = flux.material as T.MeshStandardMaterial;
    mat.color.set(load.water ? 0x6ee9ff : 0xffd765);
    mat.emissive.set(load.water ? 0x1899ff : 0xff9b20);
    let k = 0;
    const count = Math.round(load.flux * 46);
    for (let i = 0; i < count; i++) {
      const v = (0.7 * time + noise(i + 7)) % 1;
      const s = contour[8 + Math.floor(noise(i + 58) * (rows - 16))];
      const z = 1.4 + 1.22 * sin(18 * i);
      const y = s.y - s.r + max(4, s.pool + 1.6) * (1 - v) - 1.1 * v;
      const radius = 0.72 * sin(pi * v) ** 0.45;
      obj.position.set(s.x + 0.5 * sin(v * pi * 2 + i), y, s.z + z);
      obj.rotation.set(0, 0, 0.09 * sin(v * 6));
      obj.scale.set(radius * 0.87, radius * 2.1, radius);
      obj.updateMatrix();
      flux.setMatrixAt(k++, obj.matrix);
    }
    instancedEnd(flux, k);
  }
  let time = 0,
    prev: Frame | undefined,
    oldOpen = -1;
  function update(f: Frame, dt: number, _breath: number, target: string, opening: number) {
    focus(target);
    if (!dt && prev === f && opening === oldOpen) return;
    time += dt;
    prev = f;
    oldOpen = opening;
    const state = intestinalState(f);
    for (const s of contour) {
      s.wave = bump(sin(2 * pi * (s.u - time * 0.112)) / 0.41);
      s.r =
        33.8 +
        1.22 * cos(s.u * 28) +
        0.73 * sin(11 * s.u) -
        (state.visible ? 5.3 : 1.9) * s.wave -
        (state.visible ? 2.1 : 0.57) * cos(s.u * 15 * pi) ** 2 * (0.5 + 0.5 * sin(2.18 * time + 4 * s.u));
    }
    const open = ((tunnel ? 1 : 1 - opening) * pi) / 2;
    perimeter(open);
    bloodVessels(time);
    fluid(state, time, open);
  }
  if (tunnel) {
    body.rotation.set(0, pi / 2, 0);
    for (const obj of group.children) if (obj instanceof T.Light) obj.intensity *= 0.46;
    const light = new T.PointLight(0xffd8b2, 295, 146, 1.8);
    light.position.set(-4, 5, 46);
    group.add(light);
  } else body.rotation.set(0.22, -0.13, -0.12);
  return { group, update, pick, dispose };
}

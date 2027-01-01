import { liquidPoint } from "./villusContact";
import { intestinalCurrent } from "./intestinalCurrent";
import { inTransit, opportunities } from "./absorptionStudy";
import { wallIndex, villusPart } from "./villusSite";
import { intestinalWall } from "./intestinalWall";
import { intestinalContents } from "./intestinalContents";
import { foodLoad } from "./recipe";
import * as T from "three";
import {
  sheet,
  tissue,
  diorama,
  noise,
  bump,
  pi,
  sin,
  cos,
  sqrt,
  sat,
  smooth,
  min,
  max,
  type InteriorScene,
} from "./tissue";
import type { Frame } from "./model";

// Seconds between consecutive squeeze crests at one fixed fold. The
// contents keep moving through the end of this interval.
export const mixSpan = 0.5 / 0.112;
export function intestinalState(f: Frame) {
  const water = f.water + f.intestinalWater + f.absorbed > 0;
  const food = foodLoad(f);
  const amount = water ? f.intestinalWater : food.gut;
  const incoming = water ? f.drinkOutflow : food.leaving;
  const uptake = water ? f.waterUptake : food.blood;
  // How much of this example crossed each boundary? Count the mixed
  // meal's fat once, including what entered lymph. These cumulative
  // shares advance an illustration, not a segmental transit estimate.
  const passed = water
    ? f.absorbed
    : f.mealCirculating +
      f.mealStored +
      f.mealUsed +
      f.mealLost +
      Math.max(0, f.proteinIn - f.proteinDigest) +
      Math.max(0, f.fatIn - f.fatDigest);
  const total = (water ? f.water : food.stomach) + amount + passed;
  return {
    delivered: total > 0 ? (passed + amount) / total : 0,
    taken: total > 0 ? passed / total : 0,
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

export interface IntestinalRow {
  x: number;
  y: number;
  z: number;
  u: number;
  i: number;
  pool: number;
  r: number;
  wave: number;
}
const rows = 208,
  cols = 100;
// A representative passage. Folds and individual finger-like projections
// sample the same inner surface and move with the muscular wall.
export function intestineScene(tunnel = false): InteriorScene {
  const base = diorama(),
    { group, add, focus, firstHit, dispose } = base;
  const body = new T.Group();
  group.add(body);
  const inner = sheet(rows, cols),
    outer = sheet(rows, 56),
    rims = [sheet(rows, 14), sheet(rows, 14)];
  const ends = [sheet(12, cols), sheet(12, cols)];
  const warm = tissue(0xe48c77, "mucosa", 0.36, 1.68, 0.118),
    serosa = tissue(0xc85d50, "muscle", 0.45);
  const edge = tissue(0xfeb18d, "edge", 0.43);
  const folds = add("folds", new T.Mesh(inner.g, warm), body);
  add("wall", new T.Mesh(outer.g, serosa), body);
  for (const g of [...rims, ...ends]) add("wall", new T.Mesh(g.g, edge), body);
  const mush = sheet(rows, 32),
    surface = sheet(rows, 26),
    shown = tunnel ? surface : sheet(rows, surface.columns),
    shownUV = shown.g.getAttribute("uv"),
    front = new Float32Array(rows + 1),
    section = sheet(rows, 12);
  const meal = tissue(0xc38a3b, "chyme", 0.28, 1.86, 0.086),
    drink = tissue(0x469db6, "fluid", 0.15);
  drink.transparent = !tunnel;
  drink.opacity = tunnel ? 1 : 0.7;
  drink.depthWrite = tunnel;
  shown.g.name = "Intestinal free surface";
  const current = intestinalCurrent();
  current.water.transparent = drink.transparent;
  current.water.depthWrite = drink.depthWrite;
  current.water.opacity = drink.opacity;
  const waterMeshes = [mush, shown, section].map((g) =>
    add("contents", new T.Mesh(g.g, g === shown ? current.water : drink), body),
  );
  const mealMeshes = [mush, shown, section].map((g) =>
    add("contents", new T.Mesh(g.g, g === shown ? current.meal : meal), body),
  );
  const cell = new T.SphereGeometry(1, 12, 9);
  const contents = intestinalContents(base, body, surface, front, current.disturb);
  // A chain of collecting vessels under the lining. A thin cut edge exposes
  // where the absorbed material goes instead of drawing a path over the organ.
  const blood = tissue(0x9a2634, "vessel", 0.36);
  const fine = tissue(0xea4e44, "vessel", 0.36);
  const veins = [sheet(rows, 13), sheet(rows, 11)];
  add("blood", new T.Mesh(veins[0].g, blood), body);
  add("blood", new T.Mesh(veins[1].g, fine), body);
  const streaks = add("blood", new T.InstancedMesh(cell, tissue(0xf2794f, "vessel", 0.24), 34), body);
  const obj = new T.Object3D();
  const heightAt = (u: number) => 5 * cos(6.12 * u) + 8 * sin(5.7 * u) - 2;
  // A fragment stays on the same bend when we switch viewpoints.
  const bendAt = (u: number) => 7 * cos(6.3 * u) - 1 - 46 * smooth(0.38, 0.66, u) + 54 * smooth(0.69, 1, u);
  const origin = new T.Vector3();
  const wet = new T.Vector3();
  function passage(distance?: number, low?: { x: number; y: number; z: number }) {
    if (distance === undefined) {
      group.rotation.set(0, 0, 0);
      group.position.set(0, 0, 0);
      return;
    }
    // Keep the existing orbit and its saved zoom. Move the local frame
    // underneath it along the actual contour. Aim past the next few folds
    // so the stream stays visible as the passage turns.
    const u = 0.5 - distance / 205;
    if (low) {
      // Stand over the centre of this ripple. Look less far round
      // a bend from here so the near bank stays in view. The camera
      // turns about the eye instead of orbiting through the wall.
      const across = bendAt(u);
      const sample = (d: number) =>
        liquidPoint(surface, contour, d - distance, bendAt(u + d / 205), undefined, wet)?.y;
      const h = sample(0);
      if (h !== undefined) {
        const reach = 25,
          next = u + reach / 205,
          bank = bendAt(next);
        // Let the next ripple come into view without following the
        // pitch of each small wave. This also works when seeking back.
        let high = h + 3.9;
        for (let d = -3; d <= 17; d += 2) {
          const next = (sample(d) ?? h) + 3.9 - 0.085 * Math.abs(d);
          high = max(high, next) + 0.45 * max(0, 1 - Math.abs(high - next) / 1.8) ** 2;
        }
        // Shallow pools expose crests of the lining. Clear the villi
        // on either side of the eye before looking downstream.
        const step = inner.columns + 1,
          middle = u * rows;
        for (let i = Math.floor(middle) - 7; i <= middle + 8; i++)
          for (let j = 74; j <= 76; j++)
            high = max(high, inner.points.getY(i * step + j) + 6.8 - 0.44 * Math.abs(middle - i));
        const end = ((sample(14) ?? h) + 2 * (sample(reach) ?? h) + (sample(36) ?? h)) * 0.25;
        group.rotation.set(
          Math.atan2(min(6, high - end - 4.75), Math.hypot(reach, across - bank)) - 0.05,
          -Math.atan2(across - bank, reach),
          0,
        );
        group.position
          .set(low.x, low.y, low.z)
          .sub(origin.set(across, high, distance).applyQuaternion(group.quaternion));
        return;
      }
    }
    const ahead = u + 45 / 205;
    const eye = bendAt(u),
      high = heightAt(u) + 1.8;
    const across = eye - bendAt(ahead);
    group.rotation.set(
      Math.atan2(high - heightAt(ahead), Math.hypot(45, across)) - 0.05,
      -Math.atan2(across, 45),
      0,
    );
    group.position
      .set(0, 4.8 + 0.05 * distance, distance)
      .sub(origin.set(eye, high, distance).applyQuaternion(group.quaternion));
  }
  const contour = Array.from({ length: rows + 1 }, (_, i) => {
    const u = i / rows,
      x = (u - 0.5) * 205;
    return {
      i,
      u,
      x,
      y: heightAt(u),
      z: bendAt(u),
      r: 34,
      wave: 0,
      pool: 0,
    };
  });
  type Row = (typeof contour)[number];
  const lining = intestinalWall(base, body, inner, contour, tunnel, surface, current, warm);
  function ridge(u: number, a: number) {
    const choose = sin(a * 4 + u * 14) + 0.5 * sin(7 * a - 32 * u);
    const g = (17 * u + 0.142 * choose + 0.14 * sin(38 * u) + 0.042 * cos(11 * a + 78 * u)) * pi;
    const l = 0.46 + 0.5 * cos(u * 25 + 3 * a);
    // Vary the prominence of each circular fold around the passage and
    // across the bend. A softer shoulder meets the smaller corrugations.
    const crest = (4.6 + 3.25 * l + 1.65 * cos(27 * u + a * 2)) * cos(g) ** 4;
    return crest + 1.26 * cos(1.54 * g + sin(9 * a)) ** 4 + 0.54 * choose;
  }
  let previousAngle = -1;
  const elevations = new Float32Array((rows + 1) * (cols + 1));
  const colors = [0xec947b, 0x9d4140, 0xf8c59a, 0xffad86, 0xe87458].map((x) => new T.Color(x));
  function perimeter(open: number) {
    // Keep the surviving samples fixed on the circumference. Collapse
    // removed triangles against the edge of the cut instead of spreading
    // all the folds and their attached villi around a shorter arc.
    const angle = (j: number, total: number) => max(-open, min(pi + open, -pi / 2 + (2 * pi * j) / total));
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
          const b = 0.27 + 0.049 * elevations[k] + 0.085 * cos(a + 4);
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
    if (!load.visible) return;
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
      const width = 2 * (s.z - far);
      front[s.i] = near;
      for (let j = 0; j <= mush.columns; j++) {
        const a = -start + ((start + cut) * j) / mush.columns;
        mush.points.setXYZ(s.i * (mush.columns + 1) + j, s.x, s.y - r * cos(a), s.z + r * sin(a));
      }
      for (let j = 0; j <= surface.columns; j++) {
        const u = j / surface.columns;
        // A wave reaches the two banks at different times around a turn.
        // The smaller crests travel over it and die away at each edge.
        const side = 2 * u - 1;
        const curl = 0.68 * sin(20 * s.u + 4 * u - 2.4 * time);
        const cross =
          1.25 * sin(37 * s.u - 4.1 * time + 3.8 * side + curl) +
          0.87 * cos(23 * s.u - 2.7 * time - 5.5 * side - curl);
        const y =
          h +
          sin(pi * u) *
            (cross +
              0.48 * sin(71 * s.u + 8 * u - 5 * time + curl) +
              0.35 * cos(109 * s.u + 11 * u - 6 * time));
        surface.points.setXYZ(s.i * (surface.columns + 1) + j, s.x, y, far + u * width);
      }
      let top = h;
      if (shown !== surface) {
        // Interpolate the cut on the moving free surface. Preserve UVs so
        // a wake and the flake on it stay together when the wall opens.
        const count = surface.columns;
        const first = s.i * (count + 1);
        const limit = cut === start ? 1 : (near - far) / width;
        const cell = min(count - 1, Math.floor(limit * count));
        const y = surface.points.getY(first + cell);
        top = y + (limit * count - cell) * (surface.points.getY(first + cell + 1) - y);
        for (let j = 0; j <= count; j++) {
          const k = first + j,
            v = j / count;
          if (v <= limit) shown.points.copyAt(k, surface.points, k);
          else shown.points.setXYZ(k, s.x, top, near);
          shownUV.setY(k, min(v, limit));
        }
      }
      for (let j = 0; j <= section.columns; j++) {
        const u = j / section.columns;
        const dy = top - (s.y - r * cos(cut));
        const k = s.i * (section.columns + 1) + j;
        section.points.setXYZ(
          k,
          s.x,
          top - dy * u,
          near + smooth(0, 2, dy) * sin(pi * u) * (0.56 + 0.43 * cos(66 * s.u - 5 * time)),
        );
        section.color.setXYZ(k, 1 - 0.28 * u, 1 - 0.39 * u, 1 - 0.4 * u);
      }
    }
    if (shown !== surface) shownUV.needsUpdate = true;
    for (const g of [mush, shown, section]) g.finish();
  }
  let mixingTime = 0,
    held = false,
    heldSite: number | undefined,
    activeIndex: number | undefined,
    prev: Frame | undefined,
    oldOpen = -1,
    wash: number | undefined,
    heldTime = -1;
  let close = false;
  function pick(ray: T.Raycaster) {
    if (close) return lining.pick(ray);
    const hit = firstHit(ray);
    if (
      hit?.uv &&
      hit.object instanceof T.Mesh &&
      (hit.object.material === current.meal || hit.object.material === current.water) &&
      current.at(hit.uv)
    )
      return "uptake";
    if (hit?.object.name === "villi" && hit.instanceId !== undefined) return "villus-" + hit.instanceId;
    return hit?.object.name;
  }
  function update(
    f: Frame,
    dt: number,
    _breath: number,
    target: string,
    opening: number,
    _elapsed?: number,
    _late?: boolean,
    study?: import("./depth").Study,
  ) {
    const material = tunnel && study?.transfer && inTransit(f, study.transfer) ? study.transfer : undefined;
    close = !!study?.atTip || !!material;
    let index = wallIndex(villusPart(target).key);
    focus(material || index !== undefined ? "selectedVillus" : target);
    lining.explain(target === "uptake" && !close);
    // Draw the liquid before the surrounding translucent projections.
    // The submerged bank stays below the surface. The highlighted
    // villus can still be seen through the film at its point of entry.
    const atBank = tunnel && !close && index !== undefined;
    for (const free of [mealMeshes[1], waterMeshes[1]]) {
      free.renderOrder = atBank ? -1 : 0;
      const skin = free.material;
      if (atBank || (target === "uptake" && !close)) {
        skin.opacity = atBank ? 0.74 : 0.67;
        skin.depthWrite = true;
      } else if (close) {
        skin.opacity = 0.135;
        skin.depthWrite = false;
      }
    }
    // Hold the illustrated wave during a slow crossing. A return to the
    // wider field restores the same contractions, even after scrubbing.
    if (study?.mixAt !== undefined) mixingTime = study.mixAt;
    else if (study?.washAt !== undefined && (wash !== study.washAt || material)) mixingTime = study.washAt;
    else if (!material) mixingTime += dt;
    wash = study?.washAt;
    const site = material && study?.atTip ? index : undefined;
    const time = material && site === undefined && study?.mixAt === undefined ? 0 : mixingTime;
    if (time === heldTime && held === !!material && heldSite === site && prev === f && opening === oldOpen) {
      if (tunnel) passage(study?.tunnelDistance, study?.waterlineEye);
      lining.select(
        material ? activeIndex : index,
        f,
        time,
        close,
        opening,
        study?.tipFlow,
        material,
        _elapsed,
        study?.tipCell,
        site !== undefined,
        wash !== undefined,
        material ? study?.crossingPart : undefined,
      );
      return;
    }
    heldTime = time;
    held = !!material;
    heldSite = site;
    prev = f;
    oldOpen = opening;
    const state = intestinalState(f);
    for (const s of contour) {
      s.wave = bump(sin(2 * pi * (s.u - (0.5 * time) / mixSpan)) / 0.41);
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
    if (tunnel) passage(study?.tunnelDistance, state.visible ? study?.waterlineEye : undefined);
    current.start(time);
    contents(f, state, time);
    lining.update(f, state, time, open);
    activeIndex = material ? (site ?? (state.visible ? lining.nearestWash() : undefined)) : undefined;
    if (material) index = activeIndex;
    lining.select(
      index,
      f,
      time,
      close,
      opening,
      study?.tipFlow,
      material,
      _elapsed,
      study?.tipCell,
      site !== undefined,
      wash !== undefined,
      material ? study?.crossingPart : undefined,
    );
  }
  if (tunnel) {
    body.rotation.set(0, pi / 2, 0);
    for (const obj of group.children.slice()) {
      if (obj instanceof T.Light) obj.intensity *= 0.46;
      if (obj instanceof T.DirectionalLight) group.add(obj.target);
    }
    const light = new T.PointLight(0xffdec8, 550, 142, 1.85);
    light.position.set(2, 6, 42);
    const deeper = new T.PointLight(0xffbc86, 640, 55, 1.85);
    deeper.position.set(-15, 5, -7);
    const bend = new T.PointLight(0xffb882, 830, 70, 1.82);
    bend.position.set(-43, -2, -41);
    group.add(light, deeper, bend);
  } else body.rotation.set(0.22, -0.13, -0.12);
  return {
    group,
    update,
    pick,
    dispose() {
      if (shown !== surface) surface.g.dispose();
      current.dispose();
      dispose();
    },
    atLiquid(camera, tip = new T.Vector2()) {
      if (tunnel || !prev?.time || oldOpen <= 0) return;
      const state = intestinalState(prev);
      if (!state.visible || !opportunities(prev).length) return;
      const pool = waterMeshes[1].visible ? waterMeshes[1] : mealMeshes[1];
      const i = lining.visibleWash(folds, pool, camera, tip);
      if (i !== undefined) return "villus-" + i;
    },
    wetSite(camera, projectedTip) {
      if (!tunnel || close || !prev || !intestinalState(prev).visible) return;
      const pool = waterMeshes[1].visible ? waterMeshes[1] : mealMeshes[1];
      const i = lining.visibleWash(folds, pool, camera, projectedTip);
      if (i !== undefined) return { key: "villus-" + i, seconds: mixingTime };
    },
    follow: lining.follow,
  };
}

import { muscleFuelScene } from "./muscleFuel";
import * as T from "three";
import {
  diorama,
  tissue,
  noise,
  smooth,
  sin,
  cos,
  pi,
  sat,
  sqrt,
  max,
  min,
  type InteriorScene,
} from "./tissue";
import { scatter, fringe, spot, smallBall } from "./cells";
import type { Study } from "./depth";
import type { Frame } from "./model";
import {
  buildPlates,
  sinusoid,
  hepaticPoint,
  plateTilt,
  granuleOffset,
  type GranuleSite,
} from "./liverPlates";
import { liverCellNumber } from "./liverSites";

export function storageState(f: Frame, muscle: boolean) {
  const total = muscle ? f.muscleStore : f.stored;
  const traced = muscle ? f.mealMuscle : f.mealLiver;
  return {
    traced,
    total,
    other: muscle ? max(0, total - traced) : f.otherLiver,
    change: muscle ? f.muscleChange : f.liverChange,
    source: muscle ? f.taggedArterial : f.taggedPortal,
  };
}

// An enlarged, uneven surface for a glycogen subparticle. The darker
// seams help the aggregate read as a cluster when seen end-on.
function particleSurface() {
  const geometry = new T.IcosahedronGeometry(1, 1);
  const p = geometry.getAttribute("position");
  const color = new T.BufferAttribute(new Float32Array(3 * p.count), 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const ridge = sin(5 * x + 3 * z) * cos(4 * y - 6 * z) + 0.48 * cos(8 * x - 5 * y);
    const r = 1 + 0.105 * ridge;
    p.setXYZ(i, x * r, y * r, z * r);
    const light = 0.66 + 0.26 * z + 0.17 * ridge;
    color.setXYZ(i, 0.35 + 0.65 * light, light, light * light);
  }
  geometry.setAttribute("color", color);
  return geometry;
}

function particlePaint(color: number) {
  const m = tissue(color, "vessel", 0.6, 7.6, 0.13);
  m.side = T.FrontSide;
  m.vertexColors = true;
  m.emissive.setHex(color);
  m.emissiveIntensity = 0.06;
  return m;
}

// A magnified cluster of glycogen particles. Fixed positions on the
// section make the effect of dose and elapsed time comparable. Old and
// tagged deposits use separate scales to keep a small meal legible.
function rosette(s: ReturnType<typeof scatter>, site: GranuleSite, count: number) {
  const { point: p, a, r } = site;
  for (let i = 0; i < Math.ceil(count); i++) {
    const t = Math.min(1, count - i);
    const layer = sqrt(i / 30);
    const dir = a + i * 2.39996 + 0.13 * sin(i + a);
    const d = r * (i === 0 ? 0 : 0.206 + 0.59 * layer + 0.049 * sin(3 * i + a));
    const size = r * (0.35 - 0.128 * layer + 0.032 * cos(17 * i + a)) * Math.cbrt(t);
    s.put(
      p.x + d * cos(dir),
      p.y + d * sin(dir),
      p.z + 0.29 + r * (0.65 - 0.41 * layer + 0.128 * sin(4.73 * i)),
      size,
      size * 0.92,
      size * 0.94,
      dir,
      0.38 * cos(i),
      0.38 * sin(dir),
    );
  }
}
export function storageScene(muscle = false): InteriorScene {
  if (muscle) return muscleFuelScene();
  const scene = diorama(),
    { group, focus, dispose } = scene;
  group.rotation.copy(plateTilt);
  fringe(scene, "tissue", 0x5e2431);
  const { cells, surface, flow } = buildPlates(scene);
  const ball = particleSurface();
  const drops = cells.map(({ c, own, sites }, i) => {
    const tagged = scatter(scene, "glycogen", ball, particlePaint(0xffbe37), 7 * 30);
    const existing = scatter(scene, "reserve", ball, particlePaint(0xb386bc), 7 * 30);
    const build = scatter(scene, "making", smallBall(), spot(0xffeda6, 0.38), 21);
    const split = scatter(scene, "breaking", smallBall(), spot(0xe3b3ef, 0.44), 21);
    const wave = scatter(scene, "action", new T.TorusGeometry(1, 0.111, 5, 14), spot(0x42beae, 0.32), 9);
    for (const s of [tagged, existing, build, split, wave]) {
      own.add(s.mesh.material as T.Material);
      s.mesh.userData.cell = c.id;
      (s.mesh.material as T.Material).userData.cellPart = s.mesh.name;
    }
    return { tagged, existing, build, split, wave, c, sites, own, i };
  });
  const linked = (part: "tagged" | "existing" | "build" | "split") =>
    new Set(drops.map((d) => d[part].mesh.material as T.Material));
  const emphasis = new Map<string, Set<T.Material>>([
    ["tissue", surface],
    ["making", linked("tagged")],
    ["breaking", linked("existing")],
    ["reserve", linked("split")],
    ["glycogen", linked("build")],
  ]);
  const tracer = scatter(scene, "glucose", smallBall(), spot(0xffd05c, 0.43), 128);
  const crossing = scatter(scene, "glucose", new T.TorusGeometry(1, 0.36, 6, 10), spot(0xffe486, 0.51), 64);
  const exportSugar = scatter(
    scene,
    "reserve",
    new T.TorusGeometry(1, 0.36, 6, 10),
    spot(0xe8c3fa, 0.49),
    64,
  );
  const nCells = cells.length;
  let time = 0,
    prev: Frame | undefined;
  const paired: Record<string, string> = {
    glycogen: "making",
    reserve: "breaking",
    making: "glycogen",
    breaking: "reserve",
  };
  let inside = "";
  let selected = "";
  function update(
    f: Frame,
    dt: number,
    _breath: number,
    target: string,
    _opening: number,
    _elapsed?: number,
    _late?: boolean,
    study?: Study,
  ) {
    const anchor = study?.hepatocyte ?? "";
    if (inside !== anchor || selected !== target) {
      inside = anchor;
      selected = target;
      if (inside && target !== "glucose" && target !== "blood") {
        const row = drops[liverCellNumber(inside) - 1];
        const related = paired[target];
        const visible = target
          ? new Set(
              [...row.own].filter((m) => m.userData.cellPart === target || m.userData.cellPart === related),
            )
          : new Set(row.own);
        if (!target) {
          for (const item of scene.group.children)
            if (item instanceof T.Mesh && ["glucose", "blood"].includes(item.name))
              visible.add(item.material);
        }
        focus(inside + "-" + target, visible);
        // Keep the cut face behind a selected deposit. At minute zero
        // the cell should still be visible even where the gold is absent.
        if (related)
          for (const m of row.own) {
            const part = m.userData.cellPart;
            if (part === "tissue") m.opacity = 0.56;
            if (part === "brush" || part === "reticulum" || part === "mitochondria") m.opacity = 0.34;
            if (part === "reserve" || part === "glycogen") m.opacity = visible.has(m) ? 1 : 0.43;
          }
      } else focus(target, emphasis.get(target) ?? drops[liverCellNumber(target) - 1]?.own);
    }
    if (!dt && prev === f) return;
    const changed = prev !== f;
    prev = f;
    time += dt;
    const bloodTime = time * 0.083;
    flow(bloodTime);
    const { traced, other } = storageState(f, false);
    // Square-root magnification keeps early deposits legible. Spread
    // growth over fixed sites and grow the last bead smoothly at each.
    const mealLoad = sqrt(traced);
    const weigh = f.liverFuel;
    const rate = weigh?.seconds ? 60 / weigh.seconds : 0;
    const made = (weigh?.made ?? 0) * rate,
      split = (weigh?.split ?? 0) * rate;
    const exchange = (weigh?.exchange ?? 0) * rate;
    const n = Math.round(127 * sqrt(sat(f.liverTracer / 203)));
    for (let j = 0; j < n; j++) {
      const u = (noise(j + 72) + bloodTime) % 1,
        p = sinusoid(u);
      const r = (0.47 + 0.41 * noise(j + 92)) * sat(76 * min(u, 1 - u));
      tracer.put(p.x, p.y + 6.52 * sin(j * 37 + 8 * u), p.z + 2.56 + 0.86 * cos(j + 6 * u), r);
    }
    tracer.end();
    // The direction of net glucose exchange is distinct from the
    // synthesis and breakdown reactions in the tissue. Split the two
    // motions at the cell edge so a release can coexist with uptake.
    const transfers = exchange ? Math.ceil(56 * sqrt(sat(Math.abs(exchange) / 0.53))) : 0;
    for (let j = 0; j < transfers; j++) {
      const { c } = cells[(9 * j + 3) % nCells],
        [left, right] = c.contact!;
      const x = left + (right - left) * (0.5 + 0.29 * sin(25 * j));
      const q = (time * 0.49 + noise(j + 137)) % 1;
      const t = exchange > 0 ? q : 1 - q;
      const p = sinusoid(x / 224 + 0.5);
      const edge = hepaticPoint(x, c.side, 3.14);
      const size = (0.67 + 0.21 * sin(j + 3)) * smooth(0, 0.18, t) * smooth(1, 0.82, t);
      const at = smooth(0, 1, t);
      const y = p.y + c.side * 3.76;
      (exchange > 0 ? crossing : exportSugar).put(
        x - 2.13 * (1 - t) ** 2,
        y + (edge.y - y) * at,
        edge.z + 0.9 + 0.28 * sin(pi * t),
        size,
        size,
        size,
        q * 3.14,
        0.36 * sin(j + q * 4),
      );
    }
    crossing.end();
    exportSugar.end();
    const action = Math.round(6 + 109 * sat((f.action - 1) / 2.44));
    const addCount = made ? Math.ceil(64 * sqrt(sat(made / 0.56))) : 0;
    const removeCount = split ? Math.ceil(64 * sqrt(sat(split / 0.47))) : 0;
    for (const { c, i, sites, tagged, existing, build, split: lost, wave } of drops) {
      const [left, right] = c.contact!;
      if (changed) {
        for (let j = 0; j < 7; j++) {
          const offset = granuleOffset(i, j);
          const units = (n: number) => Math.min(30, Math.max(0, n));
          rosette(tagged, sites[2 * j], units(6.3 * (mealLoad - offset)));
          rosette(existing, sites[2 * j + 1], units(other / 7 - offset));
        }
        tagged.end();
        existing.end();
      }
      // A signal spreading from the membrane. Its strength responds
      // to insulin action. It never gates the glucose crossing.
      for (let j = i; j < action; j += nCells) {
        const q = (time * 0.43 + noise(j + 731)) % 1;
        const x = left + (right - left) * (0.52 + 0.31 * sin(31 * j));
        const p = hepaticPoint(x, c.side, 0.68 + 4.88 * q);
        const size = (0.69 + 1.54 * q) * sin(pi * q) ** 0.64;
        wave.put(x, p.y, p.z + 0.62, size, size * 0.67, size, 0.136 * sin(21 * j));
      }
      wave.end();
      for (const incoming of [true, false]) {
        const count = incoming ? addCount : removeCount;
        const symbol = incoming ? build : lost;
        for (let j = (i + 11) % nCells; j < count; j += nCells) {
          const q = (time * 0.33 + noise(j * 41 + (incoming ? 7 : 68))) % 1;
          const k = (5 * j + Math.floor(j / nCells)) % 7;
          const useMeal = incoming && traced > 0 && noise(j + 38) < sat(f.liverChange / max(made, 0.0001));
          const site = sites[k * 2 + (useMeal ? 0 : 1)];
          const sign = incoming ? 1 : -1;
          // Short trails converge on or peel off the granules. The
          // exterior circulation and the tagged amount are independent.
          for (let h = 0; h < 3; h++) {
            const u = q - 0.08 * h;
            if (u < 0) continue;
            const t = incoming ? u : 1 - u;
            const r = (0.61 - 0.114 * h) * smooth(0, 0.12, u) * smooth(1, 0.84, u);
            const p = hepaticPoint(
              site.x + sign * 3.32 * sin(2.24 * t) * (1 - t),
              c.side,
              site.d + (site.d < 14 ? 6.6 : -6.6) * (1 - t),
            );
            symbol.put(p.x, p.y, p.z + 1.47 + 0.61 * (1 - t), r, r * 1.16, r, 0.33 * sin(j));
          }
        }
        symbol.end();
      }
    }
  }
  function pick(ray: T.Raycaster) {
    const hit = scene.firstHit(ray);
    if (inside && hit?.object instanceof T.Mesh) {
      const m = hit.object;
      if ((m.userData.cell ?? m.name) === inside) return m.material.userData.cellPart ?? "tissue";
      if (m.name === "glucose" || m.name === "blood") return m.name;
      return;
    }
    return hit?.object.userData.cell ?? hit?.object.name;
  }
  return { group, update, pick, dispose };
}

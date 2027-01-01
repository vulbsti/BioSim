import * as T from "three";
import { incomingJuice } from "./acidCurrent";
import { fragment } from "./mealBreak";
import { mucinRelease } from "./mucinRelease";
import { juiceCell } from "./juiceStudy";
import { exposedLining, surfaceHit } from "./juiceWall";
import { juiceFlow, gelLevel } from "./juiceFlow";
import { tissue, smooth, sin, cos, pi, sheet, noise, v3, diorama, type InteriorScene } from "./tissue";
import { gastricState } from "./gastric";
import type { Section } from "./cells";

// Exaggerated examples of passengers in fluid. No species identification,
// growth, survival, local concentration or host interaction is simulated.
export function passingAt(t: number) {
  const x = -35 + 72 * t + 2.6 * sin(2 * pi * t);
  return v3(x, 9.4 + 4.1 * sin(7.4 * t + 0.21), 5.6 + 7.6 * cos(7 * t + 0.26));
}
export function nearAt(t: number) {
  const x = -18 + 18 * t + 2.3 * sin(4 * t + 0.74),
    z = 14 + 0.73 * cos(6 * t);
  return v3(x, gelLevel(x, z, t) + 6.9 + 0.44 * sin(7 * t), z);
}
// At the surface, frame the pair and its shadow. Pull down and
// widen the same view as the advancing cut exposes the cells below.
// The near rim still has to clear the pair at a fully open cut.
export function pairWindow(opening: number, aspect: number) {
  const section = smooth(0.14, 0.91, opening);
  const span = Math.max(21, 26 / aspect);
  return {
    span,
    zoom: span / (span + section * Math.max(0, 47 - span)),
    below: 2.6 + 11.95 * section,
  };
}

// The source is on the pool where swallowed material moves along
// the lining. The current is an enlarged illustration, not a sample
// of gland output. Keep the passing example in view along its arc.
export function currentWindow(stomach: T.Group, patch: "juice" | "lining", t: number) {
  const edge: T.Vector3 = stomach.userData.wetEdge[patch];
  const point = edge.clone().applyMatrix4(stomach.matrixWorld).toArray();
  const center = patch === "juice" ? passingAt(t) : v3(-5, 2, 9);
  if (patch === "juice") center.y -= 3;
  return {
    key: "gastric-fluid",
    kind: "gastric-fluid",
    point,
    offset: center.toArray(),
    scale: patch === "juice" ? 29 : 51,
    direction: [0, 0.12, 1],
    posed: true,
  } as const;
}

function shell(rod: boolean) {
  const form = sheet(57, 42);
  for (let i = 0, k = 0; i <= form.rows; i++) {
    const u = i / form.rows,
      dx = 2 * u - 1;
    const r = (rod ? 3.06 : 2.52) * Math.sqrt(Math.max(0.0001, 1 - dx ** (rod ? 6 : 2)));
    for (let j = 0; j <= form.columns; j++, k++) {
      const a = (2 * pi * j) / form.columns;
      const d =
        r * (1 + 0.021 * cos(8 * a + 7 * u) + 0.012 * sin(21 * a + 11 * u) + 0.022 * cos(u * 32 + a * 3));
      form.points.setXYZ(
        k,
        dx * (rod ? 8.2 : 2.78),
        d * cos(a) + (rod ? 0.55 : 0.15) * cos(3.14 * dx),
        d * sin(a) + (rod ? 0.29 : 0.086) * sin(5 * dx),
      );
      const c = 0.88 + 0.12 * cos(3 * a + 1.3 * dx) + 0.041 * cos(u * 35);
      form.color.setXYZ(k, c, 0.91 * c, 0.74 * c);
    }
  }
  form.finish();
  return form.g;
}
function passengers(s: Section) {
  const paint = tissue(0x62ded5, "mucosa", 0.34, 4.17, 0.045);
  paint.emissive.set(0x0d443b);
  paint.emissiveIntensity = 0.32;
  const pale = tissue(0xa3dfbf, "mucosa", 0.31, 4.38, 0.032);
  const rod = s.add("passing", new T.Mesh(shell(true), paint));
  const pair = shell(false);
  const linked = [s.add("near", new T.Mesh(pair, pale)), s.add("near", new T.Mesh(pair, pale))];
  const sheath = tissue(0xc8fff2, "fluid", 0.24, 1.86, 0.033);
  sheath.transparent = true;
  sheath.depthWrite = false;
  sheath.opacity = 0.18;
  const layer = tissue(0x698867, "vessel", 0.34, 3.48, 0.062);
  const granule = new T.SphereGeometry(1, 6, 5);
  for (const [j, cell] of linked.entries()) {
    const coat = s.add("near", new T.Mesh(pair, sheath), cell);
    coat.scale.set(1.026, 1.096, 1.113);
    coat.raycast = () => {};
    const flecks = s.add("near", new T.InstancedMesh(granule, layer, 372), cell);
    const dot = new T.Object3D();
    for (let i = 0; i < flecks.count; i++) {
      const k = 481 * j + i;
      const a = noise(k + 137) * 2 * pi,
        x = 2 * noise(k + 412.54) - 1,
        r = 2.48 * Math.sqrt(1 - x * x);
      dot.position.set(2.78 * x, r * cos(a) + 0.15 * cos(pi * x), r * sin(a) + 0.086 * sin(5 * x));
      dot.scale.setScalar(0.056 + noise(k + 119) * 0.064);
      dot.updateMatrix();
      flecks.setMatrixAt(i, dot.matrix);
    }
  }
  const film = tissue(0x64b8ca, "fluid", 0.24, 2.1, 0.018);
  film.transparent = true;
  film.depthWrite = false;
  film.opacity = 0.18;
  const halo = s.add("passing", new T.Mesh(rod.geometry, film), rod);
  halo.scale.set(1.033, 1.08, 1.08);
  halo.raycast = () => {};
  const point = new T.Object3D();
  const grains = s.add(
    "passing",
    new T.InstancedMesh(new T.SphereGeometry(1, 6, 4), tissue(0x358f8d, "vessel", 0.41, 3.32, 0.02), 635),
    rod,
  );
  for (let i = 0; i < grains.count; i++) {
    const x = 2 * noise(291 * i + 3.54) - 1,
      a = 2 * pi * noise(i + 66.91);
    const r = 3.04 * Math.sqrt(1 - x ** 6);
    point.position.set(8.2 * x, r * cos(a) + 0.55 * cos(3.14 * x), r * sin(a) + 0.29 * sin(5 * x));
    point.scale.set(0.09 + 0.064 * noise(i + 45), 0.11, 0.09);
    point.updateMatrix();
    grains.setMatrixAt(i, point.matrix);
  }
  return (t: number) => {
    const p = passingAt(t);
    rod.position.copy(p);
    rod.rotation.set(3.6 * t, 0.48 * sin(5.8 * t + 0.8), -0.64 + 3.52 * t + 0.39 * sin(7 * t));
    const q = nearAt(t);
    for (const [j, m] of linked.entries()) {
      m.position.copy(q);
      m.position.x += 5.02 * (j - 0.5);
      m.position.y += (j - 0.5) * 1.2 * sin(7 * t) + 0.16 * j;
      m.rotation.set(-1.6 * t, 0.3 * cos(t * 6), 0.27 * sin(t * 7));
    }
    return p;
  };
}

export function juiceScene(): InteriorScene {
  const s = diorama();
  const fluid = juiceFlow(s),
    cells = passengers(s),
    food = fragment(s);
  const incoming = incomingJuice(s);
  const follow = v3(),
    lining = exposedLining(s);
  // Keep the moving film and the cut wall lit when riding the pair.
  // Food and the upper drifter still recede behind this selection.
  const surface = new Set<T.Material>();
  s.group.traverse((m) => {
    if (m instanceof T.Mesh && ["gel", "juice", "lining"].includes(m.name)) surface.add(m.material);
  });
  const seam = new Set(surface);
  s.group.traverse((m) => {
    if (m instanceof T.Mesh && m.name === "crumb") seam.add(m.material);
  });
  const key = new T.PointLight(0xffc78d, 2100, 164, 1.84);
  key.position.set(-27, 38, 10);
  s.group.add(key);
  // Keep the directional lights aimed at the specimen as the cut comes into view.
  for (const lamp of s.group.children) {
    if (lamp instanceof T.DirectionalLight) lamp.target = s.group;
    if (lamp instanceof T.Light && lamp !== key) lamp.intensity *= 0.78;
  }
  let inspectCells = false;
  let release: ReturnType<typeof mucinRelease> | undefined;
  return {
    ...s,
    follow,
    visibleCell: lining.nearest,
    pick(ray) {
      if (release?.group.visible) {
        const h = s.hits(ray).find((h) => h.object.parent === release!.group);
        if (!h) return;
        if (h.object.name === "packet" || h.object.name === "strands") {
          return h.point.y > follow.y ? "strands" : "packet";
        }
        return h.object.name;
      }
      const hit = s.firstHit(ray);
      if (!hit) return;
      const n = inspectCells ? surfaceHit(hit) : 0;
      return n ? "surface-cell-" + n : hit.object.name;
    },
    update(f, dt, breath, target, opening, t = 0.39, _, study) {
      const replay = t;
      if (study?.mucin) {
        t = study.mucin.at;
        release ??= mucinRelease(s);
      }
      release?.show(!!study?.mucin);
      const low = !!study?.blocked,
        byGel = !!study?.byGel,
        withFood = s.group.userData.zone === "with-flake",
        withPair = s.group.userData.zone === "with-pair";
      inspectCells = byGel;
      const selected = byGel ? juiceCell(target) : 0;
      if (byGel) opening = 1;
      const state = gastricState(f);
      s.focus(
        selected ? "picked-surface-cell" : target,
        withFood && target === "flake" ? seam : withPair && target === "near" ? surface : undefined,
      );
      const show = smooth(0, 1, opening),
        edge = 18 + (withPair ? 51 : 147) * (1 - opening) ** 3;
      s.group.position.set(0, show * 24, -show * 9);
      fluid.draw(t, state, edge, nearAt(t));
      incoming(t, opening, byGel || withPair);
      lining(t, edge, opening > 0, low, byGel || withPair, selected);
      const drifter = cells(t),
        piece = food(state, t);
      if (release && study?.mucin) {
        lining.releaseSite(study.mucin.cell, edge, release.group.position);
        release.draw(replay);
        follow.copy(release.group.position).add(s.group.position);
      } else if (byGel) {
        // Follow acid uses the wall as the reference. Keep the cell fixed
        // while juice moves overhead. Follow pair still rides the passengers.
        follow.set(-7, -6.4, 5);
      } else if (withPair) {
        follow.copy(nearAt(t)).add(s.group.position);
        follow.y -= pairWindow(opening, 1).below;
      } else if (withFood && piece) {
        // Keep both matching faces in the film. Widen from their
        // actual separation rather than the time on the replay.
        const core = food.core.position;
        follow.copy(piece).lerp(core, 0.51).add(s.group.position);
        s.group.userData.tearSpan = 19 + 1.1 * core.distanceTo(piece);
      } else {
        follow.copy(drifter).add(s.group.position);
        s.group.userData.tearSpan = 0;
      }
    },
    dispose() {
      fluid.dispose();
      s.dispose();
    },
  };
}

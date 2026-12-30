import * as T from "three";
import {
  diorama,
  tissue,
  sat,
  cos,
  sin,
  pi,
  noise,
  smooth,
  min,
  sheet,
  v3,
  type InteriorScene,
} from "./tissue";
import { channel, scatter, smallBall, spot, type Section } from "./cells";
import { protein } from "./muscleProteins";
import { recruitment, glucoseSamples, sampleAtSite, fibreTurn, fibrePhase } from "./recruitment";
import { sites, granules } from "./glycogen";
import type { Frame } from "./model";

export const surface = (x: number) => 10 + 1.35 * cos(0.067 * x) + 0.51 * sin(x * 0.16);
export const vessel = (u: number) =>
  v3((u - 0.5) * 220, 36 + 2.8 * sin(7.3 * u) + 0.9 * cos(21 * u), 6 + 0.72 * sin(11 * u));
// Connective tissue between the endothelium and the outer muscle surface.
function matrix(scene: Section, arrival: boolean) {
  const paint = tissue(arrival ? 0x3a293a : 0x793b45, "mucosa", 0.49, 4);
  const web = sheet(126, 22);
  for (let i = 0; i <= web.rows; i++) {
    const u = i / web.rows,
      p = vessel(u),
      low = surface(p.x);
    for (let j = 0; j <= web.columns; j++) {
      const v = j / web.columns,
        k = i * (web.columns + 1) + j;
      const shade = 0.33 + 0.39 * sin(v * pi) + 0.15 * cos(19 * u + v * 2);
      web.points.setXYZ(
        k,
        p.x,
        low - 9 + (p.y - low + (arrival ? 13 : 5)) * v,
        -5.8 + 1.32 * cos(9 * u + v) + 0.16 * sin(61 * u + 8 * v),
      );
      web.color.setXYZ(k, shade, shade * 0.84, shade * 0.86);
    }
  }
  web.finish();
  scene.add("tissue", new T.Mesh(web.g, paint));
  const collagen = tissue(arrival ? 0x73566c : 0xa65f5f, "vessel", 0.52, 3);
  for (let j = 0; j < 12; j++) {
    const arc = new T.CatmullRomCurve3(
      Array.from({ length: 74 }, (_, i) => {
        const u = i / 73,
          p = vessel(u),
          low = surface(p.x);
        return v3(
          p.x,
          low +
            (p.y - low - (arrival ? 1 : 10)) * noise(j + 31) +
            1.93 * sin(28 * u + 9 * j) +
            0.56 * sin(112 * u + 5 * j),
          -2 + 0.85 * cos(17 * u + j),
        );
      }),
    );
    scene.add("tissue", new T.Mesh(new T.TubeGeometry(arc, 167, 0.13 + 0.32 * noise(j + 67), 5), collagen));
  }
}
export function fibre(scene: Section, arrival = false) {
  matrix(scene, arrival);

  const strandPaint = tissue(0xbd5448, "muscle", 0.46, 1.7, 0.18);
  const organelles = scatter(
    scene,
    "tissue",
    new T.SphereGeometry(1, 14, 8),
    tissue(0xc77751, "vessel", 0.43, 8),
    36,
  );
  const folds = scatter(
    scene,
    "tissue",
    new T.TorusGeometry(1, 0.16, 5, 9),
    tissue(0x9d4e39, "vessel"),
    36 * 5,
  );
  for (let j = 0; j < 10; j++) {
    const strip = sheet(336, 15);
    for (let i = 0; i <= strip.rows; i++) {
      const u = i / strip.rows,
        x = (u - 0.5) * 220,
        warp = 2.7 * sin(7 * u + j * 0.19) + sin(17 * u + 0.36 * j);
      const y = surface(x) - 5.6 - 6.53 * j + warp * 0.2 * j;
      const phase = 2 * pi * 20 * u + 0.33 * warp + 0.38 * cos(j * 0.6);
      const dark = 0.07 * cos(phase * 2) - 0.1 * cos(phase * 3) - 0.19 * cos(phase);
      for (let k = 0; k <= strip.columns; k++) {
        const a = pi * ((1.41 * k) / strip.columns - 0.205),
          idx = i * (strip.columns + 1) + k;
        const r = 3.51 + 0.16 * sin(phase * 2) + 0.22 * cos(26 * u + 22 * j) + 0.1 * sin(105 * u + 3 * j);
        const z = 0.64 + 1.1 * cos(21 * u + j * 0.55) + r * sin(a);
        strip.points.setXYZ(idx, x, y + r * cos(a), z);
        const lum = (0.6 + dark + 0.095 * noise(i * 51 + j)) * (0.67 + 0.29 * sin(a)) * (1.03 - 0.023 * j);
        strip.color.setXYZ(idx, lum, lum * 0.88, lum * 0.86);
      }
    }
    strip.finish();
    scene.add("tissue", new T.Mesh(strip.g, strandPaint));
  }
  for (let i = 0; i < 36; i++) {
    const x = 202 * (noise(i * 13 + 41) - 0.5),
      y = surface(x) - 10.3 - 6.63 * (i % 8);
    const z = 4 + cos(i + 5),
      a = 0.12 * sin(i * 43);
    organelles.put(x, y, z, 5.38, 1.58, 1.52, a);
    for (let j = -2; j <= 2; j++) {
      const d = (j + 0.1 * sin(i + j)) * 1.37;
      folds.put(
        x + d,
        y + d * sin(a),
        z,
        0.94,
        1.53 - 0.082 * j * j,
        1.6,
        a,
        0.06,
        0.5 * pi + 0.15 * sin(i * 3.1 + j),
      );
    }
  }
  organelles.end();
  folds.end();
  const film = sheet(160, 29);
  for (let i = 0; i <= film.rows; i++) {
    const x = 220 * (i / film.rows - 0.5);
    for (let j = 0; j <= film.columns; j++) {
      const k = i * (film.columns + 1) + j,
        t = j / film.columns;
      const shade = 0.51 + 0.34 * t + 0.07 * sin(x + 0.7 * t);
      film.points.setXYZ(k, x, surface(x) - 2.1 + 1.9 * sin(t * pi), -12 + 19 * t);
      film.color.setXYZ(k, shade, shade * 0.77, shade * 0.72);
    }
  }
  film.finish();
  scene.add("tissue", new T.Mesh(film.g, tissue(0xde8970, "mucosa", 0.46, 1.6)));
  // The two leaflets turn over the cut edge of the sarcolemma.
  const rim = scatter(scene, "tissue", smallBall(), tissue(0xe09870, "vessel"), 2 * 145);
  for (const side of [-1, 1]) {
    const arc = new T.CatmullRomCurve3(
      Array.from({ length: 100 }, (_, i) => {
        const x = 220 * (i / 99 - 0.5);
        return v3(x, surface(x) + side * 0.81, 7.45);
      }),
    );
    scene.add("tissue", new T.Mesh(new T.TubeGeometry(arc, 154, 0.91, 9), tissue(0xb4685c, "vessel")));
    for (let i = 0; i < 145; i++) {
      const x = 219 * (i / 144 - 0.5);
      rim.put(x, surface(x) + side * 1.18, 7.94, 0.82, 0.95, 0.88);
    }
  }
  rim.end();
}
const openings = [2, 1, 3, 0, 4, 3, 1, 2, 4, 0].map((index, i) => {
  const p = sites[index],
    side = (i < 5 ? 1 : -1) * (index % 2 ? -1 : 1);
  return { x: p.x + side * (8.9 + sin(54 * i)), p };
});
export function carrierSite(i: number) {
  const { x } = openings[i];
  return v3(x, surface(x), 8.8);
}
export function muscleFuelScene(): InteriorScene {
  const scene = diorama();
  const { group, focus, dispose } = scene;
  group.rotation.set(0.13, -0.075, 0.033);
  const blood = channel(scene, "blood", vessel, 13, 18, true);
  fibre(scene);
  const fill = granules(scene);
  const purple = spot(0xad79ff, 0.34);
  purple.side = T.DoubleSide;
  const carrier = protein("glut", true);
  const sugar = new T.TorusGeometry(1, 0.37, 6, 6);
  const source = scatter(scene, "glucose", sugar, spot(0xffcb4b, 0.5), 96);
  // A stable identity lets a tap on the protein or its cargo select one
  // pair without also highlighting every other copy of that protein.
  const entries = glucoseSamples.map(({ index: i, id }) => {
    const gate = scene.add("action", new T.Mesh(carrier, i === 0 ? purple : purple.clone()));
    gate.position.copy(carrierSite(i));
    gate.scale.set(1.39, 1.28, 1.39);
    gate.rotation.set(0.07 * sin(i), i * 1.17, 0.05 * cos(i * 7), "ZYX");
    const ring = scene.add("glucose", new T.Mesh(sugar, spot(0xffdf61, 0.72)));
    gate.userData.sample = ring.userData.sample = id;
    return { gate, ring, id, paints: new Set([gate.material, ring.material]) };
  });
  function pick(ray: T.Raycaster) {
    const hit = scene.firstHit(ray);
    if (!entries[0].ring.visible) return hit?.object.name;
    const exact = entries.find((e) => hit?.object === e.gate || hit?.object === e.ring);
    if (exact) return exact.id;
    // The water-filled centre of a carrier is a hole. Count a ray down
    // that pore as a hit on its rim unless nearer tissue hides the site.
    const centre = v3();
    let nearest = hit?.distance ?? Infinity;
    let picked = hit?.object.name;
    for (const entry of entries) {
      for (const part of [entry.gate, entry.ring]) {
        if (!part.visible || part.scale.x < 0.45) continue;
        part.getWorldPosition(centre);
        const distance = ray.ray.origin.distanceTo(centre);
        const radius = part === entry.gate ? 3.15 : part.scale.x * 1.37;
        if (distance - radius > nearest || ray.ray.distanceSqToPoint(centre) > radius * radius) continue;
        nearest = distance - radius;
        picked = entry.id;
      }
    }
    return picked;
  }
  const phases = glucoseSamples.map(() => 0);
  group.userData.fibrePhases = phases;
  let lastArrival: import("./depth").Study["fibreArrival"];
  let elapsed = 0,
    flow = 0,
    prev: Frame | undefined,
    lastStore: import("./depth").Study["pairedStore"];
  const update: InteriorScene["update"] = (f, dt, _breath, target, _cut, _elapsed, _delayed, study) => {
    const sample = sampleAtSite(target);
    focus(target, sample ? entries[sample.index].paints : undefined);
    const arrival = study?.fibreArrival;
    const changedRoute = arrival?.index !== lastArrival?.index || arrival?.phase !== lastArrival?.phase;
    lastArrival = arrival;
    const store = study?.pairedStore;
    const changed =
      prev !== f ||
      store?.oneGranule !== lastStore?.oneGranule ||
      store?.sharedGrams !== lastStore?.sharedGrams;
    if (!dt && !changed && !changedRoute) return;
    if (changed) fill(f, store);
    lastStore = store;
    prev = f;
    elapsed += dt;
    flow += dt * (0.063 + 0.19 * sat(f.muscleFlow / 10));
    blood(flow);
    // Match the supplying blood sample on the whole-body map.
    const supply = Math.round(92 * sat(f.taggedMuscle / 110));
    for (let i = 0; i < supply; i++) {
      const u = (noise(i * 14 + 31) + flow) % 1;
      const p = vessel(u),
        r = (1.07 + 0.45 * noise(10 + i)) * sat(44 * min(u, 1 - u));
      source.put(
        p.x,
        p.y + 9.25 * cos(i * 24.1 + 4 * u),
        p.z + 4.5 + 1.21 * cos(i * 21 + u * 14),
        r,
        r,
        r,
        18 * u + i,
        0.36 * sin(i + 13 * u),
        0.56 * cos(7 * u + i * 17),
      );
    }
    const { recruited, sugar: cross } = recruitment(f, 1);
    for (let i = 0; i < entries.length; i++) {
      const { gate, ring } = entries[i];
      gate.visible = i < recruited;
      ring.visible = cross;
      if (!cross) continue;
      const { x, p } = openings[i],
        y = surface(x);
      // On the initial held frame the sixth sample has just reached the
      // inside in the usual example. None starts in the fade between passes.
      const startAt =
        arrival?.index === i
          ? fibreTurn(i, arrival.phase)
          : i === 5
            ? 0.625
            : 0.12 + 0.66 * noise(13 + 21 * i);
      const t = (elapsed * 0.31 + startAt) % 1;
      phases[i] = fibrePhase(i, t);
      // Each visible glucose ring is aligned with an inserted transporter.
      // The handoff to glycogen compresses several intracellular steps.
      const approach = smooth(0, 0.4, t),
        through = gate.visible ? smooth(0.4, 0.59, t) : 0,
        inside = gate.visible ? smooth(0.59, 1, t) : 0;
      const start = vessel(x / 220 + 0.5);
      const dx = p.x - x;
      const dstX = p.x - 0.65 * dx;
      // With no extra carrier, this particular sample stays in the
      // space outside the fibre and drifts away along the surface.
      const away = gate.visible ? 0 : smooth(0.51, 1, t);
      const a = x - 9 * (1 - approach) + inside * (dstX - x) + 1.9 * sin(inside * 2 * pi) + away * 6;
      const b =
        y + 4 + (start.y - 9 - y - 4) * (1 - approach) - 8 * through + inside * (p.y + 6 - y + 4) + 3 * away;
      ring.position.set(a, b, 11.54 + 1.04 * sin(pi * t));
      ring.scale.setScalar(1.55 * smooth(0, 0.09, t) * (1 - smooth(0.84, 1, t)));
      ring.rotation.set(0.32 * cos(i + 13 * t), 0.56 * cos(i + 8 * t), t * 6 + i, "ZYX");
    }
    source.end();
  };
  return { group, update, pick, dispose };
}

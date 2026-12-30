import * as T from "three";
import { chamber, regionAt, diameterFraction } from "../simulation/smallAirway";
import { v3, smooth, sin, cos, pi, sheet, tissue, diorama, type InteriorScene } from "./tissue";
import { type Section, scatter, spot } from "./cells";
import { air, lining, fleck, filmTravel, filmHeight, type Surface, type Inside } from "./clearance";
import { passageEye } from "./insideBend";
import { airwayLining, airwayFilm } from "./airwayLining";
import { filmProfile } from "./filmProfile";
import { fleckId } from "./airwayStudy";
import { respiratoryFork } from "./respiratoryFork";

const point: Surface = (u, a, r, p) =>
  p.set(-72 + 111 * u, 1.5 * sin(6 * u) + r * sin(a), 1.3 * cos(5.2 * u) - r * cos(a));
export function lumen(u: number, a: number, tight: number) {
  const d = diameterFraction(u, tight);
  const fold = cos(10 * a + 0.37 * sin(a * 3 + u * 6) + 0.37 * cos(9 * u)) + 0.34 * sin(6 * a - 4 * u);
  const relief = 0.95 + 0.32 * sin(14 * u - a) + 1.7 * (1 - d);
  return 20 * d + relief * fold + 0.24 * cos(a * 17 - u * 19);
}
export function outer(u: number, a: number, tight: number) {
  const d = diameterFraction(u, tight);
  return 27.8 - 12.6 * (1 - d) + 0.32 * cos(a * 8 + u * 15) + 0.52 * cos(5 * u - a * 3);
}

function walls(scene: Section) {
  const axis = v3();
  const { mat: inner, cue } = airwayLining();

  const { film, slide } = airwayFilm();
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
  // Let the illustrative film and the enlarged cilia recede before
  // the transition to the daughter airways.
  film.vertexColors = true;
  const veil = new T.BufferAttribute(new Float32Array(gel.points.count * 4).fill(1), 4);
  for (let i = 0; i <= gel.rows; i++) {
    for (let j = 0; j <= gel.columns; j++) {
      veil.setW(i * (gel.columns + 1) + j, 1 - smooth(0.81, 0.996, i / gel.rows + 0.022 * cos(j * 0.22)));
    }
  }
  gel.g.setAttribute("color", veil);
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
  const uv = surface.g.getAttribute("uv");
  return (
    arc: number,
    narrow: number,
    r: Inside,
    time: number,
    target: string,
    changed: boolean,
    air: { fill: number; flow: number },
  ) => {
    cue(air.fill, arc === pi && (!target || target === "stream") ? air.flow : 0);
    inner.roughness = arc === pi ? 0.49 : 0.39;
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
            if (g === surface) uv.setY(idx, 0.5 + a / (2 * pi));
            g.points.setXYZ(idx, axis.x, axis.y, axis.z);
            g.color.setXYZ(idx, factor, factor * 0.88, factor * 0.94);
          }
        }
        g.finish();
      }
      uv.needsUpdate = true;
      for (const { grid, idx, mesh } of edges) {
        mesh.visible = idx !== 3 && (idx >= 2 || arc < pi);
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
      wall.visible = floor.visible = true;
    }
    slide(time);
    for (let i = 0; i <= gel.rows; i++) {
      const u = i / gel.rows;
      for (let j = 0; j <= gel.columns; j++) {
        const a = arc * ((j / gel.columns) * 2 - 1);
        point(u, a, r(u, a) - filmHeight(u, a, time), axis);
        gel.points.setXYZ(i * (gel.columns + 1) + j, axis.x, axis.y, axis.z);
      }
    }
    gel.finish();
    // A hair needs a visible root even while the wall is translucent.
    if (target === "mucus" || target === "cilia") {
      inner.opacity = 0.75;
      inner.depthWrite = true;
      inner.color.setHex(0xa5574d);
    } else if (arc === pi && (target === "upper" || target === "lower" || target === "sacs")) {
      // Keep the view enclosed when isolating a daughter from inside.
      inner.opacity = 0.78;
      inner.depthWrite = true;
      inner.color.setHex(0x9b625c);
    } else inner.color.setHex(0xc57565);
    if (target && target !== "muscle") (elastin.mesh.material as T.Material).opacity = 0.042;
    film.opacity =
      target === "mucus" ? 0.31 : target === "cilia" ? 0.13 : target ? 0.052 : arc === pi ? 0.09 : 0.184;
  };
}

// The viewing path lies on the axis of this sample. Stop before
// the divider so that both daughter airways stay within reach.
export function bronchioleEye(progress: number, out = v3()) {
  return point(0.046 + 0.62 * progress, 0, 0, out);
}

export function bronchioleScene(): InteriorScene {
  const eye = v3(),
    ahead = v3(),
    aim = v3(),
    up = v3(0, 1, 0),
    sight = new T.Matrix4();
  const scene = diorama();
  const structure = walls(scene),
    clear = lining(scene, point),
    split = respiratoryFork(scene, point, lumen, outer),
    flow = air(scene, point, split.trace);
  let prior = -1;
  const { group, focus, dispose } = scene;
  const eyeLight = new T.PointLight(0xffe1cb, 0, 145, 2);
  const passage = new T.Group(),
    lighting = new T.Group();
  for (const part of [...group.children]) if (part instanceof T.Light) lighting.add(part);
  passage.add(...group.children);
  group.add(passage, lighting, eyeLight);
  let section: ReturnType<typeof filmProfile> | undefined;
  return {
    group,
    pick(ray) {
      if (section?.group.visible) return section.pick(ray);
      const hits = scene.hits(ray);
      const hit = hits[0];
      const part = hit?.object;
      // A passing ribbon should never steal a branch selection. Air
      // stays selectable from the parent lumen and from the Air control.
      if (part?.name === "stream") {
        const behind = hits.find((h) => h.object.name !== "stream");
        if (behind?.object.userData.fork) return behind.object.userData.fork;
      }
      if (part?.name === "mucus") {
        const grain = part.userData.grain ?? (hit?.instanceId ?? -1) + 1;
        if (grain) return "dust-" + grain;
      }
      return part?.userData.fork ?? part?.name;
    },
    dispose() {
      dispose();
      section?.dispose();
    },
    update(f, _dt, _breath, target, progress, _elapsed, _late, study, cycle) {
      const unit = study?.branch ?? chamber(f.breaths, 0),
        narrow = unit.narrow;
      const arc = study?.lumen ? pi : pi * 0.536;
      const time = cycle?.phase ?? 0.22;
      const current = regionAt(unit, time);
      const beat = study?.blocked ? (study.ciliaAt ?? 0) : time;
      const travel = filmTravel(beat);
      const chosen = fleckId(target);
      const patch = chosen ? "mucus" : target;
      const r: Inside = (u, a) => lumen(u, a, narrow);
      passage.visible = lighting.visible = !study?.filmAt;
      lighting.position.set(0, 0, 0);
      eyeLight.intensity = study?.lumen && !study.filmAt ? 1350 : 0;
      if (study?.filmAt) {
        group.rotation.set(0, 0, 0);
        group.position.set(0, 0, 0);
        if (!section) {
          section = filmProfile(point);
          group.add(section.group);
        }
        section.group.visible = true;
        section.update(study.filmAt, beat, arc, r, patch, chosen, narrow);
        return;
      }
      if (section) section.group.visible = false;
      const key = narrow + (study?.lumen ? 100 : 0);
      if (key !== prior) focus("");
      focus(patch, split.select(patch));
      split.update(current.fill, f.tidal, !!study?.lumen, patch, current.flow);
      group.rotation.set(0, study?.lumen ? pi * 0.5 : 0, 0);
      if (study?.lumen) {
        const ride = study.through;
        const run = ride ? ride.at / 100 : 0;
        // Stay on the airway axis through its narrowest part. Only
        // start to turn when the dividing ridge is in front of us.
        const distance = (2 - progress) * run;
        bronchioleEye(Math.min(1, progress + distance), eye);
        ahead.set(1, 0, 0);
        const bend = Math.max(0, distance + progress - 1);
        if (ride && bend > 0) {
          split.approach(ride.arm, eye, ahead, bend);
          sight.lookAt(eye, aim.copy(ahead).add(eye), up);
          group.quaternion.setFromRotationMatrix(sight).invert();
          eyeLight.intensity = 1350 - 1320 * smooth(0.2, 0.84, bend);
          lighting.position.copy(eye).multiplyScalar(smooth(0.17, 0.71, bend));
        }
        eyeLight.position.copy(eye).addScaledVector(ahead, -7);
        group.position.copy(eye).applyQuaternion(group.quaternion).negate().z += passageEye.radius;
      } else if (study?.ridingDust) {
        const particle = fleck(study.ridingDust, travel, arc);
        const u = Math.max(0.07, Math.min(0.87, particle.u)),
          a = particle.a;
        group.rotation.x = -a;
        point(u, a, r(u, a) - filmHeight(u, a, travel), eye);
        group.position.copy(eye.applyEuler(group.rotation)).negate();
      } else group.position.set(0, 0, 0);
      structure(arc, narrow, r, travel, patch, key !== prior, current);
      prior = key;
      clear(beat, arc, r, patch, chosen, !!study?.atLining);
      // A close-up sits at the film. Air cues nearer the camera would
      // cover the tips, except when the visitor asks to see the air itself.
      flow(
        current.fill,
        study?.atLining && target !== "stream" ? 0 : current.flow,
        r,
        !!study?.lumen,
        target,
      );
    },
  };
}

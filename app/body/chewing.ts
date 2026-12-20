import { chewHit, jawMuscles, salivaPath } from "./cheek";
import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { chewingAt, jaws, type Chewing } from "./jaw";
import { bite } from "./bite";
import { diorama, tissue, noise, sheet, pi, sin, cos, smooth, bump, v3, type InteriorScene } from "./tissue";
import { scatter, type Section } from "./cells";

// Keep the outlet at one point on the cheek and in the cutaway. The
// colored wave reads from gland to mouth. The lumen is enlarged to see it.
function fluid(s: Section, g: T.Group, meshes?: BodyMeshes) {
  const curve = salivaPath(meshes);
  const duct = tissue(0xffffff, "vessel", 0.32, 2.6, 0.038);
  duct.vertexColors = true;
  const pipe = new T.TubeGeometry(curve, 84, 1.25, 17);
  const positions = pipe.getAttribute("position") as T.BufferAttribute;
  const bind = positions.clone();
  const light = new T.BufferAttribute(new Float32Array(3 * pipe.attributes.position.count), 3);
  pipe.setAttribute("color", light);
  const vessel = s.add("saliva", new T.Mesh(pipe, duct), g);
  vessel.userData.reference = "left-parotid-duct";
  // A fold around the duct opening remains when the cheek is cut away.
  const lip = tissue(0xdb7e75, "mucosa", 0.32, 3.54, 0.064);
  lip.vertexColors = false;
  const outlet = curve.getPoint(1);
  const fold = s.add("saliva", new T.Mesh(new T.TorusGeometry(1.17, 1.07, 18, 36), lip), g);
  fold.position.copy(outlet);
  fold.quaternion.setFromUnitVectors(v3(0, 0, 1), curve.getTangent(1));
  fold.scale.set(0.92, 1.24, 1);
  const paint = tissue(0x91cdca, "fluid", 0.127, 3, 0.016);
  paint.transparent = true;
  paint.opacity = 0.71;
  paint.depthWrite = false;
  const stream = sheet(34, 13);
  s.add("saliva", new T.Mesh(stream.g, paint), g);
  const gloss = scatter(s, "saliva", new T.SphereGeometry(1, 14, 10), paint, 110);
  g.add(gloss.mesh);
  return (q: Chewing) => {
    for (let i = 0; i <= 84; i++) {
      const u = i / 84;
      const flow = Math.pow(0.5 + 0.5 * cos((u - q.t * 5.4) * 2 * pi), 5) * (1 - smooth(0.71, 0.86, q.t));
      // The duct lies on the moving cheek. Both ends stay fixed at
      // their gland and outlet, with room for the contracting muscle.
      const arc = smooth(0, 0.27, u) * (1 - smooth(0.66, 0.97, u));
      for (let j = i * 18; j < i * 18 + 18; j++) {
        positions.setX(j, bind.getX(j) + arc * (0.96 + 4.18 * q.pressure + 0.44 * q.lateral));
        light.setXYZ(j, 0.137 + 0.243 * flow, 0.47 + 0.53 * flow, 0.454 + 0.603 * flow);
      }
    }
    light.needsUpdate = true;
    positions.needsUpdate = true;
    pipe.computeBoundingSphere();
    pipe.computeVertexNormals();
    const start = curve.getPoint(1);
    const x = 27.9 + q.lateral - 0.4 * q.progress;
    const y = 1539.4 - 28.3 * q.opening;
    const z = 44.7 - 23 * q.opening + 0.82 * sin(q.t * 26);
    for (let i = 0; i <= stream.rows; i++) {
      const u = i / stream.rows;
      const radius =
        (0.29 + 0.17 * sin(17 * u - q.t * 79) + 0.57 * bump(u / 0.19) + 0.82 * bump((1 - u) / 0.31)) *
        (0.73 + 0.27 * sin(q.t * 25)) *
        (1 - smooth(0.741, 0.848, q.t));
      const sx = start.x + (x - start.x) * u ** 0.72 + 0.24 * sin(u * pi) * sin(q.t * 21 + u * 6);
      const sy = start.y + (y - start.y) * u;
      for (let j = 0; j <= stream.columns; j++) {
        const k = i * (stream.columns + 1) + j;
        const a = (2 * pi * j) / stream.columns;
        stream.points.setXYZ(
          k,
          sx + radius * cos(a),
          sy - 0.34 * radius * cos(a),
          start.z + (z - start.z) * u + radius * sin(a),
        );
      }
    }
    stream.finish();
    for (let j = 0; j < 87; j++) {
      const t = (noise(j) + q.t * (1 + noise(j + 0.38))) % 1;
      const r = 0.16 + 0.35 * noise(j + 0.72) ** 3;
      const visible = r * (1 - q.collect) * q.wet * sin(t * pi);
      if (visible < 0.04) continue;
      gloss.put(
        x + 0.6 * cos(t * 7 + j) - 1.96 * t,
        y + 0.4 * cos(j) - 1.48 * t,
        z + 9.74 * t + 1.07 * sin(j),
        visible,
        visible,
        visible * 2,
      );
    }
    gloss.end();
  };
}

export function chewingScene(meshes?: BodyMeshes): InteriorScene {
  const s = diorama(),
    group = new T.Group();
  s.group.add(group);
  group.position.set(-16, -1535, -43);
  const mouth = jaws(s, group, meshes),
    fragments = bite(s, group, mouth.gap, mouth.tongueAt),
    wet = fluid(s, group, meshes),
    muscles = jawMuscles(s, group, meshes);
  let old = -1;
  return {
    group: s.group,
    pick: (ray) => chewHit(ray, group),
    dispose: s.dispose,
    update(_f, _dt, _phase, target, _opening, at = 0.09, _beat, study) {
      const q = chewingAt(at);
      muscles(q, !!study?.cheek);
      if (at !== old) {
        mouth.update(q);
        fragments(q);
        wet(q);
        old = at;
      }
      s.focus(target);
      mouth.reveal(study?.cheek ? 0 : at, target, study?.lumen);
    },
  };
}

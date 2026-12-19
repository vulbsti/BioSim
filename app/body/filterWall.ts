import * as T from "three";
import { diorama, noise, v3, tissue, smooth, sheet, pi, sin, cos, type InteriorScene } from "./tissue";
import { along, arc, glomerularLining, origin } from "./glomerularLining";
import { disc, scatter, type Section } from "./cells";

// The diameter of the pores and the thickness of each layer are enlarged
// independently. The rate only changes the cross-section of the water cue.
export function filtrationWidth(rate: number) {
  return Math.sqrt(Math.max(0, Math.min(1.44, rate / 120)));
}
export function atPore(t: number, x = 0) {
  const a = arc / 2;
  if (t <= 0.22) {
    const p = along(x, a, -0.42 - 4.2 * (1 - t / 0.22));
    p.x -= 4.9 * (1 - t / 0.22) ** 2;
    return p;
  }
  if (t <= 0.76) {
    const d =
      t <= 0.385
        ? -0.42 + (1.46 * (t - 0.22)) / 0.165
        : t <= 0.565
          ? 1.04 + (1.39 * (t - 0.385)) / 0.18
          : 2.43 + (3.12 * (t - 0.565)) / 0.195;
    return along(x + 0.069 * sin((t - 0.22) * 28), a + 0.009 * sin(t * 32), d);
  }
  const p = (t - 0.76) / 0.24;
  const u = along(x, a, 5.55 + 4.45 * (1 - (1 - p) ** 2));
  u.x += Math.min(13, 43 - x) * p * p;
  u.z += 0.9 * p * p;
  return u;
}

function redCells(scene: Section) {
  const material = tissue(0xa41423, "vessel", 0.34, 2.4, 0.068);
  const cells = scatter(scene, "blood", disc(54), material, 14);
  return (t: number) => {
    for (let i = 0; i < 5; i++) {
      const x = (((i + t) % 5) - 2.5) * 16.4;
      const size = (6.62 + 0.52 * sin(0.143 * x)) * smooth(41, 33, Math.abs(x));
      cells.put(
        x,
        origin(x) + 0.04 + 1.14 * sin(0.167 * x),
        1.35 + 1.09 * sin(0.16 * x),
        size,
        size * 0.84,
        size * (1 + 0.08 * cos(0.13 * x)),
        0.21 + 0.75 * sin(0.112 * x),
        1.18 + 0.81 * cos(0.16 * x),
        0.52 * cos(0.13 * x),
      );
    }
    for (let i = 0; i < 5; i++) {
      const x = (((i + t + 0.5) % 5) - 2.5) * 16.4;
      const size = (3.57 + 0.39 * cos(0.177 * x)) * smooth(41, 34, Math.abs(x));
      cells.put(
        x,
        origin(x) + 7.21 + 0.49 * cos(x * 0.25),
        -5.6,
        size,
        size * 0.93,
        size,
        0.48 * sin(0.18 * x),
        0.53 + 0.68 * cos(0.23 * x),
      );
    }
    cells.end();
  };
}

function water(scene: Section) {
  const film = sheet(104, 24);
  const tint = tissue(0x307383, "fluid", 0.22, 0.46);
  tint.opacity = 0.53;
  tint.transparent = true;
  tint.depthWrite = false;
  const pool = scene.add("water", new T.Mesh(film.g, tint));
  const tracks = [-36, -24, -20, -8, 0, 12, 24, 32].map((x, i) => {
    const core = x === 0;
    const geom = sheet(50, 10);
    const mat = tissue(core ? 0x95efff : 0x46b3ca, "edge", 0.21, 0.45);
    mat.emissive.setHex(core ? 0x2db8ca : 0x176581);
    mat.emissiveIntensity = core ? 0.37 : 0.11;
    mat.transparent = true;
    mat.opacity = core ? 0.82 : 0.56;
    mat.depthWrite = false;
    mat.side = T.FrontSide;
    scene.add("water", new T.Mesh(geom.g, mat));
    const path = Array.from({ length: 51 }, (_, j) => {
      const s = j / 50;
      const pos = atPore(s, x);
      const tangent = atPore(Math.min(s + 0.001, 1), x)
        .sub(atPore(Math.max(0, s - 0.001), x))
        .normalize();
      const side = tangent
        .clone()
        .cross(v3(0, 0, 1))
        .normalize();
      return { pos, side, front: side.clone().cross(tangent) };
    });
    return { core, geom, path, lag: core ? 0 : noise(4350 + i) };
  });
  let oldPhase = -1,
    lastRate = -1;
  return (t: number, rate: number) => {
    if (t === oldPhase && lastRate === rate) return;
    oldPhase = t;
    lastRate = rate;
    const width = filtrationWidth(rate);
    pool.visible = width > 0;
    for (let i = 0; i <= film.rows; i++) {
      const x = -45 + (90 * i) / film.rows;
      const end = along(x, arc / 2, 10);
      for (let j = 0; j <= film.columns; j++) {
        const v = j / film.columns,
          z = 18 * v - 12;
        const q = i * (film.columns + 1) + j;
        const y =
          end.y -
          0.5 +
          width *
            (0.58 * cos(2 * pi * t - x * 0.39 + 0.18 * z) +
              0.21 * sin(x * 1.2 - z + 2 * pi * t) +
              0.21 * cos(0.75 * z)) -
          0.009 * z * z;
        film.points.setXYZ(q, x, y, z);
      }
    }
    film.finish();
    for (const { core, geom, path, lag } of tracks) {
      const phase = (t + lag) % 1;
      for (let i = 0; i <= geom.rows; i++) {
        const u = i / geom.rows;
        const { pos, side, front } = path[i];
        const arrival = 1 - smooth(0.012, core ? 0.23 : 0.16, Math.abs(phase - u));
        const flare = smooth(0.78, 0.99, u) + 1 - smooth(0.04, 0.27, u);
        const radius =
          width *
          (core ? 0.66 : 0.34) *
          (core ? 0.33 + 0.79 * arrival : 0.13 + 0.98 * arrival) *
          (1 + 0.84 * flare) *
          smooth(0, 0.09, u) *
          smooth(1, 0.86, u);
        for (let j = 0; j <= geom.columns; j++) {
          const angle = (j * 2 * pi) / geom.columns;
          const k = i * (geom.columns + 1) + j;
          const r = radius * (1 + 0.086 * sin(3 * angle + 27 * u + pi * 2 * t)),
            a = r * cos(angle),
            b = r * sin(angle);
          geom.points.setXYZ(
            k,
            pos.x + a * side.x + b * front.x,
            pos.y + a * side.y + b * front.y,
            pos.z + a * side.z + b * front.z,
          );
          geom.color.setXYZ(k, 0.25 + arrival, 0.4 + 1.18 * arrival, 0.6 + 0.74 * arrival);
        }
      }
      geom.finish();
    }
  };
}
export function filterScene(): InteriorScene {
  const scene = diorama(),
    { clip: blade, open } = glomerularLining(scene);
  const cells = redCells(scene),
    cross = water(scene);
  const lamp = new T.PointLight(0xffc0ad, 340, 71, 1.8);
  lamp.position.set(-12, 9, 18);
  for (const c of scene.group.children) if (c instanceof T.Light) c.intensity *= 0.73;
  scene.group.add(lamp);
  const parts = scene.group.children.filter(
    (c): c is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => c instanceof T.Mesh,
  );
  return {
    ...scene,
    pick(ray) {
      return ray
        .intersectObjects(
          parts.filter((m) => m.visible),
          false,
        )
        .find(
          ({ object, point }) =>
            !(object as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material.clippingPlanes ||
            blade.distanceToPoint(point) >= 0,
        )?.object.name;
    },
    update(f, _dt, _breath, target, opening, t = 0.49) {
      open(opening);
      scene.focus(target);
      // Several semitransparent layers surround the same slit. Keep their
      // combined opacity low enough to follow the stream through the wall.
      if (target)
        for (const m of parts)
          if (m.name !== target) m.material.opacity = Math.min(m.material.opacity, 0.041);
      cells(t);
      cross(t, f.gfr);
    },
  };
}

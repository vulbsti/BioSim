import * as T from "three";
import { constituents } from "./filtrationCargo";
import { diorama, noise, v3, tissue, smooth, sheet, pi, sin, cos, type InteriorScene } from "./tissue";
import { along, arc, glomerularLining, origin } from "./glomerularLining";
import { disc, scatter, type Section } from "./cells";
import { capsularSpace } from "./capsularSpace";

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
  const cup = capsularSpace(scene);
  // Dye marks a small parcel of fluid. A broader front leaving the
  // slit spreads into the liquid already moving along the capsule.
  const tracks = [-36, -32, -28, -24, -20, -16, -12, -8, -4, 0, 4, 8, 12, 16, 20, 24, 28, 32, 36].map(
    (x, i) => {
      const core = x === 0;
      const geom = sheet(64, 12);
      const shade = new T.BufferAttribute(new Float32Array(geom.points.count * 4), 4).setUsage(
        T.DynamicDrawUsage,
      );
      geom.g.setAttribute("color", shade);
      const mat = new T.MeshBasicMaterial({
        color: 0xffffff,
        vertexColors: true,
        transparent: true,
        opacity: 1,
        depthWrite: false,
        side: T.FrontSide,
      });
      const marker = scene.add("water", new T.Mesh(geom.g, mat));
      marker.userData.pore = x;
      marker.renderOrder = 4;
      const path = Array.from({ length: geom.rows + 1 }, (_, j) => {
        const s = j / geom.rows;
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
      return { core, marker, shade, geom, path, lag: core || x === -4 ? 0 : noise(4350 + i) };
    },
  );
  let oldPhase = -1,
    lastRate = -1;
  return (t: number, rate: number) => {
    if (t === oldPhase && lastRate === rate) return;
    oldPhase = t;
    lastRate = rate;
    const width = filtrationWidth(rate);
    cup(t, width);
    for (const { core, marker, shade, geom, path, lag } of tracks) {
      marker.visible = width > 0;
      const phase = core ? t : (t + lag) % 1;
      for (let i = 0; i <= geom.rows; i++) {
        const u = i / geom.rows;
        const { pos, side, front } = path[i];
        const arrival = 1 - smooth(0.008, core ? 0.2 : 0.158, Math.abs(phase - u));
        const mouth = 1 - smooth(0.06, 0.27, u),
          out = smooth(0.682, 0.973, u);
        const signal = (core ? 0.138 : 0.008) + arrival * (core ? 0.985 : 0.27);
        const exposed = smooth(0, 0.082, u) * smooth(1, 0.904, u);
        const radius =
          width *
          (core ? 0.55 : 0.29) *
          (core ? 0.55 + 0.51 * arrival : 0.48 + 0.36 * arrival) *
          (1 + 0.55 * mouth + 2.3 * out) *
          Math.sqrt(exposed);
        for (let j = 0; j <= geom.columns; j++) {
          const a = (j * 2 * pi) / geom.columns,
            k = i * (geom.columns + 1) + j;
          const swirl = sin(3 * a + 27 * u + pi * 2 * t);
          const r = radius * (1 + (0.056 + 0.22 * out + 0.13 * mouth) * swirl);
          const px = r * cos(a),
            py = r * sin(a);
          geom.points.setXYZ(
            k,
            pos.x + px * side.x + py * front.x,
            pos.y + px * side.y + py * front.y,
            pos.z + px * side.z + py * front.z,
          );
          const attenuation = (0.57 + 0.43 * cos(3 * a + 4 * u)) * 0.21 + 0.79 * Math.max(0, sin(a)) ** 1.37;
          const streak =
            1 +
            (0.16 * mouth + 0.19 * out + 0.09) *
              sin(18 * a + 54 * u - pi * 8 * t) *
              sin(8 * a - 36 * u + pi * 6 * t);
          shade.setXYZW(
            k,
            0.08 + 0.45 * arrival,
            0.67 + 0.31 * arrival,
            1,
            signal * exposed * attenuation * streak * (1 - 0.27 * out),
          );
        }
      }
      shade.needsUpdate = true;
      geom.finish();
    }
  };
}
export function filterScene(): InteriorScene {
  const scene = diorama(),
    { clip: blade, open } = glomerularLining(scene);
  const cells = redCells(scene),
    cross = water(scene),
    cargo = constituents(scene, atPore);
  const lamp = new T.PointLight(0xffc0ad, 340, 71, 1.8);
  lamp.position.set(-12, 9, 18);
  for (const c of scene.group.children) if (c instanceof T.Light) c.intensity *= 0.73;
  scene.group.add(lamp);
  const parts = scene.group.children.filter(
    (c): c is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => c instanceof T.Mesh,
  );
  const ring = parts.find((o) => o.name === "glucose")!;
  const protein = parts.find((o) => o.name === "albumin")!;
  const follow = v3();
  return {
    ...scene,
    follow,
    pick(ray) {
      const first = ray
        .intersectObjects(
          parts.filter((m) => m.visible && !m.userData.medium),
          false,
        )
        .find(
          ({ object, point }) =>
            !(object as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material.clippingPlanes ||
            blade.distanceToPoint(point) >= 0,
        );
      // A tap in the open centre of the glucose ring should select it
      // through the translucent current. Keep a closed wall opaque to taps.
      if (ring.visible) {
        const p = ring.getWorldPosition(v3());
        const along = p.clone().sub(ray.ray.origin).dot(ray.ray.direction);
        if (ray.ray.distanceSqToPoint(p) < 0.78 ** 2 && (!first || first.distance > along - 0.95))
          return "glucose";
      }
      return (
        first?.object.name ??
        ray.intersectObjects(
          parts.filter((m) => m.visible && m.userData.medium),
          false,
        )[0]?.object.name
      );
    },
    update(f, _dt, _breath, target, opening, t = 0.49, _delayed, study) {
      open(opening);
      scene.focus(target);
      // Several semitransparent layers surround the same slit. Keep their
      // combined opacity low enough to follow the stream through the wall.
      if (target)
        for (const m of parts)
          if (m.name !== target)
            m.material.opacity = Math.min(
              m.material.opacity,
              m.name === "capsule" || (target === "water" && m.name === "feet") ? 0.095 : 0.041,
            );
      cells(t);
      cross(t, f.gfr);
      cargo(t, f.filteredGlucose, target);
      follow.copy(study?.filterTrack === "albumin" ? protein.position : ring.position);
    },
  };
}

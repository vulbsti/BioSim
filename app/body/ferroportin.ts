import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ribbon } from "./hemoglobin";
import { scatter, spot, type Section } from "./cells";
import { diorama, v3, smooth, noise, sin, cos, type InteriorScene } from "./tissue";
import chains from "./ironProteins.json" with { type: "json" };

export function traceProtein(runs: typeof chains.free, weight: number, small = false) {
  const pieces = runs.map(({ trace, helices }) =>
    ribbon(
      trace.map(([x, y, z]) => v3(x * 0.1, y * 0.1, z * 0.1)),
      helices,
      small ? 2 : 4,
      small ? 5 : 8,
      weight,
    ),
  );
  const joined = mergeGeometries(pieces);
  joined.scale(0.1, 0.1, 0.1);
  for (const p of pieces) p.dispose();
  return joined;
}

export function bilayer(
  s: Section,
  cut?: T.Plane,
  pore?: { radiusX: number; radiusZ: number; x: number; columns: number },
) {
  const half = pore?.columns ?? 15;
  const capacity = Math.max(1400, (half * 2 + 1) * 19 * 2);
  const heads = scatter(s, "lipids", new T.IcosahedronGeometry(1, 2), spot(0xc77762, 0.06), capacity);
  const inner = scatter(s, "lipids", new T.IcosahedronGeometry(1, 1), spot(0x93506a, 0.06), capacity * 2);
  const tails = scatter(
    s,
    "lipids",
    new T.CylinderGeometry(1, 0.86, 1, 7),
    spot(0xa8655b, 0.07),
    capacity * 2,
  );
  const tint = new T.Color();
  let filled = 0;
  for (const side of [-1, 1])
    for (let i = -half; i <= half; i++)
      for (let j = -9; j <= (cut ? 9 : 5); j++) {
        const n = (side + 1) * 850 + i * 41 + j;
        const x = i * 0.53 + 0.11 * (noise(n) - 0.5),
          z = j * 0.53 + 0.13 * (noise(n + 0.2) - 0.5);
        if (
          pore
            ? ((x - pore.x) / pore.radiusX) ** 2 + (z / pore.radiusZ) ** 2 < 1
            : x * x + z * z < (cut ? 13.92 : 8.46) || (!cut && z > 0.28 && Math.abs(x) < 3.45 + 0.68 * z)
        )
          continue;
        const height =
          (pore ? 0.38 * sin(x * 0.47 + 0.069 * z) + 0.05 * z + 0.002 * x * x : 0) +
          0.16 * sin(x * 0.88) +
          0.065 * cos(z * 2.22) +
          0.042 * cos(x * 2.54 + z);
        const y = height + side * (1.84 + 0.11 * noise(12 + n));
        const radius = 0.239 + 0.045 * noise(n + 0.48);
        heads.put(x, y, z, radius, radius * 0.96, radius);
        const length = Math.abs(y - height) - (pore ? 0.372 : 0.51);
        if (pore) {
          const light = (0.7 + 0.45 * noise(n + 0.44)) * (0.96 + 0.19 * cos(1.25 * x + z));
          tint.set(0xffedde).multiplyScalar(light);
          heads.mesh.setColorAt(filled, tint);
          tails.mesh.setColorAt(2 * filled, tint);
          tails.mesh.setColorAt(2 * filled + 1, tint);
          filled++;
        }
        for (const d of [-1, 1]) {
          const a = x + 0.109 * d;
          inner.put(a, y - 0.314 * side, z, 0.135, 0.19, 0.145);
          tails.put(
            a,
            height + side * (length / 2 + (pore ? -0.034 : 0.058)),
            z,
            pore ? 0.106 : 0.085,
            length,
            pore ? 0.099 : 0.085,
            (pore ? 0.15 : 0.084) * d * (noise(n + 15) - 0.5) + (pore ? 0.085 * cos(2 * x + z) * side : 0),
            (pore ? 0.22 : 0.091) * (noise(n + 24) - 0.5),
          );
        }
      }
  heads.end();
  inner.end();
  tails.end();
  const surfaces = [heads.mesh, inner.mesh, tails.mesh];
  if (cut)
    for (const mesh of surfaces) {
      const m = mesh.material as T.MeshStandardMaterial;
      m.clippingPlanes = [cut];
      if (pore) m.side = T.DoubleSide;
    }
  return surfaces;
}

const fe = chains.iron.map(([x, y, z]) => v3(x * 0.01, y * 0.01, z * 0.01));
export function ironAt(t: number, blocked: boolean) {
  const approach = smooth(0.02, 0.26, t),
    travel = smooth(0.24, 0.51, t);
  const exit = smooth(0.78, 1, t),
    arrive = smooth(0.08, 0.74, t);
  const place = v3(3.55 - 1.7 * arrive - 3.86 * exit, 7.05 - 0.98 * arrive + 0.68 * exit, -0.25);
  const q = new T.Quaternion().setFromEuler(
    new T.Euler(0.12 - 0.44 * t, 0.09 * cos(6 * t), 0.266 - 0.14 * t),
  );
  const sites = fe.map((p) => p.clone().applyQuaternion(q).add(place));
  // Coordinates here denote one tracked ion. Motion through the
  // protein and its conversion to ferric iron are illustrative.
  const pocket = v3(-0.6, 0.19, 0.11);
  const where = v3(-0.15, -3.34, 0.21).lerp(pocket, approach);
  if (!blocked) {
    where.lerp(v3(-0.55 + 0.66 * travel, 3.61, 0.49), travel);
    where.lerp(sites[0], smooth(0.57, 0.84, t));
  }
  return {
    place,
    q,
    sites,
    where,
    bound: blocked && t >= 0.36,
    loaded: !blocked && t >= 0.84,
    oxidized: !blocked && t >= 0.62,
  };
}

export function ferroportinScene(): InteriorScene {
  const scene = diorama();
  bilayer(scene);
  const plane = new T.Plane(v3(0, 0, -1), 0.55);
  function transparentCut(chain: typeof chains.free) {
    const mat = spot(0x429b92, 0.13);
    mat.side = T.DoubleSide;
    mat.clippingPlanes = [plane];
    return scene.add("gate", new T.Mesh(traceProtein(chain, 1.6), mat));
  }
  const free = transparentCut(chains.free),
    bound = transparentCut(chains.bound);
  const hormone = scene.add("signal", new T.Mesh(traceProtein(chains.signal, 2.38), spot(0xef3f7c, 0.26)));
  const protein = traceProtein(chains.carrier, 1.45);
  const positions = protein.getAttribute("position");
  const dye = new Float32Array(positions.count * 3);
  const pale = new T.Color(0x809cef),
    dark = new T.Color(0x495ccc);
  for (let i = 0; i < positions.count; i++) {
    const mix = smooth(-1.36, 1.36, positions.getX(i));
    pale
      .clone()
      .lerp(dark, mix)
      .toArray(dye, i * 3);
  }
  protein.setAttribute("color", new T.BufferAttribute(dye, 3));
  const blue = new T.MeshStandardMaterial({ roughness: 0.37, vertexColors: true, side: T.DoubleSide });
  const carrier = scene.add("carrier", new T.Mesh(protein, blue));

  // Locate the two sites in the 3V83 reference. Enlarge iron and keep
  // the markers legible through the protein from any direction.
  const marker = (color: number, id: string, r: number) => {
    const mat = spot(color, 0.35);
    mat.depthTest = false;
    mat.depthWrite = false;
    mat.transparent = true;
    const o = scene.add(id, new T.Mesh(new T.SphereGeometry(r, 28, 20), mat));
    o.renderOrder = 5;
    return o;
  };
  const first = marker(0x994117, "carrier", 0.26);
  const iron = marker(0xffb420, "iron", 0.36);
  iron.renderOrder = 7;
  const halo = scene.add(
    "iron",
    new T.Mesh(
      new T.TorusGeometry(0.45, 0.031, 8, 56),
      new T.MeshBasicMaterial({
        color: 0xffeba9,
        transparent: true,
        opacity: 0.75,
        depthTest: false,
        depthWrite: false,
      }),
    ),
  );
  halo.renderOrder = 6;
  const visible: T.Mesh[] = [];
  scene.group.traverse((m) => {
    if (m instanceof T.Mesh) visible.push(m);
  });
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick(ray) {
      const hits = ray.intersectObjects(
        visible.filter((m) => m.visible),
        false,
      );
      return (
        hits.find((h) => h.object === iron || h.object === halo) ??
        hits.find((h) => h.object === first || h.object === hormone) ??
        hits.find((h) => h.object.name !== "gate" || h.point.z <= 0.55)
      )?.object.name;
    },
    update(_f, _dt, _breath, target, _opening, at = 0.22, _late, study) {
      const blocked = !!study?.blocked,
        p = ironAt(at, blocked);
      carrier.position.copy(p.place);
      carrier.quaternion.copy(p.q);
      free.visible = !p.bound;
      bound.visible = p.bound;
      hormone.visible = blocked;
      const distance = 1 - smooth(0.025, 0.36, at);
      hormone.position.set(-3.76 * distance, 3.46 * distance, 1.25 * distance);
      hormone.rotation.set(0.15 * distance, -0.74 * distance, 0.77 * distance);
      iron.position.copy(p.where);
      first.position.copy(p.sites[1]);
      halo.position.copy(p.where);
      iron.material.color.setHex(p.oxidized ? 0xff921c : 0xffbd28);
      halo.scale.setScalar(1 + 0.19 * sin(3.14 * smooth(0.48, 0.67, at)) * (blocked ? 0 : 1));
      scene.focus(target);
    },
  };
}

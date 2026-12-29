import * as T from "three";
import { carrier, fibreDose, type ColonState } from "../simulation/colon";
import type { BodyMeshes } from "./anatomy";
import { stretchAt, sampleStation, strandNumber } from "./colonStudy";
import { colonWall } from "./colonWall";
import { colonPool, plantStrands, poolDepth } from "./colonContents";
import { insideColon, lowSide } from "./insideColon";
import { cos, diorama, noise, pi, sat, sheet, sin, tissue, v3, type InteriorScene } from "./tissue";

// The solver tracks the complete assay. Draw a single parcel at its
// mean progress, keeping the end caps in the cecum and rectal ampulla.
export function sampleShape(f: ColonState) {
  const fluid = (f.water + f.retained) / carrier;
  const fibre = (f.fibre + f.residue) / fibreDose;
  const scale = Math.cbrt(0.15 * f.filled + 0.74 * fluid + 0.11 * fibre);
  const station = sampleStation(f);
  const half = 0.086 * scale;
  return {
    station,
    fluid,
    depth: poolDepth(fluid, f.filled) * Math.pow(f.filled, 0.28),
    fibre,
    scale,
    from: Math.max(0.002, station - half),
    to: Math.min(0.997, station + half),
  };
}

export function largeIntestine(body?: BodyMeshes): InteriorScene {
  const d = diorama(),
    source = body?.get("large")?.geometry;
  if (!source) throw new Error("The large intestine needs the body surface.");
  const wall = colonWall(d, source);
  // Preserve the attachment to the end of the ileum, behind the section.
  for (const name of ["ileum", "jejunum", "duodenum"] as const) {
    const g = body?.get(name)?.geometry;
    if (g)
      d.add(
        "",
        new T.Mesh(
          g.clone(),
          new T.MeshStandardMaterial({
            color: 0xb26e69,
            transparent: true,
            opacity: 0.16,
            depthWrite: false,
          }),
        ),
      );
  }
  const rows = 156,
    cols = 70;
  const { u, v, frame, place: fit } = wall.passage;
  const packet = sheet(rows, cols);
  const paint = tissue(0xa16c37, "chyme", 0.34, 1.59, 0.12);
  const material = d.add("sample", new T.Mesh(packet.g, paint));
  material.visible = false;
  const samples = new Set<T.Material>([paint]);
  const down = lowSide,
    p = v3();
  const strands = plantStrands(d, packet);
  const pool = colonPool(d, wall.passage, rows);
  samples.add(strands.mesh.material);
  samples.add(pool.mesh.material);
  let t = 0,
    which = "",
    lower = 0,
    upper = 1;
  function place(f: ColonState) {
    const { from, to, scale, station, fibre, fluid, depth } = sampleShape(f);
    which = stretchAt(station).id;
    lower = from;
    upper = to;
    const wet = sat(fluid / Math.max(0.01, f.filled));
    paint.roughness = 0.58 - wet * 0.385;
    pool.mesh.visible = depth > 0.002;
    for (let i = 0; i <= rows; i++) {
      const h = i / rows;
      const s = from + h * (to - from);
      frame(s);
      const dx = u.dot(down),
        dy = v.dot(down);
      const len = Math.max(0.01, Math.hypot(dx, dy));
      const nx = dx / len,
        ny = dy / len;
      if (pool.mesh.visible) pool.fill(i, s, depth, nx, ny, t, inside);
      const taper = Math.pow(Math.max(0, sin(pi * h)), 0.27);
      const wave = cos(130 * s + 0.82 * sin(44 * s + t) - 1.14 * t);
      const slump = 0.09 + 0.56 * scale;
      const breadth =
        slump * taper * (1 + 0.16 * wave + 0.056 * sin(46 * h + 0.47 * t) + 0.061 * sin(85 * h));
      const height =
        Math.pow(scale, 0.63) *
        taper *
        (0.565 - 0.15 * wet + 0.109 * wave + 0.085 * cos(33 * h + sin(0.57 * t)));
      const seat = 0.963 - height;
      for (let j = 0; j <= cols; j++) {
        const b = (j / cols) * pi * 2,
          k = i * (cols + 1) + j;
        const bulk =
          1 +
          0.09 * sin(3 * b + 41 * h + sin(t)) +
          0.053 * cos(b * 6 + 115 * h) +
          0.035 * sin(11 * b + 137 * h + 2 * sin(8 * b - 177 * h)) +
          0.023 * cos(7 * b - 185 * h);
        // A lopsided parcel leaves a gutter at one side instead of
        // covering the entire liquid surface from the travelling eye.
        const cross = sin(b) * breadth * bulk + taper * (0.17 + 0.047 * sin(24 * h + t * 0.59)),
          vertical = seat + cos(b) * height * bulk;
        const squash = Math.max(1, Math.sqrt(cross * cross + vertical * vertical) / 0.99);
        fit((nx * vertical - ny * cross) / squash, (ny * vertical + nx * cross) / squash, p);
        packet.points.setXYZ(k, p.x, p.y, p.z);
        const streak = 0.5 + 0.5 * sin(8 * b + 7 * sin(h * 4) + 1.7 * sin(38 * h + 3 * b));
        const flax = Math.pow(streak, 9) * Math.min(1, fibre * 1.88);
        const grain = 0.64 + 0.18 * noise(44 + k) + 0.18 * streak;
        packet.color.setXYZ(
          k,
          0.62 * grain + 0.68 * wet + 0.25 * flax,
          0.3 * grain + 0.63 * wet + 0.47 * flax,
          0.19 * grain + 0.43 * wet + 0.31 * flax,
        );
      }
    }
    packet.finish();
    if (pool.mesh.visible) pool.finish();
    strands.lay(fibre, t);
    material.geometry.boundingSphere = null;
  }
  let ride: ReturnType<typeof insideColon> | undefined,
    inside = false;
  return {
    ...d,
    visibleStrand(camera) {
      if (inside && ride) return strands.find(camera, ride.pick);
    },
    pick(ray) {
      if (inside) return ride?.pick(ray);
      const part = wall.pick(ray);
      const sample = material.visible && ray.intersectObject(material, false)[0];
      return sample && (!part || sample.distance < part.distance)
        ? stretchAt(T.MathUtils.lerp(lower, upper, sample.uv?.x ?? 0.5)).id
        : part?.object.name;
    },
    update(_frame, dt, _breath, target, opening, _phase, _delay, study) {
      t = study?.mixAt ?? t + dt;
      const state = study?.colon;
      inside = !!study?.lumen;
      if (inside) ride ??= insideColon(d, wall.passage, material, strands, pool.mesh, pool.gas.mesh);
      material.visible = !!state?.filled;
      strands.mesh.visible = pool.mesh.visible = false;
      if (state?.filled) place(state);
      const active = strands.inspect(inside ? strandNumber(target) : undefined);
      if (inside && target.startsWith("strand-") && !active) target = "";
      pool.gas.form(t, inside && pool.mesh.visible ? (state?.breakdown ?? 0) : 0, target === "gas");
      if (state) ride?.pose(inside, sampleShape(state), opening, t, state.uptake, target);
      if (!inside) wall.update(opening, t, state?.filled ? sampleStation(state) : -2, state?.uptake ?? 0);
      d.focus(inside ? "" : target, samples);
      pool.gas.mesh.material.opacity = inside && target && target !== "gas" ? 0.19 : 1;
      strands.mesh.material.emissive.setHex(inside && target === "fibre" ? 0xdc8c23 : 0x1b0b02);
      pool.mesh.material.emissive.setHex(inside && target === "fluid" ? 0x248885 : 0x000000);
      for (const m of samples) {
        const dim = inside
          ? !!target &&
            target !== "sample" &&
            !(target === "fibre" && m === strands.mesh.material) &&
            !(target === "fluid" && m === pool.mesh.material)
          : !!target && target !== which;
        m.transparent = dim || m === pool.mesh.material;
        m.depthWrite = !m.transparent;
        m.opacity = dim ? 0.21 : 1;
      }
    },
  };
}

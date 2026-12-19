import * as T from "three";
import { carrier, fibreDose, type ColonState } from "../simulation/colon";
import type { BodyMeshes } from "./anatomy";
import { stretchAt, sampleStation } from "./colonStudy";
import { colonWall } from "./colonWall";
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
  const rows = 100,
    cols = 44;
  const { u, v, frame, place: fit } = wall.passage;
  const packet = sheet(rows, cols);
  const paint = tissue(0xb98037, "chyme", 0.23, 0.74, 0.18);
  const material = d.add("sample", new T.Mesh(packet.g, paint));
  material.visible = false;
  const samples = new Set<T.Material>([paint]);
  const down = v3(0, -0.8, -0.96),
    p = v3();
  const up = v3(0, 1, 0),
    next = v3(),
    delta = v3(),
    tmp = new T.Object3D();
  const strands = d.add(
    "sample",
    new T.InstancedMesh(
      new T.CylinderGeometry(0.39, 0.53, 1, 6),
      new T.MeshStandardMaterial({ color: 0xfbc255, roughness: 0.31 }),
      64 * 5,
    ),
  );
  strands.count = 0;
  samples.add(strands.material);
  let t = 0,
    which = "",
    lower = 0,
    upper = 1;
  function place(f: ColonState) {
    const { from, to, scale, station, fibre, fluid } = sampleShape(f);
    which = stretchAt(station).id;
    lower = from;
    upper = to;
    const wet = sat(fluid / Math.max(0.01, f.filled));
    paint.roughness = 0.41 - wet * 0.21;
    for (let i = 0; i <= rows; i++) {
      const h = i / rows;
      const s = from + h * (to - from);
      frame(s);
      const dx = u.dot(down),
        dy = v.dot(down);
      const len = Math.max(0.01, Math.hypot(dx, dy));
      const nx = dx / len,
        ny = dy / len;
      const taper = Math.pow(Math.max(0, sin(pi * h)), 0.27);
      const wave = cos(130 * s + 0.82 * sin(44 * s + t) - 1.14 * t);
      const slump = 0.16 + 0.63 * scale + 0.11 * wet;
      const breadth =
        slump * taper * (1 + 0.16 * wave + 0.056 * sin(46 * h + 0.47 * t) + 0.061 * sin(85 * h));
      const height =
        Math.pow(scale, 0.62) * taper * (0.61 + 0.094 * wave + 0.061 * cos(33 * h + sin(0.57 * t)));
      const seat = 0.984 - height;
      for (let j = 0; j <= cols; j++) {
        const b = (j / cols) * pi * 2,
          k = i * (cols + 1) + j;
        const bulk = 1 + 0.09 * sin(3 * b + 41 * h + sin(t)) + 0.043 * cos(b * 6 + 115 * h);
        const cross = sin(b) * breadth * bulk,
          vertical = seat + cos(b) * height * bulk;
        const squash = Math.max(1, Math.sqrt(cross * cross + vertical * vertical) / 0.99);
        fit((nx * vertical - ny * cross) / squash, (ny * vertical + nx * cross) / squash, p);
        packet.points.setXYZ(k, p.x, p.y, p.z);
        const streak = 0.5 + 0.5 * sin(8 * b + 7 * sin(h * 4) + 1.7 * sin(38 * h + 3 * b));
        const flax = Math.pow(streak, 9) * Math.min(1, fibre * 1.88);
        const grain = 0.64 + 0.18 * noise(44 + k) + 0.18 * streak;
        packet.color.setXYZ(
          k,
          grain + 0.43 * wet + 0.25 * flax,
          0.39 * grain + 0.36 * wet + 0.47 * flax,
          0.16 * grain + 0.26 * wet + 0.31 * flax,
        );
      }
    }
    packet.finish();
    // A few bent strands rest on the advancing surface. Their number
    // follows remaining fibre, independently of the fluid.
    for (let i = 0; i < 64 * Math.sqrt(fibre); i++) {
      const row = 4 + Math.floor(80 * noise(i + 428)),
        col = Math.floor(cols * (0.26 + 0.48 * noise(i + 339)));
      for (let j = 0; j <= 5; j++) {
        const off = Math.round(2 * sin(j * 0.8 + i * 44 + t * 0.36));
        next.fromBufferAttribute(packet.points, (row + j * 2) * (cols + 1) + col + off);
        if (j) {
          delta.subVectors(next, p);
          tmp.position.lerpVectors(p, next, 0.5);
          tmp.quaternion.setFromUnitVectors(up, delta.normalize());
          tmp.scale.set(1, next.distanceTo(p) + 0.26, 1);
          tmp.updateMatrix();
          strands.setMatrixAt(strands.count++, tmp.matrix);
        }
        p.copy(next);
      }
    }
    strands.instanceMatrix.needsUpdate = true;
  }
  return {
    ...d,
    pick(ray) {
      const part = wall.pick(ray);
      const sample = material.visible && ray.intersectObject(material, false)[0];
      return sample && (!part || sample.distance < part.distance)
        ? stretchAt(T.MathUtils.lerp(lower, upper, sample.uv?.x ?? 0.5)).id
        : part?.object.name;
    },
    update(_frame, dt, _breath, target, opening, _phase, _delay, study) {
      t += dt;
      const state = study?.colon;
      material.visible = !!state?.filled;
      strands.count = 0;
      if (state?.filled) place(state);
      wall.update(opening, t, state?.filled ? sampleStation(state) : -2, state?.uptake ?? 0);
      d.focus(target, samples);
      for (const m of samples) {
        m.transparent = !!target && target !== which;
        m.depthWrite = !m.transparent;
        m.opacity = m.transparent ? 0.21 : 1;
      }
    },
  };
}

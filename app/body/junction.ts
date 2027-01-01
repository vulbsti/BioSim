import * as T from "three";
import { passageEye } from "./insideBend";
import { foldAt, mucosaAt } from "./esophagealFolds";
import { gastricMargin, junctionLining, foamSkin, inletLiquid } from "./junctionFinish";
import { esophagealSurface } from "./esophagealSurface";
import { v3, sheet, tissue, diorama, sin, cos, pi, bump, noise, smooth, type InteriorScene } from "./tissue";
import { esophagealInput, junctionAt, probeHeight } from "../simulation/reflux";

// A visitor can advance into the lower esophagus. Keep an air gap
// above the moving front, even while it climbs past the sensor.
export function junctionEye(top: number, relax: number, fraction: number) {
  const end = 6 - 18 * smooth(0.54, 1, relax),
    limit = Math.max(end, top + 6.45);
  return { station: 74 - (74 - limit) * fraction, atLiquid: limit > end };
}

// Representative enlargement of the last stretch of esophagus in the
// swallow view. Local y points towards the throat. Zero is the upper
// margin of the closing zone, -16 the transition into gastric folds.
export function junctionScene(): InteriorScene {
  const room = diorama();
  const organ = new T.Group();
  room.group.add(organ);
  const add = (id: string, m: T.Mesh) => room.add(id, m, organ);
  function patch(id: string, rows: number, cols: number, m: T.MeshStandardMaterial) {
    const w = sheet(rows, cols);
    const mesh = add(id, new T.Mesh(w.g, m));
    return { ...w, mesh };
  }
  const scopeLight = { value: 0 };
  function wall(id: string, lo: number, hi: number) {
    const rows = Math.ceil((hi - lo) * 1.86);
    const gastric = id === "stomach";
    return {
      id,
      lo,
      hi,
      rows,
      out: patch(id, rows, 64, tissue(gastric ? 0xb76a57 : 0xb76a5a, "muscle", 0.42, 1.12)),
      inside: patch(id, rows, 156, junctionLining(scopeLight)),
      edges: [-1, 1].map(() => patch(id, rows, 20, tissue(0xffc3a0, "edge", 0.42, 1.9))),
      lip: patch(id, 16, 156, tissue(0xffcbaf, "edge", 0.42, 1.92)),
    };
  }
  const all = [wall("stomach", -54, -16), wall("gate", -16, 0), wall("lining", 0, 76)];
  const eventSecond = { value: 0 };
  const liquid = inletLiquid(eventSecond);
  const pool = patch("juice", 152, 108, liquid);
  const salivaMat = tissue(0x85d6ee, "fluid", 0.14, 1.2, 0.04);
  const saliva = patch("saliva", 62, 48, salivaMat);
  const beadPaint = foamSkin();
  const froth = add(
    "juice",
    new T.InstancedMesh(new T.SphereGeometry(1, 19, 16), beadPaint, 143),
  ) as T.InstancedMesh;
  const pose = new T.Object3D();
  const probe = new T.Group();
  organ.add(probe);
  const instrument = (g: T.BufferGeometry, c: number, y: number) => {
    const m = room.add(
      "sensor",
      new T.Mesh(g, new T.MeshStandardMaterial({ color: c, roughness: 0.34, metalness: 0.24 })),
      probe,
    );
    m.position.y = y;
    return m;
  };
  const cable = instrument(new T.CylinderGeometry(0.38, 0.38, 26, 18), 0xa0bfbc, 13);
  const sensor = instrument(new T.CapsuleGeometry(0.74, 3, 8, 24), 0x76ece4, 0.2);
  const bands = [-1.17, 1.6].map((y) => instrument(new T.CylinderGeometry(0.8, 0.8, 0.55, 24), 0x686f61, y));
  probe.position.y = probeHeight;
  const line = new T.Color(0xf8b6b0),
    stomach = new T.Color(0xb75a50),
    gold = new T.Color(0xf8a41f);
  const paint = new T.Color(),
    red = new T.Color(0x901724),
    edge = new T.Color(0xffcbc1);
  const p = v3();
  const fallback = esophagealInput("probe");
  const group = new T.Group();
  group.add(room.group);
  let close: InteriorScene | undefined;
  return {
    group,
    pick: (ray) => (close?.group.visible ? close.pick(ray) : room.pick(ray)),
    dispose() {
      close?.dispose();
      room.dispose();
    },
    update(_f, _dt, _breath, target, opening, t = 0.35, _late, d) {
      room.group.visible = !d?.esophagus?.wall;
      if (!room.group.visible) {
        if (!close) {
          close = esophagealSurface();
          group.add(close.group);
        }
        close.group.visible = true;
        close.update(_f, _dt, _breath, target, opening, t, _late, d);
        return;
      }
      if (close) close.group.visible = false;
      const input = d?.esophagus ?? fallback;
      const state = junctionAt(input, t);
      const { opening: relax, second: s, top, wash, squeeze } = state;
      const scope = !!d?.lumen;
      eventSecond.value = s;
      scopeLight.value = scope ? 1 : 0;
      organ.rotation.x = scope ? pi / 2 : 0;
      const cut = scope ? 0 : opening * 1.52;
      const gastric = (y: number) => smooth(-11, -47, y);
      const mid = (y: number) => 25.8 * gastric(y) + 0.78 * sin(y * 0.091) - 1.6;
      const off = (y: number) => 0.72 * cos(y * 0.07) - 3.4 * gastric(y);
      if (scope) {
        const eye = junctionEye(top, relax, opening);
        const { station } = eye;
        group.userData.eye = eye;
        organ.position.set(-mid(station), off(station), passageEye.radius - station);
      } else organ.position.set(0, 0, 0);
      function profile(y: number) {
        const stomach = gastric(y),
          gate = smooth(-22, -13, y) * smooth(6, -1, y);
        const secondary = state.pushed ? bump((y - squeeze - 2.4) / 6.5) : 0;
        const primary = state.rinsing ? bump((y - wash - 8.8) / 5.4) : 0;
        const wave = Math.max(secondary, primary);
        const filled = smooth(-4, 4, top - y);
        const wet = state.rinsing ? bump((y - wash) / 7.2) : 0;
        const open = (1 - gate * (1 - relax)) * (1 - 0.87 * wave);
        const bore = (6.8 + 2.9 * filled + wet * 1.9 + 0.34 * sin(y * 0.28)) * open + 0.27 + 24.3 * stomach;
        const coat = 12.2 + 1.45 * filled + 1.1 * wave + gate * 2.28 + 23.1 * stomach;
        return { stomach, gate, wave, filled, wet, bore, coat, shade: state.film(y), cx: mid(y), cz: off(y) };
      }
      type Row = ReturnType<typeof profile>;
      function radii(r: Row, y: number, a: number) {
        const roll = foldAt(y, a);
        const ab = r.stomach;
        // Broad gastric crests gather at the cardia. Smaller branches
        // run onto them. Round off their relief where the walls meet.
        const gastricPart = smooth(1, -6, gastricMargin(y, a));
        const reach = 10 * a + 0.092 * y + 0.84 * sin(3 * a - 0.052 * y) + 0.49 * sin(5 * a + 0.097 * y);
        const trunk = 0.5 + 0.5 * cos(reach);
        const side = 0.5 + 0.5 * cos(2 * reach + 0.51 * y + 1.75 * sin(a * 4 + 0.13 * y));
        const crest = trunk * trunk + 0.28 * side * side * (1 - trunk);
        const groove =
          (1.46 + 3.31 * ab) * gastricPart * (crest - 0.28) +
          (0.41 + 1.91 * (1 - r.filled)) * (1 - gastricPart) * roll * roll;
        const inner = Math.max(
          0.12,
          r.bore -
            (groove + 0.54 * cos(2 * a + 0.29 * sin(0.14 * y) + 0.44) + 0.27 * cos(3 * a - 0.09 * y)) *
              Math.min(1, r.bore * 0.134) +
            0.118 * sin(14 * a + sin(0.45 * y + a * 4)),
        );
        const outside = r.coat + 0.36 * cos(a * 3 + y * 0.13) + 0.19 * sin(a * 7 + y * 0.3);
        return { inner, outside, roll, crest, gastricPart };
      }
      function surface(r: Row, y: number, a: number, rad: number) {
        return p.set(
          r.cx + rad * sin(a) * (1 + r.stomach * 0.235),
          y,
          r.cz + rad * cos(a) * (0.88 + 0.085 * r.stomach),
        );
      }
      function colorEdge(q: number, flank: number) {
        const pale = bump((q - 0.26) / 0.085) + 0.56 * bump((q - 0.71) / 0.033);
        const dark = 0.66 * bump((q - 0.54) / 0.17) + 0.63 * bump((q - 0.91) / 0.09);
        return paint
          .setRGB(1 - 0.28 * dark, 0.48 + 0.57 * pale - 0.34 * dark, 0.51 + 0.52 * pale - 0.16 * dark)
          .multiplyScalar(0.91 + 0.11 * sin(flank * 6 + q * 12));
      }
      // The upper greater curvature arches up alongside the junction.
      const dome = (y: number, a: number) =>
        25 * smooth(-13, -36, y) * smooth(-54, -41, y) * smooth(-0.2, 0.96, sin(a));
      for (const w of all) {
        const { lo, hi, rows, out, inside, edges, lip } = w;
        for (let i = 0; i <= rows; i++) {
          const y = lo + (hi - lo) * (i / rows),
            r = profile(y);
          for (const panel of [out, inside]) {
            for (let j = 0; j <= panel.columns; j++) {
              const a = cut + ((2 * pi - 2 * cut) * j) / panel.columns;
              const { inner, outside, roll, crest, gastricPart } = radii(r, y, a);
              const k = i * (panel.columns + 1) + j;
              let rad = outside;
              if (panel === inside) {
                const above = gastricMargin(y, a);
                const transition = smooth(0.55, -0.65, above);
                inside.g.attributes.uv.setXY(k, above, a);
                const tone = roll * (1 - gastricPart) + crest * gastricPart;
                paint
                  .copy(line)
                  .lerp(stomach, transition)
                  .multiplyScalar(
                    0.72 + 0.26 * tone + 0.04 * sin(y * 0.85 + a * 7) - 0.14 * gastricPart * (1 - crest),
                  );
                // The thin tint is fluid residue. Only a separate, localized
                // finding produces a depression and a rim. It predates the event.
                const film = r.shade * smooth(-21, 0, y);
                paint.lerp(gold, film * (0.24 + 0.54 * (1 - roll) * (0.85 + 0.15 * sin(7 * a + y * 0.74))));
                rad = inner;
                if (input.finding) {
                  const { wound, lip, d: dist, depth } = mucosaAt(y, a, input.finding)!;
                  paint.lerp(red, wound).lerp(edge, 0.82 * lip + 0.34 * wound * bump(dist / 0.44));
                  rad += depth;
                }
              } else
                paint
                  .setRGB(0.95, 0.95 - r.gate * 0.33, 0.95 - r.gate * 0.14)
                  .multiplyScalar(0.96 - 0.26 * r.wave + 0.042 * sin(y * 2 + a));
              surface(r, y, a, rad);
              p.y += dome(y, a);
              panel.points.setXYZ(k, p.x, p.y, p.z);
              panel.color.setXYZ(k, paint.r, paint.g, paint.b);
            }
          }
          for (let side = 0; side < 2; side++) {
            const e = edges[side],
              a = side ? 2 * pi - cut : cut;
            const { inner, outside } = radii(r, y, a);
            for (let j = 0; j <= e.columns; j++) {
              const q = j / e.columns,
                k = i * (e.columns + 1) + j;
              surface(r, y, a, inner + (outside - inner) * q);
              p.y += dome(y, a);
              e.points.setXYZ(k, p.x, p.y, p.z);
              colorEdge(q, y);
              e.color.setXYZ(k, paint.r, paint.g, paint.b);
            }
          }
        }
        inside.g.attributes.uv.needsUpdate = true;
        for (const w of [out, inside, ...edges]) w.finish();
        for (const e of edges) e.mesh.visible = cut > 0.001;
        lip.mesh.visible = lo !== -16;
        if (lip.mesh.visible) {
          const y = hi === 76 ? hi : lo,
            r = profile(y);
          for (let j = 0; j <= lip.columns; j++) {
            const a = cut + ((2 * pi - 2 * cut) * j) / lip.columns,
              { inner, outside } = radii(r, y, a);
            for (let i = 0; i <= lip.rows; i++) {
              const q = i / lip.rows,
                k = i * (lip.columns + 1) + j;
              surface(r, y, a, inner + (outside - inner) * q);
              lip.points.setXYZ(k, p.x, p.y, p.z);
              colorEdge(q, a * 6);
              lip.color.setXYZ(k, paint.r, paint.g, paint.b);
            }
          }
          lip.finish();
        }
      }
      // The gastric pool, the rising front and the descending flow are
      // one continuous surface. The final rings bend across its meniscus.
      // Waves run across the surface in two directions. A radial cone
      // pinches the reflections to a point at the centre of the pool.
      function topSurface(x: number, z: number, fraction: number, edge: number) {
        const rim = fraction * fraction;
        const broad =
          0.25 * sin(x * 0.84 + 0.31 * z - s * 2.6 + 0.61 * cos(0.71 * z + 0.74 * s)) +
          0.163 * cos(1.14 * z - 0.27 * x + 2.16 * s) +
          0.055 * sin(1.9 * x - 1.45 * z + s * 2.3);
        return (1 - rim) * (0.87 + broad) + rim * rim * edge;
      }
      for (let i = 0; i <= pool.rows; i++) {
        const q = i <= 116 ? (0.94 * i) / 116 : 0.94 + (0.06 * (i - 116)) / (pool.rows - 116),
          h = smooth(0.937, 1, q);
        const y = -54 + (top + 54) * Math.min(1, q / 0.94),
          r = profile(y);
        for (let j = 0; j <= pool.columns; j++) {
          const k = i * (pool.columns + 1) + j,
            a = (2 * pi * j) / pool.columns;
          const { inner } = radii(r, y, a);
          const stream = smooth(-44, -34, y) * smooth(-14, -22, y);
          const column = smooth(-44, -33, y) * smooth(-16, -23, y);
          const rad =
            Math.max(0.1, (inner - 0.35) * (1 - stream) + 8.55 * stream) *
            (1 - h) *
            (0.96 + 0.022 * sin(a * 3 + s * 2 + y * 0.6) + 0.012 * cos(a * 7 - y * 0.26 - s));
          const ripple = 0.48 * sin(a * 3 + 0.21 * y - s * 2.8) + 0.19 * sin(a * 5 + y * 0.31 + s * 3.3);
          surface(r, y, a, Math.max(0, rad));
          const lift = smooth(0, 0.15, q) * smooth(0.76, 0.95, q);
          p.x -= (r.cx + 1.46) * column;
          p.z += 2.1 * stream;
          if (cos(a) > cos(cut)) p.z = r.cz + 2.1 * stream + rad * 0.86 * cos(cut) + 0.54 * ripple * (1 - h);
          pool.points.setXYZ(k, p.x, y + lift * topSurface(p.x, p.z, 1 - h, ripple), p.z);
          const shine =
            0.73 +
            0.24 * lift +
            (1 - h) *
              (0.09 * sin(5 * a + y * 0.21 + 0.7 * s + sin(y * 0.94 + s)) +
                0.078 * cos(a * 7 - 0.48 * y - s * 1.6));
          pool.color.setXYZ(k, shine, shine * (0.65 + 0.23 * h + 0.09 * sin(y * 0.8 - s)), 0.4 + 0.56 * h);
        }
      }
      pool.finish();
      const atRest = top < -21;
      const front = profile(top);
      for (let j = 0; j < froth.count; j++) {
        const a = noise(j + 31) * 2 * pi + 0.18 * sin(s + noise(j) * 16);
        const stream = smooth(-44, -34, top) * smooth(-14, -22, top);
        const spread = 0.16 + 0.7 * noise(j + 883);
        const rad = spread * ((radii(front, top, a).inner - 0.35) * (1 - stream) + 8.55 * stream) * 0.96;
        const size = (0.061 + 0.5 * noise(j + 179) ** 4) * (atRest ? 1.48 : 1) * Math.min(1, rad / 2.3);
        const ring = 0.48 * sin(a * 3 + 0.21 * top - s * 2.8) + 0.19 * sin(a * 5 + top * 0.31 + s * 3.3);
        surface(front, top, a, rad);
        p.x -= (front.cx + 1.46) * smooth(-44, -33, top) * smooth(-16, -23, top);
        p.z += 2.1 * stream;
        if (cos(a) > cos(cut)) p.z = front.cz + 2.1 * stream + rad * 0.88 * cos(cut);
        p.y += topSurface(p.x, p.z, spread, ring) + size * (0.08 + 0.163 * sin(1.7 * s + j));
        pose.position.copy(p);
        pose.scale.set(size, 0.76 * size, size);
        pose.updateMatrix();
        froth.setMatrixAt(j, pose.matrix);
      }
      froth.instanceMatrix.needsUpdate = true;
      saliva.mesh.visible = state.rinsing;
      if (state.rinsing) {
        for (let i = 0; i <= saliva.rows; i++) {
          const q = i / saliva.rows,
            y = Math.min(76, wash + q * 16 - 8),
            r = profile(y);
          for (let j = 0; j <= saliva.columns; j++) {
            const k = i * (saliva.columns + 1) + j,
              a = (2 * pi * j) / saliva.columns;
            const rad =
              0.81 *
              Math.min(10, radii(r, y, a).inner) *
              Math.sqrt(Math.sin(q * pi)) *
              (1 + 0.071 * sin(a * 4 + q * 6 + s * 2));
            surface(r, y, a, rad);
            saliva.points.setXYZ(k, p.x, y, p.z);
          }
        }
        saliva.finish();
      }
      const sn = profile(probeHeight);
      for (const part of [cable, sensor, ...bands]) part.visible = !!input.trace;
      probe.position.x = sn.cx - 2.2;
      probe.position.z = sn.cz + 2.1;
      sensor.material.color.setHex(state.ph === null ? 0xa0a2a6 : state.ph < 4 ? 0xf3772e : 0x6fe0d0);
      sensor.material.emissive.copy(sensor.material.color).multiplyScalar(0.26);
      room.focus(target);
    },
  };
}

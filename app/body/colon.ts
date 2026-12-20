import * as T from "three";
import { colonFluid } from "./colonFluid";
import { carrier, fibreDose } from "../simulation/colon";
import {
  diorama,
  tissue,
  sheet,
  pi,
  sin,
  cos,
  smooth,
  sat,
  noise,
  bump,
  v3,
  type InteriorScene,
} from "./tissue";
import { instancedEnd } from "./intestine";

// An open longitudinal window that follows a sample. The proximal-to-distal
// motion fits on one representative run of haustra, not a map of distance.
export function colonScene(): InteriorScene {
  const d = diorama();
  const N = 176,
    M = 80;
  function panel(name: string, rows: number, cols: number, paint: T.MeshStandardMaterial) {
    const s = sheet(rows, cols);
    const mesh = d.add(name, new T.Mesh(s.g, paint));
    return { ...s, mesh };
  }
  const outer = panel("pouch", N, M, tissue(0xc27469, "muscle", 0.36, 0.7));
  const lining = panel("lining", N, M, tissue(0xe89382, "mucosa", 0.34, 1.3));
  const edge = [0, 1].map(() => panel("pouch", N, 10, tissue(0xffaca1, "edge", 0.47)));
  const cutSurfaces = new Set(edge.map((section) => section.mesh.material));
  const rings = [0, 1].map(() => panel("pouch", M, 10, tissue(0xe09585, "edge", 0.5)));
  const base = (x: number) => 4.2 * sin(0.029 * x) - 1.6 * sin(0.083 * x + 0.5);
  const film = colonFluid(d, base, inside);
  const pool = panel("fibre", 112, 52, tissue(0xb28c44, "chyme", 0.23, 1.1, 0.09));
  const fibres = d.add(
    "fibre",
    new T.InstancedMesh(
      new T.CylinderGeometry(0.65, 0.4, 1, 6),
      new T.MeshStandardMaterial({ color: 0xeabb5b, roughness: 0.38 }),
      700,
    ),
  );
  const bubbles = d.add(
    "gas",
    new T.InstancedMesh(
      new T.SphereGeometry(1, 16, 10),
      new T.MeshPhysicalMaterial({
        color: 0xffeeaf,
        roughness: 0.09,
        clearcoat: 1,
        transparent: true,
        opacity: 0.5,
        depthWrite: false,
      }),
      44,
    ),
  );
  const tmp = new T.Object3D(),
    along = v3(0, 1, 0);
  let junction = 146;
  function radius(x: number, a: number, t: number) {
    const phi =
      x * 0.122 + sin(0.028 * x) * 0.84 + 0.33 * sin(a * 3 + x * 0.023) + 0.11 * sin(0.25 * x + 2 * a);
    const haustra = (1 + cos(phi)) * 0.5;
    const contraction = 0.5 + 0.5 * sin(0.071 * x - t * 0.84);
    // The camera follows the sample into a wider rectal ampulla. Taper
    // off the three bands and pockets through the junction.
    const rectum = smooth(junction - 12, junction + 24, x);
    const rectalRadius =
      29 +
      15 * bump((x - junction - 78) / 55) +
      1.8 * sin(4 * a + x * 0.09) -
      4.5 * bump((x - junction - 41 - 5 * sin(a)) / 6) * (1 + sin(a));
    return (
      rectum * rectalRadius +
      (1 - rectum) *
        (38.6 -
          10.5 * haustra ** 4 -
          2.5 * haustra -
          4.3 * contraction ** 3 +
          2.9 * sin(3 * a + 0.35 * cos(x * 0.053)) +
          0.65 * sin(8 * a + 0.09 * x))
    );
  }
  function corrugation(x: number, a: number) {
    return 0.56 * sin(9 * a + 0.41 * x) + 0.35 * cos(17 * a + x * 0.71) + 0.22 * sin(26 * a + 0.18 * x);
  }
  function inside(x: number, a: number, t: number) {
    const r = radius(x, a, t);
    return r + corrugation(x, a) - 0.6 - 1.55 * bump((r - 24) / 4);
  }
  function cut(
    section: (typeof edge)[number],
    row: number,
    x: number,
    y: number,
    z: number,
    dy: number,
    dz: number,
    contact = 0,
    t = 0,
  ) {
    for (let k = 0; k <= 10; k++) {
      const w = k / 10,
        light = k === 3 || k === 8 ? 1.25 : k === 5 || k === 6 ? 0.69 : 0.87;
      const j = 11 * row + k;
      section.points.setXYZ(j, x, y + dy * w, z + dz * w);
      const pulse = (0.5 + 0.5 * cos(6.283 * (w - t * 0.63 + 0.095 * sin(0.43 * x + t)))) ** 3;
      const across = contact * (0.42 + 0.58 * pulse);
      section.color.setXYZ(j, light * (1 - 0.72 * across), light + across * 1.47, light + across * 2.25);
    }
  }
  function wall(t: number, open: number, center: number, width: number) {
    const arc = open * 1.37;
    for (let i = 0; i <= N; i++) {
      const x = (208 * i) / N - 104,
        y = base(x);
      for (let j = 0; j <= M; j++) {
        const a = arc + ((2 * pi - 2 * arc) * j) / M;
        const k = i * (M + 1) + j;
        const band = (0.5 + 0.5 * sin(3 * a + 0.38 * cos(0.053 * x))) ** 24;
        const r = radius(x, a, t),
          ro = r + 5.5 + 0.9 * band * (1 - smooth(junction - 12, junction + 24, x));
        const small = corrugation(x, a);
        const ri = r + small - 0.6 - 1.55 * bump((r - 24) / 4);
        const c = cos(a),
          s = sin(a);
        outer.points.setXYZ(k, x, y + s * ro, c * ro);
        lining.points.setXYZ(k, x, y + s * ri, c * ri);
        const occlusion = smooth(0.05, 0.91, -s) * bump((x - center) / Math.max(0.1, width));
        const tone = (0.55 + 0.44 * smooth(23, 36, r)) * (1 - 0.64 * occlusion);
        outer.color.setXYZ(k, tone + 0.2 * band, tone + 0.35 * band, tone + 0.28 * band);
        lining.color.setXYZ(k, tone, tone - 0.07 + 0.075 * small, tone - 0.07 + 0.075 * small);
        if (j === 0 || j === M)
          cut(
            edge[j === 0 ? 0 : 1],
            i,
            x,
            y + s * ri,
            c * ri,
            s * (ro - ri),
            c * (ro - ri),
            film.contact(x, a, t),
            t,
          );
        if (i === 0 || i === N)
          cut(rings[i === 0 ? 0 : 1], j, x, y + s * ri, c * ri, s * (ro - ri), c * (ro - ri));
      }
    }
    edge.forEach((p) => (p.mesh.visible = open > 0.002));
    for (const s of [outer, lining, ...edge, ...rings]) s.finish();
  }
  const wet = new T.Color(0x967039),
    dry = new T.Color(0x683b22);
  return {
    ...d,
    update(_frame, _dt, _breath, target, opening, t = 0, _, study) {
      const f = study?.colon;
      if (!f) return;
      const liquid = (f.water + f.retained) / carrier,
        fibre = (f.fibre + f.residue) / fibreDose;
      const active = f.filled;
      const visible = active > 0.0001;
      pool.mesh.visible = visible && fibre > 0.0001;
      const wetness = liquid / Math.max(0.001, active);
      pool.mesh.material.color.copy(dry).lerp(wet, wetness);
      pool.mesh.material.roughness = 0.39 - wetness * 0.3;
      const center = -43 + 82 * f.progress + 2 * sin(t * 0.7);
      const width = (38 + 21 * wetness) * active ** 0.38;
      const fill = (0.075 + 0.925 * wetness ** 0.74) * active ** 0.28;
      junction = 146 - 194 * smooth(0.74, 1, f.progress);
      film.fill(t, center, width, fill, f.uptake, visible, opening);
      wall(t, opening, center, width);
      const coreWidth = width * (0.76 + 0.15 * (1 - wetness));
      // Smooth liquid at first. Lower, denser material and less sloshing later.
      function layer(x: number) {
        const u = (x - center) / coreWidth;
        const wobble = 0.9 * sin(x * 0.21 - 1.7 * t) + 0.53 * sin(0.45 * x + t) + 0.6 * cos(0.1 * x + t);
        const r = radius(x, 1.5 * pi, t) - 2;
        const h = Math.sqrt(Math.max(0, 1 - u * u));
        const bottom = base(x) - r - 1.35;
        const mound = 4 + 31 * fill;
        const horizontal = wobble * 1.64 - 0.73 * bottom;
        const depth = Math.max(1, (mound * (1 - wetness) + horizontal * wetness + wobble) * h);
        return {
          y: bottom + depth * 0.5,
          dy: depth * 0.5,
          dz: Math.min(26, r * 0.76) * Math.sqrt(h * fill),
          h,
        };
      }
      // The haustra are asymmetric. Constrain the surface, strands and
      // bubbles against the wall in their own radial direction.
      const v = v3();
      function confine(p: T.Vector3, pad = 0) {
        const y0 = base(p.x),
          dy = p.y - y0,
          z = p.z,
          limit = radius(p.x, Math.atan2(dy, z), t) - 1.5 - pad;
        const scale = Math.min(1, limit / Math.max(0.001, Math.hypot(dy, z)));
        p.set(
          p.x,
          y0 + dy * scale,
          Math.min(z * scale, film.frontAt(p.x, t) - (pad === 0 ? 1.02 : pad) - 0.25),
        );
      }
      let count = 0,
        gas = 0;
      if (pool.mesh.visible) {
        for (let i = 0; i <= pool.rows; i++) {
          const u = (2 * i) / pool.rows - 1,
            x = center + coreWidth * u;
          const l = layer(x);
          for (let j = 0; j <= pool.columns; j++) {
            const a = (2 * pi * j) / pool.columns,
              k = i * (1 + pool.columns) + j;
            const fine =
              (sin(0.7 * x + 9 * a) + 0.4 * cos(0.3 * x - 12 * a) + 0.4 * sin(x + 6 * a + t)) *
              (1 - 0.64 * wetness);
            const r = 1 + 0.094 * fine * (1 - wetness);
            confine(v.set(x, l.y + l.dy * sin(a) * r, l.dz * cos(a) * r));
            pool.points.setXYZ(k, x, v.y, v.z);
            const s = 0.72 + 0.14 * fine + 0.25 * sin(a) - 0.1 * cos(2.4 * a + 0.18 * x);
            pool.color.setXYZ(k, s, s, s);
          }
        }
        pool.finish();
        const a0 = v3(),
          a1 = v3(),
          delta = v3();
        for (let i = 0; i < 96 && i < 83 * Math.sqrt(fibre); i++) {
          const u = 0.79 * (2 * noise(i + 303) - 1),
            offset = 2 * pi * noise(i + 110);
          const arc = 0.1 + 2.8 * noise(i + 55);
          const len = (4 + 7 * noise(i * 3)) * Math.sqrt(fibre);
          for (let j = 0; j <= 7; j++) {
            const h = j / 7;
            const x = center + u * coreWidth + len * (h - 0.5) + 2.6 * sin(0.88 * t + offset);
            const a = arc + 0.32 * sin(h * 4 + offset + 0.48 * t) + 0.24 * sin(t + offset);
            const l = layer(x);
            a1.set(x, l.y + l.dy * sin(a) + 0.35 * sin(20 * h), l.dz * cos(a) + 0.7);
            confine(a1, 0.16);
            if (j > 0) {
              tmp.position.lerpVectors(a0, a1, 0.5);
              delta.subVectors(a1, a0);
              tmp.scale.set(0.8, delta.length() + 0.29, 0.7);
              tmp.quaternion.setFromUnitVectors(along, delta.normalize());
              tmp.updateMatrix();
              fibres.setMatrixAt(count++, tmp.matrix);
            }
            a0.copy(a1);
          }
        }
        if (f.breakdown > 0)
          for (let i = 0; i < 44; i++) {
            const age = (t * 0.39 + noise(44 + i)) % 1;
            const x = center + coreWidth * (1.6 * noise(i + 90) - 0.8) + sin(t + i);
            const l = layer(x),
              a = 1.4 + cos(i * 1.9);
            tmp.position.set(x, l.y + l.dy * sin(a) + age * (5 + 13 * wetness) - 1, l.dz * cos(a));
            confine(tmp.position, 3);
            tmp.scale.setScalar((1.3 + 1.7 * noise(451 + i)) * sat(f.breakdown * 3.7) * sin(pi * age));
            tmp.updateMatrix();
            bubbles.setMatrixAt(gas++, tmp.matrix);
          }
      }
      instancedEnd(fibres, count);
      instancedEnd(bubbles, gas);
      d.focus(
        (target === "water" && !visible) || (target === "gas" && !gas) || (target === "fibre" && !count)
          ? ""
          : target,
        target === "water" || target === "lining" ? cutSurfaces : undefined,
      );
    },
  };
}

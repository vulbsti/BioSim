import * as T from "three";
import { type Section, scatter, spot } from "./cells";
import { sheet, tissue, v3, pi, noise, cos, sin, smooth } from "./tissue";
import type { Inside, Surface } from "./clearance";
import { columns, edgeRoots, sectionInset } from "./ciliaryStroke";
import { airwayRow } from "./airwayRow";

// Bend each shared surface in its own coordinates before instancing.
function organelle(folded: boolean) {
  const g = new T.SphereGeometry(1, folded ? 14 : 32, folded ? 14 : 23);
  const v = g.attributes.position;
  for (let i = 0; i < v.count; i++) {
    const x = v.getX(i),
      y = v.getY(i),
      z = v.getZ(i);
    if (folded) {
      const r = 0.88 + 0.15 * cos(7 * y + 0.64 * x) + 0.054 * sin(y * 20);
      v.setXYZ(i, x * r + 1.18 * (y * y - 0.41) + 0.25 * sin(3 * y), y, z * r);
    } else {
      const lobe = 1 + 0.044 * sin(y * 5 + x * 3) + 0.032 * cos(11 * x + y * 4);
      v.setXYZ(i, x * lobe + 0.091 * (y * y - 0.37), y * (1 + 0.05 * sin(6 * x)), z * lobe);
    }
  }
  g.computeVertexNormals();
  return g;
}
// A section through a staggered row of cell bodies. The top of a
// ciliated cell follows its own root site. Its neighbours share the
// boundary and widen or narrow as the section passes the nucleus.
export function ciliatedWall(s: Section, point: Surface) {
  const p = v3();
  function layer(capacity: number, lit: boolean) {
    const skin = tissue(lit ? 0xffbf81 : 0xf69885, "edge", 0.44, 1.85, 0.067);
    const start = skin.onBeforeCompile;
    skin.customProgramCacheKey = () => "ciliated-column";
    skin.onBeforeCompile = function (shader, renderer) {
      start.call(this, shader, renderer);
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
        // Trace the lateral membranes and the grain inside the cell,
        // keeping the pigment registered to its changing cross-section.
        vec2 local=vec2(surfaceUV.x,surfaceUV.y*2.67);
        float fleck=tissueField(vec3(local*14.,speck+.32*medium));
        float threads=tissueField(vec3(local*vec2(7.,2.),medium));
        float wall=1.-smoothstep(.004,.04,abs(fract(local.x+.5)-.5));
        float granule=smoothstep(.62,.85,fleck);
        diffuseColor.rgb*=.69+.39*threads+.29*fleck;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.19,.018,.021),.39*granule);
        diffuseColor.rgb+=vec3(.53,.24,.125)*(.52*wall+.34*(1.-smoothstep(.16,.34,fleck)));
        bumpHeight+=.17*threads+.088*granule+.07*wall;
        #include <roughnessmap_fragment>
      `,
      );
    };
    const panels = Array.from({ length: capacity }, () => {
      const grid = sheet(26, 46);
      const mesh = s.add("lining", new T.Mesh(grid.g, skin));
      return { grid, mesh };
    });
    const body = tissue(lit ? 0x974059 : 0x7e3451, "vessel", 0.48, 3.1, 0.075);
    const nuclei = scatter(s, "lining", organelle(false), body, capacity);
    const dense = spot(0x421937, 0.025);
    const dots = scatter(s, "lining", new T.SphereGeometry(1, 9, 7), dense, capacity * 6);
    const energy = tissue(lit ? 0xe6913d : 0xc36a38, "vessel", 0.39, 2.21, 0.035);
    const cluster = scatter(s, "lining", organelle(true), energy, capacity * 17);
    const cap = spot(lit ? 0xffd181 : 0xc77953, 0.045);
    const roots = scatter(s, "lining", new T.SphereGeometry(1, 9, 7), cap, capacity * edgeRoots.length);
    const paints = [skin, body, dense, energy, cap];
    let next = 0;
    function build(
      i: number,
      lo: number,
      hi: number,
      centre: number,
      a: number,
      front: number,
      r: Inside,
      tuft: boolean,
    ) {
      const { grid, mesh } = panels[next++];
      mesh.visible = true;
      mesh.userData.column = i;
      const span = hi - lo,
        depth = 2.24 + 1.08 * noise(i + 301);
      const reach = 4.44 + 0.27 * cos(i * 2);
      const basis = pi * 0.5 + a;
      const uv = grid.g.getAttribute("uv");
      // Both cells evaluate their shared seam at the same phase.
      function seam(j: number, t: number) {
        return (0.00146 * sin(j * 9 + t * 8) + 0.00055 * sin(j * 2.1 + t * 20)) * sin(pi * t);
      }
      for (let x = 0, k = 0; x <= grid.rows; x++) {
        const f = x / grid.rows,
          bulge = sin(pi * f),
          border = smooth(0, 0.3, bulge);
        for (let y = 0; y <= grid.columns; y++, k++) {
          const cap = Math.max(0, 1 - y / 7);
          const t = Math.max(0, (y - 7) / (grid.columns - 7));
          const u = lo + span * f + seam(i, t) * (1 - f) + seam(i + 1, t) * f;
          const h = t * (4.38 + (reach - 4.38) * bulge);
          const radius = r(u, front);
          const lump =
            0.43 * bulge * smooth(0, 0.06, t) * (0.78 + 0.22 * cos(9 * t + 31 * i)) +
            0.06 * bulge * sin(38 * f + i) * sin(pi * t);
          point(u, front - lump / radius + cap * 0.065, radius + h - 0.065 * sin(pi * cap * 0.81) * bulge, p);
          grid.points.setXYZ(k, p.x, p.y, p.z);
          uv.setXY(k, i + f, t);
          const rim = 0.54 + 0.5 * border;
          const tone =
            rim *
            (0.85 + 0.19 * noise(i + 31) + 0.05 * cos(22 * t + 2 * f)) *
            (1 - 0.24 * t) *
            (0.76 + 0.24 * bulge);
          const band = 0.23 * Math.exp(-Math.pow((t - 0.062) * 35, 2));
          grid.color.setXYZ(
            k,
            tone + band,
            tone * (0.79 + 0.21 * bulge + 0.13 * t) + band,
            tone * (0.89 + 0.29 * t) + band * 0.8,
          );
        }
      }
      uv.needsUpdate = true;
      grid.finish();
      const set = (u: number, h: number, z: number) => {
        const rad = r(u, front);
        point(u, front - z / rad, rad + h, p);
      };
      const u =
        lo + (0.48 + 0.07 * noise(i)) * span + 0.5 * (seam(i, depth / reach) + seam(i + 1, depth / reach));
      const long = 0.55 + 0.34 * noise(i + 13);
      const wide = Math.min(0.56, span * 32);
      set(u, depth, 0.42);
      nuclei.put(p.x, p.y, p.z, wide, long, 0.216, 0, basis, 0.22 * sin(i * 8));
      for (let n = 0; n < 6; n++) {
        const angle = n * 2.4 + i * 1.1;
        const scale = n === 0 ? 0.09 + 0.04 * noise(3 * i) : 0.023 + 0.038 * noise(n + i * 31);
        const d = 0.23 + 0.49 * noise(i + 6 * n);
        set(
          u + (d * wide * cos(angle)) / 111,
          depth + d * long * sin(angle),
          0.41 + 0.215 * Math.sqrt(1 - d * d),
        );
        dots.put(p.x, p.y, p.z, scale, scale * 1.17, scale * 0.78, 0, basis);
      }
      if (!tuft) return;
      const count = 11 + Math.floor(7 * noise(i + 901));
      for (let j = 0; j < count; j++) {
        const key = i * 511 + j;
        const x = 0.13 + 0.74 * ((0.618 * j + noise(i * 91)) % 1);
        const h = 0.36 + (0.94 + 0.38 * sin(5 * i)) * noise(key + 101) + 0.46 * noise(i + 621) * x;
        set(lo + span * x, h, (0.345 + 0.15 * noise(key + 19)) * sin(pi * x));
        cluster.put(
          p.x,
          p.y,
          p.z,
          0.043 + 0.04 * noise(key + 7),
          0.132 + 0.17 * noise(key + 5),
          0.067,
          0,
          basis + 0.48 * (noise(key + 11) - 0.5),
          3.66 * (noise(key) - 0.5),
        );
      }
      for (const hair of edgeRoots) {
        const origin = centre + hair.du;
        const length = 0.14 * hair.span;
        const rad = r(origin, front);
        // Span the near part of the cap from the shaft to the cut face.
        const a0 = front + sectionInset + hair.da;
        point(origin, a0, rad + 0.067, p);
        const dx = p.x,
          dy = p.y,
          dz = p.z;
        const f = (origin - lo) / span;
        set(origin, 0.067 + length, 0.32 * sin(pi * f));
        const depth = Math.hypot(p.y - dy, p.z - dz);
        const w = 0.027 * hair.span;
        roots.put(
          dx,
          (p.y + dy) * 0.5,
          (p.z + dz) * 0.5,
          w,
          depth * 0.59,
          w,
          0,
          Math.atan2(p.z - dz, p.y - dy),
        );
      }
    }
    function finish() {
      for (let n = next; n < capacity; n++) panels[n].mesh.visible = false;
      next = 0;
      for (const g of [nuclei, dots, cluster, roots]) g.end();
    }
    function opacity(alpha: number) {
      for (const m of paints) {
        if (m.transparent !== alpha < 1) m.needsUpdate = true;
        m.transparent = alpha < 1;
        m.opacity = alpha;
        m.depthWrite = true;
      }
    }
    return { build, finish, opacity };
  }
  const wall = layer(26, false),
    chosen = layer(1, true);
  let row: ReturnType<typeof airwayRow>,
    centres: number[] = [];
  function build(id: number, a: number, r: Inside, selected: number) {
    row = airwayRow(id);
    centres = Array.from({ length: columns }, (_, i) => row.byColumn.get(i)?.u ?? (i + 0.5) / columns);
    for (let i = 0; i < columns; i++) {
      const lo = Math.max(row.low, i ? (centres[i - 1] + centres[i]) / 2 : 0);
      const hi = Math.min(row.high, i + 1 < columns ? (centres[i] + centres[i + 1]) / 2 : 1);
      if (hi - lo < 0.0001) continue;
      (i === selected ? chosen : wall).build(i, lo, hi, centres[i], a, row.front, r, row.byColumn.has(i));
    }
    wall.finish();
    chosen.finish();
  }
  function pick(u: number) {
    let i = 0;
    for (let j = 1; j < columns; j++) if (Math.abs(u - centres[j]) < Math.abs(u - centres[i])) i = j;
    return row.byColumn.get(i);
  }
  return {
    build,
    pick,
    focus: (selected: number, dim: boolean) => {
      wall.opacity(selected ? 0.29 : dim ? 0.76 : 1);
      chosen.opacity(1);
    },
  };
}

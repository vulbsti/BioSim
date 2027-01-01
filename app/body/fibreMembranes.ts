import { foldX, destinations } from "./fibreExchange";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Section } from "./cells";
import { cos, sin, pi, v3, noise, tissue, sheet } from "./tissue";

// A section through the outer rim of the fibre. The packet is a
// representative patch. Bundles behind it retain their striations.
export const repeatLength = 0.594;
export function reticulum(scene: Section) {
  const lattice: T.BufferGeometry[] = [],
    tubules: T.BufferGeometry[] = [];
  function wrap(curve: T.CatmullRomCurve3, r: number, row: number) {
    const shift = 0.038 * sin(row * 4.6);
    const start = curve.points[0].x,
      end = curve.points.at(-1)!.x,
      span = end - start;
    const point = (x: number, a: number) => {
      const p = curve.getPoint((x - start) / span);
      const d = r + 0.006 + 0.004 * cos(a * 3 + 4 * x);
      p.y += d * sin(a);
      p.z += d * cos(a);
      return p;
    };
    // Two repeating contacts around each band. Only the front half is
    // exposed here. The centre tube and the adjacent cisterns are distinct.
    let previous: number | undefined;
    for (let i = -8; i <= 8; i++) {
      for (const dir of [-1, 1]) {
        const mid = (i + 0.5 + dir * 0.28) * repeatLength + shift;
        if (mid < start + 0.075 || mid > end - 0.075) continue;
        for (const off of [-1, 0, 1]) {
          const path = Array.from({ length: 12 }, (_, k) => {
            const a = -1.59 + (3.18 * k) / 11;
            return point(mid + 0.015 * off + 0.008 * sin(a * 3 + i + row) + 0.007 * cos(5 * a + 2 * row), a);
          });
          const arm = new T.TubeGeometry(new T.CatmullRomCurve3(path), 14, off ? 0.0076 : 0.0048, 4);
          (off ? lattice : tubules).push(arm);
        }
        if (previous !== undefined) {
          const left = previous;
          for (let k = 0; k < 6; k++) {
            const a = -1.33 + k * 0.523 + 0.16 * sin(2 * row + k + i * 3.7);
            const spread = 0.23 * sin(3.2 * k + 4 * row + i * 0.3);
            const path = Array.from({ length: 7 }, (_, j) => {
              const t = j / 6;
              const b = a + spread * sin(pi * t) + 0.092 * cos(4 * t + k - 2 * row);
              return point(
                left +
                  0.015 +
                  t * (mid - left - 0.03) +
                  0.008 * sin(b * 3 + i + row) +
                  0.007 * cos(5 * b + 2 * row),
                b,
              );
            });
            lattice.push(
              new T.TubeGeometry(
                new T.CatmullRomCurve3(path),
                6,
                0.003 + 0.0032 * noise(84 * k + row + i * 5),
                4,
              ),
            );
          }
        }
        previous = mid;
      }
    }
  }
  function finish() {
    for (const [list, color] of [
      [lattice, 0xc8826c],
      [tubules, 0xe9bd8b],
    ] as const) {
      const mesh = mergeGeometries(list);
      scene.add("reticulum", new T.Mesh(mesh, tissue(color, "vessel", 0.47, 34, 0.001)));
      for (const g of list) g.dispose();
    }
  }
  return { wrap, finish };
}

// Warmth represents combined skeletal muscle oxygen use. A separate
// moving highlight identifies the fold receiving a symbolic load. It
// never assigns the organ-level measurement to one mitochondrion.
function innerFold(paint: T.MeshStandardMaterial, work: T.Vector3) {
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "muscle-inner-fold";
  paint.onBeforeCompile = (s, r) => {
    base.call(paint, s, r);
    s.uniforms.foldWork = { value: work };
    s.vertexShader =
      "attribute vec2 foldSeat;varying vec2 crest;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ncrest=foldSeat;");
    s.fragmentShader =
      "uniform vec3 foldWork;varying vec2 crest;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      #include <roughnessmap_fragment>
      float along=surfaceUV.x;
      float edge=pow(abs(cos(surfaceUV.y*6.283)),3.);
      float ridge=.67+.23*edge+.21*cos(along*8.+pores+crest.x*5.);
      // Keep dim crests at low demand and reveal more of each fold
      // before the whole field reaches full gold.
      float activeFold=smoothstep(.27,1.,foldWork.x);
      float lit=smoothstep(.03,.72,activeFold+.32*(crest.y-.5));
      float golden=activeFold*(.16+.84*lit)*(.25+.77*ridge+.25*crest.y);
      float arrival=foldWork.y-abs(crest.x-.5)*1.41-.19*along;
      float flash=(1.-smoothstep(.015,.34,abs(arrival)))*foldWork.z;
      diffuseColor.rgb=mix(vec3(.177,.038,.021),vec3(.97,.44,.064),min(1.,.15+golden+.61*flash));
      totalEmissiveRadiance+=vec3(1.,.53,.095)*golden*.86+vec3(1.,.87,.43)*flash*1.5;
      bumpHeight+=.39*ridge+.28*edge;
      roughnessFactor-=.077*activeFold;
      `,
      );
  };
}

// The gold outer membrane is cut back on the viewer's side. Show
// narrow folds anchored alternately along either side of the opening.
export function organelles(scene: Section, axis: (x: number) => number) {
  // Retain a separately lit membrane and folds for each receiving site.
  const parts = Array.from({ length: destinations.length + 1 }, () => ({
    shells: [] as T.BufferGeometry[],
    lips: [] as T.BufferGeometry[],
    folds: [] as T.BufferGeometry[],
  }));
  const work = parts.map(() => v3());
  const receivers = destinations.map(() => new Set<T.Material>());
  const sites: T.Vector3[] = [];
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 8; i++) {
      if ((i === 7 && row === 0) || (i === 6 && row === 2)) continue;
      const { shells, lips, folds } = parts[row === 0 ? destinations.indexOf(i) + 1 : 0];
      const k = row * 8 + i;
      const x = foldX(i, row);
      const a = 0.74 - row * 0.76 + 0.246 * cos(i * 4.6 + k * 0.3);
      const center = v3(x, axis(x) + 1.478 * sin(a), 1.478 * cos(a));
      if (!row) sites.push(center.clone().add(v3(0, 0, 0.07)));
      const length = 0.298 + 0.208 * noise(k + 1);
      const radius = 0.119 + 0.054 * noise(k + 2);
      const rot = new T.Quaternion().setFromAxisAngle(
        v3(0, -sin(a), cos(a)),
        0.75 * sin(k * 6.05 + 1) + 0.32 * cos(k * 3.72),
      );
      const width = (u: number) =>
        radius *
        Math.pow(Math.max(0, sin(u * pi)), 0.42) *
        (0.92 + 0.14 * cos(13 * u + k) + 0.094 * sin(24 * u + 2 * k));
      function place(u: number, y: number, z: number) {
        const p = v3(length * (2 * u - 1), y + 0.041 * sin(2 * pi * u + k), z + 0.024 * cos(8 * u - k))
          .applyQuaternion(rot)
          .add(center);
        const h = axis(p.x),
          dy = p.y - h;
        const f = Math.min(1, 1.667 / Math.hypot(dy, p.z));
        p.y = h + dy * f;
        p.z *= f;
        return p;
      }
      function edge(u: number, v: number) {
        const angle = 1.17 + v * (2 * pi - 2 * 1.17) + 0.1 * cos(u * 12 + k);
        const r = width(u) * (1 + 0.073 * sin(3 * angle + 5 * u + k));
        return place(u, r * sin(angle), r * cos(angle));
      }
      const shell = sheet(39, 18);
      for (let j = 0; j <= shell.rows; j++) {
        const u = j / shell.rows;
        for (let h = 0; h <= shell.columns; h++) {
          const v = h / shell.columns;
          const p = edge(u, v);
          const b = j * (shell.columns + 1) + h;
          shell.points.setXYZ(b, p.x, p.y, p.z);
          const tone = 0.41 + 0.46 * Math.pow(Math.abs(v * 2 - 1), 1.7) + 0.08 * sin(23 * u + k);
          shell.color.setXYZ(b, tone, tone * 0.78, tone * 0.69);
        }
      }
      shell.finish();
      shells.push(shell.g);
      for (const end of [0, 1]) {
        const rim = Array.from({ length: 40 }, (_, j) => edge(j / 39, end));
        lips.push(new T.TubeGeometry(new T.CatmullRomCurve3(rim), 40, 0.0103, 6));
      }
      const n = 7 + Math.floor(5 * noise(9 * k));
      for (let t = 0; t < n; t++) {
        const u = 0.084 + (0.836 * (t + 0.26 * noise(t * 17 + k))) / n;
        const dir = t % 2 ? 1 : -1;
        const d = 0.56 + 0.27 * noise(t * k + 21);
        const skew = 0.016 + 0.02 * sin(k + t);
        const fold = sheet(14, 8);
        const seat = new T.BufferAttribute(new Float32Array(fold.points.count * 2), 2);
        fold.g.setAttribute("foldSeat", seat);
        for (let b = 0; b <= fold.rows; b++) {
          const h = b / fold.rows;
          const v = dir * (0.97 - (0.97 + d) * h);
          for (let j = 0; j <= fold.columns; j++) {
            const phi = (2 * pi * j) / fold.columns;
            const s =
              u +
              skew * sin(h * 3.4) +
              0.018 * cos(phi) * (0.61 + 0.48 * sin(pi * h)) +
              0.006 * sin(12 * h + k);
            const r = width(s);
            const p = place(s, r * v, r * (0.46 * sin(phi) - 0.024 + 0.16 * sin(h * 3.9 + u)));
            const index = b * (fold.columns + 1) + j;
            fold.points.setXYZ(index, p.x, p.y, p.z);
            seat.setXY(index, u, noise(k * 13 + t));
          }
        }
        fold.finish();
        folds.push(fold.g);
      }
    }
  }
  for (const [group, { shells, lips, folds }] of parts.entries()) {
    for (const [list, material] of [
      [shells, tissue(0xdb7429, "mucosa", 0.51, 23, 0.003)],
      [lips, tissue(0xffb856, "vessel", 0.41, 21, 0.0012)],
      [folds, tissue(0xe29a39, "vessel", 0.45, 23, 0.0016)],
    ] as const) {
      if (list === folds) innerFold(material, work[group]);
      if (group) receivers[group - 1].add(material);
      const part = scene.add("mitochondria", new T.Mesh(mergeGeometries(list), material));
      if (group) part.userData.receiver = group;
      for (const g of list) g.dispose();
    }
  }
  return { sites, receivers, work };
}

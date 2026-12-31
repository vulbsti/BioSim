import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { v3, sin, cos, pi, noise, tissue, sheet } from "./tissue";
import { reticulum, repeatLength } from "./fibreMembranes";
import type { Section } from "./cells";

// Enlarged window through one muscle cell. Keep the filament geometry
// fixed in material coordinates so its bands travel with the fibre.
const long = 5.13,
  R = 1.61;
export function axis(x: number) {
  return -0.33 + 0.046 * x + 0.07 * sin(x * 0.64);
}
function ring(x: number, a: number, i: number) {
  return (
    1 + 0.035 * sin(5 * a + x * 0.28 + i) + 0.021 * sin(3 * a - x * 0.21) + 0.009 * sin(13 * a + 0.74 * x)
  );
}
function banded(color: number, wide = false) {
  const material = new T.MeshStandardMaterial({ side: T.DoubleSide, color, roughness: wide ? 0.47 : 0.39 });
  material.customProgramCacheKey = () => (wide ? "fibre-coat" : "fibre-core");
  material.onBeforeCompile = (s) => {
    s.vertexShader =
      "varying vec3 ref;varying vec2 po;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n ref=position;po=uv;");
    s.fragmentShader =
      "varying vec3 ref;varying vec2 po;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
  #include <color_fragment>
  vec3 p=ref;
  float shift=.038*sin(4.6*floor((p.y+.33-.046*p.x-.07*sin(.64*p.x))/.285+.5));
  float w=sin(6.8*p.y+.64*p.x)+sin(4.7*p.z+1.16*p.x);
  float band=(p.x-shift)*${((2 * Math.PI) / repeatLength).toFixed(6)}+.079*w+.061*cos(p.y*21.+5.6*p.z);
  float b=cos(band);
  float stria=po.y*6.2832*${wide ? "139." : "18."}+.47*w+p.x*1.21;
  float line=.87+.08*cos(stria)+.09*sin(3.*stria+.4*w+p.x*2.5)+.035*sin(5.6*stria+w*2.);
  float fiber=.93+.082*sin(stria*.29+.44*w);
  float show=1.-smoothstep(.35,1.9,fwidth(band));
  float disc=smoothstep(.958,.998,b);
  float centre=1.-smoothstep(-1.,-.819,b);
  float thin=smoothstep(.013,.48,b);
  float rag=sin(p.z*82.+.33*stria)+sin(p.x*126.+w)+sin(91.*p.y+p.x*61.);
  float stripe=smoothstep(.024,.94,thin)*${wide ? ".06" : ".147"}*show;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.796,.39,.29),stripe);
  diffuseColor.rgb*=line*fiber*(1.-.49*disc*show+.098*centre*show)*(.98+.042*rag+.11*sin(p.z*6.3+p.y*4.2)*sin(p.x*2.3));
  `,
      );
  };
  return material;
}
function filled(shape: T.BufferGeometry[], name: string, m: T.Material, scene: Section) {
  const g = mergeGeometries(shape);
  const mesh = scene.add(name, new T.Mesh(g, m));
  for (const p of shape) p.dispose();
  return mesh;
}
export function sheath(scene: Section) {
  const sleeve = sheet(72, 106),
    rim = [sheet(72, 5), sheet(72, 5)];
  const coat = banded(0xc56558, true);
  const edge = tissue(0xf79576, "edge", 0.43, 6, 0.032);
  scene.add("tissue", new T.Mesh(sleeve.g, coat));
  for (const plan of rim) scene.add("tissue", new T.Mesh(plan.g, edge));
  const boundary = R + 0.14;
  let old = -1;
  let extended = false;
  return (amount: number, following = false) => {
    if (old === amount && following === extended) return;
    old = amount;
    extended = following;
    const angle = 1.34 * amount;
    const around = (point: typeof sleeve, u: number, a: number, d: number, i: number, j: number) => {
      const x = (u - 0.5) * (long + (extended ? 4.2 : 0)) * 2;
      const r = d * (0.55 + 0.45 * ring(x, a, 0));
      point.points.setXYZ(i * (point.columns + 1) + j, x, axis(x) + r * sin(a), r * cos(a));
    };
    for (let i = 0; i <= sleeve.rows; i++) {
      const u = i / sleeve.rows;
      for (let j = 0; j <= sleeve.columns; j++) {
        const a = angle + ((2 * pi - 2 * angle) * j) / sleeve.columns;
        around(sleeve, u, a, boundary, i, j);
      }
      for (const [k, s] of rim.entries()) {
        for (let j = 0; j <= s.columns; j++) {
          const t = j / s.columns;
          around(s, u, (k ? -1 : 1) * (angle - 0.022 * sin(pi * t)), boundary - 0.19 * t, i, j);
        }
      }
    }
    sleeve.finish();
    for (const s of rim) s.finish();
  };
}

export function nearby(scene: Section) {
  const layer = banded(0x733739, true);
  const rest = [
    // Leave the working capillary a clear channel along the top of the window.
    [3.29, -1.72, 1.63],
    [-3.14, -1.5, 1.42],
    [0.08, -3.1, 1.51],
    [2.48, -4.74, 1.31],
    [-2.58, -4, 1.58],
  ];
  const ends: T.BufferGeometry[] = [];
  const walls = rest.map(([y, z, r], i) => {
    const body = sheet(56, 62);
    for (let j = 0; j <= body.rows; j++) {
      const x = 11.2 * (j / body.rows - 0.5);
      for (let k = 0; k <= body.columns; k++) {
        const a = (2 * pi * k) / body.columns;
        const rad = r * ring(x, a, i + 5);
        body.points.setXYZ(j * (body.columns + 1) + k, x, axis(x) + y + rad * sin(a), z + rad * cos(a));
      }
    }
    for (let j = 0; j < body.color.count; j++) {
      const p = body.points.getX(j);
      const f = 1 - 0.96 * Math.pow(Math.abs(p / 5.6), 6);
      body.color.setXYZ(j, f, f, f);
    }
    body.finish();
    for (const x of [-5.6, 5.6]) {
      const disc = sheet(8, 62);
      for (let j = 0; j <= disc.rows; j++)
        for (let k = 0; k <= disc.columns; k++) {
          const a = (2 * pi * k) / disc.columns,
            u = j / disc.rows;
          const d = u * r * ring(x, a, i + 5);
          disc.points.setXYZ(j * (disc.columns + 1) + k, x, axis(x) + y + d * sin(a), z + d * cos(a));
        }
      disc.finish();
      ends.push(disc.g);
    }
    return body.g;
  });
  filled(ends, "tissue", tissue(0x562938, "vessel", 0.72, 9, 0.08), scene);
  layer.vertexColors = true;
  filled(walls, "tissue", layer, scene);
  // Pale connective threads between adjacent fibres.
  const seams: T.BufferGeometry[] = [];
  for (let i = 0; i < 32; i++) {
    const a = (i % 2 ? 1 : -1) * (1.74 + noise(i) * 0.36);
    const path = Array.from({ length: 17 }, (_, j) => {
      const x = 10.8 * (j / 16 - 0.5);
      return v3(x, axis(x) + a + 0.18 * sin(x * 1.6 + i), -0.54 + 0.18 * cos(x + i));
    });
    seams.push(new T.TubeGeometry(new T.CatmullRomCurve3(path), 28, 0.004 + 0.01 * noise(i + 9), 4));
  }
  filled(
    seams,
    "tissue",
    new T.MeshStandardMaterial({
      color: 0xf3be99,
      roughness: 0.52,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
    scene,
  );
}

export function contractile(scene: Section) {
  const beyond: T.BufferGeometry[] = [];
  const list: T.BufferGeometry[] = [],
    ends: T.BufferGeometry[] = [];
  const net = reticulum(scene);
  const rot = new T.Quaternion().setFromUnitVectors(v3(0, 0, 1), v3(1, 0, 0));
  for (let row = -5; row <= 5; row++) {
    for (let col = -5; col <= 5; col++) {
      const y = row * 0.285,
        z = (col + (row & 1) * 0.5) * 0.322;
      if (Math.hypot(y, z) > 1.344) continue;
      const r = 0.146 + 0.011 * sin(5 * row + 7 * col);
      const tail = long - 0.15 + 0.15 * cos(row + col);
      const strand = (j: number) => {
        const x = -long + ((long + tail) * j) / 20;
        return v3(x, axis(x) + y + 0.016 * cos(x + y * 3 + z * 4), z + 0.014 * sin(x * 0.87 + z));
      };
      const trace = Array.from({ length: 21 }, (_, i) => strand(i));
      // Continue the same filaments beyond the cut when riding near
      // either end. No new sites of oxygen use are added there.
      for (const begin of [-9, 20]) {
        const extension = Array.from({ length: 10 }, (_, j) => strand(begin + j));
        beyond.push(new T.TubeGeometry(new T.CatmullRomCurve3(extension), 18, r, 12));
      }
      const curve = new T.CatmullRomCurve3(trace);
      list.push(new T.TubeGeometry(curve, 69, r, 18));
      if (Math.hypot(y, z + 0.322) > 1.344 && z > 0.42) net.wrap(curve, r, row);
      for (const k of [0, 20]) {
        const p = trace[k];
        const disc = new T.CircleGeometry(r, 12).applyQuaternion(rot).translate(p.x, p.y, p.z);
        ends.push(disc);
      }
    }
  }
  net.finish();
  const striated = banded(0x9d3736);
  striated.side = T.FrontSide;
  filled(list, "contractile", striated, scene);
  const caps = filled(ends, "contractile", tissue(0xf5836d, "vessel", 0.53, 7, 0.034), scene);
  const spans = filled(beyond, "contractile", striated, scene);
  spans.visible = false;
  return (follow: boolean) => {
    caps.visible = !follow;
    spans.visible = follow;
  };
}

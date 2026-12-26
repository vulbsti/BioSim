import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { focusAt, retinaX, type Optics } from "../simulation/focus";
import { diorama, tissue, v3, sheet, noise, pi, smooth, bump, type InteriorScene } from "./tissue";

// Right fundus as seen from the lens. The spherical map preserves radial
// distance from the visual axis. Positive u is nasal, positive v superior.
// All distances in mm. The branch layout is an illustration, not a tracing.
export const nerveHead = { u: 4.75, v: 0.65 };
export function retinaPoint(u: number, v: number, depth = 0) {
  const length = Math.hypot(u, v),
    angle = length / retinaX;
  const s = length > 0 ? Math.sin(angle) / length : 1 / retinaX;
  return v3(Math.cos(angle), v * s, -u * s).multiplyScalar(retinaX - depth);
}

const discRadius = (u: number, v: number) => Math.hypot((u - nerveHead.u) / 0.85, (v - nerveHead.v) / 0.95);
function discRelief(r: number) {
  return 0.021 + 0.112 * bump((r - 0.62) / 0.32) + 0.027 * bump(r / 0.26);
}

export function retinalPigment() {
  const m = tissue(0xd87447, "vessel", 0.58, 3, 0.012);
  const apply = m.onBeforeCompile;
  m.customProgramCacheKey = () => "fundus-pigment";
  m.onBeforeCompile = (s, r) => {
    apply.call(m, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float maculaDistance=distance(posLocal,vec3(11.,0.,0.));
    float field=1.-smoothstep(.18,3.4,maculaDistance+.26*(medium-.5));
    vec3 tint=mix(vec3(.65,.139,.038),vec3(.265,.029,.016),field);
    float thin=abs(tissueField(.26*q+medium*.32)-.5);
    // Choroidal mottling behind a softly illuminated receptive layer.
    tint*=.73+.27*marbling+.17*pores+.1*speck-.14*(1.-smoothstep(.009,.066,thin));
    // Soft striations sweep toward the exit of the optic nerve.
    vec3 disc=vec3(9.971,.63,-4.6);
    vec2 local=vec2(dot(posLocal-disc,vec3(.418,0.,.909)),posLocal.y-.63);
    float d=length(local);
    float ray=atan(local.y,local.x)+.12*local.y-.012*local.x*local.y+.005*medium;
    float lines=.56*sin(154.*ray)+.28*cos(367.*ray+.12*d)+.3*cos(296.*ray);
    vec3 sheen=vec3(.12,.073,.036)*(1.-smoothstep(.7,4.1,d))*(.36+.47*lines);
    outgoingLight=mix(outgoingLight,tint,.75)*mix(1.,.74,field)+sheen;
    #include <opaque_fragment>`,
    );
  };
  return m;
}

function head() {
  const surface = sheet(32, 80),
    paint = [];
  const pale = new T.Color(0xffedb6),
    rim = new T.Color(0xf0a067);
  for (let i = 0; i <= 32; i++) {
    const r = i / 32;
    for (let j = 0; j <= 80; j++) {
      const a = (2 * pi * j) / 80;
      const wobble = 1 + 0.023 * Math.cos(5 * a + 0.6) + 0.011 * Math.sin(13 * a);
      const u = nerveHead.u + 0.85 * r * Math.cos(a) * wobble,
        v = nerveHead.v + 0.95 * r * Math.sin(a) * wobble;
      const p = retinaPoint(u, v, discRelief(r));
      surface.points.setXYZ(i * 81 + j, p.x, p.y, p.z);
      paint.push(
        ...pale
          .clone()
          .lerp(rim, smooth(0.15, 0.65, r) * (0.9 - 0.24 * smooth(0.79, 0.98, r)))
          .multiplyScalar(0.94 + 0.07 * Math.sin(a * 33 + 6 * r))
          .toArray(),
      );
    }
  }
  surface.finish();
  surface.g.setAttribute("color", new T.Float32BufferAttribute(paint, 3));
  return new T.Mesh(
    surface.g,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.64,
      emissive: 0x7c4826,
      side: T.DoubleSide,
    }),
  );
}

type UV = [number, number];
// Centre-lines of the main arcades on the retina. The temporal arcades
// pass above and below the macula. Nasal branches fan the other way.
const routes: UV[][] = [
  [
    [4.76, 0.63],
    [4.72, 1.21],
    [4.19, 1.93],
    [3.7, 2.82],
    [2.46, 3.83],
    [0.61, 4.57],
    [-1, 4.46],
    [-3.1, 3.83],
    [-6.2, 2.68],
    [-9, 2.32],
  ],
  [
    [4.78, 0.65],
    [4.67, -0.04],
    [4.11, -0.93],
    [3.89, -1.66],
    [3.24, -2.57],
    [1.79, -3.68],
    [0.6, -4.18],
    [-1.4, -4.36],
    [-4.3, -3.63],
    [-7.8, -3.1],
  ],
  [
    [4.76, 0.67],
    [4.95, 1.2],
    [5.58, 1.89],
    [6.96, 2.85],
    [8.57, 3.36],
    [10.73, 4.81],
    [13, 7.01],
  ],
  [
    [4.78, 0.62],
    [5.02, 0.1],
    [5.91, -0.96],
    [7.63, -1.68],
    [9.28, -2.9],
    [12.1, -4.13],
    [14.88, -4.74],
  ],
];
// Avoid branches of the same tree crossing. An artery may pass over
// a vein. Stop a fine branch before it reaches a larger neighbour.
function cuts(a: T.Vector3, b: T.Vector3, c: T.Vector3, d: T.Vector3) {
  const side = (u: T.Vector3, v: T.Vector3, w: T.Vector3) =>
    (v.x - u.x) * (w.y - u.y) - (v.y - u.y) * (w.x - u.x);
  return side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0;
}
function network(returning: boolean) {
  const occupied: [T.Vector3, T.Vector3][] = [];
  const tips: (() => void)[] = [];
  const tubes: T.BufferGeometry[] = [];
  let seed = returning ? 71 : 121;
  // Each daughter starts on the actual parent spline before it diverges.
  function add(path: T.CatmullRomCurve3, width: number, level: number, base: number) {
    const length = path.getLength();
    const steps = Math.max(7, Math.ceil(length / (level === 0 ? 0.085 : 0.13)));
    const sides = level === 0 ? 10 : 6;
    const tube = sheet(steps, sides);
    const k = seed++;
    const tangent = new T.Vector3(),
      across = new T.Vector3();
    const station = (t: number) => {
      const { x, y } = path.getPointAt(t);
      const r = discRadius(x, y);
      const h =
        (r < 1 ? discRelief(r) : 0) + 0.011 + width * (returning ? 0.21 : 0.68) - 0.2 * bump(r / 0.176);
      return retinaPoint(x, y, h);
    };
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const c = station(t);
      const radius =
        width * (1 - 0.48 * t) * (1 - 0.83 * smooth(0.71, 1, t)) * (1 + 0.042 * Math.sin(11 * t + k));
      tangent.subVectors(station(Math.min(1, t + 0.001)), station(Math.max(0, t - 0.001))).normalize();
      across.crossVectors(c, tangent).normalize();
      const normal = new T.Vector3().crossVectors(tangent, across);
      for (let j = 0; j <= sides; j++) {
        const a = (2 * pi * j) / sides;
        const v = c
          .clone()
          .addScaledVector(across, radius * Math.cos(a))
          .addScaledVector(normal, radius * Math.sin(a));
        const idx = i * (sides + 1) + j;
        tube.points.setXYZ(idx, v.x, v.y, v.z);
        tube.g.getAttribute("uv").setXY(idx, base + t * length, j / sides);
      }
    }
    tube.finish();
    tubes.push(tube.g);
    const line = path.getPoints(path.points.length * 2);
    for (let i = 1; i < line.length; i++) occupied.push([line[i - 1], line[i]]);
    if (level === 2) return;
    // Lay down all four trunks before starting any of the smaller vessels.
    tips.push(() => {
      const count = level === 0 ? 12 : 3;
      for (let i = 0; i < count; i++) {
        const split = 0.1 + ((i + 0.72 * noise(++seed)) * 0.76) / count;
        const src = path.getPointAt(split),
          dir = path.getTangentAt(split);
        const sign = (i + k) % 2 ? -1 : 1;
        const to = Math.atan2(dir.y, dir.x) + sign * (0.48 + 0.75 * noise(++seed));
        const span = (level === 0 ? 3.06 : 1.27) * (0.62 + 0.78 * noise(++seed));
        const next = [src];
        for (let j = 1; j <= 7; j++) {
          const angle = to + 0.36 * (noise(++seed) - 0.5) + sign * j * 0.045;
          const pt = next[j - 1]
            .clone()
            .add(v3(Math.cos(angle), Math.sin(angle), 0).multiplyScalar(span / 7));
          if (
            pt.length() < 0.78 ||
            discRadius(pt.x, pt.y) < 1.14 ||
            occupied.some(([a, b]) => cuts(j === 1 ? src.clone().lerp(pt, 0.075) : next[j - 1], pt, a, b))
          )
            break;
          next.push(pt);
        }
        if (next.length >= 3)
          add(new T.CatmullRomCurve3(next), width * (0.53 - 0.18 * split), level + 1, base + split * length);
      }
    });
  }
  for (const [i, path] of routes.entries()) {
    const points = path.map(([u, v], j) => {
      const sign = i % 2 === 0 ? 1 : -1;
      const offset = returning ? -0.084 : 0.104;
      if (j === 0) return v3(nerveHead.u + offset, nerveHead.v - 0.058 * sign, 0);
      if (j === 1)
        return v3(
          nerveHead.u + offset + (i < 2 ? -0.08 : 0.11),
          nerveHead.v + sign * (0.48 + 1.4 * offset),
          0,
        );
      const gap = (returning ? -1 : 1) * sign;
      const taper = smooth(0, 4, j);
      return v3(
        u + (0.14 + 0.26 * taper) * Math.cos(i * 4 + j) * gap + (noise(++seed) - 0.5) * 0.42 * taper,
        v + gap * (0.063 + 0.218 * taper) + (noise(++seed) - 0.5) * 0.49 * taper,
        0,
      );
    });
    add(new T.CatmullRomCurve3(points), (i < 2 ? 1 : 0.84) * (returning ? 0.084 : 0.068), 0, 0);
  }
  // Short vessels run from near the disc toward the macula. Leave a central opening for the foveal cones.
  for (const sign of [-1, 1]) {
    const t = (returning ? 0.29 : 0.72) * sign;
    add(
      new T.CatmullRomCurve3([
        v3(nerveHead.u + (returning ? -0.084 : 0.104), 0.65, 0),
        v3(4.36, 0.55 + t * 0.37, 0),
        v3(3.47, 0.48 + t * 0.64, 0),
        v3(2.72, 0.18 + t * 1.24, 0),
        v3(1.82, 0.08 + t * 1.19, 0),
        v3(0.83, 0.11 + t * 1.31, 0),
        v3(0.52, t * 0.64, 0),
      ]),
      returning ? 0.038 : 0.031,
      1,
      0,
    );
  }
  for (const draw of tips) draw();
  const merged = mergeGeometries(tubes);
  tubes.forEach((t) => t.dispose());
  return merged;
}

export function addFundus(d: ReturnType<typeof diorama>, inside: boolean) {
  const edge = { value: 1 },
    time = { value: 0 };
  const disc = d.add(inside ? "disc" : "nerve", head());
  const meshes = [disc as T.Mesh];
  for (const returning of [false, true]) {
    const mat = new T.MeshStandardMaterial({
      color: returning ? 0x691725 : 0xc53422,
      roughness: 0.47,
      side: T.DoubleSide,
    });
    mat.customProgramCacheKey = () => "retinal-flow-" + returning;
    mat.onBeforeCompile = (s) => {
      s.uniforms.edge = edge;
      s.uniforms.beat = time;
      s.vertexShader =
        "varying vec3 point;varying float travel;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\npoint=position;travel=uv.x;",
        );
      s.fragmentShader =
        "varying vec3 point;varying float travel;uniform float edge;uniform float beat;\n" +
        s.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        if(point.z>edge*length(point.yz))discard;
        float phase=fract(travel*.235${returning ? "+" : "-"}beat);
        float pulse=smoothstep(.03,.3,phase)*(1.-smoothstep(.3,.49,phase));
        outgoingLight=outgoingLight*.65+diffuseColor.rgb*(.32+.6*pulse);
        #include <opaque_fragment>`,
        );
    };
    const tree = d.add(
      inside ? (returning ? "veins" : "arteries") : "retina",
      new T.Mesh(network(returning), mat),
    );
    if (!inside) tree.raycast = () => {};
    meshes.push(tree);
  }
  return {
    meshes,
    update(dt: number, cut: number) {
      edge.value = Math.cos((cut * pi) / 2);
      time.value = (time.value + 0.47 * dt) % 1;
    },
  };
}

export function fundusScene(): InteriorScene {
  const d = diorama();
  const pigment = retinalPigment();
  pigment.side = T.BackSide;
  const wall = d.add("retina", new T.Mesh(new T.SphereGeometry(retinaX, 192, 144), pigment));
  const bed = addFundus(d, true);
  // Magnify the footprint of the point rather than marking the ray's
  // intersection with empty space behind an out-of-focus retina.
  const m = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    color: 0xffefaa,
    side: T.DoubleSide,
    vertexColors: true,
  });
  const hit = sheet(28, 60);
  const colors = [];
  for (let i = 0; i <= 28; i++) {
    const t = i / 28,
      fade = 1 - smooth(0.32, 1, t);
    for (let j = 0; j <= 60; j++) {
      const theta = (2 * pi * j) / 60;
      hit.points.setXYZ(i * 61 + j, 0, t * Math.cos(theta), t * Math.sin(theta));
      colors.push(1, 1, 1, fade);
    }
  }
  hit.finish();
  hit.g.setAttribute("color", new T.Float32BufferAttribute(colors, 4));
  const spot = d.add("fovea", new T.Mesh(hit.g, m));
  spot.position.x = retinaX - 0.04;
  spot.renderOrder = 7;
  function focus(s: Optics) {
    const r = 0.056 + s.blur * 0.83;
    spot.scale.set(1, r, r);
    m.color.setRGB(1 - 0.54 * s.blur, 0.926 - 0.8 * s.blur, 0.38 - 0.54 * s.blur);
  }
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const first = ray.intersectObjects([...bed.meshes, wall], false)[0];
      if (first?.object === wall && first.point.distanceTo(v3(retinaX, 0, 0)) < 0.65) return "fovea";
      return first?.object.name;
    },
    update(_, dt, b, name, cut, t, det, study) {
      bed.update(dt, 0);
      d.focus(name === "fovea" ? "retina" : name);
      focus(study?.optics ?? focusAt(true, 0, 5.4));
      m.opacity = !name || name === "fovea" || name === "retina" ? 1 : 0.25;
      pigment.opacity = !name || name === "retina" || name === "fovea" ? 1 : 0.37;
    },
  };
}

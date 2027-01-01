import { returningAt, morsel, rollCoarse, rollFlake, flakeAcross } from "./outletFragments";
import { portionDistance } from "./outletPortion";
import { squeezeSeconds, pulseSpan, gatePulse, mealCurrent } from "./gastricTiming";
import { gastricLining, inletLining, liningCoordinates } from "./gastricLining";
import { fold, foldAt, foldLight, foldAngle, foldNumber } from "./gastricFolds";
import { cutPit, cutSites } from "./gastricPits";
import { mealPulp } from "./mealPulp";
import { poolMargin } from "./poolMargin";
import { gastricFilm } from "./gastricFilm";
import { airFilm, waterSurface } from "./gastricWater";
import { poolLevel, cavity, onPool, mealSurface, underFolds, surfaceSurge, floats } from "./stomachCavity";
import {
  biteId,
  receiving,
  fillingInlet,
  fillingFilmPhase,
  batches,
  atArrival,
  incomingWater,
  arrivalPoint,
  arrivalWave,
} from "./receiving";
import { biteAnchor, biteState, biteSlot, boluses, mixingPool } from "./bolus";
import { serosa, serosaMap } from "./serosa";
import { surfaceOil } from "./surfaceOil";
import { foodLoad } from "./recipe";
import * as T from "three";
import {
  v3,
  sheet,
  tissue,
  diorama,
  noise,
  smooth,
  bump,
  pi,
  sin,
  cos,
  sqrt,
  sat,
  min,
  max,
  type InteriorScene,
} from "./tissue";
import { timeLabel, type Frame } from "./model";

// Paired contours follow an oblique slice of the atlas stomach. Local +z
// points out of the opened wall. The tube extends beyond the inlet and gate.
// Each row is greater curvature XY, lesser curvature XY, half-depth and z.
const contours = [
  [-28, 82, -45, 76, 9, -5],
  [-23, 64, -39, 59, 9, -4],
  [-14, 44, -31, 35, 10, -3],
  [5, 61, -25, 26, 23, -3],
  [34, 62, -19, 16, 37, -2],
  [55, 47, -14, 6, 43, -1],
  [64, 25, -12, -3, 44, -1],
  [66, 0, -13, -13, 42, 0],
  [60, -26, -15, -20, 39, 1],
  [43, -51, -20, -26, 33, 2],
  [15, -65, -25, -30, 25, 1],
  [-14, -68, -32, -32, 19, 1],
  [-40, -63, -42, -31, 15, 1],
  [-53, -54, -51, -26, 14, 1],
  [-65, -44, -57, -22, 11, 0],
  [-76, -36, -66, -16, 12, -2],
  [-88, -39, -89, -14, 12, -7],
  [-92, -55, -114, -47, 11, -12],
];
const count = 204,
  end = contours.length - 1;
const exit = 14;
const curve = (column: number) =>
  new T.CatmullRomCurve3(
    contours.map((row) => v3(...row.slice(column, column + 3))),
    false,
    "catmullrom",
    0.4,
  );
const outer = curve(0),
  inner = curve(2),
  depth = curve(4);
// Project the two existing curvature splines for orientation in the
// passage. Use the resting outline even as a contraction passes.
export function stomachProfile() {
  return Array.from({ length: 86 }, (_, i) => {
    const u = i / 85,
      a = outer.getPoint(u),
      b = inner.getPoint(u);
    return { a, b, inBowl: u * end < exit - 1 };
  });
}

function crossSection(i: number) {
  const u = i / count,
    t = end * u,
    a = outer.getPoint(u),
    b = inner.getPoint(u),
    d = depth.getPoint(u);
  const dx = (a.x - b.x) / 2,
    dy = (a.y - b.y) / 2;
  const width = Math.hypot(dx, dy);
  const gate = bump((t - exit) / 0.42);
  return {
    i,
    t,
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
    z: d.y,
    dx,
    dy,
    r: d.x,
    width,
    wall: (2.2 + 1.2 * smooth(2, 5, t) + 1.1 * gate) / width,
    stomach: smooth(2, 3.6, t) * (1 - smooth(12, 14, t)),
    gate,
    inlet: smooth(0.46, 1.1, t) * (1 - smooth(1.48, 2.14, t)),
    close: 0,
    stretch: 1,
    throat: 1,
    fold: 1,
    pulse: 0,
  };
}
type Section = ReturnType<typeof crossSection>;
type Grid = ReturnType<typeof sheet>;
function radius(s: Section, f: number) {
  return max(0.023, (s.stretch - s.wall - s.fold * f) * s.throat);
}

const bandColors = [
  0xd98574, 0xc74c46, 0x84282b, 0xb9413f, 0xd26d50, 0xf4bb88, 0xffc6a6, 0xf6946b, 0xcc4a41, 0xfa8364,
].map((c) => new T.Color(c));
function liningColor(grid: Grid, k: number, shade: number, distal: number) {
  grid.color.setXYZ(k, shade, shade * (1 + 0.37 * distal), shade * (1 + 0.29 * distal));
}
// Model volume and consistency are unavailable. The pool height and the
// roughness of the meal are visual encodings of inventory and age.
export function gastricState(f: Frame) {
  const water = f.water > 0;
  const food = foodLoad(f);
  const meal = food.stomach;
  const amount = water ? f.water : meal;
  const rate = water ? f.drinkOutflow : food.leaving;
  const fraction = sat(amount / (water ? 900 : 120));
  const amountVisible = amount > (water ? 0.2 : 0.02);
  return {
    water,
    fat: f.stomachFat,
    protein: f.stomachProtein,
    amount,
    rate,
    amountVisible,
    particles: water ? 0 : Math.min(105, Math.round(98 * Math.sqrt(fraction))),
    out: sat(rate / (water ? 54 : 2.5)),
    // Display density for the stream of small fragments. One normalized
    // signal drives both faces of the outlet. The large piece that turns
    // back belongs to the stomach pool, not to the delivered portion.
    carried: water || !amountVisible ? 0 : sat(rate / 1.95),
    fill: Math.sqrt(fraction),
    mix: water ? 1 : f.mixing,
    // A display transition from clumps to crumbs. Stagger the separation of
    // the already chewed pieces. No conversion from acidity to particle size.
    broken: water ? 1 : 0.57 * f.mixing + 0.43 * smooth(0, 60 * 55, f.time),
  };
}

// The cutaway and its caption must agree even when very little
// remains. This threshold is for visibility in the illustration.
export function showsOutflow(load: ReturnType<typeof gastricState>) {
  return load.amountVisible && load.out > 0.001;
}

export { squeezeSeconds, pulseSpan, gatePulse };
// All views sample a single illustrative cycle. Travel from cutaway to lumen
// must not make a closed outlet open or advance the digestive clock.
export function gastricMotion(load: ReturnType<typeof gastricState>, seconds: number) {
  const phase = (seconds / squeezeSeconds) % 1;
  const wave = 5.35 + 10.1 * phase;
  // The solid marker constrains delivery. It cannot tell us the diameter
  // of the pylorus. Keep a common ring motion for the two meal examples.
  const gate = gatePulse(phase) * (load.water ? 0.27 + 0.73 * sqrt(load.out) : 0.82);
  const strength = load.water
    ? 0.42 * (load.amountVisible ? 0.21 : 0.043)
    : load.amountVisible
      ? 0.226
      : 0.041;
  return { phase, wave, gate, strength };
}

// Fit the actual cut surface to a second camera without moving the organ.
// Keep both fragments and the ring in view, even on the return stroke.
export function outletWindow(group: T.Group, target: string) {
  const coarse = group.getObjectByName("coarse"),
    flake = group.getObjectByName("flake");
  const gate = group.userData.throat as T.Vector3 | undefined;
  if (!(coarse instanceof T.Mesh) || !(flake instanceof T.Mesh) || !coarse.visible || !flake.visible || !gate)
    return;
  const center = v3().lerpVectors(
    flake.position.x < gate.x ? flake.position : gate,
    flake.position.x > coarse.position.x ? flake.position : coarse.position,
    0.5,
  );
  const radius = max(
    center.distanceTo(gate) + 4,
    center.distanceTo(coarse.position) + 5.5,
    center.distanceTo(flake.position) + 4,
  );
  const anchor = target === "coarse" ? coarse.position : target === "flake" ? flake.position : gate;
  return {
    key: "pylorus",
    kind: "cutaway",
    point: anchor.clone().applyMatrix4(group.matrixWorld).toArray(),
    center: center.applyMatrix4(group.matrixWorld),
    axis: new T.Vector3(0, 0, 1).transformDirection(group.matrixWorld),
    scale: max(26, radius * 2.35),
    fov: 17,
    // Keep the unselected piece translucent on the organ. Restore its
    // contrast only inside this small comparison of the two trajectories.
    context(draw: () => void) {
      const other = (target === "coarse" ? flake : coarse).material as T.Material;
      const { opacity, transparent, depthWrite } = other;
      try {
        other.opacity = 1;
        other.transparent = false;
        other.depthWrite = true;
        draw();
      } finally {
        other.opacity = opacity;
        other.transparent = transparent;
        other.depthWrite = depthWrite;
      }
    },
  } as const;
}

export function stomachScene(): InteriorScene {
  const base = diorama(),
    { group, add } = base;
  const rows = Array.from({ length: count + 1 }, (_, i) => crossSection(i));
  const lumen = sheet(160 - 23, 224),
    skin = sheet(count, 108);
  const side = [sheet(count, 18), sheet(count, 18)];
  const lips = [sheet(8, 224), sheet(8, 224)];
  const mucosa = gastricLining(0xcd766d),
    wallTone = mucosa.color.clone();
  const rest = liningCoordinates(lumen);
  const mask = new T.BufferAttribute(new Float32Array(lumen.points.count), 1);
  lumen.g.setAttribute("foldMask", mask);
  const map = serosaMap();
  const border = tissue(0xffffff, "edge", 0.44);
  // Share the moving envelope and normals across pickable regions.
  // Use the same anatomical boundaries on both sides of the wall.
  const skinUV = skin.g.getAttribute("uv");
  const shell = ([0, 23, 160, 174] as const).map((first, i) => {
    const last = [23, 160, 174, count][i];
    const surface = new T.BufferGeometry();
    for (const attribute of ["position", "color", "normal", "uv"])
      surface.setAttribute(attribute, skin.g.getAttribute(attribute));
    const stride = skin.columns * 6;
    surface.setIndex(new T.BufferAttribute(skin.g.index!.array.subarray(first * stride, last * stride), 1));
    add(["entry", "muscle", "gate", "duodenum"][i], new T.Mesh(surface, serosa(map)));
    return surface;
  });
  const lining = add("lining", new T.Mesh(lumen.g, mucosa));
  for (const g of [...side, ...lips]) add("muscle", new T.Mesh(g.g, border));

  const flange = sheet(14, 224);
  add("gate", new T.Mesh(flange.g, tissue(0xf18e6d, "muscle", 0.39)));
  const intestine = sheet(30, 224);
  add("duodenum", new T.Mesh(intestine.g, tissue(0xe08b65, "mucosa", 0.34)));
  const entry = sheet(23, 224);
  const entryCoat = inletLining();
  const entryUV = entry.g.getAttribute("uv");
  add("entry", new T.Mesh(entry.g, entryCoat));
  // Cache the folded section in wall coordinates. Only the plane of
  // the cut changes that shape. The contraction propagates across rows.
  let lastAngle = -1;
  const grids = [
    { grid: entry, first: 0 },
    { grid: lumen, first: 23 },
    { grid: flange, first: 160 },
    { grid: intestine, first: 174 },
    { grid: skin, first: 0 },
    { grid: side[0], first: 0 },
    { grid: side[1], first: 0 },
    { grid: lips[0], first: 0 },
    { grid: lips[1], first: count },
  ].map((spec) => ({ ...spec, shape: new Float32Array(spec.grid.points.count * 6) }));
  let selectedFold = 0,
    facingFold = 0;
  function carve(opening: number, selected: number) {
    const rebuild = opening !== lastAngle || selected !== selectedFold;
    selectedFold = selected;
    for (const { grid, first, shape } of grids) {
      const cap = grid === lips[0] || grid === lips[1],
        edge = grid === side[0] || grid === side[1];
      let k = 0;
      const p = grid.points.array;
      for (let i = 0; i <= grid.rows; i++) {
        const s = rows[first + (cap ? 0 : i)];
        for (let j = 0; j <= grid.columns; j++, k++) {
          const offset = k * 6;
          if (rebuild) {
            const a = edge
              ? grid === side[0]
                ? -opening
                : pi + opening
              : -opening + ((pi + 2 * opening) * j) / grid.columns;
            const z = sin(a),
              c = cos(a);
            if (grid === lumen)
              rest.setXYZ(k, s.x + s.dx * c * 0.84, s.y + s.dy * c * 0.84, s.z - s.r * z * 0.84);
            if (grid === entry) entryUV.setXY(k, i / grid.rows, a);
            if (grid === skin) skinUV.setXY(k, s.t / end, (a + pi / 2) / (2 * pi));
            const skinR =
              1 + 0.011 * sin(a * 7 + 0.12 * s.t) * cos(s.t * 4.2 + 2 * a) + 0.01 * cos(3 * a + 2 * s.t);
            // Broad longitudinal creases relax into the gastric folds.
            const pleat =
              s.t > 2.7
                ? 0
                : (1 - smooth(1.88, 2.7, s.t)) *
                  (0.73 + 1.07 * s.inlet + 1.52 * smooth(1.5, 2.08, s.t) + 0.59 * cos(2 * a + 0.69 * s.t)) *
                  (0.5 +
                    0.5 *
                      cos(
                        6 * a + 0.66 * sin(3 * a + 1.24 * s.t) + 0.51 * cos(5 * a - 2.18 * s.t) + 0.52 * s.t,
                      )) **
                    1.55;
            const f = fold(s.t, a, s.stomach) + pleat;
            const fraction = edge ? j / grid.columns : cap ? i / grid.rows : grid === skin ? 0 : 1;
            shape[offset] = s.dx * c;
            shape[offset + 1] = s.dy * c;
            shape[offset + 2] = -s.r * z;
            shape[offset + 3] = f;
            shape[offset + 4] = skinR * (1 - fraction);
            // The radial vector becomes tangent to the wall where the
            // fundus turns back over the inlet. Offset the lining into
            // the cavity there to keep the two layers from crossing.
            shape[offset + 5] =
              fraction * smooth(1.78, 2.39, s.t) * (1 - smooth(2.7, 3.66, s.t)) * smooth(0.48, 0.91, c);
            if (cap || edge) {
              const v = bandColors[Math.round(fraction * 9)],
                atten = 0.76 + 0.2 * sin(s.t * 12 + 4 * fraction) ** 2 + 0.1 * sin(s.t * 42 - 12 * fraction);
              grid.color.setXYZ(k, v.r * atten, v.g * atten, v.b * atten);
            } else {
              const shade =
                grid === skin
                  ? 1 - 0.12 * sin(7 * a + 2 * s.t) ** 2
                  : (0.61 + 0.51 * f) *
                    (0.86 + 0.1 * sin(a * 4 + s.t * 1.7) ** 2 + 0.04 * cos(7 * a + 4 * s.t)) *
                    (0.69 + 0.31 * smooth(-0.1, 0.25, 1.05 - z));
              if (grid === lumen) mask.setX(k, selected ? foldLight(s.t, a, selected) : 1);
              liningColor(grid, k, shade, smooth(13.8, 15, s.t));
            }
          }
          const fraction = edge ? j / grid.columns : cap ? i / grid.rows : grid === skin ? 0 : 1;
          const r = s.stretch * shape[offset + 4] + fraction * radius(s, shape[offset + 3]);
          const bend = shape[offset + 5],
            closed = s.close * fraction;
          p[k * 3] = s.x + r * shape[offset] * (1 - 0.65 * closed) + 1.05 * bend;
          p[k * 3 + 1] = s.y + r * shape[offset + 1] * (1 - 0.65 * closed) - 1.5 * bend;
          p[k * 3 + 2] = s.z + r * shape[offset + 2] * (1 - 0.964 * closed);
        }
      }
      grid.finish();
    }
    if (rebuild) {
      skinUV.needsUpdate = true;
      entryUV.needsUpdate = true;
      rest.needsUpdate = true;
      mask.needsUpdate = true;
    }
    for (const part of shell) part.boundingSphere = null;
    lastAngle = opening;
  }

  const liquid = sheet(54, 88);
  const pigment = liquid.g.getAttribute("uv") as T.BufferAttribute;
  pigment.setUsage(T.DynamicDrawUsage);
  const meniscus = sheet(54, 88);
  // The sample at the wet wall and the one in the contents follow
  // the same curved liquid surface as the visible meal or drink.
  const wetEdge = (group.userData.wetEdge = { lining: v3(), juice: v3() });
  const { coat: syrup, topCoat, move, wake, spots, outlet } = mixingPool(false);
  const lightWater = tissue(0x7bcfde, "fluid", 0.13, 0.163, 0.056);
  lightWater.transparent = true;
  lightWater.opacity = 0.55;
  // A glassy rim and glancing reflections help separate the transparent
  // stream from the moving wall behind it. Blue is an explanatory tint.
  const waterFinish = lightWater.onBeforeCompile;
  lightWater.customProgramCacheKey = () => "gastric-water";
  lightWater.onBeforeCompile = function (sh, r) {
    waterFinish.call(this, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
     vec3 look=normalize(vViewPosition);
     vec3 mirror=reflect(-look,normal);
     float rim=pow(1.-clamp(dot(look,normal),0.,1.),2.8);
     float gleam=smoothstep(.91,1.,dot(mirror,normalize(vec3(-.24,.73,.6))));
     float glow=smoothstep(.79,1.,dot(mirror,normalize(vec3(.3,.4,-.58))));
     outgoingLight+=vec3(.46,.95,1.12)*(.55*rim+.24*glow+.7*gleam*gleam);
     diffuseColor.a*=.89+.86*rim+.42*gleam;
     #include <opaque_fragment>
   `,
    );
  };
  lightWater.depthWrite = false;
  const front = add("meal", new T.Mesh(liquid.g, syrup));
  const tracks = cutSites.flatMap(() => [new T.Vector4(), new T.Vector4()]);
  const top = add("meal", new T.Mesh(meniscus.g, topCoat(tracks)));
  // Keep a section of the moving food surface behind the enlarged fragments.
  top.layers.enable(1);
  top.userData.mealSurface = true;
  front.layers.enable(1);
  const waterFront = add("meal", new T.Mesh(liquid.g, lightWater));
  const intake = incomingWater();
  const waterSkin = waterSurface();
  const sip = add("meal", new T.Mesh(intake.g, waterSkin.paint));
  sip.userData.intake = true;
  const waterTop = add("meal", new T.Mesh(meniscus.g, waterSkin.paint));
  waterTop.userData.waterSurface = true;
  const crumbGeometry = new T.DodecahedronGeometry(1, 1);
  const crumbPos = crumbGeometry.getAttribute("position");
  for (let i = 0; i < crumbPos.count; i++) {
    const p = v3().fromBufferAttribute(crumbPos, i);
    p.multiplyScalar(
      0.94 + 0.137 * sin(8 * p.x + 10 * p.y) * cos(p.z * 6.6) + 0.095 * cos(4 * p.x + 8 * p.z),
    );
    crumbPos.setXYZ(i, p.x, p.y, p.z);
  }
  crumbGeometry.computeVertexNormals();
  const crumbs = add("meal", new T.InstancedMesh(crumbGeometry, tissue(0xffffff, "morsel", 0.51, 6), 112));
  const solids = [0xe4a554, 0xffce7a, 0xdec589, 0xc27221, 0xf8de9a, 0x97471d, 0xe2a34c].map(
    (c) => new T.Color(c),
  );
  for (let i = 0; i < 112; i++) crumbs.setColorAt(i, solids[i % solids.length]);
  const sphere = new T.SphereGeometry(1, 14, 10);
  const oils = add("meal", new T.InstancedMesh(sphere, tissue(0xffca54, "fluid", 0.13), 100));
  const flecksOfProtein = add(
    "meal",
    new T.InstancedMesh(crumbGeometry, tissue(0xffb191, "morsel", 0.42, 7), 112),
  );
  crumbs.userData.suspended = flecksOfProtein.userData.suspended = true;
  const foam = add("meal", new T.InstancedMesh(sphere, airFilm(), 104));
  const ripples = add("meal", new T.InstancedMesh(sphere, airFilm(), 72));
  ripples.userData.entrained = true;
  const tmp = new T.Object3D();
  // The slice goes through the middle of the liquid. At the outlet the
  // front of the advancing portion bulges out of that plane. Its back
  // settles onto the floor of the duodenum, rather than dangling in air.
  const spout = sheet(78, liquid.columns);
  const throat = (group.userData.throat = v3());
  const firstEdge = new Float32Array(liquid.columns + 1),
    lastEdge = new Float32Array(liquid.columns + 1),
    limits = new Float32Array(liquid.columns + 1),
    faceDepth = new Float32Array(liquid.columns + 1);
  const uv = spout.g.getAttribute("uv");
  for (let k = 0; k < uv.count; k++) uv.setX(k, 1 + 0.49 * uv.getX(k));
  const foodStream = add("meal", new T.Mesh(spout.g, syrup));
  const waterStream = add("meal", new T.Mesh(spout.g, lightWater));
  foodStream.userData.outlet = waterStream.userData.outlet = true;
  front.userData.poolFace = waterFront.userData.poolFace = true;
  const film = gastricFilm(base, lumen, tracks);
  const scratch = v3();
  let seconds = 0,
    phase = 0;
  const reset = (m: T.InstancedMesh, n: number) => {
    m.count = n;
    m.visible = n > 0;
    m.instanceMatrix.needsUpdate = true;
    m.boundingSphere = null;
  };
  const position = (index: number, c: number, across: number, out: T.Vector3) => {
    // Interpolate between samples of the contracting wall.
    const i = min(count - 1, max(0, Math.floor(index))),
      s = rows[i],
      n = rows[i + 1];
    const u = index - i;
    const rs = radius(s, 0.85),
      rn = radius(n, 0.85);
    return out.set(
      (1 - u) * (s.x + rs * s.dx * c) + u * (n.x + rn * n.dx * c),
      (1 - u) * (s.y + rs * s.dy * c) + u * (n.y + rn * n.dy * c),
      (1 - u) * (s.z + rs * s.r * across) + u * (n.z + rn * n.r * across),
    );
  };
  const grains = add("meal", new T.InstancedMesh(crumbGeometry, tissue(0xffcd68, "morsel", 0.43, 5), 22));
  const turning = morsel(base, "coarse"),
    flake = morsel(base, "flake");
  function stream(load: ReturnType<typeof gastricState>, section: boolean) {
    const wet = showsOutflow(load);
    waterStream.visible = wet && load.water;
    foodStream.visible = wet && !load.water;
    turning.visible = flake.visible = section && foodStream.visible;
    outlet[0].w = outlet[1].w = 0;
    if (!wet) {
      reset(grains, 0);
      return;
    }
    // Cross sections use the same distance and gate time as the view from
    // inside. The large rolling current turns back before the sphincter.
    const pulse = (t: number) => gatePulse(phase, (t - exit) * 10.9);
    const root = sqrt(load.out);
    const cross = (t: number) => {
      const after = smooth(14, 15, t);
      const lip = smooth(11, 11.88, t) * (1 - smooth(16.54, 17, t));
      const jet = pulse(t);
      const push = smooth(12.16, 13.91, t);
      const bulk =
        (1 - push) * (0.63 + 0.12 * root) + push * (0.1 + 0.62 * root) * smooth(0, 0.025, load.out) * jet;
      const half =
        lip * bulk * (0.94 + 0.045 * cos(5 * t - 4 * pi * phase) + 0.015 * sin(15 * t - 6 * pi * phase));
      const base = 0.82 + 0.1 * after;
      const center = (base - half) * (0.44 + 0.56 * after) + 0.043 * sin(4 * t + phase * 2 * pi);
      return { half, center };
    };
    let k = 0,
      particles = 0;
    if (!load.water) {
      for (let i = 0; i < 22; i++) {
        const round = phase + 0.018 * (noise(i) - 0.5);
        const coarse = i < 11;
        if (!coarse && i - 11 >= 11 * load.carried) continue;
        const lead = smooth(0.09, 0.73, phase) * (1 - smooth(0.75, 0.997, phase));
        const t = coarse
          ? 11.5 + noise(i + 91) * 0.81 + 1.03 * lead + 0.083 * sin(i + 2 * pi * round)
          : exit + (pulseSpan / 10.9) * (((round + 0.82 + 0.22 * (noise(i + 49) - 0.5)) % 1) - 0.5);
        if (t < 11.34 || t > 16.92) continue;
        const { half, center } = cross(t);
        const amount = (coarse ? 1.27 : 0.84) * (0.64 + 0.76 * noise(12 * i + 4)) * (coarse ? load.fill : 1);
        const size =
          amount * smooth(11.34, 11.9, t) * (1 - smooth(16.35, 16.92, t)) * smooth(0.03, 0.39, half);
        if (size < 0.02) continue;
        const side = 0.61 * sin(i * 5 + round * 2 * pi);
        const z = (0.14 + 0.29 * half) * sqrt(1 - side * side);
        position(t * 12, center + half * side, z, tmp.position);
        tmp.scale.set(size, size * 0.63, size * 0.8);
        tmp.rotation.set(round * 2 * pi, i, round * 2 * pi - i);
        tmp.updateMatrix();
        grains.setMatrixAt(particles++, tmp.matrix);
      }
    }
    reset(grains, particles);
    // Continue the section at the very last row of the pool. Each vertical
    // line meets the liquid at a different point in a partly empty stomach.
    // The gate and the first bend only take over once the rows have joined.
    const edge = liquid.rows * (liquid.columns + 1);
    const gateRow = 24;
    for (let i = 0; i <= spout.rows; i++) {
      const approach = i < gateRow;
      const join = approach ? smooth(0, 1, i / gateRow) : 1;
      const t = exit + (i - gateRow) / 18;
      const { half, center } = cross(t);
      for (let j = 0; j <= spout.columns; j++) {
        const far = edge + j;
        const lane = (2 * j) / spout.columns - 1;
        const arch = sqrt(max(0, 1 - lane * lane));
        if (!i) scratch.fromBufferAttribute(liquid.points, far);
        else {
          // At first retain the shape of the cut face. Curve round to
          // the far bank lower down the passage, after the liquid leaves.
          const c = center + lane * half;
          const across = half * arch * (0.37 + 0.053 * sin(5 * lane - 1.95 * t + 2 * pi * phase));
          if (approach) {
            const start = lastEdge[j] / 12;
            const along = i / gateRow;
            const section = start + (exit - start) * along;
            const bed = (1 - join) * limits[j] + join * c;
            position(section * 12, bed, (1 - join) * faceDepth[j] + join * across, scratch);
          } else position(t * 12, c, across, scratch);
        }
        const shade = liquid.color.getX(far) * (1 - join) + (0.7 + 0.3 * arch) * join;
        spout.points.setXYZ(k, scratch.x, scratch.y, scratch.z);
        spout.color.setXYZ(k++, shade, shade, shade);
      }
    }
    spout.finish();
    if (!flake.visible) return;
    throat.fromBufferAttribute(spout.points, gateRow * (spout.columns + 1) + spout.columns / 2);
    // Find a point on the drawn cut surface at a distance from the
    // pylorus. At low fill its join with the pool moves up the slope.
    // Interpolate along a real column so that the piece cannot detach.
    const seat = (piece: T.Mesh, distance: number, lane: number, wanted: number) => {
      const j = Math.round(lane * liquid.columns),
        stride = liquid.columns + 1;
      const section = (exit + distance / 10.9) * 12;
      const start = firstEdge[j],
        end = lastEdge[j];
      const before = section < end;
      const grid = before ? liquid : spout;
      const row = before
        ? liquid.rows * sat((section - start) / max(0.001, end - start))
        : distance < 0
          ? gateRow * sat((section - end) / (exit * 12 - end))
          : gateRow + (18 * distance) / 10.9;
      const i = Math.min(grid.rows - 1, Math.floor(row)),
        idx = i * stride + j;
      piece.position
        .fromBufferAttribute(grid.points, idx)
        .lerp(scratch.fromBufferAttribute(grid.points, idx + stride), row - i);
      const s = rows[Math.round(section)];
      const size = min(wanted, s.width * radius(s, 0.85) * 0.53);
      piece.position.z += size * 0.28;
      return size;
    };
    const path = returningAt(phase);
    const large = seat(turning, path.distance, 0.34 + 0.15 * path.rebound, 3.98 - 0.76 * load.broken);
    rollCoarse(turning, path, large);
    const size = seat(flake, portionDistance(phase), 0.5 + 0.42 * flakeAcross(phase), 1.78);
    rollFlake(flake, phase, size);
    outlet[0].set(turning.position.x, turning.position.y, turning.position.z, large);
    outlet[1].set(flake.position.x, flake.position.y, flake.position.z, flake.visible ? size : 0);
  }
  // Project the same mouthfuls onto this view's section of the pool.
  // Coordinates follow the liquid, including its moving boundary.
  const startEdge = v3(),
    endEdge = v3(),
    nearest = v3(),
    segment = new T.Line3(startEdge, endEdge),
    interp = v3();
  // The larger pieces and the small suspended fragments ride the same
  // moving cut face. Sample between rows to avoid snapping during a squeeze.
  function sampleSection(across: number, along: number, out: T.Vector3) {
    const u = across * liquid.columns,
      v = along * liquid.rows;
    const j = min(liquid.columns - 1, Math.floor(u)),
      i = min(liquid.rows - 1, Math.floor(v));
    const m = u - j,
      n = v - i,
      step = liquid.columns + 1;
    out.setScalar(0);
    for (let a = 0; a < 2; a++)
      for (let b = 0; b < 2; b++)
        out.addScaledVector(
          interp.fromBufferAttribute(liquid.points, (i + a) * step + j + b),
          (a ? n : 1 - n) * (b ? m : 1 - m),
        );
  }
  const impact = arrivalPoint(v3(), 1, 0);
  const surfaceFood = mealSurface(meniscus);
  const margin = poolMargin(lumen, meniscus, mucosa, surfaceFood.height);
  const oilFilm = surfaceOil(base, surfaceFood);
  const pulp = mealPulp(base, surfaceFood);
  const bites = boluses(
    base,
    false,
    (bite, iGroup, out) => {
      if (surfaceFood.floats(iGroup)) return surfaceFood.seat(bite, iGroup, out);
      sampleSection(0.48 + 0.34 * bite.u, 0.104 + 0.784 * sat(1 - bite.z / 125), out);
      // Radius against both moving edges of the inner section, including
      // the wave at the narrow end. A rounded chip still has finite width.
      let margin = Infinity;
      const surface = out.z;
      out.z = 0;
      for (const sign of [-1, 1]) {
        for (let k = 60; k <= 168; k++) {
          const s = rows[k];
          const r = radius(s, fold(s.t, sign === 1 ? 0 : pi, s.stomach));
          endEdge.set(s.x + sign * s.dx * r, s.y + sign * s.dy * r, 0);
          if (k > 60) {
            segment.closestPointToPoint(out, true, nearest);
            margin = Math.min(margin, nearest.distanceTo(out));
          }
          startEdge.copy(endEdge);
        }
      }
      const amount = Math.min(0.92, margin / (bite.scale * (2.03 + 0.8 * bite.spread)));
      out.z = surface + 0.13 * bite.scale * amount;
      return amount;
    },
    {
      wake,
      spots,
      height: surfaceFood.height,
      floats: surfaceFood.floats,
      touch: surfaceFood.touch,
      release: pulp.release,
    },
  );
  // Keep looking towards the entry fold as the wall deforms. The gaze
  // belongs to the visit, so a later tap never steers the camera.
  const foldViews = Array.from({ length: 12 }, (_, i) => {
    const s = rows[72],
      a = foldAngle(s.t, i + 1);
    return v3(s.x + s.dx * cos(a) * 0.8, s.y + s.dy * cos(a) * 0.8, s.z - s.r * sin(a) * 0.8);
  });
  const moveThrough = cavity(base),
    float = onPool(base, meniscus);
  function pool(load: ReturnType<typeof gastricState>, arrival?: number, inside = false) {
    const { water, particles, amountVisible, fill } = load;
    const batch = arrival === undefined ? null : receiving(arrival);
    sip.visible = !!(batch && water && batch.through > 0 && batch.through < 0.98);
    front.visible = !inside && amountVisible && !water;
    top.visible = amountVisible && !water;
    waterFront.visible = !inside && amountVisible && water;
    waterTop.visible = amountVisible && water;
    waterSkin.wave.value = phase * 2 * pi;
    if (!inside || !amountVisible) {
      margin(false, 0, water);
      float(load, false, phase);
      oilFilm.draw(load, false, phase);
    }
    if (!amountVisible) {
      bites(load, phase);
      reset(crumbs, 0);
      reset(oils, 0);
      reset(flecksOfProtein, 0);
      reset(foam, 0);
      reset(ripples, 0);
      return;
    }
    const surfaceLevel = poolLevel(fill);
    const motion = returningAt(phase);
    const current = mealCurrent(motion.approach, motion.rebound, water ? 0 : fill);
    const disturbance = batch ? arrivalWave(batch.through, water) : undefined;
    // For each longitudinal line find its intersection with the liquid level.
    // The front section and upper surface share that exact boundary.
    const cross = liquid.columns,
      first: number[] = [],
      last: number[] = [];
    const starts = 12 * 5,
      ends = 12 * 14;
    const low = rows[132];
    const minimum = max(-0.99, min(0.94, (surfaceLevel - low.y) / (low.dy * radius(low, 0.85))));
    const coordinate = (u: number) => minimum + (0.992 - minimum) * u;
    for (let j = 0; j <= cross; j++) {
      const c = coordinate(j / cross);
      // Keep the upper edge at the same height from the slice and the
      // cavity. The available span gets shorter as the pool empties.
      const y =
        surfaceLevel +
        (0.14 + 0.36 * fill) * sin(7 * c + phase * 2 * pi) +
        0.11 * fill * cos(13 * c + phase * 4 * pi);
      let start = starts;
      while (start < 132 && position(start, c, 0, scratch).y > y) start++;
      const before = position(start - 1, c, 0, scratch).y;
      start -= 1 - sat((before - y) / max(0.001, before - position(start, c, 0, scratch).y));
      let finish = ends - 1;
      while (finish > 132 && position(finish, c, 0, scratch).y > y) finish--;
      if (finish + 1 < ends) {
        const h = position(finish, c, 0, scratch).y;
        finish += sat((y - h) / max(0.001, position(finish + 1, c, 0, scratch).y - h));
      }
      if (load.out > 0.001) finish = min((exit - 1) * 12, finish);
      firstEdge[j] = start;
      lastEdge[j] = finish;
      limits[j] = c;
      first.push(start);
      last.push(finish);
      const depth = sqrt(max(0, 1 - c * c));
      for (let i = 0; i <= liquid.rows; i++) {
        const v = i / liquid.rows,
          index = start + (finish - start) * v;
        const lateral = current.across(j / cross, v, true);
        const along = current.along(v, lateral, true);
        const front =
          depth *
          (water
            ? 0.09 +
              0.095 * sin(pi * v) +
              0.026 * sin(5 * v + 14 * c + phase * 4 * pi) +
              0.019 * sin(24 * v - 11 * c + phase * pi * 2)
            : 0.122 +
              0.05 * sin(pi * v) +
              0.012 * sin(13 * along + 5 * sin(11 * lateral + 3 * along)) +
              0.006 * sin(36 * along + 21 * lateral + 2 * sin(7 * lateral - 6 * along)));
        if (i === liquid.rows) faceDepth[j] = front;
        position(index, c, front, scratch);
        const k = i * (cross + 1) + j;
        const dy = disturbance && v < 0.28 ? (1 - smooth(0, 0.28, v)) * disturbance(scratch.x, scratch.z) : 0;
        liquid.points.setXYZ(k, scratch.x, scratch.y + dy, scratch.z);
        pigment.setXY(k, along, lateral);
        const ambient = 0.68 + 0.31 * sin((pi * j) / cross);
        liquid.color.setXYZ(k, ambient, ambient, ambient);
      }
      const lip = position(start, c, depth * 1.002, scratch).z;
      for (let i = 0; i <= meniscus.rows; i++) {
        const v = i / meniscus.rows;
        position(start, c, -depth * 0.99, scratch);
        const z = lip + (scratch.z - lip) * v;
        meniscus.points.setXYZ(
          i * (cross + 1) + j,
          scratch.x,
          scratch.y + (disturbance?.(scratch.x, z) ?? 0) + surfaceSurge(scratch.x, z, v, fill, phase),
          z,
        );
      }
    }
    meniscus.color.array.fill(1);
    if (sip.visible && batch) intake.move(batch.through, surfaceLevel, surfaceFood.height);
    bites(load, phase, arrival);
    if (inside) {
      oilFilm.draw(load, true, phase);
      underFolds(meniscus);
      margin(true, surfaceLevel, water);
      float(load, true, phase);
    } else {
      // Compress only the visible portion of the surface into the slice.
      // Each source row lies ahead of the destination, so it is safe to
      // resample in place.
      const stride = cross + 1;
      for (let j = 0; j <= cross; j++) {
        const near = meniscus.points.getZ(j),
          far = meniscus.points.getZ(meniscus.rows * stride + j);
        const inset = sat((near - liquid.points.getZ(j)) / max(0.001, near - far));
        for (let i = 0; i < meniscus.rows; i++) {
          const k = i * stride + j;
          const row = i + inset * (meniscus.rows - i);
          const lower = Math.min(meniscus.rows - 1, Math.floor(row)) * stride + j;
          const part = row - Math.floor(row);
          const z = near + (far - near) * (row / meniscus.rows);
          const y = meniscus.points.getY(lower) * (1 - part) + meniscus.points.getY(lower + stride) * part;
          const shade = meniscus.color.getX(lower) * (1 - part) + meniscus.color.getX(lower + stride) * part;
          meniscus.color.setXYZ(k, shade, shade, shade);
          meniscus.points.setY(k, y);
          meniscus.points.setZ(k, z);
          if (!i) liquid.points.setY(j, y);
        }
      }
    }
    pigment.needsUpdate = true;
    liquid.finish();
    meniscus.finish();
    surfaceFood.sample(0.68, 0.94, wetEdge.lining);
    surfaceFood.sample(0.61, 0.48, wetEdge.juice);
    const bubbles = min(96, Math.round(fill * (water ? 36 : 104)));
    const flecks = water ? ripples : foam;
    let pieces = 0,
      oil = 0,
      proteinCount = 0,
      bubble = 0;
    for (let j = 0; j < particles + bubbles; j++) {
      const small = j >= particles;
      const cycle = phase * 2 * pi + j * 13.458;
      const lane = 0.11 + 0.78 * noise(13 + j) + (small ? 0.084 : 0.036) * sin(cycle + 3 * noise(j));
      const v = small
        ? 0.03 + 0.16 * noise(j * 21)
        : current.along(0.14 + 0.695 * noise(j + 914) + 0.041 * cos(cycle), lane);
      const u = small ? lane : current.across(lane, v);
      const col = u * cross,
        k = Math.floor(col),
        m = col - k;
      const a = first[k] + (first[k + 1] - first[k]) * m,
        b = last[k] + (last[k + 1] - last[k]) * m;

      const c = coordinate(u);
      const space = sqrt(max(0, 1 - c * c));
      const size =
        (water
          ? 0.25 + 0.72 * noise(j + 117)
          : small
            ? (0.13 + 0.67 * noise(j + 117) ** 2) * (1 - 0.42 * load.broken)
            : (0.33 + 2.06 * noise(80 + j) ** 2) * (1.51 - 0.79 * load.broken ** 2)) *
        sat((b - a) / 14) *
        (0.53 + 0.54 * fill);
      if (size < 0.04) continue;
      if (water) {
        position(a + (b - a) * v, c, space * (0.162 + 0.045 * sin(11 * c + cycle)), tmp.position);
        tmp.position.z += size * 0.21;
      } else {
        sampleSection(u, v, tmp.position);
        tmp.position.z += size * (0.24 - 0.57 * noise(j + 82));
      }
      tmp.rotation.set(cycle, 2 * pi * noise(j + 134) + sin(cycle), cos(cycle));
      tmp.scale.set(
        size,
        size * (small ? 1 : 0.29 + 0.47 * noise(j)),
        size * (small ? 1 : 1.21 + 0.53 * noise(j + 141)),
      );
      tmp.updateMatrix();
      if (small && load.fat > 0 && noise(j + 831) < sat((load.fat / load.amount) * 2.6)) {
        tmp.scale.set(size * 2.63, size * 1.09, size * 1.67);
        tmp.updateMatrix();
        oils.setMatrixAt(oil++, tmp.matrix);
      } else if (small) flecks.setMatrixAt(bubble++, tmp.matrix);
      else if (load.protein && noise(j + 437) < load.protein / load.amount)
        flecksOfProtein.setMatrixAt(proteinCount++, tmp.matrix);
      else crumbs.setMatrixAt(pieces++, tmp.matrix);
    }
    if (water && batch && disturbance) {
      // Air dragged just under the surface returns through the
      // expanding crest. Reuse the air already visible in the pool.
      for (let i = 0; i < 22; i++) {
        const life = sat((batch.through - 0.661 - 0.096 * noise(i + 57)) / (0.16 + 0.079 * noise(i + 17)));
        if (life <= 0 || life >= 1) continue;
        const a = i * 2.4 + 0.33 * life;
        const r = sin(pi * life) ** 0.57 * (0.33 + 0.82 * noise(i + 234));
        const reach = 1.9 + life * (4.6 + 6 * noise(i + 405));
        tmp.position.set(impact.x + reach * cos(a), 0, impact.z + reach * sin(a));
        tmp.position.y = surfaceFood.height(tmp.position) - 4.8 * (1 - life) ** 2 - 0.18 * r;
        tmp.scale.set(r, r * (0.67 + 0.41 * life), r);
        tmp.rotation.set(0, a, 0);
        tmp.updateMatrix();
        flecks.setMatrixAt(bubble++, tmp.matrix);
      }
    }
    reset(crumbs, pieces);
    reset(oils, oil);
    reset(flecksOfProtein, proteinCount);
    reset(foam, water ? 0 : bubble);
    reset(ripples, water ? bubble : 0);
    return { first, coordinate, sample: surfaceFood.sample, wake, spots };
  }

  let previousArrival: number | undefined;
  let poolEdge: T.Vector3 | undefined;
  const atEdge = new T.Vector3();
  let facingInlet = false;
  let travelling = false,
    tracked = 0;
  let previous: Frame | undefined,
    previousDelay: boolean | undefined,
    previousCut = -1;
  function update(
    f: Frame,
    dt: number,
    _breath: number,
    target: string,
    opening: number,
    elapsed?: number,
    _late?: boolean,
    study?: import("./depth").Study,
  ) {
    const chosen = foldNumber(target);
    const viewFold = study?.facingFold ?? 0;
    const change = bites.focus(target) || facingFold !== viewFold;
    facingFold = viewFold;
    const arrival = study?.arrival;
    const byPool = arrival !== undefined || !!study?.facingInlet;
    const inside = !!study?.lumen && (study.kind === "cutaway" || arrival !== undefined);
    const follow = inside ? (study?.followPit ?? 0) : 0;
    const clock = elapsed ?? seconds + dt;
    if (
      !change &&
      clock === seconds &&
      f === previous &&
      opening === previousCut &&
      arrival === previousArrival &&
      _late === previousDelay &&
      byPool === facingInlet &&
      tracked === follow &&
      travelling === inside
    )
      return;
    travelling = inside;
    entryCoat.roughness = inside ? 0.49 : 0.4;
    tracked = follow;
    previousArrival = arrival;
    previousDelay = _late;
    facingInlet = byPool;
    previous = f;
    previousCut = opening;
    seconds = clock;
    const load = gastricState(arrival === undefined ? f : atArrival(f, arrival)),
      motion = gastricMotion(load, seconds);
    phase = motion.phase;
    const { strength, wave, gate } = motion;
    const entering = arrival === undefined ? null : receiving(arrival);
    const inlet = entering && fillingInlet(entering.through, _late);
    // The tour down the esophagus needs an open passage. Viewed
    // from the pool, the junction rests closed between swallows.
    const closure = byPool ? 1 - (inlet?.phase.open ?? 0) : 0;
    for (const s of rows) {
      const distal = smooth(8, 12.4, s.t);
      s.pulse =
        bump((s.t - wave) / (1.08 - 0.37 * distal)) * smooth(5.3, 8.8, s.t) * (1 - smooth(13.25, 14, s.t));
      // The reservoir distends with the remaining load. Keep both
      // attachments fixed, even when it empties.
      s.stretch =
        1 + (0.19 * load.fill - 0.109) * s.stomach - strength * s.pulse * (1 + 0.39 * distal) - 0.04 * s.gate;
      if (inlet) {
        const t = inlet.travel,
          stretch = smooth(0, 0.09, t) * smooth(0.61, 0.34, t);
        const ring = bump((s.t - 7.6 * t + 0.56) / 0.94);
        s.stretch +=
          stretch * (0.091 * ring - 0.122 * bump((s.t - 7.6 * t + 1.6) / 0.66)) * smooth(0, 0.52, s.t);
      }
      s.close = closure * s.inlet;
      s.stretch += 0.085 * s.inlet * (inlet?.phase.open ?? 0) - 0.09 * s.close;
      // As the reservoir expands, the same rugae spread and flatten.
      // Use the local stretch to let a contracting wall gather again.
      // Keep the inlet, pylorus and intestinal relief independent.
      const body = s.stomach * (1 - smooth(8.3, 11.6, s.t));
      const expanded = smooth(0.86, 1.105, s.stretch);
      const depth = (0.07 + 0.13 * s.stomach) * (1 - 0.31 * load.fill);
      s.fold = depth + body * (0.247 - 0.18 * expanded - depth) + s.inlet * (0.02 + 0.14 * s.close);
      // The terminal squeeze draws the inner folds closer together.
      // The outer contour travels less than the lining. The same throat
      // radius constrains the liquid section at the ring.
      s.throat = (1 - (0.973 - 0.87 * gate) * s.gate) * (1 - 1.45 * strength * distal * s.pulse);
    }
    if (!follow || group.matrixAutoUpdate)
      moveThrough(inside, opening, load, byPool, undefined, foldViews[viewFold - 1]);
    carve(inside ? pi / 2 : ((1 - opening) * pi) / 2, chosen);
    move(load, phase);
    // Only the approach changes. Landing, inventory and impact
    // always use the original progress, including at batch boundaries.
    const visibleArrival =
      entering && inlet && entering.through < 0.5 ? (entering.batch + inlet.travel) / (batches - 1) : arrival;
    pulp.start(inside && !load.water && load.amountVisible ? load.fill : 0, phase, biteId(target));
    const surface = pool(load, visibleArrival, inside);
    pulp.seal();
    // The liquid extends beneath the folds to seal its edges. Keep
    // those occlusions when isolating streams or floating oil. Otherwise
    // the translucent sheet can draw straight through the wall.
    const pit = target === "wet-piece" ? follow : cutPit(target);
    const overBite = inside && !!biteState(load, biteId(target));
    const overPool =
      inside && !!(pit || target === "juice" || target === "meal-oil" || overBite || target === "meal");
    // From inside, the lining is the back of the room. Recede by
    // darkening it. Making it see-through would expose the extension
    // under the folds and fragments on the far side of the wall.
    mucosa.color.copy(wallTone);
    if (chosen && change) {
      mucosa.opacity = 1;
      mucosa.transparent = false;
      mucosa.needsUpdate = true;
    }
    if (target === "meal") {
      if (inside) mucosa.color.multiplyScalar(0.39);
      if (mucosa.transparent === inside) {
        mucosa.transparent = !inside;
        mucosa.needsUpdate = true;
      }
    }
    ripples.renderOrder = inside ? -2 : 0;
    waterTop.renderOrder = inside ? -1 : 0;
    lining.renderOrder = overPool ? -3 : 0;
    top.renderOrder = overPool ? -2 : 0;
    mucosa.depthWrite = overPool || !mucosa.transparent;
    top.material.depthWrite = overPool || !top.material.transparent;
    if (overBite) {
      top.material.opacity = 0.78;
      mucosa.opacity = 0.58;
    }
    if (inside && target === "meal-oil") {
      // Keep a waterline to read the motion of the droplets against.
      top.material.opacity = 0.86;
      mucosa.opacity = 0.56;
      syrup.opacity = 0.34;
    }
    if (target === "meal") oilFilm.paint.opacity = 1;
    stream(load, !inside && arrival === undefined && f.time > 0);
    if (change && !inside && (target === "gate" || target === "coarse" || target === "flake")) {
      if (target === "gate")
        for (const piece of [turning, flake]) {
          piece.material.opacity = 1;
          piece.material.depthWrite = true;
          piece.material.transparent = false;
        }
      syrup.opacity = 0.49;
      border.opacity = 0.39;
      for (const part of group.children)
        if (part.name === "gate" && part instanceof T.Mesh)
          part.material.opacity = target === "gate" ? 1 : 0.54;
    }
    if (target === "lining" || chosen) {
      // Keep the meal's edge visible along the folded wall. The
      // concealed extension of the pool still sits behind the lining.
      syrup.opacity = inside ? 0.59 : 0.45;
      top.material.opacity = inside ? 0.82 : 0.68;
      lightWater.opacity = inside ? 0.42 : 0.28;
      crumbs.material.opacity = 0.41;
    }
    if (pit || target === "juice") {
      // The pool has to stay visible where the stream meets it, especially
      // through the inlet where there is no cut face to mark the waterline.
      const selectedEdge = target === "wet-piece";
      syrup.opacity = selectedEdge ? 0.31 : inside ? 0.72 : 0.34;
      top.material.opacity = selectedEdge ? 0.63 : inside ? 0.89 : 0.63;
      lightWater.opacity = inside ? 0.44 : 0.24;
      mucosa.opacity = pit ? (inside ? 0.74 : 0.43) : inside ? 0.53 : 0.17;
    }
    waterSkin.paint.opacity = lightWater.opacity;
    // Move the secretion over the actual rising pool. Contraction
    // and breakup stay at the beginning of the meal while filling.
    const release = arrival === undefined ? phase : fillingFilmPhase(arrival);
    const guide = film(load, release, lastAngle, surface, inside, target, follow);
    poolEdge = guide?.food;
    if (guide) moveThrough(inside, opening, load, false, guide);
  }
  group.position.set(17, -4, 0);
  group.rotation.set(0.075, -0.095, -0.025);
  return {
    group,
    update,
    atLiquid(camera, position) {
      if (!poolEdge) return;
      const p = atEdge.copy(poolEdge).applyMatrix4(group.matrixWorld).project(camera);
      // Leave space for a tap between the tissue caption and the replay.
      if (Math.abs(p.x) > 0.74 || Math.abs(p.y) > 0.44 || Math.abs(p.z) > 1) return;
      position?.set(p.x, p.y);
      return "wet-piece";
    },
    pick(ray) {
      return bites.pick(ray, (uv) => {
        if (previousArrival !== undefined || tracked) return;
        const t = (23 + lumen.rows * uv.x) / 12;
        const a = -lastAngle + (pi + 2 * lastAngle) * uv.y;
        const n = foldAt(t, a);
        return n ? "fold-" + n : undefined;
      });
    },
    dispose() {
      base.dispose();
      skin.g.dispose();
      map.dispose();
    },
  };
}
// Choose representative frames from the actual visible stages for
// this bite. A small meal may never show a recognisable final clump.
export function biteMoments(frames: readonly Frame[], target: string) {
  const id = biteId(target);
  if (!id) return [];
  const stages = frames.map((f) => biteState(gastricState(f), id));
  const stops = [
    ["together", "Together", "The pieces still move as a group."],
    ["separating", "Splitting", "Follow the flakes washing off this bite."],
    ["apart", "Apart", "The softened pieces move separately."],
    ["traces", "Traces", "Only small remnants of this bite remain visible."],
  ] as const;
  return stops.flatMap(([stage, name, note]) => {
    const first = stages.indexOf(stage);
    if (first === -1) return [];
    // The rate of breakup changes during the meal. Seek the first
    // obvious separation on the mesh, not the midpoint in clock time.
    let at = first;
    if (stage === "separating") {
      while (stages[at + 1] === stage && biteAnchor(id, gastricState(frames[at]), 0).spread < 0.25) at++;
    }
    return [{ at, name, note, clock: timeLabel(frames[at].time) }];
  });
}
// The two-hour meal can spend just a few minutes separating this
// particular bite. Stop on its first separated frame. Some portions
// dwindle to traces before ever showing that state.
export function breakupInterval(frames: readonly Frame[], target: string) {
  const id = biteId(target);
  if (!id) return;
  let last = -1,
    separating = false;
  for (let i = 0; i < frames.length; i++) {
    const state = biteState(gastricState(frames[i]), id);
    if (state === "together") last = i;
    else if (state === "separating") separating = true;
    else if (state === "apart" && last >= 0 && separating) {
      const from = Math.max(0, last - 2);
      return { from, to: i, ms: Math.min(500, Math.round(6000 / (i - from))) };
    }
  }
}

// Only the moving stomach surface and its pieces need intermediate
// positions. The clock, quantities and resting frame use the actual
// samples. A pause or seek therefore always lands on a recorded state.
export function blendBiteFrames(current: Frame, next: Frame, u: number): Frame {
  if (u <= 0) return current;
  if (u >= 1) return next;
  const f = { ...current };
  for (const key of [
    "time",
    "mixing",
    "stomach",
    "stomachFat",
    "stomachProtein",
    "emptying",
    "fatOutflow",
    "proteinOutflow",
  ] as const) {
    f[key] = current[key] + (next[key] - current[key]) * u;
  }
  return f;
}

export function describeBite(d: import("./depth").Study, f: Frame) {
  const id = biteId(d.target);
  if (!id) return;
  d.title = "Bite " + id;
  if (d.arrival !== undefined) {
    const { batch, through } = receiving(d.arrival);
    const next = batch + 2;
    d.note = d.beforeInlet
      ? "This bite is still above the inlet. The close-up will appear as the food enters."
      : id === next && through < 0.94
        ? "Follow the pieces through the inlet until they reach the pool. This is one illustrated group of chewed food."
        : "These pieces have landed. Tap the close-up to see this bite in the full meal at 0:00.";
    return;
  }
  const state = biteState(gastricState(f), id);
  d.note = !state
    ? "This bite has become too small to follow. Move the meal clock back to see it again."
    : state === "traces"
      ? "Only tiny fragments remain visible. Scrub the meal clock back to see how they separated."
      : state === "together"
        ? "These pieces still move together. Advance the meal clock to watch flakes wash away. One wave repeats the squeeze at the same meal time."
        : state === "separating"
          ? "Flakes peel from the softening surface. The larger pieces are moving apart. Play a squeeze to see the liquid carry them."
          : "The pieces have separated. Follow a wave toward the outlet and watch how the larger fragments turn back.";
  if (d.kind === "antrum" && !d.submerged && !d.biteProtein) {
    if (d.bitePiece) d.title += " · Piece " + d.bitePiece;
    if (state && state !== "traces") {
      if (d.bitePiece) {
        d.note =
          state === "together"
            ? "This piece still fits against its neighbours. Watch the edges soften as liquid reaches them."
            : state === "separating"
              ? "The wet edges are giving way. The small flakes beside this piece are washing off its surface."
              : "This piece moves on its own. Ride flake follows a smaller example at the outlet.";
      } else
        d.note =
          (state === "together"
            ? "These pieces still fit together."
            : state === "separating"
              ? "Flakes are washing off the softened edges."
              : "The pieces have separated.") + " Tap a piece to hold it in the current.";
    }
  }
  if (d.lumen && state && d.kind === "cutaway") {
    d.note =
      (floats(biteSlot(id))
        ? "At the surface. "
        : "Below the surface. The close-up looks through the liquid. ") + d.note;
  }
  d.reading = () =>
    "This bread-like example shows physical breakdown. Protein is cut at a much smaller scale. Readings cover the whole stomach.";
}

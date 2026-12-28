import * as T from "three";
import { ductSize, ductLumen } from "./nephronDuct";
import { filtrateSeconds, tintAt, tintOn, tintShader } from "./filtrate";
import { type Point, conduit, current, channelWall } from "./ducts";
import { type Section, scatter, disc } from "./cells";
import { v3, pi, sin, cos, tissue, noise, sheet } from "./tissue";
import { ductEdges, type waterState } from "./water";

// In an unfolded nephron the efferent arteriole leads to both the
// peritubular sample and a hairpin beside the thin limb. All marked
// recovery routes terminate on these illustrated vascular paths.
const tail: Point[] = [
  [-77.09, 18.92, 8.95],
  [-82.55, 15.2, 11.04],
  [-90, 4, 1],
  [-76, -8, 0],
  [-52, -8, 0.6],
  [-34, -13, 0],
  [-26, -31, 0],
  [-24, -48, 1],
  [-14, -57, 1],
  [5, -60, -1],
  [21, -55, -1],
  [25, -36, 0],
  [27, -19, 0],
  [35, -9, 1],
  [45, -9, 0],
  [51, -22, 1],
  [46, -45, -4],
  [57, -59, -23],
  [86, -56, -22],
  [90, -37, -3],
  [83, -17, 1],
  [84, 2, -0.3],
  [82, 32, 0],
  [92, 52, 1],
];
const arch: Point[] = [
  tail[4],
  [-39, 0, -2],
  [-34, 13, -1],
  [-36, 36, -1],
  [-26, 55, -3],
  [-8, 58, -4],
  [4, 50, -5],
  [1, 20, -6],
  [14, 3, -5],
  [30, 7, -3],
  [46, 9, -3],
  [55, 19, -2],
  [72, 18, -4],
  tail[22],
];
// The vessel climbs beside the permeable descending tubule. Connect
// its two branches behind the unfolded loop, at different depths.
const hairpin: Point[] = [
  tail[5],
  [-28, -13, -7],
  [-12, -15, -10],
  [7, -14, -9],
  [17, -21, -4],
  [17, -30, -1],
  [15, -47, -3],
  [4, -55, -4],
  [-10, -56, -3],
  [-19, -48, -2],
  [-21, -38, -3],
  [-24, -19, -4],
  [-21, -7, -5],
  [-6, -5, -6],
  [11, -6, -5],
  [21, -12, -4],
  tail[12],
];
const returnAt = (u: number) => 11.08 - 1.47 * u;
const waterAt = (u: number) => (10.15 + 1.6 * u) / 29;
const passage = 0.078;

// The illustrated uptake runs between two points on the same duct
// and two different stretches of the illustrated receiving vessel.
const segment = (u: number) => 0.378 + 0.486 * u;
const wallTravel = 0.022,
  pickup = 0.032;
const flank = [
  { first: 14.19, span: 2.15 },
  { first: 20.83, span: -2.38 },
];
function arriveAtDuctVessel(knot: number) {
  const { first, span } = flank[knot < 17.4 ? 0 : 1];
  const u = T.MathUtils.clamp((knot - first) / span, 0, 1);
  const at = first + span * u;
  const weight = 1 - T.MathUtils.smoothstep(Math.abs(knot - at), 0.035, knot > at ? 1.05 : 0.29);
  return [tintAt(segment(u), true) + pickup + Math.max(0, knot - at) * 0.042, weight, u] as const;
}

// The tint reaches the ascending vessel at the same locations and
// times as the edge of the interstitial sheet. Carry its leading edge
// a little further with the blood, leaving the red cells visible.
function receiveWater(
  g: T.BufferGeometry,
  path: T.CatmullRomCurve3,
  mat: T.MeshStandardMaterial,
  tint: { value: number },
  flow: { value: number },
  duct = false,
) {
  const uv = g.getAttribute("uv");
  const timing = new T.BufferAttribute(new Float32Array(uv.count * 3), 3);
  for (let i = 0; i < uv.count; i++) {
    const knot = path.getUtoTmapping(uv.getX(i), 0) * (path.points.length - 1);
    if (duct) {
      timing.setXYZ(i, ...arriveAtDuctVessel(knot));
      continue;
    }
    const u = T.MathUtils.clamp((returnAt(0) - knot) / (returnAt(0) - returnAt(1)), 0, 1);
    const carry = Math.max(0, knot - returnAt(0));
    const strength =
      T.MathUtils.smoothstep(knot, returnAt(1) - 0.1, returnAt(1) + 0.24) *
      (1 - T.MathUtils.smoothstep(carry, 0.6, 1.85));
    timing.setXYZ(i, tintAt(waterAt(u)) + passage + 0.032 * carry, strength, 1 - u);
  }
  const attribute = duct ? "ductReturn" : "returnTime";
  g.setAttribute(attribute, timing);
  const base = mat.onBeforeCompile;
  const key = mat.customProgramCacheKey();
  mat.customProgramCacheKey = () => key + "-ascending-vessel-" + attribute;
  mat.onBeforeCompile = function (s, r) {
    base.call(this, s, r);
    Object.assign(s.uniforms, { markedWater: tint, recovery: flow });
    s.vertexShader =
      "attribute vec3 " +
      attribute +
      "; varying vec3 arrival;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\narrival=" + attribute + ";",
      );
    s.fragmentShader =
      "varying vec3 arrival; uniform float markedWater,recovery;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
      #include <emissivemap_fragment>
      float elapsed=markedWater-arrival.x+.004*(medium-.5);
      float picked=smoothstep(-.01,.008,elapsed)*(1.-smoothstep(.035,.092+.034*arrival.z,elapsed));
      float share=arrival.y*picked*sqrt(recovery)*${duct ? "(.51+.14*medium)" : "(.63+.16*medium)"};
      vec3 marked=vec3(.16,.82,.95);
      diffuseColor.rgb=mix(diffuseColor.rgb,marked,.69*share);
      totalEmissiveRadiance+=marked*(.53+.18*medium)*share;
      `,
      );
  };
}

const ductBed: Point[] = [
  tail[15],
  [56, -28, -2],
  [55, -42, -6],
  [66, -49, -13],
  [80, -43, -7],
  [77, -26, -0.3],
  tail[20],
];

export function nephronRecovery(scene: Section, loop: T.CatmullRomCurve3, duct: T.CatmullRomCurve3) {
  const blood = current(0x831527, 0xb82037, 7.1);
  const aroundDuct = current(0x831527, 0xb82037, 7.1);
  const cells = scatter(scene, "blood", disc(16), tissue(0xc9292e, "vessel", 0.31, 0.7), 155);
  const hairpinCells = scatter(scene, "blood", disc(16), tissue(0xd23138, "vessel", 0.31, 0.7), 48);
  const medullary = current(0x901532, 0xcf2537, 6.7);
  const loopReturn = new Set<T.Material>([hairpinCells.mesh.material, medullary.paint]);
  const receiver = new Set<T.Material>([blood.paint, aroundDuct.paint, cells.mesh.material, ...loopReturn]);
  const joined = { value: false };
  const tint = { value: -1 };
  const clock = { value: 0 },
    signal = { value: 0 },
    early = { value: 0 },
    saline = { value: 0 };
  const vessels = [tail, arch, hairpin, ductBed].map((points, i) => {
    const r = [2.46, 1.44, 1.37, 1.08][i];
    const path = new T.CatmullRomCurve3(points.map((p) => v3(...p)));
    const n = Math.ceil(path.getLength() / 2);
    const shell = channelWall(path, r, n, 0.65);
    const vessel = tissue(0xad4542, "vessel", 0.41, 0.88);
    scene.add("blood", new T.Mesh(shell, vessel));
    receiver.add(vessel);
    if (i === 2) loopReturn.add(vessel);
    // The context dims in the close-up. Keep both junctions visible
    // until the hairpin has merged with the continuing blood vessel.
    if (i === 0) {
      const base = vessel.onBeforeCompile;
      vessel.customProgramCacheKey = () => "vasa-recta-junctions";
      vessel.onBeforeCompile = function (s, r) {
        base.call(this, s, r);
        s.uniforms.nearLoop = joined;
        s.fragmentShader =
          "uniform bool nearLoop;\n" +
          s.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
          float join=min(distance(posLocal,vec3(-34.,-13.,0.)),distance(posLocal,vec3(27.,-19.,0.)));
          if(nearLoop)diffuseColor.a=mix(diffuseColor.a,max(.72,diffuseColor.a),1.-smoothstep(3.,13.,join));
          #include <opaque_fragment>`,
          );
      };
    }
    const lumen = conduit(points, r * 0.64, n, 11);
    if (i === 2) {
      receiveWater(lumen, path, medullary.paint, tint, early);
      receiveWater(shell, path, vessel, tint, early);
    }
    if (i === 0) {
      receiveWater(lumen, path, aroundDuct.paint, tint, signal, true);
      receiveWater(shell, path, vessel, tint, signal, true);
    }
    scene.add(
      "blood",
      new T.Mesh(lumen, i === 2 ? medullary.paint : i === 0 ? aroundDuct.paint : blood.paint),
    );
    return { path, r, red: i === 2 ? hairpinCells : cells, n: Math.floor(path.getLength() / 6.05) };
  });
  // A low rim around a closed pick surface. A tap through the opening
  // belongs to that channel, including at an oblique camera angle.
  const disk = new T.RingGeometry(0, 1.04, 24, 9);
  const loc = disk.attributes.position;
  const colors = new T.BufferAttribute(new Float32Array(loc.count * 3), 3);
  for (let i = 0; i < loc.count; i++) {
    const x = loc.getX(i),
      y = loc.getY(i);
    const r = Math.hypot(x, y);
    const z = 0.38 * Math.exp(-((r - 0.72) ** 2) / 0.064);
    const dye = 0.07 + T.MathUtils.smoothstep(r, 0.23, 0.58) * (0.78 + 0.28 * z);
    colors.setXYZ(i, dye, dye, dye);
    loc.setXYZ(i, x, y, z);
  }
  disk.setAttribute("color", colors);
  disk.computeVertexNormals();
  const surface = tissue(0x50d9d8, "vessel", 0.27, 1);
  surface.vertexColors = true;
  const cellsAtPores = scatter(scene, "gate", disk, surface, ductEdges.length * 2);
  const marked = tissue(0x9cfdfa, "vessel", 0.22, 1);
  marked.vertexColors = true;
  const one = scene.add("gate", new T.Mesh(disk, marked));
  const isolate = new Set<T.Material>([marked]);
  const channels: { begin: T.Vector3; site: (typeof ductEdges)[number][number]; side: number; at: number }[] =
    [];
  const shown: string[] = [];
  function selected(hit: T.Intersection) {
    if (hit.object === one) return one.userData.site as string;
    if (hit.object === cellsAtPores.mesh && hit.instanceId !== undefined) return shown[hit.instanceId];
  }

  function exchange(
    n: number,
    sourceAt: (u: number) => number,
    bloodAt: (u: number) => T.Vector3,
    sourceRadius: number,
    fromDuct = 0,
    site: "other" | "descending" | "ascending" = "other",
  ) {
    const salt = site === "ascending";
    // A strip of surrounding tissue joins the two surfaces. Color spreads
    // through this space instead of travelling through an extra tube.
    const field = sheet(28, 8 * n);
    const mat = tissue(0x904838, "mucosa", 0.53, 0.77);
    mat.transparent = true;
    mat.opacity = 0.95;
    mat.depthWrite = false;
    const patch = mat.onBeforeCompile;
    if (site === "descending") loopReturn.add(mat);
    mat.customProgramCacheKey = () => "tubule-return-" + n + site + !!fromDuct;
    mat.onBeforeCompile = (s, r) => {
      patch(s, r);
      tintShader(s, tint);
      Object.assign(s.uniforms, { progress: clock, supply: salt ? saline : fromDuct ? signal : early });
      s.fragmentShader =
        "uniform float progress,supply;\n" +
        s.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
    float crossing=surfaceUV.x;
    float band=surfaceUV.y;
    float uneven = band+.12*(pores-.5)+.104*(medium-.5);
    float rim=smoothstep(.015,.22,uneven)*(1.-smoothstep(.78,.985,uneven));
    float spread=1.-smoothstep(.45,1.04,crossing+.15*(medium-.5));
    float waveBand=1.-smoothstep(.09,.32,abs(fract(crossing*.87-progress+.48*medium+.22*sin(5.*band))-.5));
    float veins=smoothstep(.32,.76,medium*.68+pores*.32);
    float flux=supply*(.14+.69*waveBand+.21*veins);
    vec3 tint=${salt ? "vec3(.84,.52,.026)" : "vec3(.071,.48,.64)"};
    diffuseColor.rgb=mix(diffuseColor.rgb,tint,flux);
    totalEmissiveRadiance+=tint*flux*(.38+.68*veins);
    diffuseColor.a*=rim*(.51+.39*waveBand)*smoothstep(0.,.13,crossing)*spread;
    // The tint leaves the lumen at this strip, then crosses the bed.
    float dtWave=filtratePhase-arrival-${fromDuct ? wallTravel : "0."}-${fromDuct ? (pickup - wallTravel).toFixed(3) : passage}*crossing+.009*(medium-.5)+.003*sin(band*15.);
    float passing=smoothstep(-.013,.003,dtWave)*(1.-smoothstep(.013,.087,dtWave));
    float amount=passing*rim*sqrt(supply)*smoothstep(.0,.18,crossing)*${site === "descending" || fromDuct ? "1." : "(1.-smoothstep(.83,1.06,crossing+.1*(pores-.5)))"};
    vec3 surge=${fromDuct ? "vec3(.058,.63,.79)" : salt ? "vec3(1.,.58,.04)" : "vec3(.22,.92,1.)"};
    diffuseColor.rgb=mix(diffuseColor.rgb,surge,amount);
    totalEmissiveRadiance+=surge*amount*(.53+.4*veins);
    diffuseColor.a=max(diffuseColor.a,.94*opacity*amount);
    bumpHeight+=.22*veins;`,
        );
    };
    const ends = (v: number) => {
      const start = (fromDuct ? duct : loop).getPoint(sourceAt(v)),
        b = bloodAt(v),
        d = b.clone().sub(start);
      if (fromDuct) {
        const t = sourceAt(v) * 5;
        const r = ductSize(t);
        const sign = Math.sign(d.x);
        // The cell shader carries the blue wash across the cut wall.
        // The interstitial sheet starts where the outer face ends.
        const a = start.clone();
        a.x += sign * r * 0.86;
        a.z += r * 0.46;
        b.z += 1.48;
        return { a, b };
      }
      const a = start
        .clone()
        .addScaledVector(
          d.clone().normalize(),
          (salt ? 0.52 : site === "descending" ? 0.72 : 0.48) * sourceRadius,
        );
      a.z += (site === "other" ? 0.67 : 0.56) * sourceRadius;
      b.z += site === "descending" ? 0.84 : 1.52;
      return { a, b };
    };
    for (let j = 0; j <= field.columns; j++) {
      const { a, b } = ends(j / field.columns);
      for (let i = 0; i <= field.rows; i++) {
        const t = i / field.rows,
          p = a.clone().lerp(b, t);
        const k = i * (field.columns + 1) + j;
        p.z += fromDuct
          ? sin(pi * t) * (0.51 + 0.15 * sin(19 * t + j * 0.55))
          : sin(pi * t) * (0.34 * cos(0.66 * j + t * 6) + 0.61 * sin(j * 0.31 + t * 4) + 0.95);
        field.points.setXYZ(k, p.x, p.y, p.z);
        field.color.setXYZ(k, 0.64, 0.8, 0.85);
      }
    }
    field.finish();
    tintOn(field.g, (i) => tintAt(sourceAt((i % (field.columns + 1)) / field.columns), !!fromDuct));
    const spread = scene.add(salt ? "ascending" : "recovery", new T.Mesh(field.g, mat));
    if (site !== "other") spread.renderOrder = 2;
    spread.userData.exchange = salt ? "salt" : "water";
    spread.userData.limb = site;
    if (fromDuct)
      for (let i = 0; i < n; i++) {
        const v = (i + 0.5) / n;
        const t = sourceAt(v),
          r = ductSize(5 * t),
          side = fromDuct === 31 ? 1 : -1;
        const begin = duct.getPoint(t);
        begin.x += side * r * ductLumen(5 * t) * 0.92;
        begin.z += r * ductLumen(5 * t) * 0.51 + 0.85;
        channels.push({ begin, site: ductEdges[i][side === 1 ? 1 : 0], side, at: t });
      }
  }
  const to = (index: number, n: number) =>
    vessels[index].path.getPoint(n / (vessels[index].path.points.length - 1));
  exchange(
    6,
    (u) => (0.6 + 2.59 * u) / 29,
    (u) => to(1, 2.5 + 1.05 * u),
    5.74,
  );
  exchange(
    6,
    (u) => (7.22 + 2.47 * u) / 29,
    (u) => to(1, 2.09 - 1.42 * u),
    5.43,
  );
  exchange(7, waterAt, (u) => to(2, returnAt(u)), 3.22, 0, "descending");
  // Thick ascending limb. An amber field disperses into the interstitium
  // between the limbs. There is no water-return strip on this side and no
  // implied salt pipe joining the two lumens.
  exchange(
    6,
    (u) => (16.28 + 1.58 * u) / 29,
    (u) => {
      const p = loop.getPoint((16.28 + 1.58 * u) / 29);
      p.x -= 16.2 + 1.2 * sin(10 * u) + 0.52 * cos(31 * u);
      p.y += 1.1 * sin(18 * u);
      p.z += 0.78 * cos(8 * u);
      return p;
    },
    5.3,
    0,
    "ascending",
  );
  flank.forEach(({ first, span }, i) =>
    exchange(ductEdges.length, segment, (u) => to(0, first + u * span), 8.6, i ? 31 : 211),
  );
  let beat = 0;
  const update = (
    dt: number,
    state: ReturnType<typeof waterState>,
    rate: number,
    opening: number,
    phase?: number,
    target = "",
  ) => {
    tint.value = state.recovered > 0 ? (phase ?? -1) : -1;
    const seconds = phase === undefined ? dt : phase * filtrateSeconds;
    beat = ((phase === undefined ? beat : 0) + (seconds * rate) / 60) % 48;
    for (const flow of [blood, medullary, aroundDuct])
      (phase === undefined ? flow.update : flow.seek)(seconds, 0.45, (1.13 * rate) / 60);
    clock.value = ((phase === undefined ? clock.value : 0) + seconds * 0.81) % 1;
    saline.value = state.filtered > 0 ? 0.75 : 0;
    signal.value = state.recovered > 0 ? state.surface : 0;
    early.value = Math.min(1, state.recovered / 121);
    for (const { path, r, n, red } of vessels) {
      for (let i = 0; i < n; i++) {
        const t = ((i + beat * 3.11 + 0.31 * noise(33 + i)) % n) / n;
        const p = path.getPointAt(t),
          sz = r * 0.527;
        red.put(
          p.x,
          p.y,
          p.z + (red === hairpinCells || p.x > 40 ? 0.706 : 0.44) * r,
          sz,
          sz,
          sz,
          cos(i),
          1.2 + 0.31 * sin(i + pi * 2 * t),
          i * 3,
        );
      }
    }
    cells.end();
    hairpinCells.end();
    one.visible = false;
    shown.length = 0;
    if (opening > 0.81) {
      for (const { begin, site, side, at } of channels) {
        if (1.18 * opening < 0.78 + 0.22 * at + 0.17) continue;
        const active = site.threshold < state.surface;
        if (site.id === target) {
          one.visible = true;
          one.userData.site = site.id;
          one.position.copy(begin);
          // A held site can retreat into the cell as the signal falls.
          if (!active) one.position.add(v3(side * 2.24, 0, 0.86));
          one.scale.set(1.48, 1.29, 1.18);
          one.rotation.set(0.17, -side * 0.29, 0.12 * sin(begin.y));
          marked.color.setHex(active ? 0x90fff8 : 0xffb657);
        } else if (active) {
          shown.push(site.id);
          cellsAtPores.put(begin.x, begin.y, begin.z, 1.12, 1, 1, 0.12 * sin(begin.y), 0.17, -side * 0.29);
        }
      }
    }
    cellsAtPores.end();
  };
  return { update, receiver, loopReturn, joined, selected, isolate };
}

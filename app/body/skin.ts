import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { diorama, tissue, sheet, pi, sin, cos, smooth, noise, v3, type InteriorScene } from "./tissue";
import { type Point, conduit, current } from "./ducts";
import { scatter, smallBall, type Section } from "./cells";
import { beadPresent, evaporates } from "./skinSurface";
import { glandState } from "./sweat";
import { ductArrival, glandTravel, liquidSurface, poreArrival, wettingSeconds } from "./poreFilm";

import { skinCapillaries } from "./skinCapillaries";
import { height, poreX, poreZ, railJoint, supply, drain } from "./dermalLoops";
function skinTissue(scene: Section) {
  const top = sheet(258, 96),
    bottom = sheet(36, 24),
    shell = sheet(110, 42);
  const flanks = [sheet(34, 36), sheet(34, 36)],
    back = sheet(46, 28);
  const epidermis = tissue(0xc97f65, "mucosa", 0.49, 0.83, 0.196);
  // Uneven intersecting shallow furrows break the specular highlight
  // across the otherwise continuous dry skin around the opening.
  const pigment = epidermis.onBeforeCompile;
  epidermis.customProgramCacheKey = () => "pore-epidermis";
  epidermis.onBeforeCompile = (shader, renderer) => {
    pigment.call(epidermis, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      vec2 st=posLocal.xz;
      st+=vec2(.44*sin(st.y*.57+.08*st.x),.69*cos(st.x*.47-.19*st.y))+.79*marbling+.28*medium;
      vec3 transects=vec3(dot(st,vec2(.69,.32)),dot(st,vec2(.26,-.96)),dot(st,vec2(.98,-.67)));
      vec3 cuts=1.-smoothstep(vec3(.02),vec3(.129,.14,.09)+.56*fwidth(transects),abs(sin(transects+vec3(.6,.95,1.1)*medium)));
      float furrow=max(max(cuts.x,cuts.y*.84),cuts.z*smoothstep(.2,.56,marbling));
      float mouth=length(posLocal.xz - vec2(-14.,3.));
      diffuseColor.rgb*=(.72+.077*medium-.1*furrow) * mix(.28,1.,smoothstep(1.28,4.8,mouth));
      bumpHeight-=.12*furrow;
      if (mouth < 0.95) discard;
      #include <roughnessmap_fragment>
    `,
    );
  };
  const cut = tissue(0xd67659, "edge", 0.41, 1.16);
  const layers = [top, shell, bottom, ...flanks, back];
  for (const piece of layers) scene.add("skin", new T.Mesh(piece.g, piece === top ? epidermis : cut));
  let last = -1;
  function position(row: number, depth: number, v: number, opening: number) {
    const x = (row - 0.5) * 181;
    const zNear = 34 - opening * (28 + 15 * smooth(0.01, 0.18, depth));
    const z = -36 + (zNear + 36) * v;
    const papilla = 1.45 * sin(0.61 * x + 0.26 * sin(z)) + 0.73 * sin(0.93 * x + 0.11 * z);
    const y = height(x, z) * (1 - depth) - 55 * depth + papilla * Math.exp(-((depth - 0.135) ** 2) / 0.009);
    return [x, y, z] as const;
  }
  return (opening: number) => {
    if (opening === last) return;
    last = opening;
    for (const g of layers) {
      for (let i = 0; i <= g.rows; i++) {
        const a = i / g.rows;
        for (let j = 0; j <= g.columns; j++) {
          const b = j / g.columns,
            k = i * (g.columns + 1) + j;
          const end = g === flanks[0] || g === flanks[1];
          const depth = g === top ? 0 : g === bottom ? 1 : b;
          const [x, y, z] = position(
            end ? (g === flanks[0] ? 0 : 1) : a,
            depth,
            end ? a : g === top || g === bottom ? b : g === shell ? 1 : 0,
            opening,
          );
          g.points.setXYZ(k, x, y, z);
          const stratum = 1 - smooth(0.017, 0.054, depth);
          const edge = Math.exp(-((depth - 0.136) ** 2) / 0.00085);
          const subcutis = smooth(0.66, 0.8, depth + 0.036 * sin(0.2 * x));
          const mottling = 0.88 + 0.19 * noise(k) + 0.035 * sin(0.4 * x - 0.23 * z + 0.54 * y);
          g.color.setXYZ(
            k,
            mottling * (1 - 0.25 * edge + 0.11 * stratum + 0.24 * subcutis),
            mottling * (0.91 - 0.5 * edge + 0.12 * stratum + 0.45 * subcutis),
            mottling * (0.85 - 0.15 * edge + 0.18 * stratum - 0.18 * subcutis),
          );
        }
      }
      g.finish();
    }
  };
}

function fat(scene: Section) {
  const cells = scatter(
    scene,
    "skin",
    new T.SphereGeometry(1, 14, 12),
    tissue(0xe9a053, "vessel", 0.52, 0.7),
    120,
  );
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 4; j++) {
      const k = i + j * 31;
      const x = -84 + i * 7.2 + (noise(k) - 0.5) * 3;
      const y = -51 + j * 6.9 + noise(5 + k) * 3.2 + 2.5 * sin(0.16 * x);
      if (Math.hypot((x + 14) / 25, (y + 26) / 21) < 1) continue;
      cells.put(
        x,
        y,
        -5 + 3 * noise(k + 71),
        3.7 + noise(38 + k) * 2.2,
        4 + 1.8 * noise(204 + k),
        3.6 + 1.6 * noise(k),
        1.5 * sin(k),
      );
    }
  }
  cells.end();
}

function plexus(scene: Section) {
  const arterial = current(0xb02727, 0xff8472, 7),
    venous = current(0x673450, 0x9b6177, 6);
  const red: T.BufferGeometry[] = [],
    blue: T.BufferGeometry[] = [];
  red.push(conduit(supply, 1.35, 96, 10));
  blue.push(conduit(drain, 1.74, 96, 10));
  red.push(
    conduit(
      [
        [-87, -35, 3],
        [-70, -28, 2],
        [-47, -28, 3],
        [-36, -24, 6],
        [-31, -17, 8],
        [-22, -12, 5],
        [-16, -6, 1],
        railJoint(-13, "supply"),
      ],
      1.53,
    ),
  );
  blue.push(
    conduit(
      [railJoint(17, "drain"), [19, -18, 3], [6, -35, 0.2], [9, -42, 4], [49, -35, 3], [86, -43, 1]],
      2.1,
    ),
  );
  for (const [x, side] of [
    [-64, -1],
    [44, 1],
    [73, 1],
  ]) {
    red.push(
      conduit(
        [[x, -45, -3], [x + 0.7, -32, 1], [x + side * 5, -16, 1], railJoint(x, "supply")],
        (t) => 1.7 - 0.57 * t,
      ),
    );
    blue.push(
      conduit(
        [railJoint(x + 4, "drain"), [x + 9, -17, -0.6], [x + 6, -28, -1], [x + 9, -43, 1]],
        (t) => 1.17 + 0.9 * t,
      ),
    );
  }
  for (const [arr, shade] of [
    [red, arterial],
    [blue, venous],
  ] as const) {
    const g = mergeGeometries(arr);
    scene.add("vessel", new T.Mesh(g, shade.paint));
    for (const tube of arr) tube.dispose();
  }
  return (seconds: number, flow: number) => {
    arterial.update(seconds, 0.14 + 0.72 * flow, 0.72 + 3.45 * flow);
    venous.update(seconds, 0.26 + 0.51 * flow, 0.63 + 2.91 * flow);
  };
}

// Follow an advancing band of fluid inside the existing lumen. Surface
// coordinates run from the first to the last sample along each tube.
function secretion(stream: ReturnType<typeof current>, at: { value: number }, from: number, to: number) {
  const paint = stream.paint;
  const compile = paint.onBeforeCompile;
  const key = paint.customProgramCacheKey();
  paint.customProgramCacheKey = () => key + "-secretion-" + from;
  paint.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.uniforms.glandTravel = at;
    shader.fragmentShader =
      "uniform float glandTravel;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
      float front=glandTravel-mix(${from.toFixed(4)},${to.toFixed(4)},surfaceUV.x);
      float spread=front>0. ? .11 : .026;
      float pulse=(1.-smoothstep(0.,spread,abs(front)))*sqrt(flowAmount);
      totalEmissiveRadiance+=vec3(.12,1.36,1.82)*pulse;
      diffuseColor.rgb*=.65+.35*pulse;`,
      );
  };
}
function eccrine(scene: Section) {
  const end = height(poreX, poreZ);
  const coil: Point[] = Array.from({ length: 152 }, (_, i) => {
    const u = i / 151,
      a = u * 2 * pi * 3.46 - 1.24 + 0.18 * cos(14 * u),
      b = 2 * pi * 8.53 * u + 1.4 * cos(18 * u);
    const r = 12.65 + 6.5 * sin(b) + 2.7 * cos(0.64 * b);
    return [poreX + r * cos(a), -28 + r * 0.86 * sin(a), 5 + 6.1 * cos(b) + 3.5 * sin(a * 1.1)] as Point;
  });
  const duct: Point[] = [coil[coil.length - 1], [-15, -13, 8], [-10, -8, 6.4], [-12, -2, 5], [-16, 9, 3]];
  for (let j = 0; j <= 28; j++) {
    const t = j / 28;
    duct.push([
      poreX - 1.77 * cos(4 * pi * t) * (1 - t),
      10 + t * (end - 10),
      poreZ + 1.84 * sin(4 * pi * t) * (1 - smooth(0.8, 1, t)),
    ]);
  }
  const passage = current(0x308994, 0x9bf6fb, 3.5);
  const gland = current(0x39788c, 0xadecf6, 10);
  const at = { value: 0 };
  secretion(gland, at, 0, ductArrival);
  secretion(passage, at, ductArrival, poreArrival);
  for (const [pts, id, r, paint, n] of [
    [coil, "coil", 2.38, gland, 138],
    [duct, "passage", 1.68, passage, 42],
  ] as const) {
    const path = new T.CatmullRomCurve3(pts.map((p) => v3(...p)));
    const sheath = tissue(0xefb281, "vessel", 0.29, 0.71);
    sheath.transparent = true;
    sheath.opacity = 0.28;
    sheath.depthWrite = false;
    scene.add(
      id,
      new T.Mesh(
        conduit(pts, (t) => r * (1.06 + 0.06 * sin(n * 2 * pi * t)), n * 3, 12),
        sheath,
      ),
    );
    const lumen = conduit(pts, r * 0.71, n * 2, 13);
    scene.add(id, new T.Mesh(lumen, paint.paint));
    const nuclei = scatter(scene, id, smallBall(), tissue(0x9e4d4d, "vessel", 0.32, 0.9), n * 2);
    const epithelium = scatter(
      scene,
      id,
      new T.SphereGeometry(1, 8, 6),
      tissue(0xf3b78f, "vessel", 0.36, 0.7),
      n * 2,
    );
    for (let j = 0; j < n; j++) {
      const t = j / n,
        p = path.getPointAt(t),
        dir = path.getTangentAt(t);
      const side = v3(-dir.y, dir.x, 0).normalize();
      for (const s of [-1, 1]) {
        const a = p.clone().addScaledVector(side, r * 0.89 * s);
        const tilt = Math.atan2(dir.y, dir.x);
        epithelium.put(a.x, a.y, a.z, (path.getLength() / n) * 0.68, r * 0.34, r * 0.58, tilt);
        nuclei.put(a.x, a.y, a.z + r * 0.51, r * 0.23, r * 0.17, r * 0.13, tilt);
      }
    }
    nuclei.end();
    epithelium.end();
  }
  const mouth = sheet(72, 20);
  for (let i = 0; i <= mouth.rows; i++) {
    const a = (2 * pi * i) / mouth.rows;
    for (let j = 0; j <= mouth.columns; j++) {
      const t = j / mouth.columns;
      const r = (0.52 + t * 2.09) * (1 + 0.047 * sin(5 * a) + 0.018 * cos(7 * a));
      const x = poreX + r * cos(a),
        z = poreZ + 0.83 * r * sin(a);
      const edge = sin(pi * t) ** 1.83;
      const y =
        height(x, z) -
        0.085 -
        1.12 * (1 - smooth(0, 0.29, t)) +
        (0.145 + 0.035 * sin(9 * a) + 0.024 * sin(23 * a)) * edge;
      const k = i * (mouth.columns + 1) + j;
      mouth.points.setXYZ(k, x, y, z);
      mouth.color.setXYZ(
        k,
        0.07 + 0.39 * smooth(0, 1, t),
        0.037 + 0.37 * smooth(0, 1, t),
        0.044 + 0.36 * smooth(0, 1, t),
      );
    }
  }
  mouth.finish();
  scene.add("passage", new T.Mesh(mouth.g, tissue(0xc97f65, "mucosa", 0.57, 0.91, 0.155)));
  // The duct ends in the shallow depression. The only liquid covering
  // the opening comes from the moving skin film.
  const inside = scene.add(
    "passage",
    new T.Mesh(new T.CircleGeometry(1.22, 32), tissue(0x42251d, "vessel", 0.58, 0.5)),
  );
  inside.rotation.x = -Math.PI / 2;
  inside.position.set(poreX, end - 0.21, poreZ);
  return (phase: number, production: number) => {
    at.value = glandTravel(phase);
    passage.seek(phase, production, Math.round(wettingSeconds * production * 2.3));
    gland.seek(phase, production, Math.round(wettingSeconds * production * 2.94));
  };
}

// Successive drying fronts leave irregular arcs of enlarged salt crystals.
// Only the back and lateral margins sit on the remaining cut surface.
function dryingRim(scene: Section) {
  const salt = new T.MeshPhysicalMaterial({
    color: 0xa99e92,
    roughness: 0.28,
    clearcoat: 0.6,
    emissive: 0x9fc3bc,
    emissiveIntensity: 0.065,
  });
  const grains = scatter(scene, "salt", new T.BoxGeometry(1, 1, 1), salt, 720);
  const ring = scatter(
    scene,
    "salt",
    smallBall(),
    new T.MeshStandardMaterial({ color: 0xffeacc, transparent: true, opacity: 0.29, depthWrite: false }),
    310,
  );
  let last = Number.NaN;
  return (residue: number, bead?: { vapor: boolean; present: boolean }, age = 0) => {
    // At bead scale a few enlarged grains mark the retreating edge.
    // The whole-film ring instead reflects accumulated sweat sodium.
    const amount = bead ? (bead.vapor && bead.present ? smooth(0.43, 0.88, age) : 0) : residue;
    const key = bead ? -1 - amount : amount;
    if (last === key) return;
    last = key;
    for (let i = 0; i < (bead ? 58 : 140); i++) {
      const coverage = smooth(0, 0.27, amount - 0.72 * noise(i + 742));
      if (!coverage) continue;
      if (bead) {
        const angle = 2 * pi * noise(i + 195);
        const radius = 1.98 + 1.07 * noise(i + 135);
        const x = poreX + 1.23 * radius * cos(angle);
        const z = poreZ + 0.77 * radius * sin(angle);
        for (let j = 0; j < 4; j++) {
          const k = i * 5 + 436 + j;
          const scale = (0.065 + 0.145 * noise(k + 145)) * coverage * (j === 0 ? 1 : 0.61);
          const xx = x + (noise(k + 46) - 0.5) * 0.74;
          const zz = z + (noise(k + 66) - 0.5) * 0.49;
          grains.put(
            xx,
            height(xx, zz) + scale * 0.6,
            zz,
            scale,
            scale * 0.86,
            scale * 0.95,
            0.4 * noise(k),
            0.19 * noise(k + 3),
            pi * noise(k + 266),
          );
        }
        continue;
      }
      const a = -0.13 + 3.39 * noise(i + 29);
      const radius = 7.6 + 6 * noise(3 * i + 102) + 0.69 * sin(a * 8);
      const x = poreX + radius * cos(a) + 3 * noise(i + 39),
        z = poreZ - radius * sin(a) - 0.3;
      const r = (0.11 + 0.26 * noise(i + 85)) * coverage;
      ring.put(x, height(x, z) + 0.044, z, r * 1.34, r * 0.21, r * 0.94);
      for (let j = 0; j < 5; j++) {
        const k = 241 + i * 5 + j,
          xx = x + 2.52 * (noise(k) - 0.5),
          zz = z + 1.77 * (noise(k + 1514) - 0.5),
          w = r * (0.27 + 0.71 * noise(k + 1133));
        grains.put(
          xx,
          height(xx, zz) + w * 0.42,
          zz,
          w,
          w * 0.68,
          w * 0.95,
          -0.34 + 0.62 * noise(k + 16),
          0.18 + 0.51 * noise(k + 91),
          noise(k + 73) * pi,
        );
      }
    }
    grains.end();
    ring.end();
  };
}

function surfaceSweat(scene: Section) {
  const dry = dryingRim(scene);
  const shade = new T.MeshPhysicalMaterial({
    color: 0x27819a,
    emissive: 0x0b5479,
    emissiveIntensity: 0.42,
    roughness: 0.12,
    clearcoat: 0.92,
    clearcoatRoughness: 0.18,
    transparent: true,
    opacity: 0.41,
    depthWrite: false,
  });
  const drop = scatter(scene, "drop", new T.SphereGeometry(1, 20, 14), shade, 35);
  drop.mesh.renderOrder = 3;
  const spread = liquidSurface(scene, poreX, poreZ, height);
  // Vapor is invisible. Fade the edges of the small motion cues so
  // the animated indication reads differently from the liquid surface.
  const air = new T.MeshBasicMaterial({
    color: 0xa8f8fc,
    transparent: true,
    opacity: 0.328,
    depthWrite: false,
  });
  air.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying float softEdge; varying vec3 plume;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
    #include <begin_vertex>
    plume=position;
softEdge=abs(dot(normalize(normalMatrix*normal),vec3(0.,0.,1.)));
    `,
      );
    shader.fragmentShader =
      "varying float softEdge; varying vec3 plume;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    // Several broad overlapping wakes fade on either side of a curl.
float fold=plume.x-.31*sin(4.6*plume.y+1.13*plume.z);
float opacity=exp(-fold*fold*7.35);
diffuseColor.a*=pow(softEdge,1.7)*(.066+.41*opacity);
    #include <opaque_fragment>
    `,
      );
  };
  const vapor = scatter(scene, "mist", smallBall(), air, 112);
  vapor.mesh.renderOrder = 4;
  return (
    phase: number,
    state: ReturnType<typeof glandState>,
    bead?: { vapor: boolean; present: boolean },
  ) => {
    dry(state.residue, bead, phase);
    const runoff = bead ? 0 : state.runoff;
    const cooling = bead
      ? bead.vapor && bead.present
        ? smooth(0.33, 0.64, phase) * smooth(1, 0.76, phase)
        : 0
      : state.cooling;
    const { radius, neck, film } = spread(phase, state, bead);
    const n = runoff > 0 ? Math.round(3 + runoff * 21) : 0;
    // Small remnants in the relief around the retreating wet edge.
    for (let i = 0; i < n; i++) {
      const t = (phase + noise(i + 37)) % 1;
      const x = poreX + radius * 1.28 + (14 + runoff * 48) * t;
      const z = poreZ - 3.06 + 0.97 * sin(0.37 * x) - noise(i + 45) * 4.12 - runoff * 1.5;
      const r = (0.19 + 1.21 * noise(i + 1)) * Math.sqrt(runoff) * (0.04 + 0.96 * sin(pi * t));
      drop.put(x, height(x, z) + 0.14 * r, z, 1.41 * r, 0.72 * r, r, -0.13);
    }
    drop.end();
    for (let i = 0; i < Math.round(cooling * (bead ? 38 : 91)); i++) {
      const rise = (phase * 3 + i * 0.4132) % 1;
      const drift = noise(i + 57) - 0.51;
      const a = pi * (1.09 + noise(i + 26) * 0.84),
        r0 = noise(i + 19);
      const x = poreX + radius * r0 * cos(a);
      const z = poreZ + radius * r0 * sin(a);
      const r = (0.24 + 0.42 * noise(i + 17)) * Math.pow(sin(pi * rise), bead ? 0.84 : 0.6);
      vapor.put(
        x +
          rise *
            (bead
              ? 7 * drift + 1.4 * sin(5 * rise + 0.5 * drift)
              : 9 * drift + 2.5 * sin(6 * rise + 0.07 * x)),
        height(x, z) + film + (1 - r0) * neck + (bead ? 12 : 16) * rise,
        z + rise * 5 * drift,
        r * (bead ? 2.51 : 2.45),
        r * (bead ? 6.15 : 7.15),
        r * (bead ? 2.08 : 1.53),
        drift * 0.4,
      );
    }
    vapor.end();
  };
}
export function sweatScene(): InteriorScene {
  const scene = diorama(),
    cut = skinTissue(scene);
  fat(scene);
  const vessels = skinCapillaries(scene);
  let cellTime = 0.48;
  const circulation = plexus(scene),
    gland = eccrine(scene),
    drops = surfaceSweat(scene);
  let wetTime = 0.42;
  scene.group.rotation.x = 0.17;
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick(ray) {
      // Vapor is a faint cue over the wet surface. Even at its brightest
      // it is fainter than the liquid beneath. Let a tap
      // reach the visible liquid, but never look through skin for it.
      const hits = scene.hits(ray);
      const nearest = hits[0]?.object.name;
      if (nearest === "vessel") return vessels.hit(hits[0]) ?? nearest;
      if (nearest === "mist" && hits.find((hit) => hit.object.name !== "mist")?.object.name === "drop")
        return "drop";
      return nearest;
    },
    update(f, dt, _, target, opening, elapsed, _delay, study) {
      const state = glandState(f);
      cut(opening);
      circulation(dt, state.perfusion);
      cellTime = study?.skinPass ?? (cellTime + dt * (0.11 + 0.147 * state.perfusion)) % 1;
      vessels.advance(cellTime, state.perfusion, study?.skinLoop, study?.loopClose, opening);
      scene.focus(target, study?.loopClose && target === "vessel" ? vessels.included : undefined);
      wetTime = elapsed ?? (wetTime + dt / wettingSeconds) % 1;
      gland(wetTime, state.production);
      const i = study?.skinBead;
      const fate = study?.skinFate;
      drops(
        wetTime,
        state,
        fate
          ? { vapor: fate === "drying", present: state.production > 0 }
          : i === undefined
            ? undefined
            : {
                vapor: evaporates(i, f.efficiency, study?.skinSource),
                present: beadPresent(i, f.sweat, study?.skinSource),
              },
      );
    },
  };
}

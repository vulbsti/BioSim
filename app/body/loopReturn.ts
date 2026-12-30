import * as T from "three";
import { diorama, sheet, tissue, sin, cos, pi, noise, v3, type InteriorScene } from "./tissue";
import { disc, scatter, type Section } from "./cells";
import { loopPickup, tissueTransit } from "./filtrate";

// A short enlarged stretch of a permeable thin limb and the neighbouring
// ascending vasa recta. Keep left and right as in the unfolded nephron.
// The illustration follows a band of water, never an individual molecule.
type Clock = { at: { value: number }; supply: { value: number } };
type Finish = "plasma" | "lumen" | "bed" | "endothelium" | "lining" | "vesselEdge" | "limbEdge";

function wash(paint: T.MeshStandardMaterial, key: Finish, motion: Clock) {
  const base = paint.onBeforeCompile;
  const blood = key === "plasma",
    limb = key === "lumen",
    bed = key === "bed";
  // Water spreads down the thin limb first. A subsequent wash passes
  // through the tissue and reaches the rising plasma beside red cells.
  const offset = {
    lumen: "-.012*(1.-surfaceUV.y)",
    lining: ".005",
    limbEdge: ".011*surfaceUV.y",
    bed: "mix(.010, .070,surfaceUV.y)",
    vesselEdge: ".078-.009*surfaceUV.y",
    endothelium: ".074",
    plasma: ".078+.022*(1.-surfaceUV.y)",
  }[key];
  const origin = loopPickup(0.5, 0),
    slope = (loopPickup(1, 0) - loopPickup(0, 0)) / 32;
  const vessel = blood || key === "vesselEdge" || key === "endothelium";
  paint.customProgramCacheKey = () => "loop-uptake-" + key;
  paint.onBeforeCompile = (s, r) => {
    base(s, r);
    Object.assign(s.uniforms, { waterClock: motion.at, recovered: motion.supply });
    s.fragmentShader =
      "uniform float waterClock,recovered;\n" +
      s.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float y=posLocal.y;
        float edge=1.-smoothstep(13.,21.,abs(y));
        float arrive=${origin.toFixed(7)}-${slope.toFixed(7)}*y+(${offset});
        float dt=waterClock-arrive+.005*(marbling-.5)+.004*(pores-.5)+.008*(medium-.5);
        float band=smoothstep(-.013,.001,dt)*(1.-smoothstep(.003,.054,dt));
        float front=1.-smoothstep(.0,.009,abs(dt-.001));
        float uptake=band*${limb ? "1." : "edge"};
        ${
          vessel
            ? `
          float z=waterClock-${(origin + tissueTransit + 0.013).toFixed(6)}-.0021*y+.005*(medium-.5);
          float carried=smoothstep(-.009,.006,z)*(1.-smoothstep(.01,.066,z));
          carried*=smoothstep(-15.,1.,y);
          uptake=max(uptake,carried);
          front=max(edge*front,carried*(1.-smoothstep(.0,.013,abs(z-.001))));
        `
            : ""
        }
        ${
          bed
            ? `
          // Irregular tongues spread through the space between cells.
          float pore=sin(14.*surfaceUV.y+4.*medium+1.2*y);
          uptake*=.68+.25*medium+.17*pore;
          front*=edge;
        `
            : ""
        }
        ${
          blood || limb
            ? `
          float current=waterClock*${limb ? "217." : "-173."};
          vec3 v=vec3(posLocal.x*1.2,.17*(y+current),posLocal.z*.93);
          float streak=tissueField(v+.3*medium);
          float mask=1.-smoothstep(.0,.065,abs(streak-.62));
          roughnessFactor=clamp(.15-.1*mask+.08*medium,.08,.32);
          diffuseColor.rgb*=.76+.45*streak+.14*mask;
          totalEmissiveRadiance+=vec3(.061,.084,.082)*mask;
        `
            : ""
        }
        float mixIn=clamp(uptake*sqrt(recovered),0.,1.);
        vec3 water=vec3(.035,.68,.91);
        diffuseColor.rgb=mix(diffuseColor.rgb,water,mixIn*.88);
        totalEmissiveRadiance+=vec3(.025,.54,.78)*mixIn*.62+
          vec3(.28,.58,.68)*front*mixIn*.74;
        ${blood || bed ? "diffuseColor.a=opacity*(.55+.4*mixIn+.15*medium);" : ""}
      `,
      );
  };
  return paint;
}

const length = 84;
function shape(blood: boolean, y: number) {
  const x = blood
    ? -12.15 + 1.32 * sin(0.113 * y - 0.48) + 0.44 * cos(0.27 * y)
    : 12.72 + 0.91 * sin(0.117 * y + 0.04) + 0.54 * cos(0.198 * y);
  const z = blood ? -0.07 + 0.65 * sin(0.32 + 0.15 * y) : 0.6 + 0.48 * cos(0.19 * y);
  const radius = blood
    ? 6.42 + 0.41 * sin(0.27 * y) + 0.21 * cos(0.86 * y)
    : 7.42 + 0.28 * cos(0.34 * y) + 0.24 * sin(0.84 * y);
  return { x, z, radius };
}

type Coating = (material: T.MeshStandardMaterial, face: Finish) => T.MeshStandardMaterial;
function passage(scene: Section, blood: boolean, coatWith: Coating) {
  const name = blood ? "vessel" : "tubule";
  const coat = blood ? "endothelium" : "lining",
    edge = blood ? "vesselEdge" : "limbEdge";
  const wall = coatWith(tissue(blood ? 0xad4645 : 0xcd876a, "mucosa", 0.39, 2.75, 0.19), coat);
  const lip = coatWith(tissue(blood ? 0xf09172 : 0xffbd8a, "edge", 0.36, 3.1, 0.17), edge);
  const film = coatWith(
    tissue(blood ? 0xa32e2b : 0x2e8690, "fluid", 0.21, 1.61, 0.075),
    blood ? "plasma" : "lumen",
  );
  if (blood) {
    film.transparent = true;
    film.depthWrite = false;
    film.opacity = 0.71;
  }
  const tube = (n: number, material: T.Material) => {
    const s = sheet(146, n);
    const mesh = scene.add(name, new T.Mesh(s.g, material));
    return { ...s, mesh };
  };
  const outer = tube(64, wall),
    inner = tube(64, wall),
    seams = [tube(5, lip), tube(5, lip)],
    fluid = tube(34, film);
  const nuclei = scatter(
    scene,
    name,
    new T.SphereGeometry(1, 18, 12),
    tissue(blood ? 0x782238 : 0x763e59, "vessel", 0.36, 6.8),
    64,
  );
  let last = -1;
  return (cut: number) => {
    if (last === cut) return;
    last = cut;
    const peel = 1.493 * cut;
    fluid.mesh.visible = cut > 0.012;
    for (const s of seams) s.mesh.visible = cut > 0.001;
    for (let i = 0; i <= outer.rows; i++) {
      const y = length * (i / outer.rows - 0.5);
      const { x, z, radius } = shape(blood, y);
      function border(a: number) {
        const ring =
          y * (blood ? 0.081 : 0.093) + 0.084 * sin(3 * a + 0.33 * y) + 0.046 * sin(5 * a - 0.22 * y);
        const seam = Math.abs(sin(pi * ring));
        const row = Math.floor(ring);
        const cell = Math.abs(sin(a * 3 + 1.27 * row + 0.38 * sin(y * 0.53)));
        const dip = Math.min(seam, cell);
        const r = radius + 0.106 * sin(3 * a + 0.31 * y) + 0.106 * cos(6 * a - 0.27 * y);
        const w = (blood ? 0.85 : 1.29) + 0.28 * seam + 0.39 * cell * seam;
        return { r, w, dip };
      }
      for (let j = 0; j <= outer.columns; j++) {
        const a = peel + ((2 * pi - 2 * peel) * j) / outer.columns;
        const { r, w, dip } = border(a),
          k = i * (outer.columns + 1) + j;
        const lum = 0.62 + 0.45 * T.MathUtils.smoothstep(dip, 0, 0.44);
        outer.points.setXYZ(k, x + (r + w) * sin(a), y, z + (r + w) * cos(a));
        inner.points.setXYZ(k, x + r * sin(a), y, z + r * cos(a));
        outer.color.setXYZ(k, lum, lum, lum);
        inner.color.setXYZ(k, 0.81 * lum, 0.74 * lum, 0.86 * lum);
      }
      for (const [side, s] of seams.entries()) {
        const a = side ? peel : -peel,
          { r, w, dip } = border(a);
        for (let j = 0; j <= s.columns; j++) {
          const u = j / s.columns,
            h = r + w * u,
            k = i * (s.columns + 1) + j;
          const light = (0.78 + 0.29 * sin(pi * u)) * (0.63 + 0.43 * T.MathUtils.smoothstep(dip, 0, 0.46));
          s.points.setXYZ(k, x + h * sin(a), y, z + h * cos(a) + 0.18 * sin(pi * u));
          s.color.setXYZ(k, light, light, light);
        }
      }
      const left = border(-peel).r,
        right = border(peel).r;
      for (let j = 0; j <= fluid.columns; j++) {
        // Water advances towards the left edge of the tubule and then
        // starts on the right edge of the vessel.
        const u = j / fluid.columns,
          t = blood ? u : 1 - u;
        const dz =
          0.105 * sin(0.92 * y + 5 * u) * sin(pi * u) * cut -
          // Curve the plasma surface behind the cells in the open
          // section so the cut never appears to remove part of a cell.
          (blood ? 0.69 * (left + t * (right - left)) * Math.pow(Math.max(0, sin(pi * u)), 0.59) * cut : 0);
        fluid.points.setXYZ(
          i * (fluid.columns + 1) + j,
          x + sin(peel) * (-left + (left + right) * t),
          y,
          z + cos(peel) * (left + t * (right - left)) + 0.04 + dz,
        );
      }
    }
    for (const s of [outer, inner, ...seams, fluid]) s.finish();
    for (let i = 0; i < 9; i++) {
      for (const side of [-1, 1]) {
        const y = (i - 4) * 9.6 + 2.41 * sin(2.28 * i + side * 2.1) + side * 1.52;
        const { x, z, radius: r } = shape(blood, y),
          a = side * 1.54;
        const dz = 0.23 * sin(i * 6 + side * 1.9),
          h = r + (blood ? 0.46 : 0.8);
        nuclei.put(
          x + h * sin(a),
          y,
          z + h * cos(a) + dz,
          blood ? 0.375 : 0.6,
          1.22 + 0.66 * noise(i + side * 13.17),
          0.82,
          0.13 * cos(2 * i),
          0.07 * sin(i),
        );
      }
    }
    nuclei.end();
  };
}

// The tissue is open between the two walls. Broad cells, faint fibres
// and liquid all occupy the same space instead of forming a third tube.
function interstitium(scene: Section, motion: Clock) {
  const field = sheet(168, 32),
    bed = sheet(125, 62);
  const m = wash(tissue(0xac5749, "mucosa", 0.48, 2.7, 0.12), "bed", motion);
  m.transparent = true;
  m.depthWrite = false;
  m.opacity = 0.91;
  for (let i = 0; i <= field.rows; i++) {
    const y = length * (i / field.rows - 0.5);
    const right = shape(false, y),
      left = shape(true, y);
    const a = right.x - right.radius - 1.72,
      b = left.x + left.radius + 1.26;
    for (let j = 0; j <= field.columns; j++) {
      const v = j / field.columns,
        k = i * (field.columns + 1) + j;
      const ripple =
        sin(pi * v) * (0.47 * cos(6.9 * v + 0.63 * y) + 0.28 * sin(17 * v - 0.86 * y) + 0.13 * cos(7 * y));
      field.points.setXYZ(k, a + (b - a) * v, y, 1.13 + ripple + 0.63 * (1 - v));
    }
  }
  field.finish();
  scene.add("tissue", new T.Mesh(field.g, m));
  const pink = tissue(0x793c36, "mucosa", 0.45, 1.83, 0.24);
  for (let i = 0; i <= bed.rows; i++)
    for (let j = 0; j <= bed.columns; j++) {
      const x = 98 * (j / bed.columns - 0.5),
        y = length * (i / bed.rows - 0.5);
      const k = i * (bed.columns + 1) + j,
        wave = 0.83 * cos(0.47 * y + 0.25 * x + sin(0.27 * x)) + 0.62 * sin(0.28 * x + 0.4 * y);
      bed.points.setXYZ(k, x, y, -10.7 + wave + 1.3 * sin(0.23 * x - 0.65 * y));
      const c =
        (0.63 + 0.16 * wave + 0.19 * noise(k * 5.142)) *
        (1 - 0.88 * T.MathUtils.smoothstep(Math.abs(x), 18, 47));
      bed.color.setXYZ(k, c, c, c);
    }
  bed.finish();
  scene.add("tissue", new T.Mesh(bed.g, pink));
  const sphere = new T.SphereGeometry(1, 22, 14);
  const cells = scatter(scene, "tissue", sphere, tissue(0xd57655, "vessel", 0.43, 5.6), 85);
  const nuclei = scatter(scene, "tissue", sphere, tissue(0x652e43, "vessel", 0.43, 5.7), 85);
  const droplets = scatter(
    scene,
    "tissue",
    new T.SphereGeometry(1, 10, 7),
    tissue(0xed965d, "vessel", 0.37, 4),
    438,
  );
  for (const side of [0, -1, 1]) {
    for (let i = 0; i < (side ? 13 : 9); i++) {
      const seed = 12.46 * i + 28.22 * side;
      const y = (side ? 6.22 * (i - 6) : 8.27 * (i - 4)) + 2.12 * cos(seed * 1.31);
      const x = side ? side * (28 + 3.7 * sin(seed * 2.7)) : 0.37 + 1.44 * cos(5.73 * seed);
      const z = (side ? -4.6 : -1.76) + 1.67 * cos(1.83 * seed);
      const a = 0.68 * sin(seed * 2.57);
      cells.put(x, y, z, 3.54 + 1.45 * sin(seed * 1.56), 0.89 + 0.36 * noise(seed), 0.95, a);
      nuclei.put(x, y, z + 0.58, 1.68, 0.64, 0.64, a);
      for (let j = 0; j < 7; j++) {
        const dx = 2.32 * sin(12 * j + seed);
        const dy = 0.45 * cos(4.1 * j + 0.99 * seed);
        const h = 0.16 + 0.25 * noise(j + 28 * seed);
        droplets.put(x + dx * cos(a) - dy * sin(a), y + dy * cos(a) + dx * sin(a), z + 0.87, h, h * 0.86, h);
      }
    }
  }
  cells.end();
  nuclei.end();
  droplets.end();
  const fibres = new T.MeshStandardMaterial({
    color: 0xe09d73,
    transparent: true,
    opacity: 0.34,
    roughness: 0.46,
    depthWrite: false,
  });
  for (let i = 0; i < 44; i++) {
    const y = (i - 21) * 1.96,
      a = sin(i * 11.4);
    const track = Array.from({ length: 6 }, (_, j) => {
      const x = 2.8 * j - 6.7 + 0.63 * cos(j * 5 + i);
      return v3(x, y + 1.42 * sin(i * 3 + j) + 0.52 * x * a, -0.84 + 1.51 * sin(i * 5.6 + 1.2 * j));
    });
    scene.add(
      "tissue",
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(track), 19, 0.068 + 0.065 * noise(3 * i + 1), 5),
        fibres,
      ),
    );
  }
}

// The same open blood vessel is also used beside a representative tissue cell.
// Both views retain the individual red cells and independently paint the liquid.
export function capillarySection(scene: Section, coating: Coating) {
  const vessel = passage(scene, true, coating);
  const cell = disc(42);
  const positions = cell.getAttribute("position");
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i),
      z = positions.getZ(i),
      y = positions.getY(i);
    positions.setY(i, y * (0.73 + 0.23 * (x * x + z * z)) + 0.145 * x * z + 0.21 * x * x - 0.061 * z * z);
  }
  cell.computeVertexNormals();
  const red = scatter(scene, "cells", cell, tissue(0xad1421, "vessel", 0.385, 6.6, 0.089), 9);

  return {
    vessel,
    cells(phase: number) {
      for (let i = 0; i < 8; i++) {
        const y = length * (((i + 0.115 * sin(1.58 * i) + phase * 16) % 8) / 8 - 0.5);
        const { x, z } = shape(true, y);
        const size = 4.25 + 0.24 * cos(2.84 * i);
        const turn = 1.16 + 0.72 * sin(2.72 * i + 0.053 * y);
        red.put(
          x + 1.16 * sin(0.12 * y + 8.61 * i),
          y,
          z + 0.9 + 0.41 * cos(i * 1.83),
          size * 0.97,
          size * 0.91,
          size * 1.02,
          0.54 * cos(0.091 * y + 2.43 * i),
          turn,
          0.48 * sin(i),
        );
      }
      red.end();
    },
  };
}

export function loopReturnScene(): InteriorScene {
  const scene = diorama(0.18);
  const motion = { at: { value: 0 }, supply: { value: 0 } };
  interstitium(scene, motion);
  const coating: Coating = (m, k) => wash(m, k, motion);
  const { vessel, cells } = capillarySection(scene, coating),
    limb = passage(scene, false, coating);
  return {
    ...scene,
    update(f, _dt, _breath, target, opening, phase = 0.335) {
      scene.focus(target);
      motion.at.value = phase;
      motion.supply.value = Math.min(1, Math.max(0, f.reclaimed / 121));
      vessel(opening);
      limb(opening);
      cells(phase);
    },
  };
}

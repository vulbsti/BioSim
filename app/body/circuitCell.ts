import * as T from "three";
import { diorama, sheet, tissue, v3, sin, cos, pi, smooth, noise, type InteriorScene } from "./tissue";
import { cellGeometry, markerVertices, oxygenPerPair } from "./micro";
import { flexibleCell, cupAt } from "./capillaryCell";
import { exchangeTissue, exchangeWindow } from "./circuitExchange";
import { returnTime } from "./carbonStudy";
import { carbonTracer } from "./carbonTrail";
import { runSample } from "./circuitStudy";
import { airPass, mealInLung } from "./mealLung";
import { glucose } from "./glucoseMolecule";
import { freeSample, traceSurface } from "./aminoSample";
import { includeRingCenter, solute } from "./plasmaSolute";
import type { Section } from "./cells";

// The first symbol is a representative meal marker. Smaller symbols
// suggest the changing concentration on a common display scale.
// They travel alongside the cells, outside the air space.
function mealMarkers(d: Section) {
  const markers = [false, true].map((amino) => {
    const ink = new T.MeshStandardMaterial({
      color: amino ? 0xff6444 : 0xffe278,
      emissive: amino ? 0x902716 : 0x8c5004,
      roughness: 0.39,
      vertexColors: !amino,
    });
    const shape = amino ? solute(true) : glucose();
    if (amino) traceSurface(ink);
    return Array.from({ length: 6 }, (_, i) => {
      const atom = d.add("cargo", new T.Mesh(amino && !i ? freeSample() : shape, ink));
      if (!amino || !i) includeRingCenter(atom);
      return atom;
    });
  });
  return (phase: number, amino: boolean, amount: number) => {
    const wave = 2 * pi * phase;
    markers.forEach((row, k) =>
      row.forEach((m, i) => {
        const fraction = i === 0 ? 1 : Math.min(1, Math.max(0, amount / 20 - (i - 1)));
        m.visible = Boolean(k) === amino && amount > 0 && fraction > 0;
        if (!m.visible) return;
        const a = wave * (0.46 + 0.1 * i) + i * 2.3;
        if (i === 0)
          m.position.set(
            -0.496 + 0.016 * cos(wave),
            -0.079 + 0.074 * sin(wave - 0.82),
            0.347 + 0.026 * sin(wave),
          );
        else
          m.position.set(
            (i % 2 ? 1 : -1) * (0.49 + 0.034 * cos(a)),
            (i % 2 ? 0.036 - 0.129 * (i - 1) : -0.333 - 0.073 * (i - 2)) + 0.02 * sin(a),
            0.278 + 0.046 * cos(2 * a),
          );
        m.rotation.set(0.27 * cos(a), 0.41 * sin(a * 1.6), 0.4 * i - 0.55 * wave);
        m.scale.setScalar(i === 0 ? 0.098 : 0.037 * Math.sqrt(fraction));
      }),
    );
  };
}

// A continuous inner surface. Irregular elongated territories share
// their edges, so a tap sees one lining even when the cells fade.
// Positions in the wall are fixed while the camera travels past.
function vesselLining() {
  const s = sheet(102, 288);
  const seeds = Array.from({ length: 12 * 9 }, (_, k) => ({
    x: (k % 12) - 5.5 + 0.67 * (noise(411 + k) - 0.5),
    y: Math.floor(k / 12) - 4 + 0.59 * (noise(49 + k) - 0.5),
    tone: 0.62 + 0.43 * noise(143 + k),
    size: 0.19 + 0.085 * noise(175 + k),
  }));
  for (let i = 0, k = 0; i <= s.rows; i++) {
    // Let the open margins of the cut recede into shadow. A rolled
    // lip projecting in front would cut into the air space when
    // the view is taller than the vessel.
    const v = (i / s.rows - 0.5) * 3.46;
    const a = Math.max(-1.29, Math.min(1.29, v));
    const margin = Math.abs(v - a);
    for (let j = 0; j <= s.columns; j++, k++) {
      const x = 12.8 * (0.5 - j / s.columns);
      const u = x / 1.67 + 0.07 * sin(4.6 * a + 1.75 * x) + 0.035 * sin(x * 3.3 + a * 11.6);
      const v = a * 1.41 + 0.103 * sin(x * 3.4 + 2.7 * a) + 0.026 * cos(x * 9.6 + 5 * a);
      let near = 100,
        next = 100,
        nearest = seeds[0];
      for (const seed of seeds) {
        const distance = (u - seed.x) ** 2 + (v - seed.y) ** 2;
        if (distance < near) {
          next = near;
          near = distance;
          nearest = seed;
        } else if (distance < next) next = distance;
      }
      const edge = smooth(0.01, 0.1, next - near);
      const bulge = (1 - smooth(0, 0.44, near)) * edge;
      const core = 1 - smooth(0.27, 1, ((u - nearest.x) / nearest.size) ** 2 + ((v - nearest.y) / 0.22) ** 2);
      const r = 0.846 - 0.029 * bulge - 0.039 * core + 0.008 * (1 - edge) + 0.008 * sin(4 * x - a * 7);
      s.points.setXYZ(k, x, r * sin(a) + Math.sign(v) * margin * 2.95, -r * cos(a) - margin * 0.74);
      const shade =
        nearest.tone *
        (0.6 + 0.29 * edge + 0.24 * bulge) *
        (0.44 + 0.43 * cos(a)) *
        (1 - 0.93 * smooth(0.0, 0.32, margin));
      s.color.setXYZ(k, shade * (1 - 0.66 * core), shade * (1 - 0.75 * core), shade * (1 + 0.11 * core));
    }
  }
  s.finish();
  const lining = tissue(0xac3844, "vessel", 0.462, 9.16, 0.013);
  lining.vertexColors = true;
  lining.side = T.FrontSide;
  return new T.Mesh(s.g, lining);
}

// A close camera travels with an illustrative red cell. Counts refer to
// equal volumes of blood, not to molecules on a single membrane.
export function circuitCell(): InteriorScene {
  const d = diorama(0.1);
  const air = exchangeTissue(d, true),
    muscle = exchangeTissue(d, false);
  // Tilt the disc into the current as it enters a narrow reach. The
  // labels stay at the same five material points as the rim bends.
  const profile = flexibleCell(),
    seats = markerVertices(profile, [
      [0.145, 0.31],
      [0.855, 0.31],
      [0, 0.257],
      [0.055, 0.48],
      [0.945, 0.48],
    ]);
  const coords = profile.getAttribute("position");
  const pigment = new T.BufferAttribute(new Float32Array(coords.count * 3), 3);
  for (let i = 0; i < coords.count; i++) {
    const r = Math.hypot(coords.getX(i), coords.getZ(i));
    const light = 0.37 + 0.63 * smooth(0.025, 0.365, r);
    pigment.setXYZ(i, light, light ** 1.4, light);
  }
  profile.setAttribute("color", pigment);
  const face = tissue(0xcc2010, "vessel", 0.344, 9.3, 0.003);
  face.vertexColors = true;
  const cell = d.add("cell", new T.Mesh(profile, face));
  const arterial = new T.Color(0xcb2615),
    spent = new T.Color(0x540125);
  const lumen = d.add("wall", vesselLining());
  const endothelium = lumen.material;
  const nearby = tissue(0xcb2413, "vessel", 0.355, 9.3, 0.003);
  nearby.vertexColors = true;

  const blue = new T.MeshStandardMaterial({
    color: 0x50e7ff,
    roughness: 0.21,
    emissive: 0x0a92e0,
    emissiveIntensity: 0.91,
  });
  const sphere = new T.SphereGeometry(0.042, 24, 18);
  const pairs = Array.from({ length: 5 }, () => {
    const o = new T.Group();
    for (const sign of [-1, 1]) {
      const atom = d.add("oxygen", new T.Mesh(sphere, blue), o);
      atom.position.x = sign * 0.034;
    }
    d.group.add(o);
    return o;
  });
  // As a sample leaves a capillary the vessel wall recedes.
  // Now the surroundings are other red cells passing through
  // a much wider lumen. The density of this field is illustrative.
  const behind = tissue(0x922317, "vessel", 0.46, 8.3, 0.006);
  const company = d.add("stream", new T.InstancedMesh(cellGeometry(), behind, 26));
  const others = [-1, 1].map(() => d.add("stream", new T.Mesh(profile, nearby)));
  const drift = new T.Object3D();

  function surround(t: number, id: string, part: number) {
    const heart = id === "left" || id === "right";
    const passage = heart ? smooth(0, 0.23, part) * (1 - smooth(0.81, 1, part)) : 0;
    const open =
      smooth(0.115, 0.189, t) * (1 - smooth(0.404, 0.475, t)) +
      smooth(0.603, 0.679, t) * (1 - smooth(0.937, 1, t));
    const width = 1 + open * (2.8 + passage * 1.25);
    lumen.scale.set(1, width, width);
    lumen.position.x = (0.5 - t) * 5.3;
    company.visible = open > 0.17;
    behind.color.copy(face.color).multiplyScalar(0.56);
    if (!company.visible) return;
    for (let i = 0; i < company.count; i++) {
      const row = Math.floor(i / 5),
        k = i % 5;
      const lane = noise(49 + row);
      const spin = 2 * pi * t;
      const w = sin(7.1 * row + spin * 2);
      // Stagger two rows and a further stream in depth. They pass
      // behind the tracked cell and part as the chamber opens.
      const delta = 1.1 * k + 0.88 * lane - (row % 2 ? 11 : 16.5) * t;
      drift.position.set(
        ((delta + 22) % 5.5) - 2.75 + passage * 0.15 * w,
        -0.65 + 0.59 * (row % 3) + 0.1 * cos(i + 2 * spin) + 0.25 * w * passage,
        -0.91 - 0.93 * Math.floor(row / 3) - 0.13 * noise(i * 3.13) + 0.084 * cos(spin + i),
      );
      drift.rotation.set(
        0.56 + 0.52 * cos(i + spin) + passage * 0.3 * w,
        0.21 * i + 0.24 * spin,
        0.42 * i + 0.39 * w,
      );
      // Further rows only resolve once the lumen is wide enough.
      const appears = row < 3 ? smooth(0.17, 0.48, open) : smooth(0.54, 0.93, open);
      drift.scale.setScalar(appears * (0.78 + 0.09 * noise(i)));
      drift.updateMatrix();
      company.setMatrixAt(i, drift.matrix);
    }
    company.instanceMatrix.needsUpdate = true;
  }
  const spot = v3();
  function pass(m: T.Mesh, bend: number, t: number, neighbour = 0) {
    cupAt(m, bend, 0);
    const tilt = (-1.13 + 0.221 * sin(t * 3 + neighbour)) * (1 - bend) + (-0.61 + 0.09 * neighbour) * bend;
    m.rotation.set(
      tilt,
      (0.185 * cos(2 * t + neighbour) + neighbour * 0.35) * (1 - bend),
      0.26 * cos(t * 2 + neighbour) * (1 - bend) - (pi * 0.5 - 0.085 * cos(t * 5)) * bend,
      "ZXY",
    );
    m.updateMatrix();
  }
  const wall = new Set<T.Material>();
  d.group.traverse((o) => {
    if (o instanceof T.Mesh && !["cell", "oxygen", "stream"].includes(o.name)) wall.add(o.material);
  });
  const carrying = new Set<T.Material>([blue]);
  let tracer: ReturnType<typeof carbonTracer> | undefined;
  let food: ReturnType<typeof mealMarkers> | undefined;
  return {
    ...d,
    pick(ray) {
      for (const { object } of d.hits(ray)) {
        // A section of the exchanging wall is present only at its stop.
        // Hidden groups must not intercept the cells on the open route.
        if (object.parent && !object.parent.visible) continue;
        return ["cell", "oxygen", "stream", "carbon", "cargo"].includes(object.name) ? object.name : "wall";
      }
    },
    update(f, _, __, target, ___, t = 0, _late, study) {
      const carbon = study?.carbonLoop ? t : undefined;
      if (study?.kind === "meal-lung") {
        const amino = study.bloodNutrient === "aminoAcids";
        food ??= mealMarkers(d);
        food(t, amino, mealInLung(f, amino));
        t = airPass(t);
      } else food?.(0, false, 0);
      if (carbon !== undefined) t = returnTime(carbon);
      const { low, filled, id, part, tint } = runSample(f, t);
      const load = id === "lung",
        release = id === "muscle";
      const exchange = load || release;
      const angle = 2 * pi * t;
      const bend = exchangeWindow(id, part);
      const side = load ? 1 : release ? -1 : 0;
      air(part, load ? bend : 0);
      muscle(part, release ? bend : 0);
      face.color.copy(spent).lerp(arterial, tint);
      nearby.color.copy(face.color).multiplyScalar(0.78);
      endothelium.color.set(0x942336).lerp(new T.Color(load ? 0xbe7465 : 0xac5137), bend);
      surround(t, id, part);
      for (const [i, m] of others.entries()) {
        m.position.set(
          (i ? 1 : -1) * (1.023 + 0.061 * sin(4 * angle + i)),
          0.051 * (1 - bend) * cos(angle * 3 + i) - side * bend * 0.254,
          (-0.16 - 0.21 * sin(angle * 2 + i)) * (1 - bend),
        );
        pass(m, bend, angle, i ? 1 : -1);
      }
      cell.position.set(
        0.026 * cos(angle * 5),
        0.04 * (1 - bend) * sin(angle * 3) - side * bend * 0.254,
        0.046 * cos(angle * 4) * (1 - bend),
      );
      pass(cell, bend, angle);
      if (carbon !== undefined) tracer ??= carbonTracer(d);
      tracer?.(carbon, cell);
      // A positive remainder can be less than half a symbol. Preserve
      // it with a smaller symbol. The area of each group scales with
      // its share of the original sample even when counts round.
      const retained = low / oxygenPerPair;
      const lost = Math.max(0, f.content / oxygenPerPair - retained);
      const kept = retained > 0 ? Math.max(1, Math.round(retained)) : 0;
      const given = lost > 0 ? Math.max(1, Math.round(lost)) : 0;
      const full = kept + given;
      for (const [j, pair] of pairs.entries()) {
        const moving = j >= kept;
        const depart = 0.05 + (0.36 * (j - kept)) / Math.max(1, full - kept - 1);
        const u = exchange ? smooth(depart, depart + 0.55, release ? 1 - filled : filled) : filled;
        const gap = moving ? (release ? u : 1 - u) : 0;
        pair.visible = carbon === undefined && j < full && gap < 0.997;
        if (!pair.visible) continue;
        pair.scale.setScalar(Math.sqrt(moving ? lost / given : retained / kept));
        cell.getVertexPosition(seats[j], spot).applyMatrix4(cell.matrix);
        pair.position.copy(spot);
        pair.position.z += 0.039;
        if (exchange && gap > 0) {
          // Cross the exposed face of the section, staying visible
          // beyond the cell. In muscle, finish in the striped tissue.
          pair.position.lerp(
            spot.set((j % 2 ? 0.25 : -0.16) + 0.078 * sin(j + 1.4), side * (release ? 0.584 : 0.653), 0.453),
            gap,
          );
          pair.position.z += 0.206 * sin(pi * gap);
          pair.position.x += 0.077 * sin(2 * angle + j) * sin(gap * pi);
          pair.scale.multiplyScalar(1 - smooth(0.83, 1, gap));
        }
        pair.rotation.set(0.22 * sin(angle + j), 0.27 * cos(angle + 2 * j), angle * 2 + 0.7 * j + 4 * gap);
      }
      d.focus(target, target === "wall" ? wall : target === "cell" ? carrying : undefined);
    },
  };
}

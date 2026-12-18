import * as T from "three";
import { assembly, ribbon } from "./hemoglobin";
import { diorama, tissue, sheet, sin, cos, pi, smooth, sat, noise, v3, type InteriorScene } from "./tissue";
import { scatter, smallBall, spot, type Section } from "./cells";
import { uptakeAt, uptake, type Transfer } from "./ironUptake";

// A representative crista and the adjacent matrix, shown in section.
// The ring is enlarged relative to the illustrated mitochondrial membranes.
function organelle(s: Section) {
  const cut = sheet(40, 86);
  const wall = s.add("mito", new T.Mesh(cut.g, tissue(0x88404c, "mucosa", 0.42, 6, 0.013)));
  const path = (a: number, r: number) => {
    const n = r * (1 + 0.043 * sin(a * 3 + 0.66) + 0.017 * sin(7 * a));
    return v3(11.43 + 9.33 * n * cos(a), -7.39 + 4.98 * n * sin(a) + 0.33 * cos(a * 3), 0);
  };
  for (let i = 0; i <= cut.rows; i++) {
    const a = (pi * 0.5 * i) / cut.rows;
    for (let j = 0; j <= cut.columns; j++) {
      const r = sin(a),
        k = i * (cut.columns + 1) + j;
      const p = path((2 * pi * j) / cut.columns, r);
      cut.points.setXYZ(k, p.x, p.y, -4.03 * cos(a));
      const q = 0.58 + 0.43 * r + 0.14 * noise(k);
      cut.color.setXYZ(k, q, q, q);
    }
  }
  cut.finish();
  const coat = tissue(0xee7561, "vessel", 0.3, 7, 0.027),
    fold = tissue(0xcf685b, "vessel", 0.36, 8, 0.025);
  for (const outer of [true, false]) {
    const curve = new T.CatmullRomCurve3(
      Array.from({ length: 96 }, (_, i) => path((2 * pi * i) / 96, outer ? 1 : 0.872)),
      true,
    );
    s.add(
      "mito",
      new T.Mesh(new T.TubeGeometry(curve, 154, outer ? 0.346 : 0.249, 12, true), outer ? coat : fold),
    );
  }
  const glints = scatter(s, "mito", smallBall(), spot(0xea9973, 0.085), 520);
  for (let i = 0; i < 8; i++) {
    const up = i % 2 === 0 ? 1 : -1;
    const a = i < 4 ? 1.8 - i * 0.27 : 1.81 - (i - 3.7) * 0.27;
    const start = path(a * up, 0.88);
    const length = 2.73 + noise(6 + i) * 1.63;
    const w = 0.4 + 0.37 * noise(i + 8);
    const curve = new T.CatmullRomCurve3(
      Array.from({ length: 51 }, (_, j) => {
        const b = (pi * j) / 50;
        const d = 1 - Math.pow(Math.abs(cos(b)), 4);
        return v3(
          start.x + w * cos(b) + 0.53 * sin(d * 3.9 + i) * d,
          start.y - up * length * d,
          0.08 - 0.42 * d,
        );
      }),
    );
    const tube = new T.TubeGeometry(curve, 72, 0.193, 10);
    s.add("mito", new T.Mesh(tube, fold));
    for (let j = 1; j < 40; j++) {
      const p = curve.getPointAt(j / 40);
      glints.put(p.x, p.y, p.z + 0.155, 0.06 + 0.04 * noise(j * 38 + i));
    }
  }
  glints.end();
  wall.position.z = -0.08;
}
const start = v3(7.44, -6.48, 0.97),
  end = v3(12.36, 0.813, 1.62);
export function ringAt(t: number) {
  const travel = smooth(0.836, 0.99, t);
  return start
    .clone()
    .lerp(end, travel)
    .add(v3(-1.46, 0, 2.86).multiplyScalar(sin(pi * travel)));
}

function product(s: Section) {
  const subunit = assembly()[0],
    fe = subunit.elements.indexOf("FE"),
    center = subunit.heme[fe];
  // Display the ring face-on. Keep every atom relative to the same iron site.
  const nitrogen = subunit.heme.filter((_, i) => subunit.elements[i] === "N");
  const normal = nitrogen[0].clone().sub(center).cross(nitrogen[1].clone().sub(center)).normalize();
  const toward = subunit.trace
    .reduce((a, p) => a.add(p), v3())
    .multiplyScalar(1 / subunit.trace.length)
    .sub(center);
  if (normal.dot(toward) > 0) normal.negate();
  const face = new T.Quaternion().setFromUnitVectors(normal, v3(0, 0, 1));
  const molecule = new T.Group();
  s.group.add(molecule);
  const pos = subunit.heme.map((p) => p.clone().sub(center).applyQuaternion(face));
  const cord = ribbon(
    subunit.trace.map((p) => p.clone().sub(center).applyQuaternion(face)),
    subunit.helices,
  );
  const protein = s.add("globin", new T.Mesh(cord, spot(0xf2606d, 0.207)));
  const beads = scatter(s, "ring", new T.SphereGeometry(1, 20, 14), spot(0xffffff, 0.12), 42);
  const bars = scatter(s, "ring", new T.CylinderGeometry(1, 1, 1, 10), spot(0xe8a95b, 0.125), 50);
  molecule.add(beads.mesh, bars.mesh);
  const vertical = v3(0, 1, 0);
  let n = 0;
  for (const [i, p] of pos.entries()) {
    const e = subunit.elements[i];
    if (e === "FE") continue;
    beads.mesh.setColorAt(n++, new T.Color(e === "N" ? 0x88caff : e === "O" ? 0xff5d52 : 0xffda70));
    beads.put(p.x, p.y, p.z, 0.529);
  }
  beads.end();
  const metal = s.add("iron", new T.Mesh(new T.SphereGeometry(1, 30, 16), spot(0xffb619, 0.632)));
  const edge = s.add(
    "iron",
    new T.Mesh(
      new T.SphereGeometry(1, 30, 16),
      new T.MeshBasicMaterial({ side: T.BackSide, color: 0xffedac }),
    ),
  );
  // As in the oxygen view, the highlighted ion is a foreground symbol.
  for (const [i, p] of [edge, metal].entries()) {
    p.material.transparent = true;
    p.material.depthWrite = false;
    p.material.depthTest = false;
    p.renderOrder = 4 + i;
  }
  const obj = new T.Object3D();
  const rods = [...subunit.bonds].sort(
    ([a, b], [u, v]) => Number(a === fe || b === fe) - Number(u === fe || v === fe),
  );
  for (let j = 0; j < rods.length; j++) {
    const [a, b] = rods[j],
      leg = pos[a].clone().sub(pos[b]);
    obj.position.copy(pos[a]).lerp(pos[b], 0.5);
    obj.scale.set(0.24, leg.length(), 0.24);
    obj.quaternion.setFromUnitVectors(vertical, leg.normalize());
    obj.updateMatrix();
    bars.mesh.setMatrixAt(j, obj.matrix);
  }
  const fixed = rods.filter(([a, b]) => a !== fe && b !== fe).length;
  const update = (t: number, d: Transfer) => {
    const bind = smooth(0.703, 0.787, t),
      travel = smooth(0.836, 0.99, t);
    molecule.position.copy(ringAt(t));
    molecule.scale.setScalar(0.385 - 0.167 * travel);
    molecule.rotation.set(0.1 * cos(t * pi * 3), -0.18 + 0.39 * travel, 0.08 * sin(4 * t) + 1.74 * travel);
    bars.mesh.count = bind > 0.95 ? rods.length : fixed;
    const point = d.next.clone().lerp(molecule.position, bind);
    const size = 0.508 - 0.16 * travel + 0.142 * sin(pi * bind);
    metal.position.copy(point);
    edge.position.copy(point);
    metal.scale.setScalar(size);
    edge.scale.setScalar(size + 0.097);
    protein.scale.setScalar(0.218);
    protein.position.copy(end);
    protein.rotation.set(molecule.rotation.x, -0.18 + 0.39 * travel, 1.74 + 0.08 * sin(4 * t));
  };
  return { update, metal };
}
function cytoplasm(s: Section) {
  const h = sheet(43, 68);
  for (let i = 0; i <= h.rows; i++)
    for (let j = 0; j <= h.columns; j++) {
      const k = i * (h.columns + 1) + j,
        u = i / h.rows,
        v = j / h.columns;
      const x = (v - 0.5) * 49.5,
        y = 5.23 - u * 26.35;
      const z =
        -9.98 +
        0.33 * sin(0.87 * x + 0.71 * cos(y * 0.94)) * 0.7 +
        0.28 * sin(2.4 * y + 0.72 * x) * cos(0.97 * x - 0.46 * y) +
        0.11 * cos(1.9 * x - 0.88 * y) +
        0.14 * noise(k);
      const shade = 0.54 + 0.35 * noise(k) + 0.16 * cos(y + sin(x * 0.87));
      h.points.setXYZ(k, x, y, z);
      h.color.setXYZ(k, shade, shade, shade);
    }
  h.finish();
  const layer = tissue(0x512439, "edge", 0.55, 4, 0.018);
  layer.transparent = true;
  layer.opacity = 0.57;
  layer.depthWrite = false;
  const compile = layer.onBeforeCompile;
  layer.customProgramCacheKey = () => "erythroblast-cytoplasm";
  layer.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `diffuseColor.a*=smoothstep(0.,.156,min(surfaceUV.y,1.-surfaceUV.y))*(1.-smoothstep(.57,1.,surfaceUV.x));\n#include <opaque_fragment>`,
    );
  };
  s.add("", new T.Mesh(h.g, layer));
  const grain = scatter(
    s,
    "",
    new T.IcosahedronGeometry(1, 1),
    tissue(0x311a29, "vessel", 0.53, 1, 0.02),
    3950,
  );
  for (let i = 0; i < 133; i++) {
    const x = -20.67 + 41.25 * noise(i),
      y = -14.88 + 19.14 * noise(i + 0.63);
    const z = -8.8 + 0.34 * sin(i);
    for (let j = 0; j < 27; j++) {
      const q = j * 0.25,
        a = 0.78 * cos(q + i * 0.43);
      grain.put(
        x + 0.29 * (q - 3) * sin(i) + a * 0.5,
        y + 0.099 * (q - 2) * cos(i) + 0.47 * sin(q + i),
        z + 0.12 * sin(q),
        0.043 + 0.19 * noise(i * 146 + j) ** 3,
      );
    }
  }
  grain.end();
}
export function hemeScene(): InteriorScene {
  const s = diorama();
  cytoplasm(s);
  organelle(s);
  const pocket = uptake(s),
    ring = product(s);
  let last = -1;
  return {
    group: s.group,
    pick: (ray) => (ray.intersectObject(ring.metal, false).length ? "iron" : s.pick(ray)),
    dispose: s.dispose,
    update(_frame, _delta, _phase, target, _opening, at = 0.31) {
      const t = sat(at);
      if (last !== t) {
        const d = uptakeAt(t);
        pocket(t, d);
        ring.update(t, d);
        last = t;
      }
      s.focus(target);
    },
  };
}

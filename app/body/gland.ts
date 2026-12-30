import * as T from "three";
import { foodProtein } from "./foodProtein";
import { portionNumber, cutShare } from "./glandStudy";
import { glandJuice, traceSecretion } from "./glandJuice";
import { glandSeats, glandCell, glandCenter as center, type GlandCell } from "./glandCells";
import { glandContents, pepsinOutline } from "./glandContents";
import { squeezeSeconds } from "./gastricTiming";
import { releaseAt } from "./gastricPits";
import {
  tissue,
  diorama,
  v3,
  pi,
  cos,
  sin,
  noise,
  sat,
  smooth,
  max,
  min,
  sqrt,
  sheet,
  type InteriorScene,
} from "./tissue";
import type { Frame } from "./model";
import { instancedEnd } from "./intestine";

// One representative pit in the body of the stomach, cut along its length.
// The branched glands open upwards. Use stable cell positions when the
// experiment changes. Position and number of cells are illustrative.
type Kind = "pit" | "parietal" | "chief" | "mucus";
const tau = 2 * pi;

const crown = (x: number) => 37.4 + 1.82 * sin(0.112 * x) + 1.7 * sin(0.224 * x + 0.1) + 0.0043 * x;

export function glandSignal(f: Frame) {
  const supply = sat(f.pepsin / 4.6),
    action = sat(f.activePepsin / 4.6);
  return {
    supply,
    action,
    split: cutShare(f),
    protein: f.stomachProtein > 0.025,
  };
}
export function glandScene(): InteriorScene {
  const scene = diorama();
  const { group, add, focus, dispose } = scene;
  const film = glandJuice(scene);
  const contents = glandContents(scene, crown);
  const obj = new T.Object3D(),
    yAxis = v3(0, 1, 0);
  const axis = v3(),
    tmp = v3();
  const nucleus = new T.SphereGeometry(1, 12, 9),
    sphere = new T.SphereGeometry(1, 22, 14);
  const shape = new T.SphereGeometry(1, 18, 13);
  const verts = shape.getAttribute("position");
  for (let i = 0; i < verts.count; i++) {
    tmp.fromBufferAttribute(verts, i);
    // Rounded, packed cells with a slightly irregular apical border.
    const sign = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.72);
    const f = 1 + 0.044 * sin(5 * tmp.y - 4 * tmp.x) * cos(6 * tmp.z);
    verts.setXYZ(i, sign(tmp.x) * f, sign(tmp.y) * f, sign(tmp.z) * f);
  }
  shape.computeVertexNormals();
  const kinds: Kind[] = ["pit", "parietal", "chief", "mucus"];
  const colors = { pit: 0xd38b78, parietal: 0xf57865, chief: 0x9389d3, mucus: 0x9bc7ad };
  function batch(k: Kind, capacity: number, name: string = k) {
    const body = add(
      name,
      new T.InstancedMesh(k === "parietal" ? sphere : shape, tissue(colors[k], "fluid", 0.36, 3), capacity),
    );
    const core = add(
      name,
      new T.InstancedMesh(nucleus, tissue(k === "chief" ? 0x4d396e : 0x823650, "fluid", 0.47), capacity),
    );
    const granules = add(
      name,
      new T.InstancedMesh(
        nucleus,
        tissue(k === "chief" ? 0xd8c4ff : k === "parietal" ? 0xffba86 : 0xcdf4c1, "fluid", 0.42),
        capacity * 7,
      ),
    );
    return { body, core, granules, n: 0, count: 0 };
  }
  const cells = {
    pit: batch("pit", 670),
    parietal: batch("parietal", 340),
    chief: batch("chief", 362),
    mucus: batch("mucus", 350),
  };
  // Slice the near half downwards. The mouth opens first, then
  // the fork and finally the lower ends. The rear cells stay fixed.
  const blade = new T.Plane();
  const closeCells = {
    pit: batch("pit", 48),
    parietal: batch("parietal", 150),
    chief: batch("chief", 180),
    mucus: batch("mucus", 300),
  };
  const frontParts: T.Mesh[] = [];
  function near<M extends T.Mesh>(part: M) {
    (part.material as T.Material).clippingPlanes = [blade];
    part.userData.nearGland = true;
    const hit = part.raycast;
    part.raycast = function (ray, hits) {
      const start = hits.length;
      hit.call(this, ray, hits);
      for (let i = hits.length - 1; i >= start; --i)
        if (blade.distanceToPoint(hits[i].point) < 0) hits.splice(i, 1);
    };
    frontParts.push(part);
    return part;
  }
  const soma = new T.Color();
  function cell(
    k: Kind,
    x: number,
    y: number,
    z: number,
    nx: number,
    ny: number,
    nz: number,
    width: number,
    height: number,
    depth: number,
    seed: number,
    shade = 1,
    b: ReturnType<typeof batch> = cells[k],
    id = "",
  ) {
    const idx = b.n++;
    if (id) {
      (b.body.userData.seats ??= [])[idx] = id;
      b.core.userData.seats = b.body.userData.seats;
    }
    const n = axis.set(nx + 0.12 * cos(8 * seed), ny + 0.18 * sin(seed), nz).normalize();
    obj.position.set(x, y, z);
    obj.quaternion.setFromUnitVectors(yAxis, n);
    obj.rotateY(0.23 * sin(seed));
    obj.scale.set(
      width * (0.85 + 0.27 * noise(seed + 17)),
      height * (0.84 + 0.24 * noise(seed + 331)),
      depth,
    );
    obj.updateMatrix();
    b.body.setMatrixAt(idx, obj.matrix);
    b.body.setColorAt(idx, soma.setScalar((0.64 + 0.4 * noise(seed)) * shade));
    const distance = k === "parietal" ? 0.03 : 0.39;
    obj.position.addScaledVector(n, -height * distance);
    obj.position.z += depth * 0.81;
    obj.scale.set(width * 0.44, height * (k === "parietal" ? 0.41 : 0.31), depth * 0.33);
    obj.updateMatrix();
    b.core.setMatrixAt(idx, obj.matrix);
    if (z < -0.1) return;
    for (let j = 0; j < 7; j++) {
      const dx = (noise(seed * 13 + j) - 0.5) * width * 1.25;
      const dy = height * (0.18 + 0.58 * noise(j * 371 + seed));
      obj.position.set(x, y, z + depth * 0.89).addScaledVector(n, dy);
      obj.position.x += dx * n.y;
      obj.position.y -= dx * n.x;
      obj.scale.setScalar(0.16 + 0.2 * noise(13 * j + seed + 21));
      obj.updateMatrix();
      if (id) (b.granules.userData.seats ??= [])[b.count] = id;
      b.granules.setMatrixAt(b.count++, obj.matrix);
    }
  }
  // The back half of each tube remains visible through its open face.
  // Oxyntic cells cluster higher in the branches. Chief cells fill the base.
  const sources: { side: number; x: number; y: number; z: number; kind: Kind }[] = [];
  function place(seat: GlandCell, solo?: ReturnType<typeof batch>) {
    const { kind, i, j, seed, x, y, z, front, closing, a, side } = seat;
    const h = kind === "parietal" ? 4.6 : kind === "chief" ? 4.04 : 3.65;
    cell(
      kind,
      x,
      y + 0.48 * sin(j * 5 + i),
      z,
      -cos(a),
      0.07 * sin(i),
      sin(a),
      closing ? 2.86 : front ? 2.85 : 2.35,
      h,
      closing ? 3.1 : 2.82,
      seed,
      solo ? 1.16 : closing ? 0.83 + 0.21 * cos(a) : 0.19 + 0.83 * (1 - sin(a)),
      solo ?? (closing ? closeCells : cells)[kind],
      seat.id,
    );
    if (!solo && front && (kind === "chief" || kind === "parietal"))
      sources.push({ side, x: x - (h - 0.64) * cos(a), y, z: z + 1.8, kind });
  }
  for (const side of [-1, 1]) {
    for (const seat of glandSeats) if (seat.side === side) place(seat);
    for (let i = 0; i < 16; i++) {
      const x = side * (18 + 5 * i);
      for (let j = -5; j < 5; j++) {
        const seed = 84 + i * 11 + j + 181 * side;
        const y = crown(x) - 0.29 * Math.abs(j) + 0.52 * sin(89 * seed);
        cell(
          "mucus",
          x + 1.24 * sin(seed * 0.31),
          y,
          1 - j * 5 + 0.81 * cos(11 * seed),
          0.09 * sin(i),
          1,
          0.12,
          3.42,
          5.6 + 0.63 * cos(i * 5),
          3.57,
          seed,
          0.97 - Math.abs(j) * 0.058,
          j < 0 ? closeCells.mucus : cells.mucus,
        );
      }
    }
  }
  // Funnel into a common pit. Surface mucus covers the exposed rim.
  for (let i = 0; i < 6; i++) {
    const y = 12 + i * 4.9;
    const r = 10 + 0.78 * sin(i) + 4.5 * smooth(2, 5, i);
    for (let j = 0; j < 20; j++) {
      const a = (j * pi) / 10;
      cell(
        i >= 2 ? "mucus" : "pit",
        r * cos(a) + 1,
        y + 0.68 * sin(j),
        3.6 - 1.19 * r * sin(a),
        -cos(a),
        0.16 * smooth(2, 5, i),
        sin(a),
        2.88,
        4.26,
        3.43,
        i * 61 + j,
        j > 10 ? 0.93 : 0.29 + 0.71 * (1 - sin(a)),
        (j > 10 ? closeCells : cells)[i >= 2 ? "mucus" : "pit"],
      );
    }
  }
  // Bridge the surface outside the opening, including over the two
  // glands. The opening remains hollow even at a zero cut.
  for (let i = -3; i <= 3; i++)
    for (let j = -5; j <= 5; j++) {
      const x = i * 5 + 1,
        z = 3.6 + 5 * j;
      if (Math.hypot(i * 5, (z - 3.6) / 1.19) < 17.5) continue;
      cell(
        "mucus",
        x + 0.64 * cos(i * 23 + j),
        crown(x) - 0.3 * Math.abs(j),
        z + 0.78 * sin(0.82 * i + j),
        0,
        1,
        0.08,
        3.4,
        5.4,
        3.56,
        898 + i * 11 + j,
        0.75,
        j > 0 ? closeCells.mucus : cells.mucus,
      );
    }
  for (const k of kinds)
    for (const b of [cells[k], closeCells[k]]) {
      if (b === closeCells[k]) {
        near(b.body);
        near(b.core);
        near(b.granules);
      }
      instancedEnd(b.body, b.n);
      instancedEnd(b.core, b.n);
      instancedEnd(b.granules, b.count);
    }

  // Keep exactly one cell in its seat while the surrounding tissue is sliced
  // or faded. Reuse the original placement and only rebuild on a new pick.
  const singled = {
    chief: batch("chief", 1, "one-cell"),
    parietal: batch("parietal", 1, "one-cell"),
  };
  let lastCell: GlandCell | undefined | null = null;
  function retain(seat?: GlandCell) {
    if (lastCell === seat) return;
    lastCell = seat;
    for (const [kind, b] of Object.entries(singled)) {
      const visible = seat?.kind === kind;
      b.body.visible = b.core.visible = b.granules.visible = visible;
      if (!seat || !visible) continue;
      b.n = b.count = 0;
      place(seat, b);
      instancedEnd(b.body, 1);
      b.body.instanceColor!.needsUpdate = true;
      instancedEnd(b.core, 1);
      instancedEnd(b.granules, b.count);
    }
  }
  const trace = traceSecretion(scene);

  // Lamina with deeper neighboring glands and small vessel loops.
  const matrix = sheet(54, 84);
  add("pit", new T.Mesh(matrix.g, tissue(0xbc5b54, "mucosa", 0.49, 1.17)));
  for (let y = 0; y <= matrix.rows; y++)
    for (let i = 0; i <= matrix.columns; i++) {
      const u = i / matrix.columns,
        x = (u - 0.5) * 202,
        v = y / matrix.rows;
      const z = -16.8 + 2.2 * cos(x * 0.23 + sin(v * tau) * 0.63) + sin(42 * v + 2 * x);
      const fade = 1 - smooth(58, 100, Math.abs(x)) * 0.78;
      const shade = (0.34 + 0.36 * v) * fade;
      const n = y * (1 + matrix.columns) + i;
      matrix.points.setXYZ(n, x, -78 + v * (crown(x) + 77), z);
      matrix.color.setXYZ(n, shade, 0.71 * shade, 0.86 * shade);
    }
  matrix.finish();
  const flank = tissue(0xce706d, "fluid", 0.42, 2.4);
  const neighbors = add("pit", new T.InstancedMesh(shape, flank, 840));
  const neighborsCore = add("pit", new T.InstancedMesh(nucleus, tissue(0x672f42, "fluid", 0.5), 840));
  let nn = 0;
  for (const side of [-1, 1])
    for (let row = 0; row < 3; row++)
      for (let i = 0; i < 20; i++)
        for (let j = 0; j < 6; j++) {
          const a = (j * pi) / 5,
            seed = 234 + i * 19 + j + row * 354;
          const y = 29 - i * 4.93 + 2.9 * cos(j * 1.5 + row + i * 0.63) + 1.15 * sin(17 * seed);
          const w = (8.9 + 1.2 * sin(i * 0.6 + side)) * (1 - 0.3 * smooth(15, 19, i));
          const x = side * (51 + row * 21 + 4.9 * sin(0.097 * y + row * 4 + side) + w * cos(a));
          obj.position.set(x, y + noise(seed), -10.7 + w * 0.68 * sin(a) - 2 * row);
          obj.scale.set(3.41 + 1.75 * noise(seed + 321), 2.7 + 1.48 * noise(481 + seed), 3.49);
          obj.rotation.set(0.51 * sin(seed + 2), 0.6 * sin(a), 0.84 * cos(118 + i + seed));
          obj.updateMatrix();
          neighbors.setMatrixAt(nn, obj.matrix);
          const shade = (0.31 + 0.39 * noise(seed + 5)) * (1 - 0.33 * row) * (0.47 + 0.47 * sin(a));
          neighbors.setColorAt(
            nn,
            soma.setRGB(shade, shade * (0.84 + 0.6 * noise(i)), shade * (1.4 + 2.31 * smooth(6, 14, i))),
          );
          obj.position.z += 2.9;
          obj.scale.set(1.3, 1.06, 0.55);
          obj.updateMatrix();
          neighborsCore.setMatrixAt(nn++, obj.matrix);
        }
  instancedEnd(neighbors, nn);
  instancedEnd(neighborsCore, nn);
  const vessels = tissue(0xb23442, "vessel", 0.32);
  for (const sign of [-1, 1]) {
    const points = [];
    for (let j = 0; j < 17; j++) {
      const a = j / 16,
        y = -74 + 94 * sin(a * pi);
      const x = sign * (42.8 - 9 * cos(pi * a) + 2.3 * sin(j * 2.8));
      points.push(v3(x, y, -0.8 + sin(2 * a * pi)));
    }
    add("pit", new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points), 128, 1.21, 9), vessels));
    for (let j = 0; j < 6; j++) {
      const stem = points[2 + j * 2],
        lateral = j % 2 ? -1 : 1;
      const cap = [
        stem,
        stem.clone().add(v3(4 * sign * lateral, 2, 0.2)),
        stem.clone().add(v3(7 * sign * lateral, 6, 0.5)),
        stem.clone().add(v3(13 * sign * lateral, 6 + 4 * sin(j), -0.4)),
        stem.clone().add(v3(18 * sign * lateral, 4, -5)),
      ];
      add("pit", new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(cap), 28, 0.45, 6), vessels));
    }
  }
  // Build both halves of the surface around the same ellipse as the
  // funnel. A continuous membrane closes the gaps between the cells.
  const layers = [-1, 1].map((side) => {
    const pool = sheet(29, 88);
    const lining = sheet(29, 88);
    const gel = tissue(0x79b49d, "fluid", 0.16, 0.78, 0.088);
    gel.transparent = true;
    gel.opacity = 0.41;
    gel.depthWrite = false;
    const water = add("mucus", new T.Mesh(pool.g, gel));
    const membrane = add("mucus", new T.Mesh(lining.g, tissue(0x658d76, "fluid", 0.38, 1.07)));
    if (side === 1) {
      near(water);
      near(membrane);
    }
    for (let i = 0, k = 0; i <= pool.rows; i++)
      for (let j = 0; j <= pool.columns; j++, k++) {
        const a = (j * pi) / pool.columns,
          u = i / pool.rows;
        const r = (Math.pow(Math.abs(cos(a)) / 96, 8) + Math.pow(Math.abs(sin(a)) / 22.3, 8)) ** (-1 / 8);
        const mouth = 10.65 + 0.57 * sin(7 * a) + 0.38 * cos(14 * a);
        const radius = mouth + (r - mouth) * u;
        const x = 1 + radius * cos(a),
          z = 3.6 + side * 1.19 * radius * sin(a);
        const y =
          crown(x) +
          3.7 -
          0.061 * Math.abs(z - 3.6) +
          0.58 * sin(0.39 * z + 0.83 * x) +
          0.35 * cos(0.97 * z + 0.76 * x) -
          7.16 * Math.exp(-0.58 * (radius - mouth));
        lining.points.setXYZ(k, x, y, z);
      }
    lining.finish();
    return { pool, lining };
  });
  function barrier(t: number) {
    for (const { pool, lining } of layers) {
      const p = lining.points;
      for (let k = 0; k < p.count; k++) {
        const x = p.getX(k),
          z = p.getZ(k);
        const y =
          p.getY(k) + 2.8 + 0.77 * sin(0.24 * x + 0.31 * z + t) + 0.48 * cos(0.15 * z - 0.33 * x - 2 * t);
        pool.points.setXYZ(k, x, y, z);
      }
      pool.finish();
    }
  }
  const acidMat = tissue(0xffb34e, "fluid", 0.18, 3);
  const proMat = tissue(0xc6a1ff, "fluid", 0.21, 3);
  const activeMat = tissue(0x41bebf, "fluid", 0.24, 2);
  for (const mat of [acidMat, proMat, activeMat]) {
    mat.emissive.copy(mat.color);
    mat.emissiveIntensity = 0.35;
  }
  const drops = add("parietal", new T.InstancedMesh(nucleus, acidMat, 230));
  const stored = add("chief", new T.InstancedMesh(nucleus, proMat, 140));
  const enzymes = add("enzyme", new T.InstancedMesh(pepsinOutline(), activeMat, 112));
  const secretions = new Set<T.Material>([acidMat, proMat, activeMat]);
  for (const mesh of group.children)
    if (mesh instanceof T.Mesh && mesh.userData.confluence) secretions.add(mesh.material);
  function secrete(phase: number, state: ReturnType<typeof glandSignal>, full: boolean) {
    let acid = 0,
      zymogen = 0,
      active = 0;
    const { supply, action } = state;
    for (let i = 0; i < 112; i++) {
      const cell = sources[i % sources.length];
      if (noise(37 * i + 52) > 0.14 + 0.86 * supply) continue;
      // Follow each cue all the way from the secreting cell, through
      // the common mouth and into the fluid above the mucus.
      const progress = (phase + noise(i + 14)) % 1;
      const u = min(1, progress / 0.61);
      const out = max(0, (progress - 0.61) / 0.39);
      const y = cell.y + (44 - cell.y) * u;
      const x = center(y, cell.side);
      const transition = smooth(-2, 14, y);
      const cx = (1 - transition) * x + transition * (1 + 2.8 * sin(i * 3 + y * 0.12));
      const advance = smooth(0, 0.19, u);
      const acidCue = cell.kind === "parietal";
      const acting = !acidCue && y >= 17 && action >= noise(i + 362);
      const spread = full ? (acting ? 1 : 0.56) : 0.17;
      const reach = cell.side * (49 + 32 * noise(i + 38)) * spread * out;
      const curl = sin(2 * pi * out + i * 1.4);
      obj.position.set(
        cell.x + (cx - cell.x) * advance + 1.45 * sin(y * 0.23 + 1.7 * i) * advance + reach,
        y + spread * (13 + 5 * curl) * smooth(0, 0.65, out),
        cell.z + (4 - cell.z + 0.96 * sin(0.1 * y + 4 * i)) * advance + 5 * curl * out,
      );
      const size = (0.52 + 0.48 * noise(i + 9)) * min(1, u * 12, (1 - out) * 5);
      const w = size * (acting ? 1.42 + 0.84 * smooth(0, 0.3, out) : 1);
      obj.scale.set(w, w * (acidCue ? 2.1 : 1.11), w);
      obj.rotation.set(
        acting ? i + out * 5 : 0,
        acting ? y * 0.21 + out * 7 : 0,
        0.3 * sin(i + y * 0.23) - cell.side * out * 1.6,
      );
      obj.updateMatrix();
      if (acidCue) drops.setMatrixAt(acid++, obj.matrix);
      else if (acting) enzymes.setMatrixAt(active++, obj.matrix);
      else stored.setMatrixAt(zymogen++, obj.matrix);
    }
    instancedEnd(drops, acid);
    instancedEnd(stored, zymogen);
    instancedEnd(enzymes, active);
  }

  const strands = foodProtein(scene);
  function pick(ray: T.Raycaster) {
    // The transparent liquid is selectable in the gaps. It must not
    // take a tap intended for a visible protein or the pit beneath it.
    const hits = scene.hits(ray);
    const hit =
      hits.find((h) => h.object.name === "one-cell") ??
      hits.find((h) => h.object.name !== "juice") ??
      hits[0];
    if (!hit) return;
    const id = hit.object.userData.seats?.[hit.instanceId ?? 0];
    if (id) return id;
    const number = hit.object.userData.coils?.[hit.instanceId ?? 0];
    return number ? "coil-" + number : hit.object.name;
  }
  group.rotation.set(0.06, -0.108, -0.019);
  let t = 0;
  function update(
    f: Frame,
    dt: number,
    _b: number,
    target: string,
    opening: number,
    elapsed?: number,
    _late?: boolean,
    info?: import("./depth").Study,
  ) {
    t = elapsed ?? t + dt;
    const signal = glandSignal(f);
    const seat = glandCell(target);
    retain(seat);
    focus(
      seat ? "one-cell" : portionNumber(target) ? "one-coil" : target,
      target === "juice" ? secretions : undefined,
    );
    blade.normal.set(0, -1, -0.16).normalize().applyQuaternion(group.quaternion);
    blade.constant = 52 - 125 * opening;
    for (const part of frontParts) part.visible = opening < 1;
    const pit = info?.gastricPit ?? 1;
    film(t, pit);
    barrier(t);
    const phase = releaseAt(pit, t / squeezeSeconds);
    trace(seat, phase);
    secrete(phase, signal, contents(f, phase));
    strands(t, f, target);
  }
  return { group, pick, dispose, update };
}

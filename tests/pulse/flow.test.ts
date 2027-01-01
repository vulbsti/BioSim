import test from "node:test";
import assert from "node:assert/strict";
import { activities, circulation, passage, radiusAt, drift } from "../../app/pulse/model";
import { heartCycle } from "../../app/simulation/heart";
test("same branch meets demand at rest and runs out of reserve under load", () => {
  const rest = circulation({ effort: 0, narrowing: 60 });
  const run = circulation({ effort: 2, narrowing: 60 });
  const open = circulation({ effort: 2, narrowing: 0 });
  assert.equal(rest.met, 1);
  assert.ok(run.supply > rest.supply && run.met < 0.6);
  assert.equal(run.demand, open.demand);
  assert.equal(open.met, 1);
});
test("flow is bounded by capacity and demand over every slider setting", () => {
  for (const effort of activities.keys()) {
    let previous = Infinity;
    for (let narrowing = 0; narrowing <= 80; narrowing++) {
      const state = circulation({ effort, narrowing });
      assert.ok(state.supply > 0 && state.supply <= state.demand && state.supply <= state.capacity);
      assert.ok(state.supply <= previous);
      previous = state.supply;
    }
  }
});
test("narrower lumen increases local speed at equal flow", () => {
  const path = passage(0.4);
  let last = -Infinity;
  for (let i = 0; i <= 1000; i++) {
    const x = path.position(i / 1000);
    assert.ok(x > last);
    last = x;
  }
  assert.equal(radiusAt(0, 0.4), 0.4);
  const distance = (u: number) => path.position(u + 0.001) - path.position(u);
  assert.ok(distance(0.5) > distance(0.1));
});
test("one full heartbeat transports the same volume whether played or scrubbed", () => {
  for (const effort of activities.keys()) {
    const model = circulation({ effort, narrowing: 60 });
    const cycle = heartCycle(model.point);
    assert.ok(cycle.summary.matched);
    const step = (a: number, b: number) => drift(a, b, cycle, model);
    assert.ok(Math.abs(step(0, 0.6) + step(0.6, 1) - step(0, 1)) < 1e-8);
    assert.equal(step(0, 0.4), -step(0.4, 0));
    assert.ok(Math.abs(step(0, 1) - (1.65 * model.supply * 60) / model.point.heartRate) < 1e-8);
  }
});
import { VALVES } from "../../app/simulation/heart";
import {
  viewForValve,
  cutAt,
  contraction,
  parts,
  partId,
  chamberPartId,
  supportHit,
} from "../../app/pulse/section";
import { midpoint } from "../../app/pulse/valveTiming";
import { valveFlow } from "../../app/pulse/streams";

test("the section travels monotonically through filling valves, outlets and outer surface", () => {
  for (let i = 1; i <= 100; i++) assert.ok(cutAt(i) > cutAt(i - 1));
  for (const [key, depth] of [
    ["mitral", -28],
    ["tricuspid", -29],
    ["aortic", -8],
    ["pulmonary", 9],
  ] as const) {
    const level = cutAt(viewForValve(key));
    assert.ok(level > depth && level < depth + 15);
    assert.equal(parts[partId(key)], key);
  }
});

test("each visible current follows its own forward pressure interval at rest and under load", () => {
  for (const effort of activities.keys()) {
    const cycle = heartCycle(circulation({ effort, narrowing: 0 }).point);
    for (const key of VALVES) {
      const middle = midpoint(cycle, key)!;
      assert.ok(valveFlow(cycle, key, middle)!.aperture > 0.95);
      let closed = false;
      for (let i = 0; i < cycle.samples; i++) {
        const state = valveFlow(cycle, key, (i + 0.5) / cycle.samples);
        if (cycle.open[key][i]) {
          assert.ok(state && state.gradient > 0 && state.aperture > 0 && state.aperture <= 1);
          const a = cycle.passed[key];
          const fraction = (a[i] + a[i + 1]) / (2 * a[cycle.samples]);
          assert.ok(Math.abs(state.travel - fraction) < 1e-6);
          assert.ok(state.flux > 0);
          // Light on the exposed liquid follows the flow through this
          // valve. Measure it independently from the admitted volume.
          const relative = ((a[i + 1] - a[i]) * cycle.samples) / a[cycle.samples];
          assert.ok(state.light > 0 && state.light < 1);
          assert.ok(Math.abs(state.light / (1 - state.light) - relative) < 1e-5);
        } else {
          closed = true;
          assert.equal(state, null);
        }
      }
      assert.ok(closed);
    }
    for (const id of ["lv", "rv"] as const) {
      const volumes = Array.from(cycle.volume[id]);
      const tight = volumes.indexOf(Math.min(...volumes)) / volumes.length;
      const full = volumes.indexOf(Math.max(...volumes)) / volumes.length;
      assert.ok(contraction(cycle, tight, id) > contraction(cycle, full, id) + 0.1);
      assert.ok(contraction(cycle, full, id) < 0.01);
    }
  }
});

import * as THREE from "three";
import { artery } from "../../app/pulse/artery";
import { contour, lumenView, parseArtery, throat } from "../../app/pulse/coronary";
test("a one-sided coronary narrowing changes area and local velocity at the same flow", () => {
  const q = circulation({ effort: 2, narrowing: 60 });
  assert.ok(Math.abs(throat(q).area - 0.16) < 1e-9);
  assert.ok(Math.abs(throat(q).speedRatio - 6.25) < 1e-9);
  assert.ok(throat(q).delivered < 0.6);
  for (const radius of [1, 0.4, 0.2])
    for (let i = -80; i <= 80; i++) {
      const x = i / 20;
      let prev = contour(x, radius, 0);
      assert.equal(prev.r, radiusAt(x, radius));
      assert.ok(Math.abs(prev.r + prev.y - 1) < 1e-8);
      for (let k = 1; k <= 5; k++) {
        const current = contour(x, radius, k);
        assert.ok(current.r - prev.r >= Math.abs(prev.y - current.y) - 1e-8);
        prev = current;
      }
    }
  assert.deepEqual(parseArtery("#artery/60/cross/plaque"), {
    active: true,
    angle: "cross",
    loss: 60,
    part: "plaque",
  });
  assert.equal(parseArtery("#artery/no/unset/toString").part, null);
});
test("artery sections keep visible cells in their lumen and remove the deposit when open", () => {
  const vessel = artery(),
    matrix = new THREE.Matrix4();
  const mesh = vessel.group.getObjectByName("blood") as THREE.InstancedMesh;
  for (const narrowing of [0, 60, 80]) {
    const c = circulation({ narrowing, effort: 2 });
    for (const direction of ["cross", "inside", "length"] as const) {
      for (const travel of [0, 4.3, 12]) {
        vessel.update(c, travel, direction);
        vessel.group.updateMatrixWorld();
        assert.ok(mesh.count > 24);
        for (const key of ["cap", "plaque"]) {
          const part = vessel.group.getObjectByName(key) as THREE.Mesh;
          assert.equal(part.visible, narrowing > 0);
          if (part.visible && travel === 0) {
            const g = part.geometry,
              idx = g.index!,
              p = g.attributes.position;
            assert.ok(g.drawRange.count > 300 && g.drawRange.count < idx.count);
            let upstream = 0;
            for (let j = 0; j < g.drawRange.count; j++) upstream = Math.min(upstream, p.getX(idx.getX(j)));
            assert.ok(upstream < -2 && upstream > -2.8, "A selected deposit should end before the inlet");
          }
        }
        for (let i = 0; i < mesh.count; i++) {
          mesh.getMatrixAt(i, matrix);
          const [x, y, z] = matrix.elements.slice(12, 15);
          const { y: center, r } = contour(x, c.radius, 0);
          assert.ok(Math.hypot(y - center, z) + 0.105 * matrix.getMaxScaleOnAxis() <= r + 0.00001);
          if (direction === "length") assert.ok(z <= 0);
          if (direction === "cross") assert.ok(x <= 0);
        }
      }
      if (direction === "cross" && narrowing >= 60) {
        const ray = new THREE.Raycaster(new THREE.Vector3(5, -0.32, 0), new THREE.Vector3(-1, 0, 0));
        assert.equal(vessel.pick(ray), "plaque");
      }
    }
  }
  vessel.dispose();
});

import { chamberState, inletWake } from "../../app/pulse/chamberContents";
import { chamberMotion } from "../../app/pulse/chambers";
test("Each cut follows its own incoming and outgoing blood through the beat seam", () => {
  for (const effort of activities.keys()) {
    const c = heartCycle(circulation({ effort, narrowing: 0 }).point);
    for (const [room, source, exit] of [
      ["ra", "toRight", "tricuspid"],
      ["rv", "tricuspid", "pulmonary"],
      ["la", "toLeft", "mitral"],
      ["lv", "mitral", "aortic"],
    ] as const) {
      const start = chamberMotion(c, room, 0);
      assert.deepEqual(chamberMotion(c, room, 1), start);
      let previous = start;
      let returningWhileShut = false;
      const incoming = c.passed[source],
        outgoing = c.passed[exit];
      for (let i = 1; i < c.samples; i += 3) {
        const phase = i / c.samples;
        const next = chamberMotion(c, room, phase);
        assert.ok(Math.abs(next.incoming - incoming[i] / incoming[c.samples]) < 1e-8);
        assert.ok(Math.abs(next.outgoing - outgoing[i] / outgoing[c.samples]) < 1e-8);
        assert.ok(next.roll > previous.roll && next.roll < 2 * Math.PI);
        if (next.incoming > previous.incoming && next.outgoing === previous.outgoing)
          returningWhileShut = true;
        assert.equal(chamberState(c, room, phase).roll, next.roll);
        previous = next;
      }
      assert.ok(returningWhileShut);
      const end = chamberMotion(c, room, 1 - 1e-7);
      assert.ok(Math.abs(end.roll - 2 * Math.PI) < 1e-4);
    }
  }
});
test("blood keeps turning after the filling valve shuts and its two recent samples conserve the passed stroke", () => {
  for (const effort of activities.keys()) {
    const c = heartCycle(circulation({ effort, narrowing: 0 }).point);
    for (const key of ["mitral", "tricuspid"] as const) {
      let newBlood = 0,
        olderBlood = 0,
        afterClosure = false,
        settled = false;
      assert.deepEqual(inletWake(c, key, 1), inletWake(c, key, 0));
      for (let i = 0; i < c.samples; i++) {
        const { fresh, older } = inletWake(c, key, i / c.samples);
        assert.ok(fresh >= 0 && older >= 0 && fresh + older <= 1.000001);
        newBlood += fresh;
        olderBlood += older;
        if (!c.open[key][i]) {
          if (older > 0.05) afterClosure = true;
          if (fresh + older === 0) settled = true;
        }
      }
      const span = Math.min(0.16, (0.076 * c.point.heartRate) / 60);
      assert.ok(Math.abs(newBlood / c.samples - span) < 1e-5);
      assert.ok(Math.abs(olderBlood / c.samples - span) < 1e-5);
      assert.ok(afterClosure && settled);
    }
  }
});
test("blood remains in all four chambers between pressure-driven transfers", () => {
  for (const effort of activities.keys()) {
    const cycle = heartCycle(circulation({ effort, narrowing: 0 }).point);
    for (const room of ["ra", "la", "rv", "lv"] as const) {
      const left = room[0] === "l",
        ventricle = room[1] === "v";
      const av = left ? "mitral" : "tricuspid",
        out = left ? "aortic" : "pulmonary";
      let retained = false;
      for (let i = 0; i < cycle.samples; i++) {
        const phase = (i + 0.5) / cycle.samples;
        const state = chamberState(cycle, room, phase);
        assert.ok(state.fraction > 0 && state.fraction <= 1.00001);
        assert.equal(!!state.inlet, !!cycle.open[av][i]);
        assert.equal(!!state.outlet, ventricle && !!cycle.open[out][i]);
        if (!cycle.open[av][i] && !cycle.open[out][i]) retained = true;
      }
      assert.ok(retained);
      assert.deepEqual(chamberState(cycle, room, 0), chamberState(cycle, room, 1));
    }
  }
});
import { anatomy } from "../../app/pulse/anatomy";
import { readFileSync } from "node:fs";
test("both ventricular linings retain closed muscle bundles in the clipped heart", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string) => {
    assert.ok(url.startsWith("/models/"));
    return new Response(new Uint8Array(readFileSync("public" + new URL(url, "http://localhost").pathname)));
  });
  const body = await anatomy(new AbortController().signal);
  try {
    const model = circulation({ effort: 2, narrowing: 0 }),
      cycle = heartCycle(model.point);
    const cut = body.heart.getObjectByName("Cut through muscle") as THREE.Mesh<
      THREE.PlaneGeometry,
      THREE.ShaderMaterial
    >;
    const texture = () => cut.material.uniforms.cutGrain.value as THREE.Data3DTexture | null;
    assert.equal(texture(), null);
    body.update(model, cycle, 0.79, 0, false, true, "rv", 7, false, "wall");
    const grain = texture();
    assert.ok(grain);
    const weights = grain.image.data;
    assert.ok(weights.some((v) => v < 30) && weights.some((v) => v > 130 && v < 210));
    const at = cut.position.clone();
    body.update(model, cycle, 0.325, 0, false, true, "lv", 4, false, "ridges");
    assert.equal(texture(), grain);
    assert.ok(cut.position.distanceTo(at) > 1);
    const count: number[] = [];
    for (const id of ["lv", "rv"]) {
      const mesh = body.muscles.getObjectByName(id + " ridges") as THREE.Mesh<
        THREE.BufferGeometry,
        THREE.ShaderMaterial
      >;
      const g = mesh.geometry,
        v = g.getAttribute("position"),
        ends = g.getAttribute("attachment");
      assert.ok(v.count > 1000 && v.array.every(Number.isFinite));
      count.push(v.count);
      const crest = g.getAttribute("exposure");
      assert.equal(crest.count, v.count);
      assert.ok(crest.array.every((x) => x >= 0 && x <= 1));
      assert.ok(crest.array.some((x) => x < 0.05) && crest.array.some((x) => x > 0.85));
      assert.ok(g.getAttribute("normal").array.every(Number.isFinite));
      assert.ok(ends.array.some((x) => x < 0.1) && ends.array.some((x) => x > 0.9));
      assert.equal(mesh.material.uniforms.focus.value, partId("ridges"));
      // A boundary edge would leave a hole in the stencil cap.
      const index = g.getIndex()!.array,
        edges = new Map<number, number>();
      for (let i = 0; i < index.length; i += 3)
        for (let j = 0; j < 3; j++) {
          const a = index[i + j],
            b = index[i + ((j + 1) % 3)],
            key = Math.min(a, b) * v.count + Math.max(a, b);
          edges.set(key, (edges.get(key) || 0) + 1);
        }
      assert.ok([...edges.values()].every((x) => x === 2));
      // A collection of closed tubes can look woven yet never join.
      // A negative Euler characteristic on the closed surface requires
      // real openings through the connected muscle.
      assert.ok(v.count - edges.size + index.length / 3 < 0, id + " keeps bridges over recesses");
    }
    assert.ok(count[0] > count[1]);
    body.update(model, cycle, 0.325, 0, false, true, "lv", 4, true, null);
    assert.equal(body.muscles.visible, false);
  } finally {
    body.dispose();
  }
});

import { valveOrigin, valveNormal, valveLeaflet } from "../../app/pulse/valveSeat";

test("the leaflets of each valve meet across the opening and fold back from the same ring", () => {
  for (const id of ["mitral", "tricuspid", "aortic", "pulmonary"] as const) {
    const names =
      id === "mitral"
        ? ["FJ2420", "FJ2432"]
        : id === "tricuspid"
          ? ["FJ2421", "FJ2433", "FJ2436"]
          : id === "aortic"
            ? ["FJ2426", "FJ2431", "FJ2435"]
            : ["FJ2417", "FJ2427", "FJ2434"];
    const origin = valveOrigin(id),
      axis = valveNormal(id);
    const x = new THREE.Vector3(0, 1, 0).cross(axis).normalize(),
      y = axis.clone().cross(x);
    const geos = names.map((n) => valveLeaflet(id, n));
    const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    const range = (open: boolean) => {
      const shapes = geos.map((g) => {
        const shape = g.clone();
        if (open) shape.setAttribute("position", g.attributes.opened);
        return new THREE.Mesh(shape, material);
      });
      let seen = 0;
      for (let n = 0; n < 100; n++) {
        const radius = 6 * Math.sqrt((n + 0.5) / 100),
          a = n * 2.39996;
        const start = origin
          .clone()
          .addScaledVector(axis, -22)
          .addScaledVector(x, radius * Math.cos(a))
          .addScaledVector(y, radius * Math.sin(a));
        const hits = new THREE.Raycaster(start, axis, 0, 30).intersectObjects(shapes, false);
        if (!hits.length) seen++;
      }
      shapes.forEach((s) => s.geometry.dispose());
      return seen;
    };
    for (const g of geos) {
      const { position, opened } = g.attributes;
      for (let j = 0; j <= 64; j++)
        assert.ok(
          new THREE.Vector3()
            .fromBufferAttribute(position, j)
            .distanceTo(new THREE.Vector3().fromBufferAttribute(opened, j)) < 0.001,
        );
    }
    const closed = range(false),
      open = range(true);

    assert.equal(closed, 0);
    assert.ok(open >= 80);
    geos.forEach((g) => g.dispose());
    material.dispose();
  }
});
import { vesselCut } from "../../app/pulse/vesselCut";
import { fourChamberNormal } from "../../app/pulse/section";
import { decodeSurface } from "../../app/surfaces/data";
import { gunzipSync } from "node:zlib";

test("the heart cut starts at the arch and leaves no detached great-vessel patches", () => {
  const data = new Uint8Array(gunzipSync(readFileSync("public/models/surfaces/heart.bin.gz")));
  const g = decodeSurface(data.buffer).translate(-20, -1332, -22);
  const anchor = vesselCut(g);
  const { position, kind } = g.attributes;
  const p = new THREE.Vector3();
  const level = new Float64Array(position.count),
    neighbors: number[][] = [];
  let first = -Infinity;
  for (let i = 0; i < position.count; i++) {
    if (kind.getX(i) !== 1 && kind.getX(i) !== 2) continue;
    const cut = p.fromBufferAttribute(anchor, i).dot(fourChamberNormal) + anchor.getW(i);
    const vertex = p.fromBufferAttribute(position, i).dot(fourChamberNormal);
    level[i] = Math.max(vertex, cut);
    neighbors[i] = [];
    first = Math.max(first, level[i]);
    // The descending segment can be close to the back of the heart
    // without being attached there.
    if (kind.getX(i) === 1 && p.z < -52 && p.y < 0) assert.ok(cut > cutAt(42));
  }
  assert.ok(first < cutAt(100) && first > cutAt(95));
  const ix = g.index!;
  for (let t = 0; t < ix.count; t += 3)
    for (let k = 0; k < 3; k++) {
      const a = ix.getX(t + k),
        b = ix.getX(t + ((k + 1) % 3));
      neighbors[a]?.push(b);
      neighbors[b]?.push(a);
    }
  // Above the deepest cut each retained fragment must lead down to a
  // root on the heart, never to a second low point in free space.
  const minima: number[] = [];
  neighbors.forEach((ring, i) => {
    if (level[i] >= cutAt(0) && !ring.some((j) => level[j] < level[i])) minima.push(i);
  });
  assert.ok(minima.length > 0);
  for (const i of minima) {
    p.fromBufferAttribute(position, i);
    let closest = Infinity;
    const q = new THREE.Vector3();
    for (let j = 0; j < position.count; j++)
      if (!kind.getX(j)) closest = Math.min(closest, p.distanceTo(q.fromBufferAttribute(position, j)));
    assert.ok(closest < 1.51, "Stranded patch near " + p.toArray() + " is " + closest + " mm from muscle");
  }
  g.dispose();
});
import { idsFor } from "../../app/pulse/valveParts";

test("fine inlet cords grow out of the moving stem without a gap or an elbow", () => {
  for (const valve of ["mitral", "tricuspid"] as const)
    for (const id of idsFor(valve)) {
      const geometry = valveLeaflet(valve, id);
      const { position, opened, rim, cordUV } = geometry.attributes;
      for (const amount of [0, 0.5, 1]) {
        const point = (i: number) =>
          new THREE.Vector3()
            .fromBufferAttribute(position, i)
            .lerp(new THREE.Vector3().fromBufferAttribute(opened, i), amount);
        // Read back the rendered rings, including the actual halfway
        // interpolation, without calling the curve builder again.
        const ring = (i: number) => {
          const t = cordUV.getX(i),
            center = new THREE.Vector3();
          let end = i;
          while (end < position.count && cordUV.getX(end) === t) center.add(point(end++));
          center.divideScalar(end - i);
          return { t, center, radius: point(i).distanceTo(center), end };
        };
        const stem = new Map<number, number>();
        const forks = new Set<number>();
        let branches = 0;
        let primary = true;
        for (let i = 0; i < position.count;) {
          if (rim.getX(i) >= 0) {
            i++;
            continue;
          }
          const r = ring(i);
          if (r.t === 0) {
            primary = true;
            stem.clear();
            forks.clear();
          }
          if (primary) {
            stem.set(r.t, i);
          } else if (cordUV.getX(i - 1) === 1) {
            const index = stem.get(r.t);
            assert.ok(index !== undefined && !forks.has(index), id + " distinct junction");
            forks.add(index);
            const parent = ring(index);
            assert.ok(r.center.distanceTo(parent.center) + r.radius < parent.radius, id + " embedded root");
            const axis = ring(parent.end).center.sub(parent.center);
            const branch = ring(r.end).center.sub(r.center);
            assert.ok(axis.angleTo(branch) < Math.PI / 18, id + " smooth fork at " + amount);
            branches++;
          }
          if (r.t === 1) primary = false;
          i = r.end;
        }
        assert.equal(branches, 12);
      }
      geometry.dispose();
    }
});

import { heads, headKeys, valveHit, supportedLeaves } from "../../app/pulse/supports";
test("each valve support reaches the same muscle and two moving leaflets through a beat", async (t) => {
  t.mock.method(
    globalThis,
    "fetch",
    async (url: string) =>
      new Response(new Uint8Array(readFileSync("public" + new URL(url, "http://localhost").pathname))),
  );
  const model = await anatomy(new AbortController().signal);
  try {
    const circulationState = circulation({ effort: 2, narrowing: 0 });
    const beat = heartCycle(circulationState.point);
    for (const id of headKeys) {
      const { mesh, valve } = heads[id];
      model.update(
        { ...circulationState, inRoom: heads[id].room },
        beat,
        0.775,
        0,
        false,
        true,
        heads[id].room,
        100,
        false,
        id,
      );
      for (const other of headKeys) {
        const m = model.muscles.getObjectByName("FJ" + heads[other].mesh) as THREE.Mesh<
          THREE.BufferGeometry,
          THREE.ShaderMaterial
        >;
        assert.equal(m.material.depthWrite, other === id);
        assert.equal(m.material.transparent, other !== id);
      }
      const muscle = (model.muscles.getObjectByName("FJ" + mesh) as THREE.Mesh).geometry;
      const code = partId(id);
      const surface = new THREE.Mesh(muscle, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
      const probe = new THREE.Raycaster();
      probe.ray.direction.set(0.71, 0.0429, 0.299).normalize();
      assert.equal(muscle.attributes.papillaryId.getX(0), code);
      const fans = model.valves.surfaces.filter((m) =>
        m.material.uniforms.muscles.value.toArray().includes(code),
      );
      assert.equal(fans.length, 2);
      assert.deepEqual(
        supportedLeaves(id)
          .map(([id]) => chamberPartId(id))
          .sort(),
        fans.map((m) => m.material.uniforms.flap.value).sort(),
      );
      for (const m of fans) {
        assert.equal(m.name, valve);
        const index = m.material.uniforms.muscles.value.x === code ? 0 : 1;
        const { rim, tethers, position, opened, cordUV } = m.geometry.attributes;
        assert.equal(cordUV.count, position.count);
        assert.ok(cordUV.array.every(Number.isFinite));
        const marked = (i: number) => (index ? tethers.getY(i) : tethers.getX(i));
        const depth = m.children.find((o) => o.name.startsWith("Cord depth")) as THREE.Mesh;
        assert.ok(depth.visible);
        assert.equal(depth.geometry, m.geometry);
        const p = new THREE.Vector3(),
          q = new THREE.Vector3();
        const insertions = new Set<string>();
        const poseKey = (i: number) =>
          [position, opened]
            .map((a) =>
              p
                .fromBufferAttribute(a, i)
                .toArray()
                .map((v) => v.toFixed(4))
                .join(","),
            )
            .join("/");
        let tips = 0,
          origins = 0,
          ends = 0;
        for (let i = 0; i < position.count; i++) {
          if (marked(i) < 0.999) continue;
          if (rim.getX(i) >= 0) {
            insertions.add(poseKey(i));
            if (p.fromBufferAttribute(position, i).distanceTo(q.fromBufferAttribute(opened, i)) > 2) tips++;
            continue;
          }
          // One complete origin ring per trunk. A nearest point on
          // just one of them cannot establish that the others attach.
          if (cordUV.getY(i) < 0.999) continue;
          const t = cordUV.getX(i);
          if (t === 0) {
            for (const a of [position, opened]) {
              p.set(0, 0, 0);
              let n = 0;
              while (i + n < position.count && cordUV.getX(i + n) === 0)
                p.add(q.fromBufferAttribute(a, i + n++));
              probe.ray.origin.copy(p).divideScalar(n);
              assert.equal(probe.intersectObject(surface).length % 2, 1, id + " root " + origins);
            }
            origins++;
          }
          if (t === 1) {
            assert.ok(insertions.has(poseKey(i)), id + " unattached tip " + ends);
            ends++;
          }
        }
        assert.equal(origins, 3);
        assert.equal(ends, 9);
        assert.ok(tips >= 6, id + " tips " + tips);
      }
      surface.material.dispose();
    }
  } finally {
    model.dispose();
  }
});

test("In a chamber the closest visible support only wins over a wall on its own side", () => {
  const tile = new Uint8Array(9 * 9 * 4);
  const middle = (4 * 9 + 4) * 4,
    side = partId("lv");
  tile[middle] = partId("wall");
  tile[0] = partId("mitral-inner");
  tile[middle - 4] = partId("tricuspid-front");
  assert.equal(supportHit(tile, 4, side), partId("wall"));
  tile[middle - 16] = partId("mitral-inner");
  assert.equal(supportHit(tile, 4, side), partId("mitral-inner"));
  tile[middle + 8] = partId("mitral-outer");
  assert.equal(supportHit(tile, 4, side), partId("mitral-outer"));
  for (const id of [
    0,
    partId("ridges"),
    partId("mitral-inner"),
    chamberPartId("FJ2432"),
    chamberPartId("lv-blood"),
    chamberPartId("lv-cell"),
  ]) {
    tile[middle] = id;
    assert.equal(supportHit(tile, 4, side), id);
  }
});

test("The cutaway keeps cells and valve flaps selectable beside a fine cord", () => {
  const tile = new Uint8Array(5 * 5 * 4);
  const middle = 12 * 4;
  tile[middle - 4] = partId("tricuspid-front");
  tile[middle + 8] = partId("mitral-inner");
  for (const wall of ["wall", "rv", "lv"] as const) {
    tile[middle] = partId(wall);
    assert.equal(supportHit(tile, 2, 0), partId("tricuspid-front"));
  }
  for (const id of [0, partId("mitral"), partId("tricuspid"), chamberPartId("rv-cell"), partId("la")]) {
    tile[middle] = id;
    assert.equal(supportHit(tile, 2, 0), id);
  }
});

test("A nearby visible cord wins only over background muscle in the valve view", () => {
  const square = new Uint8Array(7 * 7 * 4);
  const center = (3 * 7 + 3) * 4;
  square[center] = 6;
  square[0] = 4;
  assert.equal(valveHit(square, 3), 6);
  square[center - 2 * 4] = 4;
  assert.equal(valveHit(square, 3), 4);
  for (const id of [0, 1, 2, 3, 4, 5]) {
    square[center] = id;
    assert.equal(valveHit(square, 3), id);
  }
  assert.equal(valveHit(Uint8Array.of(6, 0, 0, 255), 0), 6);
});
test("the straight artery keeps the full orbit inside the current opening", () => {
  for (let loss = 0; loss <= 80; loss += 2) {
    const radius = 1 - loss / 100;
    for (let i = 0; i <= 100; i++) {
      const seat = lumenView(i, radius);
      assert.equal(seat.x < 0, i < 60);
      assert.equal(seat.x > 0, i > 60);
      assert.ok(Number.isFinite(seat.angle));
      if (i === 60) assert.ok(Math.abs(seat.width - radius) < 1e-6);
      // At most 0.101 units from the pivot plus 0.009 near plane.
      // Check the whole ball, including a turn toward the rising shoulder.
      for (let j = -11; j <= 11; j++) {
        const d = j * 0.01,
          opening = radiusAt(seat.x + d, radius);
        assert.ok(Math.abs(1 - opening - seat.y) + Math.sqrt(Math.max(0, 0.112 ** 2 - d * d)) < opening);
      }
    }
  }
  assert.equal(parseArtery("#artery/80/inside/at60").position, 60);
  assert.equal(parseArtery("#artery/40/inside/blood/at73").part, "blood");
  assert.equal(parseArtery("#artery/40/inside/blood/at73").position, 73);
  assert.equal(parseArtery("#artery/40/inside/at999").position, 100);
  assert.equal(parseArtery("#artery/40/length/at88").position, undefined);
});

test("The rough margin of each inlet has two faces and the closed edges meet along their entire length", () => {
  for (const [valve, ids] of [
    ["mitral", ["FJ2420", "FJ2432"]],
    ["tricuspid", ["FJ2421", "FJ2433", "FJ2436"]],
  ] as const) {
    const seams = ids.map((id) => {
      const g = valveLeaflet(valve, id);
      try {
        const { position, opened, span, rim } = g.attributes;
        const line: THREE.Vector3[] = [];
        const band: number[] = [];
        for (let i = 0; i < position.count; i++) {
          if (rim.getX(i) === 1) line.push(new THREE.Vector3().fromBufferAttribute(position, i));
          if (span.getX(i) === 0.5 && Math.abs(rim.getX(i) - 0.917) < 0.01) band.push(i);
        }
        assert.ok(line.length > 30);
        assert.equal(band.length, 2);
        const at = (i: number, t: number) =>
          new THREE.Vector3()
            .fromBufferAttribute(position, i)
            .lerp(new THREE.Vector3().fromBufferAttribute(opened, i), t);
        for (const t of [0, 0.25, 0.5, 0.75, 1]) {
          const width = at(band[0], t).distanceTo(at(band[1], t));
          assert.ok(width > 0.2 && width < 1.3, id + " margin " + width);
        }
        return line;
      } finally {
        g.dispose();
      }
    });
    for (const line of seams)
      for (const p of line) {
        assert.ok(
          seams.some((other) => other !== line && other.some((q) => p.distanceTo(q) < 0.0001)),
          valve + " gap on closure",
        );
      }
  }
});

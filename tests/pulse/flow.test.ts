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
import { viewForValve, cutAt, contraction, parts, partId } from "../../app/pulse/section";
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
  assert.ok(cutAt(100) > 88);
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

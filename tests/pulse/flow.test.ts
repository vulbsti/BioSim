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

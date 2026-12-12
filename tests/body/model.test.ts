import { balance } from "../../app/body/balance";
import { metricsFor, routes } from "../../app/body/routes";
import { test } from "node:test";
import assert from "node:assert/strict";
import { experiments, ids, steps, timeline, settings, readings, type Metric } from "../../app/body/model";
import { lengths } from "../../app/pulse/chambers";
import { midpoint, progress, openings, swing, across } from "../../app/pulse/valveTiming";
import { activities } from "../../app/pulse/model";
import { CHAMBERS, VALVES, heartCycle } from "../../app/simulation/heart";

for (const id of ids)
  test(id + " responds to the input against a time-matched resting run", () => {
    const p = experiments[id],
      a = timeline(id, p.start),
      b = timeline(id, p.start, true);
    assert.equal(a.length, steps + 1);
    assert.equal(a[steps].time, p.minutes * 60);
    for (const [i, f] of a.entries()) {
      assert.equal(f.time, b[i].time);
      for (const key of Object.keys(readings) as Metric[]) assert.ok(Number.isFinite(f[key]), key);
      const { heart, brain, kidneys, gut, liver, peripheral, lungs } = f.beds;
      assert.ok(Math.abs(heart + brain + kidneys + gut + liver + peripheral - lungs) < 1e-9);
    }
    assert.ok(a[48][p.focus] > b[48][p.focus]);
    if (id === "run") {
      assert.ok(a[60].heartRate > a[180].heartRate);
      assert.ok(a[60].muscleFlow > a[180].muscleFlow);
    }
    if (id === "meal") {
      assert.ok(a[60].stomach < a[0].stomach);
      assert.ok(a[60].insulin > b[60].insulin);
    }
    if (id === "drink") assert.ok(a[180].bladder > b[180].bladder);
    if (id === "heat") assert.ok(a[180].plasma < b[180].plasma);
  });
test("URL inputs stay inside the selected experiment", () => {
  assert.deepEqual(settings(new URLSearchParams("case=drink&dose=-90&t=9999")), {
    id: "drink",
    dose: 600,
    index: 240,
  });
  assert.deepEqual(settings(new URLSearchParams("case=toString&dose=NaN&t=-2")), {
    id: "run",
    dose: 60,
    index: 0,
  });
});
test("chamber scaling preserves the solver's relative volume and inspection lands on open valves", () => {
  for (const point of activities) {
    const cycle = heartCycle(point);
    for (const id of CHAMBERS)
      for (const v of cycle.volume[id]) {
        const fill = v / cycle.summary.endDiastolic[id],
          { long, radial } = lengths(id, fill);
        assert.ok(Math.abs(long * radial ** 2 - fill) < 1e-6);
      }
    for (const valve of VALVES) {
      const t = midpoint(cycle, valve);
      assert.ok(t !== null);
      for (let i = 0; i < cycle.samples; i++) {
        assert.equal(progress(cycle, valve, (i + 0.5) / cycle.samples) !== null, !!cycle.open[valve][i]);
      }
      assert.equal(cycle.open[valve][Math.floor(t * cycle.samples)], 1, valve);
    }
  }
});

test("valve windows join across the loop and retain shorter openings", () => {
  assert.deepEqual(openings(Uint8Array.from([1, 1, 0, 1, 0, 0, 1])), [
    { start: 6, count: 3 },
    { start: 3, count: 1 },
  ]);
});

test("every guided step has a selectable trace with a conserved meal label", () => {
  for (const id of ids) for (const [region, k] of routes[id]) assert.ok(metricsFor(id, region).includes(k));
  const run = timeline("meal", 75);
  for (const f of run) assert.ok(f.mealLiver + f.mealMuscle + f.stomach + f.gut <= 75.00001);
  assert.ok(run[120].mealLiver > 0 && run[120].mealMuscle > 0);
});

test("oxygen transport keeps up with sustained exercise and recovers", () => {
  const run = timeline("run", 60);
  for (const f of run) {
    assert.ok(Math.abs(f.output * f.content - f.carried) < 1e-8);
    assert.ok(Math.abs(f.muscleFlow * f.content - f.delivery) < 1e-8);
    assert.ok(f.delivery <= f.carried && f.muscleUse >= 0);
  }
  const active = run[48],
    rest = run[0],
    recovered = run.at(-1)!;
  assert.ok(
    (active.muscleUse * 5) / 60 > (350 * active.content) / 1000,
    "the old five-second step would empty the entire muscle bed",
  );
  assert.ok(active.muscleUse > rest.muscleUse * 10 && active.delivery > active.muscleUse);
  assert.ok(Math.abs(active.uptake - active.oxygen) < active.oxygen * 0.03);
  assert.ok(recovered.muscleUse < active.muscleUse * 0.15);
});

test("the displayed shares account for the input and filtration at every instant", () => {
  for (const id of ["meal", "drink"] as const)
    for (const dose of [experiments[id].lo, experiments[id].hi]) {
      const frames = timeline(id, dose);
      for (const f of frames) {
        const sum = balance(id, null, f).reduce((a, [k]) => a + f[k], 0);
        assert.ok(Math.abs(sum - dose) < 1e-6);
        if (id === "drink") {
          assert.ok(f.reclaimed > 0 && Math.abs(f.reclaimed + f.urine - f.gfr) < 1e-8);
          assert.ok(Math.abs(f.bladder - f.urineTotal) < 1e-8);
        } else assert.ok(f.mealStored + 1e-8 >= f.mealLiver + f.mealMuscle);
      }
    }
});
test("the thermal view compares cumulative losses, independent of rates", () => {
  const cool = timeline("heat", 24),
    hot = timeline("heat", 40);
  assert.equal(hot[0].evaporated, 0);
  for (let i = 1; i < hot.length; i++) {
    assert.ok(hot[i].evaporated > cool[i].evaporated);
    assert.ok(hot[i].evaporated > hot[i - 1].evaporated);
    assert.ok(hot[i].urineTotal >= hot[i - 1].urineTotal);
  }
});

test("leaflet movement matches the pressure gradient and every flow window", () => {
  for (const point of activities) {
    const cycle = heartCycle(point);
    for (const valve of VALVES) {
      const [up, down] = across[valve];
      for (let i = 0; i < cycle.samples; i++) {
        const aperture = swing(cycle, valve, (i + 0.5) / cycle.samples);
        assert.ok(aperture >= 0 && aperture <= 1);
        assert.equal(aperture > 0, !!cycle.open[valve][i]);
        assert.equal(cycle.pressure[up][i] > cycle.pressure[down][i], !!cycle.open[valve][i]);
      }
      for (const { start, count } of openings(cycle.open[valve])) {
        const t = ((start + count / 2) % cycle.samples) / cycle.samples;
        assert.equal(swing(cycle, valve, t), 1);
        assert.ok(Math.abs(swing(cycle, valve, t) - swing(cycle, valve, t + 1)) < 1e-8);
      }
    }
  }
});

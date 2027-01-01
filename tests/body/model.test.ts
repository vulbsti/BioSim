import { gzipSync } from "node:zlib";
import { exampleInput, readExample } from "../../app/body/exampleSeries";
import { createBody, advance, applyAction } from "../../app/simulation/engine";
import { gasResiduals } from "../../app/simulation/transport";
import {
  shareOfOutput,
  routeMetric,
  flowVolume,
  systemicDestinations,
  splitReading,
} from "../../app/body/flow";
import { balance } from "../../app/body/balance";
import { metricsFor, routes } from "../../app/body/routes";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  experiments,
  ids,
  steps,
  timeline,
  simulate,
  parseTrial,
  emptyBladder,
  emptyingIndex,
  settings,
  readings,
  type Metric,
} from "../../app/body/model";
import { lengths } from "../../app/pulse/chambers";
import { midpoint, progress, openings, swing, across } from "../../app/pulse/valveTiming";
import { activities } from "../../app/pulse/model";
import { CHAMBERS, VALVES, heartCycle } from "../../app/simulation/heart";

test("the opening example matches the solver and cannot replace a changed input", async () => {
  const input = exampleInput("meal");
  const { reference, ...live } = simulate(input);
  const bytes = Buffer.from(JSON.stringify(live));
  const files = { meal: { url: "/meal.json.gz", bytes: bytes.length } };
  let requests = 0;
  const fetchFile = async () => {
    requests++;
    return new Response(new Uint8Array(gzipSync(bytes)));
  };
  assert.equal(await readExample({ ...input, trial: "sensitivity" }, files, fetchFile), undefined);
  assert.equal(await readExample({ ...input, trial: 60 }, files, fetchFile), undefined);
  assert.equal(await readExample({ ...input, recipe: "mixed" }, files, fetchFile), undefined);
  assert.equal(await readExample({ ...input, dose: 90 }, files, fetchFile), undefined);
  assert.equal(await readExample(input, {}, fetchFile), undefined);
  assert.equal(requests, 0);
  const loaded = await readExample(input, files, fetchFile);
  assert.ok(loaded);
  assert.equal(loaded.reference, loaded.resting);
  assert.equal(JSON.stringify(loaded), JSON.stringify({ ...live, reference }));
  assert.equal(await readExample(input, files, async () => new Response("truncated")), undefined);
  assert.equal(
    await readExample(input, files, async () => {
      throw new Error("offline");
    }),
    undefined,
  );
});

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
      const whole = systemicDestinations.reduce((sum, key) => sum + shareOfOutput(f, key), 0);
      assert.ok(Math.abs(whole - 1) < 1e-8);
      assert.ok(Math.abs(shareOfOutput(f, "lungs") - 1) < 1e-8);
      for (const key of systemicDestinations)
        assert.ok(Math.abs(flowVolume(f, key) - f[routeMetric[key]]) < 1e-8, key);
      assert.ok(f.peripheralFlow > f.muscleFlow);
      assert.ok(Math.abs(f.hepaticArtery + f.gutFlow - f.beds.hepatic * 60000) < 1e-8);
    }
    assert.ok(a[48][p.focus] > b[48][p.focus]);
    if (id === "run") {
      assert.ok(a[60].heartRate > a[180].heartRate);
      assert.ok(a[48].brainFlow > b[48].brainFlow);
      assert.ok(shareOfOutput(a[48], "brain") < shareOfOutput(b[48], "brain"));
      assert.match(splitReading("brain", a[48], b[48], "Rest"), /rose faster/);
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

test("room air clears available carbon through effort transitions and agrees with the displayed rate", () => {
  const frames = timeline("run", 90);
  const body = createBody();
  applyAction(body, { kind: "environment", values: { exercise: 0.9 } });
  let total = 0;
  for (let i = 1; i < frames.length; i++) {
    if (i === 121) applyAction(body, { kind: "environment", values: { exercise: 0 } });
    const elapsed = frames[i].time - frames[i - 1].time;
    advance(body, elapsed);
    total += (frames[i].clearance * elapsed) / 60;
    assert.ok(frames[i].clearance > 0);
    assert.ok(Math.abs(total - body.transport.co2Exhaled) < 1e-7);
    assert.ok(Math.abs(gasResiduals(body).carbonDioxide) < 1e-6);
  }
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
  assert.ok(run.slice(1).every((f) => f.clearance > 0));
  assert.equal(rest.clearance, 0);
  assert.ok(active.clearance > recovered.clearance * 2);
  assert.ok(recovered.clearance > 0);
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

test("The visible valve is open for the early surge as well as the middle of each stroke", () => {
  const run = simulate({ id: "run", dose: 60, trial: null }).frames[48];
  for (const point of [...activities, run]) {
    const c = heartCycle(point);
    for (const k of VALVES) {
      const amount = c.passed[k];
      let peak = 0,
        at = 0,
        obscured = 0;
      const n = c.samples;
      for (let i = 0; i < n; i++) {
        const ml = amount[i + 1] - amount[i],
          t = (i + 0.5) / n;
        if (ml > peak) {
          peak = ml;
          at = t;
        }
        if (swing(c, k, t) < 1 / 3) obscured += ml;
      }
      // With a fixed 40 ms ramp the aortic opening was only a
      // quarter of the full pose at peak ejection during exercise.
      assert.ok(swing(c, k, at) > 0.9, k + " peak");
      assert.ok(obscured < amount[n] * 0.06, k + " transport hidden by a nearly closed valve");
      for (const { start, count } of openings(c.open[k])) {
        let prev = 0;
        for (let j = 0; j <= count * 4; j++) {
          const t = ((start + j / 4) % n) / n;
          const x = swing(c, k, t);
          if (j <= 2 * count) assert.ok(x >= prev - 1e-7);
          else assert.ok(x <= prev + 1e-7);
          prev = x;
        }
      }
    }
  }
  const c = heartCycle(run);
  assert.equal(swing(c, "aortic", 0.09), 0);
  assert.ok(swing(c, "aortic", 0.125) > 0.45);
  assert.equal(swing(c, "aortic", 0.457), 0);
});

test("only the selected comparison is applied when an experiment is reopened", () => {
  assert.equal(parseTrial("meal", new URLSearchParams("compare=walk")), "walk");
  assert.equal(parseTrial("drink", new URLSearchParams("compare=walk")), null);
  assert.equal(parseTrial("run", new URLSearchParams("compare=600")), null);
  assert.equal(parseTrial("drink", new URLSearchParams("compare=655")), null);
  assert.equal(parseTrial("drink", new URLSearchParams("compare=600")), 600);
});

test("the same meal diverges during the walk, with more tagged fuel used", () => {
  const { frames, reference } = simulate({ id: "meal", dose: 75, trial: "walk" });
  assert.deepEqual(frames.slice(0, 41), reference.slice(0, 41));
  assert.ok(frames[41].heartRate > reference[41].heartRate);
  assert.ok(frames[60].glucose < reference[60].glucose);
  assert.ok(frames[60].mealUsed > reference[60].mealUsed);
  assert.ok(frames[81].muscleUse < frames[80].muscleUse);
  assert.ok(
    Math.abs(frames[100].glucose - reference[100].glucose) <
      Math.abs(frames[60].glucose - reference[60].glucose),
  );
  for (const f of frames)
    assert.ok(
      Math.abs(f.mealDigest + f.mealStored + f.mealUsed + f.mealCirculating + f.mealLost - 75) < 0.0001,
    );
});
test("lower sensitivity changes storage while the insulin signal responds", () => {
  const { frames, reference } = simulate({ id: "meal", dose: 75, trial: "sensitivity" });
  const a = frames[120],
    b = reference[120];
  assert.equal(frames[0].mealDigest, reference[0].mealDigest);
  assert.ok(a.glucose > b.glucose && a.insulin > b.insulin && a.mealStored < b.mealStored);
  assert.ok(a.portalInsulin > a.insulin && a.venousInsulin > b.venousInsulin && a.release > b.release);
  assert.ok(a.action < b.action && a.mealMuscle < b.mealMuscle);
  assert.ok(Math.abs(a.action - 1 - (a.insulin - 1) / 2) < 1e-8);
  assert.equal(frames[0].portalInsulin, reference[0].portalInsulin);
  assert.ok(b.glucose > reference[240].glucose);
});
test("each stomach transfer enters the gut and each wall transfer leaves it exactly once", () => {
  for (const [id, dose, trial] of [
    ["meal", 75, null],
    ["meal", 15, "walk"],
    ["meal", 120, "sensitivity"],
    ["drink", 600, null],
  ] as const) {
    const frames = timeline(id, dose, false, trial);
    assert.equal(frames[0].emptying + frames[0].drinkOutflow, 0);
    let throughWall = 0;
    for (let i = 1; i < frames.length; i++) {
      const f = frames[i],
        p = frames[i - 1],
        dt = (f.time - p.time) / 60;
      for (const rate of [f.emptying, f.absorption, f.drinkOutflow, f.waterUptake]) assert.ok(rate >= 0);
      assert.ok(Math.abs(p.stomach - f.stomach - dt * f.emptying) < 1e-9);
      assert.ok(Math.abs(p.water - f.water - dt * f.drinkOutflow) < 1e-9);
      assert.ok(Math.abs(f.gut - p.gut - dt * (f.emptying - f.absorption)) < 1e-9);
      assert.ok(
        Math.abs(f.intestinalWater - p.intestinalWater - dt * (f.drinkOutflow - f.waterUptake)) < 1e-9,
      );
      throughWall += (f.absorption + f.waterUptake) * dt;
      assert.ok(Math.abs(throughWall + f.mealDigest + f.water + f.intestinalWater - dose) < 1e-7);
      if (id === "drink") assert.equal(f.emptying + f.stomach + f.gut + f.absorption, 0);
      else assert.equal(f.drinkOutflow + f.waterUptake, 0);
    }
  }
});
test("a smaller drink changes absorption, the water signal and urine at the same time", () => {
  const { frames, reference, resting } = simulate({ id: "drink", dose: 300, trial: 600 });
  const a = frames[90],
    b = reference[90];
  assert.equal(a.time, b.time);
  assert.ok(a.absorbed < b.absorbed && a.adh > b.adh && a.urine < b.urine && a.bladder < b.bladder);
  assert.ok(resting[90].bladder > 0 && resting[90].bladder < a.bladder);
});
test("muscle oxygen use falls before heart rate fully recovers for both efforts", () => {
  const { frames, reference, resting } = simulate({ id: "run", dose: 30, trial: 60 });
  for (const k of ["muscleFlow", "muscleUse", "heartRate", "breaths"] as const)
    assert.ok(resting[48][k] < frames[48][k] && frames[48][k] < reference[48][k]);
  for (const f of [frames, reference]) {
    assert.ok(f[123].muscleUse < 0.25 * f[120].muscleUse);
    assert.ok(f[120].heartRate > f[123].heartRate && f[123].heartRate > resting[123].heartRate + 5);
  }
});
test("emptying replays the engine event without changing either kidney curve", () => {
  const source = simulate({ id: "drink", dose: 600, trial: 100 });
  const i = 120,
    series = emptyBladder(source, i);
  const model = createBody();
  applyAction(model, { kind: "meal", meal: { water: 600, carbs: 0, protein: 0, fat: 0, sodium: 0 } });
  for (let j = 1; j <= steps; j++) {
    advance(model, 30);
    if (j === i) applyAction(model, { kind: "void" });
    for (const key of ["frames", "reference", "resting"] as const) {
      const result = series[key][j],
        initial = source[key][j];
      if (j < i) assert.equal(result, initial);
      if (j === i) assert.equal(result.bladder, 0);
      if (j > i) assert.ok(result.bladder > 0);
      assert.ok(Math.abs(result.voided + result.bladder - initial.urineTotal) < 1e-8);
      assert.equal(result.urine, initial.urine);
      assert.equal(initial.voided, 0);
    }
    assert.ok(Math.abs(series.frames[j].bladder - model.bladder) < 1e-8);
    assert.equal(series.frames[j].urineTotal, model.urineTotal);
  }
  assert.equal(emptyBladder(source, 0), source);
  assert.equal(emptyBladder(source, 241), source);
  assert.equal(emptyingIndex(new URLSearchParams("empty=120")), 120);
  for (const bad of [-1, 1.2, 246, "test"])
    assert.equal(emptyingIndex(new URLSearchParams("empty=" + bad)), 0);
});
import { sweatFate } from "../../app/simulation/thermal";
test("liquid runoff costs water while evaporated sweat carries heat away", () => {
  const dry = sweatFate(6, 1),
    wet = sweatFate(6, 0);
  assert.ok(Math.abs(dry.watts - 242.6) < 1e-8);
  assert.equal(wet.watts, 0);
  for (const s of [dry, wet]) assert.equal(s.runoff + s.vapor, 6);
  const { frames, reference } = simulate({ id: "heat", dose: 36, trial: "runoff" });
  for (const [j, a] of frames.entries()) {
    const b = reference[j];
    assert.equal(a.air, b.air);
    assert.equal(a.efficiency, 0.25);
    assert.equal(b.efficiency, 0.75);
    for (const f of [a, b]) {
      assert.ok(Math.abs(f.vapor + f.runoff + f.otherVapor - f.evaporated) < 1e-9);
      assert.ok(Math.abs(f.cooling - (f.sweat * f.efficiency * 2426) / 60) < 1e-9);
    }
    if (j > 5) {
      assert.ok(a.runoff > b.runoff && a.cooling < b.cooling);
      assert.ok(a.temp > b.temp && a.skinFlow > b.skinFlow);
    }
  }
  const cool = timeline("heat", 26),
    hot = timeline("heat", 40);
  assert.ok(hot[192].temp > reference[192].temp && reference[192].temp > cool[192].temp);
  assert.equal(parseTrial("heat", new URLSearchParams("compare=runoff")), "runoff");
  assert.equal(parseTrial("meal", new URLSearchParams("compare=runoff")), null);
});
import { additions, foodLoad, recipeFor } from "../../app/body/recipe";
test("Each nutrient reconciles independently across the wall, in lymph and in storage", () => {
  const { frames, reference } = simulate({ id: "meal", dose: 75, recipe: "mixed", trial: null });
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-7, a + " ≠ " + b);
  assert.equal(frames[0].stomach, reference[0].stomach);
  assert.equal(foodLoad(frames[0]).stomach, 75 + additions.protein + additions.fat);
  assert.equal(foodLoad(reference[0]).stomach, 75);
  for (const [i, f] of frames.entries()) {
    for (const [key, total] of [
      ["glucose", 75],
      ["stomachProtein", additions.protein],
      ["lymphFat", additions.fat],
    ] as const)
      near(
        balance("meal", null, f, key).reduce((sum, [k]) => sum + f[k], 0),
        total,
      );
    assert.equal(reference[i].lymphFat, 0);
    assert.equal(reference[i].fatUptake, 0);
    assert.equal(reference[i].lymphOutflow, 0);
    assert.equal(reference[i].fatChange, 0);
    assert.equal(reference[i].fatBlood + reference[i].fatTissue, 0);
    assert.equal(reference[i].proteinUptake, 0);
    if (!i) continue;
    const last = frames[i - 1],
      dt = (f.time - last.time) / 60;
    near(last.stomachFat - f.stomachFat, f.fatOutflow * dt);
    near(f.gutFat - last.gutFat, (f.fatOutflow - f.fatUptake) * dt);
    near(f.lymphFat - last.lymphFat, (f.fatUptake - f.lymphOutflow) * dt);
    near(
      f.lymphOutflow * dt,
      f.fatCirculating + f.fatStored + f.fatUsed - last.fatCirculating - last.fatStored - last.fatUsed,
    );
    near((f.fatStored - last.fatStored) * 1000, f.fatChange * dt);
    assert.ok(f.fatBlood >= 0 && f.fatTissue >= 0 && f.lymphOutflow >= 0);
    near(f.gutProtein - last.gutProtein, (f.proteinOutflow - f.proteinUptake) * dt);
    near(
      foodLoad(f).gut - foodLoad(last).gut,
      (foodLoad(f).leaving - foodLoad(f).blood - foodLoad(f).lymph) * dt,
    );
  }
  assert.ok(frames[120].lymphFat > 0 && frames[120].proteinStored > 0 && frames[120].fatStored > 0);
  assert.ok(frames[120].stomach > reference[120].stomach);
  const changed = simulate({ id: "meal", dose: 75, recipe: "mixed", trial: "sensitivity" });
  assert.equal(changed.reference[120].lymphFat, frames[120].lymphFat);
  assert.equal(changed.frames[0].stomachProtein, additions.protein);
  assert.ok(changed.frames[120].mealMuscle < changed.reference[120].mealMuscle);
  assert.equal(recipeFor("drink", new URLSearchParams("food=mixed")), "carbs");
  assert.equal(recipeFor("meal", new URLSearchParams("food=unknown")), "carbs");
});
import { proteinResidual } from "../../app/simulation/engine";
test("A fixed pH comparison changes cleavage, not the amount swallowed or the enzyme supply at the start", () => {
  const { frames: less, reference: base } = simulate({
    id: "meal",
    dose: 75,
    recipe: "mixed",
    trial: "acidity",
  });
  assert.equal(parseTrial("meal", new URLSearchParams("compare=acidity")), "acidity");
  assert.equal(parseTrial("drink", new URLSearchParams("compare=acidity")), null);
  for (const group of [base, less]) {
    assert.equal(group[0].stomachProtein, 24);
    assert.equal(group[0].intactProtein, 24);
    for (const [i, f] of group.entries()) {
      assert.equal(f.fixedPH, group === base ? 2 : 4);
      assert.ok(Math.abs(f.stomachProtein - f.intactProtein - f.stomachPeptides) < 1e-8);
      assert.ok(f.gutPeptides >= 0 && f.gutPeptides <= f.gutProtein + 1e-9);
      assert.ok(f.cutProtein <= f.proteinIn && f.cutProtein >= f.stomachPeptides - 1e-9);
      assert.ok(
        Math.abs(f.proteinDigest + f.proteinCirculating + f.proteinStored + f.proteinUsed - 24) < 1e-7,
      );
      if (i) assert.ok(f.cutProtein >= group[i - 1].cutProtein);
    }
  }
  assert.equal(base[0].pepsin, less[0].pepsin);
  assert.ok(less[48].intactProtein > base[48].intactProtein);
  assert.ok(less[48].proteinUptake < base[48].proteinUptake);
  const carb = timeline("meal", 75, false, "acidity");
  const control = timeline("meal", 75);
  for (const [i, f] of carb.entries()) {
    assert.equal(f.cutProtein, 0);
    assert.equal(f.gutPeptides, 0);
    assert.equal(f.glucose, control[i].glucose);
    assert.equal(f.stomach, control[i].stomach);
  }
});
test("A further meal adds intact protein and preserves previously split amounts", () => {
  const body = createBody();
  const meal = { kind: "meal", meal: { carbs: 70, protein: 30, fat: 20, water: 200, sodium: 100 } } as const;
  applyAction(body, meal);
  advance(body, 1800);
  const cuts = body.gastric.short;
  assert.ok(cuts > 0);
  applyAction(body, meal);
  assert.equal(body.gastric.short, cuts);
  advance(body, 1800);
  assert.ok(body.gastric.short <= body.stomach.protein);
  assert.ok(Math.abs(proteinResidual(body)) < 1e-6);
});
import { samples, prepare, coronaryFinding } from "../../app/simulation/prepared";
import { oxygenContent, oxygenPressure } from "../../app/simulation/transport";
import { bloodLoad } from "../../app/body/micro";
test("Prepared data distinguish an observation, context, missing data and an upstream estimate", () => {
  const hb = samples.hemoglobin.rows[0],
    insulin = samples.sensitivity.rows;
  assert.deepEqual(prepare([hb]), { oxygenCarrying: 0.7 });
  assert.deepEqual(prepare(samples.ferritin.rows), {});
  assert.deepEqual(prepare([insulin[0]]), {});
  assert.deepEqual(prepare(insulin), { insulinSensitivity: 0.5 });
  assert.throws(() => prepare([{ ...hb, unit: "g/L" }]));
  assert.throws(() => prepare([{ ...hb, second: 20 }]));
  assert.throws(() => prepare([{ ...hb, value: NaN }]));
  assert.throws(() => prepare([hb, hb]));
  assert.throws(() => createBody(prepare([{ ...hb, value: 0 }])));
  assert.equal(parseTrial("run", new URLSearchParams("compare=hemoglobin")), "hemoglobin");
  assert.equal(parseTrial("meal", new URLSearchParams("compare=hemoglobin")), null);
  assert.equal(parseTrial("run", new URLSearchParams("compare=filtration")), null);
});
test("Hemoglobin sets binding capacity from the first instant without scaling dissolved oxygen", () => {
  for (const capacity of [0.5, 0.7, 1, 1.3]) {
    for (const pressure of [5, 20, 60, 98, 150])
      assert.ok(Math.abs(oxygenPressure(oxygenContent(pressure, capacity), capacity) - pressure) < 1e-8);
    const s = createBody({ oxygenCarrying: capacity });
    assert.ok(Math.abs(s.oxygenDelivered - s.cardiacOutput * 1000 * oxygenContent(s.paO2, capacity)) < 1e-9);
    applyAction(s, { kind: "environment", values: { exercise: 0.6 } });
    advance(s, 480);
    assert.ok(Math.abs(gasResiduals(s).oxygen) < 1e-6);
  }
  const { frames, reference } = simulate({ id: "run", dose: 60, trial: "hemoglobin" });
  assert.equal(frames[0].saturation, reference[0].saturation);
  assert.equal(frames[0].dissolved, reference[0].dissolved);
  for (const f of frames)
    assert.ok(Math.abs((f.capacity * f.saturation) / 100 + f.dissolved - f.content) < 1e-6);
  const f = frames[48],
    r = reference[48];
  assert.ok(f.content < 0.75 * r.content && f.saturation > 90);
  assert.ok(f.delivery < r.delivery && f.extraction > r.extraction);
  assert.ok(bloodLoad(f, false, 1).pairs < bloodLoad(r, false, 1).pairs);
  assert.ok(bloodLoad(f, true, 0).pairs > bloodLoad(f, true, 1).pairs);
  assert.equal(bloodLoad(f, false, 1).content, bloodLoad(f, true, 0).content);
  const isolated = simulate({ id: "run", dose: 60, trial: "ferritin" });
  assert.deepEqual(isolated.frames, isolated.reference);
});
test("A prepared kidney estimate changes filtration from the start and storage downstream", () => {
  const { frames, reference } = simulate({ id: "drink", dose: 600, trial: "filtration" });
  assert.equal(frames[0].gfr, 84);
  assert.equal(frames[0].water, reference[0].water);
  assert.equal(frames[0].bladder, reference[0].bladder);
  assert.ok(frames[120].gfr < reference[120].gfr);
  assert.ok(frames[120].bladder < reference[120].bladder);
});

test("LDL does not place a lesion. A fictional scan only changes the supply of the reported branch", () => {
  const input = { id: "run" as const, dose: 60 };
  const ldl = simulate({ ...input, trial: "ldl" });
  assert.deepEqual(ldl.frames, ldl.reference);
  assert.deepEqual(coronaryFinding("ldl"), { ldl: 175, loss: null });
  assert.deepEqual(coronaryFinding("scan"), { ldl: 175, loss: 60 });
  assert.equal(coronaryFinding("ferritin"), null);
  assert.throws(() => prepare([{ ...samples.scan.rows[1], value: 110 }]));
  assert.equal(parseTrial("meal", new URLSearchParams("compare=scan")), null);
  const scan = timeline("run", 60, false, "scan");
  for (const [i, f] of scan.entries()) {
    const { branchSupply, ...body } = f;
    const { branchSupply: open, ...same } = ldl.frames[i];
    assert.ok(branchSupply <= open);
    assert.deepEqual(body, same);
  }
  assert.equal(scan[0].branchSupply, 100);
  assert.equal(Math.round(scan[48].branchSupply), 64);
  assert.equal(scan[240].branchSupply, 100);
});
test("Lipid splitting changes form before uptake. Original fat equivalents survive all three transfers", () => {
  const near = (a: number, b: number) => assert.ok(Math.abs(a - b) < 1e-7, a + " vs " + b);
  const { frames, reference } = simulate({ id: "meal", dose: 75, recipe: "mixed", trial: "lipase" });
  for (const run of [frames, reference])
    for (const [i, f] of run.entries()) {
      assert.ok(f.bileStore <= 100 && f.bileStore > 0 && f.bileRelease >= 0);
      assert.ok(f.coarseFat >= 0 && f.dispersedFat >= 0 && f.lipidProducts >= 0);
      near(f.gutFat, f.coarseFat + f.dispersedFat + f.lipidProducts);
      near(f.fatSplit, f.lipidProducts + f.lymphFat + f.fatCirculating + f.fatStored + f.fatUsed);
      near(f.fatInBlood + f.fatAtTissues, f.fatCirculating);
      assert.ok(f.fatInBlood * 1000 >= f.fatBlood - 1e-9 && f.fatAtTissues * 1000 >= f.fatTissue - 1e-9);
      near(additions.fat, f.stomachFat + f.coarseFat + f.dispersedFat + f.fatSplit);
      if (i) {
        const prev = run[i - 1];
        near(f.lipidProducts - prev.lipidProducts, ((f.splitting - f.fatUptake) * (f.time - prev.time)) / 60);
      }
    }
  const a = frames[120],
    b = reference[120];
  assert.ok(a.fatSplit < b.fatSplit && a.dispersedFat > b.dispersedFat && a.lymphFat < b.lymphFat);
  assert.ok(a.stomachFat + a.gutFat > b.stomachFat + b.gutFat);
  const none = timeline("meal", 75, false, "lipase");
  for (const f of none) {
    assert.equal(f.bileStore, 100);
    assert.equal(f.bileRelease + f.splitting + f.fatUptake + f.fatSplit, 0);
  }
  assert.equal(parseTrial("meal", new URLSearchParams("compare=lipase")), "lipase");
  assert.equal(parseTrial("drink", new URLSearchParams("compare=lipase")), null);
});
test("Every oxygen sample uses the blood that crossed the muscle bed during its own interval", () => {
  for (const trial of [null, "hemoglobin"] as const) {
    const frames = timeline("run", 60, false, trial);
    assert.equal(frames[0].passage, undefined);
    for (const f of frames.slice(1)) {
      const p = f.passage!;
      assert.ok(p && p.seconds === 10 && p.blood > 0 && p.entering > 0 && p.leaving > 0);
      assert.ok(Math.abs(p.entering - p.leaving - p.used - p.held) < 1e-7);
      assert.ok(Math.abs((f.muscleInlet * p.blood) / 1000 - p.entering) < 1e-7);
      assert.ok(Math.abs((f.muscleOutlet * p.blood) / 1000 - p.leaving) < 1e-7);
      assert.ok(f.muscleSaturation > 0 && f.muscleSaturation < 100);
    }
    const start = frames[1].passage!,
      steady = frames[48].passage!,
      recovery = frames[121].passage!;
    assert.ok(start.held < -25 && start.used > start.entering);
    assert.ok(Math.abs(steady.held) < 0.05);
    assert.ok(Math.abs(steady.used - frames[48].muscleUse / 6) < 0.02);
    assert.ok(recovery.held > 15);
    assert.equal(Math.round(frames[48].muscleOutlet), trial ? 20 : 78);
  }
});
test("Protein must become available in the lumen before wall uptake, even with gastric cleavage", () => {
  const body = createBody();
  body.gastric.pancreaticActivity = 0;
  applyAction(body, { kind: "meal", meal: { carbs: 75, protein: 24, fat: 18, water: 0, sodium: 0 } });
  advance(body, 1450);
  assert.ok(body.gastric.intestinalShort > 0);
  assert.equal(body.gastric.ready, 0);
  assert.equal(body.digestionRates.protein, 0);
  assert.ok(Math.abs(body.stomach.protein + body.gut.protein - 24) < 1e-8);
  body.gastric.pancreaticActivity = 1;
  advance(body, 600);
  assert.ok(body.gastric.ready > 0);
  assert.ok(body.digestionRates.protein > 0);
  assert.ok(Math.abs(proteinResidual(body)) < 1e-7);
});
test("Proteases change the distribution of the same meal. An uptake rate may catch up later", () => {
  const { frames, reference } = simulate({ id: "meal", dose: 75, trial: "protease", recipe: "mixed" });
  assert.equal(parseTrial("meal", new URLSearchParams("compare=protease")), "protease");
  assert.equal(parseTrial("drink", new URLSearchParams("compare=protease")), null);
  for (const run of [frames, reference]) {
    for (const [i, f] of run.entries()) {
      for (const n of [f.longProtein, f.gutPeptides, f.proteinReady, f.proteinProcessed])
        assert.ok(n >= 0 && n <= 24 + 1e-8);
      assert.ok(Math.abs(f.gutProtein - f.longProtein - f.gutPeptides - f.proteinReady) < 1e-8);
      const crossed = f.proteinCirculating + f.proteinStored + f.proteinUsed;
      assert.ok(Math.abs(f.proteinProcessed - f.proteinReady - crossed) < 1e-7);
      if (i > 0) {
        const last = run[i - 1];
        const formed = f.proteinProcessed - last.proteinProcessed;
        assert.ok(formed >= 0);
        assert.ok(
          Math.abs(
            last.proteinReady + formed - f.proteinReady - (f.proteinUptake * (f.time - last.time)) / 60,
          ) < 1e-7,
        );
      }
    }
  }
  assert.ok(frames[48].longProtein > reference[48].longProtein);
  assert.ok(frames[48].proteinReady < reference[48].proteinReady);
  assert.ok(frames[48].proteinUptake < reference[48].proteinUptake);
  assert.ok(frames[240].proteinUptake > reference[240].proteinUptake);
  assert.ok(frames[240].proteinProcessed < reference[240].proteinProcessed);
});
test("Exercise recovery keeps the muscle bed open while cardiac output falls", () => {
  for (const dose of [10, 60, 90]) {
    const frames = timeline("run", dose),
      start = frames[0],
      working = frames[120],
      first = frames[121],
      later = frames[126],
      settled = frames[240];
    const fraction = (i: number) => frames[i].muscleFlow / frames[i].output;
    assert.ok(frames[1].map > start.map * 0.9);
    assert.ok(working.output > first.output && first.output > later.output);
    assert.ok(
      fraction(120) > fraction(121) && fraction(121) > fraction(126) && fraction(126) > fraction(240),
    );
    assert.ok(first.muscleFlow > later.muscleFlow && later.muscleFlow > settled.muscleFlow);
    assert.ok(Math.abs(start.muscleFlow - settled.muscleFlow) < 0.1);
    assert.ok(Math.max(...frames.slice(121, 133).map((f) => f.map)) < working.map + 2);
    if (dose === 60) {
      assert.ok(frames[123].map < start.map && frames[123].muscleFlow > 3 * start.muscleFlow);
      assert.ok(frames[123].heartRate > start.heartRate);
    }
  }
});
import { adrSignals } from "../../app/body/adrenal";
test("At exercise start the gland leads blood. During recovery the order reverses", () => {
  const a = timeline("run", 60),
    [rest, first] = a;
  const stop = a[120],
    later = a[123];
  assert.equal(adrSignals(rest).spark, 0);
  assert.ok(first.epinephrineRelease > 2.7 && first.adrenaline < 1.15);
  assert.ok(adrSignals(first).spark > adrSignals(first).blood);
  assert.ok(stop.adrenaline > 2.5 && later.adrenaline > 2.5 && later.epinephrineRelease < 1.1);
  assert.ok(adrSignals(later).spark < adrSignals(later).blood);
  assert.ok(stop.heartRate > later.heartRate && later.heartRate > rest.heartRate);
  assert.ok(stop.cortisol > 1 && later.cortisol > 1);
  const water = timeline("drink", 600)[48],
    warm = timeline("heat", 36)[192];
  assert.ok(
    water.aldoRelease < water.aldo && water.aldo < 1 && warm.aldoRelease > warm.aldo && warm.aldo > 1,
  );
  assert.ok(adrSignals(water).salt < adrSignals(warm).salt);
});

import { aorticStrip } from "../../app/body/RateComparison";
test("Holding epinephrine secretion steady preserves exercise, early neural response and circulating feedback", () => {
  const query = new URLSearchParams("compare=adrenaline");
  assert.equal(parseTrial("run", query), "adrenaline");
  for (const other of ["heat", "drink", "meal"] as const) assert.equal(parseTrial(other, query), null);
  const { frames: a, reference: b, resting } = simulate({ id: "run", dose: 60, trial: "adrenaline" });
  assert.equal(a[0].adrenaline, b[0].adrenaline);
  assert.ok(a.every((f) => f.epinephrineRelease === 1));
  assert.ok(b[1].epinephrineRelease > 2.8);
  assert.ok(a[1].heartRate > resting[1].heartRate + 10);
  assert.ok(Math.abs(a[1].heartRate - b[1].heartRate) < 0.01);
  assert.ok(a[48].adrenaline > 1 && a[48].adrenaline < 1.1 && b[48].adrenaline > 2.9);
  assert.equal(Math.round(a[48].heartRate), 123);
  assert.equal(Math.round(b[48].heartRate), 138);
  assert.ok(a[48].muscleFlow < b[48].muscleFlow && a[48].sympathetic > b[48].sympathetic);
  assert.equal(b[123].epinephrineRelease, 1);
  assert.equal(Math.round(a[123].heartRate), 93);
  assert.equal(Math.round(b[123].heartRate), 108);
  assert.ok(Math.abs(a[240].heartRate - b[240].heartRate) < 0.1);
  const beats = (f: (typeof a)[number]) => {
    const strip = aorticStrip(heartCycle(f));
    assert.equal(strip.length, 361);
    assert.ok(strip.every((x) => x >= 0 && Number.isFinite(x)));
    return strip.filter((v, i) => v > 0 && !strip[i - 1]).length;
  };
  assert.equal(beats(a[48]), 6);
  assert.equal(beats(b[48]), 7);
});
import { sodiumMg, sodiumResidual, sweatConcentration } from "../../app/simulation/sodium";
test("Sweating removes sodium before evaporation, and voiding never removes it twice", () => {
  for (const evaporation of [0.25, 0.75]) {
    const s = createBody();
    applyAction(s, { kind: "environment", values: { temperature: 36, evaporation, exercise: 0.5 } });
    applyAction(s, { kind: "meal", meal: { carbs: 42, protein: 18, fat: 12, water: 500, sodium: 400 } });
    assert.equal(s.salt.ingested, 400 / sodiumMg);
    for (let i = 0; i <= 24; i++) {
      if (i === 4) applyAction(s, { kind: "void" });
      if (i === 8) applyAction(s, { kind: "environment", values: { exercise: 0 } });
      assert.ok(Math.abs(sodiumResidual(s)) < 1e-8);
      assert.ok(Math.abs(s.sodiumExcreted - s.salt.sweat - s.salt.urine) < 1e-9);
      assert.ok(Math.abs(s.salt.sweat - (s.sweatLost * sweatConcentration) / 1000) < 1e-9);
      advance(s, 180);
    }
  }
});
test("A drink dilutes urine and changing aldosterone response changes renal losses at the same dose", () => {
  const a = timeline("drink", 100)[120],
    b = timeline("drink", 600)[120],
    c = timeline("drink", 1000)[120];
  assert.ok(c.urine > b.urine && b.urine > a.urine * 5);
  assert.ok(c.urinarySodium < b.urinarySodium && b.urinarySodium < a.urinarySodium / 4);
  assert.ok(c.saltUrine < 1.2 * a.saltUrine);
  for (const f of [a, b, c]) {
    assert.ok(Math.abs((f.urinarySodium * f.urine * sodiumMg) / 1000 - f.kidneySodium) < 1e-9);
    assert.ok(f.filteredSodium > 100 * f.kidneySodium);
  }
  const q = new URLSearchParams("compare=aldosterone");
  for (const id of ids)
    assert.equal(parseTrial(id, q), id === "heat" || id === "drink" ? "aldosterone" : null);
  for (const id of ["heat", "drink"] as const) {
    const { frames, reference } = simulate({ id, dose: id === "heat" ? 36 : 600, trial: "aldosterone" });
    const i = id === "heat" ? 192 : 120,
      held = frames[i],
      usual = reference[i];
    assert.ok(frames.every((f) => f.saltResponse === 1));
    assert.ok(Math.abs(held.aldo - 1) > 0.1);
    assert.ok(Math.abs(held.aldo - usual.aldo) < 0.01);
    assert.ok(Math.abs(held.saltSweat - usual.saltSweat) < 0.01);
    assert.ok(
      id === "heat" ? held.kidneySodium > usual.kidneySodium : held.kidneySodium < usual.kidneySodium,
    );
    assert.ok(id === "heat" ? held.saltUrine > usual.saltUrine : held.saltUrine < usual.saltUrine);
  }
});
import { voidAt, outletMode } from "../../app/simulation/voiding";
test("Two emptying mechanisms give the same flow. Applying the chosen end changes only storage and release.", () => {
  const volume = 304.72;
  for (const mode of ["open", "narrow", "weak"] as const) {
    let integral = 0;
    const last = voidAt(volume, 1, mode);
    for (let i = 0; i < 1000; i++) {
      const point = voidAt(volume, (i + 0.5) / 1000, mode);
      assert.ok(Math.abs(point.remaining + point.passed - volume) < 1e-9);
      integral += (point.flow * point.duration) / 1000;
    }
    assert.ok(Math.abs(integral - last.passed) < 0.002);
    assert.ok(last.remaining >= 0 && last.relaxed === 0 && last.flow === 0);
  }
  const narrow = voidAt(volume, 0.51, "narrow"),
    weak = voidAt(volume, 0.51, "weak");
  assert.ok(narrow.area < weak.area && narrow.squeeze > weak.squeeze);
  assert.equal(narrow.residual, weak.residual);
  assert.equal(narrow.flow, weak.flow);
  assert.equal(outletMode("junk"), "open");
  const source = simulate({ id: "drink", dose: 600, trial: 300 });
  const applied = emptyBladder(source, 120, "narrow");
  for (const key of ["frames", "reference", "resting"] as const) {
    const original = source[key],
      expected = applied[key];
    const released = original[120].urineTotal * 0.62;
    for (let i = 0; i <= steps; i++) {
      const a = original[i],
        b = expected[i];
      assert.equal(a.urine, b.urine);
      assert.equal(a.urineTotal, b.urineTotal);
      assert.equal(a.gfr, b.gfr);
      assert.equal(b.voided, i < 120 ? 0 : released);
      assert.ok(Math.abs(b.bladder + b.voided - a.urineTotal) < 1e-9);
    }
  }
});
import { experimentMoments } from "../../app/body/experimentMoments";
test("Timeline stops belong to the displayed run, in time order even when peaks change places", () => {
  const mixed = simulate({ id: "meal", dose: 75, trial: null, recipe: "mixed" });
  const locate = (m: Metric) => experimentMoments(mixed, m);
  for (const [chart, gut, other] of [
    ["glucose", "gut", "glucose"],
    ["stomachProtein", "gutProtein", "proteinUptake"],
    ["stomachFat", "gutFat", "fatUptake"],
  ] as const) {
    const stops = locate(chart),
      gutAt = stops.find((s) => s.name === "Most in gut")!.at;
    const peakAt = stops.find((s) => s.name.startsWith("Peak"))!.at;
    assert.deepEqual(
      stops.map((s) => s.at),
      [0, Math.min(gutAt, peakAt), Math.max(gutAt, peakAt), steps],
    );
    for (const f of mixed.frames) {
      assert.ok(mixed.frames[gutAt][gut] >= f[gut]);
      assert.ok(mixed.frames[peakAt][other] >= f[other]);
    }
  }
  assert.ok(locate("glucose")[1].name.startsWith("Peak"));
  assert.equal(locate("stomachProtein")[1].name, "Most in gut");
  assert.deepEqual(experimentMoments({ ...mixed, trial: "walk" }, "glucose"), []);
  const small = timeline("meal", 15);
  assert.equal(
    experimentMoments({ ...mixed, frames: small, recipe: "carbs" }, "glucose")[1].name,
    "Most in gut",
  );
  const flat = small.map(() => small[0]);
  assert.deepEqual(
    experimentMoments({ ...mixed, frames: flat }, "glucose").map((m) => m.at),
    [0, steps],
  );
  const water = simulate({ id: "drink", dose: 150, trial: 600 });
  const peak = experimentMoments(water, "urine").find((s) => s.name === "Peak urine")!;
  assert.equal(water.frames[peak.at].urine, Math.max(...water.frames.map((f) => f.urine)));
  assert.ok(water.reference[peak.at].urine < Math.max(...water.reference.map((f) => f.urine)));
  const uptake = water.frames.reduce((i, f, j) => (f.waterUptake > water.frames[i].waterUptake ? j : i), 0);
  const lag = (water.frames[peak.at].time - water.frames[uptake].time) / 60;
  assert.ok(peak.note.includes(lag + " min ago"));
  const laterUptake = water.frames.map((f, i) => ({
    ...f,
    waterUptake: i === uptake + 3 ? 200 : f.waterUptake,
  }));
  const moved = experimentMoments({ ...water, frames: laterUptake }, "urine");
  assert.ok(moved.find((m) => m.name === "Peak urine")!.note.includes(lag - 1.5 + " min ago"));
  assert.doesNotMatch(moved.find((m) => m.name === "Most in gut")!.note, /Uptake peaks/);
  const hour = simulate({ id: "heat", dose: 36, trial: "runoff" });
  const half = experimentMoments(hour, "sweat")[1].at;
  const released = (i: number) => hour.frames[i].vapor + hour.frames[i].runoff;
  assert.ok(released(half - 1) < released(steps) / 2 && released(half) >= released(steps) / 2);
});
test("each tissue accounts for just the tagged substrate used from this meal", () => {
  const { frames, reference } = simulate({ id: "meal", dose: 75, recipe: "mixed", trial: "walk" });
  for (const series of [frames, reference]) {
    for (const [i, f] of series.entries()) {
      for (const [nutrient, total] of [
        ["glucose", f.mealUsed],
        ["lipids", f.fatUsed],
        ["aminoAcids", f.proteinUsed],
      ] as const) {
        const g = Object.values(f.usedBy).reduce((sum, row) => sum + row[nutrient], 0);
        assert.ok(Math.abs(g - total) < 1e-9, `${i} ${nutrient} counted ${g} of ${total}`);
      }
      assert.equal(f.usedBy.brain?.lipids ?? 0, 0);
      assert.equal(f.usedBy.liver?.aminoAcids ?? 0, f.proteinUsed);
      assert.ok((f.usedBy.muscle?.glucose ?? 0) >= (series[i - 1]?.usedBy.muscle?.glucose ?? 0));
    }
    assert.deepEqual(series[0].usedBy, {});
  }
  const sitting = reference[90].usedBy,
    walking = frames[90].usedBy;
  assert.ok(sitting.brain!.glucose > sitting.muscle!.glucose);
  assert.ok(walking.muscle!.glucose > walking.brain!.glucose);
  assert.ok(walking.liver!.aminoAcids > 0);
  const s = createBody(),
    meal = { carbs: 75, fat: 18, protein: 24, water: 250, sodium: 500 };
  applyAction(s, { kind: "meal", meal });
  advance(s, 300);
  assert.ok(s.transport.mark.usedBy?.liver?.glucose);
  applyAction(s, { kind: "meal", meal });
  assert.deepEqual(s.transport.mark.usedBy, {});
});

test("Both urine charts visit the actual two rate peaks, including after a bladder event", () => {
  for (const dose of [150, 600, 1000]) {
    const trial = simulate({ id: "drink", dose, trial: "filtration" });
    const moments = experimentMoments(trial, "urine");
    const where = (name: string) => moments.find((m) => m.name === name)!.at;
    assert.deepEqual(experimentMoments(trial, "bladder"), moments);
    assert.deepEqual(
      experimentMoments(emptyBladder(trial, 115), "bladder").map((m) => m.at),
      moments.map((m) => m.at),
    );
    const first = where("Usual peak"),
      later = where("70% peak");
    assert.equal(trial.reference[first].urine, Math.max(...trial.reference.map((f) => f.urine)));
    assert.equal(trial.frames[later].urine, Math.max(...trial.frames.map((f) => f.urine)));
    if (dose === 600) {
      assert.ok(trial.frames[first].urine < trial.reference[first].urine);
      assert.ok(trial.frames[later].urine > trial.reference[later].urine);
      assert.ok(trial.frames[later].adh < trial.reference[later].adh);
      assert.ok(trial.frames[later].bladder < trial.reference[later].bladder);
    }
    if (dose === 150) assert.ok(trial.frames[later].urine < trial.reference[later].urine);
    const same = experimentMoments({ ...trial, reference: trial.frames }, "urine");
    assert.equal(same.find((m) => m.name === "Both peak")?.at, later);
    assert.equal(new Set(same.map((m) => m.at)).size, same.length);
  }
});

import { remainingAt, slowMeal, solidExit } from "../../app/simulation/retention";
import { usualEmptying } from "../../app/body/model";
import { fatResidual, carbohydrateResidual } from "../../app/simulation/engine";
test("Solid marker readings anchor a continuous meal with no new material or implied water delay", () => {
  for (const { minute, percent } of slowMeal) assert.equal(remainingAt(slowMeal, minute), percent);
  assert.equal(remainingAt(slowMeal, -1), undefined);
  assert.equal(remainingAt(slowMeal, 121), undefined);
  assert.equal(solidExit(slowMeal, 7200, 1), undefined);
  let previous = 100;
  for (let tick = 0; tick <= 7200; tick++) {
    const next = remainingAt(slowMeal, tick / 60)!;
    assert.ok(next <= previous && next >= 47);
    previous = next;
  }
  const scan = createBody(),
    control = createBody();
  const food = { carbs: 75, protein: 24, fat: 18, water: 380, sodium: 0 };
  for (const s of [scan, control]) applyAction(s, { kind: "meal", meal: food });
  scan.gastric.marker = slowMeal;
  for (const { minute, percent } of slowMeal.slice(1)) {
    for (const s of [scan, control]) advance(s, minute * 60 - s.time);
    for (const key of ["carbs", "protein", "fat"] as const)
      assert.ok(Math.abs(scan.stomach[key] - (food[key] * percent) / 100) < 1e-7);
    assert.equal(scan.stomach.water, control.stomach.water);
    for (const residual of [proteinResidual, carbohydrateResidual, fatResidual])
      assert.ok(Math.abs(residual(scan)) < 1e-6);
  }
  applyAction(scan, { kind: "meal", meal: food });
  assert.equal(scan.gastric.marker, undefined);
});

test("A solid marker changes intestinal delivery and timing without changing meal composition or the comparison", () => {
  for (const name of ["retention", "free-emptying"]) {
    const query = new URLSearchParams({ compare: name });
    assert.equal(parseTrial("meal", query), name);
    for (const other of ["run", "drink", "heat"] as const) assert.equal(parseTrial(other, query), null);
  }
  const data = simulate({ id: "meal", trial: "retention", recipe: "mixed", dose: 75 });
  const { frames: f, reference: r } = data;
  assert.deepEqual(f[0], r[0]);
  const hour = steps / 2;
  assert.ok(Math.abs(f[hour].stomach - 58.5) < 1e-6);
  assert.ok(f[hour].stomach > r[hour].stomach && f[hour].absorption < r[hour].absorption);
  assert.ok(f[hour].gut < r[hour].gut && f[hour].mealStored < r[hour].mealStored);
  assert.ok(
    f.at(-1)!.emptying > r.at(-1)!.emptying,
    "Later the slower example can be delivering more each minute",
  );
  let passed = 0;
  for (const frame of f) {
    passed += (frame.emptying * 120) / steps;
    assert.ok(Math.abs(frame.stomach + passed - 75) < 1e-7);
    assert.ok(
      Math.abs(
        frame.mealDigest + frame.mealStored + frame.mealUsed + frame.mealCirculating + frame.mealLost - 75,
      ) < 0.0001,
    );
  }
  const inverse = usualEmptying(data);
  assert.equal(inverse.frames, r);
  assert.equal(inverse.reference, f);
  assert.equal(inverse.recipe, "mixed");
  assert.equal(inverse.trial, "free-emptying");
});

import { withPeripheral } from "../../app/body/model";
import { addPeripheralExample, exampleInputRate, inputDuring } from "../../app/simulation/peripheral";
import { updateHormones as moveHormones } from "../../app/simulation/endocrine";
import { BLOOD_COMPARTMENTS as hormonePools } from "../../app/simulation/transport";
test("Peripheral insulin enters mixed venous blood after transport. The first new sample cannot be in the portal pool", () => {
  const s = createBody(),
    normal = createBody();
  addPeripheralExample(s);
  assert.throws(() => addPeripheralExample(s));
  s.time = normal.time = 24 * 60;
  moveHormones(normal, 1e-5);
  moveHormones(s, 1e-5);
  assert.deepEqual(s.secretion, normal.secretion);
  assert.deepEqual(s.hormones, normal.hormones);
  assert.ok(s.peripheralInsulin!.delivered > 0);
  for (const [i, pool] of hormonePools.entries()) {
    const extra = s.hormoneAmount.insulin[i] - normal.hormoneAmount.insulin[i];
    if (pool === "venous") assert.ok(Math.abs(extra - s.peripheralInsulin!.delivered) < 1e-10);
    else assert.equal(extra, 0, pool);
  }
});
test("Peripheral insulin plus pancreatic secretion equals clearance and the remaining inventory across step boundaries", () => {
  assert.deepEqual([0, 6, 24, 84, 120].map(exampleInputRate), [0, 0, 0.5, 0, 0]);
  assert.equal(inputDuring(0, 120), 19.5);
  assert.equal(inputDuring(84, 20), 0);
  const body = createBody();
  addPeripheralExample(body);
  for (const t of [5 * 60 + 58, 6 * 60 + 3, 24 * 60 - 1, 24 * 60 + 1, 61 * 60, 84 * 60 + 3, 120 * 60]) {
    advance(body, t - body.time);
    const { initial, pancreas, delivered, cleared } = body.peripheralInsulin!;
    assert.ok(Math.abs(delivered / body.hormoneRate.insulin - inputDuring(0, t / 60)) < 1e-8);
    const held = body.hormoneAmount.insulin.reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(initial + delivered + pancreas - cleared - held) < 1e-6);
    assert.ok(body.hormoneAmount.insulin.every((m) => m >= 0));
  }
});
test("Peripheral comparison preserves the meal and the reference. A held earlier minute shows no change", () => {
  const run = simulate({ id: "meal", dose: 75, recipe: "mixed", trial: null });
  const baseline = structuredClone(run);
  assert.equal(withPeripheral(run, undefined), run);
  assert.equal(withPeripheral(run, "sensitivity"), run);
  const pair = withPeripheral(run, null);
  assert.deepEqual(run, baseline);
  assert.equal(pair.reference, run.reference);
  assert.equal(pair.frames, run.frames);
  assert.ok(pair.peripheral);
  const b = pair.peripheral.frames,
    a = run.frames;
  assert.deepEqual(b.slice(0, 13), a.slice(0, 13));
  assert.equal(b.length, a.length);
  for (const [i, f] of a.entries()) {
    assert.equal(b[i].time, f.time);
    // Digestion is coupled to changing signals. The input and the
    // total labelled carbohydrate must agree throughout the run.
    for (const g of [f, b[i]]) {
      assert.ok(
        Math.abs(g.mealDigest + g.mealStored + g.mealUsed + g.mealCirculating + g.mealLost - 75) < 1e-4,
      );
      assert.equal(g.proteinIn, a[0].proteinIn);
      assert.equal(g.fatIn, a[0].fatIn);
    }
    assert.ok(Number.isFinite(b[i].insulin));
  }
  assert.ok(b[48].venousInsulin > a[48].venousInsulin);
  assert.ok(b[48].insulin > a[48].insulin);
  assert.ok(b[48].release < a[48].release);
  assert.ok(b[48].glucose < a[48].glucose);
  assert.ok(b[48].mealMuscle > a[48].mealMuscle);
});

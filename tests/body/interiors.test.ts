import { pouchScene } from "../../app/body/bilePouch";
import { dischargePeak } from "../../app/body/gallbladderStudy";
import { pumpAt as bsepAt, bsepScene } from "../../app/body/bsep";
import { pumpStructure } from "../../app/body/depth";
import { crossingAt as saltCrossingAt, grooveScene } from "../../app/body/bileGroove";
import { foamAt, foamScene } from "../../app/body/foamCell";
import { flowRate, indicator, parotidSamples } from "../../app/simulation/parotid";
import { parotidAt, salivaryScene } from "../../app/body/saliva";
import { wetPleura, pleuralSection, pleuralMotion } from "../../app/body/pleura";
import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import {
  destinations,
  sampleFor,
  findScenes,
  available,
  referenceView,
  activeAt,
} from "../../app/body/activities";
import { ids, parseTrial, settings, timeline } from "../../app/body/model";
import { address, studyFor, targetAddress, variant } from "../../app/body/depth";
import { intestinalState, intestineScene } from "../../app/body/intestine";
import { storageScene, storageState } from "../../app/body/storage";
import { isletScene } from "../../app/body/islet";
import { villusScene } from "../../app/body/villus";
test("A nested villus address preserves the exact wall selection and route", () => {
  const from = address("tunnel", "duodenum", "folds");
  const d = studyFor("gut", address("villus", from, "lymph"), "meal")!;
  assert.equal(d.title, "Lacteal");
  const next = studyFor("gut", targetAddress(d, "uptake"), "meal")!;
  assert.equal(next.parent, from);
  assert.equal(next.target, "uptake");
  assert.equal(studyFor("gut", targetAddress(next, "uptake"), "meal")!.target, "");
  assert.equal(studyFor("lungs", from, "meal"), null);
});
test("Intestinal tissue distinguishes contents, arrival, and absorption", () => {
  const small = timeline("meal", 15),
    large = timeline("meal", 120),
    drink = timeline("drink", 600);
  for (const run of [small, large, drink]) {
    const start = intestinalState(run[0]),
      mid = intestinalState(run[48]);
    assert.ok(!start.visible && !start.flux);
    assert.ok(mid.visible && mid.flux && mid.load);
    assert.equal(mid.water, run === drink);
    assert.equal(mid.incoming, mid.water ? run[48].drinkOutflow : run[48].emptying);
    assert.equal(mid.uptake, mid.water ? run[48].waterUptake : run[48].absorption);
  }
  assert.ok(intestinalState(small[48]).load < intestinalState(large[48]).load);
  assert.ok(intestinalState(small[48]).flux < intestinalState(large[48]).flux);
  const scene = intestineScene(),
    villus = villusScene();
  for (const region of [scene, villus]) {
    for (const f of [large[48], drink[48], small[0]]) {
      region.update(f, 0.05, 0, "", 1);
      region.group.updateMatrixWorld();
      const active = (name: string) => {
        let visible = 0;
        region.group.traverseVisible((m) => {
          if (m.name === name) visible++;
        });
        return visible;
      };
      assert.equal(!!active("contents"), intestinalState(f).visible);
      if (region === scene) {
        // At this scale the surface carries the contact. The separate
        // markers appear when the visitor asks to inspect uptake.
        assert.equal(active("uptake"), 0);
        region.update(f, 0, 0, "uptake", 1);
      }
      assert.equal(!!active("uptake"), !!intestinalState(f).flux);
    }
    assert.ok(region.pick(new T.Raycaster(new T.Vector3(0, 0, 300), new T.Vector3(0, 0, -1))));
    region.dispose();
  }
});
test("Meal tracer and insulin distinguish delivery, release and tissue response", () => {
  const low = timeline("meal", 15),
    high = timeline("meal", 120),
    base = timeline("meal", 75),
    half = timeline("meal", 75, false, "sensitivity");
  for (const a of [low, high, base, half]) {
    for (let i = 0; i < a.length; i++) {
      const f = a[i];
      assert.ok(f.taggedPortal >= 0 && f.taggedPortal <= f.portal + 1e-7);
      assert.ok(f.taggedArterial >= 0 && f.taggedArterial <= f.glucose + 1e-7);
      assert.ok(Math.abs(f.mealLiver + f.mealMuscle - f.mealStored) < 1e-8);
      assert.ok(Math.abs(f.action - 1 - (f.insulin - 1) * (a === half ? 0.5 : 1)) < 1e-8);
      for (const organ of [true, false]) {
        const v = storageState(f, organ);
        assert.ok(Math.abs(v.total - v.traced - v.other) < 1e-7);
        if (i > 0)
          assert.ok(
            Math.abs(
              v.traced - storageState(a[i - 1], organ).traced - (v.change * (f.time - a[i - 1].time)) / 60,
            ) < 1e-7,
          );
      }
    }
  }
  assert.ok(high[90].release > low[90].release);
  assert.notEqual(half[120].insulin, half[120].release);
  assert.ok(half[120].insulin > base[120].insulin);
  assert.ok(half[120].action < base[120].action);
  assert.ok(half[120].mealMuscle < base[120].mealMuscle);
  for (const kind of ["islet", "lobule", "reserve"]) {
    const scene = kind === "islet" ? isletScene() : storageScene(kind === "reserve");
    function count(f: (typeof base)[number], id: string) {
      scene.update(f, 0, 0, "", 1);
      let visible = 0;
      scene.group.traverseVisible((m) => {
        if (m instanceof T.InstancedMesh) {
          assert.ok(m.count <= m.instanceMatrix.count);
          if (m.name === id) visible += m.count;
        } else if (m instanceof T.Mesh && m.name === id && m.userData.sample) {
          // Individually selectable carrier and ring meshes.
          visible++;
        }
      });
      return visible;
    }
    const part = kind === "islet" ? "insulin" : "glycogen";
    const fewer = count(low[90], part),
      more = count(high[90], part);
    assert.ok(fewer < more, kind);
    assert.equal(count(low[90], part), fewer);
    if (kind !== "islet") {
      assert.equal(count(base[0], "glycogen"), 0);
      assert.equal(count(base[0], "glucose"), 0);
      assert.ok(count(base[0], "reserve") > 0);
      assert.ok(count(half[120], "action") < count(base[120], "action"));
      if (kind === "reserve") {
        for (const f of [base[0], base[120], half[120]])
          assert.equal(count(f, "action"), recruitment(f, 1).recruited);
      }
    }
    scene.dispose();
  }
});
import { waterState } from "../../app/body/water";
import { kidneyScene } from "../../app/body/renal";
import { nephronScene } from "../../app/body/nephron";
test("one water balance controls filtration, return channels and urine at both scales", async () => {
  await prepareGlomerulus();
  const small = timeline("drink", 100),
    large = timeline("drink", 600);
  for (const series of [small, large])
    for (const f of series) {
      const s = waterState(f);
      assert.ok(Math.abs(s.filtered - s.recovered - s.leaving) < 1e-9);
      assert.ok(s.fraction > 0 && s.fraction < 1);
      assert.equal(s.stored, f.urineTotal);
    }
  const a = waterState(small[120]),
    b = waterState(large[120]);
  assert.ok(a.signal > b.signal && a.fraction > b.fraction && a.outflow < b.outflow && a.stored < b.stored);
  const view = nephronScene();
  const count = (f: (typeof large)[number]) => {
    view.update(f, 0, 0, "", 1);
    let active = 0;
    view.group.traverseVisible((m) => {
      if (m instanceof T.InstancedMesh) {
        assert.ok(m.count <= m.instanceMatrix.count, m.name);
        if (m.name === "gate") active += m.count;
      }
    });
    return active;
  };
  const opened = count(small[120]);
  assert.ok(opened > count(large[120]));
  assert.equal(count(small[120]), opened);
  view.dispose();
  const section = kidneyScene();
  for (const opening of [0, 0.5, 1]) section.update(small[120], 1, 0, "", opening);
  section.group.updateMatrixWorld();
  assert.equal(section.pick(new T.Raycaster(new T.Vector3(32, 4, 100), new T.Vector3(0, 0, -1))), "cortex");
  section.dispose();
});
import { bladderScene, fullness } from "../../app/body/bladder";
test("the bladder contracts around its contents and the exposed lining wrinkles", () => {
  const empty = fullness(0),
    full = fullness(400);
  assert.ok(empty.fold > full.fold && empty.radius < full.radius && empty.height < full.height);
  const scene = bladderScene(),
    sample = timeline("drink", 600);
  const ray = new T.Raycaster(new T.Vector3(0, 0, 95), new T.Vector3(0, 0, -1));
  scene.update(sample[120], 0, 0, "", 0);
  scene.group.updateMatrixWorld();
  assert.equal(scene.pick(ray), "wall");
  scene.update(sample[120], 0, 0, "", 1);
  scene.group.updateMatrixWorld();
  assert.equal(scene.pick(ray), "urine");
  scene.update(sample[0], 0, 0, "", 1);
  assert.equal(scene.group.getObjectByName("urine")?.visible, false);
  scene.dispose();
});
import { sweatScene } from "../../app/body/skin";
test("frozen skin shows a different balance of liquid and vapor at the same air temperature", () => {
  const skin = sweatScene();
  const count = (f: ReturnType<typeof timeline>[number]) => {
    skin.update(f, 0, 0, "", 1);
    const read = (key: string) => (skin.group.getObjectByName(key) as T.InstancedMesh).count;
    return { drops: read("drop"), vapor: read("mist"), salt: read("salt") };
  };
  const dry = timeline("heat", 36)[192],
    wet = timeline("heat", 36, false, "runoff")[192];
  const a = count(dry),
    b = count(wet);
  assert.ok(a.drops < b.drops && a.vapor > b.vapor);
  assert.ok(wet.saltSweat > dry.saltSweat && a.salt > b.salt && b.salt > 0);
  assert.equal(count(timeline("heat", 36)[0]).salt, 0);
  assert.deepEqual(count(dry), a);
  skin.dispose();
});
import { lymphState } from "../../app/body/villus";
test("Lacteal distinguishes new uptake from the amount in transit and clears on a recipe switch", () => {
  const frames = timeline("meal", 75, false, null, "mixed");
  const plain = timeline("meal", 75);
  const mid = lymphState(frames[90]),
    late = lymphState(frames[240]);
  assert.ok(mid.parcels > late.parcels && mid.transit < late.transit);
  const tissue = villusScene();
  for (const sample of [frames[0], frames[90], plain[90], frames[240]]) {
    tissue.update(sample, 0, 0, "lymph", 0);
    const packets = tissue.group.children.find(
      (o) => o.name === "lymph" && o instanceof T.InstancedMesh,
    ) as T.InstancedMesh;
    assert.equal(packets.visible, sample.fatUptake > 0);
    assert.equal(packets.count, lymphState(sample).parcels + lymphState(sample).transit);
  }
  tissue.dispose();
});
import {
  gastricMotion,
  gastricState,
  stomachScene,
  biteMoments,
  blendBiteFrames,
  breakupInterval,
  outletWindow,
} from "../../app/body/gastric";
import { gastricVista } from "../../app/body/antrum";
test("The moving meal surface carries inspectable oil only with fat present", () => {
  const scene = stomachScene(),
    ray = new T.Raycaster();
  const view = studyFor("stomach", "cutaway~cutaway~meal-oil~inside", "meal", true)!;
  assert.equal(view.target, "meal-oil");
  assert.equal(view.sites.find((s) => s.id === view.target)?.trace, "stomachFat");
  for (const sample of ["cutaway~cutaway~meal-oil~inside", "cutaway~~meal-oil"]) {
    assert.ok(!studyFor("stomach", sample, "meal", false)?.target);
  }
  const drop = scene.group.getObjectByName("meal-oil") as T.Mesh<T.BufferGeometry, T.Material>;
  const f = timeline("meal", 75, false, null, "mixed")[48];
  const probe = (frame: typeof f, phase = 0.34, target = "", study: typeof view | undefined = view) => {
    scene.update(frame, 0, 0, target, 0.95, squeezeSeconds * phase, false, study);
    scene.group.updateMatrixWorld(true);
    return Array.from(drop.geometry.getAttribute("position").array);
  };
  const first = probe(f);
  assert.ok(drop.visible && first.every(Number.isFinite));
  ray.set(new T.Vector3(0, 0, 0.23), new T.Vector3(-0.042, -0.234, -1).normalize());
  assert.equal(scene.pick(ray), "meal-oil");
  assert.deepEqual(probe(f, 0.34, view.target), first);
  assert.equal(drop.material.opacity, 1);
  assert.notDeepEqual(probe(f, 0.77), first);
  assert.deepEqual(probe(f), first);
  probe(timeline("meal", 75)[48]);
  assert.equal(drop.visible, false);
  probe(timeline("drink", 600)[48]);
  assert.equal(drop.visible, false);
  probe(f, 0.34, "", studyFor("stomach", "cutaway", "meal", true)!);
  assert.equal(drop.visible, false);
  scene.dispose();
});

test("Approaching the stomach outlet retains the parent selection and frozen cycle", () => {
  const cut = address("cutaway", "inside", "lining"),
    passage = address("antrum", cut, "gate");
  const target = studyFor("stomach", passage, "meal")!;
  assert.equal(target.parent, cut);
  assert.equal(target.target, "gate");
  assert.equal(studyFor("stomach", target.parent, "meal")!.target, "lining");
  assert.equal(studyFor("gut", passage, "meal"), null);
  const mixed = timeline("meal", 75, false, null, "mixed")[48];
  const water = timeline("drink", 600)[14],
    empty = timeline("run", 60)[48];
  const load = gastricState(mixed);
  assert.ok(load.amount > mixed.stomach && load.rate > mixed.emptying);
  assert.equal(gastricMotion(load, 0).gate, 0);
  assert.ok(gastricMotion(load, 2.99).gate > 0);
  for (const scene of [stomachScene(), gastricVista()]) {
    const gate = scene.group.getObjectByName("gate") as T.Mesh;
    const shape = () => Array.from(gate.geometry.getAttribute("position").array);
    scene.update(mixed, 0, 0, "", 1, 0);
    const closed = shape();
    scene.update(mixed, 0, 0, "", 1, 2.99);
    const open = shape();
    assert.notDeepEqual(open, closed);
    scene.update(mixed, 0, 0, "gate", 1, 2.99);
    assert.deepEqual(shape(), open);
    scene.update(water, 0, 0, "", 1, 2.99);
    assert.equal(scene.group.children.filter((c) => c.name === "meal" && c.visible).length > 0, true);
    scene.update(empty, 0, 0, "", 1, 2.99);
    assert.equal(
      scene.group.children.some((c) => c.name === "meal" && c.visible),
      false,
    );
    scene.update(mixed, 0, 0, "", 1, 0);
    assert.deepEqual(shape(), closed);
    scene.dispose();
  }
});
import { glandSignal, glandScene } from "../../app/body/gland";
test("The gastric gland returns through the same internal and wall selections", () => {
  const cut = address("cutaway", "inside", "juice");
  const within = address("antrum", cut, "gate");
  const d = studyFor("stomach", address("gland", within, "chief"), "meal", true)!;
  assert.equal(d.parent, within);
  assert.equal(studyFor("stomach", d.parent, "meal")!.parent, cut);
  assert.equal(studyFor("stomach", targetAddress(d, "protein"), "meal", true)!.target, "protein");
  assert.equal(studyFor("stomach", targetAddress(d, "protein"), "meal", false)!.target, "");
  const regular = timeline("meal", 75, false, null, "mixed")[48],
    less = timeline("meal", 75, false, "acidity", "mixed")[48];
  const carbs = timeline("meal", 75)[48];
  assert.ok(glandSignal(less).split < glandSignal(regular).split);
  assert.equal(glandSignal(carbs).protein, false);
  const g = glandScene();
  const bonds = g.group.children.find(
    (o) => o.name === "protein" && o instanceof T.InstancedMesh && o.geometry.type === "CylinderGeometry",
  ) as T.InstancedMesh;
  g.update(regular, 0, 0, "", 1, 1);
  const n = bonds.count;
  g.update(less, 0, 0, "", 1, 1);
  assert.ok(bonds.count > n);
  g.update(carbs, 0, 0, "", 1, 1);
  assert.equal(bonds.count, 0);
  g.dispose();
});
import { swallowAt, wallPhase, wallMoments } from "../../app/body/swallow";
import { bolusEye, swallowScene } from "../../app/body/swallowScene";
test("The same wall section opens, takes a bite or sip, contracts and relaxes", () => {
  for (const drink of [false, true])
    for (const late of [false, true]) {
      for (let site = 14; site <= 246; site++) {
        const { before, passing, squeeze, after } = wallMoments(site, drink, late);
        assert.ok(0 <= before && before < passing && passing < squeeze && squeeze < after && after <= 330);
        assert.deepEqual(
          [before, passing, squeeze, after].map((f) => wallPhase(swallowAt(f / 30, late), site, drink)),
          ["Ahead of swallow", drink ? "Sip passing" : "Bite passing", "Squeezing", "At rest"],
        );
      }
      assert.equal(wallMoments(246, drink, true).passing - wallMoments(246, drink, false).passing, 60);
      assert.deepEqual(wallMoments(130, drink, true), wallMoments(130, drink, false));
    }
});
test("A delayed inlet affects one swallow without changing its origin or its destination", () => {
  const cut = address("cutaway", "esophagus", "entry");
  const route = address("swallow", cut, "inlet");
  assert.equal(studyFor("stomach", route, "drink")!.parent, cut);
  assert.equal(studyFor("stomach", route, "heat"), null);
  for (const late of [true, false]) {
    let prev = -200;
    for (let i = 0; i <= 330; i++) {
      const q = swallowAt(i / 30, late);
      assert.ok(q.place >= prev);
      if (q.place >= -47 && q.place <= 0) assert.ok(q.airway > 0.8);
      if (q.place >= -11 && q.place <= 7) assert.ok(q.upper > 0.65);
      if (q.place >= 261 && q.place < 277) assert.ok(q.open > 0.8);
      prev = q.place;
    }
  }
  assert.equal(swallowAt(8.3).arrived, true);
  assert.equal(swallowAt(8.3, true).waiting, true);
  assert.equal(swallowAt(8.3, true).open, 0);
  assert.equal(swallowAt(11, true).place, swallowAt(11).place);
  const view = swallowScene();
  const rec = timeline("meal", 75, false, null, "mixed")[48];
  const before = JSON.stringify(rec);
  const bolus = view.group.getObjectByName("bolus") as T.Mesh;
  const position = () => Array.from(bolus.geometry.getAttribute("position").array);
  view.update(rec, 0, 0, "", 1, 8.3);
  const arrived = position();
  view.update(rec, 0, 0, "inlet", 1, 8.3, true);
  assert.notDeepEqual(position(), arrived);
  view.update(rec, 0, 0, "inlet", 1, 8.3);
  assert.deepEqual(position(), arrived);
  assert.equal(JSON.stringify(rec), before);
  assert.equal(bolus.visible, true);
  view.update(timeline("drink", 600)[0], 0, 0, "", 1, 0);
  assert.equal(bolus.visible, false);
  view.dispose();
});

import { assembly, hemoglobinScene } from "../../app/body/hemoglobin";
import { boundSites, lungProtein } from "../../app/body/bloodStudy";
import { sampleAddress } from "../../app/body/depth";

test("2DN1 preserves the paired traces and hemes. Sample oxygen changes without moving the protein", () => {
  const chains = assembly();
  assert.deepEqual(
    chains.map((c) => c.trace.length),
    [140, 145, 140, 145],
  );
  for (const c of chains) {
    assert.equal(c.elements.filter((el) => el === "FE").length, 1);
    assert.equal(c.heme.length, 43);
    assert.equal(c.bonds.length, 50);
    assert.ok(Math.abs(c.oxygen[0].distanceTo(c.oxygen[1]) - 1.2) < 0.2);
    assert.ok(Math.abs(c.heme[c.elements.indexOf("FE")].distanceTo(c.oxygen[0]) - 1.8) < 0.2);
  }
  const site = address("fibres", "FJ1433", "cells");
  const arterial = studyFor("muscle", address("hemoglobin", site), "run")!;
  const muscle = studyFor("muscle", sampleAddress(arterial, true), "run")!;
  const atom = studyFor("muscle", targetAddress(muscle, "iron"), "run")!;
  assert.equal(atom.sample, "muscle");
  assert.equal(atom.parent, site);
  const tissue = studyFor("muscle", atom.parent, "run")!;
  assert.equal(tissue.target, "cells");
  assert.equal(tissue.parent, "FJ1433");
  assert.equal(studyFor("muscle", targetAddress(atom, "iron"), "run")!.sample, "muscle");
  assert.equal(studyFor("kidneys", sampleAddress(arterial, true), "run"), null);
  const view = hemoglobinScene(),
    f = timeline("run", 60, false, "hemoglobin")[48];
  const markers = () => view.group.getObjectsByProperty("name", "oxygen").filter((m) => m.visible).length;
  const alpha = view.group.getObjectByName("alpha") as T.Mesh;
  const coordinates = () => Array.from(alpha.geometry.getAttribute("position").array);
  const start = coordinates();
  assert.ok(start.every(Number.isFinite));
  view.update(f, 0, 0, "", 0, 0, false, arterial);
  assert.equal(markers(), 8);
  view.update(f, 0, 0, "iron", 0, 0, false, atom);
  assert.ok(markers() < 8);
  assert.equal(markers(), boundSites(f, "muscle") * 2);
  assert.deepEqual(coordinates(), start);
  view.dispose();
});
import { lymphScene, thoracic } from "../../app/body/lymph";
import { adiposeScene } from "../../app/body/adipose";
import { packageAt } from "../../app/body/capillaryLipase";
import { enzymeSite, fatStudy } from "../../app/body/lipids";

test("A capillary lipase site releases chains during contact and leaves a smaller particle in blood", () => {
  const early = packageAt(0.12),
    contact = packageAt(0.38),
    release = packageAt(0.59),
    remnant = packageAt(0.94);
  assert.ok(early.x < contact.x - 5 && remnant.x > release.x + 5);
  assert.equal(early.radius, contact.radius);
  assert.ok(contact.radius > release.radius && release.radius > remnant.radius && remnant.radius > 1);
  assert.ok(Math.abs(contact.y - contact.radius - release.y + release.radius) < 0.01);
  const site = studyFor("vessels", "adipose~transit~~site-5", "meal", true)!;
  const anchor = studyFor("vessels", targetAddress(site, "anchor"), "meal", true)!;
  assert.equal(anchor.parent, "transit");
  assert.equal(anchor.lipaseSite, 5);
  assert.equal(anchor.target, "anchor");
  assert.equal(fatStudy("adipose", false, true, "transit", "cargo", "site-5", false).target, "");
  assert.equal(fatStudy("adipose", false, false, "transit", "cargo", "site-5").replay, undefined);
  const s = adiposeScene(),
    f = timeline("meal", 75, false, null, "mixed")[180];
  try {
    const count = () => (s.group.getObjectByName("uptake") as T.InstancedMesh).count;
    const enzyme = s.group.children.filter((c) => c.name === "lipase") as T.Mesh<
      T.BufferGeometry,
      T.Material
    >[];
    assert.equal(enzyme.length, 9);
    s.update(f, 0, 0, "lipase-5", 1);
    assert.equal(enzyme[4].material.opacity, 1);
    assert.ok(enzyme[2].material.opacity < 0.5);
    assert.equal(enzyme[4].position.distanceTo(enzymeSite(5).p), 0);
    s.update(f, 0, 0, "", 1, 0.38, undefined, site);
    const before = count();
    s.update(f, 0, 0, "", 1, 0.55, undefined, site);
    assert.ok(count() >= 27);
    s.group.updateMatrixWorld(true);
    const { p, angle } = enzymeSite(5);
    const ray = new T.Raycaster(
      p.add(new T.Vector3(-3.2 * Math.sin(angle), 3.2 * Math.cos(angle), 18)),
      new T.Vector3(0, 0, -1),
    );
    assert.equal(s.pick!(ray), "lipase");
    s.update(f, 0, 0, "", 1, 0.38, undefined, site);
    assert.equal(count(), before);
    s.update({ ...f, fatBlood: 0 }, 0, 0, "", 1, 0.55, undefined, site);
    assert.equal(count(), 0);
    assert.equal((s.group.getObjectByName("cargo") as T.InstancedMesh).count, 0);
  } finally {
    s.dispose();
  }
});

import { fatState } from "../../app/body/lipids";
test("The meal moves beyond lymph. A new route preserves the exact villus and requires fat", () => {
  const source = address("villus", address("tunnel", "jejunum", "folds"), "lymph");
  const view = address("lymph", source, "angle");
  const cell = studyFor("gut", address("adipose", view, "reserve"), "meal", true)!;
  assert.equal(cell.parent, view);
  const route = studyFor("gut", cell.parent, "meal", true)!;
  assert.equal(route.parent, source);
  assert.equal(route.target, "angle");
  assert.equal(studyFor("gut", route.parent, "meal", true)!.target, "lymph");
  assert.equal(studyFor("heart", view, "meal"), null);
  assert.ok(thoracic.getPointAt(1).distanceTo(new T.Vector3(24, 1421, 16)) < 1e-8);
  const empty = timeline("meal", 75)[120];
  const meal = timeline("meal", 75, false, null, "mixed");
  const late = meal[240],
    mid = meal[120];
  for (const frame of [meal[0], empty]) assert.ok(Object.values(fatState(frame)).every((x) => x === 0));
  assert.ok(fatState(late).deposit > fatState(mid).deposit && fatState(mid).intoBlood > 0);
  assert.ok(late.lymphOutflow > late.fatUptake && mid.lymphOutflow < mid.fatUptake);
  const duct = lymphScene();
  const cells = adiposeScene();
  for (const [scene, id] of [
    [duct, "duct"],
    [cells, "lipase"],
  ] as const) {
    const mesh = scene.group.getObjectByName(id) as T.Mesh;
    const before = JSON.stringify(mid);
    scene.update(mid, 0.06, 0, id, 1);
    assert.ok((mesh.material as T.Material).opacity === 1);
    assert.equal(JSON.stringify(mid), before);
    scene.update(empty, 0, 0, "", 1);
    if (scene === cells) assert.equal((scene.group.getObjectByName("cargo") as T.InstancedMesh).count, 0);
    scene.dispose();
  }
});

import { siteTrace } from "../../app/body/depth";
test("Selection suggests a scoped measurement without fabricating site-level physiology", () => {
  const selections = [
    ["gut", "adipose", "reserve", "fatReserve"],
    ["gut", "lymph", "angle", "lymphOutflow"],
    ["lungs", "air-sac", "carbon", "clearance"],
    ["kidneys", "nephron", "filter", "gfr"],
    ["kidneys", "nephron", "duct", "urine"],
    ["pancreas", "islet", "granules", "release"],
    ["pancreas", "pancreas-cut", "cluster-6", "release"],
    ["liver", "lobule", "glycogen", "mealLiver"],
    ["muscle", "reserve", "action", "action"],
    ["skin", "sweat", "mist", "cooling"],
    ["stomach", "cutaway", "gate", "emptying"],
    ["stomach", "gland", "protein", "intactProtein"],
  ] as const;
  for (const [organ, kind, site, metric] of selections) {
    const d = studyFor(organ, address(kind, "", site), "meal", true)!;
    assert.equal(siteTrace(d), metric, site);
    assert.ok(d.metrics.includes(metric));
  }
  assert.equal(siteTrace(studyFor("gut", "villus~~lymph", "drink")), undefined);
  assert.equal(siteTrace(studyFor("gut", "villus~~unknown", "meal", true)), undefined);
  assert.equal(siteTrace(studyFor("stomach", "cutaway~~gate", "drink")), "drinkOutflow");
});
import { ductState } from "../../app/body/biliary";
test("Pancreas, liver and bowel open the same secretion route and each remembers its own origin", () => {
  for (const origin of ["liver", "pancreas", "gut"] as const) {
    const parent = origin === "pancreas" ? "pancreaticDuct" : origin === "gut" ? "duodenum" : "ducts";
    const shown = studyFor(origin, address("biliary", parent, "reservoir"), "meal", true)!;
    assert.equal(shown.parent, parent);
    assert.equal(siteTrace(shown), "bileStore");
    assert.equal(siteTrace(studyFor(origin, targetAddress(shown, "juice"), "meal", true)), "lipase");
  }
  assert.equal(studyFor("lungs", "biliary", "meal", true), null);
  const normal = timeline("meal", 75, false, null, "mixed");
  const half = timeline("meal", 75, false, "lipase", "mixed");
  assert.equal(ductState(normal[0]).bile, 0);
  assert.ok(ductState(normal[0]).pouch > ductState(normal[120]).pouch);
  assert.ok(normal[120].lipase > half[120].lipase);
  assert.equal(normal[120].lipaseSupply, normal[120].lipase);
  assert.equal(half[120].lipaseSupply, 2 * half[120].lipase);
  // A local modifier cannot dim the upstream duct for a fixed supply.
  assert.equal(ductState(normal[120]).supply, ductState({ ...normal[120], lipase: 0 }).supply);
});
import { diorama, tissue, releasePigment } from "../../app/body/tissue";
import { oilCluster } from "../../app/body/oil";
test("Lipase contacts the changing oil interface and digestion products separate from that contact", () => {
  const d = diorama(),
    pose = oilCluster(d);
  const oil = d.group.getObjectByName("oil") as T.Mesh;
  const enzyme = d.group.getObjectByName("lipase") as T.InstancedMesh;
  const products = d.group.getObjectByName("products") as T.InstancedMesh;
  const frame = timeline("meal", 75, false, null, "mixed")[48];
  const transform = new T.Matrix4(),
    site = new T.Vector3(),
    product = new T.Vector3(),
    nearest = new T.Vector3();
  const triangle = new T.Triangle(),
    v = oil.geometry.getAttribute("position");
  function onSurface(p: T.Vector3) {
    for (let i = 0; i < oil.geometry.drawRange.count; i += 3) {
      triangle.a.fromBufferAttribute(v, i);
      triangle.b.fromBufferAttribute(v, i + 1);
      triangle.c.fromBufferAttribute(v, i + 2);
      triangle.closestPointToPoint(p, nearest);
      if (nearest.distanceToSquared(p) < 1e-11) return true;
    }
    return false;
  }
  for (const t of [0.51, 0.65, 0.83, 0.51]) {
    pose(frame, t);
    assert.ok(enzyme.count > 8 && products.count >= 6);
    oil.updateMatrixWorld(true);
    for (let i = 0; i < enzyme.count; i++) {
      enzyme.getMatrixAt(i, transform);
      site.setFromMatrixPosition(transform);
      if (i === 0) {
        products.getMatrixAt(0, transform);
        product.setFromMatrixPosition(transform);
        if (t === 0.51) assert.ok(product.distanceTo(site) < 0.3);
        if (t === 0.83) assert.ok(product.distanceTo(site) > 5);
      }
      assert.ok(onSurface(oil.worldToLocal(site)));
    }
  }
  pose({ ...frame, lipase: 0 }, 0.74);
  assert.equal(enzyme.count, 0);
  assert.equal(products.count, 0);
  assert.ok(oil.visible);
  d.dispose();
});

test("A moving oil surface separates without losing volume until cleavage. The display leaves the meal alone", () => {
  const d = diorama(),
    pose = oilCluster(d);
  const oil = d.group.getObjectByName("oil") as T.Mesh;
  const enzyme = d.group.getObjectByName("lipase") as T.InstancedMesh;
  const products = d.group.getObjectByName("products") as T.InstancedMesh;
  const frame = timeline("meal", 75, false, null, "mixed")[120],
    untouched = structuredClone(frame);
  const low = timeline("meal", 75, false, "lipase", "mixed")[120];
  const a = new T.Vector3(),
    b = new T.Vector3(),
    c = new T.Vector3();
  function geometry(f: typeof frame, phase: number) {
    pose(f, phase);
    oil.updateMatrixWorld();
    const pos = oil.geometry.getAttribute("position");
    let sum = 0,
      area = 0;
    for (let i = 0; i < oil.geometry.drawRange.count; i += 3) {
      a.fromBufferAttribute(pos, i).applyMatrix4(oil.matrixWorld);
      b.fromBufferAttribute(pos, i + 1).applyMatrix4(oil.matrixWorld);
      c.fromBufferAttribute(pos, i + 2).applyMatrix4(oil.matrixWorld);
      const tri = new T.Triangle(a, b, c);
      area += tri.getArea();
      sum += a.dot(b.cross(c));
    }
    return { volume: Math.abs(sum / 6), area, sites: enzyme.count, carriers: products.count };
  }
  const arrival = geometry(frame, 0.14);
  assert.ok(arrival.volume > 1000);
  for (const t of [0.18, 0.24, 0.29, 0.33, 0.37, 0.41, 0.45, 0.49]) {
    const split = geometry(frame, t);
    assert.ok(Math.abs(split.volume / arrival.volume - 1) < 0.001);
    assert.equal(split.carriers, 0);
  }
  assert.ok(geometry(frame, 0.49).area > 1.4 * arrival.area);
  const normal = geometry(frame, 0.8),
    half = geometry(low, 0.8);
  assert.ok(normal.volume < half.volume && half.volume < arrival.volume);
  assert.ok(normal.sites > half.sites && normal.carriers > half.carriers && half.carriers > 0);
  assert.deepEqual(geometry(frame, 0.8), normal);
  assert.deepEqual(frame, untouched);
  pose({ ...frame, gutFat: 0 }, 0.62);
  assert.ok(!oil.visible && !enzyme.visible && !products.visible);
  d.dispose();
});
import { arrivals, colonAt, carrier, fibreDose } from "../../app/simulation/colon";
import { colonScene } from "../../app/body/colon";
test("The later sample preserves the early gastric distribution and closes both balances", () => {
  const run = timeline("meal", 75, false, null, "mixed"),
    pulses = arrivals(run);
  const early = (run[0].stomach - run[120].stomach) / (run[0].stomach - run[240].stomach);
  assert.ok(Math.abs(colonAt(pulses, 5, false, true).filled - early) < 1e-8);
  assert.equal(arrivals(timeline("drink", 600)).length, 0);
  for (const fast of [false, true]) {
    for (let t = 4; t <= 26; t += 1 / 12) {
      const f = colonAt(pulses, t, fast, true);
      assert.ok(Math.abs(carrier * f.filled - f.water - f.retained - f.recovered) < 1e-8);
      assert.ok(Math.abs(fibreDose * f.filled - f.fibre - f.residue - f.fermented) < 1e-8);
      assert.ok(f.fibre >= 0 && f.water >= 0 && f.breakdown >= 0 && f.uptake >= 0);
    }
  }
  const end = colonAt(pulses, 26, false, true),
    fast = colonAt(pulses, 26, true, true);
  assert.ok(fast.retained > end.retained && fast.fermented < end.fermented && fast.residue > end.residue);
  assert.equal(fast.uptake + end.uptake + fast.breakdown + end.breakdown, 0);
  assert.equal(colonAt(pulses, 26, false, false).retained, end.retained);
  assert.equal(colonAt(pulses, 26, false, false).fermented, 0);
});
test("Colon moves the sample into storage and suppresses gas when there is no substrate", () => {
  const run = timeline("meal", 75),
    pulses = arrivals(run),
    s = colonScene();
  const d = studyFor("gut", "colon", "meal")!;
  assert.equal(studyFor("gut", "colon", "drink"), null);
  const pool = s.group.getObjectByName("water") as T.Mesh;
  const gas = s.group.getObjectByName("gas") as T.InstancedMesh;
  const strands = s.group.children.find(
    (m) => m.name === "fibre" && m instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  function draw(hour: number, fast = false, fibre = true) {
    d.colon = colonAt(pulses, hour, fast, fibre);
    s.update(run[48], 0, 0, "", 1, 2, false, d);
    pool.geometry.computeBoundingBox();
    return pool.geometry.boundingBox!.clone();
  }
  draw(4);
  assert.ok(!pool.visible && !gas.visible && !strands.visible);
  const arrived = draw(6);
  assert.ok(pool.visible && gas.visible && strands.visible);
  const stored = draw(26);
  assert.ok(pool.visible && !gas.visible && strands.visible);
  assert.ok(arrived.min.x < stored.min.x - 15);
  assert.ok(draw(26, true).getSize(new T.Vector3()).y > stored.getSize(new T.Vector3()).y);
  draw(6, false, false);
  assert.ok(pool.visible && !gas.visible && !strands.visible);
  assert.deepEqual(draw(6), arrived);
  s.dispose();
});
import { floraScene } from "../../app/body/mucus";
import { atSample, gobletCount, gobletNumber } from "../../app/body/colonStudy";
import { plantRemnant } from "../../app/body/plantRemnant";
import { sampleReading } from "../../app/body/colonStudy";
test("the torn plant piece keeps its wisps on their edges and changes with the colon sample", () => {
  const section = diorama(),
    piece = plantRemnant(section),
    d = studyFor("gut", "flora~colon", "meal")!;
  const pulses = arrivals(timeline("meal", 75));
  const [first, third, last] = [6, 12, 26].map((h) => colonAt(pulses, h, false, true));
  const meshes = section.group.children.filter(
    (o): o is T.Mesh => o instanceof T.Mesh && !(o instanceof T.InstancedMesh),
  );
  const [body, wisp] = meshes;
  const check = (t: number, f: number) => {
    piece.draw(t, Math.sqrt(f / 8));
    const root = new T.Vector3().fromBufferAttribute(wisp.geometry.getAttribute("position"), 0);
    assert.ok(root.distanceTo(piece.onEdge(0)) < 0.6);
    return root;
  };
  try {
    const start = check(1, first.fibre);
    const dx = body.scale.x;
    assert.ok(start.distanceTo(check(3, first.fibre)) > 0.5);
    check(1, third.fibre);
    assert.ok(body.scale.x < dx);
    assert.match(sampleReading(d, third), /g fermented .*g in the colon/);
    assert.match(sampleReading(d, last), /reached the rectum/);
    piece.draw(1, 0);
    assert.ok(meshes.every((m) => !m.visible));
    assert.ok(start.equals(check(1, first.fibre)));
  } finally {
    section.dispose();
  }
});
test("a product formed beside a torn wall reaches one lining cell while the sample hour holds", () => {
  const s = floraScene(),
    frames = timeline("meal", 75),
    pulses = arrivals(frames);
  const path = "flora~flora!colon!fibre~~product";
  const d = studyFor("gut", path, "meal")!;
  const selected = studyFor("gut", targetAddress(d, "fuel"), "meal")!;
  assert.equal(selected.fuelStep, true);
  assert.equal(selected.parent, "flora~colon~fibre");
  assert.equal(selected.replay?.label(0.92), "Fuel for the lining");
  const f = colonAt(pulses, 12, false, true);
  atSample(d, f);
  atSample(selected, f);
  const product = s.group.children.find((o) => o.name === "fuel" && !(o instanceof T.InstancedMesh))!;
  const sugars = s.group.getObjectByName("wall sugars")!;
  const update = (q: number, scene = d) => {
    s.update(frames[120], 0, 0, scene.target, 1, q, false, scene);
    return s.follow!.clone();
  };
  const shown = () => sugars.children.filter((m) => m.visible).length;
  try {
    const start = update(0.1),
      whole = shown();
    assert.ok(whole > 9 && !product.visible);
    update(0.207);
    assert.equal(shown(), whole - 1);
    update(0.35);
    assert.ok(shown() < whole && !product.visible);
    const release = update(0.48);
    assert.ok(product.visible && product.position.distanceTo(release) < 1e-8);
    const wet = update(0.65, selected);
    assert.ok(wet.y < release.y);
    assert.ok(wet.distanceTo(product.position) < 1e-8);
    const absorbed = update(0.915);
    assert.ok(absorbed.y < -23 && absorbed.y < wet.y);
    update(1);
    assert.equal(product.visible, false);
    assert.ok(start.equals(update(0.1)));
    assert.equal(shown(), whole);
    assert.equal(f.hour, 12);
    for (const [h, fibre] of [
      [12, false],
      [4, true],
      [26, true],
    ] as const) {
      const missing = studyFor("gut", path, "meal")!;
      atSample(missing, colonAt(pulses, h, false, fibre));
      assert.ok(!missing.fuelStep && !missing.replay);
      update(0.68, missing);
      assert.equal(shown(), 0);
      assert.ok(!product.visible);
    }
  } finally {
    s.dispose();
  }
});
test("the cut follows the receiving colonocyte and clipped surfaces cannot intercept its organelles", () => {
  const d = studyFor("gut", "flora~flora!colon~~product", "meal")!;
  const frames = timeline("meal", 75),
    s = floraScene();
  atSample(d, colonAt(arrivals(frames), 12, false, true));
  const show = (t: number) => {
    s.update(frames[120], 0, 0, "", 1, t, false, d);
    s.group.updateMatrixWorld();
  };
  const organelles = s.group.children.filter((o) => ["mitochondria", "nucleus"].includes(o.name));
  try {
    show(0.976);
    const center = s.follow!.clone();
    const ray = (x: number, y: number) =>
      new T.Raycaster(new T.Vector3(center.x + x, center.y + y, 116), new T.Vector3(0, 0, -1));
    assert.ok(organelles.length >= 5 && organelles.every((o) => o.visible));
    assert.equal(s.pick(ray(0.39, 4.4)), "mitochondria");
    assert.equal(s.pick(ray(0, -4)), "nucleus");
    show(0.66);
    assert.ok(organelles.every((o) => !o.visible));
    assert.equal(s.pick(ray(0.39, 4.4)), "cells");
    show(0.976);
    assert.ok(s.follow!.distanceTo(center) < 1e-8);
    assert.equal(s.pick(ray(0, -4)), "nucleus");
  } finally {
    s.dispose();
  }
});
test("The mucus patch keeps microbes and secretory cells when the tagged substrate is absent", () => {
  const frames = timeline("meal", 75),
    pulses = arrivals(frames),
    s = floraScene();
  const onset = address("colon", "large", "lining"),
    d = studyFor("gut", address("flora", onset, "fuel"), "meal")!;
  assert.equal(d.parent, onset);
  const instances = (name: string) =>
    s.group.children.filter((c) => c.name === name && c instanceof T.InstancedMesh) as T.InstancedMesh[];
  const amount = (name: string) => instances(name).reduce((a, m) => a + m.count, 0);
  function show(time: number, fibre = true) {
    atSample(d, colonAt(pulses, time, false, fibre));
    s.update(frames[48], 0, 0, d.target, 1, 1.2, false, d);
    assert.ok(amount("goblet") > 0 && amount("cells") > 0);
    const matrix = new T.Matrix4();
    for (const m of instances("flora"))
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, matrix);
        assert.ok(matrix.elements[13] >= 7.9);
      }
    const strands = s.group.children.filter(
      (c) => c.name === "fibre" && c instanceof T.Mesh && !(c instanceof T.InstancedMesh),
    );
    assert.ok(strands.length > 0 && strands.every((m) => m.visible === d.colon!.fibre > 0));
    return [amount("flora"), amount("fuel"), amount("fibre")];
  }
  const sample = show(6),
    later = show(21);
  assert.ok(sample[1] > later[1] && later[1] > 0 && sample[2] > later[2]);
  for (const now of [show(6, false), show(4), show(26)]) assert.deepEqual(now, [sample[0], 0, 0]);
  assert.deepEqual(show(6), sample);
  s.dispose();
});
import { reflexAt, fromDisplay, toDisplay, startMs, endMs } from "../../app/simulation/stretchReflex";
import { spinalScene } from "../../app/body/spinal";
test("The sensory limb still fires with the motor relay off. Activation precedes motion.", () => {
  const resting = reflexAt(startMs, true).knee;
  for (let ms = startMs; ms <= endMs; ms += 0.5) {
    const on = reflexAt(ms, true),
      off = reflexAt(ms, false);
    assert.ok(Math.abs(fromDisplay(toDisplay(ms)) - ms) < 1e-5);
    assert.equal(off.stretch, on.stretch);
    assert.equal(off.sensory, on.sensory);
    assert.equal(off.motor + off.muscle, 0);
    assert.equal(off.knee.flexion, resting.flexion);
    if (ms <= 118) assert.equal(on.knee.flexion, resting.flexion);
    assert.equal(on.knee.cuff, 0);
  }
  assert.ok(reflexAt(1, true).stretch > 0.9);
  assert.equal(reflexAt(5, true).motor, 0);
  assert.ok(reflexAt(13, true).motor > 0);
  assert.equal(reflexAt(16, true).muscle, 0);
  assert.ok(reflexAt(48, true).muscle > 0.8);
  assert.equal(reflexAt(242, true).knee.flexion, 58);
  assert.deepEqual(reflexAt(endMs, true).knee, resting);
});
test("Switching off the relay preserves the visible afferent signal and eliminates shortening", () => {
  const s = spinalScene(),
    frame = timeline("run", 60)[48];
  const original = address("joint", "FJ1433", "meniscus");
  const d = studyFor("muscle", address("spinal", original, "motor"), "run")!;
  assert.equal(d.parent, original);
  const m = s.group.getObjectByName("fibre") as T.InstancedMesh;
  const sense = s.group.getObjectByName("sensory") as T.Mesh;
  function read(ms: number, relay = true) {
    d.reflex = reflexAt(ms, relay);
    s.update(frame, 0, 0, "", 1, 0, false, d);
    return {
      fibre: m.instanceMatrix.array.slice(0, 16),
      nerve: sense.geometry.getAttribute("color").array.slice(),
    };
  }
  const still = read(-40);
  assert.notDeepEqual(still.nerve, read(4).nerve);
  assert.deepEqual(read(5), read(5, false));
  assert.notDeepEqual(read(48).fibre, still.fibre);
  assert.deepEqual(read(48, false).fibre, still.fibre);
  assert.deepEqual(read(540), still);
  s.dispose();
});
test("Every Explore example opens a real scene and each in-place destination works for that experiment", () => {
  assert.ok(destinations.length > 24);
  assert.equal(new Set(destinations.map((d) => d.title)).size, destinations.length);
  for (const d of destinations) {
    const url = new URL(sampleFor(d).href, "http://localhost");
    const query = url.searchParams,
      { id, dose, index } = settings(query);
    assert.equal(dose, Number(query.get("dose")));
    assert.equal(index, Number(query.get("t")));
    if (query.has("compare")) assert.equal(parseTrial(id, query), query.get("compare"), d.title);
    if (d.view[0] === "#") {
      assert.equal(url.pathname, "/pulse/");
      assert.equal(url.hash, d.view);
      continue;
    }
    assert.equal(query.get("organ"), d.region);
    assert.equal(query.get("view"), d.view);
    if (d.view === "inside" || d.view === "bronchi") continue;
    if (d.view === "delivery" || d.view === "activity") {
      assert.ok(d.region === "vessels" || (d.view === "activity" && d.region === "heart"));
      continue;
    }
    assert.equal(studyFor(d.region, d.view, id, query.has("food"))?.kind, d.view.split("~")[0], d.title);
    for (const experiment of ids)
      if (available(d, experiment))
        assert.equal(
          studyFor(d.region, d.view, experiment)?.kind,
          d.view.split("~")[0],
          d.title + " " + experiment,
        );
  }
  assert.equal(findScenes("red cell", null)[0].preset, "blood");
  assert.equal(findScenes("kick", null).length, 2);
  assert.ok(findScenes("fibRE", null, "meal").some((d) => d.view === "flora~colon"));
  assert.deepEqual(
    findScenes("microbes", null, "drink").map((d) => d.region),
    ["stomach"],
  );
  assert.equal(findScenes("scan", null, "run").length, 0);
});

import { pupilAt, restingDiameter, lightOn, lightOff, endOfPulse } from "../../app/simulation/lightResponse";
import { eyeScene } from "../../app/body/eyes";
test("Illuminating either eye drives both pupils with a delay. Input and motor interruptions have different signatures", () => {
  for (const lit of ["right", "left"] as const) {
    for (const block of ["none", "input", "return"] as const) {
      const at = (time: number) => pupilAt(time, lit, block);
      assert.equal(at(lightOn - 1).lamp, false);
      const start = at(lightOn);
      assert.equal(start[lit].lit, true);
      assert.equal(start.right.lit, start.left.lit === false);
      const both = lit === "left" || block !== "input";
      assert.equal(at(lightOn + 100).midbrain, both);
      for (const eye of ["left", "right"] as const) {
        const works = both && (eye === "left" || block !== "return");
        assert.equal(at(lightOn + 160)[eye].motor, works);
        assert.equal(at(lightOn + 220)[eye].diameter, restingDiameter);
        assert.equal(at(lightOff - 1)[eye].opening, works ? 0.25 : 1);
        assert.equal(at(lightOff)[eye].lit, false);
        assert.equal(at(endOfPulse)[eye].diameter, restingDiameter);
      }
    }
  }
});
test("The right iris actually changes aperture while the sclera and iris root stay fixed", () => {
  const s = eyeScene();
  const d = studyFor("brain", "eyes", "run")!;
  const iris = s.group.getObjectsByProperty("name", "iris").at(-1) as T.Mesh;
  const p = iris.geometry.getAttribute("position");
  const inspect = (time: number, stop: "none" | "input" | "return") => {
    d.light = pupilAt(time, "right", stop);
    s.update({} as Parameters<typeof s.update>[0], 0, 0, "", 1, 0, false, d);
    let low = 999,
      high = 0;
    for (let i = 0; i < p.count; i++) {
      const r = Math.hypot(p.getX(i), p.getY(i));
      low = Math.min(low, r);
      high = Math.max(high, r);
    }
    assert.ok(Math.abs(low * 2 - d.light.right.diameter) < 1e-5);
    assert.ok(Math.abs(high - 6.88) < 1e-5);
    s.group.updateMatrixWorld(true);
    const ray = new T.Raycaster(new T.Vector3(-29.75 + 1.8, 0, 90), new T.Vector3(0, 0, -1));
    return s.pick(ray);
  };
  assert.equal(inspect(0, "none"), "pupil");
  assert.equal(inspect(1500, "none"), "iris");
  assert.equal(inspect(1500, "return"), "pupil");
  assert.equal(inspect(1500, "input"), "pupil");
  s.dispose();
});
import { focusAt, lensX, corneaX, pupilX, retinaX, nearPower, farPower } from "../../app/simulation/focus";
import { opticalScene } from "../../app/body/optics";
test("Lens and target independently determine retinal blur, and the light bundle fits the pupil", () => {
  assert.ok(nearPower > farPower);
  for (const diameter of [2.7, 5.4]) {
    for (const near of [false, true]) {
      let last = Infinity;
      for (let j = 0; j <= 100; j++) {
        const v = focusAt(near, near ? j : 100 - j, diameter);
        assert.ok(Math.abs(v.height(pupilX) - diameter / 2) < 0.0001);
        assert.ok(Math.abs(v.height(lensX - 0.0001) - v.height(lensX + 0.0001)) < 0.0002);
        assert.ok(Math.abs(v.height(corneaX - 0.0001) - v.height(corneaX + 0.0001)) < 0.0002);
        assert.ok(v.blur < last);
        last = v.blur;
        if (j === 100) {
          assert.ok(v.blur < 0.00001);
          assert.ok(Math.abs(v.focus - retinaX) < 0.00001);
        } else assert.ok(near ? v.focus > retinaX : v.focus < retinaX);
      }
    }
  }
  assert.equal(focusAt(true, 0, 5.4).blur, 2 * focusAt(true, 0, 2.7).blur);
});
test("Opening the globe exposes its interior and accommodation thickens the visible lens", () => {
  const scene = opticalScene(),
    view = studyFor("brain", "focus", "run")!;
  const lens = scene.group.getObjectsByProperty("name", "lens") as T.Mesh[];
  function sample(percentage: number, cut: number) {
    view.optics = focusAt(true, percentage, 5.4);
    scene.update({} as Parameters<typeof scene.update>[0], 0, 0, "", cut, 0, false, view);
    scene.group.updateMatrixWorld(true);
    const volume = new T.Box3();
    for (const side of lens) {
      side.geometry.computeBoundingBox();
      volume.union(side.geometry.boundingBox!);
    }
    const picked = scene.pick(new T.Raycaster(new T.Vector3(lensX - 0.4, 0.2, 60), new T.Vector3(0, 0, -1)));
    return { width: volume.getSize(new T.Vector3()).x, picked };
  }
  assert.equal(sample(0, 0).picked, "shell");
  const flat = sample(0, 1),
    thick = sample(100, 1);
  assert.equal(flat.picked, "lens");
  assert.equal(thick.picked, "lens");
  assert.ok(Math.abs(thick.width - flat.width - 0.74) < 0.001);
  scene.dispose();
});
import { hearAt, pitches, fromBase, tunedTo, placeHz, readSite } from "../../app/simulation/hearing";
import { earScene } from "../../app/body/ear";
test("Moving up in pitch shifts the active region toward the basal end", () => {
  let previous = 1;
  for (const pitch of pitches) {
    const f = hearAt(pitch, 0.25, true);
    assert.ok(f.peak < previous && f.peak > 0);
    assert.ok(Math.abs(tunedTo(fromBase(pitch)) - pitch) < 1e-6);
    assert.equal(f.response(f.peak), 1);
    previous = f.peak;
  }
  const f = hearAt(250, 0.25, true),
    disconnected = hearAt(250, 0.25, false);
  assert.ok(f.response(fromBase(4000)) < 0.01);
  assert.equal(f.drive, disconnected.drive);
  assert.equal(disconnected.piston, 0);
  for (let i = 0; i < 101; i++) {
    assert.equal(disconnected.response(i / 100), 0);
    assert.ok(Math.abs(disconnected.displacement(i / 100)) === 0);
  }
});
test("The end of the anvil carries the stirrup only with a continuous chain", () => {
  const s = earScene(false),
    d = studyFor("brain", "ear", "run")!;
  const bone = (key: string) => s.group.getObjectByName(key) as T.Mesh;
  const joint = new T.Vector3(-0.12, -0.24, 0.13);
  function pose(p: number, linked: boolean) {
    d.ear = hearAt(500, p, linked);
    s.update({} as Parameters<typeof s.update>[0], 0, 0, "", 1, 0, false, d);
    s.group.updateMatrixWorld(true);
    const anvil = joint.clone().applyMatrix4(bone("incus").matrixWorld);
    const stirrup = bone("stapes"),
      points = stirrup.geometry.getAttribute("position");
    let distance = Infinity;
    for (let i = 0; i < points.count; i++) {
      const v = new T.Vector3().fromBufferAttribute(points, i).applyMatrix4(stirrup.matrixWorld);
      distance = Math.min(distance, v.distanceTo(anvil));
    }
    assert.ok(linked ? distance < 0.14 : distance > 0.5);
    return { anvil, stirrup: stirrup.position.clone() };
  }
  const a = pose(0.25, true),
    b = pose(0.75, true),
    c = pose(0.25, false),
    e = pose(0.75, false);
  assert.deepEqual(a.anvil, c.anvil);
  assert.deepEqual(e.anvil, b.anvil);
  assert.ok(a.stirrup.distanceTo(b.stirrup) > 0.6);
  assert.deepEqual(c.stirrup, e.stirrup);
  s.dispose();
});
import { cochlearDuct } from "../../app/body/cochlearDuct";
test("One cochlear section keeps the fluid and cells on their floor when release stops", () => {
  const s = cochlearDuct(),
    d = studyFor("brain", "cochlear-duct~cochlea!ear!partition", "run")!;
  const mesh = (id: string) =>
    s.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const mid = mesh("partition").geometry.attributes.position;
  function pose(deg: number, linked = true, release = true) {
    d.ear = hearAt(500, deg / 360, linked, 500, release);
    s.update({} as Parameters<typeof s.update>[0], 0, 0, "", 1, 0, false, d);
    s.group.updateMatrixWorld(true);
    let floor = Infinity;
    for (let i = 0; i < mid.count; i++) {
      if (mid.getX(i) > 4 && mid.getX(i) < 15 && mid.getZ(i) > -2) floor = Math.min(floor, mid.getY(i));
    }
    const liquid = mesh("duct").geometry.attributes.position;
    let low = Infinity;
    for (let i = 0; i < liquid.count; i++) {
      const x = liquid.getX(i);
      if (x > 4 && x < 15 && liquid.getZ(i) > -2) low = Math.min(low, liquid.getY(i));
    }
    assert.ok(Math.abs(low - floor) < 0.13);
    return {
      floor,
      y: mesh("inner").getWorldPosition(new T.Vector3()).y,
      glow: mesh("nerve").material.emissive.g,
    };
  }
  const rise = pose(237),
    fall = pose(57),
    out = pose(147);
  assert.ok(rise.floor - fall.floor > 19);
  assert.ok(Math.abs(rise.y - fall.y - (rise.floor - fall.floor)) < 0.01);
  assert.ok(out.glow > 0.7);
  for (const [x, y, id] of [
    [10, 0, "organ"],
    [106, 27, "stria"],
    [-80, -6, "nerve"],
    [11, 65, "vestibuli"],
    [51, 27, "duct"],
    [11, -59, "tympani"],
    [53, -21, "partition"],
    [10, 20, "gel"],
  ] as const) {
    assert.equal(s.pick(new T.Raycaster(new T.Vector3(x, y, 120), new T.Vector3(0, 0, -1))), id);
  }
  assert.deepEqual(pose(147, true, false), { ...out, glow: 0 });
  assert.deepEqual(pose(57, false), pose(237, false));
  s.dispose();
});
test("The visible partition is pickable and its moving crest shifts with frequency", () => {
  const s = earScene(true),
    d = studyFor("brain", "cochlea~ear", "run")!;
  const m = s.group.getObjectByName("partition") as T.Mesh;
  const { position, color, uv } = m.geometry.attributes;
  function sample(hz: number, linked: boolean) {
    d.ear = hearAt(hz, 0.25, linked);
    s.update({} as Parameters<typeof s.update>[0], 0, 0, "", 1, 0, false, d);
    s.group.updateMatrixWorld(true);
    let light = -Infinity,
      peak = 0;
    for (let i = 0; i < color.count; i++) {
      assert.ok(Number.isFinite(position.getX(i) + position.getY(i) + position.getZ(i)));
      if (color.getY(i) > light) {
        light = color.getY(i);
        peak = i;
      }
    }
    const location = new T.Vector3().fromBufferAttribute(position, peak);
    assert.equal(
      s.pick(new T.Raycaster(location.clone().add(new T.Vector3(0, 0, 50)), new T.Vector3(0, 0, -1))),
      "partition",
    );
    return { light, place: uv.getX(peak) };
  }
  const low = sample(250, true),
    high = sample(4000, true),
    quiet = sample(4000, false);
  assert.ok(low.place - high.place > 0.33);
  assert.ok(Math.min(low.light, high.light) > quiet.light * 3);
  for (const hz of [20, 137, 859, 3067, 12672, 20000]) {
    assert.equal(placeHz(fromBase(hz)), hz);
    assert.equal(readSite(String(hz)), hz);
  }
  for (const bad of [null, "", "-250", "1.2", "21000", "Infinity"]) assert.equal(readSite(bad), undefined);
  const select = studyFor("brain", "cochlea~ear~partition", "run")!;
  select.earPinned = true;
  const track = (pitch: number, phase: number, linked = true) => {
    select.ear = hearAt(pitch, phase, linked, 3067);
    s.update({} as Parameters<typeof s.update>[0], 0, 0, "partition", 1, 0, false, select);
    s.group.updateMatrixWorld(true);
    const pin = s.group.getObjectsByProperty("name", "partition")[1] as T.Mesh;
    assert.ok(pin.visible);
    const tip = pin.geometry.getAttribute("position");
    return new T.Vector3().fromBufferAttribute(tip, (tip.count - 1) / 2);
  };
  const start = track(500, 0),
    middle = track(500, 0.5),
    off = track(4000, 0.5, false);
  const weak = hearAt(500, 0, true, 3067);
  // Even an off-peak place can move slightly. The marker rides that
  // local displacement, returning to the same centre across phases.
  assert.ok(Math.abs(off.distanceTo(start) - 0.69 * Math.abs(weak.displacement(weak.site))) < 0.00001);
  assert.ok(start.clone().lerp(middle, 0.5).distanceTo(off) < 0.00001);
  assert.ok(track(4000, 0).distanceTo(track(4000, 0.5)) > 4 * start.distanceTo(middle));
  track(4000, 0.5, false);
  assert.equal(
    s.pick(new T.Raycaster(off.clone().add(new T.Vector3(0, 0, 40)), new T.Vector3(0, 0, -1))),
    "partition",
  );
  s.dispose();
});

import { organOfCorti } from "../../app/body/organOfCorti";
test("An observer stays put as the cochlear peak moves. Channels, release and drive can separate.", () => {
  const f = hearAt(500, 147 / 360, true),
    g = hearAt(500, 327 / 360, true),
    quiet = hearAt(4000, 147 / 360, true, 500);
  assert.equal(quiet.site, f.peak);
  assert.ok(quiet.hair.envelope < 0.001);
  assert.ok(f.hair.bend > 0.995 && g.hair.bend < -0.995);
  assert.ok(f.hair.gates > 0.9 && g.hair.gates < 0.01);
  assert.ok(f.hair.output > 0.9 && g.hair.output < 0.001);
  for (const hz of pitches) {
    const a = hearAt(hz, 0, true);
    const b = hearAt(hz, 1, true);
    assert.ok(Math.abs(a.hair.output - b.hair.output) < 1e-6);
    const up = hearAt(hz, a.openAngle / 360, true, hz, false);
    assert.equal(up.hair.output, 0);
    assert.ok(up.hair.calcium > 0.2);
    const broken = hearAt(hz, a.openAngle / 360, false);
    assert.equal(broken.hair.envelope, 0);
    assert.ok(broken.hair.output < 1e-12);
  }
  const high = hearAt(4000, 180 / 360, true);
  assert.ok(high.hair.gates > 0.9);
  assert.ok(high.hair.output < f.hair.output);
});
test("Bending uses the selected wave. Blocking release empties the cleft while the tips stay bent.", () => {
  const s = organOfCorti(),
    d = studyFor("brain", "hair~cochlea!ear", "run")!;
  const tips = s.group
    .getObjectsByProperty("name", "bundle")
    .find((m) => m instanceof T.InstancedMesh) as T.InstancedMesh;
  const contents = s.group.getObjectsByProperty("name", "ribbon").at(-1) as T.InstancedMesh;
  function pose(phase: number, release = true) {
    d.ear = hearAt(500, phase / 360, true, 500, release);
    s.update({} as Parameters<typeof s.update>[0], 0, 0, "", 1, 0, false, d);
    s.group.updateMatrixWorld(true);
    const w = new T.Matrix4();
    tips.getMatrixAt(0, w);
    const top = new T.Vector3(0, 0.9, 0).applyMatrix4(w).applyMatrix4(tips.matrixWorld);
    const p = new T.Vector3().applyMatrix4(w).applyMatrix4(tips.matrixWorld);
    assert.equal(
      s.pick(new T.Raycaster(top.clone().add(new T.Vector3(0, 0, 30)), new T.Vector3(0, 0, -1))),
      "bundle",
    );
    return { p, top, count: contents.count };
  }
  const open = pose(147),
    off = pose(147, false),
    rest = pose(327);
  assert.ok(open.count > 20 && off.count === 0 && rest.count === 0);
  assert.deepEqual(open.top, off.top);
  assert.ok(open.top.x > open.p.x && rest.top.x < rest.p.x);
  s.dispose();
});
import {
  recruitment,
  membraneProfile,
  deliverySeconds,
  vesicleRadius,
  sampleStage,
  windowStep,
  crossingStops,
  crossingStage,
  sugarTravel,
  glucoseSamples,
} from "../../app/body/recruitment";
import { uptakeScene } from "../../app/body/uptake";
import traces from "../../app/body/muscleProteins.json" with { type: "json" };

test("A surface patch expands through a smooth neck without changing the vesicle wall area", () => {
  const meal = timeline("meal", 75)[120];
  for (const phase of [0, 0.28, 0.47, 0.54, 0.62, 0.77, 0.82, 1]) {
    const m = membraneProfile(recruitment(meal, phase));
    let area = 0;
    for (let i = 0; i < 512; i++) {
      const a = m.cap(i / 512),
        b = m.cap((i + 1) / 512);
      area += Math.PI * (a.r + b.r) * Math.hypot(b.y - a.y, b.r - a.r);
    }
    assert.ok(Math.abs(area / (4 * Math.PI * vesicleRadius ** 2) - 1) < 0.0001);
    if (!m.opened) {
      assert.equal(m.edge, 0);
      continue;
    }
    const rim = m.cap(1),
      start = m.neck(0),
      end = m.neck(1);
    assert.ok(Math.hypot(rim.r - start.r, rim.y - start.y, rim.theta - start.theta) < 1e-8);
    assert.deepEqual(end, { r: m.edge, y: 0, theta: 0 });
  }
});
test("In muscle, blood and the fibre are separated by an inspectable capillary lining", async () => {
  const { arrivalScene } = await import("../../app/body/insulinArrival");
  const { arrivalSteps } = await import("../../app/body/insulinArrivalStudy");
  const { insulinWindows } = await import("../../app/body/mealWindows");
  const frame = timeline("meal", 75, false, null, "mixed");
  const view = "insulin-arrival~reserve!inside";
  const d = studyFor("muscle", view, "meal", true)!;
  assert.equal(studyFor("muscle", view, "run"), null);
  assert.equal(insulinWindows(undefined, "aortic")[1].kind, d.kind);
  assert.equal(d.parent, "reserve~inside");
  assert.deepEqual(stepsOf(d), arrivalSteps);
  const held = studyFor("muscle", targetAddress(d, "lining"), "meal", true)!;
  assert.equal(held.target, "lining");
  const binding = studyFor("muscle", address("uptake", targetAddress(d, "lining")), "meal", true)!;
  assert.equal(binding.parent, targetAddress(d, "lining"));
  const room = arrivalScene(),
    g = room.group;
  const insulin = g.children.find((c) => c.name === "insulin") as T.Mesh<T.BufferGeometry, T.Material>;
  const stream = g.children.filter(
    (c): c is T.InstancedMesh => c instanceof T.InstancedMesh && c.name === "blood",
  );
  const background = stream.find((c) => c.geometry === insulin.geometry)!;
  const red = stream.find((c) => c.geometry.type === "LatheGeometry")!;
  function show(t: number, target = "", f = frame[48]) {
    room.update(f, 0, 0, target, 1, t, false, d);
    g.updateMatrixWorld(true);
    const centre = room.follow!.clone();
    assert.ok(centre.distanceTo(insulin.getWorldPosition(new T.Vector3())) < 0.0001);
    const eye = centre.clone();
    eye.z += 70;
    return room.pick(new T.Raycaster(eye, new T.Vector3(0, 0, -1)));
  }
  try {
    const [inBlood, edge, wall, fluid, end] = arrivalSteps.map((s) => s.at);
    assert.equal(show(inBlood), "insulin");
    const start = insulin.position.clone(),
      m = new T.Matrix4();
    red.getMatrixAt(5, m);
    const count = background.count;
    assert.equal(show(edge), "insulin");
    assert.equal(show(wall), "lining");
    assert.equal(show(fluid), "insulin");
    const pos = room.follow!.clone();
    show(fluid, "lining");
    assert.ok(room.follow!.equals(pos) && insulin.material.opacity === 1);
    assert.ok((red.material as T.Material).opacity < 0.25);
    show(end);
    assert.ok(start.y - insulin.position.y > 19 && insulin.position.y > 24);
    assert.equal(show(inBlood), "insulin");
    assert.ok(start.equals(insulin.position));
    const rewind = new T.Matrix4();
    red.getMatrixAt(5, rewind);
    assert.ok(rewind.equals(m));
    show(inBlood, "", frame[0]);
    assert.ok(background.count > 0 && background.count < count);
    show(inBlood, "", { ...frame[0], insulin: 0 });
    assert.ok(!insulin.visible && background.count === 0);
  } finally {
    room.dispose();
  }
});
test("At the muscle stop, insulin binding and glucose uptake share a clock and keep distinct subjects", async () => {
  const { insulinWindows } = await import("../../app/body/mealWindows");
  const { signalIndex, signalProgress } = await import("../../app/body/InsulinJourney");
  const { membraneSteps } = await import("../../app/body/recruitment");
  const meal = timeline("meal", 75, false, null, "mixed");
  const f = meal[48];
  const [left, right] = insulinWindows(undefined, undefined, "action", f);
  assert.equal(left.key, "muscle-receptor");
  assert.equal(right.key, "muscle");
  assert.equal(left.kind, "uptake");
  assert.equal(right.kind, "uptake");
  assert.deepEqual(left.point, right.point);
  assert.equal(insulinWindows(undefined, undefined, "response", f)[0].kind, "islet");
  const room = uptakeScene(),
    g = room.group;
  const part = (id: string) => g.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.Material>;
  const show = (at: number, site: string) => {
    const phase = signalProgress(signalIndex(at), at);
    room.update(f, 0, 0, site, 1, phase * deliverySeconds);
    return membraneSteps(f, phase);
  };
  try {
    assert.deepEqual(show(819, "pair-receptor"), ["Insulin binds", "Waiting"]);
    const insulin = part("insulin");
    const start = insulin.position.clone();
    assert.ok(insulin.visible);
    assert.equal(insulin.material.opacity, 1);
    assert.equal(part("receptor").material.opacity, 1);
    assert.ok(part("carrier").material.opacity < 0.2);
    assert.deepEqual(show(834, "pair-receptor"), ["Signal inside", "Waiting"]);
    assert.ok(start.distanceTo(insulin.position) > 4);
    assert.deepEqual(show(854, "pair-carrier"), ["Insulin bound", "Sac rises"]);
    assert.ok(insulin.material.opacity < 0.2 && part("receptor").material.opacity < 0.2);
    assert.equal(part("carrier").material.opacity, 1);
    assert.equal(part("glucose").material.opacity, 1);
    assert.deepEqual(show(901, ""), ["Insulin bound", "Sugar crosses"]);
    assert.equal(insulin.material.opacity, 1);
    show(819, "pair-receptor");
    assert.ok(start.equals(insulin.position));
    assert.deepEqual(membraneSteps(meal[0], 0.95), ["At rest", "No extra carriers"]);
    assert.deepEqual(membraneSteps({ ...f, taggedMuscle: 0 }, 0.95), ["Insulin bound", "Carriers added"]);
  } finally {
    room.dispose();
  }
});
test("Insulin stays outside as GLUT4 enters the membrane and sugar passes inside", () => {
  const a = timeline("meal", 75),
    weak = timeline("meal", 75, false, "sensitivity")[120],
    f = a[120];
  assert.ok(weak.insulin > f.insulin && weak.muscleChange < f.muscleChange && weak.mealMuscle < f.mealMuscle);
  assert.ok(recruitment(f, 0.9).recruited > recruitment(weak, 0.9).recruited);
  assert.equal(recruitment(a[0], 1).recruited, 0);
  assert.equal(recruitment({ ...f, taggedArterial: 0 }, 1).sugar, false);
  assert.equal(windowStep(a[0], 0.92), "At rest");
  assert.equal(windowStep(f, 0.93), "Sugar crosses");
  for (const missing of [{ taggedArterial: 0 }, { taggedMuscle: 0 }, { muscleChange: 0 }]) {
    const noTransfer = { ...f, ...missing };
    assert.equal(sampleStage(noTransfer, 0.93, ""), "Carriers ready");
    assert.equal(windowStep(noTransfer, 0.93), "Carriers ready");
    assert.equal(sampleStage(noTransfer, 0.93, "ring-1"), "No sample");
  }
  assert.equal(traces.glut[0].trace.length, 464);
  assert.equal(traces.kinase[0].trace.length, 303);
  const scene = uptakeScene();
  const parts = (name: string) => scene.group.children.filter((m) => m.visible && m.name === name);
  const seek = (t: number, frame = f) => {
    scene.update(frame, 0, 0, "", 1, t * deliverySeconds);
    scene.group.updateMatrixWorld();
  };
  seek(0.16);
  assert.ok(parts("carrier").some((m) => m.position.y < -20));
  assert.ok(parts("glucose").every((m) => m.position.y > 1));
  seek(0.61);
  assert.ok(parts("insulin").every((m) => new T.Box3().setFromObject(m).min.y > 1.6));
  seek(1);
  assert.ok(parts("carrier").every((m) => Math.abs(m.position.y) < 0.001));
  const inside = () => parts("glucose").filter((m) => m.position.y < -3).length;
  assert.equal(inside(), 1 + recruitment(f, 1).recruited);
  const supply = parts("glucose").length;
  assert.equal(supply, glucoseSamples.length + 1);
  const count = parts("carrier").length;
  const first = parts("carrier")[0];
  assert.equal(
    scene.pick(new T.Raycaster(first.position.clone().add(new T.Vector3(0, 0, 31)), new T.Vector3(0, 0, -1))),
    "ring-1",
  );
  seek(1, weak);
  assert.equal(parts("glucose").length, supply);
  assert.equal(inside(), 1 + recruitment(weak, 1).recruited);
  assert.ok(parts("carrier").length < count);
  seek(1, a[0]);
  assert.equal(parts("insulin").length, 0);
  assert.equal(parts("carrier").length, 3);
  assert.equal(parts("glucose").length, 1);
  scene.dispose();
});

test("An insulin signal begins inside muscle and the Rab example follows the vesicle", () => {
  assert.deepEqual(
    traces.akt.map((p) => p.trace.length),
    [304, 14],
  );
  assert.equal(traces.tbc[0].trace.length, 297);
  assert.equal(traces.rab[0].trace.length, 171);
  const meals = timeline("meal", 75, false, null, "mixed"),
    cell = uptakeScene();
  const parts = ["akt", "tbc", "rab"].map(
    (id) => cell.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
  );
  const [akt, tbc, rab] = parts;
  const show = (u: number, target = "", f = meals[120]) => {
    cell.update(f, 0, 0, target, 1, u * deliverySeconds);
    cell.group.updateMatrixWorld(true);
    return parts.map((m) => m.position.clone());
  };
  try {
    const initial = show(0),
      bound = show(0.16);
    assert.ok(bound[0].y > initial[0].y + 6);
    assert.deepEqual(bound.slice(1), initial.slice(1));
    const signal = show(0.2);
    assert.ok(signal[0].distanceTo(signal[1]) < bound[0].distanceTo(bound[1]));
    const resting = show(0.2, "", meals[0]);
    assert.deepEqual(resting, initial);
    assert.equal(sampleStage(meals[0], 0.2, "signal"), "At rest");
    const moved = show(0.24);
    assert.ok(moved[1].distanceTo(moved[2]) > signal[1].distanceTo(signal[2]) + 2);
    assert.ok(rab.material.emissiveIntensity > 0.54);
    const eye = new T.Vector3(0, -8.4, 157.281);
    for (const stage of [0.12, 0.16, 0.2, 0.24, 0.38, 0.51, 0.7, 0.89, 1]) {
      show(stage);
      for (const m of parts) {
        assert.ok(new T.Box3().setFromObject(m, true).max.y < -1.6);
        assert.equal(cell.pick(new T.Raycaster(eye, m.position.clone().sub(eye).normalize())), m.name);
      }
    }
    assert.ok(rab.position.y > initial[2].y + 18);
    assert.deepEqual(show(0.2, "signal"), signal);
    assert.ok(parts.every((m) => m.material.opacity > 0.9));
    assert.deepEqual(show(0.2, "tbc"), signal);
    assert.ok(akt.material.opacity < 0.2 && tbc.material.opacity > 0.9 && rab.material.opacity < 0.2);
    for (const p of parts) {
      const d = studyFor("muscle", address("uptake", "reserve", p.name), "meal")!;
      assert.equal(d.targetGroup, "signal");
      assert.equal(d.target, p.name);
    }
    assert.deepEqual(show(1, "", meals[0]), initial);
  } finally {
    cell.dispose();
  }
});
test("One ring honors the chosen site and only proposes differences supported by both samples", () => {
  const ordinary = timeline("meal", 75)[120],
    weak = timeline("meal", 75, false, "sensitivity")[120];
  assert.equal(pairedRing(ordinary, weak)?.id, "ring-6");
  assert.equal(pairedRing(weak, ordinary)?.id, "ring-6");
  assert.equal(pairedRing(ordinary, weak, matchTissue("uptake.ring-2", true))?.id, "ring-2");
  assert.equal(pairedRing(ordinary, ordinary)?.id, "ring-1");
  assert.equal(pairedRing(ordinary, { ...weak, taggedArterial: 0 }), undefined);
  assert.equal(pairedRing({ ...ordinary, muscleChange: 0 }, weak), undefined);
});
import { mealSite, sugarPosition as muscleSugar } from "../../app/body/SugarOverview";
test("The muscle windows keep a chosen site across time, including absent and shared responses", () => {
  const ref = timeline("meal", 75),
    half = timeline("meal", 75, false, "sensitivity");
  const site = mealSite(ref[120], half[120], "");
  assert.equal(site.id, "ring-6");
  assert.equal(muscleSugar(ref[120], 0.76, site.id), "Sugar above");
  assert.equal(muscleSugar(ref[120], 1, site.id), "Sugar inside");
  assert.equal(muscleSugar(half[120], 1, site.id), "Sugar stays out");
  assert.equal(mealSite(ref[0], half[0], site.id), site);
  assert.equal(muscleSugar(ref[0], 1, site.id), "At this spot");
  const common = mealSite(ref[120], half[120], "ring-1");
  assert.equal(common.id, "ring-1");
  for (const f of [ref[120], half[120]]) assert.equal(muscleSugar(f, 1, common.id), "Sugar inside");
});
import { carrierStep } from "../../app/body/glutCycle";
test("The pocket closes on glucose before the carrier exposes it to the cell", () => {
  for (let j = 0; j <= 100; j++) {
    const s = carrierStep(j / 100);
    assert.equal(s.outside * s.inside, 0);
    assert.ok(Math.abs(s.outside + s.shut + s.inside - 1) < 1e-7);
    if (s.caught < 0.999) assert.equal(s.inside, 0);
    if (s.released > 0.02) assert.equal(s.outside, 0);
  }
  const s = uptakeScene(),
    meal = timeline("meal", 75)[120];
  const part = (name: string) =>
    s.group.children.find((o) => o.name === name && o.userData.sample === "ring-6") as T.Mesh;
  const channel = part("carrier"),
    sugar = part("glucose");
  const read = (t: number) => {
    s.update(meal, 0, 0, "ring-6", 1, t * deliverySeconds);
    // Check the actual ribbon at two pairs of opposing helix turns.
    // Each backbone sample spans three rows with eight vertices per row.
    const center = (i: number) => {
      const p = new T.Vector3();
      for (let j = 0; j < 7; j++) p.add(channel.getVertexPosition(i * 24 + j, new T.Vector3()));
      return p.multiplyScalar(1 / 7);
    };
    return {
      outer: center(28).distanceTo(center(296)),
      inner: center(130).distanceTo(center(383)),
      y: sugar.position.y,
    };
  };
  try {
    const out = read(0.81),
      bound = read(0.86),
      shut = read(0.88),
      inward = read(0.9),
      free = read(1);
    assert.ok(out.y > 6 && free.y < -6);
    assert.ok(
      Math.abs(shut.y) < 0.25 && Math.abs(bound.y - shut.y) < 0.01 && Math.abs(inward.y - shut.y) < 0.01,
    );
    assert.ok(out.outer > shut.outer + 0.6 && shut.outer > inward.outer + 0.4);
    assert.ok(inward.inner > shut.inner + 0.4 && shut.inner > out.inner + 0.12);
    assert.deepEqual(read(0.88), shut);
    assert.deepEqual(read(0.81), out);
    s.update(meal, 0, 0, "", 1, deliverySeconds * 0.82);
    assert.equal(sugar.material instanceof T.Material && sugar.material.depthTest, true);
    assert.equal(sugar.renderOrder, 0);
  } finally {
    s.dispose();
  }
});
test("Five stops follow the local arrival at each of the ten matched sites", () => {
  assert.deepEqual(crossingStops("membrane"), []);
  for (const { index, id } of glucoseSamples) {
    const stops = crossingStops(id);
    const [start, bind, shut, inward, result] = stops.map((p) => carrierStep(sugarTravel(index, p / 100)));
    assert.ok(stops[0] >= 76 && stops[4] <= 100);
    assert.ok(start.caught < 0.01);
    assert.ok(bind.caught > 0.88 && bind.outside > 0.65);
    assert.ok(shut.shut > 0.925);
    assert.ok(inward.inside > 0.96 && inward.released < 0.27);
    assert.ok(result.released > 0.999);
  }
});
test("Tracking the crossing keeps the selected glucose in the camera through release", () => {
  const f = { ...timeline("meal", 75)[120], action: 4 };
  const s = uptakeScene();
  try {
    const d = studyFor("muscle", address("uptake", "reserve", "ring-2"), "meal")!;
    for (const ring of glucoseSamples) {
      const site = ring.id;
      assert.deepEqual(
        crossingStops(site).map((t) => crossingStage(f, t / 100, ring)),
        ["Outside", "Binds", "Closed", "Opens", "Inside cell"],
      );
      const m = s.group.children.find((k) => k.userData.sample === site && k.name === "glucose")!;
      for (const action of [f.action, 1.1]) {
        for (let p = 76; p <= 100; p += 1) {
          s.update({ ...f, action }, 0, 0, d.target, 1, (p * deliverySeconds) / 100, false, {
            ...d,
            ridingGlucose: site,
          });
          // The closest tracking frame has 7.85 scene units of height on
          // each side. Leave room for the entire molecule, even at the rim.
          assert.ok(Math.abs(s.follow!.y - m.position.y) < 6);
          assert.ok(Math.abs(s.follow!.x - m.position.x) < 1);
        }
      }
    }
  } finally {
    s.dispose();
  }
});
test("Changing sensitivity keeps the same sample outside a site without GLUT4", () => {
  const ordinary = timeline("meal", 75)[120],
    weak = timeline("meal", 75, false, "sensitivity")[120];
  const s = uptakeScene();
  try {
    const read = (f: typeof ordinary, t: number, target = "ring-6") => {
      s.update(f, 0, 0, target, 1, t * deliverySeconds);
      s.group.updateMatrixWorld();
      const sample = (id: string, kind: string) =>
        s.group.children.find((k) => k.userData.sample === id && k.name === kind) as T.Mesh<
          T.BufferGeometry,
          T.Material
        >;
      return {
        sugar: sample("ring-6", "glucose"),
        gate: sample("ring-6", "carrier"),
        other: sample("ring-2", "glucose"),
      };
    };
    const d = studyFor("muscle", address("uptake", "reserve", "ring-6"), "meal")!;
    assert.equal(d.targetGroup, "glucose");
    assert.equal(d.title, "Glucose 6");
    assert.equal(studyFor("muscle", address("uptake", "reserve", "ring-11"), "meal")!.target, "");
    const before = read(ordinary, 0.76).sugar.position.clone();
    assert.deepEqual(read(weak, 0.76).sugar.position, before);
    const cross = read(ordinary, 0.88);
    assert.ok(cross.gate.visible && cross.gate.material.opacity < 0.8);
    assert.ok(Math.abs(cross.sugar.position.y) < 2);
    assert.equal(cross.sugar.material.opacity, 1);
    assert.ok(cross.other.material.opacity < 0.2);
    assert.equal(sampleStage(ordinary, 0.88, "ring-6"), "Crossing");
    const { sugar, gate } = read(ordinary, 1);
    assert.equal(sugar.position.x, gate.position.x);
    assert.equal(sugar.position.z, gate.position.z);
    assert.equal(gate.material.opacity, 1);
    assert.ok(sugar.position.y < -6);
    assert.equal(sampleStage(ordinary, 1, "ring-6"), "Inside cell");
    const landed = sugar.position.clone();
    read(weak, 1);
    assert.ok(!gate.visible && sugar.visible && sugar.position.y > 6);
    assert.equal(sugar.position.x, landed.x);
    assert.equal(sugar.position.z, landed.z);
    assert.equal(sampleStage(weak, 1, "ring-6"), "Stays outside");
    assert.equal(
      s.pick(new T.Raycaster(sugar.position.clone().add(new T.Vector3(0, 0, 40)), new T.Vector3(0, 0, -1))),
      "ring-6",
    );
    assert.deepEqual(read(ordinary, 1, "").sugar.position, landed);
    assert.equal(read(ordinary, 1, "").other.material.opacity, 1);
    assert.equal(read({ ...ordinary, taggedArterial: 0 }, 1).sugar.visible, false);
  } finally {
    s.dispose();
  }
});
test("Matrix, actin and stored meal glucose stay on their own side during a delivery", () => {
  const ordinary = timeline("meal", 75),
    weak = timeline("meal", 75, false, "sensitivity")[120];
  const scene = uptakeScene();
  try {
    const sample = (frame: typeof weak, at: number, target = "") => {
      scene.update(frame, 0, 0, target, 1, at * deliverySeconds);
      scene.group.updateMatrixWorld();
      const layers = scene.group.getObjectsByProperty("name", "glycogen") as T.InstancedMesh[];
      return layers.slice(2).reduce((n, m) => n + m.count, 0);
    };
    const units = sample(ordinary[120], 0.23);
    assert.equal(units, Math.ceil(ordinary[120].mealMuscle * unitsPerGram));
    assert.equal(sample(ordinary[120], 0.94), units);
    assert.ok(sample(weak, 0.94) < units);
    assert.equal(sample(ordinary[0], 0.94), 0);
    for (const layer of ["actin", "glycogen", "matrix"]) {
      const d = studyFor("muscle", address("uptake", "reserve", layer), "meal")!;
      assert.equal(d.target, layer);
      assert.equal(d.targetGroup, "membrane");
      assert.equal(sample(ordinary[120], 0.63, layer), units);
      const part = scene.group.getObjectByName(layer) as T.Mesh<T.BufferGeometry, T.Material>;
      const bounds = new T.Box3().setFromObject(part);
      assert.equal(part.material.opacity, 1);
      assert.ok(layer === "matrix" ? bounds.min.y > 1 : bounds.max.y < -1, layer);
      assert.ok(
        (scene.group.getObjectByName("receptor") as T.Mesh<T.BufferGeometry, T.Material>).material.opacity <
          0.2,
      );
    }
    sample(ordinary[120], 0.97);
    const filaments = scene.group.getObjectByName("actin") as T.InstancedMesh;
    assert.ok(filaments.count > 100 && filaments.count <= filaments.instanceMatrix.count);
    const receptor = scene.group.getObjectsByProperty("name", "insulin") as T.Mesh[];
    assert.ok(receptor.length > 0 && receptor.every((c) => new T.Box3().setFromObject(c).min.y > 1.6));
    const rings = scene.group.getObjectsByProperty("name", "glucose").filter((k) => k.visible);
    const taken = recruitment(ordinary[120], 0.97).recruited;
    assert.equal(rings.filter((k) => k.position.y < -1).length, 1 + taken);
    assert.equal(rings.filter((k) => k.position.y > 1).length, glucoseSamples.length - taken);
  } finally {
    scene.dispose();
  }
});
import { chamber, diameterFraction, regionAt } from "../../app/simulation/smallAirway";
import { bronchioleScene, lumen } from "../../app/body/bronchiole";
import { sweep, upstream, fleck, filmTravel, filmHeight } from "../../app/body/clearance";
import { brush, segments as hairLinks, tangents } from "../../app/body/ciliaryStroke";
test("Airway cilia flex below the film on return without shortening or slipping along the cell", () => {
  const angles = new Float32Array(hairLinks);
  function pose(t: number) {
    tangents(t, angles);
    let x = 0,
      y = 0;
    for (const a of angles) {
      x += Math.sin(a) / hairLinks;
      y += Math.cos(a) / hairLinks;
    }
    return { x, y };
  }
  assert.ok(pose(0).x > 0.45 && pose(0.37).x < -0.48);
  assert.ok(pose(0.18).y > 0.94 && pose(0.685).y < 0.61);
  assert.deepEqual(pose(0.19), pose(1.19));
  const scene = diorama(),
    tuft = brush(scene, (u, a, r, out) => out.set(u * 111, a * 20, -r));
  const mesh = scene.group.getObjectByName("cilia") as T.InstancedMesh;
  function measure(t: number) {
    tuft.move(t, Math.PI * 0.536, () => 20, true);
    assert.ok(mesh.count > hairLinks * 300);
    const values = [] as { start: T.Vector3; tip: T.Vector3; length: number }[];
    for (let k = 0; k < mesh.count; k += 443 * hairLinks) {
      const m = new T.Matrix4();
      let length = 0,
        base = new T.Vector3(),
        tip = new T.Vector3();
      for (let j = 0; j < hairLinks; j++) {
        mesh.getMatrixAt(k + j, m);
        const mid = new T.Vector3().setFromMatrixPosition(m);
        const y = new T.Vector3().setFromMatrixColumn(m, 1);
        const radius = new T.Vector3().setFromMatrixColumn(m, 0).length();
        y.setLength(y.length() - 0.85 * radius);
        const start = mid.clone().addScaledVector(y, -0.5);
        if (j) assert.ok(start.distanceTo(tip) < 0.00002);
        else base = start;
        tip = mid.addScaledVector(y, 0.5);
        length += y.length();
      }
      values.push({ start: base, tip, length });
    }
    return values;
  }
  try {
    const a = measure(0.24),
      b = measure(0.34);
    assert.ok(a.length === b.length);
    assert.ok(a.some((p, i) => p.tip.distanceTo(b[i].tip) > 0.8));
    for (let i = 0; i < a.length; i++) {
      assert.ok(a[i].start.distanceTo(b[i].start) < 0.00002);
      assert.ok(Math.abs(a[i].length - b[i].length) < 0.00002);
    }
  } finally {
    scene.dispose();
  }
});
test("One trapped fleck follows mucus toward the throat through both halves of a breath. Stopping cilia leaves the branch breathing", () => {
  const f = timeline("run", 60)[48],
    path = "bronchiole~activity!FJ2458~dust-33",
    unit = chamber(f.breaths, 40);
  const d = studyFor("lungs", path, "run")!;
  assert.equal(d.title, "Dust fleck 33");
  assert.equal(d.targetGroup, "mucus");
  assert.equal(studyFor("lungs", "bronchiole~activity!FJ2458~dust-999", "run")!.target, "");
  const still = studyFor("lungs", path + "~still", "run")!;
  assert.equal(targetAddress(still, "cilia"), "bronchiole~activity!FJ2458~cilia~still");
  assert.equal(targetAddress(still, "mucus"), "bronchiole~activity!FJ2458~~still");
  const arc = Math.PI * 0.536;
  for (let id = 1; id <= 84; id++) {
    const at = fleck(id, 0, arc);
    for (let i = 1; i <= 20; i++) {
      const travel = filmTravel(i / 20),
        next = fleck(id, travel, arc);
      assert.ok(Math.abs(at.u - next.u - travel / 6) < 1e-7);
      assert.equal(at.a, next.a);
      assert.ok(Math.abs(filmHeight(at.u, at.a, 0) - filmHeight(next.u, next.a, travel)) < 1e-7);
      assert.ok(travel > filmTravel((i - 1) / 20));
    }
  }
  const scene = bronchioleScene(),
    dust = scene.group.getObjectByName("mucus") as T.InstancedMesh;
  const render = (phase: number, stopped = false, riding = false) => {
    scene.update(
      f,
      0,
      0,
      d.target,
      1,
      0,
      false,
      { ...d, branch: unit, atLining: true, blocked: stopped, ridingDust: riding ? 33 : 0 },
      breathAt(f, phase),
    );
    scene.group.updateMatrixWorld();
    const matrix = new T.Matrix4();
    dust.getMatrixAt(32, matrix);
    const world = new T.Vector3().setFromMatrixPosition(matrix).applyMatrix4(dust.matrixWorld);
    const cilia = scene.group.getObjectByName("cilia") as T.InstancedMesh;
    cilia.getMatrixAt(7, matrix);
    const volume = new T.Box3()
      .setFromObject(scene.group.getObjectByName("sacs")!)
      .getSize(new T.Vector3())
      .length();
    return { world, brush: matrix.elements, volume };
  };
  const start = render(0.04),
    end = render(0.81),
    a = render(0.04, true),
    b = render(0.81, true);
  assert.ok(start.world.x > end.world.x);
  assert.notDeepEqual(start.brush, end.brush);
  assert.deepEqual(a.world, b.world);
  assert.deepEqual(a.brush, b.brush);
  assert.notEqual(a.volume, b.volume);
  assert.equal(a.volume, start.volume);
  assert.equal(b.volume, end.volume);
  for (const phase of [0.12, 0.54, 0.83]) assert.ok(render(phase, false, true).world.length() < 1e-5);
  assert.deepEqual(start, render(0.04));
  scene.dispose();
});
import { breathAt } from "../../app/body/breathing";

import { filmFleck } from "../../app/body/airwayStudy";
test("The film section opens at the same fleck and holds the wall during both phases of the breath", () => {
  const f = timeline("run", 60)[48],
    scene = bronchioleScene();
  const branch = chamber(f.breaths, 40),
    d = studyFor("lungs", "bronchiole~activity!FJ2458~dust-33", "run")!;
  assert.equal(filmFleck("film-33"), 33);
  for (const zone of ["film-0", "film-85", "dust-33", "film-033"]) assert.equal(filmFleck(zone), 0);
  try {
    const area = (phase: number, id = 33, blocked = false) => {
      scene.update(
        f,
        0,
        0,
        "dust-" + id,
        1,
        0,
        false,
        { ...d, branch, filmAt: id, blocked },
        breathAt(f, phase),
      );
      scene.group.updateMatrixWorld();
      const section = scene.group.getObjectByName("film section")!;
      const brush = section.getObjectByName("cilia") as T.InstancedMesh;
      assert.ok(brush.count > 0 && brush.count <= brush.instanceMatrix.count);
      const dust = section.getObjectByName("mucus") as T.InstancedMesh;
      const m = new T.Matrix4();
      dust.getMatrixAt(id - 1, m);
      const p = new T.Vector3().setFromMatrixPosition(m).applyMatrix4(dust.matrixWorld);
      const tip = new T.Matrix4();
      brush.getMatrixAt(hairLinks - 1, tip);
      return { p, frame: dust.matrixWorld.toArray(), stroke: tip.toArray() };
    };
    for (const id of [28, 30, 33, 36, 42, 49, 55]) {
      const a = area(0.16, id),
        b = area(0.74, id);
      assert.ok(Math.abs(a.p.x - b.p.x - 18.5 * (filmTravel(0.74) - filmTravel(0.16))) < 0.00001);
      assert.deepEqual(a.frame, b.frame);
      assert.notDeepEqual(a.stroke, b.stroke);
    }
    const { p } = area(0.34);
    const ray = new T.Raycaster(p.clone().add(new T.Vector3(0, 0, 16)), new T.Vector3(0, 0, -1));
    assert.equal(scene.pick(ray), "dust-33");
    assert.deepEqual(area(0.08, 33, true), area(0.89, 33, true));
    scene.update(f, 0, 0, d.target, 1, 0, false, { ...d, branch, ridingDust: 33 }, breathAt(f, 0.34));
    assert.equal(scene.group.getObjectByName("film section")!.visible, false);
    assert.equal(scene.group.getObjectByName("sacs")!.parent!.visible, true);
  } finally {
    scene.dispose();
  }
});

test("A local restriction delays filling while the open example follows the same breath", () => {
  const f = timeline("run", 60)[48];
  const open = chamber(f.breaths, 0),
    narrow = chamber(f.breaths, 40);
  assert.ok(Math.abs(open.relative - 1) < 1e-10);
  assert.equal(narrow.narrow, 40);
  assert.equal(diameterFraction(0.5, 40), 0.6);
  assert.equal(diameterFraction(0, 40), 1);
  for (let i = 0; i <= 300; i++) {
    const phase = i / 300;
    assert.ok(Math.abs(regionAt(open, phase).fill - breathAt(f, phase).full) < 1e-10);
  }
  assert.ok(Math.abs(narrow.volume[0] - narrow.volume.at(-1)!) < 1e-10);
  assert.ok(narrow.relative > 3 && narrow.relative < 4 && narrow.excursion < 0.75 && narrow.excursion > 0.65);
  assert.ok(narrow.peak > open.peak && regionAt(narrow, 0.45).flow > 0 && regionAt(open, 0.45).flow < 0);
  assert.ok(chamber(12, 40).excursion > narrow.excursion);
  assert.ok(chamber(32, 40).excursion < narrow.excursion);
  assert.ok(chamber(32, 50).excursion < chamber(32, 40).excursion);
});
test("The folds project into the bore, cilia return low and the mucus keeps moving upstream", () => {
  for (let a = 0; a < 6.28; a += 0.01) {
    assert.equal(lumen(0, a, 0), lumen(0, a, 40));
    assert.ok(lumen(0.5, a, 0) > lumen(0.5, a, 40) && lumen(0.5, a, 50) > 6);
  }
  assert.ok(sweep(0.37).tilt < sweep(0).tilt && sweep(0.685).height < 0.65);
  assert.deepEqual(sweep(0), sweep(1));
  assert.ok(upstream(0.25, 2) < upstream(0.25, 1));
  const f = timeline("run", 60)[48];
  const d = studyFor("lungs", "bronchiole~activity!FJ2458~cilia", "run")!;
  assert.equal(d.parent, "activity~FJ2458");
  assert.equal(d.title, "Cilia");
  const a = bronchioleScene();
  d.branch = chamber(f.breaths, 40);
  const render = (phase: number, inside = false) => {
    a.update(f, 0, 0, "", 1, 0, false, { ...d, lumen: inside }, breathAt(f, phase));
    a.group.updateMatrixWorld();
    return new T.Box3().setFromObject(a.group.getObjectByName("sacs")!).getSize(new T.Vector3()).length();
  };
  assert.ok(render(0.51) > render(0.04));
  render(0.51, true);
  assert.equal(a.group.getObjectByName("sacs")!.visible, true);
  assert.ok(a.group.getObjectByName("cilia")!.visible);
  a.dispose();
});

import { pumpReading, transport, beatOrbit, beatAt } from "../../app/body/beat";
import { heartCycle } from "../../app/simulation/heart";
test("The return trace, valve passage and chamber volume agree at every sample, even in reverse", () => {
  const frames = timeline("run", 60);
  for (const f of [frames[0], frames[48], frames[140]]) {
    const cycle = heartCycle({
      heartRate: Math.round(f.heartRate),
      strokeVolume: f.strokeVolume,
      map: f.map,
      sympathetic: f.sympathetic,
    });
    const { volume: v, passed: p, samples: n } = cycle;
    assert.ok(cycle.summary.matched);
    for (let i = 0; i < n; i++) {
      for (const [room, into, out] of [
        ["lv", "mitral", "aortic"],
        ["rv", "tricuspid", "pulmonary"],
        ["la", "toLeft", "mitral"],
        ["ra", "toRight", "tricuspid"],
      ] as const) {
        assert.ok(Math.abs(v[room][i] - v[room][0] - p[into][i] + p[out][i]) < 0.001);
      }
    }
    assert.ok(Math.abs(transport(cycle, "aortic", 1).value - f.strokeVolume) < 0.5);
    assert.ok(
      Math.abs(
        pumpReading(cycle, 0.5, "lv").value +
          transport(cycle, "aortic", 0.5).value -
          v.lv[0] -
          p.mitral[n / 2],
      ) < 0.001,
    );
    assert.equal(pumpReading(cycle, 0.2).state, "Ejection");
    assert.equal(pumpReading(cycle, 0.72).state, "Filling");
    assert.equal(transport(cycle, "aortic", 0.72).flux, 0);
    assert.equal(pumpReading(cycle, 0.72, "aortic").state, "Closed");
    assert.equal(pumpReading(cycle, 0.2, "aortic").state, "Passing");
    for (const [id, from, out] of [
      ["ra", "toRight", "tricuspid"],
      ["la", "toLeft", "mitral"],
    ] as const) {
      for (let i = 0; i < cycle.samples - 1; i++) {
        const t = (i + 0.1) / cycle.samples;
        const net = transport(cycle, from, t).flux - transport(cycle, out, t).flux;
        const delta = v[id][i + 1] - v[id][i];
        if (Math.abs(delta) > 0.01)
          assert.equal(pumpReading(cycle, t, id).state, delta > 0 ? "Filling" : "Emptying");
        if (Math.abs(net) > 0.1)
          assert.equal(pumpReading(cycle, t, id).state, net > 0 ? "Filling" : "Emptying");
      }
    }
    if (f === frames[0]) assert.ok(Array.from(p.toLeft).some((x, i) => i > 0 && x < p.toLeft[i - 1]));
  }
  assert.equal(beatAt(new URLSearchParams("beat=NaN")), undefined);
  assert.equal(beatOrbit(new URLSearchParams("beat=.4&orbit=0,0,1,0,0,4000")), undefined);
  assert.deepEqual(beatOrbit(new URLSearchParams("beat=.4&orbit=0,0,1,0,0,0")), [0, 0, 1, 0, 0, 0]);
});

import { shortening, fibreScene } from "../../app/body/fibres";
import { guidedStudy } from "../../app/body/oxygen";
test("Exercise can shorten the specimen without changing its volume. Opening the sheath exposes separate sites", () => {
  const rest = shortening(0, 0.25),
    active = shortening(0.6, 0.25);
  assert.equal(rest.long, 1);
  assert.ok(active.long < 0.9 && active.width > 1);
  assert.ok(Math.abs(active.long * active.width ** 2 - 1) < 1e-9);
  const sim = timeline("run", 60),
    scene = fibreScene();
  const f = sim[48];
  assert.ok(f.exercise > 0 && sim[123].exercise === 0);
  scene.update(f, 0.775, 0, "", 0);
  assert.equal(scene.group.scale.x, active.long);
  function pick() {
    scene.group.updateMatrixWorld(true);
    return scene.pick(new T.Raycaster(new T.Vector3(0, -0.32, 10), new T.Vector3(0, 0, -1)));
  }
  assert.equal(pick(), "tissue");
  scene.update(f, 0, 0, "", 1);
  assert.ok(["contractile", "mitochondria"].includes(pick() ?? ""));
  const position = scene.group.scale.toArray();
  scene.update(f, 0, 0, "mitochondria", 1);
  assert.deepEqual(scene.group.scale.toArray(), position);
  for (const name of ["vessel", "cells", "nucleus", "contractile", "oxygen", "mitochondria"]) {
    const part = scene.group.getObjectByName(name) as T.Mesh<T.BufferGeometry, T.Material>;
    assert.equal(part.material.opacity === 1, name === "mitochondria");
  }
  scene.update(sim[123], 0, 0, "", 1);
  assert.equal(scene.group.scale.x, 1);
  scene.dispose();
});
test("The guided view reopens a nested blood sample and rejects unrelated links", () => {
  const view = address("hemoglobin", address("fibres", "", "cells"), "heme");
  assert.equal(guidedStudy(4, view), view);
  assert.equal(guidedStudy(1, view), "air-sac");
  assert.equal(guidedStudy(4, "reserve"), "fibres");
  assert.equal(guidedStudy(3, view), null);
});

import { cristaScene } from "../../app/body/crista";
import { atpScene } from "../../app/body/atp";
import { mitochondrion, tempo } from "../../app/body/mitochondrion";
import { motorAddress } from "../../app/body/depth";
import oxidase from "../../app/body/oxidase.json" with { type: "json" };
import synthase from "../../app/body/atpSynthase.json" with { type: "json" };
test("the colon fold and ATP motor share one turn, independent of skeletal muscle demand", () => {
  const origin = address("flora", "flora~colon", "mitochondria") + "~product~0.94";
  const fold = address("crista", origin, "water");
  const loc = studyFor("gut", fold, "meal")!;
  const motor = studyFor("gut", address("synthase", fold), "meal")!;
  const off = studyFor("gut", motorAddress(motor, true, "rotor"), "meal")!;
  assert.deepEqual(off.cellFuel, { source: origin, at: 0.94 });
  assert.equal(loc.parent, origin);
  assert.equal(locateSite("gut", loc.kind), "colon");
  assert.equal(locateSite("gut", off.kind), "colon");
  assert.equal(off.parent, fold);
  assert.equal(studyFor("gut", origin, "meal")!.target, "mitochondria");
  assert.equal(studyFor("gut", "synthase", "meal"), null);
  assert.equal(studyFor("gut", fold, "run"), null);
  assert.equal(stepsOf(loc).at(-1)!.name, "ATP leaves");
  assert.equal(stepsOf(off).length, 1);
  for (const d of [loc, motor, off]) {
    assert.deepEqual(d.metrics, ["gut"]);
    assert.doesNotMatch(
      d.scope + d.reading(timeline("meal", 75)[120]) + d.sites.map((s) => s.note).join(" "),
      /muscle/i,
    );
  }
  const cache = new Map();
  const local = clockFor(cache, loc, false)!;
  local.seek(0.82);
  assert.equal(clockFor(cache, off, true), local);
  assert.equal(clockFor(new Map(), off, true)!.playing, false);
  const f = timeline("meal", 75)[120];
  const large = cristaScene(),
    close = atpScene();
  try {
    for (const phase of [0.206, 0.874, 0.514]) {
      for (const demand of [0, 1230]) {
        const frame = { ...f, muscleUse: demand };
        large.update(frame, 0.4, 0, "", 1, phase, false, loc);
        close.update(frame, 0.1, 0, "", 1, phase, false, motor);
        const angle = close.group.getObjectByName("rotor")!.rotation.y;
        assert.ok(Math.abs(angle - phase * 2 * Math.PI) < 1e-7);
        assert.ok(
          large.group
            .getObjectsByProperty("name", "motor")
            .some((o) => Math.abs(o.rotation.y - angle) < 1e-7),
        );
        close.update(frame, 0.65, 0, "", 1, phase, false, off);
        assert.equal(close.group.getObjectByName("rotor")!.rotation.y, angle);
        assert.ok(
          close.group.getObjectsByProperty("name", "atp").every((o) => (o as T.InstancedMesh).count === 0),
        );
      }
    }
  } finally {
    large.dispose();
    close.dispose();
  }
});
test("A fold and a motor return to the selected membrane and preserve the gradient comparison", () => {
  const parent = address("mitochondrion", address("fibres", "FJ1433", "mitochondria"), "fold");
  const fold = address("crista", parent, "water");
  const motor = address("synthase", fold);
  const view = studyFor("muscle", motor, "run")!;
  assert.equal(view.parent, fold);
  assert.equal(view.back, "Back to fold");
  assert.equal(studyFor("muscle", fold, "run")!.parent, parent);
  const off = motorAddress(view, true);
  assert.equal(guidedStudy(4, off), off);
  const held = studyFor("muscle", off, "run")!;
  assert.equal(held.noGradient, true);
  const selected = studyFor("muscle", targetAddress(held, "rotor"), "run")!;
  assert.equal(selected.parent, fold);
  assert.equal(selected.target, "rotor");
  assert.equal(selected.noGradient, true);
  assert.equal(studyFor("muscle", motorAddress(selected, false), "run")!.noGradient, false);
});
test("Both molecular models retain resolved human backbone samples. Removing the gradient stops the rotor, with no new ATP", () => {
  for (const [model, n, positions] of [
    [synthase, 27, 5029],
    [oxidase, 14, 1855],
  ] as const) {
    assert.equal(Object.keys(model).length, n);
    assert.equal(
      Object.values(model)
        .flat()
        .reduce((sum, run) => sum + run.path.length, 0),
      positions,
    );
  }
  const frame = timeline("run", 60)[48],
    live = studyFor("muscle", "synthase", "run")!;
  const motor = atpScene();
  const angle = () => motor.group.getObjectByName("rotor")!.rotation.y;
  const output = () =>
    motor.group
      .getObjectsByProperty("name", "atp")
      .reduce((sum, obj) => sum + (obj as T.InstancedMesh).count, 0);
  assert.ok(tempo(frame.muscleUse) > tempo(50));
  motor.update(frame, 0.36, 0, "", 1, 0, false, live);
  assert.ok(output() > 0);
  const spinning = angle();
  assert.ok(spinning > 0);
  motor.update(frame, 0.56, 0, "", 1, 0, false, { ...live, noGradient: true });
  assert.equal(output(), 0);
  assert.equal(angle(), spinning);
  motor.update(frame, 0.16, 0, "", 1, 0, false, live);
  assert.ok(angle() > spinning);
  assert.equal(motor.group.getObjectByName("head")!.rotation.y, 0);
  motor.dispose();
  for (const scene of [mitochondrion(), cristaScene()]) {
    scene.update(frame, 0.81, 0, "", 1);
    const oxygen = scene.group.getObjectByName("water") as T.InstancedMesh;
    assert.ok(oxygen.count >= 4);
    assert.ok(scene.group.getObjectByName("chain") && scene.group.getObjectByName("motor"));
    scene.dispose();
  }
});

import { sarcomereAt } from "../../app/body/contraction";
import { sarcomereScene } from "../../app/body/sarcomere";
import { kneeAt } from "../../app/simulation/knee";
test("The ends and actin move together past myosin. Flexion changes overlap while cuff mass alone cannot", () => {
  const s = sarcomereAt(0),
    t = sarcomereAt(0.47);
  assert.equal(t.thin, s.thin);
  assert.equal(t.thick, s.thick);
  assert.ok(t.span < s.span && t.overlap > s.overlap);
  assert.equal(sarcomereAt(1).span, s.span);
  assert.equal(sarcomereAt(0.56).span, t.span);
  assert.equal(sarcomereAt(0.63).calcium, 0);
  assert.deepEqual(sarcomereAt(0, kneeAt(43, true)), sarcomereAt(0, kneeAt(43, false)));
  assert.ok(sarcomereAt(0, kneeAt(82)).overlap < sarcomereAt(0, kneeAt(0)).overlap);
  assert.equal(sarcomereAt(0, kneeAt(43)).calcium, undefined);
  const f = timeline("run", 60)[48],
    view = sarcomereScene();
  const box = (key: string) => new T.Box3().setFromObject(view.group.getObjectByName(key)!, true);
  const n = (key: string) => (view.group.getObjectByName(key) as T.InstancedMesh).count;
  view.update(f, 0, 0, "", 1, 0);
  view.group.updateMatrixWorld(true);
  const anchor = box("disc"),
    fiber = box("actin"),
    base = box("myosin");
  assert.equal(n("calcium"), 0);
  assert.equal(n("atp"), 0);
  view.update(f, 0, 0, "", 1, 0.31);
  assert.ok(n("atp") > 0 && n("calcium") > 0);
  view.update(f, 0, 0, "", 1, 0.47);
  view.group.updateMatrixWorld(true);
  const delta = (s.span - t.span) * 5;
  assert.ok(Math.abs(box("disc").min.x - anchor.min.x - delta) < 0.002);
  assert.ok(Math.abs(box("actin").max.x - fiber.max.x - delta) < 0.002);
  assert.ok(box("myosin").equals(base));
  view.dispose();
});
test("Follow the knee, a fibre or a molecular motor to the sarcomere and back", () => {
  for (const parent of [
    "knee~FJ1433~rectus",
    "joint~FJ1442~outer",
    "fibres~~contractile",
    "synthase~mitochondrion~head",
  ]) {
    const d = studyFor("muscle", address("sarcomere", parent, "titin"), "run")!;
    assert.equal(d.parent, parent);
    assert.equal(d.target, "titin");
    assert.equal(
      d.sites.some((s) => s.id === "atp"),
      !/^knee|^joint/.test(parent),
    );
    assert.equal(studyFor("muscle", d.parent, "run")?.kind, parent.split("~")[0]);
  }
});
import { redCell, slit } from "../../app/body/redCell";
import { filtrationScene } from "../../app/body/filtration";
import { cellAddress } from "../../app/body/depth";

test("A single continuous red cell passes through the aperture. A stiffer example stays in the cord", () => {
  // Integrate the actual triangles independently of the solver's ring areas.
  function measure(g: T.BufferGeometry) {
    const p = g.getAttribute("position"),
      idx = g.index!.array;
    const a = new T.Vector3(),
      b = a.clone(),
      c = a.clone(),
      d = a.clone();
    let vol = 0,
      area = 0,
      yMax = 0,
      zMax = 0,
      enters = false;
    for (let i = 0; i < idx.length; i += 3) {
      a.fromBufferAttribute(p, idx[i]);
      b.fromBufferAttribute(p, idx[i + 1]);
      c.fromBufferAttribute(p, idx[i + 2]);
      vol += a.dot(d.crossVectors(b, c)) / 6;
      area += d.crossVectors(b.sub(a), c.sub(a)).length() / 2;
      if (Math.abs(a.x) <= slit.length / 2 + 0.00001) {
        enters = true;
        yMax = Math.max(Math.abs(a.y), yMax);
        zMax = Math.max(Math.abs(a.z), zMax);
      }
    }
    return { vol, area, yMax, zMax, enters };
  }
  const cell = redCell();
  const initial = measure(cell.geometry);
  assert.ok(initial.vol > 93 && initial.vol < 95);
  for (const held of [false, true]) {
    for (let i = 0; i <= 100; i++) {
      const { left, right } = cell.update(i / 100, held),
        m = measure(cell.geometry);
      assert.ok(Math.abs(m.vol / initial.vol - 1) < 0.0002);
      assert.ok(Math.abs(m.area / initial.area - 1) < 0.035);
      assert.ok(m.yMax < slit.height / 2 && m.zMax < slit.width / 2);
      if (i === 0) assert.ok(right < -slit.length / 2);
      if (i === 50) assert.ok(m.enters);
      if (held) assert.ok(right < 0);
      else if (i === 50) assert.ok(right > 5 && left < -5);
      else if (i === 100) assert.ok(left > slit.length / 2);
    }
  }
  cell.geometry.dispose();
});

test("Slit comparison keeps the section, selection and actual ray hits on the moving cell", () => {
  const parent = address("splenic", "solo", "red");
  const ordinary = studyFor("spleen", address("slit", parent), "run")!;
  const held = studyFor("spleen", cellAddress(ordinary, true), "run")!;
  assert.equal(held.held, true);
  const d = studyFor("spleen", targetAddress(held, "cord"), "run")!;
  assert.equal(d.parent, parent);
  assert.equal(d.target, "cord");
  assert.equal(d.held, true);
  const view = filtrationScene(),
    f = timeline("run", 60)[0];
  const look = (x: number, y: number) =>
    view.pick(new T.Raycaster(new T.Vector3(x, y, 22), new T.Vector3(0, 0, -1)));
  for (const study of [ordinary, held]) {
    view.update(f, 0, 0, "", 1, 0.5, false, study);
    view.group.updateMatrixWorld(true);
    assert.equal(look(0, 4), "wall");
    assert.equal(look(-3, 0), "cell");
    assert.equal(look(3, 0), study.held ? "sinus" : "cell");
  }
  view.dispose();
});
import { macrophageScene } from "../../app/body/macrophage";
import { engulfment } from "../../app/body/engulf";
test("The macrophage wraps before digestion, then the iron separates from the heme ring", () => {
  const scene = macrophageScene(),
    f = timeline("run", 60)[48];
  const mesh = (id: string) => scene.group.getObjectByName(id) as T.Mesh;
  const surface = mesh("macrophage"),
    iron = mesh("iron"),
    heme = mesh("heme"),
    cell = mesh("cell");
  function at(t: number) {
    scene.update(f, 0, 0, "", 1, t);
    scene.group.updateMatrixWorld(true);
    const ray = new T.Raycaster(new T.Vector3(15, 0.165, -0.5), new T.Vector3(-1, 0, 0));
    assert.ok(
      surface.geometry.drawRange.count > 0 &&
        surface.geometry.drawRange.count < surface.geometry.getAttribute("position").count,
    );
    return ray.intersectObject(surface).map((q) => q.point.x);
  }
  assert.ok(at(0.22)[0] < engulfment(0.22).cellX);
  assert.ok(cell.visible && !iron.visible);
  const [outer, inner, base] = at(0.41);
  const throat = engulfment(0.41);
  assert.ok(outer > inner && inner > throat.cellX + 4 && base < throat.cellX - 4);
  assert.ok(cell.visible && !iron.visible);
  at(0.53);
  assert.ok((mesh("vesicle") as T.InstancedMesh).count > 0);
  assert.equal(engulfment(0.53).digest, 0);
  at(0.79);
  assert.ok(!cell.visible && iron.visible && heme.visible);
  assert.ok(heme.getWorldPosition(new T.Vector3()).distanceTo(iron.position) < 0.01);
  at(1);
  assert.ok(heme.getWorldPosition(new T.Vector3()).distanceTo(iron.position) > 4);
  assert.ok(!cell.visible);
  assert.ok(at(0.22)[0] < engulfment(0.22).cellX);
  assert.ok(cell.visible && !iron.visible);
  scene.dispose();
  const d = studyFor("spleen", address("clearance", "slit~splenic!!red~wall~held", "iron"), "run")!;
  assert.equal(d.replay?.moment, 0.99);
  assert.equal(studyFor("spleen", d.parent, "run")!.held, true);
});
import { exportAddress } from "../../app/body/depth";
import { ironAt, ferroportinScene } from "../../app/body/ferroportin";
import ironSource from "../../app/body/ironProteins.json" with { type: "json" };
test("Hepcidin occludes the displayed exporter. Only the free one loads the second site", () => {
  const parent = address("clearance", "slit~splenic!!red~~held", "iron");
  const open = studyFor("spleen", address("iron-export", parent), "run")!;
  const blocked = studyFor("spleen", exportAddress(open, true), "run")!;
  const hormone = studyFor("spleen", targetAddress(blocked, "signal"), "run")!;
  assert.equal(hormone.parent, parent);
  assert.equal(hormone.blocked, true);
  assert.equal(hormone.target, "signal");
  assert.equal(studyFor("spleen", exportAddress(hormone, false), "run")!.target, "");
  assert.equal(studyFor("spleen", blocked.parent, "run")!.target, "iron");
  assert.deepEqual(
    [ironSource.free, ironSource.bound, ironSource.signal, ironSource.carrier].map((chains) =>
      chains.reduce((sum, c) => sum + c.trace.length, 0),
    ),
    [421, 429, 25, 674],
  );
  const scene = ferroportinScene(),
    f = timeline("run", 60)[48];
  const visible = (name: string) =>
    scene.group.children.filter((m) => m.name === name && m.visible) as T.Mesh[];
  for (let i = 0; i <= 100; i++) {
    const released = ironAt(i / 100, false),
      held = ironAt(i / 100, true);
    assert.ok(held.where.y < 0.2 && !held.loaded && !held.oxidized);
    assert.ok(released.sites[1].distanceTo(held.sites[1]) < 1e-7);
    assert.ok(Math.abs(held.sites[0].distanceTo(held.sites[1]) - 4.2) < 0.0001);
    if (released.loaded) assert.ok(released.oxidized && released.sites[0].distanceTo(released.where) < 1e-6);
  }
  for (const d of [open, blocked, open]) {
    scene.update(f, 0, 0, "", 1, 1, false, d);
    scene.group.updateMatrixWorld(true);
    assert.equal(visible("gate").length, 1);
    assert.equal(visible("signal").length, d.blocked ? 1 : 0);
    const transferrin = visible("carrier")[0],
      ion = visible("iron")[0];
    const binding = transferrin.localToWorld(new T.Vector3(-2.1, 0, 0));
    const distance = binding.distanceTo(ion.position);
    assert.ok(d.blocked ? distance > 6 : distance < 1e-6);
    assert.equal(
      scene.pick(new T.Raycaster(ion.position.clone().add(new T.Vector3(0, 0, 20)), new T.Vector3(0, 0, -1))),
      "iron",
    );
  }
  scene.dispose();
});
import { clockFor, type SceneClock } from "../../app/body/SceneReplay";
import { stepsOf, stepAt } from "../../app/body/replaySteps";
import type { StudyKind } from "../../app/body/depth";

test("A local replay seeks every step independently of the body and other views", () => {
  const cache = new Map<StudyKind, SceneClock>();
  for (const view of [
    "slit",
    "slit~splenic~~held",
    "clearance",
    "iron-export",
    "iron-export~clearance~~blocked",
  ]) {
    const d = studyFor("spleen", view, "run")!;
    const steps = stepsOf(d);
    const clock = clockFor(cache, d, true)!;
    assert.ok(steps.length > 2);
    assert.equal(steps[0].start, 0);
    for (let i = 0; i < steps.length; i++) {
      clock.seek(steps[i].at);
      assert.equal(clock.playing, false);
      assert.equal(stepAt(steps, clock.current), i);
    }
    clock.replay();
    assert.ok(clock.playing);
    clock.current = 1.02;
    assert.equal(clock.playing, false);
    assert.equal(clock.current, 1);
    clock.seek(d.replay!.start);
  }
  assert.equal(cache.size, 3);
  const iron = studyFor("spleen", "clearance~~iron", "run")!;
  assert.equal(clockFor(new Map(), iron, true)!.current, 0.99);
  assert.equal(clockFor(cache, iron, true)!.current, iron.replay!.start);
  assert.equal(clockFor(cache, null, true), undefined);
});
import { formation, islandScene } from "../../app/body/erythroblasts";
test("A developing cell leaves its nucleus at the island and passes through the sinus", () => {
  const origin = address("marrow", address("iron-export", "clearance"), "marrow");
  const focus = studyFor("bones", address("island", origin, "nucleus"), "run")!;
  assert.equal(focus.parent, origin);
  assert.equal(focus.replay?.moment, 0.46);
  const pre = formation(0.06),
    split = formation(0.46),
    picked = formation(0.6),
    through = formation(0.77),
    end = formation(1);
  assert.ok(pre.nucleus > split.nucleus && pre.radius > split.radius);
  assert.ok(!split.detached && picked.detached && picked.cx < split.cx && picked.x > split.x);
  assert.ok(picked.aperture === 0 && through.aperture > 3 && Math.abs(through.x - 7.6) < 0.9);
  assert.ok(end.x - end.radius > 7.6 && end.aperture === 0 && end.cx < -6 && end.flatten === 1);
  const scene = islandScene(),
    frame = timeline("run", 60)[48];
  const ray = (x: number, y: number) =>
    scene.pick(new T.Raycaster(new T.Vector3(x, y, 50), new T.Vector3(0, 0, -1)));
  for (const t of [0.46, 0.6, 0.77, 1, 0.46]) {
    const d = formation(t);
    scene.update(frame, 0, 0, "", 1, t);
    scene.group.updateMatrixWorld(true);
    assert.equal(ray(d.x, d.y), "cell");
    assert.equal(ray(d.cx, d.cy), "nucleus");
    assert.equal(ray(-13, 0), "nurse");
    assert.equal(ray(-8, 11), "island");
    assert.equal(ray(8, 8), "sinus");
  }
  scene.dispose();
});
import { hemeScene, ringAt } from "../../app/body/heme";
import { uptakeAt } from "../../app/body/ironUptake";
import complex from "../../app/body/transferrin.json" with { type: "json" };
test("Carrier recycling leaves tracked iron on the heme of the globin chain", () => {
  assert.deepEqual(
    complex.chains.map((parts) => parts.reduce((n, p) => n + p.trace.length, 0)),
    [638, 639, 515, 487],
  );
  assert.equal(complex.fe.length, 2);
  const bound = uptakeAt(0.145),
    inside = uptakeAt(0.446),
    out = uptakeAt(0.62),
    end = uptakeAt(1);
  assert.ok(bound.bottom > 0 && bound.next.distanceTo(bound.loaded[0]) < 0.001);
  assert.ok(inside.bottom < -10 && inside.acid > 0.9 && inside.angle === Math.PI);
  assert.ok(out.next.x > 0 && out.second.x < -14 && out.loaded[0].y < 0);
  assert.ok(end.acid === 0 && end.angle === 0 && end.loaded[0].y > bound.loaded[0].y);
  const s = hemeScene(),
    f = timeline("run", 60)[48];
  for (const t of [0.145, 0.28, 0.45, 0.61, 0.791, 1, 0.145]) {
    s.update(f, 0, 0, "", 1, t);
    s.group.updateMatrixWorld(true);
    const p = t < 0.71 ? uptakeAt(t).next : ringAt(t);
    assert.equal(s.pick(new T.Raycaster(new T.Vector3(p.x, p.y, 32), new T.Vector3(0, 0, -1))), "iron");
    const chain = s.group.children.find((c) => c.name === "globin")!;
    const top = new T.Box3().setFromObject(chain, true).max.y;
    assert.ok(top < 4.88, "Globin should stay below the membrane, got " + top);
  }
  s.dispose();
  const origin = address("heme", address("island", "marrow", "cell"), "iron");
  const oxygen = studyFor("bones", address("hemoglobin", origin), "run")!;
  assert.equal(oxygen.back, "Back to heme");
  assert.equal(oxygen.parent, origin);
  assert.equal(studyFor("bones", "hemoglobin", "run"), null);
});
import { featured, pictureOf } from "../../app/body/gallery";
import { subjects } from "../../app/body/activities";
test("The first examples cover every system with distinct, reachable tissue views", () => {
  const scenes = destinations.filter((d) => pictureOf(d));
  assert.equal(scenes.length, featured.length);
  assert.deepEqual(new Set(scenes.map((s) => s.subject)), new Set(subjects));
  assert.equal(new Set(destinations.map((d) => sampleFor(d).href)).size, destinations.length);
});
import { readView, viewLink } from "../../app/body/viewLink";
test("A shared view preserves the current angle and exact zeroes but rejects invalid coordinates", () => {
  const p = {
    pose: [-0.7, 0.23, 0.64, 0.03, 0, 0],
    zone: "lining",
    cut: 0,
    fade: 0,
    moment: 0,
    wide: false,
    expanded: true,
    frozen: true,
  };
  const link = new URL(
    viewLink("http://localhost/body/?case=run&dose=30&t=77&view=bronchiole~inside&narrow=40", p),
  );
  assert.deepEqual(readView(link.searchParams), p);
  assert.equal(link.searchParams.get("narrow"), "40");
  const invalid = new URLSearchParams("pose=0,0,1,0,0,0&phase=2&cut=-1&fade=NaN");
  const mark = readView(invalid)!;
  assert.equal(mark.cut, undefined);
  assert.equal(mark.moment, undefined);
  assert.equal(mark.fade, undefined);
  for (const value of [
    "1,2,3",
    "0,0,0,0,0,0",
    "0,0,1,0,,0",
    "99,0,1,0,0,0",
    "Infinity,0,1,0,0,0",
    "0,0,5,0,0,0",
  ]) {
    invalid.set("pose", value);
    assert.equal(readView(invalid), undefined);
  }
});

import amylases from "../../app/body/amylases.json" with { type: "json" };
import { poseRings, starchAt, units } from "../../app/body/starch";
import { amylaseScene } from "../../app/body/amylase";
import { enzymeAddress } from "../../app/body/depth";
test("Binding preserves the five rings and four bridge lengths. One cut releases a trio and a pair.", () => {
  for (const trace of [amylases.mouth, amylases.pancreas])
    assert.equal(trace.flatMap((x) => x.trace).length, 495);
  const folded = poseRings(0);
  for (const [i, ring] of units.entries()) {
    for (let k = 0; k < ring.length; k++) assert.ok(folded.read(i, k).distanceTo(ring[k]) < 1e-6);
  }
  for (let j = 0; j <= 50; j++) {
    const pose = poseRings(j / 50);
    for (let i = 0; i < 4; i++) {
      const initial = units[i][0].distanceTo(units[i + 1][6]);
      assert.ok(Math.abs(pose.read(i, 0).distanceTo(pose.read(i + 1, 6)) - initial) < 1e-6);
    }
    if (j === 50) for (let i = 0; i < 4; i++) assert.ok(pose.read(i + 1, 0).x - pose.read(i, 0).x > 0.36);
  }
  assert.deepEqual(starchAt(1).chains, [3, 2]);
  assert.deepEqual(starchAt(1, true).chains, [5]);
  const oral = address("chew", "body", "saliva");
  const selected = studyFor("stomach", address("amylase", oral, "link"), "meal")!;
  const control = studyFor("stomach", enzymeAddress(selected, true), "meal")!;
  const gut = studyFor("gut", address("pan-amylase", enzymeAddress(selected, true)), "meal")!;
  assert.ok(control.blocked);
  assert.equal(gut.parent, enzymeAddress(selected, true));
  assert.equal(studyFor("stomach", gut.parent, "meal")!.parent, oral);
  assert.equal(studyFor("gut", "pan-amylase", "run"), null);
  const [f] = timeline("meal", 75);
  const scene = amylaseScene();
  const parts: T.Mesh[] = [];
  scene.group.traverse((o) => {
    if (o instanceof T.Mesh) parts.push(o);
  });
  const visibleLinks = () => parts.filter((o) => o.name === "link" && o.visible).length;
  scene.update(f, 0, 0, "", 0, 1, false, selected);
  assert.equal(visibleLinks(), 1);
  scene.update(f, 0, 0, "", 0, 1, false, control);
  assert.equal(visibleLinks(), 2);
  scene.update(f, 0, 0, "", 0, 0.32, false, selected);
  assert.equal(visibleLinks(), 2);
  scene.dispose();
});

import border from "../../app/body/brush.json" with { type: "json" };
import { brushAt, brushScene } from "../../app/body/brush";
import { sodiumAddress } from "../../app/body/depth";
import { brushEntry, heldBrush } from "../../app/body/brushStudy";
import { glucoseExitAt, glucoseExit } from "../../app/body/glucoseExit";
test("GLUT2 returns to the same exit on a villus and keeps its gradient local", () => {
  const bend = "bend~bend!antrum%21cutaway!leaf-27321!open~leaf-27321~glucose-972300-base";
  const wall = "tunnel~tunnel!!villus-5680!wet-184~villus-5680~glucose-base";
  const cell = "villus~activity~base~glucose";
  for (const view of [bend, wall, cell]) {
    const visit = brushEntry(view, 0.45, view === cell ? "cell" : true, "0,0,1,0,0,0", view === wall, true);
    const start = studyFor("gut", visit, "meal", true)!;
    assert.equal(start.kind, "glut2");
    assert.equal(start.richerSide, "cell");
    const flipped = studyFor("gut", variant(start, "reverse", ""), "meal", true)!;
    const pick = studyFor("gut", targetAddress(flipped, "membrane"), "meal", true)!;
    assert.equal(pick.richerSide, "fluid");
    assert.equal(pick.target, "membrane");
    assert.equal(pick.parent, start.parent);
    assert.match(stepsOf(pick).at(-1)!.name, /Into the cell/);
    const held = heldBrush(pick.parent)!;
    assert.equal(held.view, view);
    assert.equal(held.phase, 0.45);
    assert.equal(!!held.wall, view === wall);
    assert.equal(!!held.framed, view === cell);
    assert.equal(studyFor("gut", held.view, "meal", true)?.crossingPart, "base");
    assert.equal(studyFor("gut", visit, "drink"), null);
    assert.equal(studyFor("gut", visit.replace("glucose", "amino"), "meal", true), null);
    assert.equal(studyFor("gut", visit.replace("base", "brush"), "meal", true), null);
  }
});
test("GLUT2 opens to one side at a time and can carry a sugar in either direction", () => {
  let y = Infinity;
  for (let i = 0; i <= 100; i++) {
    const t = i / 100,
      a = glucoseExitAt(t),
      b = glucoseExitAt(1 - t, true);
    assert.ok(a.at.distanceTo(b.at) < 1e-8);
    assert.ok(a.at.y <= y);
    y = a.at.y;
    assert.equal(a.top * a.lower, 0);
    if (a.at.y > 0.1) assert.equal(a.top, 1);
    if (a.at.y < -0.1) assert.equal(a.lower, 1);
  }
  const mid = glucoseExitAt(0.5);
  assert.ok(mid.top === 0 && mid.lower === 0 && mid.at.y === 0);
  assert.ok(glucoseExitAt(0.11).at.y > 3 && glucoseExitAt(0.91).at.y < -3);
  const f = timeline("meal", 75)[48],
    before = { ...f };
  const scene = glucoseExit();
  const d = studyFor(
    "gut",
    brushEntry("villus~activity~base~glucose", 0.45, true, null, false, true),
    "meal",
  )!;
  const ray = new T.Raycaster(new T.Vector3(0, 0, 10), new T.Vector3(0, 0, -1));
  const at = (t: number, cut: number) => {
    scene.update(f, 0, 0, "", cut, t, false, d);
    scene.group.updateMatrixWorld(true);
    return scene.pick(ray);
  };
  assert.equal(at(0.5, 1), "sugar");
  assert.equal(at(0.5, 0), "carrier");
  const out = studyFor("gut", variant(d, "reverse", ""), "meal")!;
  scene.update(f, 0, 0, "", 1, 0.91, false, out);
  assert.ok(scene.group.getObjectByName("sugar")!.position.y > 3);
  assert.deepEqual(f, before);
  scene.dispose();
});
test("A brush visit keeps the selected intestinal wall separate from the local sodium comparison", () => {
  const parent = address("tunnel", "tunnel", "villus-6218");
  const view = address("villus", parent, "brush") + "~glucose";
  const angle = [0.75, 0.15, 0.64, 0, 0, 0];
  for (const close of [false, true]) {
    const start = brushEntry(view, 0.214568, close, angle.join(","));
    const study = studyFor("gut", start, "meal", true)!;
    const without = studyFor("gut", sodiumAddress(study, true), "meal", true)!;
    assert.ok(without.blocked);
    const back = heldBrush(without.parent)!;
    assert.deepEqual(back, { view, phase: 0.214568, close, pose: angle });
    const home = studyFor("gut", back.view, "meal", true)!;
    assert.equal(home.parent, parent);
    assert.equal(home.target, "brush");
    assert.equal(home.transfer, "glucose");
    assert.equal(studyFor("gut", start, "drink"), null);
  }
  assert.equal(heldBrush(view), undefined);
  assert.equal(heldBrush(view + "~entry-cell-10000001"), undefined);
  assert.equal(heldBrush(view.replace("glucose", "fat") + "~entry-cell-2400000"), undefined);
  assert.equal(heldBrush(view + "~entry-cell-2300000_600,0,1,0,0,0")!.pose, undefined);
});
test("A held glucose entry can return to a single wet villus on the bend or farther along the lining", () => {
  const bend = "bend~bend!antrum%21cutaway!leaf-27321!open~leaf-27321~glucose-972300-brush";
  const tunnel = "tunnel~tunnel!!villus-5680!wet-184~villus-5680~glucose-brush";
  for (const view of [bend, tunnel]) {
    for (const close of [true, false]) {
      const wall = view === tunnel;
      const entry = brushEntry(view, 0.336, close, "0.85,0,0.45,0,0,0", wall);
      const start = studyFor("gut", entry, "meal", true)!;
      const compare = studyFor("gut", sodiumAddress(start, true), "meal", true)!;
      const stop = heldBrush(compare.parent)!;
      assert.equal(stop.view, view);
      assert.equal(stop.phase, 0.336);
      assert.equal(stop.close, close);
      assert.equal(!!stop.wall, wall);
      assert.deepEqual(stop.pose, [0.85, 0, 0.45, 0, 0, 0]);
      const returned = studyFor("gut", stop.view, "meal", true)!;
      assert.equal(returned.crossingPart, "brush");
      assert.equal(returned.transfer, "glucose");
      if (wall) assert.equal(returned.washAt, 0.184);
      else assert.equal(returned.portionPhase, 0.9723);
    }
    assert.equal(heldBrush(view.replace("glucose", "amino") + "~entry-cell-4200000"), undefined);
    assert.equal(
      studyFor("gut", brushEntry(view.replace(/(leaf|villus)-[0-9]+/, "$1-56"), 0.35, true), "meal", true),
      null,
    );
  }
});
test("A sodium-free brush border still frees both sugars but the transporter does not complete entry", () => {
  const path = address("pan-amylase", address("amylase", address("chew", "body", "saliva")));
  const salt = studyFor("gut", address("brush", path, "salt"), "meal")!;
  const off = studyFor("gut", sodiumAddress(salt, true), "meal")!;
  assert.equal(off.target, "");
  assert.equal(off.parent, path);
  assert.equal(studyFor("gut", targetAddress(off, "carrier"), "meal")!.blocked, true);
  assert.equal(studyFor("gut", address("brush", path), "drink"), null);
  assert.equal(border.maltase.flatMap((r) => r.trace).length, 863);
  for (let i = 0; i < 3; i++) assert.equal(border.transporter.flatMap((r) => r.trace[i]).length, 562);
  const gap = (a: keyof typeof border.gates, b: keyof typeof border.gates, i: number) =>
    new T.Vector3().fromArray(border.gates[a][i]).distanceTo(new T.Vector3().fromArray(border.gates[b][i]));
  assert.ok(gap("101", "453", 0) > gap("101", "453", 1));
  assert.ok(gap("396", "290", 2) > gap("396", "290", 1));
  for (let n = 0; n <= 100; n++) {
    const t = n * 0.01,
      a = brushAt(t),
      b = brushAt(t, true);
    assert.equal(b.free, a.free);
    assert.deepEqual(b.left, a.left);
    assert.ok(b.left.y > 2 && b.right.y > 2 && b.na.length === 0);
    assert.equal(a.na.length, 2);
    assert.ok(a.q.inner < 1e-6 || a.q.outer < 1e-6);
    assert.equal(b.q.outer, 1);
  }
  const final = brushAt(1);
  assert.equal(final.inside, 1);
  assert.ok(final.right.y < -3 && final.na.every((p) => p.y < -3));
  assert.equal(final.free, 2);
  const [f] = timeline("meal", 75);
  const scene = brushScene();
  const size = new T.Vector3();
  scene.update(f, 0, 0, "", 1, 0.66, false, salt);
  const carrier = scene.group.getObjectByName("carrier") as T.Mesh;
  carrier.geometry.computeBoundingBox();
  carrier.geometry.boundingBox!.getSize(size);
  assert.ok(size.y > 6 && size.y < 9, "the trace must reach through the membrane at nanometer scale");
  const covered = scene.group.getObjectByName("salt")!;
  assert.ok(covered.visible);
  scene.update(f, 0, 0, "", 1, 0.66, false, off);
  assert.equal(covered.visible, false);
  scene.dispose();
});

import { edgePoint } from "../../app/body/villusWall";
import { crossingPoint, destinationsOn, plexus } from "../../app/body/villusFlow";
test("Opening the villus reaches its vessel bed. Transfers end on the same loop from either side", () => {
  const f = timeline("meal", 75, false, null, "mixed")[120];
  const tissue = villusScene();
  const inlet = tissue.group.children.filter(
    (o) => o instanceof T.Mesh && o.name === "blood" && o.geometry instanceof T.TubeGeometry,
  ) as T.Mesh<T.TubeGeometry>[];
  const [a, v] = inlet.map((m) => m.geometry.parameters.path);
  const sample = (t: number) => {
    tissue.update(f, 0, 0, "", t);
    tissue.group.updateMatrixWorld(true);
    const camera = new T.Vector3(0, 0, 300);
    const hit = tissue.pick(new T.Raycaster(camera, new T.Vector3(0, 0, -1)));
    const c = tissue.group.getObjectByName("brush") as T.InstancedMesh;
    return { hit, tufts: c.count };
  };
  const covered = sample(0),
    half = sample(0.5),
    opened = sample(1);
  assert.ok(["goblet", "brush", "epithelium"].includes(covered.hit!));
  assert.ok(["lymph", "blood"].includes(opened.hit!));
  assert.ok(covered.tufts > half.tufts && half.tufts > opened.tufts && opened.tufts > 3000);
  assert.deepEqual(sample(0), covered);
  const { rows, edges } = plexus(a, v);
  assert.equal(rows.length + edges.length, 33);
  const closest = (points: T.Vector3[], p: T.Vector3) => Math.min(...points.map((q) => q.distanceTo(p)));
  const high = a.getSpacedPoints(2000),
    low = v.getSpacedPoints(2000);
  for (const path of rows) {
    assert.ok(closest(high, path.getPoint(0)) < 0.053);
    assert.ok(closest(low, path.getPoint(1)) < 0.053);
  }
  const cross = rows.flatMap((p) => p.getSpacedPoints(360));
  for (const path of edges) for (const u of [0, 1]) assert.ok(closest(cross, path.getPoint(u)) < 0.073);
  const ends = destinationsOn(a, v);
  for (let i = 4; i < 49; i++) {
    const at = ends[i],
      plasma = at < 1 ? a.getPointAt(at) : v.getPointAt(at - 1);
    for (const cut of [0, 0.59, 1]) {
      const from = edgePoint(i, cut);
      assert.ok(crossingPoint(from, plasma, 0).distanceTo(from.p) > 10);
      assert.ok(crossingPoint(from, plasma, 0.8).distanceTo(plasma) < 1e-6);
    }
  }
  tissue.dispose();
});

import { signalState, firing, waterNeuron, waterNeurons } from "../../app/body/vasopressin";
test("Release, circulating ADH and urine respond on separate time courses", () => {
  const water = timeline("drink", 600),
    heat = timeline("heat", 36);
  const baseline = signalState(water[0]);
  const early = signalState(water[24]),
    late = signalState(water[120]),
    hot = signalState(heat[120]);
  assert.equal(baseline.release, 1);
  assert.ok(water[24].osmolarity < water[0].osmolarity);
  assert.ok(early.release < 0.2 && early.circulating > 0.6);
  assert.ok(late.circulating < early.circulating && late.urine > early.urine);
  assert.ok(hot.release > hot.circulating && hot.circulating > 1 && hot.urine < baseline.urine);
  assert.ok(hot.activity > baseline.activity && baseline.activity > early.activity);
  const neurons = Array.from({ length: waterNeurons }, (_, i) => i + 1);
  const active = (activity: number) => neurons.filter((id) => firing(id, activity));
  assert.ok(active(hot.activity).length > active(baseline.activity).length);
  assert.ok(active(baseline.activity).length > active(early.activity).length);
  assert.deepEqual(active(0), []);
  assert.deepEqual(active(1), neurons);
  for (const id of neurons) {
    const view = studyFor("pituitary", "pituitary~~neuron-" + id, "drink")!;
    assert.equal(view.targetGroup, "axon");
    assert.equal(waterNeuron(view.target), id);
    assert.equal(targetAddress(view, view.target), "pituitary");
  }
  for (const bad of ["neuron-0", "neuron-19", "neuron-01", "neuron-2!"])
    assert.equal(studyFor("pituitary", "pituitary~~" + bad, "drink")!.target, "");
  const d = studyFor("pituitary", "pituitary~solo~terminal", "drink")!;
  assert.equal(d.parent, "solo");
  assert.equal(d.target, "terminal");
  assert.equal(
    studyFor("kidneys", address("nephron", address(d.kind, d.parent, d.target), "gate"), "drink")!.parent,
    "pituitary~solo~terminal",
  );
});

import { collectingScene } from "../../app/body/collecting";
import { gateSites } from "../../app/body/ductTransport";
import { face, floor } from "../../app/body/ductWall";
test("Collecting duct currents end in blood and recoveries respond to the same ADH as the nephron", () => {
  const trial = timeline("drink", 600),
    before = JSON.stringify(trial[120]);
  const view = collectingScene();
  const measure = (tick: number, open: number) => {
    view.update(trial[tick], 0, 0, "", open);
    view.group.updateMatrixWorld(true);
    return view.group.children.filter(
      (p) => p.visible && p.name === "return" && p instanceof T.Mesh && p.geometry instanceof T.TubeGeometry,
    ).length;
  };
  const pick = (x: number, y: number) =>
    view.pick(new T.Raycaster(new T.Vector3(x, y, 40), new T.Vector3(0, 0, -1)));
  const initial = measure(0, 0);
  assert.equal(pick(0, 0), "wall");
  measure(24, 0.5);
  assert.equal(pick(-14, 0), "lumen");
  assert.equal(pick(14, 0), "wall");
  const early = measure(24, 1),
    late = measure(120, 1);
  assert.equal(pick(0, 0), "lumen");
  assert.ok([-0.8, 0, 0.8].some((x) => pick(x, face(x, -1, 0.55)) === "cell"));
  assert.ok(initial > early && early > late && late > 0);
  assert.equal(measure(0, 1), initial);
  for (const site of gateSites) {
    const end = site.path.getPoint(1);
    assert.ok(site.path.getPoint(0).y > face(site.x, -1, 0));
    assert.ok(Math.abs(end.y - floor(end.x)) < 1);
  }
  assert.equal(JSON.stringify(trial[120]), before);
  view.dispose();
});

import { waterCourses, travelPosition, aquaporinScene } from "../../app/body/aquaporin";
import file84 from "../../app/body/aquaporin.json" with { type: "json" };
test("4NEF has four separate water files. A balanced local example retains motion without net transfer", () => {
  assert.deepEqual(
    file84.map((unit) => unit.body.flatMap((run) => run.trace).length),
    [239, 233, 236, 232],
  );
  assert.equal(waterCourses.length, 4);
  for (const [i, path] of waterCourses.entries()) {
    assert.ok(path.filter.y > path.middle.y);
    assert.ok(path.course.getPointAt(travelPosition(0, false, i)).y > 2.8);
    assert.ok(path.course.getPointAt(travelPosition(1, false, i)).y < -2.8);
    assert.ok(path.course.getPointAt(travelPosition(0.35, false, i)).distanceTo(path.filter) < 0.47);
    const samples = Array.from({ length: 81 }, (_, j) => travelPosition(j / 80, true, i));
    assert.ok(Math.max(...samples) - Math.min(...samples) > 0.19);
    assert.ok(Math.abs(samples[0] - samples[80]) < 0.0001);
    for (let j = 0; j < i; j++) assert.ok(path.middle.distanceTo(waterCourses[j].middle) > 2);
  }
  const view = aquaporinScene(),
    f = timeline("drink", 600)[24];
  const parent = address("collecting", "nephron", "gate");
  const d = studyFor("kidneys", address("pore", parent) + "~~flat", "drink")!;
  assert.equal(d.parent, parent);
  assert.ok(d.noGradient);
  const before = JSON.stringify(f);
  for (const u of [0, 0.327, 0.5, 1]) {
    view.update(f, 0, 0, "", u, u, false, d);
    view.group.traverse((m) => {
      if (m instanceof T.InstancedMesh) assert.ok(m.count <= m.instanceMatrix.count);
    });
  }
  assert.equal(JSON.stringify(f), before);
  view.dispose();
});

import { deliveryAt, vasopressinScene } from "../../app/body/v2";
import { receptorAddress } from "../../app/body/depth";
import v2data from "../../app/body/v2receptor.json" with { type: "json" };
test("V2 binding leads to a membrane delivery on the opposite side of the duct cell", () => {
  assert.equal(v2data.receptor.flatMap((r) => r.trace).length, 278);
  assert.equal(v2data.alpha.flatMap((r) => r.trace).length, 238);
  assert.equal(v2data.peptide.filter((a) => a[0] === "S").length, 2);
  const path = address("v2", address("collecting", "nephron", "gate"));
  const view = vasopressinScene();
  const d = studyFor("kidneys", path, "heat")!,
    trial = timeline("heat", 36)[192],
    before = JSON.stringify(trial);
  const off = studyFor("kidneys", receptorAddress(d, true, "receptor"), "heat")!;
  assert.equal(off.parent, d.parent);
  assert.ok(off.blocked);
  const surfaces = () => view.group.children.filter((o) => o.name === "carrier").map((o) => o.position.y);
  const dropCount = () => (view.group.children.find((o) => o.name === "water") as T.InstancedMesh).count;
  const place = (t: number, blocked = false) => {
    view.update(trial, 0, 0, "", 1, t, false, blocked ? off : d);
    view.group.traverse((m) => {
      if (m instanceof T.InstancedMesh) assert.ok(m.count <= m.instanceMatrix.count);
    });
  };
  place(0.12);
  const initial = surfaces();
  const hormone = view.group.children.find((o) => o.name === "adh")!;
  const approach = hormone.position.y;
  assert.ok(initial.every((y) => y < -12));
  assert.equal(dropCount(), 0);
  place(0.21);
  assert.ok(approach < hormone.position.y);
  assert.deepEqual(surfaces(), initial);
  assert.equal(deliveryAt(0.21, false).bind, 1);
  assert.ok(deliveryAt(0.4, false).advance > 0);
  place(0.5);
  assert.equal(dropCount(), 0);
  assert.ok(surfaces().every((y, j) => y > initial[j]));
  place(0.655);
  assert.ok(deliveryAt(0.655, false).opened);
  assert.equal(dropCount(), 0);
  place(0.93);
  assert.ok(surfaces().every((y) => Math.abs(y) < 0.0001));
  assert.ok(dropCount() > 0);
  place(0.93, true);
  assert.deepEqual(surfaces(), initial);
  assert.equal(dropCount(), 0);
  assert.equal(JSON.stringify(trial), before);
  view.dispose();
});

import { pathsFor, pathSelection } from "../../app/body/paths";
test("Process paths only visit supported views in the current experiment", () => {
  for (const id of ["run", "drink", "heat", "meal"] as const)
    for (const mixed of id === "meal" ? [true, false] : [false]) {
      const lists = pathsFor(id, mixed);
      assert.equal(new Set(lists.map((p) => p.label)).size, lists.length);
      for (const path of lists)
        for (const stop of path.stops) {
          const { view, region } = stop;
          if (!region) {
            assert.ok(view === "" || view === (id === "run" ? "oxygen" : id === "meal" ? "insulin" : "adh"));
            continue;
          }
          if (view === "activity" || view === "delivery") continue;
          if (view === "absorption-route") {
            assert.equal(region, "vessels");
            assert.equal(stop.key, "drainage");
            continue;
          }
          const d = studyFor(region, view, id, mixed);
          assert.ok(d, id + "/" + path.label + "/" + view);
          assert.equal(d.target, view.split("~")[2] || "", view);
        }
      if (id === "meal")
        assert.equal(
          lists.some((p) => p.label === "Protein"),
          mixed,
        );
    }
  assert.equal(pathSelection("meal", true, "stomach", "cutaway", "Fat", false).path.label, "Fat");
  assert.equal(
    pathSelection("meal", true, "gut", "villus~passage~uptake", "Protein", false).path.label,
    "Protein",
  );
  assert.equal(
    pathSelection("run", false, "spleen", "clearance~slit", "Carbs", false).path.label,
    "Red cells",
  );
  assert.equal(pathSelection("heat", false, null, "", "Carbs", true).path.label, "ADH");
});
import { atSensor, esophagealInput, junctionAt } from "../../app/simulation/reflux";
import { junctionScene } from "../../app/body/junction";
test("A low pH can persist after bulk clearance. A gap, symptom and localized finding are independent", () => {
  const shown = esophagealInput("probe"),
    before = junctionAt(shown, 0.02),
    peak = junctionAt(shown, 0.35),
    after = junctionAt(shown, 0.6),
    late = junctionAt(shown, 0.98);
  assert.ok(before.top < 0 && before.opening === 0 && before.ph! > 6);
  assert.ok(peak.top > 50 && peak.opening === 1 && peak.ph! < 4);
  assert.ok(after.top < 0 && after.film(50) > 0.95 && after.ph! < 4);
  assert.ok(late.film(50) === 0 && late.ph! > 6);
  const trace = shown.trace!;
  assert.equal(atSensor(trace, 32), 5.2);
  for (const t of [-1, 33, 34, 35, 41]) assert.equal(atSensor(trace, t), null);
  assert.equal(atSensor(trace, 36), 6.1);
  assert.equal(atSensor({ ...trace, heightMm: 22 }, 4), null);
  assert.equal(atSensor({ ...trace, intervalS: 0 }, 4), null);
  const symptom = esophagealInput("symptom"),
    held = esophagealInput("held");
  assert.equal(symptom.finding, undefined);
  assert.equal(shown.finding, undefined);
  for (const t of [0.12, 0.32, 0.54, 0.8, 0.93]) {
    const a = junctionAt(held, t),
      b = junctionAt(symptom, t);
    assert.equal(b.ph, null);
    assert.equal(a.opening, b.opening);
    assert.equal(b.top, a.top);
    assert.ok(a.top < 0);
    assert.equal(b.film(50), 0);
    assert.equal(junctionAt(esophagealInput("finding"), t).ph, junctionAt(shown, t).ph);
  }
});
test("At one frame, only the separate endoscopy changes the lower lining", () => {
  const view = "reflux~swallow!body!inlet";
  const a = studyFor("stomach", view, "meal")!;
  const d = studyFor("stomach", view + "~~finding", "meal")!;
  assert.equal(d.parent, "swallow~body~inlet");
  assert.equal(studyFor("stomach", targetAddress(d, "lining"), "meal")?.esophagus?.kind, "finding");
  assert.equal(studyFor("stomach", view, "heat"), null);
  const scene = junctionScene();
  const shape = (name: string) =>
    scene.group
      .getObjectsByProperty("name", name)
      .map((m) => Array.from((m as T.Mesh).geometry.attributes.position.array))
      .flat();
  const frame = timeline("meal", 75)[48];
  scene.update(frame, 0, 0, "", 1, 0.6, false, a);
  const base = shape("lining"),
    fluid = shape("juice"),
    gate = shape("gate");
  scene.update(frame, 0, 0, "", 1, 0.6, false, d);
  assert.deepEqual(shape("juice"), fluid);
  assert.deepEqual(shape("gate"), gate);
  const changed = shape("lining")
    .map((v, i) => (v === base[i] ? null : base[Math.floor(i / 3) * 3 + 1]))
    .filter((v): v is number => v !== null);
  assert.ok(changed.length > 24);
  assert.ok(changed.every((y) => y > 0 && y < 20));
  scene.update(frame, 0, 0, "", 1, 0.36, false, d);
  assert.notDeepEqual(shape("gate"), gate);
  const ys = shape("juice").filter((_, i) => i % 3 === 1);
  assert.ok(Math.max(...ys) > 50);
  scene.dispose();
});
import { proteaseScene, encounters } from "../../app/body/trypsin";
test("A single five-residue substrate splits. Other encounters and uncut food depend on the intestinal state", () => {
  const a = timeline("meal", 75, false, null, "mixed")[48],
    b = timeline("meal", 75, false, "protease", "mixed")[48];
  assert.ok(encounters(a).active > encounters(b).active);
  const room = proteaseScene();
  const part = (n: string) => room.group.getObjectByName(n) as T.Mesh;
  const cut = studyFor("gut", "proteolysis~passage~bond", "meal", true)!;
  assert.equal(cut.target, "bond");
  assert.equal(cut.parent, "passage");
  assert.equal(studyFor("gut", "proteolysis", "drink"), null);
  room.update(a, 0, 0, "", 1, 4);
  assert.equal(part("bond").visible, true);
  assert.ok(part("chain").position.distanceTo(part("di").position) < 1e-7);
  room.update(a, 0, 0, "", 1, 8);
  assert.equal(part("bond").visible, false);
  assert.ok(part("chain").position.distanceTo(part("di").position) > 2);
  const count = (id: string) => room.group.getObjectsByProperty("name", id).filter((o) => o.visible).length;
  assert.ok(count("chain") > 0);
  const active = count("enzyme");
  room.update(b, 0, 0, "", 1, 8);
  assert.ok(count("enzyme") < active);
  assert.ok(count("bond") > 0);
  room.update({ ...a, gutProtein: 0, gutPeptides: 0, longProtein: 0 }, 0, 0, "", 1, 4);
  assert.equal(count("chain") + count("di") + count("bond"), 0);
  room.dispose();
});
import { crossingAt, pept1Scene } from "../../app/body/pept1";
import transporter from "../../app/body/pept1.json" with { type: "json" };
test("The pair crosses PepT1 before separation. A locked pocket prevents both release and cleavage", () => {
  const d = studyFor("gut", "pept1~proteolysis!passage~~locked", "meal")!;
  assert.equal(d.parent, "proteolysis~passage");
  assert.equal(studyFor("gut", targetAddress(d, "link"), "meal")!.blocked, true);
  assert.equal(studyFor("gut", "pept1", "run"), null);
  const table = transporter.carrier;
  assert.equal(
    table.reduce((n, k) => n + k.trace[0].length, 0),
    460,
  );
  for (const row of table) assert.ok(row.trace.every((t) => t.length === row.trace[0].length));
  const open = crossingAt(0.09),
    closed = crossingAt(0.462),
    through = crossingAt(0.76),
    final = crossingAt(0.998);
  assert.ok(open.center.y > 3 && closed.center.y < 1 && through.center.y < -3);
  assert.equal(through.split, 0);
  assert.equal(final.split, 1);
  for (let i = 0; i <= 100; i++) {
    const a = crossingAt(i / 100),
      b = crossingAt(i / 100, true);
    assert.ok(a.outer + a.seal <= 1 + 1e-7 && (a.split === 0 || a.leave === 1));
    assert.ok(b.center.y >= 0 && b.leave === 0 && b.split === 0);
  }
  const s = pept1Scene(),
    frame = timeline("meal", 75, false, null, "mixed")[48];
  const visible = (name: string) => s.group.getObjectByName(name)!.visible;
  const spread = () =>
    s.group.getObjectByName("ala")!.position.distanceTo(s.group.getObjectByName("phe")!.position);
  s.update(frame, 0, 0, "", 1, 0.77);
  assert.equal(spread(), 0);
  assert.equal(visible("link"), true);
  s.update(frame, 0, 0, "", 1, 0.98);
  assert.ok(spread() > 2);
  assert.equal(visible("link"), false);
  s.update(frame, 0, 0, "", 1, 0.98, false, d);
  assert.equal(spread(), 0);
  assert.equal(visible("link"), true);
  s.dispose();
});
import { entryAt, outletAction, crossSection, passing, pylorusAt, papillaAt } from "../../app/body/inlet";
import { bendScene } from "../../app/body/bend";
test("One gate between stomach and duodenum, before and during delivery", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  const f = meal[48];
  const water = timeline("drink", 600)[24];
  const clock = 4.4 * 0.7,
    full = entryAt(f, clock),
    before = entryAt(meal[0], clock),
    sip = entryAt(water, clock);
  assert.equal(full.received, gastricState(f).rate);
  assert.equal(full.received, f.emptying + f.proteinOutflow + f.fatOutflow);
  assert.equal(full.contents, f.gut + f.gutProtein + f.gutFat);
  assert.equal(sip.received, water.drinkOutflow);
  assert.ok(sip.water && sip.amount > 0 && !sip.enzymes && !sip.bile);
  assert.equal(before.fed, false);
  assert.ok(!before.amount && !before.enzymes && !before.bile && full.enzymes > 0 && full.bile > 0);
  assert.deepEqual(full.motion, gastricMotion(gastricState(f), clock));
  const length = crossSection(1).s,
    ring = crossSection(pylorusAt / length);
  assert.ok(ring.p.distanceTo(new T.Vector3(-20, 1145, 49)) < 0.2);
  const open = passing(ring, full),
    closed = passing(ring, entryAt(f, 0.6));
  assert.ok(open.inside > closed.inside * 4 && open.fluid > 1 && closed.fluid < 1e-6);
  const after = crossSection((pylorusAt + 20) / length);
  assert.ok(passing(after, entryAt(f, clock + (4.4 * 20) / 83)).pulse > passing(after, full).pulse);
  assert.ok(crossSection(papillaAt / length).p.distanceTo(new T.Vector3(-53, 1100, 16)) < 1);
  for (let i = 0; i <= 100; i++) {
    const r = crossSection(i / 100);
    if (r.s >= pylorusAt) assert.equal(passing(r, before).fluid, 0);
    for (const q of [sip, before, full]) {
      const h = passing(r, q);
      assert.ok(h.inside > 0 && h.outside > h.inside && h.fluid <= h.inside);
    }
  }
  const s = bendScene();
  const visible = (name: string) => s.group.children.filter((m) => m.name === name && m.visible).length;
  s.update(meal[0], 0, 0, "", 1, clock);
  const empty = visible("bile");
  s.update(f, 0, 0, "gate", 1, clock);
  assert.ok(visible("bile") > empty);
  const opacity = (name: string) =>
    (s.group.getObjectByName(name) as T.Mesh<T.BufferGeometry, T.Material>).material.opacity;
  assert.ok(opacity("gate") > opacity("folds"));
  s.update(water, 0, 0, "", 0.5, clock);
  assert.equal(visible("bile"), empty);
  assert.ok(visible("portion") > 0);
  s.dispose();
});

import { releaseAt } from "../../app/body/granule";
import { chromaffinCell } from "../../app/body/chromaffin";
test("One nerve can reach a chromaffin cell without opening its granule", () => {
  const view = address("chromaffin", "adrenal~~core");
  const normal = studyFor("adrenals", view, "run")!;
  const held = studyFor("adrenals", view + "~~locked", "run")!;
  const selected = studyFor("adrenals", targetAddress(held, "vesicle"), "run")!;
  assert.equal(selected.target, "vesicle");
  assert.ok(selected.blocked && selected.parent === "adrenal~~core");
  assert.equal(studyFor("heart", view, "run"), null);
  const steps = stepsOf(normal);
  assert.equal(steps.length, 6);
  assert.equal(stepsOf(held).length, 4);
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    const a = releaseAt(t),
      b = releaseAt(t, true);
    assert.equal(b.impulse, a.impulse);
    assert.equal(b.arrival, a.arrival);
    assert.ok(!b.calcium && !b.opened && !b.empty && !b.inBlood);
    if (a.impulse > 0) assert.equal(a.arrival, 1);
    if (a.advance > 0) assert.ok(a.calcium > 0.9);
    if (a.opened) assert.equal(a.advance, 1);
    if (a.empty > 0) assert.ok(a.opened);
    if (a.inBlood > 0) assert.ok(a.empty > 0.7);
  }
  const scene = chromaffinCell(),
    f = timeline("run", 60)[48];
  const cloud = scene.group.children.find(
    (o) =>
      o.name === "hormone" &&
      o.type === "Mesh" &&
      (o as T.Mesh<T.BufferGeometry, T.Material>).material.transparent,
  )!;
  const visibleAt = (t: number, d: typeof normal) => {
    scene.update(f, 0, 0, "", 1, t, false, d);
    scene.group.updateMatrixWorld(true);
    return cloud.visible;
  };
  assert.equal(visibleAt(steps[3].at, normal), false);
  assert.equal(visibleAt(steps[4].at, normal), true);
  assert.equal(visibleAt(steps[5].at, normal), true);
  const poly = (cloud as T.Mesh).geometry;
  poly.computeBoundingBox();
  assert.ok(poly.boundingBox!.min.y < -14.2);
  assert.equal(visibleAt(steps[5].at, held), false);
  assert.equal(
    scene.pick(new T.Raycaster(new T.Vector3(-1.58, -6.69, 20), new T.Vector3(0, 0, -1))),
    "hormone",
  );
  assert.ok(visibleAt(steps[5].at, normal));
  scene.dispose();
});

import { atEvent, moments, sinceFiring, pumpPhase, eventAt, rhythmAt } from "../../app/body/rhythm";
import { pumpReading as pumpVolume } from "../../app/body/beat";
test("Starting at the SA node and entering the pump keep the same ventricular volume and time", () => {
  const data = timeline("run", 60);
  for (const f of [data[0], data[48], data[123]]) {
    const bpm = Math.round(f.heartRate),
      cycle = heartCycle({ ...f, heartRate: bpm });
    for (let i = 0; i < moments.length; i++) {
      const t = atEvent(i, bpm);
      assert.equal(eventAt(t, bpm), i);
      assert.ok(t >= 0 && t < 1);
      const phase = pumpPhase(t, bpm);
      const r = rhythmAt(cycle, phase);
      assert.ok(Math.abs(sinceFiring(phase, bpm) - t) < 1e-10);
      assert.equal(r.ms, Math.round((t * 60000) / bpm));
      const pump = pumpVolume(cycle, phase, "lv");
      assert.equal(Math.round(pump.value), r.left);
      if (i === 6) assert.equal(pump.state, "Ejection");
    }
  }
});
import { principalScene, pumpAt } from "../../app/body/principal";
import transportModels from "../../app/body/principal.json" with { type: "json" };
test("Human pump shows three sodium sites before exchange and two potassium sites on return", () => {
  const channel = transportModels.channel.map((s) => s.reduce((a, r) => a + r.trace.length, 0));
  assert.deepEqual(channel, [439, 479, 443]);
  assert.equal(
    transportModels.pump.reduce((n, r) => n + r.trace[0].length, 0),
    1302,
  );
  const first = pumpAt(0),
    bound = pumpAt(0.423),
    back = pumpAt(0.769),
    last = pumpAt(1),
    stalled = pumpAt(1, true);
  assert.equal(first.na.length, 3);
  assert.equal(first.k.length, 2);
  assert.ok(first.na.every((p) => p.x < -9) && first.k.every((p) => p.x > 13));
  assert.ok(bound.na.every((p) => Math.abs(8.2 - p.x) < 0.35));
  assert.ok(back.na.every((p) => p.x > 13) && back.k.every((p) => Math.abs(8.2 - p.x) < 0.43));
  assert.ok(last.na.every((p) => p.x > 13) && last.k.every((p) => p.x < 2));
  assert.equal(stalled.bind, 0);
  assert.equal(stalled.e2, 0);
  assert.deepEqual(stalled.na, bound.na);
  assert.deepEqual(stalled.k, first.k);
  for (let i = 0; i <= 100; i++) {
    const q = pumpAt(i / 100);
    assert.ok(q.e2 >= 0 && q.unbound >= 0 && q.unbound + q.e2 <= 1.0001);
    for (const p of [...q.na, ...q.k]) assert.ok(Number.isFinite(p.lengthSq()));
  }
});
test("The clipped pump exposes a bound sodium ion for selection, with ATP withheld in this replay alone", () => {
  const f = timeline("heat", 36)[192],
    original = f.saltUrine;
  const normal = studyFor("kidneys", "principal~nephron!kidney!duct", "heat")!;
  const held = studyFor("kidneys", "principal~nephron!kidney!duct~~locked", "heat")!;
  assert.ok(held.blocked);
  assert.equal(studyFor("kidneys", targetAddress(held, "sodium"), "heat")?.blocked, true);
  assert.equal(stepsOf(normal).length, 6);
  assert.equal(stepsOf(held).length, 3);
  const s = principalScene();
  const ray = (p: T.Vector3) => new T.Raycaster(p.clone().setZ(21), new T.Vector3(0, 0, -1));
  const site = pumpAt(0.423).na[0];
  s.update(f, 0, 0, "", 1, 1, false, held);
  s.group.updateMatrixWorld();
  assert.equal(s.pick(ray(site)), "sodium");
  s.update(f, 0, 0, "", 1, 1, false, normal);
  s.group.updateMatrixWorld();
  assert.notEqual(s.pick(ray(site)), "sodium");
  assert.equal(s.pick(ray(pumpAt(1).k[0])), "potassium");
  assert.equal(f.saltUrine, original);
  s.dispose();
});
test("A visible meniscus keeps the same wet cell through the close crossing and back", () => {
  const gut = intestineScene(true);
  const camera = new T.PerspectiveCamera(72, 0.54, 0.15, 300);
  const meal = timeline("meal", 75, false, null, "mixed");
  const selected = gut.group.getObjectByName("selectedVillus") as T.InstancedMesh;
  const edge = gut.group.getObjectByName("lining-contact")!;
  const pose = () => {
    const m = new T.Matrix4();
    selected.getMatrixAt(0, m);
    return m;
  };
  for (const id of ["meal", "drink"] as const) {
    const f = id === "meal" ? meal[48] : timeline("drink", 600)[48];
    const d = studyFor("gut", "tunnel~~contents", id, true)!;
    const r = id === "meal" ? 80.5 : 20.13;
    camera.position.set(0, 0.05, 1).setLength(r);
    camera.position.y += 4.8;
    camera.lookAt(0, 4.8, 0);
    camera.updateMatrixWorld();
    const apply = (study: typeof d, frame = f, seconds = 0) => {
      gut.update(
        frame,
        seconds,
        0,
        study.target,
        1,
        0.21,
        false,
        study.transfer ? study : { ...study, tunnelDistance: r },
      );
      gut.group.updateMatrixWorld(true);
    };
    apply(d, f, 0.46);
    const site = gut.wetSite!(camera)!;
    assert.match(site.key, /^villus-\d+$/);
    const key = variant(d, "wet-" + Math.round(site.seconds * 1000), site.key);
    const spot = studyFor("gut", key, id, true)!;
    apply(spot);
    assert.ok(gut.group.userData.visibleContact);
    const exact = pose();
    const visit = address("tunnel", key, site.key) + "~" + (id === "meal" ? "glucose" : "water");
    const close = studyFor("gut", visit, id, true)!;
    assert.equal(close.washAt, spot.washAt);
    assert.equal(close.parent, key);
    apply(close);
    assert.ok(edge.visible);
    assert.deepEqual(pose(), exact);
    apply(spot);
    assert.ok(!edge.visible);
    assert.deepEqual(pose(), exact);
    apply(spot, meal[0]);
    assert.equal(gut.group.userData.visibleContact, false);
    assert.equal(gut.wetSite!(camera), undefined);
    apply(spot, f);
    assert.ok(gut.group.userData.visibleContact);
    camera.lookAt(0, 300, 10);
    camera.updateMatrixWorld();
    assert.equal(gut.wetSite!(camera), undefined);
  }
  assert.equal(studyFor("gut", "tunnel~~villus-19~wet--1", "meal")!.washAt, undefined);
  assert.equal(studyFor("gut", "tunnel~~villus-19~wet-0", "meal")!.washAt, 0);
  gut.dispose();
});
test("Looking down the intestinal bend keeps a floor and an unbroken lining throughout travel", () => {
  const view = intestineScene(true);
  const study = studyFor("gut", "tunnel", "meal", true)!;
  const meal = timeline("meal", 75, false, null, "mixed");
  const wall = view.group.getObjectByName("folds")!;
  const eye = new T.PerspectiveCamera(72, 0.54, 0.15, 300);
  const ray = new T.Raycaster();
  for (const f of [meal[0], meal[48], timeline("drink", 600)[48]]) {
    for (const approach of [0, 0.5, 1]) {
      const r = (117 / (2 * Math.tan(Math.PI / 5))) * (1 - 0.75 * approach);
      view.update(f, 0.19, 0, "", 1, 0, false, { ...study, tunnelDistance: r });
      view.group.updateMatrixWorld(true);
      eye.position.set(0, 0.05, 1).setLength(r);
      eye.position.y += 4.8;
      eye.lookAt(0, 4.8, 0);
      eye.updateMatrixWorld();
      // Test the actual curved wall and free surface, independently
      // of lighting, small fragments, villi or distance fog.
      const pool = wall.parent!.children.filter(
        (o) => o.name === "contents" && o.visible && !(o instanceof T.InstancedMesh),
      );
      for (const y of [0, -0.48]) {
        ray.setFromCamera(new T.Vector2(0, y), eye);
        const hit = ray.intersectObjects([wall, ...pool], false)[0];
        assert.ok(hit && hit.distance > 9 && hit.distance < 152);
        assert.equal(hit.object.name, y < 0 && f !== meal[0] ? "contents" : "folds");
      }
    }
  }
  view.update(meal[48], 0, 0, "", 1);
  assert.equal(view.group.position.length(), 0);
  assert.equal(view.group.quaternion.w, 1);
  view.dispose();
});
test("Moving intestinal surface carries distinct contents and only shows active crossings", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  const gut = intestineScene(true);
  const selected = studyFor("gut", "tunnel~~uptake", "meal", true)!;
  assert.ok(
    ["absorption", "proteinUptake", "fatUptake"].every((key) => selected.metrics.some((m) => m === key)),
  );
  const water = timeline("drink", 600)[48];
  const active = (frame: typeof water, seconds = 0.043) => {
    gut.update(frame, seconds, 0, "uptake", 1);
    const forms: string[] = [];
    gut.group.traverseVisible((obj) => {
      if (!(obj instanceof T.InstancedMesh) || !obj.userData.form) return;
      assert.ok(obj.count > 0 && obj.count <= obj.instanceMatrix.count);
      assert.ok(obj.instanceMatrix.array.slice(0, 16 * obj.count).every(Number.isFinite));
      forms.push(obj.userData.form);
    });
    return forms.sort();
  };
  assert.deepEqual(active(meal[0]), []);
  assert.deepEqual(active(meal[48]), ["amino", "crumb", "fibre", "fine", "lipid", "oil", "sugar"]);
  assert.deepEqual(active({ ...meal[48], absorption: 0, proteinUptake: 0, fatUptake: 0 }), [
    "crumb",
    "fibre",
    "fine",
    "oil",
  ]);
  assert.deepEqual(active(timeline("meal", 15)[48]), ["crumb", "sugar"]);
  assert.deepEqual(active(water), ["bubbles", "water"]);
  assert.deepEqual(active(meal[0]), []);
  gut.dispose();
});
import { turnAt, readTurn, turnMode } from "../../app/simulation/headTurn";
import { balanceScene } from "../../app/body/headTurnScene";
test("Horizontal turn drives opposite canals, coupled eyes and a later correction", () => {
  for (let i = 0; i <= 100; i++) {
    const t = i / 100,
      left = turnAt(t),
      right = turnAt(t, readTurn("right")),
      half = turnAt(t, readTurn("half"));
    assert.ok(Math.abs(left.eye + right.eye) < 1e-8);
    assert.ok(Math.abs(left.head + right.head) < 1e-8);
    assert.equal(left.left, right.right);
    assert.equal(left.stimulus, half.stimulus);
    assert.equal(half.head, left.head);
    if (i < 73) assert.equal(half.eye, left.eye / 2);
    if (i > 10 && i < 60) assert.ok(left.left > left.right);
    if (i >= 62) assert.equal(left.aim, 0);
  }
  assert.equal(turnAt(0.66, readTurn("half")).aim, 9);
  assert.equal(turnAt(1, readTurn("right-half")).aim, 0);
  assert.equal(turnAt(0.66, readTurn("right-half")).aim, -9);
  const study = studyFor("brain", "balance~ear~left~right-half", "run")!;
  assert.equal(study.back, "Back to hearing");
  assert.equal(turnMode(study.turn!), "right-half");
  const next = studyFor("brain", targetAddress(study, "eyes"), "run")!;
  assert.deepEqual(study.turn, next.turn);
  assert.equal(next.target, "eyes");
  const scene = balanceScene(),
    frame = timeline("run", 60)[48];
  for (const [s, want] of [
    [study, -9],
    [studyFor("brain", "balance", "run")!, 0],
  ] as const) {
    scene.update(frame, 0, 0, s.target, 1, 0.66, false, s);
    scene.group.updateMatrixWorld(true);
    const eyes = new Set<T.Object3D>();
    scene.group.traverse((obj) => {
      if (obj.name === "eyes") eyes.add(obj.parent!);
    });
    assert.equal(eyes.size, 2);
    for (const e of eyes) {
      const axis = new T.Vector3(0, 0, 1).transformDirection(e.matrixWorld);
      assert.ok(Math.abs((Math.atan2(axis.x, axis.z) * 180) / Math.PI - want) < 1e-5);
    }
  }
  scene.dispose();
});
import { canals, partition, ductRadius, cupPosition } from "../../app/body/canalPaths";
import { canalScene } from "../../app/body/canals";
import { turnAddress } from "../../app/body/depth";
import { earMesh } from "../../app/body/ear";

test("OpenEar channels share a common limb and stay inside the cast at sampled sections", () => {
  const start = canals.common.getPointAt(0);
  for (const id of ["anterior", "posterior"] as const)
    assert.ok(start.distanceTo(canals[id].getPointAt(1)) < 1e-6);
  const groups = partition();
  const wall = new T.Mesh(earMesh("vestibuli"), new T.MeshBasicMaterial({ side: T.DoubleSide }));
  assert.equal(
    [...groups.values()].reduce((n, g) => n + g.getIndex()!.count, 0),
    wall.geometry.getIndex()!.count,
  );
  for (const id of ["lateral", "anterior", "posterior", "common"] as const) {
    assert.ok(groups.get(id)!.getIndex()!.count > 60);
    const loop = canals[id];
    for (const t of [0.08, cupPosition, 0.34, 0.68, 0.89]) {
      const axis = loop.getTangentAt(t);
      const a = new T.Vector3(0, 0, 1).cross(axis).normalize();
      for (let j = 0; j < 8; j++) {
        const normal = a.clone().applyAxisAngle(axis, (Math.PI * j) / 4);
        const ray = new T.Raycaster(loop.getPointAt(t), normal, 0, ductRadius(id, t));
        assert.equal(ray.intersectObject(wall, false).length, 0, id + " at " + t);
      }
    }
  }
  for (const part of groups.values()) part.dispose();
  wall.geometry.dispose();
  wall.material.dispose();
});

test("The same instant bows the centre of the cupula in opposite directions with the rim attached", () => {
  const parent = "balance~ear~right~half";
  const head = studyFor("brain", parent, "run")!;
  const right = studyFor("brain", address("canals", parent), "run")!;
  assert.equal(right.earLeft, false);
  const left = studyFor("brain", turnAddress(right, right.turn!, true, "cupula"), "run")!;
  const cache = new Map<StudyKind, SceneClock>();
  clockFor(cache, head, false)!.seek(0.35);
  const scene = canalScene();
  const gel = scene.group.getObjectByName("cupula") as T.Mesh;
  const frame = timeline("run", 60)[48];
  function side(study: typeof right) {
    const phase = clockFor(cache, study, false)!.current;
    assert.equal(phase, 0.35);
    scene.update(frame, 0, 0, "", 1, phase, false, study);
    const v = gel.geometry.getAttribute("position");
    return [0, v.count - 1].map((i) => new T.Vector3().fromBufferAttribute(v, i));
  }
  const [a, b] = side(left),
    [c, d] = side(right);
  assert.ok(c.clone().sub(a).dot(canals.lateral.getTangentAt(cupPosition)) > 0.94);
  assert.ok(b.distanceTo(d) < 0.0001);
  const change = studyFor("brain", turnAddress(left, readTurn("right-half")), "run")!;
  assert.ok(side(change)[0].distanceTo(c) < 1e-5);
  assert.equal(studyFor("brain", targetAddress(change, "anterior"), "run")!.earLeft, true);
  assert.equal(change.parent, "balance~ear~right~right-half");
  assert.equal(right.parent, parent);
  scene.dispose();
});
import { vestibularScene } from "../../app/body/vestibularCell";
import { vestibularAt, nerveMarks } from "../../app/simulation/headTurn";

test("An inhibitory bend slows the vestibular nerve while the paired ear becomes more active", () => {
  const marks = (left: boolean) => nerveMarks(readTurn(), left).filter((t) => t > 0.22 && t < 0.48);
  assert.ok(marks(true).length > 5);
  assert.ok(marks(false).length <= 1);
  assert.deepEqual(nerveMarks(readTurn(), true), nerveMarks(readTurn("right-half"), false));
  for (let j = 1; j < 100; j++) {
    const t = j / 100,
      condition = readTurn();
    const a = vestibularAt(t, condition, true),
      b = vestibularAt(t, condition, false);
    assert.equal(a.bend, -b.bend);
    assert.equal(a.activity + b.activity, 1);
    assert.ok(Math.abs(a.phase + b.phase - 28 * t) < 1e-8);
    const rate =
      (vestibularAt(t + 0.00001, condition, true).phase - vestibularAt(t - 0.00001, condition, true).phase) /
      0.00002;
    assert.ok(Math.abs(rate - 28 * a.activity) < 1e-5);
    assert.deepEqual(a, vestibularAt(t, readTurn("half"), true));
  }
  const scene = vestibularScene(),
    frame = timeline("run", 60)[48];
  const shaft = scene.group.getObjectByName("tall") as T.InstancedMesh;
  const d = studyFor(
    "brain",
    address("ampulla", address("canals", "balance~eyes~left~half", "cupula")),
    "run",
  )!;
  function sample(study: typeof d, t: number) {
    scene.update(frame, 0, 0, "", 1, t, false, study);
    const m = new T.Matrix4();
    shaft.getMatrixAt(0, m);
    return { base: new T.Vector3().setFromMatrixPosition(m), tip: new T.Vector3(0, 1, 0).applyMatrix4(m) };
  }
  const neutral = sample(d, 0),
    left = sample(d, 0.35);
  const other = studyFor("brain", turnAddress(d, d.turn!, false, "tall"), "run")!;
  const right = sample(other, 0.35);
  for (const p of [left, right]) {
    assert.ok(p.base.distanceTo(neutral.base) < 1e-6);
    assert.ok(Math.abs(p.tip.distanceTo(p.base) - neutral.tip.distanceTo(neutral.base)) < 1e-4);
  }
  assert.ok(right.tip.x < neutral.tip.x && left.tip.x > neutral.tip.x);
  const canal = studyFor("brain", other.parent, "run")!;
  assert.equal(canal.target, "cupula");
  assert.equal(canal.earLeft, false);
  assert.equal(canal.parent, "balance~eyes~left~half");
  scene.dispose();
});
import { thyroidAt } from "../../app/simulation/thyroid";
test("A temporary change in release comes before falling free T4 and the feedback response", () => {
  for (let i = 0; i <= 224; i++) {
    const t = i / 224;
    const a = thyroidAt(t, "steady");
    assert.equal(a.tsh, 1);
    assert.equal(a.output, 1);
    assert.equal(a.hormone, 1);
    if (i < 12) assert.deepEqual(thyroidAt(t), a);
  }
  const drop = thyroidAt(3 / 56);
  assert.equal(drop.output, 0.5);
  assert.equal(drop.hormone, 1);
  assert.equal(drop.tsh, 1);
  const before = thyroidAt(21 / 56);
  assert.ok(before.tsh > 2 && before.hormone < 0.8 && before.output > 0.5 && before.output < 1);
  const prior = thyroidAt(0.5 - 1e-8),
    after = thyroidAt(0.5);
  assert.ok(after.output > 1);
  assert.ok(Math.abs(2 * prior.output - after.output) < 1e-6);
  assert.ok(Math.abs(prior.hormone - after.hormone) < 1e-6);
  assert.ok(Math.abs(prior.tsh - after.tsh) < 1e-6);
  assert.ok(Math.abs(thyroidAt(1).hormone - 1) < 0.01);
  const d = studyFor("thyroid", "thyroid~~left~steady", "run")!;
  assert.equal(studyFor("thyroid", targetAddress(d, "follicles"), "run")!.thyroid, "steady");
  assert.equal(studyFor("brain", "thyroid", "run"), null);
});
import { follicleTiles } from "../../app/body/thyroidLining";
import { capillaryPaths } from "../../app/body/follicleVessels";
import { follicleScene } from "../../app/body/follicle";
test("The follicle wraps one continuous layer around a pickable lumen and keeps vessels on the blood side", () => {
  const tiles = follicleTiles(),
    junctions = new Map<T.Vector3, number>();
  assert.equal(tiles.length, 252);
  for (const { n, corners } of tiles) {
    assert.ok(n.length() > 0.99999 && (corners.length === 5 || corners.length === 6));
    for (const v of corners) junctions.set(v, (junctions.get(v) ?? 0) + 1);
  }
  assert.equal(junctions.size, 500);
  for (const count of junctions.values()) assert.equal(count, 3);
  const [a, b, c, d] = capillaryPaths();
  for (const route of [a, b, c, d]) {
    for (const p of route.getSpacedPoints(200)) assert.ok(p.length() > 51.2);
  }
  for (const p of [c, d]) {
    assert.ok(a.points.some((j) => j.distanceTo(p.getPoint(0)) < 1e-5));
    assert.ok(b.points.some((j) => j.distanceTo(p.getPoint(1)) < 1e-5));
  }
  const scene = follicleScene(),
    f = timeline("run", 60)[48];
  const ray = (y: number) => scene.pick(new T.Raycaster(new T.Vector3(0, y, 100), new T.Vector3(0, 0, -1)));
  for (const cut of [0, 0.19, 0.28, 0.35, 0.42, 0.69, 0.93, 1]) {
    scene.update(f, 0, 0, "", cut, 0.375);
    scene.group.updateMatrixWorld(true);
    scene.group.traverseVisible((o) => {
      if (o instanceof T.Mesh && o.geometry.attributes.localCell) {
        const { position, localCell } = o.geometry.attributes;
        assert.equal(position.count, localCell.count);
        assert.ok(localCell.array.every(Number.isFinite));
      }
    });
    assert.equal(
      ray(0),
      cut === 0.19 ? "basal" : cut === 0.35 ? "apical" : cut > 0.38 ? "colloid" : "lining",
    );
  }
  assert.equal(ray(-42), "cell");
  assert.equal(ray(-45.9), "basal");
  assert.equal(ray(-36.82), "apical");
  assert.equal(ray(-50), "red");
  assert.equal(ray(-55.32), "vessel");
  scene.dispose();
  const first = studyFor("thyroid", "follicle~thyroid!!follicles~cell~steady", "run")!;
  assert.equal(first.target, "cell");
  assert.equal(first.thyroid, "steady");
  assert.equal(first.parent, "thyroid~~follicles~steady");
  assert.equal(studyFor("thyroid", "follicle~follicle", "run")!.parent, "thyroid");
  assert.equal(studyFor("brain", "follicle", "run"), null);
});
import { thyroxineAt, thyrocyteScene } from "../../app/body/thyrocyte";
import { magnification, site as carrierSite } from "../../app/body/thyroglobulin";
import { releaseAddress } from "../../app/body/depth";
import hormoneShape from "../../app/body/thyroxine.json" with { type: "json" };
test("A thyroid protein enters before cleavage, binds as T4 and contributes nothing if cleavage is held", () => {
  assert.equal(hormoneShape.element.filter((x) => x === "I").length, 4);
  assert.equal(hormoneShape.bonds.length, 25);
  const parent = "follicle~thyroid!!follicles~cell~steady";
  const view = releaseAddress(parent, 0.5, true, "enzymes");
  const study = studyFor("thyroid", view, "run")!;
  assert.equal(study.releaseDay, 0.5);
  assert.equal(study.blocked, true);
  assert.equal(study.parent, parent);
  assert.equal(study.target, "enzymes");
  const at = thyroxineAt(0.755);
  assert.equal(at.release, 1);
  assert.equal(at.scale, magnification);
  assert.ok(at.pos.distanceTo(carrierSite) < 1e-6);
  assert.ok(thyroxineAt(0).center.y > 6);
  assert.ok(thyroxineAt(0.42).center.y < 1.4);
  assert.ok(thyroxineAt(0.967).pos.y < -8);
  for (let i = 0; i <= 100; i++) {
    const a = thyroxineAt(i / 100),
      b = thyroxineAt(i / 100, true);
    assert.equal(b.scale, 0);
    assert.equal(b.release, 0);
    assert.deepEqual(a.center, b.center);
    if (a.release > 0) assert.ok(a.sealed);
    if (i < 59) assert.ok(a.pos.y > 0);
  }
  const scene = thyrocyteScene(),
    frame = timeline("run", 60)[48];
  for (const t of [0.055, 0.178, 0.335, 0.516, 0.755, 0.967]) {
    const a = thyroxineAt(t);
    scene.update(frame, 0, 0, "", 1, t);
    scene.group.updateMatrixWorld(true);
    const ray = (p: T.Vector3) => new T.Raycaster(p.clone().setZ(25), new T.Vector3(0, 0, -1));
    if (t === 0.055 || t === 0.178) assert.equal(scene.pick(ray(a.center)), "tg");
    scene.group.traverseVisible((obj) => {
      if (obj instanceof T.Mesh) {
        assert.ok(obj.geometry.attributes.position.array.every(Number.isFinite));
        if (obj instanceof T.InstancedMesh)
          assert.ok(
            obj.count <= obj.instanceMatrix.count,
            `${obj.name} ${obj.count}/${obj.instanceMatrix.count}`,
          );
      }
    });
    const atom = a.pos
      .clone()
      .addScaledVector(new T.Vector3().fromArray(hormoneShape.atoms[20]), a.scale * 0.01);
    if (t === 0.755) assert.equal(scene.pick(ray(atom)), "t4");
    scene.update(frame, 0, 0, "", 1, t, false, study);
    scene.group.updateMatrixWorld(true);
    if (t === 0.755) assert.notEqual(scene.pick(ray(atom)), "t4");
  }
  scene.dispose();
});
import { calciumAt } from "../../app/simulation/mineral";
test("Same ionized calcium, a fast gland response, slower blood PTH and delayed kidney action", () => {
  let maxPth = 0,
    maxAction = 0,
    peak = -1,
    lag = -1;
  for (let i = 0; i <= 720; i++) {
    const a = calciumAt(i / 720),
      b = calciumAt(i / 720, "fixed");
    assert.equal(a.calcium, b.calcium);
    assert.equal(b.pth, 1);
    assert.equal(b.release, 1);
    assert.equal(b.escape, 2);
    assert.ok(a.escape > 0.8 && a.escape <= 2);
    assert.ok(Math.abs(a.escape + a.recovered - 100) < 1e-8);
    if (a.pth > maxPth) {
      maxPth = a.pth;
      peak = a.minute;
    }
    if (a.action > maxAction) {
      maxAction = a.action;
      lag = a.minute;
    }
  }
  assert.ok(peak > 24 && lag > peak && lag < 35);
  const a = calciumAt(0.35);
  assert.equal(a.minute, 21);
  assert.equal(a.calcium, 1.12);
  assert.equal(a.release.toFixed(2), "2.80");
  assert.equal(a.pth.toFixed(2), "2.72");
  assert.equal(a.escape.toFixed(2), "1.18");
  const b = calciumAt(32 / 60);
  assert.ok(b.pth > b.release && b.escape < a.escape);
  const d = studyFor("parathyroids", "parathyroid~~~fixed", "run")!;
  assert.equal(studyFor("parathyroids", targetAddress(d, "bed"), "run")!.calcium, "fixed");
});
import { distalScene } from "../../app/body/distal";
import { remaining } from "../../app/body/calciumFlow";
test("Late calcium recovery keeps the same inlet, returns the difference to blood and conserves the selected gland", () => {
  const gland = address("parathyroid", "thyroid~~calcium", "upper-right");
  const v = studyFor("kidneys", address("distal", gland, "cell") + "~fixed", "run")!;
  const w = studyFor("parathyroids", v.parent, "run")!;
  assert.equal(w.calcium, "fixed");
  assert.equal(w.target, "upper-right");
  assert.equal(w.parent, "thyroid~~calcium");
  const active = studyFor("kidneys", address("distal", v.parent, "entry"), "run")!;
  assert.equal(active.parent, gland);
  const frame = timeline("run", 60)[48],
    scene = distalScene();
  const hit = (x: number, y: number) =>
    scene.pick(new T.Raycaster(new T.Vector3(x, y, 51), new T.Vector3(0, 0, -1)));
  for (let i = 0; i <= 120; i++) {
    const t = i / 120;
    const s = calciumAt(t);
    if (t > 0.3) assert.ok(s.relativeTransit > calciumAt(t, "fixed").relativeTransit);
    if (i > 0) assert.ok(s.relativeTransit > calciumAt((i - 1) / 120).relativeTransit);
    assert.ok(Math.abs(s.uptake + s.escape - 8) < 1e-8);
    assert.equal(remaining(s, 0), 8);
    assert.ok(Math.abs(remaining(s, 1) - s.escape) < 1e-8);
    assert.ok(Math.abs(92 + remaining(s, 0) - remaining(s, 1) - s.recovered) < 1e-8);
    scene.update(frame, 0, 0, "", t, t, false, active);
    scene.group.updateMatrixWorld(true);
    scene.group.traverseVisible((o) => {
      if (o instanceof T.InstancedMesh) {
        assert.ok(o.count <= o.instanceMatrix.count, o.name);
        assert.ok(o.instanceMatrix.array.every(Number.isFinite));
      }
    });
    if (i === 0 || i === 60 || i === 120) {
      assert.equal(hit(-18, 1), i ? "lumen" : "wall");
      assert.equal(hit(18, 1), i === 120 ? "lumen" : "wall");
      assert.equal(hit(0, -16.4), "blood");
    }
  }
  scene.dispose();
});
import { remodelScene } from "../../app/body/remodel";
import { boneAt, boneDay } from "../../app/simulation/remodel";
import { bed, depth as pitDepth, surface as upperBone } from "../../app/body/boneLayers";
test("A trabecular packet is removed before deposition, then hardens with a lag and a reversible refill limit", () => {
  const f = timeline("run", 60)[48];
  const parent = address("marrow", "inside", "struts");
  const first = studyFor("bones", address("remodel", parent), "run")!;
  const short = studyFor("bones", address("remodel", parent, "builder") + "~limited", "run")!;
  assert.equal(studyFor("bones", targetAddress(short, "sensor"), "run")!.refill, "limited");
  assert.equal(short.parent, parent);
  let prior = -1;
  for (let i = 0; i <= 300; i++) {
    const t = i / 300,
      a = boneAt(t),
      b = boneAt(t, "limited");
    assert.ok(boneDay(t) > prior);
    prior = a.day;
    assert.equal(a.removed, b.removed);
    for (const v of [a, b]) {
      assert.ok(0 <= v.hardened && v.hardened <= v.formed && v.formed <= v.removed && v.removed <= 1);
      assert.ok(Math.abs(v.osteoid + v.cavity + v.hardened - v.removed) < 1e-8);
      assert.ok(Math.abs(upperBone(0, 0) - bed(0, 0, v) - pitDepth(0, 0) * v.cavity) < 1e-8);
      assert.equal(bed(17, 0, v), upperBone(17, 0));
    }
  }
  assert.equal(boneAt(1).hardened, 1);
  assert.equal(boneAt(1, "limited").hardened, 0.65);
  const view = remodelScene();
  const hit = (x: number, y: number) =>
    view.pick(new T.Raycaster(new T.Vector3(x, y, 36), new T.Vector3(0, 0, -1)));
  const draw = (t: number, u = 1, d = first) => {
    view.update(f, 0, 0, "", u, t, false, d);
    view.group.updateMatrixWorld(true);
    view.group.traverseVisible((m) => {
      if (m instanceof T.InstancedMesh)
        assert.ok(m.count <= m.instanceMatrix.count && m.instanceMatrix.array.every(Number.isFinite));
      if (m instanceof T.Mesh) assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    });
  };
  for (const u of [0, 0.33, 0.51, 0.83, 1]) {
    for (const t of [0, 0.02, 0.206, 0.35, 0.43, 0.57, 0.72, 0.9, 1]) draw(t, u);
  }
  draw(0.206);
  assert.equal(hit(0, 1), "clast");
  draw(0.35);
  assert.notEqual(hit(0, 1), "clast");
  draw(1);
  assert.ok(["bone", "sensor"].includes(hit(0, 0)!));
  draw(1, 1, short);
  const middle = () => {
    const roof = view.group.getObjectByName("bone") as T.Mesh;
    return roof.geometry.getAttribute("position").getY(66 * 69);
  };
  const h = middle();
  draw(1);
  assert.ok(middle() - h > 2.7);
  draw(1);
  assert.ok(["bone", "sensor"].includes(hit(0, 0)!));
  const knee = address("joint", "FJ1433", "femur");
  const region = studyFor("muscle", address("remodel", knee), "run")!;
  assert.equal(region.parent, knee);
  assert.equal(studyFor("muscle", address("remodel", parent), "run"), null);
  view.group.userData.zone = "bone-network";
  draw(0.19, 1, region);
  const scaffold = view.group.getObjectByName("struts") as T.Mesh;
  scaffold.geometry.computeBoundingBox();
  const box = scaffold.geometry.boundingBox!;
  // Guard against a marching surface reaching the triangle budget before
  // the front junctions are present.
  assert.ok(box.min.z < -55 && box.max.z > 4);
  assert.equal(hit(0, 1), "clast");
  assert.equal(hit(-24, 6), "struts");
  assert.equal(hit(-12, 6), "fat");
  assert.ok(region.sites.some((s) => s.id === "fat"));
  const dip = middle();
  view.group.userData.zone = "bone-plate";
  draw(0.19, 1, region);
  assert.equal(middle(), dip);
  assert.ok(!scaffold.visible);
  assert.notEqual(hit(-24, 6), "struts");
  view.group.userData.zone = "bone-network";
  draw(0.19, 1, region);
  assert.ok(scaffold.visible);
  assert.equal(hit(-24, 6), "struts");
  view.dispose();
});
test("The antral squeeze approaches the pylorus before it opens and the liquid edge follows the wall", () => {
  const scene = gastricVista(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  // Check the rendered tissue, independently of the pressure and gate functions.
  function span(name: string, z: number) {
    const p = (scene.group.getObjectByName(name) as T.Mesh).geometry.getAttribute("position");
    let nearest = Infinity,
      low = Infinity,
      high = -Infinity;
    for (let i = 0; i < p.count; i++) {
      const d = Math.abs(p.getZ(i) - z);
      if (d > nearest) continue;
      if (d < nearest) {
        nearest = d;
        low = Infinity;
        high = -Infinity;
      }
      low = Math.min(low, p.getX(i));
      high = Math.max(high, p.getX(i));
    }
    assert.ok(nearest < 0.6);
    return high - low;
  }
  function sample(t: number, frame = f) {
    scene.update(frame, 0, 0, "", 1, t * squeezeSeconds);
    const pool = scene.group.children.find(
      (o) => o.visible && o instanceof T.Mesh && o.geometry.hasAttribute("shore"),
    ) as T.Mesh;
    const wet = pool.geometry.getAttribute("shore");
    const contact = Array.from(wet.array);
    assert.ok(contact.every(Number.isFinite) && contact.some((x) => x < 0) && contact.some((x) => x > 3));
    return { wide: span("lining", 58), narrow: span("wall", 28), gate: span("gate", 0), contact };
  }
  try {
    const rest = sample(0),
      first = sample(0.33),
      next = sample(0.58),
      open = sample(0.68),
      shut = sample(0.96);
    assert.ok(first.wide < 0.76 * rest.wide && first.narrow > 0.95 * rest.narrow);
    assert.ok(next.wide > 0.95 * rest.wide && next.narrow < 0.76 * rest.narrow);
    assert.ok(open.gate > 4 * first.gate && shut.gate < open.gate / 4);
    assert.notDeepEqual(open.contact, shut.contact);
    assert.notDeepEqual(sample(0.68, timeline("drink", 600)[8]).contact, open.contact);
    assert.deepEqual(sample(0.68), open);
    assert.deepEqual(sample(1), rest);
  } finally {
    scene.dispose();
  }
});

test("Stomach markings stay on the same tissue through a squeeze and across the open cut", () => {
  const food = timeline("meal", 75, false, null, "mixed")[48];
  for (const view of [stomachScene(), gastricVista()]) {
    const wall = view.group.getObjectByName("lining") as T.Mesh;
    const at = (phase: number, cut: number) => {
      view.update(food, 0, 0, "", cut, phase * squeezeSeconds);
      const pos = wall.geometry.getAttribute("position");
      const rest = wall.geometry.getAttribute("liningRest");
      assert.equal(pos.count, rest.count);
      return [Float32Array.from(pos.array), Float32Array.from(rest.array)];
    };
    const [relaxed, before] = at(0, 1);
    const [contracted, during] = at(0.37, 1);
    assert.deepEqual(before, during);
    assert.ok(contracted.some((v, i) => Math.abs(v - relaxed[i]) > 2));
    assert.ok(during.every(Number.isFinite));
    const [, half] = at(0.37, 0.5);
    // The central meridian on the far wall is the same through every opening.
    const stride = before.length === 138 * 225 * 3 ? 225 : 205;
    for (let j = ((stride - 1) / 2) * 3; j < before.length; j += stride * 3) {
      assert.deepEqual(half.slice(j, j + 3), before.slice(j, j + 3));
    }
    const [again] = at(0, 1);
    assert.deepEqual(relaxed, again);
    view.dispose();
  }
});
test("The gastric wall keeps its inlet, curvatures, outlet and bowel registered through a cut and a squeeze", () => {
  const view = stomachScene(),
    full = timeline("meal", 75, false, null, "mixed")[48];
  const outer = ["entry", "muscle", "gate", "duodenum"].map(
    (k) => view.group.getObjectByName(k) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>,
  );
  const tissue = outer[1].geometry,
    points = tissue.attributes.position,
    uv = tissue.attributes.uv;
  for (const mesh of outer) {
    assert.equal(mesh.geometry.attributes.position, points);
    assert.equal(mesh.material.map, outer[1].material.map);
  }
  const phase = (opening: number, t: number, f = full) => {
    view.update(f, 0, 0, "", opening, t);
    view.group.updateMatrixWorld(true);
  };
  phase(0, 0);
  const a = 109 * 120;
  const v = (k: number) => new T.Vector3().fromBufferAttribute(points, k);
  const original = v(a),
    edge = v(0);
  const registered = uv.getY(a);
  phase(0, 2);
  assert.equal(uv.getY(a), registered);
  assert.ok(v(a).distanceTo(original) > 4);
  assert.ok(v(0).distanceTo(edge) < 1e-6);
  const center = v(a + 54),
    middle = uv.getY(a + 54);
  phase(1, 2);
  assert.ok(v(a + 54).distanceTo(center) < 1e-6);
  assert.equal(uv.getY(a + 54), middle);
  phase(0, 0);
  assert.ok(v(a).distanceTo(original) < 1e-6);
  phase(0, 0, timeline("run", 60)[48]);
  assert.ok(v(a).distanceTo(original) > 2);
  view.dispose();
});
import { gatePulse, pulseSpan, squeezeSeconds } from "../../app/body/gastric";
test("Across the stomach cut the outflow shares the last wet edge and travels after the pylorus closes", () => {
  const view = stomachScene();
  const point = (m: T.Mesh, k: number) =>
    new T.Vector3().fromBufferAttribute(m.geometry.getAttribute("position"), k);
  const get = (name: string) => view.group.children.find((m) => m.visible && m.userData[name]) as T.Mesh;
  const ring = view.group.children.filter((m) => m.name === "gate").at(-1) as T.Mesh;
  const wall = view.group.getObjectByName("lining") as T.Mesh;
  const width = (mesh: T.Mesh, row: number, columns: number) =>
    point(mesh, row * (columns + 1)).distanceTo(point(mesh, row * (columns + 1) + columns));
  const meal = timeline("meal", 75, false, null, "mixed"),
    water = timeline("drink", 600);
  for (const f of [meal[8], meal[48], meal[135], water[15], water[58]]) {
    for (const phase of [0, 0.32, 0.46, 0.54, 0.68, 0.75, 0.83, 0.91, 0.96]) {
      view.update(f, 0, 0, "", 1, squeezeSeconds * phase);
      const pool = get("poolFace"),
        jet = get("outlet");
      assert.ok(pool && jet);
      const positions = pool.geometry.getAttribute("position");
      for (let j = 0; j <= 88; j++) {
        assert.ok(point(pool, positions.count - 89 + j).distanceTo(point(jet, j)) < 1e-5);
      }
      const opening = width(ring, 8, 224);
      const passing = width(jet, 24, 88);
      assert.ok(passing < opening);
      if (!gatePulse(phase)) assert.equal(passing, 0);
      if (phase === 0.68) assert.ok(passing > 1);
      if (phase === 0.96)
        assert.ok(width(jet, 54, 88) > 2, "the released portion is downstream of the closed ring");
    }
  }
  const squeeze = (t: number) => {
    view.update(meal[48], 0, 0, "", 1, t * squeezeSeconds);
    return [width(wall, 135 - 23, 224), width(wall, 155 - 23, 224)];
  };
  const open = squeeze(0),
    near = squeeze(0.59),
    end = squeeze(0.74);
  assert.ok(near[0] < 0.65 * open[0] && near[1] > 0.9 * open[1]);
  assert.ok(end[0] > 0.9 * open[0] && end[1] < 0.65 * open[1]);
  assert.deepEqual(squeeze(0.59), near);
  view.update(meal[0], 0, 0, "", 1, 0.68 * squeezeSeconds);
  assert.ok(!get("outlet"), "no portion before the meal begins to leave");
  view.dispose();
});
test("One gate and advancing portion for the cut, along the passage and around the bend", () => {
  const foods = [timeline("drink", 600)[12], timeline("meal", 75, false, null, "mixed")[90]];
  const ring = crossSection(pylorusAt / crossSection(1).s);
  for (const f of foods) {
    const load = gastricState(f);
    assert.ok(load.rate > 0);
    for (let i = 0; i < 100; i++) {
      const phase = i / 100,
        seconds = phase * squeezeSeconds,
        t = gatePulse(phase);
      const a = entryAt(f, seconds),
        exit = passing(ring, a);
      assert.equal(a.received, load.rate);
      assert.ok(Math.abs(exit.pulse - t) < 1e-8);
      // The ring follows the same normalized cycle in every section.
      const open = gastricMotion(load, releasePhase * squeezeSeconds).gate;
      assert.ok(open > 0 && Math.abs(a.motion.gate - t * open) < 1e-12);
      assert.equal(t === 0, exit.fluid < 1e-6);
      assert.ok(Math.abs(gatePulse(phase + 0.25, pulseSpan * 0.25) - t) < 1e-9);
    }
  }
  assert.equal(gatePulse(0.39), 0);
  assert.equal(gatePulse(0.68), 1);
  assert.equal(gatePulse(0.92), 0);
  assert.equal(gatePulse(0.92, 0.24 * pulseSpan), 1);
});
import { mouthfulAt } from "../../app/body/bolus";
test("Chewed mouthfuls split over the meal and turn back at the outlet. Water carries none.", () => {
  const mixed = timeline("meal", 75, false, null, "mixed"),
    water = timeline("drink", 600);
  const first = gastricState(mixed[1]),
    last = gastricState(mixed[90]);
  assert.ok(mouthfulAt(1, first, 0.68).spread < mouthfulAt(1, last, 0.68).spread);
  assert.ok(mouthfulAt(0, first, 0.68).z + 9 < mouthfulAt(0, first, 0.92).z);
  assert.ok(mouthfulAt(2, last, 0.92).scale < mouthfulAt(2, first, 0.92).scale);
  const q = new T.Vector3(),
    matrix = new T.Matrix4();
  for (const v of [stomachScene(), gastricVista()]) {
    const pieces = v.group.children.filter((o) => o.userData.crumb) as T.InstancedMesh[];
    assert.equal(pieces.length, 19);
    const isCut = !!v.group.getObjectByName("muscle");
    for (const sample of [1, 16, 90]) {
      for (const t of [0, 0.17, 0.38, 0.57, 0.68, 0.76, 0.87, 0.96]) {
        v.update(mixed[sample], 0, 0, "", 1, t * squeezeSeconds);
        const rim = (v.group.getObjectByName("muscle") as T.Mesh | undefined)?.geometry.getAttribute(
          "position",
        );
        const outline = new T.Shape();
        if (rim) {
          const surface = (v.group.getObjectByName("muscle") as T.Mesh).geometry;
          const uv = surface.getAttribute("uv");
          let stride = 1;
          while (stride < uv.count && uv.getX(stride) === uv.getX(0)) stride++;
          assert.ok(stride < uv.count);
          for (let i = 0; i < rim.count; i += stride) outline.lineTo(rim.getX(i), rim.getY(i));
          for (let i = rim.count - 1; i >= 0; i -= stride) outline.lineTo(rim.getX(i), rim.getY(i));
        }
        const border = outline.getPoints().slice(1);
        for (const m of pieces) {
          const a = m.geometry.getAttribute("position");
          for (let i = 0; i < m.count; i++) {
            m.getMatrixAt(i, matrix);
            assert.ok(matrix.elements.every(Number.isFinite));
            for (let j = 0; j < a.count; j += 41) {
              q.fromBufferAttribute(a, j).applyMatrix4(matrix);
              if (isCut) {
                let inside = false;
                for (let k = 0, last = border.at(-1)!; k < border.length; last = border[k++]) {
                  const b = border[k];
                  if (
                    b.y > q.y !== last.y > q.y &&
                    q.x < ((last.x - b.x) * (q.y - b.y)) / (last.y - b.y) + b.x
                  )
                    inside = !inside;
                }
                assert.ok(inside, [sample, t, i, q.x, q.y].join(","));
              } else assert.ok(q.z > 0);
            }
          }
        }
      }
    }
    v.update(water[4], 0, 0, "", 1, 1);
    assert.ok(pieces.every((m) => !m.visible && !m.count));
    v.dispose();
  }
});
import {
  transferReading,
  emptyingTarget,
  startSplit,
  advanceSplit,
  endSplit,
} from "../../app/body/GastricCycle";
test("A gastric window carries the selected nutrient, water and return address across the opening", () => {
  const f = timeline("meal", 75, false, null, "mixed")[90];
  for (const portion of ["Carbs", "Protein", "Fat"] as const) {
    const a = transferReading(f, portion, false, true),
      b = transferReading(f, portion, false, false);
    const key = portion === "Carbs" ? "mealDigest" : portion === "Protein" ? "proteinDigest" : "fatDigest";
    assert.ok(a.endsWith(portion.toLowerCase()) && b.endsWith(portion.toLowerCase()));
    assert.ok(Math.abs(parseFloat(a) + parseFloat(b) - f[key]) < 0.105);
  }
  const w = timeline("drink", 600)[15];
  assert.equal(transferReading(w, "Carbs", true, false), "213 mL");
  for (const key of ["bend", "antrum"] as const) {
    const parent = "activity~" + key;
    const study = studyFor(key === "antrum" ? "stomach" : "gut", address(key, parent), "meal", true)!;
    assert.equal(study.parent, parent);
    assert.equal(study.back, "Back to transfer");
    assert.equal(emptyingTarget(study.parent), key);
  }
});
import { eveningAt, readTime } from "../../app/simulation/evening";
test("A light interval changes the pineal signal without moving the body clock. Output recovers before the level in blood.", () => {
  for (let i = 0; i <= 1440; i++) {
    const t = i / 1440,
      dim = eveningAt(t),
      lit = eveningAt(t, "room");
    assert.equal(dim.clock, lit.clock);
    for (const v of [dim, lit])
      for (const n of [v.light, v.clock, v.relay, v.release, v.blood]) assert.ok(n >= 0 && n <= 1);
    if (i < 540) assert.deepEqual(dim, lit);
    if (i < 540 || i >= 660) assert.equal(lit.relay, dim.relay);
    else assert.ok(lit.relay < dim.relay);
    assert.deepEqual(eveningAt(Number(t.toFixed(6)), "room"), lit);
  }
  assert.equal(readTime(0), "12:00");
  assert.equal(readTime(0.5), "00:00");
  assert.equal(readTime(1), "12:00");
  const a = eveningAt(10.5 / 24),
    b = eveningAt(10.5 / 24, "room"),
    out = eveningAt(11.25 / 24, "room");
  assert.ok(a.blood > b.blood * 3);
  assert.ok(out.relay > out.release && out.release > 2 * out.blood && out.blood > b.blood);
  const d = studyFor("pineal", "night~~~room", "run")!;
  const picked = studyFor("pineal", targetAddress(d, "clock"), "run")!;
  assert.equal(picked.evening, "room");
  assert.equal(picked.target, "clock");
  const cache = new Map();
  const player = clockFor(cache, d, true)!;
  assert.equal(readTime(player.current), "22:30");
  assert.equal(stepsOf(d)[stepAt(stepsOf(d), player.current)].name, "Late evening");
  assert.equal(clockFor(cache, picked, true), player);
});
test("Pineal section shares the chosen evening, including a light switch while inspecting the gland", () => {
  const d = studyFor("pineal", "pineal~night!!gland~~room", "run")!;
  assert.equal(d.parent, "night~~gland~room");
  const bed = studyFor("pineal", targetAddress(d, "cells"), "run")!;
  const parent = studyFor("pineal", bed.parent, "run")!;
  assert.equal(bed.evening, "room");
  assert.equal(parent.evening, "room");
  assert.equal(parent.target, "gland");
  const clocks = new Map();
  const c = clockFor(clocks, bed, true)!;
  c.seek(675 / 1440);
  assert.equal(clockFor(clocks, parent, true)?.current, 675 / 1440);
  const dim = studyFor("pineal", "pineal~night!!gland!room~vessel", "run")!;
  assert.equal(dim.parent, "night~~gland");
  assert.equal(dim.evening, "dim");
  assert.equal(clockFor(clocks, dim, true), c);
});
import { selectionAt } from "../../app/simulation/thymocyte";
test("A thymocyte can miss a cortical survival signal, be cleared later, or reach the blood", () => {
  for (const mode of ["survives", "strong", "miss"] as const) {
    let departed = 0,
      cleared = 0;
    for (let i = 0; i <= 1000; i++) {
      const s = selectionAt(i / 1000, mode);
      assert.ok(s.exit >= departed && s.clearance >= cleared);
      if (mode === "miss") assert.ok(s.phase <= 0.38 && s.signal === 0);
      if (mode === "strong") assert.ok(s.phase <= 0.702);
      if (mode !== "survives") assert.equal(s.exit, 0);
      else assert.equal(s.clearance, 0);
      cleared = s.clearance;
      departed = s.exit;
    }
    assert.equal(departed + cleared, 1);
  }
  assert.deepEqual(selectionAt(0.38), selectionAt(0.38, "strong"));
  assert.equal(selectionAt(0.55, "miss").site, "removal");
  assert.equal(selectionAt(0.55, "strong").site, "medulla");
  assert.equal(selectionAt(0.7, "strong").signal, 1);
  assert.equal(selectionAt(0.95, "strong").site, "cleared");
  assert.equal(selectionAt(0.95).site, "blood");
  const scene = studyFor("thymus", "thymus~~~miss", "run")!;
  const site = studyFor("thymus", targetAddress(scene, "medulla"), "run")!;
  assert.equal(site.selection, "miss");
  assert.equal(stepsOf(site).at(-1)?.name, "No exit");
});
import { lymphNodeScene } from "../../app/body/lymphNode";
import { patrolSpot } from "../../app/body/venule";
import { patrolAt } from "../../app/simulation/patrol";
test("The same T cell enters at a venule, leaves via lymph or stays in blood. The exposed wall is pickable and the capsule hides it.", () => {
  const s = lymphNodeScene(),
    frame = timeline("run", 60)[48];
  const ray = (x: number, y: number) =>
    s.pick(new T.Raycaster(new T.Vector3(x, y, 48), new T.Vector3(0, 0, -1)));
  const cross = patrolSpot(patrolAt(0.272));
  for (const cut of [0, 0.27, 0.4, 1]) {
    s.update(frame, 0, 0, "", cut, 0.272);
    s.group.updateMatrixWorld(true);
    assert.equal(ray(cross.x, cross.y), cut < 0.4 ? "shell" : "patrol");
  }
  for (const mode of ["enter", "pass"] as const) {
    const d = studyFor("vessels", "node~thymus~~" + mode, "run")!;
    assert.equal(d.parent, "thymus");
    assert.equal(d.patrol, mode);
    assert.equal(studyFor("vessels", targetAddress(d, "hev"), "run")?.patrol, mode);
    let prev = patrolSpot(patrolAt(0, mode));
    for (let j = 0; j <= 1000; j++) {
      const f = patrolAt(j / 1000, mode);
      assert.ok(Math.abs(f.blood + f.tissue + f.lymph - 1) < 1e-9);
      if (mode === "pass") assert.equal(f.blood, 1);
      const pos = patrolSpot(f);
      assert.ok(pos.distanceTo(prev) < 0.153, "A continuous path at " + f.t + " in " + mode);
      prev = pos;
    }
    for (const t of [0.06, 0.175, 0.272, 0.354, 0.419, 0.544, 0.706, 0.823, 0.946]) {
      s.update(frame, 0, 0, "", 1, t, false, d);
      s.group.updateMatrixWorld(true);
      const p = patrolSpot(patrolAt(t, mode));
      assert.equal(ray(p.x, p.y), "patrol");
    }
  }
  assert.equal(studyFor("vessels", "node~thymus!!!miss", "run")?.parent, "activity");
  assert.ok(patrolAt(0.272).compression > 0.99);
  assert.equal(patrolAt(1).lymph, 1);
  assert.equal(patrolAt(1, "pass").lymph, 0);
  assert.ok(patrolSpot(patrolAt(0.946)).distanceTo(patrolSpot(patrolAt(0.946, "pass"))) > 4);
  s.dispose();
});
import { returnAt } from "../../app/simulation/return";
import { returnPosition } from "../../app/body/lymphMap";
test("Both exits share the groin. Only a cell that entered lymph needs the thoracic duct to rejoin blood.", () => {
  const start = returnPosition(returnAt(0));
  for (const mode of ["pass", "enter"] as const) {
    const d = studyFor("vessels", "drainage~node!thymus!hev~~" + mode, "run")!;
    assert.equal(d.patrol, mode);
    assert.equal(studyFor("vessels", d.parent, "run")?.target, "hev");
    assert.equal(studyFor("vessels", d.parent, "run")?.patrol, mode);
    const clicked = studyFor("vessels", targetAddress(d, "angle"), "run")!;
    assert.equal(clicked.patrol, mode);
    assert.equal(clicked.parent, d.parent);
    let prev = start;
    for (let j = 0; j <= 1000; j++) {
      const s = returnAt(j / 1000, mode);
      assert.equal(s.backInBlood, mode === "pass" || j >= 844);
      const p = returnPosition(s);
      assert.ok(p.distanceTo(prev) < 1.45, "discontinuous " + j + " " + mode);
      prev = p;
    }
    assert.ok(mode === "pass" ? prev.y < 1300 : prev.y > 1340);
  }
  assert.ok(returnPosition(returnAt(0.82)).y > 1424);
  assert.ok(returnPosition(returnAt(0.82, "pass")).y < 1220);
});
import * as pumpCycle from "../../app/simulation/collector";
import { leaflet as collectorValve } from "../../app/body/collectorWall";
import { collectorScene } from "../../app/body/collector";
test("A lymph pump moves fluid through two matching pairs of leaflets. A gap sends a third of the same squeeze back.", () => {
  const {
    collectorAt,
    upstreamCell,
    downstreamCell,
    inletX,
    outletX,
    lymphPosition,
    upstream,
    displacement,
    bore,
  } = pumpCycle;
  const view = collectorScene(),
    frame = timeline("run", 60)[48];
  const ray = (x: number, y: number) =>
    view.pick(new T.Raycaster(new T.Vector3(x, y, 40), new T.Vector3(0, 0, -1)));
  for (const leak of [false, true]) {
    let previous = lymphPosition(upstreamCell, collectorAt(0, leak));
    for (let i = 0; i <= 200; i++) {
      const s = collectorAt(i / 200, leak);
      assert.ok(Math.abs(s.filled - s.stored - s.forward - s.returning) < 1e-8);
      assert.ok(Math.abs(upstream(20, s.contraction) - upstream(20, 1) - displacement * s.stored) < 1e-6);
      const x = lymphPosition(upstreamCell, s),
        y = lymphPosition(downstreamCell, s);
      assert.ok(x < y && Math.abs(previous - x) < 0.17);
      assert.ok(
        Math.abs(upstream(x, s.contraction) - upstreamCell - displacement * (s.filled - s.returning)) < 1e-6,
      );
      if (s.inlet === 0) assert.ok(s.filled ? x > inletX + 0.5 : x < inletX - 0.5);
      if (s.outlet === 0) assert.ok(Math.abs(y - outletX) > 0.5);
      if (s.t > 0.463) assert.ok(leak ? x <= previous + 1e-6 : Math.abs(previous - x) < 1e-6);
      previous = x;
      for (const [tip, open] of [
        [inletX, s.inlet],
        [outletX, s.outlet],
      ]) {
        for (const z of [-1, -0.7, 0, 0.7, 1]) {
          const a = collectorValve(tip, 1, 0, z, s, open);
          assert.ok(Math.abs(Math.hypot(a.y, a.z) - bore(a.x, s)) < 1e-7);
          if (!open)
            assert.ok(
              collectorValve(tip, -1, 1, z, s, open).distanceTo(collectorValve(tip, 1, 1, z, s, open)) < 1e-7,
            );
        }
      }
    }
    const end = collectorAt(1, leak);
    assert.equal(lymphPosition(upstreamCell, end) < inletX, leak);
    assert.ok(lymphPosition(downstreamCell, end) > outletX);
    assert.ok(Math.abs(end.forward - (leak ? 2 / 3 : 1)) < 1e-6);
    const d = studyFor("vessels", "collector~drainage!node%21activity!leg~~" + (leak ? "leak" : ""), "run")!;
    assert.equal(studyFor("vessels", targetAddress(d, "outlet"), "run")?.leak, leak);
    const s = collectorAt(0.744, leak);
    for (const cut of [0, 1]) {
      view.update(frame, 0, 0, "", cut, 0.744, false, d);
      view.group.updateMatrixWorld(true);
      assert.equal(ray(-9.5, 1.8), cut ? "inlet" : "wall");
      assert.equal(ray(7, 2.95), cut ? "outlet" : "wall");
      assert.equal(ray(lymphPosition(upstreamCell, s), 0), cut ? "flow" : "wall");
      assert.equal(ray(0, 1.74), cut ? "lining" : "wall");
    }
  }
  view.dispose();
});
import { nextStop, exampleHere } from "../../app/body/routes";
test("Following from a selected organ stays relevant. The body keeps its starting stop, and swap examples open working interiors.", () => {
  assert.equal(nextStop("run", null)?.[0], "lungs");
  assert.equal(nextStop("meal", null)?.[0], "stomach");
  assert.equal(nextStop("drink", "stomach")?.[0], "gut");
  assert.equal(nextStop("run", "stomach"), undefined);
  assert.equal(nextStop("meal", "skin"), undefined);
  assert.equal(nextStop("heat", "liver"), undefined);
  for (const focus of ["stomach", "gut", "liver", "pancreas", "skin", "kidneys", "bladder"] as const) {
    const ex = exampleHere("run", focus, "")!;
    assert.notEqual(ex.id, "run");
    assert.ok(studyFor(focus, ex.view, ex.id, ex.recipe === "mixed"));
    assert.equal(exampleHere(ex.id, focus, ex.view), undefined);
  }
  for (const k of ["cutaway", "antrum", "gland"] as const) {
    const prior = k + "~surface~gate";
    assert.equal(exampleHere("run", "stomach", prior, k)?.view, prior);
  }
  assert.equal(exampleHere("drink", "stomach", "cutaway", "cutaway"), undefined);
  assert.equal(exampleHere("run", "gut", "flora", "flora"), undefined);
});
import { parietalAt } from "../../app/simulation/parietal";
import { parietalScene } from "../../app/body/parietal";
test("A parietal cell can deliver membrane without delivering new acid. Both views keep the gland and meal.", () => {
  const view = parietalScene(),
    parent = "gland~cutaway!antrum~parietal";
  const d = studyFor("stomach", address("parietal", parent, "pump") + "~locked", "meal", true)!;
  const selected = studyFor("stomach", targetAddress(d, "reserve"), "meal", true)!;
  assert.equal(selected.parent, parent);
  assert.ok(selected.blocked);
  assert.equal(selected.target, "reserve");
  for (let i = 0; i <= 100; i++) {
    const a = parietalAt(i / 100),
      b = parietalAt(i / 100, true);
    assert.equal(a.delivery, b.delivery);
    assert.equal(a.membrane, b.membrane);
    assert.ok(a.membrane >= a.acid && a.acid >= a.outlet);
    assert.equal(b.acid, 0);
    assert.equal(b.outlet, 0);
  }
  const frame = timeline("meal", 75, false, "acidity", "mixed")[48];
  const count = (id: string) =>
    view.group.children.reduce(
      (n, p) => (p.name === id && p instanceof T.InstancedMesh ? n + p.count : n),
      0,
    );
  const ray = (x: number, y: number) =>
    view.pick(new T.Raycaster(new T.Vector3(x, y, 40), new T.Vector3(0, 0, -1)));
  view.update(frame, 0, 0, "", 1, 0.04);
  const stored = count("reserve"),
    pumps = count("pump");
  const shot = (off: boolean) => {
    view.update(frame, 0, 0, "", 1, 0.94, false, off ? d : undefined);
    view.group.updateMatrixWorld(true);
    assert.ok(count("reserve") > 0 && count("reserve") < stored / 2);
    assert.ok(count("pump") > pumps);
    assert.equal(ray(-3, -6), "nucleus");
    assert.equal(ray(2, 22), "channel");
    assert.equal(ray(1, -44), "blood");
    const face = view.group.children.find((o) => o.name === "channel") as T.Mesh<T.BufferGeometry>;
    return {
      xyz: face.geometry.getAttribute("position").array.slice(),
      ink: face.geometry.getAttribute("color").array.slice(),
    };
  };
  const on = shot(false),
    off = shot(true);
  assert.equal(parietalAt(0.94).outlet, 1);
  assert.deepEqual(on.xyz, off.xyz);
  assert.notDeepEqual(on.ink, off.ink);
  assert.deepEqual(on, shot(false));
  view.dispose();
});
import { gastricGateAt } from "../../app/body/potassiumSite";
import { gastricPumpScene } from "../../app/body/gastricPump";
import { acidGateAddress } from "../../app/body/depth";
import gastricCoords from "../../app/body/gastricPump.json" with { type: "json" };
test("An occupied gastric gate leaves gland potassium outside. Clearing it restores the captured site and parent cell.", () => {
  const g = gastricCoords;
  assert.equal(g.ligand.length, 24);
  assert.equal(g.bonds.length, 26);
  assert.equal(g.oxygens.length, 6);
  for (const [, o] of g.oxygens) assert.ok(Math.hypot(...o) > 21 && Math.hypot(...o) < 36);
  const scene = gastricPumpScene(),
    frame = timeline("meal", 75)[0];
  const cell = address(
    "parietal",
    address("gland", address("antrum", "cutaway", "juice"), "parietal"),
    "pump",
  );
  const off = studyFor("stomach", address("acid-gate", cell + "~locked", "site"), "meal")!;
  assert.equal(off.parent, cell + "~locked");
  assert.ok(off.blocked);
  const enabled = studyFor("stomach", acidGateAddress(off, false, "potassium"), "meal")!;
  assert.ok(!enabled.blocked);
  assert.equal(enabled.parent, cell);
  for (let i = 0; i <= 90; i++) {
    const active = gastricGateAt(i / 90);
    const blocked = gastricGateAt(i / 90, true);
    assert.equal(blocked.k.y, 5.5);
    assert.equal(blocked.held, 0);
    if (active.held) assert.ok(active.released);
    if (active.seated) assert.ok(active.k.length() < 0.00001);
  }
  const at = (t: number, x: number, study = enabled) => {
    scene.update(frame, 0, 0, "", 1, t, false, study);
    scene.group.updateMatrixWorld(true);
    return scene.pick(new T.Raycaster(new T.Vector3(x, 0, 20), new T.Vector3(0, 0, -1)));
  };
  assert.equal(at(0.04, 0), "hydrogen");
  assert.equal(at(0.94, 0), "potassium");
  assert.equal(at(0.94, 0, off), "site");
  scene.dispose();
});
import { barrierAt, bufferReading, sampleLayer } from "../../app/simulation/gastricBarrier";
import { barrierScene } from "../../app/body/mucusBarrier";
test("The same acid pulse faces two buffer supplies. Neutralization consumes matching amounts and the probe follows the gel.", () => {
  for (let j = 0; j <= 200; j++) {
    const s = barrierAt(j / 200),
      thin = barrierAt(j / 200, true);
    assert.equal(s.delivered, thin.delivered);
    for (const run of [s, thin]) {
      assert.ok(run.acid.every((x) => x >= 0) && run.base.every((x) => x >= 0));
      assert.ok(Math.abs(run.acid.reduce((a, b) => a + b) + run.consumed - run.delivered) < 1e-9);
      assert.ok(Math.abs(run.base.reduce((a, b) => a + b) + run.consumed - run.supplied) < 1e-9);
    }
    if (j > 184) assert.equal(bufferReading(thin, 1), "Acid present");
    assert.equal(bufferReading(s, 1), "Buffered");
  }
  assert.equal(bufferReading(barrierAt(0.97), 0), "Acid present");
  const control = barrierAt(0.6),
    limited = barrierAt(0.6, true);
  assert.ok(sampleLayer(control, 0.5).base > sampleLayer(limited, 0.5).base);
  const view = barrierScene(),
    frame = timeline("meal", 75, false, null, "mixed")[48];
  view.update(frame, 0, 0, "", 1, 0.97);
  view.group.updateMatrixWorld(true);
  const ray = (y: number) => view.pick(new T.Raycaster(new T.Vector3(0, y, 72), new T.Vector3(0, 0, -1)));
  assert.equal(ray(27), "juice");
  assert.equal(ray(-21), "cells");
  assert.equal(ray(-33), "blood");
  const low = Number(ray(0)?.slice(4)),
    high = Number(ray(20)?.slice(4));
  assert.ok(low > 70 && low < 90 && high > 0 && high < 25);
  view.dispose();
});
test("Food above the mucus, mucus release and bicarbonate replenishment can change independently", () => {
  const scene = barrierScene();
  const meal = timeline("meal", 75, false, null, "mixed");
  const water = timeline("drink", 750)[12];
  const marked = (key: string) => scene.group.children.find((o) => o.userData[key]) as T.InstancedMesh;
  const flakes = marked("suspended"),
    mucus = marked("mucus"),
    buffer = marked("buffer");
  const shape = (m: T.InstancedMesh) => Array.from(m.instanceMatrix.array.slice(0, 16 * m.count));
  const view = studyFor("stomach", "barrier~gland!cutaway!mucus", "meal", true)!;
  const draw = (frame: typeof water, t: number, blocked = false) => {
    scene.update(frame, 0, 0, "", 0.62, t, false, { ...view, blocked });
    return { film: shape(mucus), base: shape(buffer), food: shape(flakes) };
  };
  const a = draw(meal[48], 0.45);
  assert.ok(a.food.length > 0 && a.film.length > 0 && a.base.length > 0);
  const reduced = draw(meal[48], 0.45, true);
  assert.deepEqual(a.film, reduced.film);
  assert.deepEqual(a.food, reduced.food);
  assert.notDeepEqual(a.base, reduced.base);
  const clear = draw(water, 0.45);
  assert.equal(clear.food.length, 0);
  assert.ok(!flakes.visible);
  assert.deepEqual(clear.film, a.film);
  assert.deepEqual(clear.base, a.base);
  assert.equal(draw(timeline("run", 60)[48], 0.45).food.length, 0);
  assert.ok(draw(meal[240], 0.45).food.length < a.food.length);
  assert.notDeepEqual(draw(meal[48], 0.61).film, a.film);
  assert.deepEqual(draw(meal[48], 0.45), a);
  scene.dispose();
});
import { liverLobule } from "../../app/body/liverLobule";
import { lobularPaths, openings } from "../../app/body/lobularPaths";

test("All sinusoid branches take red cells from a real portal or arterial inlet to the central outlet", async () => {
  const { bloodAt, bloodTrails, centralRadius } = await import("../../app/body/lobularPaths");
  const { channelSurface, channelResolution } = await import("../../app/body/sinusoidalBed");
  const paths = lobularPaths(),
    tracks = bloodTrails(paths),
    p = new T.Vector3(),
    q = new T.Vector3();
  const branches = paths.filter((f) => f.role !== "bile");
  const covered = new Set(tracks.flatMap((tr) => tr.steps));
  assert.deepEqual(covered, new Set(branches));
  assert.ok(tracks.length > 20);
  const seen = new Set<string>();
  for (const t of tracks) {
    const inlet = t.steps[0];
    assert.ok(inlet.role !== "bile");
    const start = openings(t.source)[inlet.role];
    bloodAt(t, 0, p);
    assert.equal(Math.hypot(start.x - p.x, start.y - p.y), 0);
    seen.add(t.source + "-" + inlet.role);
    for (let i = 0; i < t.steps.length - 1; i++) {
      const stop = t.ends[i] / t.length;
      bloodAt(t, stop - 0.00001, p);
      bloodAt(t, stop + 0.00001, q);
      assert.ok(p.distanceTo(q) < 0.01);
      assert.equal(t.steps[i].curve.points.at(-1), t.steps[i + 1].curve.points[0]);
    }
    bloodAt(t, 1, p);
    assert.ok(p.length() < centralRadius);
  }
  assert.equal(seen.size, 12);
  const geom = channelSurface(paths);
  const z = geom.getAttribute("position"),
    uv = geom.getAttribute("uv");
  assert.equal(z.count, uv.count);
  assert.ok(z.array.every(Number.isFinite));
  const progress = geom.getAttribute("mealProgress");
  assert.equal(progress.count, z.count);
  assert.ok(progress.array.every(Number.isFinite));
  // The hormone front still uses radial depth. The meal follows curved tributaries.
  assert.ok(progress.array.some((v, i) => Math.abs(v - uv.getX(i)) > 1));
  const ring = new Map<string, T.Vector2>();
  for (let j = 0; j < z.count; j++)
    ring.set(
      Math.round(z.getX(j) * channelResolution) + "," + Math.round(z.getY(j) * channelResolution),
      new T.Vector2(uv.getX(j), uv.getY(j)),
    );
  for (const f of branches) {
    if (f.role !== "portal") continue;
    for (const k of [0, 0.25, 0.5, 0.75, 1]) {
      const p = f.curve.getPointAt(k);
      const slot = ring.get(Math.round(p.x * channelResolution) + "," + Math.round(p.y * channelResolution));
      assert.ok(slot && slot.y < 0.45);
      assert.ok(Math.abs(slot.x - (53 - Math.hypot(p.x, p.y))) < 0.2);
    }
  }
  geom.dispose();
});
test("Selecting an actual cell on a sinusoid preserves its location and traces a continuous route to the centre", async () => {
  const { bloodAt, bloodTrails } = await import("../../app/body/lobularPaths");
  const s = liverLobule(),
    f = timeline("meal", 75, false, null, "mixed")[48],
    tracks = bloodTrails(lobularPaths());
  const dFor = (n: number) =>
    studyFor("liver", address("sinusoids", "portal-glucose", "cell-" + n), "meal", true)!;
  assert.equal(dFor(tracks.length).lobularCell, undefined);
  const p = new T.Vector3(),
    matrix = new T.Matrix4();
  s.update(f, 0, 0, "", 1);
  s.group.updateMatrixWorld(true);
  const moving = s.group.children.find(
    (a) => a.name === "blood" && a instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const bed = s.group.children.find((a) => a.name === "blood" && !(a instanceof T.InstancedMesh)) as T.Mesh;
  let hits = 0;
  for (let k = 0; k < moving.count && hits < 5; k++) {
    moving.getMatrixAt(k, matrix);
    p.setFromMatrixPosition(matrix);
    if (p.length() < 12 || p.length() > 39) continue;
    const hit = s.pick(new T.Raycaster(new T.Vector3(p.x, p.y, 50), new T.Vector3(0, 0, -1)));
    if (!hit?.startsWith("cell-")) continue;
    const [name, phase] = hit.split(":");
    const d = dFor(Number(name.slice(5)));
    s.update(f, 0, 0, d.target, 1, Number(phase), false, d);
    assert.ok(s.follow!.distanceTo(p) < 1.1);
    assert.ok((moving.material as T.Material).opacity < 0.2);
    const mask = bed.geometry.getAttribute("alongCell").array;
    assert.ok(mask.some((x) => x === 1) && mask.some((x) => x === 0));
    s.update(f, 0, 0, "", 1);
    assert.ok(mask.every((x) => !x));
    hits++;
  }
  assert.equal(hits, 5);
  for (const [i, tr] of tracks.entries()) {
    const d = dFor(i),
      r = d.lobularCell!;
    assert.equal(r.arterial, tr.steps[0].role === "artery");
    assert.equal(tracks[r.other].source, tr.source);
    assert.notEqual(dFor(r.other).lobularCell!.arterial, r.arterial);
    if (i > 2) continue;
    for (const step of r.steps) {
      s.update(f, 0, 0, d.target, 1, step.at, false, d);
      bloodAt(tr, step.at, p);
      assert.ok(s.follow!.distanceTo(p) < 0.6);
      assert.equal(d.replay!.label(step.at), step.name);
    }
    assert.ok(s.follow!.length() < 7.6);
  }
  s.dispose();
});

test("A side stream opens the incoming path at the same physical junction on every liver route", async () => {
  const { bloodAt, bloodTrails } = await import("../../app/body/lobularPaths");
  const tracks = bloodTrails(lobularPaths());
  const a = new T.Vector3(),
    b = new T.Vector3();
  for (const [index, t] of tracks.entries()) {
    const path = address("sinusoids", "portal-glucose", "cell-" + index);
    const d = studyFor("liver", path + "~inside", "meal", true)!;
    const next = studyFor("liver", targetAddress(d, "side"), "meal", true)!;
    assert.equal(next.targetGroup, "side");
    assert.equal(next.target, d.target);
    const joins = next.lobularCell!.inlets;
    assert.ok(joins.length > 0);
    assert.equal(joins.length, t.inlets.length);
    for (const [i, j] of joins.entries()) {
      assert.notEqual(index, j.index);
      const incoming = tracks[j.index];
      assert.ok(incoming.steps.includes(t.inlets[i].branch));
      bloodAt(t, j.at, a);
      bloodAt(incoming, j.join, b);
      assert.ok(a.distanceTo(b) < 1e-5);
      bloodAt(t, j.at - 0.01, a);
      bloodAt(incoming, j.join - 0.01, b);
      assert.ok(a.distanceTo(b) > 0.0001);
    }
  }
});

test("The view inside each hepatic sinusoid keeps its joins, clock and inlet", async () => {
  const { channelCourse } = await import("../../app/body/insideSinusoid");
  const { bloodTrails } = await import("../../app/body/lobularPaths");
  const paths = lobularPaths(),
    tracks = bloodTrails(paths);
  for (const t of tracks) {
    const c = channelCourse(paths, t);
    assert.equal(c.length, t.length);
    assert.equal(c.first, t.ends[0]);
    for (const [j, at] of t.ends.slice(0, -1).entries()) {
      const p = t.steps[j].curve.points.at(-1);
      const other = paths.filter(
        (f) =>
          f.role !== "bile" &&
          !t.steps.includes(f) &&
          (f.curve.points[0] === p || f.curve.points.at(-1) === p),
      );
      const forks = c.forks.filter((f) => f.at === at);
      assert.equal(forks.length, other.length);
      assert.equal(
        forks.filter((u) => u.entry).length,
        other.filter((f) => f.curve.points.at(-1) === p).length,
      );
    }
    const p = new T.Vector3();
    for (let u = 0; u <= 1; u += 0.05) {
      const x = c.length * u;
      assert.ok(c.width(x) > 0.55);
      c.centre(x, p);
      assert.equal(p.z, -x);
      assert.ok(p.toArray().every(Number.isFinite));
    }
  }
  const path = address("sinusoids", "portal-glucose", "cell-0"),
    at = (s: string) => studyFor("liver", s, "meal", true)!;
  const d = at(path + "~inside");
  assert.ok(d.lumen);
  assert.equal(d.lobularCell!.index, 0);
  const wall = at(targetAddress(d, "lining"));
  assert.equal(wall.targetGroup, "lining");
  assert.equal(targetAddress(wall, "lining"), path + "~inside");
  const red = at(targetAddress(wall, "red"));
  assert.equal(red.targetGroup, "red");
  assert.equal(red.target, "cell-0");
  assert.ok(!at("sinusoids~portal-glucose~blood~inside").lumen);
  const f = timeline("meal", 75, false, null, "mixed")[48],
    s = liverLobule();
  const update = (d: typeof wall, u: number) => {
    s.update(f, 0, 0, d.target, 1, u, false, d);
    s.group.updateMatrixWorld(true);
  };
  const ray = (x: number, y: number) =>
    new T.Raycaster(new T.Vector3(0, 0, 0.23), new T.Vector3(x, y, -1).normalize());
  update(d, 0.485);
  assert.equal(s.pick(ray(-0.8, 0.01)), "lining");
  assert.equal(s.pick(ray(-0.07, -0.24)), "red");
  update(wall, 0.485);
  assert.equal(s.pick(ray(-0.07, -0.24)), "red");
  update(red, 0.485);
  assert.equal(s.pick(ray(-0.8, 0.01)), "lining");
  const before = s.group.children.find((o) => o.name === "cell")!;
  assert.equal(before.visible, false);
  update(at(path), 0.485);
  assert.equal(before.visible, true);
  const point = s.follow!.clone();
  update(at(path + "~inside"), 0.99);
  update(at(path), 0.485);
  assert.ok(s.follow!.distanceTo(point) < 1e-6);
  s.dispose();
});

test("A shared blood map only carries a liver return when it also carries a route position", async () => {
  const { readView, viewLink } = await import("../../app/body/viewLink");
  const source = "sinusoids~liver-cut!protein-body!FJ1893~central";
  const params = new URLSearchParams({ still: "1", bloodAt: ".975", bloodFrom: source });
  const mark = readView(params)!;
  assert.equal(mark.bloodFrom, source);
  assert.equal(mark.bloodAt, 0.975);
  const url = new URL(viewLink("http://localhost/body/", mark));
  assert.deepEqual(readView(url.searchParams), mark);
  const closed = new URL(viewLink(url.href, { ...mark, bloodAt: undefined }));
  assert.equal(closed.searchParams.has("bloodFrom"), false);
  params.set("bloodAt", "1.2");
  assert.equal(readView(params)!.bloodFrom, undefined);
  params.set("bloodAt", ".285");
  params.set("bloodFrom", "uptake~reserve");
  assert.equal(readView(params)!.bloodFrom, undefined);
});

test("A meal scan changes dissolved colour in the lobule but leaves red cells in place", () => {
  const s = liverLobule();
  const data = captureMeal({ id: "meal", dose: 75, recipe: "mixed", trial: "retention" });
  const d = studyFor("liver", "sinusoids~liver-cut!sugar-body!portal~portal", "meal", true)!;
  const cells = s.group.children.find(
    (m) => m.name === "blood" && m instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const pools = s.group.children.filter(
    (m): m is T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial> =>
      m.name === "portal" &&
      m instanceof T.InstancedMesh &&
      m.instanceMatrix.count === 6 &&
      m.material instanceof T.MeshStandardMaterial,
  );
  assert.ok(pools.length);
  const draw = (f: (typeof data.frames)[number]) => {
    s.update(f, 0, 0, d.target, 1, 0, false, d);
    return Math.max(...pools.map((m) => m.material.emissive.r));
  };
  try {
    assert.equal(draw(data.frames[0]), 0);
    const early = draw(data.frames[60]);
    assert.ok(early > 0);
    const before = cells.instanceMatrix.array.slice();
    assert.ok(draw(data.reference[60]) > early * 2);
    assert.deepEqual(cells.instanceMatrix.array, before);
    assert.equal(draw(data.frames[60]), early);
    assert.equal(draw(data.reference[0]), 0);
  } finally {
    s.dispose();
  }
});

test("Lobule focus preserves blood between the two inlets and the drain without moving any disc", () => {
  const s = liverLobule(),
    f = timeline("meal", 75, false, null, "mixed")[120];
  const parts = (name: string) =>
    s.group.children.filter(
      (m): m is T.Mesh<T.BufferGeometry, T.Material> => m instanceof T.Mesh && m.name === name,
    );
  const discs = parts("blood").find((m) => m instanceof T.InstancedMesh) as T.InstancedMesh;
  const show = (target: string, path = "sinusoids~liver-cut!sugar-body!portal") => {
    const d = studyFor("liver", path + "~" + target, "meal", true)!;
    s.update(f, 0, 0, d.target, 1, 0, false, d);
  };
  const level = (k: string) => Math.min(...parts(k).map((m) => m.material.opacity));
  try {
    show("portal");
    const position = discs.instanceMatrix.array.slice(0, 16 * 8);
    for (const name of ["portal", "artery", "blood", "central"]) {
      show(name);
      assert.equal(level(name), 1);
      assert.ok(level("blood") > level("tissue") * 3);
      assert.ok(level("central") > level("tissue") * 2);
      assert.deepEqual(position, discs.instanceMatrix.array.slice(0, 16 * 8));
    }
    show("bile");
    assert.ok(level("blood") < 0.2 && level("portal") < 0.2);
    show("portal~inflow", "sinusoids~body");
    assert.equal(level("blood"), 1);
    show("portal", "sinusoids~body");
    assert.ok(level("blood") < 1 && level("blood") > 0.4);
    show("portal~inflow", "sinusoids~body");
    assert.equal(level("blood"), 1);
    show("");
    for (const k of ["blood", "portal", "artery", "central"])
      assert.ok(parts(k).every((m) => m.material.depthWrite && !m.material.transparent));
  } finally {
    s.dispose();
  }
});

test("Travel keeps a visible cell at the confluence, a tappable neighbour, and the original section on return", () => {
  const s = liverLobule(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const dir = new T.Vector3(0.074, -0.16, 0.984).normalize();
  const ray = (p: T.Vector3) => new T.Raycaster(p.clone().addScaledVector(dir, 22), dir.clone().negate());
  const moving = s.group.children.find(
    (o) => o.name === "blood" && o instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const channels = s.group.children.filter((o) => o.name === "blood" || o.name === "artery");
  const dFor = (n: number) =>
    studyFor("liver", address("sinusoids", "portal-glucose", "cell-" + n), "meal", true)!;
  function show(n: number, u: number) {
    const d = dFor(n);
    s.update(f, 0, 0, d.target, 1, u, false, { ...d, ridingLobule: true });
    s.group.updateMatrixWorld(true);
  }
  for (const [n, u] of [
    [0, 0.05],
    [1, 0.485],
    [37, 0.88],
    [43, 0.88],
    [71, 0.032],
    [71, 0.054],
    [71, 0.561],
    [0, 0.989],
    [0, 0.485],
  ]) {
    show(n, u);
    const top = ray(s.follow!).intersectObjects(
      s.group.children.filter((o) => o.visible && o instanceof T.Mesh),
      false,
    )[0];
    assert.equal(top.object.name, "cell");
    assert.equal(s.pick(ray(s.follow!)), "cell-" + n);
    for (const m of channels) if (m instanceof T.Mesh) assert.ok(m.material.depthWrite);
  }
  const matrix = new T.Matrix4(),
    p = new T.Vector3();
  let neighbour = false;
  for (let i = 0; i < moving.count; i++) {
    moving.getMatrixAt(i, matrix);
    p.setFromMatrixPosition(matrix);
    const d = p.distanceTo(s.follow!);
    if (d > 3 || d < 2 || p.x > s.follow!.x) continue;
    const pick = s.pick(ray(p));
    if (!pick?.startsWith("cell-0:")) continue;
    const t = Number(pick.split(":")[1]);
    if (t < 0.5) continue;
    show(0, t);
    assert.ok(s.follow!.distanceTo(p) < 0.12);
    neighbour = true;
    break;
  }
  assert.ok(neighbour);
  const d = dFor(0);
  s.update(f, 0, 0, d.target, 1, 0.53, false, d);
  assert.ok((moving.material as T.Material).opacity < 0.2);
  s.update(f, 0, 0, "", 1);
  assert.equal((moving.material as T.Material).opacity, 1);
  s.dispose();
});

test("A lobule conducts blood centrally and bile into peripheral ducts. The openings are individually inspectable.", () => {
  const paths = lobularPaths();
  for (const p of paths) {
    const a = p.curve.getPoint(0),
      b = p.curve.getPoint(1);
    if (p.role === "portal") assert.ok(b.length() < a.length());
    if (p.role === "bile") assert.ok(b.length() > a.length());
  }
  const s = liverLobule(),
    series = timeline("meal", 75, false, null, "mixed");
  s.update(series[0], 0, 0, "", 1);
  s.group.updateMatrixWorld(true);
  const pick = (p: T.Vector3) =>
    s.pick(new T.Raycaster(new T.Vector3(p.x, p.y, 50), new T.Vector3(0, 0, -1)));
  assert.equal(pick(new T.Vector3()), "central");
  for (let i = 0; i < 6; i++)
    for (const [name, p] of Object.entries(openings(i))) assert.equal(pick(p), name);
  const moving = s.group.children.find(
    (a) => a.name === "blood" && a instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const before = moving.instanceMatrix.array.slice();
  s.update(series[120], 0.17, 0, "bile", 1);
  assert.notDeepEqual(before, moving.instanceMatrix.array);
  assert.ok((moving.material as T.Material).opacity < 0.2);
  for (const m of s.group.children)
    if (m instanceof T.InstancedMesh) {
      assert.ok(m.count <= m.instanceMatrix.count);
      assert.ok(m.instanceMatrix.array.every(Number.isFinite));
    }
  assert.equal(pick(openings(0).artery), "artery");
  // Each opening has a pool of plasma below its rim. Vary only
  // arterial blood and check that both other samples stay still.
  const samples = (f: (typeof series)[number], route: string) => {
    const d = studyFor("liver", "sinusoids~" + route, "meal", true)!;
    s.update(f, 0, 0, "", 1, 0, false, d);
    return ["portal", "artery", "central"].map((name) => {
      const pool = s.group.children.find(
        (o) => o.name === name && o instanceof T.InstancedMesh && o.instanceMatrix.count === 6,
      ) as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
      return pool.material.emissive.clone();
    });
  };
  const meal = series[48];
  for (const [route, nutrient] of [
    ["portal-glucose", "glucose"],
    ["portal-amino", "aminoAcids"],
  ] as const) {
    const [portal, artery, centre] = samples(meal, route);
    assert.ok(portal.r > centre.r && centre.r > artery.r && artery.r > 0);
    assert.equal(portal.g > portal.b * 2, nutrient === "glucose");
    const changed = samples(
      { ...meal, mealBlood: { ...meal.mealBlood, [nutrient]: { ...meal.mealBlood[nutrient], arterial: 0 } } },
      route,
    );
    assert.deepEqual(changed, [portal, new T.Color(0), centre]);
    assert.ok(samples(series[0], route).every((c) => c.r === 0));
  }
  const teal = samples(meal, "body");
  assert.ok(teal.every((c) => c.r === 0 && c.g > c.b && c.b > 0));
  const arteryOff = samples({ ...meal, insulin: 0 }, "body");
  assert.deepEqual(arteryOff, [teal[0], new T.Color(0), teal[2]]);
  s.dispose();
});
import { acinusScene } from "../../app/body/acinus";
import { acinarEvent } from "../../app/body/secretoryGranule";

test("A single granule can empty through an open pore. The held comparison leaves surrounding secretion intact.", () => {
  for (let i = 0; i <= 100; i++) {
    const a = acinarEvent(i / 100, false),
      b = acinarEvent(i / 100, true);
    assert.ok(a.stored >= 0 && a.lumen >= 0 && a.downstream >= 0);
    assert.ok(Math.abs(a.stored + a.lumen + a.downstream - 1) < 1e-8);
    assert.equal(b.radius, 0);
    assert.equal(b.stored, 1);
    if (i <= 31) assert.equal(a.stored, 1);
    if (i > 56) assert.equal(a.stored, 0);
    if (a.stored > 0 && a.stored < 1) assert.ok(a.radius > 0);
    if (i > 98) assert.equal(a.downstream, 1);
  }
  const s = acinusScene(),
    f = timeline("meal", 75, false, null, "mixed")[120];
  const sample = studyFor("pancreas", "acinus~pancreas-cut!!tissue", "meal", true)!;
  const fluid = s.group.children.find(
    (o) => o.name === "fluid" && o instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  s.update(f, 0.022, 0, "", 1, 0.474, false, sample);
  s.group.updateMatrixWorld(true);
  const mark = s.group.children.find((o) => o.userData.release)!;
  assert.ok(mark.visible && mark.userData.release.lumen > 0.3);
  const before = fluid.instanceMatrix.array.slice();
  assert.ok(fluid.count > 0);
  s.update(f, 0.022, 0, "", 1, 0.474, false, { ...sample, blocked: true });
  assert.ok(!mark.visible);
  assert.deepEqual(fluid.instanceMatrix.array, before);
  s.update(f, 0.022, 0, "", 1, 0.714, false, sample);
  assert.equal(mark.userData.release.stored, 0);
  for (const o of s.group.children)
    if (o instanceof T.Mesh) {
      assert.ok(o.geometry.getAttribute("position").array.every(Number.isFinite));
      if (o instanceof T.InstancedMesh) assert.ok(o.count <= o.instanceMatrix.count);
    }
  s.dispose();
});
import { readPath, pathAt, onPath } from "../../app/body/paths";
test("A path can be resumed or left. Unsupported food and out-of-range stops cannot start a path.", () => {
  for (const id of ["run", "meal", "drink", "heat"] as const)
    for (const path of pathsFor(id, true)) {
      path.stops.forEach((s, index) => {
        const saved = pathAt({ path, index });
        const p = readPath(id, true, saved);
        assert.equal(p?.path, path);
        assert.equal(p?.index, index);
        const on = onPath(p, s.region, s.view, !!s.view);
        assert.equal(on?.index, index);
        assert.equal(on?.detour, false);
      });
    }
  assert.equal(readPath("meal", false, "Fat.1"), undefined);
  assert.equal(readPath("meal", true, "Fat.88"), undefined);
  const gut = readPath("meal", true, "Carbs.7");
  assert.equal(onPath(gut, "gut", "brush~villus", false)?.detour, true);
  assert.equal(pathAt(onPath(gut, "liver", "liver-cut~~tissue", false)!), "Carbs.8");
  const lining = studyFor("gut", "villus~passage", "meal", true)!;
  const f = timeline("meal", 75, false, null, "mixed")[48];
  assert.match(lining.reading(f, "absorption"), /blood bound for the liver/);
  assert.match(lining.reading(f, "proteinUptake"), /protein/);
  assert.match(lining.reading(f, "lymphFat"), /lymph/);
});
import { pelvisScene, preparePelvis } from "../../app/body/pelvis";
test("The female reference retains 47 aligned surfaces, open tubes and distinct bladder, uterus and rectum", async () => {
  await preparePelvis();
  const scene = pelvisScene();
  const d = studyFor("bladder", "pelvis~reservoir!!wall", "drink")!;
  const f = timeline("drink", 600)[120];
  assert.equal(d.parent, "reservoir~~wall");
  const parts = scene.group.children.filter(
    (c): c is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => c instanceof T.Mesh,
  );
  assert.equal(parts.length, 47);
  assert.equal(new Set(parts.map((m) => m.userData.reference)).size, 47);
  assert.deepEqual(new Set(parts.map((m) => m.name)), new Set(d.sites.map((s) => s.id)));
  const part = (i: number) => parts.find((m) => m.userData.reference === i)!;
  const center = (i: number) => new T.Box3().setFromObject(part(i)).getCenter(new T.Vector3());
  assert.ok(center(475).x > center(479).x && center(476).x < center(479).x);
  assert.ok(center(707).z > center(479).z && center(479).z > center(598).z);
  for (const [ovary, opening] of [
    [475, 447],
    [476, 443],
  ]) {
    assert.ok(center(opening).y > center(ovary).y);
    assert.ok(center(opening).distanceTo(center(ovary)) < 19);
  }
  scene.update(f, 0, 0, "", 0);
  assert.equal(part(707).material.opacity, 1);
  scene.update(f, 0, 0, "", 1);
  assert.ok(part(707).material.opacity < 0.18);
  const before = center(475);
  scene.update(f, 0.1, 0, "ovary-l", 1);
  assert.ok(part(476).material.opacity < 0.16 && part(475).material.opacity === 1);
  assert.deepEqual(before, center(475));
  const dir = new T.Vector3(0, 0, -1);
  assert.equal(scene.pick(new T.Raycaster(before.clone().add(new T.Vector3(0, 0, 40)), dir)), "ovary-l");
  scene.dispose();
});
import { ovarianAt, cycleDay } from "../../app/simulation/ovarian";
import { ovarianScene } from "../../app/body/ovarian";
test("The LH surge precedes egg release. Luteal tissue and glands respond later at the same replay time", () => {
  const day = (d: number, off = false) => ovarianAt(cycleDay(d), off);
  assert.ok(day(2).shed > day(5).shed && day(5).lining < day(12).lining);
  assert.ok(day(13).lh > 0.95 && day(13).release === 0 && day(13).secretion === 0);
  assert.ok(day(14.5).release > 0.8 && day(14.5).coil === 0);
  assert.ok(
    day(21).luteal > 0.96 && day(21).progesterone > 0.95 && day(21).coil > 0.99 && day(21).secretion > 0.99,
  );
  assert.ok(day(28).progesterone < 0.05 && day(28).scar > 0.98);
  assert.equal(day(13, true).growth, day(13).growth);
  for (let i = 1; i <= 28; i++) {
    const f = day(i, true);
    assert.ok(!f.luteal && !f.secretion && !f.release && f.progesterone < 0.05);
    for (const mode of [true, false]) {
      const { day: _, noSurge, ...signals } = day(i, mode);
      assert.ok(Object.values(signals).every((t) => t >= 0 && t <= 1));
    }
  }
  const q = studyFor("bladder", "ovarian~pelvis!!ovary-l~~absent", "drink")!;
  const pick = studyFor("bladder", targetAddress(q, "glands"), "drink")!;
  assert.equal(pick.parent, "pelvis~~ovary-l");
  assert.ok(pick.blocked);
  assert.equal(pick.target, "glands");
});
test("The follicle opens only near release. The same gland bends and lengthens after release. Scrubbing restores it.", () => {
  const scene = ovarianScene();
  const f = timeline("drink", 600)[120];
  const gland = scene.group.children.find(
    (c) => c.name === "glands" && !(c instanceof T.InstancedMesh),
  ) as T.Mesh;
  const egg = scene.group.getObjectByName("egg")!;
  const fol = scene.group.getObjectByName("follicle")!;
  const q = studyFor("bladder", "ovarian~pelvis", "drink")!;
  const sample = (day: number, blocked = false, cycleView = "cycle-pair") => {
    scene.update(f, 0, 0, "", 1, cycleDay(day), false, { ...q, blocked, cycleView });
    return Array.from(gland.geometry.getAttribute("position").array);
  };
  sample(13);
  const before = egg.position.y;
  sample(14.5);
  assert.ok(egg.visible && egg.position.y > before + 3 && fol.userData.open > 0.09);
  sample(14.5, true);
  assert.ok(egg.visible && egg.position.y < before + 1 && fol.userData.open === 0);
  const secretory = sample(21);
  assert.ok(!egg.visible && gland.userData.coil > 0.96 && fol.userData.open === 0);
  const straight = sample(21, true);
  assert.equal(gland.userData.coil, 0);
  assert.ok(secretory.some((v, i) => Math.abs(v - straight[i]) > 2));
  assert.deepEqual(sample(21), secretory);
  sample(14, false, "endometrium");
  assert.ok(!egg.visible && gland.visible);
  sample(14, false, "ovary");
  assert.ok(egg.visible && !gland.visible);
  for (const item of scene.group.children)
    if (item instanceof T.InstancedMesh) assert.ok(item.count <= item.instanceMatrix.count);
  scene.dispose();
});
import { motionAt } from "../../app/simulation/inertia";
import { otolithScene } from "../../app/body/otolith";
import { shaftLength } from "../../app/body/macule";
test("Tilt matches translation at peak acceleration and differs while coasting", () => {
  const peak = motionAt(0.215, "slide");
  const held = motionAt(0.215, "tilt");
  assert.ok(Math.abs(peak.shift - held.shift) < 1e-7 && held.first < held.second);
  assert.ok(motionAt(0.5, "tilt").first < 0.3);
  assert.ok(motionAt(0.5, "slide").speed > 1);
  assert.equal(motionAt(0.5, "slide").first, 1);
  assert.ok(motionAt(0.785, "slide").first > 1.7);
  assert.ok(motionAt(0.215, "lift").first > 1.7);
  assert.ok(motionAt(1, "lift").distance > 2 && motionAt(1, "lift").speed === 0);
  for (const mode of ["tilt", "slide", "lift"] as const)
    for (let i = 1; i < 100; i++) {
      const e = 0.00001,
        lo = motionAt(i / 100 - e, mode),
        hi = motionAt(i / 100 + e, mode),
        now = motionAt(i / 100, mode);
      assert.ok(Math.abs((hi.speed - lo.speed) / (hi.seconds - lo.seconds) - now.acceleration) < 1e-6);
      assert.ok(Math.abs((hi.distance - lo.distance) / (hi.seconds - lo.seconds) - now.speed) < 1e-6);
      assert.ok(Math.abs((hi.a - lo.a) / (28 * e) - now.first) < 1e-6);
      assert.ok(Math.abs((hi.b - lo.b) / (28 * e) - now.second) < 1e-6);
    }
});
test("Shear, bundle tips and activity on the nerve all follow replay time and direction", () => {
  const d = studyFor("brain", "otolith~canals!balance~~slide", "run")!;
  assert.equal(studyFor("brain", targetAddress(d, "bundle"), "run")!.motion, "slide");
  const s = otolithScene(),
    f = timeline("run", 60)[48];
  function sample(t: number) {
    s.update(f, 0, 0, "", 1, t, false, d);
    const stones = s.group.getObjectByName("stones")!;
    const m = stones.parent!.children;
    const tall = m.find((c) => c.userData.tilt !== undefined)!;
    assert.ok(Math.abs(shaftLength * Math.sin(tall.userData.tilt) - stones.position.x) < 1e-6);
    assert.ok(Math.abs(stones.position.x - 0.84 * motionAt(t, "slide").shift) < 1e-6);
    assert.equal(
      m.filter((c) => c.name === "stones").reduce((a, b) => a + (b as T.InstancedMesh).count, 0),
      412,
    );
    for (const c of m) if (c instanceof T.InstancedMesh) assert.ok(c.count <= c.instanceMatrix.count);
    const nerve = m.find((c) => c.userData.side === 0) as T.Mesh;
    return Array.from(nerve.geometry.getAttribute("color").array);
  }
  const signal = sample(0.215);
  assert.notDeepEqual(sample(0.245), signal);
  sample(0.5);
  sample(0.785);
  assert.deepEqual(sample(0.215), signal);
  s.dispose();
});
import { addSacs } from "../../app/body/vestibule";
test("The two sacs fit the OpenEar cast and carry distinct crystal beds", () => {
  const s = diorama(),
    parts = addSacs(s);
  const ray = new T.Raycaster(),
    dir = new T.Vector3(1, 0.003, -0.004).normalize();
  const paint = new T.MeshBasicMaterial({ side: T.DoubleSide });
  const cast = new T.Mesh(earMesh("vestibuli"), paint);
  for (const [i, name] of ["utricle", "saccule"].entries()) {
    const shell = new T.Mesh(parts[i].geometry, paint);
    const p = shell.geometry.getAttribute("position");
    for (let j = 7; j < p.count; j += 89) {
      ray.set(new T.Vector3().fromBufferAttribute(p, j), dir);
      assert.equal(ray.intersectObject(cast, false).length % 2, 1);
    }
    const crystals = parts.find((m) => m.name === name && m instanceof T.InstancedMesh) as T.InstancedMesh;
    const m = new T.Matrix4(),
      q = new T.Vector3(),
      b = new T.Box3();
    for (let j = 0; j < crystals.count; j++) {
      crystals.getMatrixAt(j, m);
      q.setFromMatrixPosition(m);
      b.expandByPoint(q);
      if (j % 9 === 0) {
        ray.set(q, dir);
        assert.equal(ray.intersectObject(shell, false).length % 2, 1);
      }
    }
    const span = b.getSize(q);
    assert.ok(i ? span.y > span.x * 2 : span.x > span.y * 2);
  }
  paint.dispose();
  cast.geometry.dispose();
  s.dispose();
});
import { areaOf, areas, anatomicalOrder, sceneKey } from "../../app/body/activityAreas";
import { previewId } from "../../app/body/gallery";
import { findLocations } from "../../app/body/Locations";
test("each newer viewpoint has one searchable sample without borrowing settings during a local visit", () => {
  for (const [query, key, extent] of [
    ["side stream", "sinusoid-current", "inside-sinusoid"],
    ["loop of Henle", "kidney-loop", "loop-ride"],
    ["capillary", "muscle-passage", "behind-wall-1"],
    ["airway fork", "airway-fork", "bore"],
    ["air pockets", "air-duct", "down-duct"],
    ["pocket rim", "pocket-rim", "at-rim-side-17"],
    ["trigone", "bladder-floor", "bladder-floor"],
    ["dust", "riding-dust", "dust-33"],
    ["hexokinase", "glucose-crossing", "track-ring-6"],
    ["Akt2", "cell-signal", "cell-signal"],
    ["gastric pit", "acid-release", "gastric-pits"],
    ["gastric juice", "juice-ride", "along-pit-7"],
    ["glucose villus", "villus-glucose", "gut-contact-track"],
    ["muscle sugar", "muscle-sugar", "glycogen-end"],
    ["pituitary", "pituitary-adh-release", "adh-release-ride"],
    ["aquaporin", "kidneys-water-crossing", "ride-water"],
    ["ADH", "kidneys-v2", "adh-action"],
    ["papillary muscle", "chamber-tip", "in-lv-apex"],
  ]) {
    const place = findScenes(query, null).find((d) => previewId(d) === key);
    assert.ok(place, query);
    const q = new URL(sampleFor(place).href, "http://localhost").searchParams;
    assert.equal(q.get("angle"), extent);
    assert.ok(areaOf(place));
    assert.equal(nearOrgan(place, place.region), true);
  }
  assert.equal(findScenes("Akt2", null, "drink").length, 0);
  assert.ok(findScenes("jet", null, "drink").some((d) => sceneKey(d) === "bladder-floor"));
});
test("The browser shows each activity once in its anatomical area with a distinct preview key", () => {
  const list = anatomicalOrder(destinations);
  assert.equal(new Set(list).size, destinations.length);
  assert.deepEqual(
    list.map(sceneKey),
    areas.flatMap((a) => a.views),
  );
  assert.equal(new Set(list.map(previewId)).size, list.length);
  for (const d of list) {
    assert.ok(areaOf(d), d.view);
    assert.match(previewId(d), /^[a-z0-9-]+$/);
  }
});
import { sceneQuery, questionExample } from "../../app/body/sceneQuery";
test("input searches start with the reported signal, without adding an artery scan or a hemoglobin result", () => {
  const href = (s: string) => questionExample(sceneQuery(s))?.href;
  const example = (q: string) => new URL(href(q)!, "http://localhost").searchParams;
  for (const s of [
    "LDL",
    "What if my LDL-C is high?",
    "What does high LDL look like?",
    "Can cholesterol show a blockage?",
  ]) {
    assert.equal(example(s).get("compare"), "ldl");
    assert.ok(!href(s)!.includes("scan"));
  }
  assert.equal(example("low ferritin").get("compare"), "ferritin");
  assert.ok(!findScenes("ferritin", null).some((d) => d.preset === "blood"));
  assert.equal(href("high LDL and unusual fatigue"), undefined);
  assert.equal(href("LDL ferritin"), undefined);
  assert.equal(example("Where does water go?").get("case"), "drink");
  assert.equal(example("insulin resistance").get("compare"), "sensitivity");
  assert.equal(href("water in the colon"), undefined);
});
test("questions lead to the relevant process without dropping an unknown qualifier or changing the active experiment", () => {
  const find = (q: string) => findScenes(q, null).map(sceneKey);
  for (const [q, first] of [
    ["What's happening to food in my stomach?", "cavity"],
    ["how do my kidneys filter blood", "nephron"],
    ["Why am I sweating?", "heat-path"],
    ["What does insulin do?", "islet"],
    ["How does insulin reach a muscle?", "insulin-arrival"],
    ["How does insulin get from blood to my muscles?", "insulin-arrival"],
    ["Where does insulin cross the capillary wall?", "insulin-arrival"],
    ["Why do heart valves open?", "chambers"],
    ["How do muscles use sugar?", "glucose-crossing"],
    ["When I eat what happens?", "chew"],
    ["How are fats absorbed?", "fat-uptake"],
    ["Where does water go?", "water-crossing"],
    ["How do lungs work?", "pleura"],
    ["How does my heart beat?", "heart-activity"],
  ])
    assert.equal(find(q)[0], first, q);
  assert.deepEqual(findLocations("Where is my liver?"), ["liver"]);
  assert.deepEqual(findLocations("where are my kidneys located?"), ["kidneys"]);
  assert.deepEqual(find("why is my stomach aching?"), []);
  assert.deepEqual(find("How does insulin reach a muscle in a migraine?"), []);
  assert.deepEqual(findScenes("How does insulin reach a muscle?", null, "run"), []);
  for (const mixed of [false, true]) {
    const arrival = findScenes("How does insulin reach muscle?", "Fuel", "meal", mixed)[0];
    assert.equal(previewId(arrival), "insulin-arrival");
    assert.equal(studyFor("muscle", arrival.view, "meal", mixed)?.kind, "insulin-arrival");
  }
  assert.equal(findScenes("Why do heart valves close?", null, "run")[0]?.view, "chambers~~mitral");
  assert.deepEqual(findScenes("What happens to the fat in my stomach?", null, "run"), []);
  assert.ok(findScenes("Where does water go?", null, "drink").every((d) => d.preset !== "crossing"));
  assert.deepEqual(findScenes("What happens to food in my stomach?", "Senses"), []);
});
test("An anatomical search matches the visible location even if the entry belongs to another route", () => {
  const find = (q: string) => findScenes(q, null).map(sceneKey);
  assert.ok(find("ear").includes("cochlea"));
  assert.ok(!find("ear").includes("heart-activity") && !findLocations("ear").includes("heart"));
  assert.ok(find("stomach").includes("acid-gate") && !find("stomach").includes("chew"));
  assert.ok(find("throat").includes("chew"));
  assert.ok(find("kidney").includes("filter-wall"));
  assert.ok(find("podocyte").includes("filter-wall"));
  assert.deepEqual(findLocations("stomach"), ["stomach"]);
  assert.deepEqual(findLocations("thyroid"), ["thyroid"]);
  assert.ok(find("heat").includes("sweat") && !find("heat").includes("ovarian"));
  assert.equal(find("red cell")[0], "hemoglobin");
});
import { nearOrgan } from "../../app/body/activityAreas";
import { regions } from "../../app/body/organs";
test("Every organ has a relevant view on each clock. Shared activities stay accessible from each participant.", () => {
  const near = (region: (typeof regions)[number], id: "run" | "meal" | "drink" | "heat") =>
    destinations.filter((d) => nearOrgan(d, region) && available(d, id)).map(sceneKey);
  for (const r of regions) for (const id of ids) assert.ok(near(r, id).length > 0, r + " " + id);
  for (const r of ["pancreas", "gallbladder", "liver"] as const)
    assert.ok(near(r, "meal").includes("biliary"));
  assert.ok(near("face", "drink").includes("swallow"));
  assert.ok(near("face", "meal").includes("chew"));
  assert.ok(near("face", "heat").includes("eyes"));
  assert.ok(near("face", "run").includes("ear"));
  assert.ok(!near("face", "run").includes("chew"));
  assert.ok(near("stomach", "meal").includes("swallow"));
  assert.ok(!near("stomach", "run").includes("swallow"));
  assert.ok(near("thyroid", "run").includes("thyroid-axis"));
  assert.ok(near("parathyroids", "drink").includes("distal"));
});
import { chains, unitsPerGram } from "../../app/body/glycogen";
test("Paired storage marks only extra meal growth and enlarges the same core without moving any unit", () => {
  const usual = timeline("meal", 75, false, null, "mixed");
  const half = timeline("meal", 75, false, "sensitivity", "mixed");
  const scene = storageScene(true);
  function capture(f: (typeof usual)[number], other?: (typeof usual)[number], oneGranule = false) {
    const pairedStore = other
      ? { sharedGrams: Math.min(f.mealMuscle, other.mealMuscle), oneGranule }
      : undefined;
    scene.update(f, 0, 0, "glycogen", 1, undefined, false, { ...pairedStudy("reserve"), pairedStore });
    const units: string[] = [],
      blue: string[] = [];
    scene.group.traverseVisible((mesh) => {
      if (!(mesh instanceof T.InstancedMesh) || mesh.name !== "glycogen") return;
      const tint = mesh.material.color;
      for (let i = 0; i < mesh.count; i++) {
        const m = new T.Matrix4();
        mesh.getMatrixAt(i, m);
        const pos = m.toArray().slice(12, 15).join();
        units.push(pos);
        if (tint.b > tint.r) blue.push(pos);
      }
    });
    return { units: units.sort(), blue: blue.sort() };
  }
  for (const i of [0, 48, 120, 190]) {
    const a = usual[i],
      b = half[i];
    const wide = capture(a, b),
      normal = capture(a);
    assert.deepEqual(wide.units, normal.units);
    assert.equal(normal.blue.length, 0);
    const close = capture(a, b, true);
    const other = capture(b, a, true);
    assert.equal(other.blue.length, 0);
    assert.equal(
      close.units.length,
      chains.slice(0, Math.ceil(a.mealMuscle * unitsPerGram)).filter((u) => u.site === 2).length,
    );
    for (const p of close.units) assert.ok(wide.units.includes(p));
    for (const p of other.units) assert.ok(close.units.includes(p));
    for (const p of close.blue) assert.ok(wide.blue.includes(p));
    if (i === 0) assert.deepEqual(close, { units: [], blue: [] });
    else assert.ok(close.blue.length > 0 && close.blue.length < close.units.length);
    assert.deepEqual(capture(a, b), wide);
  }
  scene.dispose();
});

test("Meal-derived branches grow in place at one scale and delivery stops without adding to the store", () => {
  const ordinary = timeline("meal", 75, false, null, "mixed"),
    weak = timeline("meal", 75, false, "sensitivity", "mixed");
  const scene = storageScene(true);
  const render = (f: (typeof ordinary)[number], dt = 0) => {
    scene.update(f, dt, 0, "", 1);
    const units: number[][] = [],
      gates: number[][] = [];
    scene.group.traverseVisible((m) => {
      // A carrier now has its own selectable site. The glycogen
      // units still share one instanced draw.
      if (m instanceof T.Mesh && m.name === "action" && m.userData.sample) {
        gates.push(m.position.toArray());
        return;
      }
      if (!(m instanceof T.InstancedMesh)) return;
      assert.ok(m.count <= m.instanceMatrix.count);
      if (m.name !== "glycogen") return;
      for (let i = 0; i < m.count; i++) {
        const matrix = new T.Matrix4();
        m.getMatrixAt(i, matrix);
        units.push(matrix.toArray().slice(12, 15));
      }
    });
    return { units, gates };
  };
  const weaker = render(weak[120]);
  const full = render(ordinary[120]);
  assert.equal(weaker.gates.length, 5);
  assert.equal(full.gates.length, 8);
  assert.equal(new Set(full.gates.map((p) => p.join())).size, 8);
  assert.deepEqual(weaker.gates, full.gates.slice(0, 5));
  assert.equal(weaker.units.length, Math.ceil(weak[120].mealMuscle * unitsPerGram));
  assert.equal(full.units.length, Math.ceil(ordinary[120].mealMuscle * unitsPerGram));
  assert.ok(full.units.length > weaker.units.length);
  const matched = new Set(full.units.map((u) => u.join()));
  for (const u of weaker.units) assert.ok(matched.has(u.join()));
  assert.deepEqual(render(ordinary[120], 13).units, full.units);
  assert.deepEqual(render(weak[120]).units, weaker.units);
  assert.deepEqual(render(ordinary[0]), { units: [], gates: [] });
  const quiet = { ...ordinary[120], muscleChange: -0.01 };
  assert.equal(recruitment(quiet, 1).sugar, false);
  assert.deepEqual(render(quiet).units, full.units);
  for (const recipe of ["mixed", "carbs"] as const) {
    const last = timeline("meal", 120, false, null, recipe).at(-1)!;
    assert.ok(last.mealMuscle * unitsPerGram < chains.length);
    assert.equal(render(last).units.length, Math.ceil(last.mealMuscle * unitsPerGram));
  }
  scene.dispose();
});
import {
  stride,
  strideProfile,
  ball,
  heel,
  sole,
  tip,
  toeOff,
  measure,
  signalMax,
} from "../../app/body/walking";

test("Recorded stride timing is independent of exercise effort and survives a change of muscle", () => {
  const d = studyFor("muscle", "stride~body~calf~3", "run")!;
  assert.equal(d.pace, 3);
  assert.equal(d.target, "calf");
  const shin = studyFor("muscle", targetAddress(d, "shin"), "run")!;
  assert.equal(shin.pace, 3);
  assert.equal(shin.parent, "body");
  assert.equal(studyFor("muscle", "stride~body~calf~3", "drink"), null);
  const a = measure(4, 0.46),
    b = measure(4, 0.08);
  assert.ok(a.calf > 4 * b.calf && b.quad > a.quad * 3 && b.shin > a.shin * 4);
  assert.ok(a.calf < signalMax.calf);
  assert.deepEqual(
    [2, 3, 4].map((p) => strideProfile(p as 2 | 3 | 4).strides),
    [244, 242, 234],
  );
  assert.ok(
    strideProfile(2).duration > strideProfile(3).duration &&
      strideProfile(3).duration > strideProfile(4).duration,
  );
});
test("A stance foot stays on its moving support and a swing foot clears it", () => {
  for (const pace of [2, 3, 4] as const) {
    const duration = strideProfile(pace).duration;
    const travel = ((duration * pace) / 3.6) * 1000;
    assert.ok(toeOff(pace) > 0.55 && toeOff(pace) < 0.7);
    let previous = stride(pace, 0);
    let peak = 0;
    for (let i = 0; i <= 1000; i++) {
      const t = i / 1000,
        f = stride(pace, t);
      const l = f.right,
        p = l.pitch;
      assert.ok(Math.abs(previous.right.knee - l.knee) < 0.02);
      assert.ok(l.knee > 0 && l.knee < 1.27);
      assert.ok(l.m.contact || f.left.m.contact);
      const pivot = p > 0 ? heel : ball;
      const front = p > 0 ? 0 : tip - ball;
      const y = l.y - sole * Math.cos(p) + pivot * Math.sin(p) + front * Math.sin(p + l.toeBend);
      const z = l.z + sole * Math.sin(p) + pivot * (Math.cos(p) - 1) + front * (Math.cos(p + l.toeBend) - 1);
      if (l.m.contact) {
        assert.ok(Math.abs(y) < 1e-6);
        assert.ok(Math.abs(z - travel * (0.23 - l.m.phase)) < 1e-6);
      } else {
        if (t >= 0.71 && t <= 0.91) assert.ok(y >= 10);
        peak = Math.max(peak, y);
      }
      previous = f;
    }
    assert.ok(peak > 30);
    assert.deepEqual(previous, stride(pace, 0));
  }
});
import { calfPhase } from "../../app/body/calf";
import { sinusSection } from "../../app/body/calfSection";
test("Calf vein phase stays distinct from its parent muscle signal and follows the step across scales", () => {
  for (const pace of [2, 3, 4] as const) {
    const from = "stride~body~sinus~veins-" + pace;
    const entry = studyFor("muscle", address("calf-section", from), "run")!;
    const follow = studyFor("muscle", targetAddress(entry, "lining"), "run")!;
    assert.equal(follow.pace, pace);
    assert.equal(follow.parent, from);
    assert.equal(calfPhase(pace, 0.18, true).open, 0);
    assert.ok(calfPhase(pace, 0.44, true).open > 0.98);
    assert.equal(calfPhase(pace, 0.75, true).open, 0);
    assert.equal(calfPhase(pace, 0.75, false).open, 1);
  }
  const d = sinusSection(),
    s = studyFor("muscle", "calf-section", "run")!;
  const wall = d.group.children.find(
    (m) => m.name === "lining" && m.position.z === 0 && m instanceof T.Mesh,
  )! as T.Mesh;
  const opening = (t: number, active: boolean) => {
    d.update(
      { exercise: active ? 0.6 : 0 } as import("../../app/body/model").Frame,
      0,
      0,
      "",
      1,
      t,
      false,
      s,
    );
    d.group.updateMatrixWorld(true);
    wall.geometry.computeBoundingBox();
    return wall.geometry.boundingBox!.getSize(new T.Vector3()).y;
  };
  const heel = opening(0.44, true),
    swing = opening(0.75, true),
    standing = opening(0.75, false);
  assert.ok(heel > 3 * swing && standing > 1.5 * heel);
  const backwards = new T.Raycaster(new T.Vector3(53, 0, -80), new T.Vector3(0, 0, 1));
  assert.equal(d.pick(backwards), "muscle");
  const side = new T.Raycaster(new T.Vector3(105, 0, -25), new T.Vector3(-1, 0, 0));
  assert.equal(d.pick(side), "muscle");
  d.dispose();
});
import {
  duplexAt,
  traceSeconds,
  releaseAt as cuffRelease,
  checkDuplex,
  sampleDuplex,
  interrupted,
  shortTrace,
  longTrace,
} from "../../app/simulation/duplex";
import { duplexScene } from "../../app/body/venousValve";
test("Two Doppler recordings share a release, preserve signed motion and leave an interrupted trace unknown", () => {
  const atEnd = duplexAt("paired", 1);
  assert.ok(Math.abs(atEnd.a.backward - 0.2) < 1e-8);
  assert.ok(Math.abs(atEnd.b!.backward - 1.3) < 1e-8);
  assert.deepEqual(duplexAt("paired", 0.145).a, duplexAt("missing", 0.145).b);
  const release = sampleDuplex(shortTrace, cuffRelease)!;
  assert.equal(release.backward, 0);
  assert.deepEqual(release, sampleDuplex(longTrace, cuffRelease));
  assert.deepEqual(release, sampleDuplex(interrupted, cuffRelease));
  assert.equal(sampleDuplex(interrupted, cuffRelease + 0.001), null);
  const paired = duplexAt("paired", 0.58),
    missing = duplexAt("missing", 0.58);
  assert.equal(paired.a.speed, 0);
  assert.ok(paired.b!.speed < 0);
  assert.ok(Math.abs(paired.b!.backward - 0.65) < 1e-8);
  assert.ok(release.distance > paired.a.distance && paired.a.distance > paired.b!.distance);
  assert.deepEqual(paired.a, missing.a);
  assert.equal(missing.b, null);
  const crossing = checkDuplex({
    ...shortTrace,
    values: [
      [0, 1],
      [cuffRelease, 1],
      [traceSeconds, -1],
    ],
  });
  assert.ok(Math.abs(sampleDuplex(crossing, traceSeconds)!.backward - 0.85) < 1e-8);
  assert.throws(() => checkDuplex({ ...longTrace, release: 0.7 }));
  assert.throws(() =>
    checkDuplex({
      ...longTrace,
      values: [
        [0, 0],
        [0.8, 0],
        [0.8, 0],
        [traceSeconds, 1],
      ],
    }),
  );
  assert.throws(() =>
    checkDuplex({
      ...longTrace,
      values: [
        [0, 0],
        [0.8, Number.NaN],
        [traceSeconds, 1],
      ],
    }),
  );
});
test("The paired valves meet and separate with the recording, and a missing sample has no pickable valve", () => {
  const scene = duplexScene();
  const from = "duplex~stride!body!popliteal!veins-4";
  const update = (t: number, mode: string) => {
    const d = studyFor("muscle", from + "~~" + mode, "run")!;
    scene.update({} as import("../../app/body/model").Frame, 0, 0, "", 1, t, false, d);
    scene.group.updateMatrixWorld(true);
  };
  function vein(name: string) {
    return scene.group.getObjectByName(name)!;
  }
  const valves = (name: string) => vein(name).children.find((node) => node instanceof T.Group)!;
  const width = (name: string) => {
    const parts = valves(name).children.filter((n) => n.name === "cusps") as T.Mesh[];
    const edge = (i: number) => parts[i].geometry.attributes.position.getX(28 * 57 + 56);
    return edge(2) - edge(0);
  };
  update(0.17, "paired");
  assert.equal(width("a"), width("b"));
  assert.ok(width("b") > 6);
  update(0.58, "paired");
  assert.ok(Math.abs(width("a")) < 1e-6);
  assert.ok(width("b") > 2);
  const probe = new T.Raycaster(new T.Vector3(7.29 + 2.1, 1.77, 20), new T.Vector3(0, 0, -1));
  assert.ok(["cusps", "cells"].includes(scene.pick(probe)!));
  update(0.58, "missing");
  assert.ok(!valves("b").visible);
  assert.equal(scene.pick(probe), "wall");
  update(0.9, "b");
  assert.ok(!vein("a").visible);
  assert.equal(vein("b").position.x, 0);
  assert.ok(Math.abs(width("b")) < 1e-6);
  scene.dispose();
});
import { exchangeScene } from "../../app/body/gasExchange";
import {
  bore,
  axis as sacAxis,
  span as sacSpan,
  barrier as sacBarrier,
  surfaceHeight,
} from "../../app/body/septum";
import { breathAt as sacBreath } from "../../app/body/breathing";
import { betweenPeaks, fillingAt } from "../../app/body/pairedFilling";
test("A delayed filling sample keeps air moving through the chest turn and stops when reopened", () => {
  const frame = timeline("run", 60)[48],
    airway = bronchioleScene();
  const model = studyFor("lungs", "bronchiole~activity!FJ2458", "run")!;
  const open = chamber(frame.breaths, 0),
    narrow = chamber(frame.breaths, 40);
  const cue = airway.group.getObjectByName("stream") as T.Mesh<T.BufferGeometry, T.MeshBasicMaterial>;
  const show = (unit: typeof open, phase: number) => {
    const cycle = breathAt(frame, phase);
    airway.update(frame, 0, cycle.full, "", 1, 0, false, { ...model, branch: unit }, cycle);
    return cue.visible ? cue.material.color.getHex() : 0;
  };
  for (const phase of [0, 0.42, 1]) {
    assert.equal(regionAt(open, phase).flow, 0);
    assert.equal(show(open, phase), 0);
  }
  const when = betweenPeaks(narrow);
  assert.equal(show(narrow, 0.42), 0x86efff);
  assert.equal(show(narrow, when), 0x86efff);
  assert.equal(show(open, when), 0xffbf6b);
  assert.equal(show(narrow, 0.71), 0xffbf6b);
  assert.equal(show(open, 0.42), 0);
  for (const phase of [0.2, 0.32, 0.49, 0.72]) {
    const host = breathAt(frame, phase);
    assert.ok(
      Math.abs(host.flow - (regionAt(open, phase).flow * frame.tidal * frame.breaths) / 60000) < 1e-9,
    );
  }
  airway.dispose();
});
test("The open and narrowed airway can move air in opposite directions while the capillary stays in place", () => {
  const f = timeline("run", 60)[48],
    u = chamber(f.breaths, 40);
  const p = betweenPeaks(u);
  const baseline = chamber(f.breaths, 0);
  const start = fillingAt(u, p, false),
    late = fillingAt(u, p, true);
  assert.equal(start.action, "Emptying");
  assert.equal(late.action, "Filling");
  assert.ok(late.fill < start.fill);
  for (let i = 0; i <= 100; i++)
    assert.deepEqual(fillingAt(baseline, i / 100, false), fillingAt(baseline, i / 100, true));
  const d = exchangeScene(),
    depth = studyFor("lungs", "air-sac~bronchiole", "run")!;
  const show = (fill: number) => {
    d.update(f, 0, fill, "", 1, 0, false, { ...depth, pairedFilling: true }, sacBreath(f, p));
    d.group.updateMatrixWorld(true);
    const chamber = d.group
      .getObjectsByProperty("name", "tissue")
      .find((m) => m.userData.space === "space-1") as T.Mesh;
    const points = chamber.geometry.getAttribute("position"),
      j = new T.Vector3();
    let top = 0;
    for (let i = 0; i < points.count; i++) {
      chamber.getVertexPosition(i, j);
      if (j.y > top) top = j.y;
      if (i % 111 === 0) {
        const base = surfaceHeight(j.x);
        const scale = (0.83 + 0.72 * fill * Math.min(1.19, f.tidal / 930)) / 1.55;
        assert.ok(Math.abs(j.y - base - (points.getY(i) - base) * scale) < 2e-6);
      }
    }
    const cells = d.group.getObjectsByProperty("name", "cells").map((c) => c.matrixWorld.toArray());
    return { top, cells };
  };
  try {
    const open = show(start.fill),
      restricted = show(late.fill);
    assert.ok(open.top > restricted.top + 0.12);
    assert.deepEqual(open.cells, restricted.cells);
    let outline: T.InstancedMesh | undefined;
    d.group.traverse((m) => {
      if (m instanceof T.InstancedMesh && m.userData.openEdge) outline = m;
    });
    assert.ok(outline && outline.visible && outline.count > 0);
    const all = outline.count;
    // The reference follows the open breath, independent of the amount
    // of narrowing. It disappears when the two contours coincide.
    const positions = outline.instanceMatrix.array.slice(0, 16 * all);
    show(0.27);
    assert.deepEqual(outline.instanceMatrix.array.slice(0, 16 * all), positions);
    d.update(f, 0, late.fill, "space-1", 1, 0, false, { ...depth, pairedFilling: true }, sacBreath(f, p));
    assert.ok(outline.visible && outline.count < all && outline.count > 0);
    assert.deepEqual(show(start.fill), open);
    assert.ok(!outline.visible);
    d.update(f, 0, late.fill, "", 0.5, 0, false, depth, sacBreath(f, p));
    const pockets = d.group
      .getObjectsByProperty("name", "tissue")
      .filter((o) => o.userData.space) as T.Mesh[];
    assert.equal(pockets.length, 30);
    assert.ok(pockets.every((m) => m.morphTargetInfluences![0] === 0));
  } finally {
    d.dispose();
  }
});
test("Two air spaces meet the same vessel. The section exposes a cell and repeats a selected instant", () => {
  const f = {
    capacity: 201,
    content: 194,
    venousContent: 122,
    tidal: 970,
    breaths: 23,
    uptake: 1200,
    clearance: 950,
  } as import("../../app/body/model").Frame;
  const d = exchangeScene(),
    tissue = d.group.children.find((c) => c instanceof T.Group)!;
  const cells = tissue.children.filter((c) => c.name === "cells") as T.Mesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >[];
  const oxygen = d.group.getObjectByName("oxygen") as T.InstancedMesh,
    carbon = d.group.getObjectByName("carbon") as T.InstancedMesh;
  function run(t: number, opening = 1, target = "", frame = f) {
    const breath = sacBreath(f, t);
    d.update(frame, 0.04, breath.full, target, opening, undefined, undefined, undefined, breath);
    d.group.updateMatrixWorld();
  }
  try {
    const pick = () =>
      d.pick(new T.Raycaster(tissue.localToWorld(new T.Vector3(0, sacAxis(0), 9)), new T.Vector3(0, 0, -1)));
    run(0.5, 0);
    assert.doesNotMatch(pick() ?? "", /^red-/);
    run(0.5);
    assert.equal(pick(), "red-1");
    assert.equal(cells.length, 11);
    function snapshot() {
      return cells.map((c) => [c.position.x, c.rotation.x, c.material.color.r, c.morphTargetInfluences![0]]);
    }
    const first = snapshot(),
      o = oxygen.count,
      c = carbon.count;
    assert.ok(o > 0 && c > 0 && o % 2 === 0 && c % 3 === 0);
    const sorted = [...cells].sort((a, b) => a.position.x - b.position.x);
    assert.ok(sorted.at(-1)!.material.color.r > sorted[0].material.color.r);
    for (const cell of sorted) {
      const x = cell.position.x;
      assert.ok(Math.abs(x) <= sacSpan);
      for (const side of [-1, 1])
        assert.ok(Math.abs((surfaceHeight(x, side) - sacAxis(x)) * side - bore(x) - sacBarrier) < 1e-6);
      assert.ok(Math.abs(cell.position.y - sacAxis(x)) < bore(x));
    }
    assert.ok(new Set(first.map((a) => a[3])).size >= 4);
    const tall = tissue.scale.y;
    run(0.01);
    assert.notDeepEqual(snapshot(), first);
    assert.ok(tissue.scale.y < tall);
    run(0.5, 0.74, "cells");
    assert.deepEqual(snapshot(), first);
    // Keep exchange in progress while inspecting the carriers.
    assert.equal(oxygen.count, o);
    assert.equal(carbon.count, c);
    run(0.5, 1, "", { ...f, uptake: 0, clearance: 0 });
    assert.ok(oxygen.count > 0 && oxygen.count < o);
    assert.equal(carbon.count, 0);
    run(0.5);
    assert.equal(oxygen.count, o);
    assert.equal(carbon.count, c);
    assert.deepEqual(snapshot(), first);
  } finally {
    d.dispose();
  }
});
import { spaces as exchangeSpaces } from "../../app/body/oxygenCarrier";
test("Each air space is a separate pick, with the same gas crossings before and after selection", () => {
  const scene = exchangeScene(),
    frame = timeline("run", 60)[48];
  const parent = scene.group.children.find((c) => c instanceof T.Group)!;
  const pose = (target = "", phase = 0.22, cut = 1, f = frame) => {
    const b = sacBreath(f, phase);
    scene.update(f, 0, b.full, target, cut, 0, false, undefined, b);
    scene.group.updateMatrixWorld();
  };
  const drops = (gas: string) => {
    const matrices = scene.group.getObjectsByProperty("name", gas) as T.InstancedMesh[];
    const values: string[] = [];
    for (const mesh of matrices) {
      const m = new T.Matrix4();
      const size = gas === "oxygen" ? 2 : 3;
      for (let j = 0; j < mesh.count; j += size) {
        // Selection enlarges each symbol. Compare molecular centres.
        const pos = new T.Vector3();
        for (let n = 0; n < size; n++) {
          mesh.getMatrixAt(j + n, m);
          pos.add(new T.Vector3().setFromMatrixPosition(m));
        }
        values.push(
          pos
            .divideScalar(size)
            .toArray()
            .map((v) => v.toFixed(4))
            .join(","),
        );
      }
    }
    return values.sort();
  };
  try {
    pose();
    const oxygen = drops("oxygen"),
      carbon = drops("carbon");
    assert.ok(carbon.length >= 10);
    const groups = parent.children.filter((c) => c.userData.space) as T.Mesh<T.BufferGeometry, T.Material>[];
    assert.equal(exchangeSpaces.length, 10);
    for (const [i, { x, y }] of exchangeSpaces.entries()) {
      const target = "space-" + (i + 1);
      const sample = studyFor("lungs", address("air-sac", "activity", target), "run")!;
      assert.equal(sample.target, target);
      assert.equal(sample.targetGroup, "tissue");
      pose(target);
      for (const m of groups) assert.equal(m.material.opacity === 1, m.userData.space === target);
      const hit = scene.pick(
        new T.Raycaster(parent.localToWorld(new T.Vector3(x, y, 8)), new T.Vector3(0, 0, -1)),
      );
      assert.equal(hit, target);
      assert.deepEqual(drops("oxygen"), oxygen);
      assert.deepEqual(drops("carbon"), carbon);
    }
    pose("space-7", 0.48);
    assert.notDeepEqual(drops("carbon"), carbon);
    pose("space-7", 0.22, 0.4);
    pose("space-7");
    assert.deepEqual(drops("oxygen"), oxygen);
    pose("space-7", 0.22, 1, { ...frame, clearance: 0 });
    assert.equal(drops("carbon").length, 0);
    assert.equal(studyFor("lungs", "air-sac~activity~space-11", "run")!.target, "");
  } finally {
    scene.dispose();
  }
});
import { advanceGas, gasMoment, gasProgress, crossingAt as gasCrossingAt } from "../../app/body/gasPassage";
test("An enlarged gas follows the same crossing in either direction and stops at the far side", () => {
  const frame = timeline("run", 60)[48],
    scene = exchangeScene();
  try {
    for (const gas of ["oxygen", "carbon"] as const) {
      const oxygen = gas === "oxygen",
        state = studyFor("lungs", "air-sac~activity~" + gas, "run")!;
      for (const initial of [0.01, 0.22, 0.48, 0.88]) {
        const from = gasMoment(gas, initial, 0);
        let phase = from;
        const layers = new Set<string>();
        for (let i = 0; i <= 100; i++) {
          phase = gasMoment(gas, phase, i / 100);
          assert.ok(Math.abs(gasProgress(gas, phase) - i / 100) < 1e-6);
          assert.ok(Math.abs(phase - gasMoment(gas, from, i / 100)) < 1e-6);
          const mark = gasCrossingAt(oxygen, oxygen, phase).point!;
          layers.add(mark.place);
          if (i % 20 === 0) {
            const b = sacBreath(frame, phase);
            scene.update(frame, 0, b.full, gas, 1, 0, false, { ...state, gasPassage: true }, b);
            const obj = scene.group.getObjectByName(gas) as T.InstancedMesh;
            assert.equal(obj.count, oxygen ? 2 : 3);
            const m = new T.Matrix4(),
              v = new T.Vector3();
            for (let k = 0; k < obj.count; k++) {
              obj.getMatrixAt(k, m);
              v.add(new T.Vector3().setFromMatrixPosition(m));
            }
            assert.ok(v.divideScalar(obj.count).distanceTo(new T.Vector3(mark.x, mark.y, mark.z)) < 1e-5);
          }
        }
        assert.deepEqual([...layers], oxygen ? ["air", "wall", "blood"] : ["blood", "wall", "air"]);
        const atEnd = advanceGas(gas, from, 6.1);
        assert.equal(atEnd.finished, true);
        assert.ok(Math.abs(atEnd.phase - phase) < 1e-6);
        assert.ok(gasProgress(gas, advanceGas(gas, phase, 0.1).phase) < 0.02);
        assert.ok(Math.abs(from - gasMoment(gas, phase, 0)) < 1e-6);
      }
    }
  } finally {
    scene.dispose();
  }
});
import { alveolarScene } from "../../app/body/alveoli";
import { openings as pocketOpenings, ductLength } from "../../app/body/airPockets";
import { chamber as alveolarUnit } from "../../app/simulation/smallAirway";
import { breathAt as ductBreath } from "../../app/body/breathing";
test("The 48 mouths tile the duct across the seam. A section exposes a far pocket without moving it.", () => {
  const tiles = pocketOpenings();
  const area = tiles.reduce(
    (sum, t) =>
      sum +
      t.vertices.reduce((s, [x, y], i) => {
        const [a, b] = t.vertices[(i + 1) % t.vertices.length];
        return s + (x * b - y * a) / 2;
      }, 0),
    0,
  );
  assert.equal(tiles.length, 48);
  assert.ok(Math.abs(area - 48) < 1e-5);
  const f = { tidal: 990, breaths: 22 } as import("../../app/body/model").Frame;
  const d = alveolarScene();
  const example = studyFor("lungs", "alveoli", "run")!;
  function seek(phase: number, opening: number, narrow = 0, lumen = false) {
    const cycle = ductBreath(f, phase);
    d.update(
      f,
      0,
      cycle.full,
      "",
      opening,
      0,
      false,
      { ...example, lumen, branch: alveolarUnit(22, narrow) },
      cycle,
    );
    d.group.updateMatrixWorld();
  }
  try {
    const mouths = d.group.getObjectByName("rims") as T.Mesh;
    const ray = new T.Raycaster(new T.Vector3(0.02, 0, 6), new T.Vector3(0, 0, -1));
    seek(0.42, 0);
    const closed = mouths.geometry.drawRange.count,
      frame = mouths.matrixWorld.clone();
    const outside = d.pick(ray)!;
    assert.match(outside, /^pocket-\d+$/);
    seek(0.42, 1);
    assert.ok(mouths.geometry.drawRange.count < closed);
    assert.deepEqual(mouths.matrixWorld, frame);
    assert.match(d.pick(ray)!, /^pocket-\d+$/);
    assert.notEqual(d.pick(ray), outside);
    const size = mouths.parent!.scale.x;
    seek(0.42, 1, 45);
    assert.ok(mouths.parent!.scale.x < size);
    seek(0.42, 1, 45, true);
    assert.equal(mouths.geometry.drawRange.count, closed);
    const origin = new T.Vector3(0, 0, ductLength * 0.39);
    const hit = d.pick(new T.Raycaster(origin, new T.Vector3(0, 0, -1)));
    assert.ok(hit);
    const continuation = mouths.parent!.children.filter(
      (x) => x instanceof T.Mesh && x !== mouths && x.name === "rims",
    );
    assert.equal(continuation.length, 2);
    assert.ok(continuation.every((c) => c.visible));
    const [a, b] = continuation.map((c) => (c as T.Mesh).geometry.getAttribute("position"));
    // The inner halves of the two inlet rims share a curved ridge.
    const points = [];
    for (let j = 73; j < 144; j++) {
      const v = new T.Vector3().fromBufferAttribute(a, j);
      assert.ok(v.distanceTo(new T.Vector3().fromBufferAttribute(b, j)) < 1e-6);
      points.push(v.y);
    }
    assert.ok(Math.max(...points) - Math.min(...points) > 0.08);
    const exits = mouths.parent!.children.filter((c) => c.userData.continuation);
    assert.equal(exits.filter((c) => c.visible).length, 2);
    seek(0.42, 1);
    assert.ok(continuation.every((c) => !c.visible));
    assert.ok(exits.every((c) => !c.visible));
  } finally {
    d.dispose();
  }
});
import { heatControl, signalLeg } from "../../app/body/heatControl";
import { thermalPath } from "../../app/body/thermalPath";
import { sweatDrive, temperatureTarget as sweatTarget } from "../../app/simulation/thermal";
import { timeline as sweatTimeline } from "../../app/body/model";
test("The thermal path shows the current secretion budget separately from evaporation and runoff", () => {
  const rates = sweatDrive(36, 0.6, 37.2);
  assert.ok(Math.abs(rates.total - (0.3 + 0.6 * 12 + (36 - 25) * 0.4 + 0.2 * 3)) < 1e-8);
  const usual = sweatTimeline("heat", 36),
    limited = sweatTimeline("heat", 36, false, "runoff");
  for (const run of [usual, limited, sweatTimeline("run", 60), sweatTimeline("meal", 75, false, "walk")]) {
    for (const f of run) {
      const h = heatControl(f);
      assert.ok(Math.abs(h.base + h.effort + h.ambient + h.feedback - f.sweat) < 1e-8);
      assert.ok(Math.abs(h.runoff + h.vapor - f.sweat) < 1e-8);
      assert.ok(Math.abs(h.watts - f.cooling) < 1e-8);
      // Undo the last temperature update. The same step sets sweat
      // immediately before it relaxes core temperature toward the target.
      const goal = sweatTarget(f.air, f.exercise, f.cooling);
      const step = f.time === 0 ? 0 : f.exercise ? 1 : 5;
      const core = goal + (f.temp - goal) * Math.exp(step / (60 * 20));
      assert.ok(Math.abs(h.feedback - Math.max(0, core - 37) * 3) < 1e-8);
    }
  }
  const u = usual[192],
    r = limited[192];
  assert.equal(u.sweat.toFixed(2), "5.19");
  assert.equal(r.sweat.toFixed(2), "5.64");
  assert.ok(u.cooling > r.cooling && u.temp < r.temp);
  assert.equal(signalLeg(0.412).key, "control");
  assert.equal(signalLeg(0.91).key, "gland");
  const view = thermalPath();
  try {
    const beads = view.group.children.filter(
      (o): o is T.Mesh => o instanceof T.Mesh && o.material instanceof T.MeshPhysicalMaterial,
    );
    const size = (t: number) => {
      view.update(u, 0, 0, "", 1, t);
      return beads.map((b) => b.scale.x);
    };
    const before = size(0.1),
      after = size(0.96);
    assert.equal(beads.length, 5);
    assert.ok(after.every((v, i) => v > before[i]));
    assert.deepEqual(size(0.1), before);
  } finally {
    view.dispose();
  }
});
import { sweatCoil } from "../../app/body/sweatCoil";
import { coilBurst } from "../../app/body/clearCell";
test("The nerve can release a packet without stimulating new water entry in the clear cell", () => {
  const frame = { sweat: 5.19 } as import("../../app/body/model").Frame;
  const enabled = studyFor("skin", "sweat-coil~sweat!!coil", "heat")!,
    held = studyFor("skin", "sweat-coil~sweat!!coil~~held", "heat")!;
  assert.equal(held.blocked, true);
  assert.equal(enabled.parent, "sweat~~coil");
  for (let i = 0; i < 101; i++) {
    const t = i / 100,
      a = coilBurst(t, false),
      b = coilBurst(t, true);
    assert.equal(a.message, b.message);
    assert.equal(b.calcium + b.gate + b.sodium + b.water, 0);
  }
  assert.ok(coilBurst(0.39, false).calcium > 0.94 && coilBurst(0.39, false).gate === 0);
  assert.ok(coilBurst(0.51, false).gate > 0.94 && coilBurst(0.51, false).sodium === 0);
  assert.ok(coilBurst(0.67, false).sodium > 0.94 && coilBurst(0.67, false).water === 0);
  const d = sweatCoil();
  try {
    const batch = (id: string) =>
      d.group.children.find((o): o is T.InstancedMesh => o.name === id && o instanceof T.InstancedMesh)!;
    const added = d.group.children.find(
      (m): m is T.Mesh =>
        m.name === "water" && m instanceof T.Mesh && m.geometry.getAttribute("color")?.itemSize === 4,
    )!;
    const step = (t: number, s = enabled) => d.update(frame, 0, 0, "", 1, t, false, s);
    step(0.2);
    const signal = Array.from(batch("ach").instanceMatrix.array);
    step(0.2, held);
    assert.equal(batch("ach").count, 36);
    assert.deepEqual(Array.from(batch("ach").instanceMatrix.array), signal);
    step(0.79);
    const ions = ["calcium", "chloride", "sodium"];
    assert.ok(added.visible && ions.every((n) => batch(n).count > 0));
    const plume = Array.from(added.geometry.getAttribute("position").array);
    step(0.79, held);
    assert.ok(!added.visible && ions.every((n) => batch(n).count === 0));
    assert.ok(batch("water").count > 0);
    step(0.22);
    assert.ok(!added.visible);
    step(0.79);
    assert.deepEqual(Array.from(added.geometry.getAttribute("position").array), plume);
  } finally {
    d.dispose();
  }
});
import { localSweat, patchId } from "../../app/body/sweatPatch";
import { sweatDuct } from "../../app/body/sweatDuct";
test("The same forearm area can recover more salt and a smaller fraction, with chloride and sodium independent", () => {
  const a = localSweat("a"),
    b = localSweat("b"),
    gap = localSweat("incomplete");
  assert.equal(a.minutes, b.minutes);
  assert.equal(a.areaCm2, b.areaCm2);
  assert.equal(patchId("unrecognized"), "a");
  assert.equal(a.sodium!.returned, 11.5);
  assert.equal(b.sodium!.returned, 22.5);
  assert.equal(b.sodium!.exited, 12.5);
  assert.equal(b.chloride!.returned, 18.75);
  for (const ion of ["sodium", "chloride"] as const) {
    assert.ok(a[ion]!.retained > b[ion]!.retained);
    for (const p of [a, b]) {
      const s = p[ion]!;
      assert.equal(s.entered, s.exited + s.returned);
      assert.equal(s.exited, s.concentration * p.ml);
    }
  }
  assert.equal(gap.sodium, null);
  assert.deepEqual(gap.chloride, b.chloride);
  const d = sweatDuct();
  try {
    const q = "sweat-duct~sweat!!passage~sodium";
    const now = (t: number, variant = "", open = 1) =>
      d.update(
        {} as import("../../app/body/model").Frame,
        0,
        0,
        "",
        open,
        t,
        false,
        studyFor("skin", q + variant, "heat")!,
      );
    const batches = d.group.children.filter((o): o is T.InstancedMesh => o instanceof T.InstancedMesh);
    const ions = (key: string) => batches.find((m) => m.name === key)!;
    const xValues = (key: string) =>
      Array.from({ length: ions(key).count }, (_, i) => ions(key).instanceMatrix.array[i * 16 + 12]);
    now(0);
    assert.ok(xValues("sodium").every((x) => x < -3.1));
    now(1);
    const left = xValues("sodium").filter((x) => x > 3.41).length;
    assert.equal(left, 20);
    now(1, "~b");
    assert.equal(xValues("sodium").filter((x) => x > 3.41).length, 40);
    for (const mesh of batches) assert.ok(mesh.count <= mesh.instanceMatrix.count);
    now(0.471, "~b");
    const cl = xValues("chloride");
    now(0.471, "~incomplete");
    assert.equal(ions("sodium").count, 0);
    assert.deepEqual(xValues("chloride"), cl);
    now(0.471, "~b", 0.03);
    assert.equal(ions("sodium").count, 0);
    now(0.471, "~b");
    assert.deepEqual(xValues("chloride"), cl);
    assert.ok(d.pick(new T.Raycaster(new T.Vector3(0, 0, 6), new T.Vector3(0, 0, -1))));
  } finally {
    d.dispose();
  }
});
test("a viewer shares tissue pigment without sharing a material’s scale or relief", () => {
  const viewer = {} as T.WebGLRenderer;
  const make = (finish: "edge" | "mucosa", scale: number, relief: number) => {
    const m = tissue(0xffffff, finish, 0.3, scale, relief);
    const shader = {
      uniforms: {} as Record<string, T.IUniform>,
      vertexShader: T.ShaderLib.standard.vertexShader,
      fragmentShader: T.ShaderLib.standard.fragmentShader,
    };
    m.onBeforeCompile(shader as Parameters<typeof m.onBeforeCompile>[0], viewer);
    return { shader, key: m.customProgramCacheKey() };
  };
  const a = make("mucosa", 1.7, 0.2),
    b = make("edge", 0.25, 0.1);
  const cells = a.shader.uniforms.tissueCells.value as T.Data3DTexture;
  assert.ok(cells.isData3DTexture);
  assert.equal(b.shader.uniforms.tissueCells.value, cells);
  assert.equal(a.key, b.key);
  assert.equal(a.shader.fragmentShader, b.shader.fragmentShader);
  assert.equal(a.shader.uniforms.surfaceScale.value, 1.7);
  assert.equal(b.shader.uniforms.surfaceScale.value, 0.25);
  assert.equal(a.shader.uniforms.reliefScale.value, 0.2);
  assert.equal(b.shader.uniforms.reliefScale.value, 0.1);
  assert.notEqual(b.shader.uniforms.finishStyle.value, a.shader.uniforms.finishStyle.value);
  let disposed = 0;
  cells.addEventListener("dispose", () => disposed++);
  releasePigment(viewer);
  releasePigment(viewer);
  assert.equal(disposed, 1);
  assert.notEqual(make("edge", 1, 0.1).shader.uniforms.tissueCells.value, cells);
  releasePigment(viewer);
});
test("kidney section retains the selected side through the nephron and uses both rates", () => {
  const f = timeline("drink", 600)[48];
  const scene = kidneyScene();
  try {
    for (const side of ["right", "left", "right"] as const) {
      const parent = "surface~kidney-" + side,
        d = studyFor("kidneys", address("kidney", parent), "drink")!;
      scene.update(f, 0, 0, "", 0, 0, false, d);
      scene.group.updateMatrixWorld();
      const organ = scene.group.children.filter((c) => c.visible);
      assert.equal(organ.length, 1);
      assert.equal(organ[0].name, side === "right" ? "Right kidney" : "Left kidney");
      assert.equal(
        scene.pick(
          new T.Raycaster(new T.Vector3(side === "right" ? -21 : 21, 0, 80), new T.Vector3(0, 0, -1)),
        ),
        "cortex",
      );
      const path = address("kidney", parent, "medulla");
      assert.equal(studyFor("kidneys", address("nephron", path, "duct"), "drink")!.parent, path);
      assert.equal(studyFor("kidneys", path, "drink")!.parent, parent);
      assert.equal(d.scope, "Both kidneys");
    }
  } finally {
    scene.dispose();
  }
});
import { urineWave, ureterRing } from "../../app/body/urineWave";
import { ureterScene } from "../../app/body/ureter";

test("a squeezing ring follows the pocket and a held wave loses that push", () => {
  const f = timeline("drink", 600)[48],
    u = urineWave(f.urine, 0.54),
    held = urineWave(f.urine, 0.54, true);
  assert.ok(u.center > held.center + 0.4);
  const pinch = ureterRing(u, u.pinch),
    filled = ureterRing(u, u.center),
    rest = ureterRing(u, 0.99);
  assert.ok(pinch.pressed > 0.97 && pinch.radius < rest.radius * 0.5 && filled.radius > 2 * rest.radius);
  assert.ok(filled.fold < rest.fold && pinch.outer < rest.outer);
  assert.equal(ureterRing(held, held.pinch).pressed, 0);
  assert.equal(urineWave(0, 0.5).water, 0);
  assert.ok(urineWave(1, 0.5).extent < urineWave(9, 0.5).extent);
  const scene = ureterScene();
  try {
    const side = address("kidney", "surface~kidney-right", "ureter"),
      path = address("ureter", side);
    const d = studyFor("kidneys", path, "drink")!;
    assert.equal(d.parent, side);
    assert.equal(d.kidneySide, "right");
    assert.equal(studyFor("bladder", address("reservoir", path, "ureters"), "drink")!.parent, path);
    scene.update(f, 0, 0, "", 1, 0.54, false, d);
    const pocket = scene.group.getObjectByName("urine") as T.Mesh;
    function center() {
      pocket.geometry.computeBoundingBox();
      return pocket.geometry.boundingBox!.getCenter(new T.Vector3()).x;
    }
    assert.ok(pocket.visible && center() > 0);
    scene.group.updateMatrixWorld();
    assert.equal(
      scene.pick(new T.Raycaster(new T.Vector3(center(), 0, 20), new T.Vector3(0, 0, -1))),
      "urine",
    );
    scene.update(f, 0, 0, "urine", 0.25, 0.54, false, { ...d, blocked: true });
    assert.ok(center() < -6);
    assert.equal(
      (scene.group.getObjectByName("lining") as T.Mesh<T.BufferGeometry, T.Material>).material.transparent,
      true,
    );
    scene.update(f, 0, 0, "", 0, 1, false, d);
    assert.equal(pocket.visible, false);
  } finally {
    scene.dispose();
  }
});
import { touchSignal } from "../../app/body/touchSignal";
test("index input ascends on one side, crosses in the medulla and reaches the opposite cortex only with a continuous route", () => {
  for (const hand of ["left", "right"] as const) {
    const other = hand === "left" ? "right" : "left";
    assert.deepEqual(touchSignal(0.12, hand, false), touchSignal(0.12, hand, true));
    assert.ok(!touchSignal(0.54, hand, false).medulla);
    assert.ok(touchSignal(0.59, hand, false).medulla);
    assert.ok(!touchSignal(0.59, hand, false).crossed);
    assert.ok(touchSignal(0.65, hand, false).crossed);
    assert.ok(!touchSignal(0.65, hand, false).thalamus);
    assert.ok(touchSignal(0.78, hand, false).thalamus);
    assert.equal(touchSignal(0.83, hand, false).cortex, undefined);
    assert.equal(touchSignal(0.95, hand, false).cortex, other);
    assert.equal(touchSignal(0.95, hand, true).cortex, undefined);
    assert.ok(touchSignal(0.95, hand, true).stopped);
    const d = studyFor("brain", "touch~~~" + hand + "-held", "drink")!;
    const ping = studyFor("brain", targetAddress(d, "crossing"), "drink")!;
    assert.equal(ping.hand, hand);
    assert.equal(ping.blocked, true);
    assert.equal(ping.target, "crossing");
  }
});
import * as pad from "../../app/body/press";
import { fingertipScene } from "../../app/body/fingertip";
test("A press deforms the same material under both endings, with different responses to sustained indentation", () => {
  const full = pad.probeHeight(0.5),
    t0 = pad.probeHeight(0);
  assert.equal(pad.probeHeight(0.33), full);
  assert.equal(pad.probeHeight(0.62), full);
  assert.equal(pad.probeHeight(1), t0);
  for (const x of [-1.27, 0, 1.24]) {
    const y = pad.surfaceAt(x, 0);
    assert.ok(Math.abs(pad.displacement(x, y, 0, t0)) < 1e-8);
    const dy = pad.displacement(x, y, 0, full);
    assert.ok(dy < -0.4);
    assert.ok(Math.abs(y + dy - (full + pad.radius - Math.sqrt(pad.radius ** 2 - x ** 2))) < 1e-6);
    const shift = pad.displacement(x, 0, 0, full);
    assert.ok(shift < 0 && shift > dy);
  }
  assert.ok(pad.response(pad.movingBursts, 0.223) > 0.9);
  assert.ok(pad.response(pad.movingBursts, 0.81) > 0.9);
  assert.equal(pad.response(pad.movingBursts, 0.51), 0);
  assert.ok(pad.response(pad.sustainedBursts, 0.51) > 0.9);
  assert.equal(pad.response(pad.sustainedBursts, 0.98), 0);
  const d = studyFor("brain", "fingertip~touch!!finger!right-held~merkel", "meal")!;
  assert.equal(d.parent, "touch~~finger~right-held");
  assert.equal(d.target, "merkel");
  const scene = fingertipScene();
  try {
    const pick = (x: number, y: number, t: number, depth: number) => {
      scene.update({} as never, 0, 0, "", depth, t);
      scene.group.updateMatrixWorld();
      return scene.pick(new T.Raycaster(new T.Vector3(x, y, 6), new T.Vector3(0, 0, -1)));
    };
    const p = pad.displacement(-1.27, 0, 0.1, full);
    assert.equal(pick(-1.27, 0, 0, 1), "meissner");
    assert.equal(pick(-1.27, p, 0.5, 1), "meissner");
    assert.equal(pick(-1.27, p, 0.5, 0), "dermis");
    assert.equal(pick(1.23, 0.225, 0, 1), "merkel");
    assert.equal(pick(-1.27, 0, 0, 1), "meissner");
  } finally {
    scene.dispose();
  }
});
import { pocketAt } from "../../app/body/bladderInlets";
test("each ureter opens at the moving wall, remains pickable through urine and stops when frozen", () => {
  const samples = timeline("drink", 600),
    f = samples[120];
  const scene = bladderScene(),
    study = studyFor("bladder", "", "drink")!;
  const ray = (p: T.Vector3) =>
    new T.Raycaster(p.clone().add(new T.Vector3(0, 0, 132)), new T.Vector3(0, 0, -1));
  try {
    for (const side of ["right", "left"]) {
      const tag = side + "-inlet";
      const source = targetAddress(study, tag);
      assert.equal(source, "surface~" + tag);
      const cut = address("reservoir", source, tag);
      const u = studyFor("bladder", address("ureter", cut), "drink")!;
      assert.equal(u.kidneySide, side);
      assert.equal(u.parent, cut);
      const mouth = scene.group.children.find(
        (m) => m.name === tag && m instanceof T.Mesh && m.geometry.type === "SphereGeometry",
      )!;
      scene.update(samples[0], 0, 0, "", 0);
      const dry = mouth.position.clone();
      scene.update(f, 0, 0, "", 0);
      const here = mouth.position.clone();
      assert.ok(here.y > dry.y && Math.abs(here.x) > Math.abs(dry.x));
      scene.update(f, 0, 0, "", 1);
      assert.ok(here.distanceTo(mouth.position) < 0.36);
      scene.group.updateMatrixWorld();
      assert.equal(scene.pick(ray(mouth.position)), tag);
      scene.update(f, 0, 0, tag, 1);
      assert.ok(
        (scene.group.getObjectByName("dome") as T.Mesh<T.BufferGeometry, T.Material>).material.transparent,
      );
    }
    assert.ok(pocketAt(1, 0.25, -1).pocket > 0.99 && pocketAt(1, 0.25, 1).pocket < 0.01);
    assert.ok(pocketAt(0.835, 0.25, -1).ring > 0.99);
    const jet = (side: string) =>
      scene.group.children.find((m) => m.name === side + "-inlet" && m.renderOrder === 3)!;
    const step = 0.25 / (0.82 * Math.sqrt(f.urine / 15));
    scene.update(f, step, 0, "", 1);
    assert.ok(jet("right").visible && !jet("left").visible);
    const hold = jet("right").scale.clone();
    scene.update(f, 0, 0, "", 1);
    assert.deepEqual(hold, jet("right").scale);
    scene.update(f, 2 * step, 0, "", 1);
    assert.ok(!jet("right").visible && jet("left").visible);
    scene.update(samples[0], 0, 0, "", 1);
    assert.ok(!jet("right").visible && !jet("left").visible);
  } finally {
    scene.dispose();
  }
});
import { questions, investigation, sceneFor, condition } from "../../app/body/inputScenes";
import type { Series } from "../../app/body/model";
import { choices as examplesFor } from "../../app/simulation/prepared";
test("each prepared example preserves the active experiment or opens a compatible illustration", () => {
  const series = (id: Series["id"]): Series => ({
    id,
    dose: 30,
    recipe: id === "meal" ? "mixed" : "carbs",
    frames: [],
    reference: [],
    resting: [],
    trial: null,
  });
  const keys = questions.flatMap((q) => q.options);
  assert.equal(keys.length, new Set(keys).size);
  for (const id of ids) {
    for (const entry of examplesFor(id)) assert.ok(keys.includes(entry));
    for (const key of keys) {
      const scene = sceneFor(series(id), 39, key),
        q = investigation(key);
      assert.equal(condition(key), key);
      assert.equal(scene.same, q.id === id);
      if (scene.same) {
        assert.equal(scene.dose, 30);
        assert.equal(scene.seconds, (39 * scene.exp.minutes) / 4);
      }
      if (!scene.href) {
        assert.ok(scene.same);
        continue;
      }
      const path = new URL(scene.href, "http://localhost"),
        params = path.searchParams;
      const parsed = settings(params);
      assert.equal(parsed.id, q.id);
      assert.equal(parsed.dose, scene.dose);
      assert.equal(parsed.index, scene.same ? 39 : q.at);
      assert.equal(parseTrial(parsed.id, params), key);
      if (key === "scan" || key === "ldl") assert.equal(path.hash, "#artery");
      else if (key === "sensitivity") {
        assert.equal(params.get("watch"), "insulin");
        assert.equal(params.get("pair"), "1");
        assert.equal(params.get("food"), "mixed");
      } else if (key === "runoff" || key === "filtration") {
        const site = key === "runoff" ? "skin" : "kidneys";
        assert.equal(params.get("organ"), site);
        assert.ok(studyFor(site, params.get("view")!, parsed.id));
      } else assert.equal(params.get("watch"), "oxygen");
    }
  }
  assert.equal(condition("walk"), undefined);
});
import { capacityScene } from "../../app/body/bloodCapacity";
import { globinField, setBloodExample } from "../../app/body/capacityStudy";
import { globinGeometry } from "../../app/body/globinSurface";
test("equal volumes change protein count with hemoglobin and occupancy with the blood sample", () => {
  const base = timeline("run", 60),
    lower = timeline("run", 60, false, "hemoglobin"),
    only = timeline("run", 60, false, "ferritin");
  const moment = 48,
    a = base[moment],
    b = lower[moment];
  const data: Series = {
    frames: lower,
    reference: base,
    resting: base,
    trial: "hemoglobin",
    dose: 60,
    id: "run",
  };
  assert.deepEqual(globinField(a), globinField(only[moment]));
  for (const [f, count] of [
    [a, 10],
    [b, 7],
  ] as const) {
    for (const sample of ["arterial", "venous"] as const) {
      const packet = globinField(f, sample);
      assert.equal(packet.count, count);
      assert.equal(
        packet.occupied,
        packet.amounts.reduce((x, y) => x + y, 0),
      );
      assert.ok(packet.amounts.every((n) => n >= 0 && n <= 4));
      assert.ok(Math.abs((packet.total * packet.saturation) / 100 - packet.occupied) <= 0.50001);
    }
    assert.ok(globinField(f).occupied > globinField(f, "venous").occupied);
  }
  assert.ok(Math.abs(a.saturation - b.saturation) < 1 && a.content > b.content * 1.39);
  for (const [i, chain] of assembly().entries()) {
    const g = globinGeometry(i, chain.center);
    g.computeBoundingBox();
    assert.ok(chain.trace.every((v) => g.boundingBox!.clone().expandByScalar(1.5).containsPoint(v)));
    assert.ok(g.getIndex()!.count >= 3 * 2900 && g.getAttribute("position").count < 1800);
    g.dispose();
  }
  const view = capacityScene();
  const d = studyFor("vessels", "capacity~body", "run")!;
  const sites = (key: string) =>
    view.group.getObjectsByProperty("name", key) as T.Mesh<T.BufferGeometry, T.Material>[];
  try {
    setBloodExample(d, data, moment);
    view.update(b, 0, 0, "", 1, 0, false, d);
    view.group.updateMatrixWorld();
    const protein = sites("reference-4")[0].parent!,
      pos = protein.position.clone();
    const aim = new T.Raycaster(pos.clone().add(new T.Vector3(0, 0, 140)), new T.Vector3(0, 0, -1));
    const picked = view.pick(aim)!;
    assert.equal(picked, "reference-4");
    // A closed cell catches a tap before the enlarged proteins do.
    view.update(b, 0, 0, "", 0, 0, false, d);
    view.group.updateMatrixWorld();
    assert.equal(view.pick(aim), "reference");
    assert.equal(sites("reference-4")[0].visible, false);
    // The near membrane recedes from left to right. Both examples
    // uncover the same locations before their counts diverge.
    view.update(b, 0, 0, "", 0.6, 0, false, d);
    view.group.updateMatrixWorld();
    for (const lane of ["reference", "current"]) {
      assert.equal(sites(lane + "-0")[0].visible, true);
      assert.equal(sites(lane + "-6")[0].visible, false);
    }
    view.update(b, 0, 0, "", 1, 0, false, d);
    view.group.updateMatrixWorld();
    assert.equal(view.pick(aim), picked);
    assert.ok(pos.equals(protein.position));
    assert.ok(sites("reference-9")[0].visible && !sites("current-9")[0].visible);
    const selected = studyFor("vessels", targetAddress(d, picked), "run")!;
    const returning = sampleAddress(selected, true);
    const r = studyFor("vessels", returning, "run")!;
    setBloodExample(r, data, moment);
    assert.ok(r.referenceReadings);
    view.update(b, 0, 0, r.target, 1, 0, false, r);
    assert.equal(sites(picked)[0].material.opacity, 1);
    assert.ok(sites("current-4")[0].material.opacity < 0.2);
    assert.ok(protein.position.equals(pos));
    const m = studyFor(
      "vessels",
      sampleAddress({ ...r, kind: "hemoglobin", parent: returning, target: "" }, true),
      "run",
    )!;
    setBloodExample(m, data, moment);
    assert.equal(m.loadedSites, globinField(a, "venous").amounts[4]);
    assert.equal(m.parent, returning);
    const o = studyFor("vessels", targetAddress(d, "current-9"), "run")!;
    setBloodExample(o, data, moment);
    assert.equal(o.target, "");
    view.update(b, 0.17, 0, r.target, 1, 0, false, r);
    assert.ok(!protein.position.equals(pos));
  } finally {
    view.dispose();
  }
});
import { mealRoute } from "../../app/body/mealRoute";
test("Portal concentrations, interstitial amount and lymph return use different parts of the same marked meal", () => {
  const frames = timeline("meal", 75, false, null, "mixed");
  const usual = frames[120];
  const sugar = mealRoute("Carbs"),
    protein = mealRoute("Protein"),
    fat = mealRoute("Fat");
  assert.equal(usual[sugar.trace].toFixed(1), "104.3");
  assert.equal(usual[protein.trace].toFixed(1), "44.7");
  assert.equal(usual.proteinLiver.toFixed(1), "491.1");
  assert.equal(usual[fat.trace].toFixed(2), "3.87");
  assert.ok(usual.proteinLiver / 1000 <= usual.proteinCirculating);
  for (const route of [sugar, protein, fat]) {
    assert.equal(frames[0][route.trace], 0);
    assert.ok(route.note(frames[0]).includes("yet"));
    const detail = studyFor(route.fat ? "vessels" : "liver", route.view, "meal", true)!;
    assert.equal(detail.back, "Back to route");
    assert.ok(detail.metrics.includes(route.trace));
    assert.match(route.reading(usual), route.fat ? /g remain/ : /portal blood/);
  }
  for (const f of frames) {
    assert.ok(Math.abs(f.lymphFat + f.fatReturn + f.fatDigest - f.fatIn) < 0.0001);
    assert.ok(f.taggedPortal >= 0 && f.proteinPortal >= 0 && f.proteinLiver >= 0);
  }
  const plain = timeline("meal", 75)[120];
  assert.ok(plain.taggedPortal > 0);
  assert.equal(plain.proteinPortal + plain.proteinLiver + plain.lymphFat, 0);
});
import { intestinalBalance } from "../../app/body/balance";
test("The cut shows an inventory. Its change equals incoming food or drink minus uptake.", () => {
  const meal = timeline("meal", 75, false, null, "mixed"),
    drink = timeline("drink", 600);
  for (const [series, portion] of [
    [meal, "Carbs"],
    [meal, "Fat"],
    [meal, "Protein"],
    [drink, "Carbs"],
  ] as const) {
    const flow = intestinalBalance(series === drink, portion);
    for (let i = 1; i < series.length; i++) {
      const f = series[i],
        prev = series[i - 1];
      const amount = f[flow.held] - prev[flow.held];
      assert.ok(
        Math.abs(amount - ((f[flow.incoming] - f[flow.crossing]) * (f.time - prev.time)) / 60) < 1e-7,
        portion + " " + i,
      );
    }
    assert.equal(flow.describe(series[0]).includes("grew"), false);
    assert.match(flow.describe(series[4], series[3]), /grew/);
    assert.match(flow.describe(series[120], series[119]), /fell/);
  }
});
import {
  oxygenShares,
  passageSeconds,
  transitFraction,
  perWindow,
  samples as cellSamples,
} from "../../app/body/fibreExchange";
test("The fibre accounts for incoming oxygen even when two samples would round to the same number of symbols", () => {
  const run = timeline("run", 60);
  for (const f of run) {
    const { bound, offload, step } = oxygenShares(f);
    const total = (a: number[]) => step * a.reduce((v, l) => v + l, 0);
    assert.ok(Math.abs(total(bound) - f.muscleOutlet) < 1e-6);
    assert.ok(Math.abs(total(offload) + total(bound) - f.content) < 1e-6);
    assert.ok(bound.length + offload.length <= 6 && offload.every((x) => x > 0 && x <= 1));
  }
  const recovery = oxygenShares(run[123]);
  assert.ok(recovery.offload.length === 1 && recovery.offload[0] < 0.28);
  assert.ok(passageSeconds(run[48].muscleFlow) < passageSeconds(run[0].muscleFlow));
  for (let i = 0; i < cellSamples; i++)
    assert.ok(Math.abs(transitFraction(0, (i + perWindow) % cellSamples) - transitFraction(1, i)) < 1e-10);
  assert.equal(oxygenShares({ content: 200, muscleOutlet: 200 }).offload.length, 0);
});
test("The enlarged capillary plays reversibly. The initial frame stays relaxed, with a selectable calcium store and part of the load crossing", () => {
  const s = fibreScene(),
    frames = timeline("run", 60);
  const play = (index: number, q: number) => {
    s.update(frames[index], 0.125, 0, "", 1, q);
    const pairs = s.group.getObjectByName("oxygen") as T.InstancedMesh;
    return pairs.instanceMatrix.array.slice(0, pairs.count * 16);
  };
  play(0, 0.125);
  assert.equal(s.group.scale.x, 1);
  play(48, 0.125);
  assert.ok(s.group.scale.x < 0.9);
  const entry = play(48, 0),
    pass = play(48, 0.58);
  assert.notDeepEqual(pass, entry);
  let transfer = false;
  for (let i = 0; i < pass.length; i += 16)
    if (pass[i + 12] > -1 && pass[i + 12] < 0 && pass[i + 13] > 0.46 && pass[i + 13] < 1.24) transfer = true;
  assert.ok(transfer, "oxygen reaches the space above the exposed mitochondrion");
  assert.deepEqual(play(48, 0), entry);
  assert.deepEqual(play(48, 0.58), pass);
  s.update(frames[48], 0, 0, "reticulum", 1, 0.58);
  const lattice = s.group.getObjectByName("reticulum") as T.Mesh<T.BufferGeometry, T.Material>;
  assert.equal(lattice.material.opacity, 1);
  assert.ok(
    (s.group.getObjectByName("contractile") as T.Mesh<T.BufferGeometry, T.Material>).material.opacity < 0.2,
  );
  assert.equal(studyFor("muscle", "fibres~FJ1394~reticulum", "run")?.target, "reticulum");
  s.dispose();
});
import { sectionAt, localHeartReading, chamberCut } from "../../app/body/chamberSection";
import { swing } from "../../app/pulse/valveTiming";
test("The cut and the reading expose the same solved valve on either side of a beating heart", () => {
  for (const heartRate of [72, 138]) {
    const c = heartCycle({
      heartRate,
      strokeVolume: heartRate > 100 ? 90 : 70,
      map: 92,
      sympathetic: heartRate > 100 ? 0.8 : 0.15,
    });
    for (const side of ["lv", "rv"] as const) {
      const filling = sectionAt(c, side, true)!,
        out = sectionAt(c, side, false)!;
      assert.ok(filling.opening > out.opening);
      assert.equal(filling.valve, side === "lv" ? "mitral" : "tricuspid");
      assert.equal(out.valve, side === "lv" ? "aortic" : "pulmonary");
      for (const { valve, phase } of [filling, out]) {
        assert.equal(swing(c, valve, phase), 1);
        const state = localHeartReading(c, phase, valve);
        assert.equal(state.stage, "Open");
        assert.match(state.amount, /^\+\d+ mmHg$/);
        const closed = localHeartReading(c, phase, valve === out.valve ? filling.valve : out.valve);
        assert.equal(closed.stage, "Closed");
        assert.ok(parseFloat(closed.amount) <= 0);
        const chamber = localHeartReading(c, phase, side);
        assert.match(chamber.amount, /\d+ mL/);
      }
    }
  }
});
import { insideHeart } from "../../app/body/chamberSection";
test("A return route opens into the receiving atrium and each outlet reveals its own valve", () => {
  assert.equal(insideHeart("activity~toLeft").target, "la");
  assert.equal(insideHeart("surface~svc").target, "ra");
  assert.equal(insideHeart("activity~rv").target, "rv");
  assert.deepEqual(insideHeart("activity~pulmonary~pulmonary"), { target: "pulmonary", opening: 62 });
  assert.deepEqual(insideHeart("surface~aortic"), { target: "aortic", opening: 77 });
  assert.equal(insideHeart("surface~lad").target, "");
});
test("Gastric juice follows the moving fold and reaches the pool at a shared point", () => {
  const v = gastricVista();
  const get = (key: string) => v.group.children.find((m) => m.userData[key] === 0) as T.Mesh;
  const trail = get("trail"),
    contact = get("contact");
  const xyz = (mesh: T.Mesh, index: number) =>
    new T.Vector3().fromBufferAttribute(mesh.geometry.attributes.position, index);
  const frames = timeline("meal", 75, false, null, "mixed");
  for (const meal of [frames[2], frames[48], frames[137], timeline("drink", 600)[24]]) {
    v.update(meal, 0, 0, "", 1, 0.54 * squeezeSeconds);
    assert.ok(trail.visible && !contact.visible);
    const front = trail.geometry.attributes.position.count - 1;
    const before = xyz(trail, front);
    assert.ok(xyz(trail, 0).distanceTo(xyz(get("pit"), 0)) < 0.001);
    v.update(meal, 0, 0, "", 1, 0.68 * squeezeSeconds);
    assert.ok(trail.visible && contact.visible);
    const tip = xyz(trail, trail.geometry.attributes.position.count - 1);
    const uv = contact.geometry.getAttribute("uv");
    let middle = 0;
    while (middle < uv.count && uv.getY(middle) < 0.5) middle++;
    assert.ok(uv.getX(middle) === 0 && uv.getY(middle) === 0.5);
    const first = xyz(contact, middle);
    assert.ok(tip.distanceTo(first) < 0.001, "The wall trail joins the liquid before spreading");
    const lip = xyz(get("pit"), 0);
    assert.ok(lip.distanceTo(xyz(trail, 0)) < 0.001, "Wet film starts at the moving pit");
    v.update(meal, 0, 0, "juice", 1, 0.79 * squeezeSeconds);
    assert.ok(contact.visible);
    const at = xyz(contact, middle),
      far = xyz(contact, uv.count - 1 - middle);
    assert.ok(at.distanceTo(far) > 2.5, "The front spreads away from contact");
    v.update(meal, 0, 0, "", 1, 0.68 * squeezeSeconds);
    assert.ok(before.distanceTo(xyz(trail, front)) > 0.2);
    v.update(meal, 0, 0, "juice", 1, 0.54 * squeezeSeconds);
    assert.deepEqual(xyz(trail, front), before);
    const wall = v.group.children.find((m) => m.name === "lining") as T.Mesh<T.BufferGeometry, T.Material>;
    assert.ok(wall.material.transparent && wall.material.opacity > 0.39 && wall.material.opacity < 0.81);
  }
  const empty = timeline("run", 60)[48];
  v.update(empty, 0, 0, "juice", 1, 0.68 * squeezeSeconds);
  assert.ok(trail.visible);
  assert.ok(!v.group.children.some((m) => m.visible && m.userData.contact !== undefined));
  v.dispose();
});
import { wallIndex, epithelialBase } from "../../app/body/villusSite";
import { liningLayout } from "../../app/body/villusPatch";
test("A ray selects one rooted villus and its detail stays with the contracting fold", () => {
  assert.equal(wallIndex("villus-0"), 0);
  assert.equal(wallIndex("villus-16631"), 16631);
  for (const id of ["villus-01", "villus-16632", "villus--1", "villus-*", "villi", "villus-1.5"]) {
    assert.equal(wallIndex(id), undefined);
  }
  const f = timeline("meal", 75, false, null, "mixed")[48],
    v = intestineScene(true);
  const mat = (m: T.InstancedMesh, i = 0) => {
    const q = new T.Matrix4();
    m.getMatrixAt(i, q);
    return q;
  };
  const pile = v.group.getObjectByName("villi") as T.InstancedMesh,
    selected = v.group.getObjectByName("selectedVillus") as T.InstancedMesh;
  v.update(f, 0, 0, "", 1);
  v.group.updateMatrixWorld(true);
  assert.equal(selected.visible, false);
  const camera = new T.PerspectiveCamera(52, 1, 0.05, 500);
  camera.position.set(-6.647, 4.305, 41.896);
  camera.lookAt(-21, -7.15, 34);
  camera.updateMatrixWorld();
  const ray = new T.Raycaster();
  ray.setFromCamera(new T.Vector2(-0.34, 0.4), camera);
  const id = v.pick(ray)!;
  assert.match(id, /^villus-/);
  const i = wallIndex(id)!;
  const d = studyFor("gut", address("tunnel", "duodenum", id), "meal")!;
  assert.equal(d.target, id);
  assert.equal(d.targetGroup, "villi");
  assert.equal(targetAddress(d, "villi"), address("tunnel", "duodenum"));
  const section = studyFor("gut", address("passage", "duodenum", id), "meal")!;
  assert.equal(section.target, id);
  assert.equal(section.targetGroup, "villi");
  assert.equal(targetAddress(section, "villi"), address("passage", "duodenum"));
  assert.equal(studyFor("gut", address("passage", "duodenum", id + "-blood"), "meal")!.target, "");
  v.update(f, 0, 0, id, 1);
  assert.ok(selected.visible);
  const banks = v.group
    .getObjectsByProperty("name", "contents")
    .filter(
      (o): o is T.Mesh<T.BufferGeometry, T.Material> =>
        o instanceof T.Mesh && o.geometry.name === "Intestinal free surface",
    );
  assert.equal(banks.length, 2);
  for (const surface of banks) {
    assert.ok(surface.renderOrder < pile.renderOrder);
    assert.ok(surface.material.depthWrite);
    assert.ok(surface.material.opacity > (pile.material as T.Material).opacity);
  }
  const at = mat(selected);
  assert.deepEqual(at, mat(pile, i));
  // The overlay follows the selected projection, without using the
  // centre of the passage or changing the camera to frame the site.
  const dockPoint = () =>
    new T.Vector3(0.03, 0.6, 0).applyMatrix4(mat(pile, i)).applyMatrix4(pile.matrixWorld);
  assert.ok(dockPoint().distanceTo(v.follow!) < 1e-5);
  assert.equal(v.pick(ray), id);
  assert.ok((pile.material as T.Material).opacity < 0.2);
  v.update(f, 0.34, 0, id, 1);
  assert.notDeepEqual(mat(selected), at);
  assert.deepEqual(mat(selected), mat(pile, i));
  assert.ok(dockPoint().distanceTo(v.follow!) < 1e-5);
  v.update(f, 0, 0, "", 1);
  assert.equal(selected.visible, false);
  assert.equal((pile.material as T.Material).opacity, 1);
  for (const surface of banks) {
    assert.equal(surface.renderOrder, 0);
    assert.equal(surface.material.opacity, 1);
  }
  v.dispose();
});
import { opportunities } from "../../app/body/absorptionStudy";
import { trajectory } from "../../app/body/absorptionSection";
test("Available uptake follows the run and only a mixed meal offers the lymph example", () => {
  const f = timeline("meal", 75, false, null, "mixed");
  assert.deepEqual(opportunities(f[0]), []);
  assert.deepEqual(opportunities(f[48]), ["glucose", "amino", "fat"]);
  assert.deepEqual(opportunities(timeline("meal", 75)[48]), ["glucose"]);
  assert.deepEqual(opportunities(timeline("drink", 600)[48]), ["water"]);
  assert.deepEqual(opportunities(timeline("run", 60)[48]), []);
  for (const bad of ["fat", "amino", "water", "constructor", "other"])
    assert.equal(studyFor("gut", "villus~tunnel~~" + bad, "meal")!.transfer, undefined);
  const d = studyFor("gut", "villus~tunnel!!villus-6218~~fat", "meal", true)!;
  assert.equal(d.transfer, "fat");
  assert.equal(d.parent, "tunnel~~villus-6218");
  assert.deepEqual(
    stepsOf(d).map((s) => s.name),
    [
      "Mixed micelle",
      "Leave the carrier",
      "Pack inside a cell",
      "Into tissue fluid",
      "Between cells",
      "Into lymph",
      "Down the lacteal",
    ],
  );
  assert.equal(targetAddress(d, "lymph"), "villus~tunnel!!villus-6218~lymph~fat");
  for (const part of ["base", "cell", "nucleus", "brush", "blood", "lymph"]) {
    const link = targetAddress(d, part);
    const held = studyFor("gut", link, "meal", true)!;
    assert.equal(held.crossingPart, part);
    assert.equal(held.transfer, "fat");
    assert.equal(held.parent, d.parent);
    assert.equal(targetAddress(held, part), "villus~tunnel!!villus-6218~~fat");
    if (["base", "cell", "nucleus"].includes(part)) {
      assert.equal(studyFor("gut", link, "run")!.target, "");
      assert.equal(studyFor("gut", link, "meal", false)!.target, "");
      assert.equal(studyFor("gut", "villus~passage~" + part, "meal", true)!.target, "");
    }
  }
});
import { absorptionEye, lactealEntry, capillaryEntry } from "../../app/body/absorptionStudy";
test("The villus separates its protective film, moving contents and exposed brush", () => {
  const scene = villusScene();
  const liquid = scene.group.children.find((o) => o.userData.lumen && o.name === "contents") as T.Mesh<
    T.BufferGeometry,
    T.MeshStandardMaterial
  >;
  const coat = scene.group.children.find((o) => o.userData.lumen && o.name === "goblet") as T.Mesh;
  const flecks = scene.group.children.find(
    (o) => o.name === "contents" && o instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const pick = (x: number) => scene.pick(new T.Raycaster(new T.Vector3(x, 17, 130), new T.Vector3(0, 0, -1)));
  const food = timeline("meal", 75, false, null, "mixed");
  for (const f of [food[48], timeline("drink", 600)[48], food[0]]) {
    scene.update(f, 0, 0, "", 1);
    scene.group.updateMatrixWorld(true);
    const { visible, water } = intestinalState(f);
    assert.equal(liquid.visible, visible);
    assert.equal(flecks.count > 0, visible);
    assert.equal(coat.visible, true);
    assert.equal(pick(23), "brush");
    assert.equal(pick(29) === "contents", visible);
    if (!visible) continue;
    const color = liquid.material.color;
    assert.equal(color.b > color.r, water);
    const first = flecks.instanceMatrix.array.slice();
    scene.update(f, 0, 0, "contents", 1);
    assert.deepEqual(flecks.instanceMatrix.array, first);
    assert.equal(pick(23), "brush");
    scene.update(f, 0.35, 0, "contents", 1);
    assert.notDeepEqual(flecks.instanceMatrix.array, first);
  }
  scene.dispose();
});
test("The chosen lining cell, tissue space and both destinations remain connected when scrubbing", () => {
  const scene = villusScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const path = (id: string) =>
    (
      scene.group.children.find(
        (o) =>
          o.name === id &&
          o instanceof T.Mesh &&
          o.geometry instanceof T.TubeGeometry &&
          o.geometry.parameters.radius > 2.6,
      ) as T.Mesh<T.TubeGeometry>
    ).geometry.parameters.path;
  const blood = path("blood"),
    lymph = path("lymph");
  const go = trajectory(blood, lymph);
  const anchor = go("glucose", 0);
  assert.ok(!anchor.cell.goblet);
  // Opening a crossing trades one ordinary cell for the open section.
  // Adjacent rows stay in place, even after several returns to the cut.
  const lining = scene.group.children.filter(
    (o): o is T.InstancedMesh =>
      o.name === "epithelium" && o instanceof T.InstancedMesh && o.geometry.type === "BufferGeometry",
  );
  const nucleus = scene.group.children.find((o) => o.userData.cellPart === "nucleus")!;
  const openCell = scene.group.children.find(
    (o) =>
      o instanceof T.Mesh &&
      !(o instanceof T.InstancedMesh) &&
      o.userData.enterocyte &&
      o.geometry.type === "BufferGeometry",
  )!;
  const route = studyFor("gut", "villus~~~glucose", "meal", true)!;
  let count = 0;
  for (const tracing of [false, true, false, true]) {
    scene.update(f, 0, 0, "", 1, 0.33, false, tracing ? route : undefined);
    assert.equal(openCell.visible, tracing);
    assert.equal(nucleus.visible, tracing);
    assert.ok(openCell.position.distanceTo(anchor.cell.p) < 1e-6);
    const marks = lining
      .filter((o) => o.visible)
      .flatMap((o) =>
        Array.from({ length: o.count }, (_, i) => {
          const m = new T.Matrix4();
          o.getMatrixAt(i, m);
          return new T.Vector3().setFromMatrixPosition(m);
        }),
      );
    if (!count) count = marks.length;
    assert.equal(marks.length + Number(tracing), count);
    assert.equal(marks.filter((p) => p.distanceTo(anchor.cell.p) < 0.01).length, tracing ? 0 : 1);
    const near = marks.filter((p) => p.distanceTo(anchor.cell.p) < 5);
    assert.ok(near.some((p) => p.y > anchor.cell.p.y) && near.some((p) => p.y < anchor.cell.p.y));
    for (let i = 21; i < 46; i++) assert.ok(go("glucose", i / 100).p.distanceTo(nucleus.position) > 1.94);
  }
  assert.ok(anchor.p.distanceTo(anchor.cell.p) > 15);
  // At the tissue stop, leave enough space to see the receiving blood
  // vessel. In blood the enlarged sugar rides between the red cells.
  const captured = scene.follow!.clone();
  const center = nucleus.getWorldPosition(new T.Vector3());
  const eye = center.clone().add(new T.Vector3().fromArray(absorptionEye).multiplyScalar(45));
  const tap = () => scene.pick(new T.Raycaster(eye, center.clone().sub(eye).normalize()));
  assert.equal(tap(), "nucleus");
  const opacity = (o: T.Object3D) => ((o as T.Mesh).material as T.Material).opacity;
  for (const part of ["nucleus", "cell", "base", "brush"]) {
    const inspect = studyFor("gut", targetAddress(route, part), "meal", true)!;
    scene.update(f, 0, 0, part, 1, 0.33, false, inspect);
    assert.ok(captured.distanceTo(scene.follow!) < 1e-6);
    assert.equal(tap(), "nucleus");
    assert.equal(opacity(nucleus) === 1, part === "nucleus" || part === "cell");
    assert.equal(opacity(openCell) === 1, part === "cell");
  }
  const cells = scene.group.children.find(
    (o) => o.name === "blood" && o instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const camera = new T.PerspectiveCamera(27, 1, 0.01, 1000);
  const matrix = new T.Matrix4();
  for (const j of [45, 58, 69, 73, 78, 84, 91, 97, 100, 73]) {
    const t = j / 100;
    const q = go("glucose", t);
    scene.update(f, 0, 0, "", 1, t, false, route);
    scene.group.updateMatrixWorld(true);
    camera.position
      .fromArray(absorptionEye)
      .setLength(15 / Math.tan((27 * Math.PI) / 360))
      .add(scene.follow!);
    camera.lookAt(scene.follow!);
    camera.updateMatrixWorld(true);
    const gap = (v: T.Vector3) => {
      const { x, y } = v.clone().applyMatrix4(scene.group.matrixWorld).project(camera);
      return Math.hypot(x, y) * 15;
    };
    if (j < 69) assert.ok(gap(q.vessel) > (j === 45 ? 7 : 4.6));
    else {
      assert.ok(cells.count > 20);
      for (let i = 0; i < cells.count; i++) {
        cells.getMatrixAt(i, matrix);
        const p = new T.Vector3().setFromMatrixPosition(matrix);
        assert.ok(q.p.distanceTo(p) > 4.94 && gap(p) > 3.55);
      }
    }
  }
  assert.ok(go("glucose", 1).p.distanceTo(blood.getPointAt(1)) > 25);
  assert.ok(go("fat", 1).p.distanceTo(lymph.getPointAt(0)) > 25);
  for (const k of ["glucose", "amino", "water", "fat"] as const) {
    assert.ok(go(k, 0.33).p.distanceTo(anchor.cell.p) < 1);
    const at = go(k, 0.685),
      later = go(k, 0.94),
      path = k === "fat" ? lymph : blood;
    assert.ok(at.p.distanceTo(path.getPointAt(at.u)) < 0.001);
    assert.ok(later.p.distanceTo(path.getPointAt(later.u)) < 0.001);
    assert.ok(later.p.y < at.p.y - 22);
    const study = studyFor("gut", "villus~tunnel~~" + k, k === "water" ? "drink" : "meal", true)!;
    const frame = k === "water" ? timeline("drink", 600)[48] : f;
    for (const t of [0.33, 0.45, 0.7, 0.96, 0.33]) {
      scene.update(frame, 1, 0, "", 0, t, false, study);
      const position = scene.group.localToWorld(go(k, t).p.clone());
      assert.ok(position.distanceTo(scene.follow!) < 1e-4);
    }
  }
  scene.dispose();
});
import { wetSample } from "../../app/body/juiceStudy";
import { currentWindow, juiceScene, nearAt, passingAt, pairWindow } from "../../app/body/juiceLife";
import { gelLevel } from "../../app/body/juiceFlow";
test("A moving gastric sample separates suspended material, surface motion and actual meal input", () => {
  const scene = juiceScene();
  const passenger = scene.group.getObjectByName("passing")!;
  const pair = scene.group.children.filter((o) => o.name === "near");
  const fragment = scene.group.getObjectByName("crumb") as T.InstancedMesh;
  const centre = (i: number) => {
    const m = new T.Matrix4();
    fragment.getMatrixAt(i, m);
    return new T.Vector3().setFromMatrixPosition(m);
  };
  const f = timeline("meal", 75, false, null, "mixed")[48];
  for (const t of [0, 0.24, 0.35, 0.48, 0.74, 0.86, 1]) {
    scene.update(f, 1, 0, "", 0, t);
    assert.deepEqual(scene.follow, passingAt(t));
    assert.deepEqual(passenger.position, scene.follow);
    assert.ok(fragment.visible);
    for (const { position: p } of pair) assert.ok(p.y - gelLevel(p.x, p.z, t) > 3.1);
    for (let i = 0; i < fragment.count; i++) {
      const p = centre(i);
      assert.ok(p.y > gelLevel(p.x, p.z, t) + 1);
    }
  }
  assert.ok(passingAt(1).distanceTo(passingAt(0)) > 3 * nearAt(1).distanceTo(nearAt(0)));
  const near = nearAt(0.39);
  scene.update(f, 0, 0, "", 0, 0.39);
  const crumb = centre(42);
  scene.update(f, 0, 0, "passing", 0, 0.87);
  assert.ok(crumb.distanceTo(centre(42)) > 8);
  scene.update(f, 0, 0, "near", 0, 0.39);
  assert.deepEqual(crumb, centre(42));
  assert.ok(pair[0].position.distanceTo(near) < 2.7);
  for (const other of [timeline("drink", 600)[48], timeline("run", 60)[24]]) {
    scene.update(other, 0, 0, "", 0, 0.39);
    assert.equal(fragment.visible, false);
  }
  scene.dispose();
});
test("The gastric pair stays above the same film when the cut opens and the current reverses", () => {
  const scene = juiceScene();
  scene.group.userData.zone = "with-pair";
  const pair = scene.group.children.filter((o) => o.name === "near");
  const layer = scene.group.getObjectByName("lining") as T.Mesh<T.BufferGeometry, T.Material>;
  const wall = layer.parent!.parent!;
  const f = timeline("drink", 600)[48];
  assert.equal(pair.length, 2);
  for (const t of [0, 0.24, 0.39, 0.74, 1, 0.39]) {
    const p = nearAt(t);
    for (const cut of [0, 0.22, 0.45, 0.65, 0.91, 1, 0.45, 0]) {
      scene.update(f, 0, 0, "near", cut, t);
      const aim = scene.follow!.clone().sub(scene.group.position);
      assert.equal(layer.visible, cut > 0);
      assert.ok(Math.abs(aim.x - p.x) < 1e-6 && Math.abs(aim.z - p.z) < 1e-6);
      if (cut) assert.ok(wall.position.z > p.z + 2.9);
      for (const aspect of [0.62, 1, 1.78, 2.4]) {
        const { span, zoom } = pairWindow(cut, aspect);
        for (const cell of pair) {
          const a = cell.position;
          assert.ok(a.y - gelLevel(a.x, a.z, t) > 3.1);
          assert.ok((Math.abs(a.y - aim.y) + 3) * zoom < span / 2);
          assert.ok((Math.abs(a.x - aim.x) + 3) * zoom < (span * aspect) / 2);
        }
      }
    }
  }
  scene.dispose();
});
test("The suspended meal follows the current, clears with the stomach and stays out of a drink", () => {
  const scene = juiceScene();
  const meal = timeline("meal", 75, false, null, "mixed");
  const pieces = scene.group.children.find((o) => o.userData.suspended) as T.InstancedMesh;
  const draw = (t: number, frame = meal[48], cut = 0) => {
    scene.update(frame, 0, 0, "", cut, t);
    const sample: T.Vector3[] = [];
    const matrix = new T.Matrix4();
    for (let k = 0; k < pieces.count; k++) {
      pieces.getMatrixAt(k, matrix);
      const point = new T.Vector3().setFromMatrixPosition(matrix);
      assert.ok(point.y > gelLevel(point.x, point.z, t) + 1.45);
      sample.push(point);
    }
    return sample;
  };
  const a = draw(0),
    b = draw(1);
  assert.ok(a.length > 0);
  const dx = a.map((p, i) => b[i].x - p.x);
  const meanAt = (low: number, high: number) => {
    const changes = dx.filter((_, i) => {
      const p = a[i],
        h = p.y - gelLevel(p.x, p.z, 0);
      return h > low && h < high;
    });
    return changes.reduce((sum, v) => sum + v, 0) / changes.length;
  };
  assert.ok(meanAt(52, 86) > 2 * meanAt(0, 15));
  assert.deepEqual(draw(0, meal[48], 1), a);
  assert.ok(draw(0, meal[240]).length < a.length);
  for (const f of [timeline("drink", 750)[12], timeline("run", 60)[48]]) {
    assert.equal(draw(0.39, f).length, 0);
    assert.equal(pieces.visible, false);
  }
  assert.deepEqual(draw(1), b);
  scene.dispose();
});
test("The torn faces share an edge and stay in view as the smaller piece pulls away", () => {
  const scene = juiceScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const sample = { ...f };
  scene.group.userData.zone = "with-flake";
  const piece = scene.group.getObjectByName("flake") as T.Mesh;
  const rest = scene.group.children.find(
    (o) => o.name === "crumb" && !(o instanceof T.InstancedMesh),
  ) as T.Mesh;
  const gap = (i: number) => {
    const point = (p: T.Mesh) =>
      new T.Vector3().fromBufferAttribute(p.geometry.attributes.position, i).applyMatrix4(p.matrixWorld);
    return point(piece).distanceTo(point(rest));
  };
  const draw = (t: number) => {
    scene.update(f, 0, 0, "flake", 1, t);
    scene.group.updateMatrixWorld();
    const center = piece.getWorldPosition(new T.Vector3());
    const other = rest.getWorldPosition(new T.Vector3());
    assert.ok(center.clone().lerp(other, 0.51).distanceTo(scene.follow!) < 1e-5);
    assert.ok(scene.group.userData.tearSpan > center.distanceTo(other) + 17);
    return center;
  };
  const start = draw(0);
  const count = piece.geometry.attributes.position.count;
  for (let i = count - 3000; i < count; i += 17) assert.ok(gap(i) < 0.0001);
  const end = draw(0.85);
  assert.ok(gap(count - 20) > 8);
  assert.ok(end.distanceTo(start) > 29);
  assert.deepEqual(start, draw(0));
  assert.deepEqual(f, sample);
  scene.update(timeline("drink", 600)[48], 0, 0, "", 1, 0.3);
  assert.ok(!piece.visible && !rest.visible);
  scene.dispose();
});
test("Opening the moving mucus keeps the surface and probe on the same sample", () => {
  const path = "gastric-fluid~antrum!cutaway!juice~lining";
  const d = studyFor("stomach", path, "meal", true)!;
  const probe = studyFor("stomach", address("barrier", path), "meal", true)!;
  assert.equal(d.title, "Surface cells");
  assert.equal(probe.parent, path);
  const scene = juiceScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const wall = scene.group.getObjectByName("lining")!;
  const cap = scene.group.getObjectByName("blood")!;
  const cut = wall.parent!.parent!;
  const face = cut.children.find((o) => o.name === "gel") as T.Mesh;
  const points = face.geometry.getAttribute("position");
  const colors = face.geometry.getAttribute("color");
  const cell = scene.group.getObjectByName("passing")!;
  const tint = () => Array.from(colors.array);
  const draw = (opening: number, t: number) => {
    scene.update(f, 1, 0, "", opening, t);
    scene.group.updateMatrixWorld();
    assert.deepEqual(cell.position, passingAt(t));
    assert.ok(cell.getWorldPosition(new T.Vector3()).distanceTo(scene.follow!) < 1e-6);
    for (const part of [wall, cap, face]) assert.equal(part.visible, opening > 0);
    if (!opening) return;
    assert.ok(cut.position.z > nearAt(t).z);
    for (let j = 0; j <= 100; j += 10)
      assert.ok(Math.abs(points.getY(j) - gelLevel(points.getX(j), cut.position.z, t) - 1.42) < 1e-4);
  };
  draw(0, 0.39);
  draw(0.53, 0.39);
  draw(1, 0.39);
  const before = tint();
  draw(1, 0.78);
  assert.notDeepEqual(tint(), before);
  draw(1, 0.39);
  assert.deepEqual(tint(), before);
  draw(0, 0.39);
  scene.dispose();
});
import { entryViews } from "../../app/body/EntryViews";
test("Look inside opens working places in this experiment, including when running a comparison", () => {
  const extras = {
    run: ["hemoglobin", "ferritin", "adrenaline", "ldl", "scan"],
    meal: ["sensitivity", "acidity", "lipase", "protease", "walk"],
    drink: ["filtration"],
    heat: ["runoff"],
  } as const;
  for (const id of ids)
    for (const trial of [null, ...extras[id]])
      for (const watch of [false, true]) {
        const pair = entryViews(id, watch, trial);
        assert.equal(new Set(pair.map((x) => x.key)).size, 2);
        for (const { place, key } of pair) {
          assert.ok(place, key);
          assert.ok(available(place, id));
          assert.equal(previewId(place), key);
          assert.equal(
            studyFor(place.region, place.view, id, true)?.kind,
            place.view.split("~")[0],
            place.title,
          );
        }
      }
});
test("The brain receives oxygen in arterial blood, with no allocation to individual folds", () => {
  const baseline = timeline("run", 60),
    limited = timeline("run", 60, false, "hemoglobin"),
    iron = timeline("run", 60, false, "ferritin");
  for (const i of [0, 48, 124, 197]) {
    for (const f of [baseline[i], limited[i], iron[i]])
      assert.equal(f.brainDelivery, f.content * f.brainFlow);
    assert.ok(limited[i].brainDelivery < baseline[i].brainDelivery);
    assert.equal(iron[i].brainDelivery, baseline[i].brainDelivery);
  }
});
import { brainBarrierScene, crossingAt as brainCrossingAt, redAt } from "../../app/body/brainBarrier";
import { axisY, axisZ, lumen as capillaryRadius } from "../../app/body/cerebralWall";
test("The visible red cell stays inside the vessel and sugar passes through both membranes", () => {
  const scene = brainBarrierScene(),
    frames = timeline("meal", 75, false, null, "mixed"),
    f = frames[48];
  const g = scene.group.getObjectByName("lining") as T.Mesh;
  const first = frames[0];
  scene.update(first, 0, 0, "", 0, 0.36);
  assert.equal(first.brainUptake, 0);
  assert.equal(scene.group.getObjectByName("glucose")?.visible, false);
  const closed = (g.geometry.getAttribute("position").array as Float32Array).slice();
  const v = new T.Vector3();
  const distance = (p: T.Vector3) => Math.hypot(p.y - axisY(p.x), p.z - axisZ(p.x)) - capillaryRadius(p.x);
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    scene.update(f, 0, 0, "", 1, t);
    scene.group.updateMatrixWorld(true);
    assert.equal(scene.follow!.x, redAt(f, t));
    const cell = scene.group.children.find(
      (m) => m.name === "cells" && m.position.x === redAt(f, t),
    ) as T.Mesh;
    const p = cell.geometry.getAttribute("position");
    for (let j = 0; j < p.count; j += 3) {
      v.fromBufferAttribute(p, j).applyMatrix4(cell.matrixWorld);
      assert.ok(distance(v) < -0.13, "stay inside, including at the constriction");
    }
  }
  assert.notDeepEqual(g.geometry.getAttribute("position").array, closed);
  assert.ok(distance(brainCrossingAt(f, 0.1)) < 0);
  assert.ok(Math.abs(distance(brainCrossingAt(f, 0.36))) < 0.25);
  assert.ok(Math.abs(distance(brainCrossingAt(f, 0.63)) - 2.45) < 0.15);
  assert.ok(distance(brainCrossingAt(f, 0.83)) > 3);
  assert.ok(brainCrossingAt({ ...f, brainUptake: -1 }, 0.1).distanceTo(brainCrossingAt(f, 0.9)) < 0.001);
  assert.ok(f.brainLabel > 0 && frames[120].brainLabel > f.brainLabel);
  assert.ok(f.brainUptake > 0 && f.brainUptake < 150);
  const fasted = timeline("run", 60)[48];
  assert.equal(fasted.brainLabel, 0);
  assert.ok(fasted.brainUptake > 0 && fasted.brainOutlet < fasted.content);
  scene.update(f, 0, 0, "", 0, 0.48);
  assert.deepEqual(g.geometry.getAttribute("position").array, closed);
  scene.dispose();
});
import { pancreasReadings, juiceSignal as supplyLight } from "../../app/body/pancreasConnections";
test("A local activity change leaves fixed supply visible and allows feedback from retained fat", () => {
  const main = timeline("meal", 75, false, null, "mixed")[48],
    low = timeline("meal", 75, false, "lipase", "mixed")[48];
  const local = { ...main, lipase: main.lipase * 0.5 };
  assert.equal(supplyLight(local), supplyLight(main));
  assert.equal(entryAt(main, 1.2).enzymes, entryAt(local, 1.2).enzymes);
  // The coupled run leaves more fat behind. Secretion can then rise.
  assert.equal(low.lipase, low.lipaseSupply * 0.5);
  assert.ok(low.gutFat > main.gutFat && low.lipaseSupply > main.lipaseSupply);
  assert.ok(entryAt(low, 1.2).enzymes > entryAt(main, 1.2).enzymes);
  assert.ok(low.fatSplit < main.fatSplit);
  assert.equal(pancreasReadings("surface~pancreaticDuct~activity")?.[0], "lipaseSupply");
  assert.equal(pancreasReadings("surface~pancreaticPouch")?.[0], "bileStore");
  assert.equal(pancreasReadings("surface~pancreaticV")?.[0], "release");
});
import { liverReadings, liverAddress, liverMode } from "../../app/body/liverConnections";
test("The liver receives two inflows and sends their sum on in every experiment", () => {
  for (const name of ["meal", "run", "heat", "drink"] as const) {
    const frames = timeline(
      name,
      name === "meal" ? 75 : name === "run" ? 60 : name === "drink" ? 600 : 36,
      false,
      null,
      "mixed",
    );
    for (const f of frames) {
      assert.ok(Math.abs(f.gutFlow + f.hepaticArtery - f.hepaticOut) < 1e-8);
      assert.ok(f.hepaticOut < f.output);
    }
  }
  for (const mode of ["activity", "draining", "secreting"] as const) {
    const view = liverAddress(mode);
    assert.equal(liverMode(view), mode);
    assert.equal(
      liverReadings(view)?.[0],
      mode === "activity" ? "gutFlow" : mode === "draining" ? "hepaticOut" : "bileStore",
    );
  }
  assert.equal(liverMode("surface~caval~activity"), "draining");
  assert.equal(liverMode("surface~pancreaticPouch~activity"), "secreting");
});
test("A beat inside the heart keeps the exact route and selected vein", () => {
  const source = "surface~caval~activity";
  const route = address("caval-return", source, "cava");
  const section = studyFor("heart", address("chambers", route, "ra"), "meal")!;
  assert.equal(section.back, "Back to veins");
  const inlet = studyFor("liver", section.parent, "meal")!;
  assert.equal(inlet.target, "cava");
  assert.equal(inlet.parent, source);
  assert.equal(inlet.metrics[0], "hepaticOut");
  assert.equal(studyFor("liver", "caval-return~~unknown", "run")!.target, "");
});
import { renalReadings, renalGroup } from "../../app/body/renalConnections";
test("Kidney circulation keeps renal supply, filtration and whole-body output separate", () => {
  const f = timeline("drink", 600)[48];
  const source = "surface~renalIVC~activity";
  assert.equal(renalGroup("FJ3659", "Inferior vena cava"), "renalV");
  assert.deepEqual(renalReadings(source), ["kidneyFlow", "output", "gfr"]);
  const chamber = studyFor("kidneys", address("caval-return", source, "left"), "drink")!;
  assert.equal(chamber.back, "Back to kidneys");
  assert.equal(chamber.title, "Left renal vein");
  assert.equal(chamber.metrics[0], "kidneyFlow");
  const hepatic = studyFor("liver", address("caval-return", "draining~activity", "left"), "drink")!;
  assert.equal(hepatic.target, "");
  assert.equal(hepatic.metrics[0], "hepaticOut");
  assert.ok(f.kidneyFlow * 1000 > f.gfr && f.kidneyFlow + f.hepaticOut < f.output);
  assert.ok(Math.abs(f.reclaimed + f.urine - f.gfr) < 1e-6);
});
import { waveCenter, timeForWave, setTransit } from "../../app/body/urinaryTransit";
test("Ureter travel follows one stream and returns to the same side at the same position", () => {
  for (const side of ["left", "right"] as const) {
    for (const f of [0, 0.16, 0.5, 0.81, 1]) {
      assert.ok(Math.abs(waveCenter(timeForWave(f, side), side) - f) < 1e-6);
    }
    const from = "surface~ureter-" + side + "~activity";
    const tube = studyFor("kidneys", address("ureter", from, "lining"), "drink")!;
    assert.equal(tube.kidneySide, side);
    assert.equal(tube.back, "Back to kidneys");
    assert.equal(tube.parent, from);
    const view = address(tube.kind, tube.parent, tube.target);
    const arrival = studyFor("bladder", address("reservoir", view, side + "-inlet"), "drink")!;
    assert.equal(arrival.target, side + "-inlet");
    assert.equal(arrival.parent, view);
    assert.equal(arrival.back, "Back to ureter");
  }
  const v = new T.Vector4();
  setTransit(v, 0, 1);
  assert.equal(v.y, 0);
  setTransit(v, 12, 1);
  assert.equal(v.y, 1);
  assert.notEqual(v.z, v.w);
});
import { prepareKidneys, referenceKidney, renalIllustration } from "../../app/body/kidneyAtlas";
import { kidneyBranch } from "../../app/body/water";
test("HRA kidney sections preserve each papilla, collecting branch and real cut face", async () => {
  await prepareKidneys();
  assert.equal(renalIllustration(), false);
  const frame = timeline("drink", 600)[120];
  for (const right of [false, true]) {
    const parent = right ? "surface~kidney-right" : "surface~kidney-left";
    const section = referenceKidney(right);
    try {
      const n = right ? 10 : 11;
      const meshes = section.group.children.filter(
        (m): m is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => m instanceof T.Mesh,
      );
      const pyramids = meshes.filter((m) => m.userData.pyramid);
      const cups = meshes.filter((m) => m.name === "cups");
      assert.equal(cups.length, right ? 14 : 15);
      assert.equal(pyramids.length, n);
      const traces = cups[0].geometry.getAttribute("route");
      assert.ok(traces.count > 9000 && traces.array.every((d) => isFinite(d) && d >= 0));
      const picker = new T.Raycaster(new T.Vector3(right ? -16 : 12, 0, 120), new T.Vector3(0, 0, -1));
      section.group.updateMatrixWorld();
      section.update(frame, 0, 0, "", 0);
      assert.equal(section.pick(picker), "cortex");
      for (let i = 0; i < n; i++) {
        const id = "pyramid-" + (i + 1);
        const s = studyFor("kidneys", address("kidney", parent, id), "drink")!;
        assert.equal(s.target, id);
        assert.equal(s.scope, "Both kidneys");
        const [minor, major] = kidneyBranch(right, i);
        section.update(frame, 0.18, 0, id, 1);
        const active = cups.map((m, k) => (m.material.opacity === 1 ? k : -1)).filter((k) => k !== -1);
        assert.deepEqual(active, [minor, 10 + major, cups.length - 1]);
        assert.deepEqual(
          pyramids.filter((m) => m.material.opacity === 1).map((m) => m.name),
          [id],
        );
        const distance = pyramids[i].userData.tip as T.Vector3;
        const closest = cups.slice(0, 10).map((m) => {
          let d = Infinity;
          const v = new T.Vector3(),
            p = m.geometry.getAttribute("position");
          for (const j of m.geometry.index!.array)
            d = Math.min(d, v.fromBufferAttribute(p, j).distanceTo(distance));
          return d;
        });
        assert.equal(closest.indexOf(Math.min(...closest)), minor);
      }
      assert.equal(studyFor("kidneys", address("kidney", parent, "pyramid-" + (n + 1)), "drink")!.target, "");
      section.update(frame, 0.1, 0, "medulla", 0.58);
      assert.ok(pyramids.every((m) => m.material.opacity === 1));
      section.update(frame, 0.1, 0, "", 1);
      const ray = new T.Raycaster(
        new T.Vector3(right ? -29 : 28, right ? -21 : -10, 120),
        new T.Vector3(0, 0, -1),
      );
      assert.match(section.pick(ray) ?? "", /^pyramid-/);
    } finally {
      section.dispose();
    }
  }
});
import { filterScene, atPore, filtrationWidth } from "../../app/body/filterWall";
import { lumen as renalLumen, origin as capillaryCenter } from "../../app/body/glomerularLining";
test("water passes through the filter while moving red cells clear each other and the capillary wall", () => {
  const s = filterScene();
  const normal = timeline("drink", 600)[120],
    less = timeline("drink", 600, false, "filtration")[120];
  const blood = s.group.children.find((o) => o.name === "blood") as T.InstancedMesh;
  const thread = s.group.children.find((o) => o.userData.pore === 0) as T.Mesh;
  const cup = s.group.children.find((c) => c.name === "capsule" && !(c instanceof T.InstancedMesh)) as T.Mesh;
  const sample = (t: number) => atPore(t);
  const offset = (v: T.Vector3) => Math.hypot(v.y - capillaryCenter(v.x), v.z) - renalLumen(v.x);
  try {
    assert.ok(less.gfr < normal.gfr && less.urine > normal.urine && less.reclaimed < normal.reclaimed);
    assert.ok(filtrationWidth(normal.gfr) > filtrationWidth(less.gfr));
    assert.equal(filtrationWidth(0), 0);
    assert.ok(offset(sample(0.12)) < 0 && offset(sample(0.315)) > 0 && offset(sample(0.315)) < 1);
    assert.ok(offset(sample(0.475)) > 1 && offset(sample(0.475)) < 2.43);
    assert.ok(offset(sample(0.655)) > 2.43 && offset(sample(0.655)) < 5.55);
    assert.ok(offset(sample(0.87)) > 5.55);
    const v = new T.Vector3(),
      p = blood.geometry.getAttribute("position");
    for (let j = 0; j <= 20; j++) {
      s.update(normal, 0, 0, "", 1, j / 20);
      const spheres: T.Sphere[] = [];
      for (let i = 0; i < blood.count; i++) {
        const m = new T.Matrix4();
        blood.getMatrixAt(i, m);
        const cell = new T.Sphere(new T.Vector3().setFromMatrixPosition(m), m.getMaxScaleOnAxis());
        assert.ok(spheres.every((other) => !other.intersectsSphere(cell)));
        spheres.push(cell);
        for (let k = 0; k < p.count; k += 3) {
          v.fromBufferAttribute(p, k).applyMatrix4(m);
          assert.ok(Math.abs(v.x) <= 42 && offset(v) < 0);
        }
      }
    }
    s.update(normal, 0, 0, "", 1, 0.44);
    s.group.updateMatrixWorld();
    const hit = () => s.pick(new T.Raycaster(new T.Vector3(0, -11, 100), new T.Vector3(0, 0, -1)));
    assert.equal(hit(), "water");
    const wall = new T.Raycaster(new T.Vector3(1, -15, -4), new T.Vector3(0, -1, 0));
    assert.equal(s.pick(wall), "capsule");
    const center = sample(0.87);
    const base = new T.Raycaster(center, new T.Vector3(0, -1, 0)).intersectObject(cup, false);
    assert.ok(base.length > 0 && base[0].distance > 1);
    const shape = cup.geometry.getAttribute("position").array.slice();
    const a = thread.geometry.getAttribute("position").array.slice(),
      cells = blood.instanceMatrix.array.slice();
    s.update(less, 0, 0, "", 1, 0.44);
    assert.deepEqual(blood.instanceMatrix.array, cells);
    assert.notDeepEqual(thread.geometry.getAttribute("position").array, a);
    assert.deepEqual(cup.geometry.getAttribute("position").array, shape);
    s.update({ ...normal, gfr: 0 }, 0, 0, "", 1, 0.44);
    assert.ok(!thread.visible && cup.visible);
    s.update(normal, 0, 0, "", 0, 0.44);
    assert.equal(hit(), "feet");
    s.update(normal, 0, 0, "", 1, 0.44);
    assert.deepEqual(thread.geometry.getAttribute("position").array, a);
  } finally {
    s.dispose();
  }
});
test("the filter keeps the albumin surface inside and carries a pickable glucose to the tubule entrance", () => {
  const s = filterScene();
  const model = timeline("drink", 600)[120];
  const protein = s.group.children.find((o) => o.name === "albumin") as T.Mesh;
  const ring = s.group.children.find((o) => o.name === "glucose") as T.Mesh;
  const points = protein.geometry.getAttribute("position");
  const wall = (v: T.Vector3) => Math.hypot(v.y - capillaryCenter(v.x), v.z) - renalLumen(v.x);
  const v = new T.Vector3();
  try {
    assert.ok(points.count > 1000);
    let x = -Infinity;
    for (let i = 0; i <= 60; i++) {
      s.update(model, 0, 0, "", 1, i / 60);
      s.group.updateMatrixWorld();
      for (let j = 0; j < points.count; j += 3)
        assert.ok(wall(v.fromBufferAttribute(points, j).applyMatrix4(protein.matrixWorld)) < 0);
      assert.ok(protein.position.x > x);
      x = protein.position.x;
      assert.ok(ring.position.distanceTo(atPore(i / 60, -4)) < 1e-6);
      if (i === 0) assert.ok(wall(ring.position) < 0);
      if (i === 60) assert.ok(wall(ring.position) > 8);
    }
    const ray = () =>
      new T.Raycaster(new T.Vector3(ring.position.x, ring.position.y, 100), new T.Vector3(0, 0, -1));
    s.update(model, 0, 0, "", 1, 0.31);
    s.group.updateMatrixWorld();
    assert.equal(s.pick(ray()), "glucose");
    s.update(model, 0, 0, "", 0, 0.31);
    assert.notEqual(s.pick(ray()), "glucose");
    const filter = studyFor("kidneys", "filter-wall~nephron!kidney!filter~glucose", "drink")!;
    const first = studyFor(
      "kidneys",
      address("proximal", address(filter.kind, filter.parent, filter.target)),
      "drink",
    )!;
    assert.equal(first.parent, "filter-wall~nephron!kidney!filter~glucose");
    assert.equal(first.back, "Back to filter wall");
    assert.equal(siteTrace(filter), "filteredGlucose");
    assert.ok(filter.reading(model).includes("mg/min"));
  } finally {
    s.dispose();
  }
});
test("both filter cameras stay with their molecule through a reversible crossing", () => {
  const s = filterScene(),
    model = timeline("drink", 600)[120];
  const glucose = studyFor("kidneys", "filter-wall~nephron!kidney!filter~~glucose", "drink")!;
  const selected = studyFor("kidneys", targetAddress(glucose, "matrix"), "drink")!;
  const albumin = studyFor("kidneys", "filter-wall~nephron!kidney!filter~~albumin", "drink")!;
  assert.equal(selected.filterTrack, "glucose");
  assert.equal(selected.target, "matrix");
  assert.equal(selected.parent, albumin.parent);
  assert.equal(albumin.replay?.label(0.86), "Still in blood");
  assert.equal(selected.replay?.label(0.86), "Into the cup");
  const ring = s.group.children.find((o) => o.name === "glucose")!;
  const protein = s.group.children.find((o) => o.name === "albumin")!;
  try {
    for (const t of [0.08, 0.31, 0.48, 0.65, 0.84, 1, 0.42]) {
      s.update(model, 0, 0, selected.target, 1, t, false, selected);
      assert.ok(s.follow!.equals(ring.position));
      const saved = s.follow!.clone();
      s.update(model, 0, 0, "", 1, t, false, albumin);
      assert.ok(s.follow!.equals(protein.position));
      assert.ok(saved.equals(ring.position));
      assert.ok(saved.distanceTo(protein.position) > 1);
    }
  } finally {
    s.dispose();
  }
});
test("the cut travels along the tubule, and the loop can transfer focus without resetting the cut", async () => {
  await prepareGlomerulus();
  const view = nephronScene(),
    f = timeline("drink", 600)[48];
  const wall = (id: string) =>
    view.group.children.find((o) => o.name === id) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const width = (id: string) => {
    const g = wall(id).geometry;
    const pos = g.getAttribute("position");
    // The first radial rise marks the end of the inner arc.
    const depth = g.getAttribute("wallDepth");
    const lip = depth ? Array.from(depth.array).findIndex((value) => value > 0) - 1 : 26;
    assert.ok(lip > 0);
    return new T.Vector3()
      .fromBufferAttribute(pos, 0)
      .distanceTo(new T.Vector3().fromBufferAttribute(pos, lip));
  };
  const at = (x: number) => view.pick(new T.Raycaster(new T.Vector3(x, -29, 89), new T.Vector3(0, 0, -1)));
  try {
    view.group.updateMatrixWorld();
    view.update(f, 0, 0, "", 0);
    assert.ok(width("proximal") < 0.001 && width("duct") < 0.001);
    view.update(f, 0.25, 0, "", 0.44);
    assert.ok(width("proximal") > 5 && width("duct") < 0.001);
    view.update(f, 0.25, 0, "", 1);
    assert.ok(width("duct") > 8);
    assert.equal(at(-14), "descending");
    assert.equal(at(9), "ascending");
    const parent = address("kidney", "surface~kidney-right", "pyramid-2");
    const pieces = ["proximal", "descending", "ascending", "distal"];
    for (const id of pieces) {
      const d = studyFor("kidneys", address("nephron", parent, id), "drink")!;
      assert.equal(d.target, id);
      assert.equal(d.parent, parent);
      view.update(f, 0.1, 0, id, 1);
      assert.deepEqual(
        pieces.filter((k) => wall(k).material.opacity === 1),
        [id],
      );
      assert.ok(width("duct") > 8);
    }
    view.update(f, 0.2, 0, "tubule", 1);
    assert.ok(pieces.every((k) => wall(k).material.opacity === 1));
    const paths = view.group.children.filter((o) => o.name === "recovery") as T.Mesh[];
    assert.equal(paths.length, 5);
    for (const route of paths)
      assert.ok(route.geometry.getAttribute("position").array.every(Number.isFinite));
  } finally {
    view.dispose();
  }
});
test("Water colors the gut veins by current uptake while both branches report the same whole-intestine exchange", () => {
  const frames = timeline("drink", 600),
    gut = mealRoute("Water");
  const wet = frames[48],
    late = frames[210];
  assert.match(gut.note(frames[0]), /upstream/);
  assert.equal(gut.trace, "waterUptake");
  assert.ok(late.absorbed > wet.absorbed && late.waterUptake < wet.waterUptake * 0.02);
  assert.ok(late.bladder > wet.bladder && late.urine < wet.urine);
  assert.ok(Math.abs(wet.water + wet.intestinalWater + wet.absorbed - 600) < 0.0001);
  for (const site of ["jejunum", "ileum"] as const) {
    const r = mealRoute("Water", site);
    assert.equal(r.reading(wet), gut.reading(wet));
    assert.match(r.reading(wet), /13\.4 mL\/min across the whole intestine/);
    assert.equal(r.readings.includes("taggedPortal"), false);
    const parent = "absorption-route~" + site;
    const d = studyFor("gut", address("villus", parent) + "~~water", "drink")!;
    assert.equal(d.transfer, "water");
    assert.equal(d.parent, parent);
    assert.equal(d.back, "Back to branches");
  }
});
import { sampleShape } from "../../app/body/largeIntestine";
import { stretchAt } from "../../app/body/colonStudy";
test("The whole colon and its enlarged sample share one later clock and keep all three levels of selection", () => {
  const path = address("colon-path", "surface~large", "ascending");
  const open = address("colon", path, "fibre"),
    layer = address("flora", open, "fuel");
  const d = studyFor("gut", layer, "meal")!;
  assert.equal(d.parent, open);
  assert.equal(studyFor("gut", d.parent, "meal")!.parent, path);
  const map = studyFor("gut", path, "meal")!;
  assert.equal(map.target, "ascending");
  assert.equal(map.parent, "surface~large");
  const f = arrivals(timeline("meal", 75, false, null, "mixed"));
  for (const fast of [true, false]) {
    let last = 0;
    const parts = new Set<string>();
    for (let h = 4; h < 26.01; h += 0.1) {
      const run = colonAt(f, h, fast, true);
      const x = sampleShape(run);
      assert.ok(x.station + 0.00001 >= last && x.from >= 0 && x.to <= 1);
      if (run.filled) parts.add(stretchAt(x.station).id);
      last = x.station;
      atSample(map, run);
      assert.equal(map.target, "ascending");
    }
    assert.deepEqual([...parts], ["cecum", "ascending", "transverse", "descending", "sigmoid", "rectum"]);
  }
  const quick = sampleShape(colonAt(f, 26, true, true));
  const long = sampleShape(colonAt(f, 26, false, true));
  assert.ok(quick.fluid > long.fluid && quick.scale > long.scale);
  assert.equal(quick.station, long.station);
});
import { pocketId } from "../../app/body/airwayStudy";
import { airwayOrigin } from "../../app/body/bronchialRoutes";
test("A duct, its sac and its red cell retain the current named airway across nested views", () => {
  const origin = "activity~FJ2453";
  const tube = address("bronchiole", origin, "lower");
  const duct = address("alveoli", tube, "pocket-17-red-2");
  const sac = address("air-sac", duct, "red-2");
  for (const view of [origin, tube, duct, sac, address("hemoglobin", sac, "iron") + "~here"]) {
    assert.equal(airwayOrigin(view), "FJ2453");
  }
  const changed = address("air-entry", origin) + "~~to-FJ2458";
  assert.equal(airwayOrigin(address("bronchiole", changed)), "FJ2458");
  assert.equal(airwayOrigin(address("bronchiole", "activity~FJ90000")), "");
  assert.equal(airwayOrigin(address("air-sac", "surface")), "");
});
test("Each rim opens on the actual picked geometry with a reversible route into the representative exchange wall", () => {
  for (const arm of ["upper", "lower"] as const) {
    const d = alveolarScene(arm),
      f = { tidal: 992, breaths: 23 } as import("../../app/body/model").Frame;
    const c = ductBreath(f, 0.45),
      branch = alveolarUnit(23, 40);
    const ray = new T.Raycaster(new T.Vector3(0, 0, 1.269), new T.Vector3(0, 0, -1));
    const seen = new Set<string>();
    try {
      const rims = d.group.getObjectByName("rims") as T.Mesh;
      assert.deepEqual(
        rims.userData.openings.tiles.map((p: { site: number[] }) => p.site),
        pocketOpenings(arm === "upper" ? 0 : 73).map((p) => p.site),
      );
      const parent = address("bronchiole", "activity~FJ2458", arm);
      for (let i = 1; i <= 48; i++) {
        const target = "pocket-" + i;
        const view = address("alveoli", parent, target);
        const m = studyFor("lungs", view, "run")!;
        assert.equal(m.ductArm, arm);
        assert.equal(m.parent, parent);
        assert.equal(pocketId(m.target), i);
        assert.equal(m.targetGroup, "pockets");
        const sac = studyFor("lungs", address("air-sac", view), "run")!;
        assert.equal(sac.parent, view);
        d.update(f, 0, 0, "", 1, 0, false, { ...m, pocket: i, branch }, c);
        d.group.updateMatrixWorld(true);
        assert.equal(Math.sign(rims.parent!.scale.y), arm === "lower" ? -1 : 1);
        // Live air cues must let a tap reach the underlying wall.
        assert.equal(d.pick(ray), target);
        d.update(f, 0.03, 0, target, 1, 0, false, { ...m, pocket: i, branch }, c);
        const here: T.Mesh[] = [];
        d.group.traverse((o) => {
          if (o.name === "selected-pocket" && o.visible) here.push(o as T.Mesh);
        });
        assert.equal(here.length, 3);
        assert.ok(here.every((o) => o.userData.seed === i && o.geometry.drawRange.count > 0));
        seen.add(here[0].geometry.drawRange.start + "");
        // Once isolated, the row across this very pocket can be picked too.
        const patch = d.pick(ray)!;
        assert.equal(pocketId(patch), i);
        assert.equal(patch, target + "-red-2");
        d.update(f, 0, 0, patch, 1, 0, false, { ...m, target: patch, pocket: i, branch }, c);
        assert.equal(d.pick(ray), target);
      }
      assert.equal(seen.size, 48);
      assert.equal(pocketId("pocket-49"), 0);
      assert.equal(pocketId("pocket-08"), 0);
    } finally {
      d.dispose();
    }
  }
});
test("Air continues through the same fork from either view and each arm stays independently selectable", () => {
  const a = bronchioleScene(),
    f = timeline("run", 60)[48];
  const d = studyFor("lungs", "bronchiole~activity!FJ2458~upper", "run")!;
  assert.equal(d.targetGroup, "sacs");
  const draw = (view: boolean, phase: number, arm = "") => {
    a.update(
      f,
      0,
      0,
      arm,
      1,
      0,
      false,
      { ...d, branch: chamber(f.breaths, 40), lumen: view },
      breathAt(f, phase),
    );
    a.group.updateMatrixWorld();
  };
  const parts: T.Mesh<T.BufferGeometry, T.Material>[] = [];
  a.group.traverse((o) => {
    if (o instanceof T.Mesh) parts.push(o);
  });
  const pocket = (arm: string) => parts.find((m) => m.userData.fork === arm && !m.userData.layer)!;
  const passage = (arm: string) =>
    parts.find((m) => m.userData.fork === arm && m.userData.layer === "passage")!;
  const cross = (m: T.Mesh) => m.geometry.getAttribute("position");
  const touches = (arm: string) => {
    const side = pocket(arm).parent!;
    const p = cross(passage(arm));
    // Every point around the outlet should land on its duct's inlet,
    // irrespective of the sampling density used for the parent wall.
    const uv = passage(arm).geometry.attributes.uv;
    const local = side.matrix.clone().invert(),
      end = new T.Vector3();
    let around = 0;
    for (let i = p.count - 1; i >= 0 && uv.getX(i) === uv.getX(p.count - 1); i--) {
      end.fromBufferAttribute(p, i).applyMatrix4(local);
      assert.ok(Math.abs(end.x) < 0.00002);
      assert.ok(Math.abs(Math.hypot(end.y, end.z) - 1) < 0.00002);
      around++;
    }
    assert.ok(around >= 80);
  };
  const stream = () =>
    parts
      .filter((x) => x.visible && x.name === "stream")
      .flatMap((m) => {
        const p = cross(m);
        return Array.from({ length: p.count }, (_, i) => new T.Vector3().fromBufferAttribute(p, i)).filter(
          (v) => v.x > 64,
        );
      });
  let upper = 0,
    lower = 0;
  for (const phase of [0.09, 0.28, 0.39, 0.61, 0.92]) {
    draw(false, phase);
    for (const p of stream()) {
      if (p.y > 8) upper++;
      else if (p.y < -8) lower++;
      else assert.fail("A flow cue passed into the gap between branches");
    }
    for (const arm of ["upper", "lower"]) touches(arm);
    for (const arm of ["upper", "lower"]) {
      const y = arm === "upper" ? 26 : -26;
      assert.equal(a.pick(new T.Raycaster(new T.Vector3(70, y, 100), new T.Vector3(0, 0, -1))), arm);
    }
    // Two smaller outlets beyond each duct. Switching to the inside
    // restores the missing half of each ring without moving the fork.
    const exits = parts.filter(
      (m) => m.userData.fork && m.name === "rims" && m.parent?.parent?.name.endsWith("-duct"),
    );
    assert.equal(exits.length, 4);
    const positions = exits.map((m) => {
      const g = m.geometry;
      assert.ok(m.visible);
      assert.equal(g.drawRange.count, g.index!.count / 2);
      return a.group.matrixWorld.clone().invert().multiply(m.matrixWorld);
    });
    const pose = pocket("upper").parent!.matrix.clone();
    draw(true, phase, "upper");
    assert.deepEqual(pocket("upper").parent!.matrix, pose);
    assert.equal(pocket("upper").material.opacity, 1);
    assert.ok(pocket("lower").material.opacity < 0.2);
    assert.equal(passage("upper").visible, true);
    assert.ok(passage("lower").material.opacity > 0.38 && passage("lower").material.opacity < 0.85);
    for (const arm of ["upper", "lower"]) {
      const ofArm = parts.filter((m) => m.userData.fork === arm);
      for (const [i, m] of exits.entries()) {
        if (m.userData.fork !== arm) continue;
        const relative = a.group.matrixWorld.clone().invert().multiply(m.matrixWorld);
        assert.ok(relative.elements.every((v, j) => Math.abs(v - positions[i].elements[j]) < 1e-9));
        assert.equal(m.geometry.drawRange.count, m.geometry.index!.count);
      }
      assert.ok(ofArm.some((m) => m.name === "rims" && m.visible));
    }
    for (const arm of ["upper", "lower"]) touches(arm);
  }
  assert.ok(upper && lower);
  a.dispose();
});
import {
  cellCount,
  cellTransit,
  arrival as oxygenArrival,
  passagePhase,
  progressOfCell,
  nextCellPhase,
} from "../../app/body/oxygenCarrier";
import { bloodLoad as oxygenLoad } from "../../app/body/micro";
test("A lung protein loads from the moving sample without replacing the selected cell or its route", () => {
  const wall = address(
    "air-sac",
    address("alveoli", "bronchiole~activity~lower", "pocket-17-red-2"),
    "red-2",
  );
  const d = studyFor("lungs", address("hemoglobin", wall) + "~~here", "run")!;
  assert.equal(d.lungCell, 2);
  assert.equal(d.sample, undefined);
  const selected = studyFor("lungs", targetAddress(d, "iron"), "run")!;
  assert.equal(selected.target, "iron");
  assert.equal(selected.parent, wall);
  assert.equal(selected.sample, undefined);
  for (const back of [false, true]) {
    const endpoint = studyFor("lungs", sampleAddress(selected, back), "run")!;
    assert.equal(endpoint.lungCell, 2);
    assert.equal(endpoint.target, "iron");
    assert.equal(endpoint.sample, back ? "venous" : "arterial");
    assert.equal(variant(endpoint, "here", endpoint.target), targetAddress(d, "iron"));
  }
  const example = hemoglobinScene();
  try {
    for (const [trial, counts] of [
      [null, [2, 3, 4]],
      ["hemoglobin", [1, 2, 4]],
      ["ferritin", [2, 3, 4]],
    ] as const) {
      const f = timeline("run", 60, false, trial)[48];
      const values = [0, 0.5, 1].map((at, i) => {
        const phase = passagePhase(2, at);
        const result = lungProtein(f, 2, phase);
        assert.equal(result.content, oxygenLoad(f, false, cellTransit(2, phase)).content);
        assert.equal(result.sites, counts[i]);
        example.update(f, 0, 0, "iron", 1, 0, false, { ...selected, loadedSites: result.sites });
        const pairs =
          example.group.getObjectsByProperty("name", "oxygen").filter((m) => m.visible).length / 2;
        assert.equal(pairs, counts[i]);
        return result.saturation;
      });
      assert.equal(values[0], f.venousSaturation);
      assert.equal(values[2], f.saturation);
      assert.ok(values[0] < values[1] && values[1] < values[2]);
    }
  } finally {
    example.dispose();
  }
});

test("Selecting a passing red cell keeps the wall active and a ride follows that cell’s oxygen load", () => {
  const f = timeline("run", 60)[48],
    s = exchangeScene();
  const draw = (id: number, progress: number) => {
    const phase = passagePhase(id, progress),
      breath = sacBreath(f, phase);
    const d = studyFor("lungs", "air-sac~activity~red-" + id, "run")!;
    s.update(f, 0, breath.full, d.target, 1, undefined, undefined, { ...d, carrier: id }, breath);
    s.group.updateMatrixWorld();
    assert.equal(d.targetGroup, "cells");
    assert.ok(Math.abs(progressOfCell(id, phase) - progress) < 1e-7);
    const cell = s.group
      .getObjectByProperty("name", "cells")!
      .parent!.children.find((c) => c.userData.ride === d.target)! as T.Mesh<T.BufferGeometry, T.Material>;
    assert.ok(s.follow!.distanceTo(cell.getWorldPosition(new T.Vector3())) < 0.00001);
    assert.ok(cell.material.opacity === 1);
    const other = cell.parent!.children.find((c) => c.name === "cells" && c !== cell)! as T.Mesh<
      T.BufferGeometry,
      T.Material
    >;
    assert.ok(other.material.opacity < 0.2);
    return oxygenLoad(f, false, cellTransit(id, phase)).content;
  };
  for (let id = 1; id <= cellCount; id++) {
    assert.equal(draw(id, 0), f.venousContent);
    const m = draw(id, 0.5);
    assert.ok(m > f.venousContent && m < f.content);
    assert.ok(Math.abs(draw(id, 1) - f.content) < 1e-5);
    const final = nextCellPhase(id, passagePhase(id, 0.99), 0.03);
    assert.ok(final.finished && Math.abs(progressOfCell(id, final.phase) - 1) < 1e-6);
    assert.ok(progressOfCell(id, nextCellPhase(id, final.phase, 0.01).phase) < 0.05);
  }
  let gained = 0;
  for (let j = 0; j < 5; j++) {
    const t = oxygenArrival(f, j);
    if (t === undefined) continue;
    assert.equal(oxygenLoad(f, false, t - 1e-5).pairs, j);
    assert.equal(oxygenLoad(f, false, t + 1e-5).pairs, j + 1);
    gained++;
  }
  assert.equal(gained, oxygenLoad(f, false, 1).pairs - oxygenLoad(f, false, 0).pairs);
  assert.ok(gained > 0);
  s.dispose();
});
import { oxygenShades } from "../../app/pulse/chamberContents";
import { vesselCells } from "../../app/body/bloodSpace";
test("The cell tint follows saturation across each outlet, independently of oxygen per litre", () => {
  const f = timeline("run", 60)[48],
    low = {
      ...f,
      hemoglobin: f.hemoglobin * 0.65,
      content: f.content * 0.65,
      venousContent: f.venousContent * 0.65,
    };
  const paint = vesselCells();
  const trunk = pulmonaryOutlet();
  const view = studyFor("heart", "lung-outlet~lung-loop!chambers!trunk", "run")!;
  const pulse = heartCycle({ heartRate: 138, strokeVolume: 85, map: 99, sympathetic: 0.62 });
  const color = (sample: typeof f) => {
    trunk.update(sample, 0, 0, "", 1, 0.18, false, {
      ...view,
      pulse,
      outletView: { side: "lung-split", position: 0.5 },
    });
    const values = ["leftA", "rightA"].map((key) =>
      (
        trunk.group.getObjectByName(key) as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>
      ).material.color.getHex(),
    );
    assert.equal(values[0], values[1]);
    return values[0];
  };
  try {
    const right = color(f);
    assert.equal(color(low), right);
    assert.notEqual(color({ ...f, venousSaturation: f.saturation }), right);
    paint.stain(f, "left");
    const left = paint.paint.color.getHex();
    assert.notEqual(left, right);
    paint.stain(low, "left");
    assert.equal(paint.paint.color.getHex(), left);
    paint.stain({ ...f, saturation: f.venousSaturation }, "left");
    assert.equal(paint.paint.color.getHex(), right);
  } finally {
    paint.paint.dispose();
    trunk.dispose();
  }
});
test("Each side of a heart in Body receives the matching blood sample and the Pulse illustration stays independent", () => {
  const f = timeline("run", 60)[48],
    q = new T.Vector2();
  oxygenShades(q, f);
  const ref = q.clone();
  assert.ok(q.x < q.y && q.x > 0 && q.y < 1);
  for (const k of ["ra", "rv", "la", "lv"]) {
    const d = studyFor("heart", "chambers~~" + k, "run")!;
    const left = k[0] === "l";
    assert.deepEqual(d.metrics, [
      left ? "content" : "venousContent",
      left ? "saturation" : "venousSaturation",
      "hemoglobin",
    ]);
    assert.ok(d.reading(f).includes(String(Math.round(left ? f.content : f.venousContent)) + " mL"));
  }
  oxygenShades(q, { venousSaturation: f.venousSaturation / 2, saturation: f.saturation });
  assert.ok(q.x < ref.x && q.y === ref.y);
  oxygenShades(q, { venousSaturation: f.venousSaturation, saturation: f.venousSaturation });
  assert.equal(q.x, q.y);
  assert.equal(q.x, ref.x);
  oxygenShades(q);
  assert.deepEqual(q.toArray(), [0.21, 0.946]);
});
import { atPhase as beatValue } from "../../app/simulation/heart";
test("The atrial reading follows its own change in volume even while the ventricle fills", () => {
  for (const heartRate of [72, 138]) {
    const c = heartCycle({
      heartRate,
      strokeVolume: heartRate > 100 ? 90 : 70,
      map: 92,
      sympathetic: heartRate > 100 ? 0.8 : 0.15,
    });
    for (const id of ["la", "ra"] as const) {
      const v = c.volume[id],
        ventricle = c.volume[id === "la" ? "lv" : "rv"];
      let opposed = false;
      const seen = new Set<string>();
      for (let i = 0; i < 100; i++) {
        const t = i / 100,
          reading = localHeartReading(c, t, id);
        const change = beatValue(v, t + 0.005) - beatValue(v, t - 0.005);
        assert.equal(reading.amount, Math.round(beatValue(v, t)) + " mL");
        if (change > 0.1) assert.equal(reading.stage, "Filling");
        if (change < -0.1) assert.equal(reading.stage, "Emptying");
        seen.add(reading.stage);
        if (
          reading.stage === "Emptying" &&
          beatValue(ventricle, t + 0.005) > beatValue(ventricle, t - 0.005) + 0.1
        )
          opposed = true;
      }
      assert.ok(seen.has("Filling") && seen.has("Emptying") && opposed);
    }
  }
});
import {
  portionRing,
  followingAllowed,
  releasePhase,
  endPhase,
  portionSeconds,
  stops,
  extendedBend,
} from "../../app/body/outletPortion";
test("A portion follows the advancing pulse across the open outlet, the papilla and the next folds", () => {
  const mixed = timeline("meal", 75, false, null, "mixed"),
    water = timeline("drink", 600)[24];
  const bend = bendScene();
  const pieces = bend.group.children.find(
    (m) => m.name === "portion" && m instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const seat = crossSection(pylorusAt / crossSection(1).s);
  assert.equal(followingAllowed(entryAt(mixed[0], 0)), false);
  const rows = extendedBend(332, 66);
  for (const first of [66, 398]) {
    assert.ok(rows[first].p.distanceTo(crossSection(first === 66 ? 0 : 1).p) < 1e-6);
    for (const j of [-1, 1]) {
      assert.ok(rows[first + j].p.distanceTo(rows[first].p) < 1.2);
      assert.ok(rows[first + j].along.dot(rows[first].along) > 0.98);
    }
  }
  assert.ok(Math.abs(portionRing(releasePhase).s - pylorusAt) < 1e-6);
  assert.ok(Math.abs(portionRing(stops[1].at).s - papillaAt) < 1e-6);
  assert.ok(portionRing(endPhase).s > papillaAt + 50);
  for (const frame of [mixed[48], water]) {
    const view = studyFor("gut", "bend", frame === water ? "drink" : "meal")!;
    let prev = -1;
    for (let i = 0; i <= 100; i++) {
      const t = (i / 100) * portionSeconds,
        turn = t / squeezeSeconds;
      const a = entryAt(frame, t),
        ring = portionRing(turn);
      assert.ok(followingAllowed(a));
      assert.ok(ring.s > prev);
      if (turn >= 0.4) assert.ok(passing(ring, a).pulse > 0.999);
      if (Math.abs(ring.s - pylorusAt) < 3) assert.ok(passing(seat, a).fluid > 1);
      prev = ring.s;
    }
    for (const part of [stops[2], stops[0], stops[1], stops[0]]) {
      bend.update(frame, 0, 0, "", 1, part.at * squeezeSeconds, undefined, { ...view, followPortion: true });
      assert.ok(bend.follow!.distanceTo(portionRing(part.at).p) < 6);
      assert.equal(pieces.count > 0, frame !== water);
      assert.ok(pieces.count <= pieces.instanceMatrix.count);
    }
  }
  // Check the rendered positions at the gate as well as the timing function.
  const nearRing = (phase: number, frame = mixed[48]) => {
    bend.update(frame, 0, 0, "", 1, phase * squeezeSeconds);
    const v = new T.Vector3(),
      m = new T.Matrix4();
    let count = 0;
    for (let n = 0; n < pieces.count; n++) {
      pieces.getMatrixAt(n, m);
      v.setFromMatrixPosition(m).sub(seat.p);
      if (v.length() < 9 && Math.abs(v.dot(seat.along)) < 2) count++;
    }
    return count;
  };
  assert.equal(nearRing(0.39), 0);
  assert.ok(nearRing(0.68) > 0);
  assert.equal(nearRing(0.92), 0);
  // The tracer constrains delivery, not the opening or the fragment size.
  // Check the actual patch of fragments at the ring in both directions.
  const slow = timeline("meal", 75, false, "retention", "mixed");
  const open = (frame: (typeof mixed)[number]) => entryAt(frame, releasePhase * squeezeSeconds);
  for (const [faster, slower] of [
    [mixed[60], slow[60]],
    [slow[240], mixed[240]],
  ]) {
    const fast = open(faster),
      low = open(slower);
    assert.ok(fast.received > low.received && low.received > 0);
    assert.equal(fast.motion.gate, low.motion.gate);
    assert.equal(passing(seat, fast).inside, passing(seat, low).inside);
    assert.ok(passing(seat, fast).fluid > passing(seat, low).fluid);
    const count = nearRing(releasePhase, faster);
    assert.ok(count > nearRing(releasePhase, slower));
    assert.equal(nearRing(releasePhase, faster), count);
  }
  assert.equal(nearRing(releasePhase, slow[0]), 0);
  bend.dispose();
});
import { lookAlongBend, passageEye } from "../../app/body/insideBend";
test("The eye travels above this portion and passes the outlet during an opening", () => {
  const scene = bendScene(),
    eye = new T.Vector3(0, 0, passageEye.radius);
  const study = studyFor("gut", "bend", "meal", true)!;
  const food = timeline("meal", 75, false, null, "mixed")[48],
    water = timeline("drink", 600)[24];
  const probe = (x: number, y: number, z: number) => {
    const ray = new T.Raycaster(eye, new T.Vector3(x, y, z).normalize());
    return scene.pick(ray);
  };
  for (const f of [food, water]) {
    for (const phase of [0.12, releasePhase, releasePhase + 8.1 / pulseSpan, 1.1, stops[1].at, endPhase]) {
      const seconds = phase * squeezeSeconds,
        a = entryAt(f, seconds, true);
      const camera = lookAlongBend(a);
      assert.ok(Math.abs(camera.frame.determinant() - 1) < 1e-6);
      assert.ok(camera.eye.applyMatrix4(camera.frame).distanceTo(eye) < 0.00001);
      if (Math.abs(camera.lead.s - pylorusAt - 8.1) < 0.1) assert.ok(a.motion.gate > 0.45);
      scene.update(f, 0, 0, "", 1, seconds, false, { ...study, followPortion: true, lumen: true });
      scene.group.updateMatrixWorld(true);
      assert.equal(probe(0.01, -1, -0.07), "portion");
      // Looking up can hit the tip of a pickable villus before the fold
      // it grows from, particularly as the eye passes the ducts.
      const roof = probe(0.01, 1, -0.07) ?? "";
      assert.ok(roof === "folds" || roof === "gate" || bendIndex(roof) !== undefined, roof);
    }
  }
  scene.update(food, 0, 0, "", 0.8, 1, false, study);
  scene.group.updateMatrixWorld(true);
  assert.ok(scene.group.getObjectByName("papilla")!.parent === scene.group);
  assert.ok(scene.group.children.some((x) => x.name === "bile" && x.visible));
  scene.dispose();
});
import { bendIndex, bendGrid } from "../../app/body/villusSite";
test("A villus keeps its real attachment when the near window scrolls or the rest fades", () => {
  const scene = bendScene(),
    study = studyFor("gut", "bend~antrum!cutaway", "meal", true)!;
  const eye = new T.Vector3(0, 0, passageEye.radius);
  const ray = new T.Raycaster(eye, new T.Vector3(-0.86, 0.38, -1).normalize());
  const food = timeline("meal", 75, false, null, "mixed")[48];
  const update = (phase: number, target = "") => {
    scene.update(food, 0, 0, target, 1, phase * squeezeSeconds, false, {
      ...study,
      followPortion: true,
      lumen: true,
    });
    scene.group.updateMatrixWorld(true);
  };
  update(endPhase);
  const key = scene.pick(ray)!;
  assert.ok(bendIndex(key)! > 0);
  const leaves = scene.group
    .getObjectsByProperty("name", "folds")
    .find((x) => x instanceof T.InstancedMesh) as T.InstancedMesh;
  const hit = ray.intersectObject(leaves, false)[0];
  const m = new T.Matrix4();
  leaves.getMatrixAt(hit.instanceId!, m);
  const original = m.premultiply(leaves.matrixWorld).clone();
  const view = targetAddress(study, key);
  const selected = studyFor("gut", view, "meal", true)!;
  assert.equal(selected.targetGroup, "villi");
  assert.equal(selected.scope, "Whole intestine");
  assert.equal(targetAddress(selected, "villi"), "bend~antrum!cutaway");
  const inside = studyFor("gut", address("villus", view) + "~~glucose", "meal", true)!;
  assert.equal(inside.parent, view);
  assert.equal(inside.back, "Back to bend");
  const pinned = scene.group.getObjectByName("selected-villus")!;
  update(releasePhase, key);
  assert.equal(pinned.visible, false);
  update(endPhase, key);
  assert.equal(scene.pick(ray), key);
  assert.equal(pinned.visible, true);
  const nearby = leaves.material as T.MeshStandardMaterial;
  const contents = scene.group
    .getObjectsByProperty("name", "portion")
    .filter(
      (obj): obj is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => obj instanceof T.Mesh && obj.visible,
    );
  assert.ok(nearby.opacity < 1 && nearby.depthWrite);
  assert.ok(
    contents.some((obj) => obj.material.opacity > 0.7 && obj.material.depthWrite),
    "Keep the liquid visible behind a selection",
  );
  assert.ok(
    (pinned as T.Mesh).geometry.getAttribute("position").count >
      leaves.geometry.getAttribute("position").count,
  );
  assert.ok(pinned.matrixWorld.elements.every((v, i) => Math.abs(v - original.elements[i]) < 1e-4));
  update(endPhase);
  assert.equal(scene.pick(ray), key);
  assert.equal(pinned.visible, false);
  assert.equal(nearby.opacity, 1);
  assert.equal(nearby.color.getHex(), 0xffffff);
  for (const bad of ["leaf-71", "leaf-99999", "leaf-1234.5", "leaf-01", "leaf-10000x"])
    assert.equal(bendIndex(bad), undefined);
  scene.dispose();
});
test("The closed lower ring stays beyond both the waiting bite and the longer sip", () => {
  const view = swallowScene();
  const [bite, sip] = view.group.getObjectsByProperty("name", "bolus") as T.Mesh[];
  const { position: inlet, uv } = (view.group.getObjectByName("inlet") as T.Mesh).geometry.attributes;
  // Measure a complete circumference regardless of angular resolution.
  // The last vertex repeats the seam. The next row changes the first UV.
  let stride = 1;
  while (stride < uv.count && uv.getX(stride) === uv.getX(0)) stride++;
  assert.ok(stride > 8 && stride * 9 <= inlet.count && uv.getY(stride - 1) === 1);
  function center(i: number) {
    const q = new T.Vector3(),
      p = new T.Vector3();
    for (let j = 0; j < stride - 1; j++) q.add(p.fromBufferAttribute(inlet, stride * i + j));
    return q.multiplyScalar(1 / (stride - 1));
  }
  for (const drink of [false, true]) {
    const f = drink ? timeline("drink", 600)[0] : timeline("meal", 75)[0];
    const limits = (tick: number, late: boolean) => {
      view.update(f, 0, 0, "", 0, tick / 30, late);
      const ring = center(7),
        axis = center(8).sub(center(6)).normalize();
      const p = (drink ? sip : bite).geometry.attributes.position;
      const q = new T.Vector3();
      let far = -Infinity;
      for (let i = 0; i < p.count; i++) far = Math.max(far, q.fromBufferAttribute(p, i).sub(ring).dot(axis));
      return far;
    };
    for (let tick = 208; tick <= 255; tick += 3) assert.ok(limits(tick, true) < -2);
    assert.ok(limits(249, false) > 25);
    assert.ok(limits(309, true) > 25);
  }
  view.dispose();
});
test("The folds meet before the upper food passage opens and part after the mouthful passes", () => {
  const s = swallowScene();
  const folds = s.group.getObjectsByProperty("name", "cords") as T.Mesh[];
  assert.equal(folds.length, 2);
  const study = studyFor("stomach", "swallow~body", "meal")!;
  const frame = timeline("meal", 75)[0];
  const check = (at: number, under = false) => {
    s.update(frame, 0, 0, "", 0.9, at / 30, false, { ...study, lumen: under });
    s.group.updateMatrixWorld(true);
    const [left, right] = folds.map((f) => f.geometry.getAttribute("position"));
    let max = 0;
    for (let k = 0; k < left.count; k += 45) max = Math.max(max, right.getX(k) - left.getX(k));
    return max;
  };
  const point = new T.Vector3(0, 0, passageEye.radius);
  const look = () => s.pick(new T.Raycaster(point, new T.Vector3(0.04, 0.065, -1).normalize()));
  const start = check(7);
  assert.ok(start > 5);
  const origin = folds[0].matrixWorld.clone();
  assert.ok(check(28) < 1e-4);
  assert.equal(swallowAt(28 / 30).upper, 0);
  assert.ok(check(45) < 1e-4);
  assert.ok(swallowAt(45 / 30).upper > 0.8);
  assert.ok(folds[0].matrixWorld.elements[13] - origin.elements[13] > 7);
  assert.ok(check(42, true) < 1e-4);
  assert.equal(look(), "cords");
  assert.equal(check(84, true), start);
  assert.notEqual(look(), "cords");
  assert.equal(check(84), start);
  assert.deepEqual(folds[0].matrixWorld, origin);
  s.dispose();
});
import { firstLook, insideViews } from "../../app/body/gallery";
test("Meal examples return to the right anatomy without implying a transfer before arrival", () => {
  const meal = timeline("meal", 45, false, null, "mixed");
  for (const key of ["villus-glucose", "muscle-sugar"]) {
    const d = destinations.find((s) => sceneKey(s) === key)!;
    assert.ok(available(d, "meal"));
    assert.ok(!available(d, "drink"));
    assert.equal(activeAt(d, meal[0]), false);
    assert.equal(activeAt(d, meal[78]), true);
    const demo = studyFor(d.region, d.view, "meal", true)!;
    if (key === "villus-glucose") {
      assert.equal(demo.washAt, 0);
      assert.equal(demo.transfer, "glucose");
      const here = studyFor(d.region, referenceView(d)!, "meal", false)!;
      assert.equal(here.transfer, "glucose");
      assert.equal(here.washAt, undefined);
    } else {
      assert.equal(demo.glycogen?.muscle, true);
      assert.equal(demo.glycogen.split, false);
      assert.equal(new URL(sampleFor(d).href, "http://localhost").searchParams.get("signalFrom"), "945");
    }
  }
});
test("Step inside offers distinct views from within on every experiment clock", () => {
  assert.equal(new Set(insideViews).size, insideViews.length);
  for (const k of insideViews) {
    const matching = destinations.filter((d) => previewId(d) === k);
    assert.equal(matching.length, 1, k);
    assert.equal(matching[0].view.startsWith("#"), false, k);
  }
  for (const id of ["run", "heat", "drink", "meal"] as const) {
    const choices = findScenes("", null, id).filter((d) => insideViews.includes(previewId(d)));
    for (const k of ["kidney-loop", "chamber-tip", "lungs-air-entry", "gut-tunnel", "sinusoid-current"])
      assert.ok(
        choices.some((d) => previewId(d) === k),
        id + " " + k,
      );
    assert.equal(
      choices.some((d) => previewId(d) === "acid-release"),
      id === "meal",
    );
  }
});
test("First views have distinct addresses and searchable anatomy, separate from the current experiment", () => {
  assert.equal(new Set(firstLook).size, firstLook.length);
  for (const k of firstLook) assert.equal(destinations.filter((d) => previewId(d) === k).length, 1, k);
  assert.equal(previewId(findScenes("vocal cords", null, "run")[0]), "lungs-air-entry");
  for (const [q, key, angle] of [
    ["vocal folds", "stomach-swallow", "throat"],
    ["vocal cords", "stomach-swallow", "throat"],
    ["mitral", "heart-chambers", "in-lv-mitral"],
    ["ride food", "gut-bend", "in-bend"],
  ]) {
    const d = findScenes(q, null)[0];
    assert.equal(previewId(d), key, q);
    const sample = new URL(sampleFor(d).href, "http://localhost");
    assert.equal(readView(sample.searchParams)?.zone, angle);
    assert.equal(available(d, "run"), key !== "stomach-swallow");
  }
});
import { HEART_PARAMETERS } from "../../app/simulation/heart";
import { outflowAt, recoilPhase } from "../../app/body/arterialCycle";
import { arteryWalls } from "../../app/body/arteryWalls";
test("The systemic arteries store part of the stroke and deliver blood after the valve shuts", () => {
  for (const [heartRate, strokeVolume, map, sympathetic] of [
    [55, 61, 85, 0.12],
    [72, 70, 90, 0.15],
    [138, 90, 105, 0.68],
    [170, 105, 110, 0.9],
  ]) {
    const c = heartCycle({ heartRate, strokeVolume, map, sympathetic });
    const recoil = outflowAt(c, recoilPhase(c)!);
    assert.equal(recoil.aperture, 0);
    assert.equal(recoil.valve.flux, 0);
    assert.ok(recoil.beds.flux > 0);
    assert.equal(recoil.state, "Recoiling");
    const e = outflowAt(c, sectionAt(c, "lv", false)!.phase);
    assert.ok(e.aperture > 0.99 && e.valve.flux > e.beds.flux);
    assert.ok(e.stretch > recoil.stretch);
    assert.ok(Math.abs(c.passed.aortic[c.samples] - c.passed.systemic[c.samples]) < 0.12);
    for (let n = 1; n < c.samples; n++) {
      const stored = c.passed.aortic[n] - c.passed.systemic[n];
      const expected =
        (c.pressure.aorta[n] - c.pressure.aorta[0]) * HEART_PARAMETERS.compliance.systemicArteries;
      assert.ok(Math.abs(stored - expected) < 0.002);
    }
  }
});
test("All three artery mouths stay attached in the open and closed arch at both pressures", () => {
  const d = diorama(),
    update = arteryWalls(d);
  const key = (points: T.BufferAttribute, i: number) =>
    [points.getX(i), points.getY(i), points.getZ(i)].map((x) => x.toFixed(4)).join(",");
  for (const cut of [0, 0.62, 1])
    for (const pulse of [0, 1]) {
      update(cut, pulse);
      const main = new Set<string>(),
        join = new Map<string, Set<string>>();
      for (const e of d.group.children) {
        if (!(e instanceof T.Mesh) || !e.visible) continue;
        const pos = e.geometry.attributes.position;
        if (e.name === "arch") for (let i = 0; i < pos.count; i++) main.add(key(pos, i));
        else if (["trunk", "carotid", "arm"].includes(e.name)) {
          const ends = join.get(e.name) ?? new Set<string>();
          join.set(e.name, ends);
          if (pos.count === 53 * 25) for (let i = 0; i < 25; i++) ends.add(key(pos, i));
        }
      }
      assert.equal(join.size, 3);
      for (const [name, points] of join) {
        assert.equal(points.size, 96, name);
        for (const p of points) assert.ok(main.has(p), name + " " + p);
      }
    }
  d.dispose();
});
import { withinArch, enterAt } from "../../app/body/insideArch";
import { ports as archPorts, station as archStation, atRadius as archRadius } from "../../app/body/archPath";
test("Travel inside the arch stays inside the lining and turns smoothly to face all three openings", () => {
  const camera = new T.PerspectiveCamera(passageEye.fov, 332 / 226, 0.02, 300);
  camera.position.set(0, 0, passageEye.radius);
  camera.updateMatrixWorld();
  let last: T.Quaternion | undefined;
  for (let i = 0; i <= 1000; i++) {
    const { s, eye, frame } = withinArch(i / 1000),
      here = archStation(s);
    assert.ok(here.c.distanceTo(eye) < here.r - 3);
    assert.ok(eye.clone().applyMatrix4(frame).distanceTo(camera.position) < 1e-5);
    const q = new T.Quaternion().setFromRotationMatrix(frame);
    if (last) assert.ok(q.angleTo(last) < 0.04, "progress " + i);
    last = q;
  }
  for (const pulse of [0, 1]) {
    let left = -1;
    for (const p of archPorts) {
      const a = archStation(p.s);
      const point = archRadius(a, Math.PI / 2, a.r + a.spread * pulse);
      const pos = point
        .clone()
        .applyMatrix4(withinArch(enterAt("")).frame)
        .project(camera);
      assert.ok(pos.x > left + 0.12 && pos.x < 0.9 && Math.abs(pos.y) < 0.7 && pos.z < 1, p.id);
      left = pos.x;
      const center = point
        .clone()
        .applyMatrix4(withinArch(enterAt(p.id)).frame)
        .project(camera);
      assert.ok(Math.hypot(center.x, center.y) < 1e-4, p.id);
    }
  }
});
import { onSupplyPath, toBrainArtery, archExits } from "../../app/body/headSupplyStudy";
test("The middle outlet reaches the left carotid and the other two reach different arms", () => {
  assert.deepEqual(
    archExits.map((e) => toBrainArtery(e.id).split("~")[1]),
    ["carotidRight", "carotidLeft", "vertebralLeft"],
  );
  for (const e of archExits) {
    assert.equal(onSupplyPath(e.id, "leftArm"), e.id === "arm");
    assert.equal(onSupplyPath(e.id, "rightArm"), e.id === "trunk");
    assert.equal(onSupplyPath(e.id, "brain"), true);
    for (const x of archExits) assert.equal(onSupplyPath(e.id, x.id), e === x);
  }
  assert.equal(onSupplyPath("leftArm", "brain"), false);
  assert.equal(onSupplyPath("rightArm", "brain"), false);
  assert.equal(onSupplyPath("rear", "rightSub"), true);
  assert.equal(onSupplyPath("rear", "arm"), true);
  assert.equal(onSupplyPath("leftHead", "trunk"), false);
});
import { lungFlowAt, pulmonaryRest } from "../../app/body/pulmonaryFlow";
import { lungPath } from "../../app/body/pulmonaryStudy";
test("The valve can be closed while both lungs receive flow and blood returns to the atrium", () => {
  for (const [heartRate, strokeVolume, map, sympathetic] of [
    [55, 61, 85, 0.12],
    [72, 70, 90, 0.15],
    [138, 90, 105, 0.68],
    [170, 105, 110, 0.9],
  ]) {
    const c = heartCycle({ heartRate, strokeVolume, map, sympathetic });
    const filling = lungFlowAt(c, pulmonaryRest(c)!);
    assert.equal(filling.valve.flux, 0);
    assert.ok(filling.lungs.flux > 0 && filling.returnFlow.flux > 0);
    const fire = lungFlowAt(c, sectionAt(c, "rv", false)!.phase);
    assert.ok(fire.valve.flux > fire.lungs.flux);
    const { lungs, pulmonary, toLeft } = c.passed;
    assert.ok(Math.abs(pulmonary[c.samples] - lungs[c.samples]) < 0.15);
    assert.ok(Math.abs(toLeft[c.samples] - lungs[c.samples]) < 0.15);
    for (let i = 1; i < c.samples; i++) {
      const held = pulmonary[i] - lungs[i];
      const pressure = c.pressure.pulmonaryArtery[i] - c.pressure.pulmonaryArtery[0];
      assert.ok(Math.abs(held - pressure * HEART_PARAMETERS.compliance.pulmonaryArteries) < 0.002);
      assert.ok(Math.abs(toLeft[i] - c.passed.mitral[i] - (c.volume.la[i] - c.volume.la[0])) < 0.002);
    }
  }
});
test("A lung route preserves its own artery and both inlets into the left heart", () => {
  for (const side of ["left", "right"]) {
    assert.ok(lungPath(side, "rv") && lungPath(side, "la"));
    for (const other of ["left", "right"])
      for (const part of ["Upper", "Lower", "A"]) assert.equal(lungPath(side, other + part), side === other);
    assert.ok(lungPath(side + "Upper", "la") && !lungPath(side + "Upper", "rv"));
  }
});
import { fromAtrium } from "../../app/body/leftAtrium";
import { atrialFrame, ports as veinPorts, atrialFlow } from "../../app/body/atrialView";
test("The left atrium opens into four visible veins and moving inside keeps the viewer in blood", () => {
  const model = fromAtrium();
  const lining = model.group.getObjectByName("Atrial lining") as T.Mesh;
  for (const side of ["la-left", "la-right"] as const) {
    const { eye } = atrialFrame(side, 0.5, 1);
    for (const [i, port] of veinPorts.entries()) {
      const ray = port.origin.clone().sub(eye),
        distance = ray.length();
      const hit = new T.Raycaster(eye, ray.normalize()).intersectObject(lining, false)[0];
      assert.equal(hit.face!.materialIndex, i + 1);
      assert.ok(hit.distance > distance + 4, port.id);
    }
    for (const stretch of [0.78, 1]) {
      for (let i = 0; i <= 20; i++) {
        const { eye, look } = atrialFrame(side, i / 20, stretch);
        const inside = new T.Raycaster(eye, look).intersectObject(lining, false)[0];
        assert.ok(inside.distance > 8, side + " " + i);
        for (const d of [new T.Vector3(1, 0.035, -0.21), new T.Vector3(-0.084, -1, 0.34)]) {
          const nearest = new T.Raycaster(eye, d.normalize()).intersectObject(lining, false)[0];
          assert.ok(nearest.distance > 1.1, side + " " + i);
        }
      }
    }
  }
  model.dispose();
});
test("Atrial filling follows the balance at the pulmonary vein openings and the mitral valve", () => {
  for (const heartRate of [56, 84, 138, 172]) {
    const c = heartCycle({ heartRate, strokeVolume: 77, map: 93, sympathetic: 0.45 });
    let fills = false,
      empties = false,
      backflow = false;
    for (let i = 0; i < c.volume.la.length - 1; i++) {
      const f = atrialFlow(c, (i + 0.01) / c.samples);
      const delta = ((f.inflow.flux - f.outflow.flux) * 60) / (c.point.heartRate * c.samples);
      assert.ok(Math.abs(c.volume.la[i + 1] - c.volume.la[i] - delta) < 0.002);
      if (delta > 0 && f.outflow.flux === 0) fills = true;
      if (delta < 0 && f.inflow.flux > 0) empties = true;
      if (f.inflow.flux < 0) backflow = true;
      assert.ok(f.stretch > 0 && f.stretch <= 1);
    }
    assert.ok(fills && empties);
    if (heartRate === 84) assert.ok(backflow);
  }
});
import { pulmonaryOutlet, trunkFraction } from "../../app/body/pulmonaryOutlet";
import { trunkFrame } from "../../app/body/trunkView";
test("From above the pulmonary valve the three cusps meet, clear the outlet and meet again", () => {
  const model = pulmonaryOutlet(),
    room = model.group.getObjectByName("Pulmonary outlet")!;
  const cusps = room.children.filter((o) => o.name.startsWith("FJ")) as T.Mesh[];
  const wall = room.getObjectByName("Pulmonary lining")!;
  const view = studyFor("heart", "lung-outlet~lung-loop!chambers!trunk", "run")!;
  const f = timeline("run", 60)[48],
    c = heartCycle({ heartRate: 138, strokeVolume: 85, map: 99, sympathetic: 0.62 });
  assert.equal(cusps.length, 3);
  const center = new T.Vector3(0, 0, 0.23);
  for (const phase of [pulmonaryRest(c)!, sectionAt(c, "rv", false)!.phase, pulmonaryRest(c)!]) {
    model.update(f, 0, 0, "", 1, phase, false, {
      ...view,
      pulse: c,
      outletView: { side: "pulmonary-root", position: 0.5 },
    });
    model.group.updateMatrixWorld(true);
    const open = swing(c, "pulmonary", phase);
    assert.ok(open === 0 || open === 1);
    const hits = new Set<string>();
    for (let i = -4; i <= 4; i++)
      for (let j = -4; j <= 4; j++)
        if (i * i + j * j <= 24) {
          const ray = new T.Raycaster(center, new T.Vector3(0.066 * i, 0.066 * j, -1).normalize());
          const leaf = ray.intersectObjects(cusps, false)[0];
          assert.equal(!!leaf, !open);
          if (leaf) hits.add(leaf.object.name);
        }
    assert.equal(hits.size, open ? 0 : 3);
  }
  for (const phase of [0.05, 0.25, 0.6]) {
    const side = "lung-split";
    model.update(f, 0, 0, "", 1, phase, false, { ...view, pulse: c, outletView: { side, position: 0.5 } });
    model.group.updateMatrixWorld(true);
    const { frame } = trunkFrame(side, 0.5);
    for (const target of [new T.Vector3(-21, 23, -24), new T.Vector3(18, 26, -31)]) {
      const delta = target.applyMatrix4(frame).sub(center),
        distance = delta.length();
      const hit = new T.Raycaster(center, delta.normalize()).intersectObject(wall, false)[0];
      assert.ok(hit.distance > distance);
    }
  }
  model.dispose();
});
test("Pulmonary trunk cell offsets cross the valve and exit according to different flow totals", () => {
  const c = heartCycle({ heartRate: 100, strokeVolume: 76, map: 96, sympathetic: 0.4 });
  for (let i = 0; i < c.samples; i++) {
    const f = lungFlowAt(c, i / c.samples);
    assert.ok(Math.abs(trunkFraction(f, -f.valve.progress) - 1 / 6) < 1e-7);
    assert.ok(Math.abs(trunkFraction(f, 1 - f.lungs.progress) - 1) < 1e-7);
  }
  const at = pulmonaryRest(c)!;
  const closed = lungFlowAt(c, at),
    next = lungFlowAt(c, at + 1 / c.samples);
  assert.equal(trunkFraction(closed, -closed.valve.progress), trunkFraction(next, -closed.valve.progress));
  assert.ok(
    trunkFraction(closed, 0.8 - closed.valve.progress) < trunkFraction(next, 0.8 - closed.valve.progress),
  );
});
import { simulate as insulinExperiment } from "../../app/body/model";
import { usualSensitivity, responseDifference } from "../../app/body/InsulinResponse";
test("The two insulin views share one meal and compare changes above rest on a stable scale", () => {
  for (const recipe of ["carbs", "mixed"] as const) {
    const reduced = insulinExperiment({ id: "meal", dose: 120, trial: "sensitivity", recipe });
    const typical = usualSensitivity(reduced);
    assert.equal(reduced.trial, "sensitivity");
    assert.equal(typical.trial, null);
    assert.equal(typical.frames, reduced.reference);
    assert.equal(typical.reference, reduced.frames);
    assert.equal(typical.recipe, recipe);
    assert.equal(usualSensitivity(typical), typical);
    for (const [j, half] of reduced.frames.entries()) {
      const normal = typical.frames[j];
      assert.equal(normal.time, half.time);
      assert.ok(Math.abs(half.action - 1 - (half.insulin - 1) * 0.5) < 1e-9);
      assert.ok(Math.abs(normal.action - normal.insulin) < 1e-9);
      assert.ok(Math.max(normal.insulin, half.insulin) < 5);
    }
    assert.match(responseDifference(typical.frames[0], reduced.frames[0], "action"), /At rest/);
    assert.match(responseDifference(typical.frames[120], reduced.frames[120], "glucose"), /less sugar/);
  }
});
test("Insulin entering the liver accounts for both inlets, clearance, outflow and changing blood content", () => {
  const pair = insulinExperiment({ id: "meal", dose: 75, trial: "sensitivity", recipe: "mixed" });
  for (const frames of [pair.frames, pair.reference]) {
    assert.equal(frames[0].insulinBalance, undefined);
    const overview = studyFor("liver", "sinusoids~body", "meal")!;
    assert.deepEqual(overview.metrics, ["portalInsulin", "liverIn", "liverInsulin", "removedInsulin"]);
    assert.match(overview.reading(frames[0]), /Move forward/);
    for (const f of frames.slice(1)) {
      const b = f.insulinBalance!;
      assert.ok(b.portal > 0 && b.arterial > 0 && b.cleared > 0 && b.out > 0);
      assert.ok(Math.abs(b.seconds - 30) < 1e-5);
      assert.ok(Math.abs(b.portal + b.arterial - b.change - b.cleared - b.out) < 1e-7 * b.entering);
      assert.equal(f.removedInsulin, (100 * b.cleared) / (b.portal + b.arterial));
      assert.ok(
        Math.abs(f.liverIn * f.hepaticOut - f.portalInsulin * f.gutFlow - f.insulin * f.hepaticArtery) < 1e-7,
      );
    }
  }
  const f = pair.reference[120];
  assert.deepEqual(
    [f.portalInsulin, f.liverIn, f.liverInsulin, f.insulin].map((x) => x.toFixed(2)),
    ["8.32", "7.48", "4.16", "2.90"],
  );
  assert.equal(f.removedInsulin.toFixed(1), "44.4");
  assert.ok(Math.abs(f.removedInsulin - 100 * (1 - f.insulin / f.portalInsulin)) > 15);
  const picked = studyFor("liver", "sinusoids~body~tissue", "meal")!;
  assert.equal(picked.target, "tissue");
  assert.equal(picked.sites.find((s) => s.id === "tissue")?.trace, "removedInsulin");
  assert.match(picked.reading(f, "removedInsulin"), /44\.4%.*55\.6%/);
  assert.equal(studyFor("liver", "sinusoids~liver-cut", "meal")?.metrics[0], "portal");
});
import { simulate as captureMeal } from "../../app/body/model";
import { captureAt, captureScene } from "../../app/body/insulinCapture";
test("Receptor enters with its lipids, preserving the fluid face and shedding its coat after closure", () => {
  const d = studyFor("liver", "insulin-capture~sinusoids!body!tissue", "meal")!;
  assert.equal(d.parent, "sinusoids~body~tissue");
  assert.equal(studyFor("liver", "insulin-capture", "drink"), null);
  const s = captureScene();
  const a = captureMeal({ id: "meal", dose: 75, recipe: "mixed", trial: "sensitivity" }).frames;
  const cage = s.group.getObjectsByProperty("name", "coat") as T.InstancedMesh[];
  const count = () => cage.reduce((n, m) => n + m.count, 0);
  const outside = () => s.group.children.filter((m) => m.name === "insulin" && m.visible).length;
  const arm = s.group.getObjectByName("receptor")!;
  const position = new T.Vector3();
  let y = 1;
  for (const t of [0, 0.05, 0.176, 0.28, 0.455, 0.59, 0.65, 0.6599, 0.66, 0.74, 0.825, 0.95, 1]) {
    const { membrane: m, y: bottom } = captureAt(t);
    assert.ok(bottom <= y + 1e-5);
    y = bottom;
    assert.equal(m.opened, t < 0.66);
    if (m.opened) {
      assert.ok(Math.abs(m.cap(1).y - m.neck(0).y) < 1e-6);
      assert.ok(Math.abs(m.cap(1).r - m.neck(0).r) < 1e-6);
      assert.ok(Math.abs(m.neck(1).r - m.edge) < 1e-6);
    } else {
      assert.equal(m.edge, 0);
      assert.equal(m.cap(1).r, 0);
      assert.ok(m.cap(1).y < -4);
    }
    s.update(a[120], 0, 0, "", 0, t);
    assert.ok(Math.abs(arm.getWorldPosition(position).y - bottom - 1.78) < 1e-6);
    assert.equal(s.follow!.y, bottom + 5);
    if (t < 0.15 || t > 0.95) assert.equal(count(), 0);
    if (t >= 0.59 && t <= 0.74) assert.ok(count() > 90);
    s.group.traverse((o) => {
      if (o instanceof T.InstancedMesh) {
        assert.ok(o.count <= o.instanceMatrix.count);
        assert.ok(o.instanceMatrix.array.every(Number.isFinite));
      }
    });
  }
  const cytosol = s.group.children.find(
    (o) => o.name === "cytoplasm" && o instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const nearby = cytosol.instanceMatrix.array.slice();
  s.update(a[120], 0, 0, "cytoplasm", 1, 0.45);
  assert.notDeepEqual(nearby, cytosol.instanceMatrix.array);
  s.update(a[120], 0, 0, "", 1, 1);
  assert.deepEqual(nearby, cytosol.instanceMatrix.array);
  const loaded = outside();
  s.update(a[0], 0, 0, "receptor", 0, 1);
  assert.ok(outside() < loaded);
  assert.ok(
    (s.group.getObjectByName("insulin") as T.Mesh<T.BufferGeometry, T.Material>).material.opacity < 0.2,
  );
  s.dispose();
});
import { passageAt, sinusoidScene } from "../../app/body/crossSinusoid";
import {
  point as poreAt,
  endpoint as receptorAnchor,
  thickness as liningThickness,
} from "../../app/body/sinusoidalWall";
test("An open sinusoid distinguishes glucose export, uptake, amino acids and the hormone", async () => {
  const { cargoAt, crossingStudy, passageSteps } = await import("../../app/body/sinusoidCargo");
  const { carrierAt, soluteAt } = await import("../../app/body/hepaticCrossing");
  const f = timeline("meal", 75, false, null, "mixed");
  const inward = cargoAt("glucose", f[48]),
    out = cargoAt("glucose", f[8]),
    amino = cargoAt("amino", f[48]);
  assert.equal(cargoAt("glucose", f[0]).direction, 0);
  assert.equal(cargoAt("amino", timeline("meal", 75)[48]).direction, 0);
  assert.equal(inward.direction, 1);
  assert.equal(out.direction, -1);
  const at = (t: number, d: typeof inward) => soluteAt(t, d, passageAt);
  assert.ok(at(0.76, inward).y > carrierAt.y + 1.4);
  assert.ok(at(1, inward).y < carrierAt.y - 2.5);
  assert.ok(at(1, amino).y > carrierAt.y + 1);
  for (let j = 0; j <= 100; j++) {
    const u = j / 100;
    assert.ok(at(u, inward).distanceTo(at(1 - u, out)) < 1e-6);
    if (u >= 0.37 && u <= 0.6) assert.ok(Math.hypot(at(u, inward).x, at(u, inward).z) < 0.00001);
  }
  assert.equal(passageSteps(out).at(-1)?.name, "In blood");
  assert.equal(passageSteps(amino).at(-1)?.name, "Beside a cell");
  const scan = sinusoidScene();
  for (const [k, when] of [
    ["glucose", 0],
    ["glucose", 48],
    ["amino", 48],
    ["glucose", 8],
  ] as const) {
    const state = cargoAt(k, f[when]);
    const view = "sinusoids~portal-" + k + "~blood";
    const d = crossingStudy(view, "", state);
    assert.equal(studyFor("liver", address("sinusoid-wall", view), "meal", true)?.liverPass?.kind, k);
    assert.equal(!!d.replay, !!state.direction);
    scan.update(f[when], 0, 0, "", 1, 0.84, false, d);
    scan.group.updateMatrixWorld();
    const visible = (id: string) => scan.group.children.filter((m) => m.visible && m.name === id);
    assert.equal(visible("insulin").length, 0);
    assert.equal(visible("cargo").length, state.direction ? 1 : 0);
    assert.equal(visible("carrier").length, k === "amino" ? 0 : 1);
    if (state.direction) {
      const bead = visible("cargo")[0];
      assert.ok(bead.position.distanceTo(scan.follow!) < 1e-6);
      const ray = new T.Raycaster(bead.position.clone().add(new T.Vector3(0, 0, 3)), new T.Vector3(0, 0, -1));
      if (k === "glucose" && state.direction > 0) {
        const hit =
          ray.intersectObject(bead)[0] ??
          new T.Raycaster(
            bead.position.clone().add(new T.Vector3(0.22, 0, 3)),
            new T.Vector3(0, 0, -1),
          ).intersectObject(bead)[0];
        assert.ok(hit);
        ray.ray.origin.x = hit.point.x;
        ray.ray.origin.y = hit.point.y;
        assert.equal(scan.pick!(ray), "cargo");
      }
    }
  }
  scan.update(f[48], 0, 0, "", 1, 0.49);
  assert.ok(scan.group.getObjectByName("insulin")!.visible);
  assert.ok(!scan.group.getObjectByName("carrier")!.visible);
  scan.dispose();
});
test("One insulin trace crosses an open sieve plate and binds the liver receptor at the surface", () => {
  const d = studyFor("liver", "sinusoid-wall~sinusoids!body!blood", "meal")!;
  assert.equal(d.parent, "sinusoids~body~blood");
  assert.equal(studyFor("liver", "sinusoid-wall", "drink"), null);
  const scene = sinusoidScene(),
    frame = captureMeal({ id: "meal", dose: 75, recipe: "mixed", trial: "sensitivity" }).frames[120];
  const ray = new T.Raycaster(poreAt(0, 0, -1.1), new T.Vector3(0, -1, 0), 0, 2.9);
  const wall = scene.group.getObjectByName("lining")!;
  // Through an opening or into solid tissue less than one lip-width away.
  scene.group.updateMatrixWorld();
  assert.equal(ray.intersectObject(wall).length, 0);
  ray.ray.origin.x = 1.28;
  assert.ok(ray.intersectObject(wall).length > 0);
  for (let i = 0; i <= 100; i++) {
    const t = i / 100,
      p = passageAt(t);
    if (t > 0.365 && t < 0.61) assert.equal(Math.hypot(p.x, p.z), 0);
    if (t < 0.365) assert.ok(p.y > poreAt(p.x, 0, 0).y);
    if (t >= 0.61) assert.ok(p.y < poreAt(p.x, 0, liningThickness).y);
  }
  const m = scene.group.getObjectByName("insulin") as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  for (const t of [0, 0.27, 0.47, 0.64, 0.93, 1]) {
    scene.update(frame, 0, 0, "insulin", 1, t);
    scene.group.updateMatrixWorld();
    m.geometry.computeBoundingBox();
    const pos = m.localToWorld(m.geometry.boundingBox!.getCenter(new T.Vector3()));
    assert.ok(pos.distanceTo(passageAt(t)) < 0.002);
    assert.ok(scene.follow!.distanceTo(pos) < 0.002);
    assert.ok(m.material.opacity > 0.99);
    if (t === 1) assert.ok(pos.distanceTo(receptorAnchor()) < 3.2);
  }
  // The receptor and its four occupied sites must coincide when
  // magnification changes from the last crossing frame to binding.
  const membrane = captureScene();
  membrane.update(frame, 0, 0, "", 1, 0.18);
  membrane.group.updateMatrixWorld();
  const anchor = membrane.group.getObjectByName("receptor")!;
  const close = anchor
    .parent!.children.filter((x) => x.name === "receptor" || x.name === "insulin")
    .slice(0, 6) as T.Mesh[];
  const tip = (scene.group.getObjectsByProperty("name", "tip") as T.Mesh[]).filter(
    (x) => x.geometry.type !== "CapsuleGeometry",
  );
  const far = [...tip.slice(0, 2), m, ...tip.slice(2)];
  assert.equal(far.length, 6);
  assert.equal(close.length, 6);
  for (const [i, body] of far.entries()) {
    const peer = close[i];
    assert.equal(body.geometry.attributes.position.count, peer.geometry.attributes.position.count);
    const point = (o: T.Mesh) =>
      o.localToWorld(new T.Vector3().fromBufferAttribute(o.geometry.attributes.position, 0));
    const expected = point(peer).sub(anchor.getWorldPosition(new T.Vector3()));
    const observed = point(body).sub(far[0].getWorldPosition(new T.Vector3())).divideScalar(far[0].scale.x);
    assert.ok(observed.distanceTo(expected) < 0.002, "Binding site " + i);
  }
  membrane.dispose();
  scene.dispose();
});
test("One illustrated swallow holds lung volume while the mouthful keeps moving", () => {
  const exhale = swallowAt(0.2),
    during = swallowAt(1.3),
    after = swallowAt(2.8);
  assert.equal(exhale.breathing.label, "Exhale");
  assert.equal(after.breathing.label, "Exhale");
  assert.ok(exhale.breathing.fill > during.breathing.fill && during.breathing.fill > after.breathing.fill);
  assert.ok(during.cords > 0.999 && after.place < 240);
  for (let i = 26; i <= 61; i++) {
    const p = swallowAt(i / 30);
    assert.equal(p.breathing.label, "Paused");
    assert.equal(Math.abs(p.breathing.flow), 0);
    assert.ok(Math.abs(p.breathing.fill - during.breathing.fill) < 1e-10);
    assert.deepEqual(swallowAt(i / 30, true).breathing, p.breathing);
  }
  assert.ok(swallowAt(1.8).place > swallowAt(1).place + 30);
  assert.equal(swallowAt(4.8).breathing.label, "Inhale");
});
test("Ride behind a mouthful, stop with it and carry the same gaze through the gate", () => {
  for (const drink of [false, true]) {
    const seat = (tick: number, late = false) => {
      const q = swallowAt(tick / 30, late);
      return bolusEye(q.place, drink, q.open);
    };
    assert.deepEqual(seat(221, true).eye, seat(248, true).eye);
    assert.ok(seat(221).eye.distanceTo(seat(248).eye) > 32);
    assert.deepEqual(seat(330, true).eye, seat(330).eye);
    for (const late of [false, true]) {
      let last = seat(0, late).eye,
        dir: T.Vector3 | undefined;
      for (let i = 0; i <= 330; i++) {
        const { eye, frame } = seat(i, late);
        assert.ok(
          eye
            .clone()
            .applyMatrix4(frame)
            .distanceTo(new T.Vector3(0, 0, 0.23)) < 1e-6,
        );
        assert.ok(eye.distanceTo(last) < 11);
        const look = new T.Vector3(0, 0, -1).transformDirection(frame.clone().invert());
        if (dir) assert.ok(dir.angleTo(look) < 0.31);
        last = eye;
        dir = look;
      }
    }
  }
});
test("A thin sip briefly wraps around air at the upper gate and gathers below it", () => {
  const view = swallowScene();
  const sip = view.group.getObjectsByProperty("name", "bolus")[1] as T.Mesh;
  // Intersect only the water in anatomical coordinates, independently
  // of lighting or transparency. A camera ray can pass through the air.
  const fluid = new T.Mesh(sip.geometry, sip.material);
  const frame = timeline("drink", 600)[0];
  const see = (tick: number) => {
    const q = swallowAt(tick / 30);
    view.update(frame, 0, 0, "", 0, tick / 30);
    const { eye, frame: transform } = bolusEye(q.place, true, q.open);
    return new T.Raycaster(
      eye,
      new T.Vector3(0, 0, -1).transformDirection(transform.clone().invert()),
    ).intersectObject(fluid);
  };
  assert.ok(see(36).length > 0);
  for (const tick of [57, 58, 59, 60]) {
    assert.equal(see(tick).length, 0);
    // Rays at the centre of the upper opening encounter the inner and outer
    // margins of the water on each side. A disk or a solid plug would fail.
    for (const sign of [-1, 1]) {
      const hits = new T.Raycaster(new T.Vector3(0, 1468, -12.8), new T.Vector3(sign, 0, 0)).intersectObject(
        fluid,
      );
      assert.equal(hits.length, 2);
      assert.ok(hits[0].distance > 2 && hits[1].distance > hits[0].distance + 1);
    }
  }
  for (const tick of [69, 84, 125, 180, 210, 215, 218])
    assert.ok(see(tick).length > 0, "closed behind sip at " + tick);
  view.dispose();
});
import { cavalFrame, cavae } from "../../app/body/cavalView";
import { venousPath } from "../../app/body/rightAtrium";
test("Both systemic inlets stay open from the right atrium and the whole camera sweep stays in blood", () => {
  const model = fromAtrium(true);
  const lining = model.group.getObjectByName("Atrial lining") as T.Mesh;
  for (const stretch of [0.72, 1]) {
    for (let i = 0; i <= 20; i++) {
      const { eye, look } = cavalFrame(i / 20, stretch);
      const cast = (d: T.Vector3) => new T.Raycaster(eye, d.normalize()).intersectObject(lining, false)[0];
      assert.ok(cast(look).distance > 16);
      for (const d of [
        new T.Vector3(1, 0.035, -0.21),
        new T.Vector3(-0.084, -1, 0.34),
        new T.Vector3(0.1, 0.2, 1),
      ]) {
        assert.ok(cast(d).distance > 1.5);
      }
      if (i !== 10) continue;
      for (const [k, port] of cavae.entries()) {
        const delta = port.origin.clone().sub(eye),
          distance = delta.length();
        const hit = cast(delta);
        assert.equal(hit.face!.materialIndex, k + 1);
        assert.ok(hit.distance > distance + 7);
      }
    }
  }
  for (const upper of [true, false]) {
    const path = venousPath(upper);
    for (let j = 0; j <= 12; j++) {
      const center = path.getPoint(j / 12);
      const tangent = path.getTangent(j / 12);
      const across = tangent
          .clone()
          .cross(new T.Vector3(1, 0, 0))
          .normalize(),
        b = tangent.clone().cross(across);
      for (let i = 0; i < 12; i++) {
        const d = across
          .clone()
          .multiplyScalar(Math.cos((i * Math.PI) / 6))
          .addScaledVector(b, Math.sin((i * Math.PI) / 6));
        const hit = new T.Raycaster(center, d).intersectObject(lining, false)[0];
        assert.ok(hit.distance > (j < 8 ? 7.4 : 3.6));
      }
    }
  }
  model.dispose();
});
test("Atrial filling follows the balance at the venae cavae and the tricuspid valve", () => {
  for (const heartRate of [56, 84, 138, 172]) {
    const c = heartCycle({ heartRate, strokeVolume: 77, map: 93, sympathetic: 0.45 });
    let fills = false,
      empties = false,
      backflow = false;
    for (let i = 0; i < c.volume.ra.length - 1; i++) {
      const f = atrialFlow(c, (i + 0.01) / c.samples, true);
      const delta = ((f.inflow.flux - f.outflow.flux) * 60) / (c.point.heartRate * c.samples);
      assert.ok(Math.abs(c.volume.ra[i + 1] - c.volume.ra[i] - delta) < 0.002);
      if (delta > 0 && f.outflow.flux === 0) fills = true;
      if (delta < 0 && f.inflow.flux > 0) empties = true;
      if (f.inflow.flux < 0) backflow = true;
      assert.ok(f.stretch > 0 && f.stretch <= 1);
    }
    assert.ok(fills && empties);
    if (heartRate === 56) assert.ok(backflow);
  }
});
import { atrialStrength, atrialPeak, lateralSites } from "../../app/body/atrialMuscle";
import { rightLining } from "../../app/body/rightAtrium";
test("The crest and pectinate labels sit on distinct moving parts of the atrial surface", () => {
  const mesh = rightLining();
  const rests = mesh.pins.map((point) => point());
  for (const activation of [0, 0.5, 1]) {
    mesh.morphTargetInfluences![0] = activation;
    for (const [i, site] of lateralSites.entries()) {
      const here = mesh.pins[i]();
      assert.ok(here.distanceTo(rests[i]) >= activation * 0.18);
      for (const at of [0, 0.3, 0.7, 1]) {
        const { eye } = cavalFrame(at, activation > 0 ? 0.72 : 1, true);
        const cast = new T.Raycaster(eye, here.clone().sub(eye).normalize());
        const hit = cast.intersectObject(mesh, false)[0];
        assert.equal(hit.face!.materialIndex, i + 3, site.id + " at " + at);
      }
    }
  }
  const colors = mesh.geometry.attributes.color;
  for (const id of ["crest", "pectinate"]) {
    assert.ok(mesh.selectMuscle(id));
    const levels = Array.from({ length: colors.count }, (_, i) => colors.getW(i));
    assert.ok(
      levels.some((v) => v > 0.95) && levels.some((v) => v < 0.3) && levels.some((v) => v > 0.45 && v < 0.7),
    );
  }
  assert.equal(mesh.selectMuscle(""), false);
  for (let i = 0; i < colors.count; i++) assert.equal(colors.getW(i), 1);
  mesh.geometry.dispose();
  mesh.material.forEach((m) => m.dispose());
});
test("Atrial squeeze follows the activation of this heart rate", () => {
  const peak = [56, 72, 138, 172].map((heartRate) => {
    const c = heartCycle({ heartRate, strokeVolume: 77, map: 93, sympathetic: 0.45 });
    assert.equal(atrialStrength(c, 0.24), 0);
    const t = atrialPeak(c);
    assert.ok(atrialStrength(c, t) > 0.998);
    return t;
  });
  assert.ok(peak.every((p, i) => !i || p < peak[i - 1]));
});
import { beatTrace, rideReading } from "../../app/body/beatTrace";
test("Beat charts follow the selected chamber, vessel pressure or signed valve difference", () => {
  const c = heartCycle({ heartRate: 120, strokeVolume: 82, map: 92, sympathetic: 0.4 });
  const pressure = beatTrace(c, "chambers", "tricuspid");
  assert.ok(pressure.zero && pressure.zero > 0 && pressure.zero < 30);
  for (const p of [0.001, 0.271, 0.694, 0.946]) {
    const i = Math.floor(c.samples * p);
    assert.ok(Math.abs(pressure.at(p) - (c.pressure.ra[i] - c.pressure.rv[i])) < 0.001);
    for (const [kind, target, data] of [
      ["chambers", "lv", c.volume.lv],
      ["caval-return", "ra", c.volume.ra],
      ["lung-loop", "rv", c.pressure.pulmonaryArtery],
      ["lung-outlet", "rightA", c.pressure.pulmonaryArtery],
      ["head-supply", "aortic", c.pressure.aorta],
      ["aorta", "lv", c.pressure.aorta],
      ["vein-mouths", "rightUpper", c.volume.la],
      ["caval-mouths", "crest", c.volume.ra],
    ] as const) {
      const curve = beatTrace(c, kind, target);
      assert.equal(curve.at(i / c.samples).toFixed(3), data[i].toFixed(3));
      assert.ok(curve.height(p) >= 3.99 && curve.height(p) <= 26.01);
      assert.ok(!curve.line.includes("NaN"));
    }
  }
});
import { branchPair } from "../../app/body/arteryComparison";
test("A coronary study shows a separate finding at matched output. LDL alone leaves the channel unknown", () => {
  const record = timeline("run", 60, false, "scan");
  const { open, finding } = branchPair(record[48], "scan"),
    rest = branchPair(record[0], "scan");
  assert.equal(branchPair(record[48], "ldl").finding, undefined);
  assert.ok(finding && rest.finding);
  assert.equal(finding.output, open.output);
  assert.equal(finding.demand, open.demand);
  assert.ok(Math.abs(finding.radius ** 2 - 0.16) < 1e-9);
  assert.equal(finding.radius, rest.finding.radius);
  assert.ok(finding.met < 0.7 && open.met === 1 && rest.finding.met === 1);
  assert.equal(100 * finding.met, record[48].branchSupply);
});
import { downstreamOpening } from "../../app/simulation/coronary";
import { muscleBed } from "../../app/body/heartMuscleFlow";
import { arteriole } from "../../app/body/arteriole";
test("At equal effort the downstream bed can widen until its resistance reaches the model minimum", () => {
  const record = timeline("run", 60, false, "scan");
  const effort = branchPair(record[48], "scan"),
    rest = branchPair(record[0], "scan");
  const inlet = arteriole(),
    bed = muscleBed();
  const rim = (inlet.group.getObjectByName("arteriole") as T.Mesh).geometry.attributes.position;
  const cells = bed.group.getObjectByName("erythrocyte") as T.InstancedMesh;
  const flow = (m: typeof effort.open, t: number, phase: number) => {
    bed.pose(m, m.supply * t, phase, "");
    inlet.pose(m, m.supply * t, phase, "");
    assert.ok(Math.abs(rim.getX(0) - downstreamOpening(m)) < 1e-5);
    assert.ok(cells.count >= 100);
    return Array.from(cells.instanceMatrix.array);
  };
  assert.ok(rest.finding && effort.finding);
  assert.ok(downstreamOpening(rest.finding) > downstreamOpening(rest.open));
  assert.ok(downstreamOpening(effort.open) < 1);
  assert.equal(downstreamOpening(effort.finding), 1);
  for (const x of [rest.open, rest.finding, effort.open, effort.finding]) {
    const total = 0.04 / x.radius ** 4 + 0.96 / downstreamOpening(x) ** 4;
    assert.ok(Math.abs(x.supply - 4 / total) < 1e-10);
  }
  flow(rest.open, 0.9, 0.25);
  // The arteriole widens, but the same flow should carry cells
  // through the parallel capillaries at rest in both samples.
  const across = (m: typeof effort.open) =>
    flow(m, 0.9, 0.25).filter((_, i, arr) => i % 16 === 12 && Math.abs(arr[i]) < 3.8);
  assert.ok(across(rest.open).length > 15);
  assert.deepEqual(across(rest.open), across(rest.finding));
  const atLoad = flow(effort.finding, 0.9, 0.25);
  const width = bed.group.scale.x;
  assert.notDeepEqual(atLoad, flow(effort.open, 0.9, 0.25));
  assert.equal(bed.group.scale.x, width);
  flow(effort.open, 1, 0.79);
  assert.ok(bed.group.scale.x > width);
  assert.deepEqual(flow(effort.finding, 0.9, 0.25), atLoad);
  bed.dispose();
  inlet.dispose();
});
import { capillaryPosition } from "../../app/body/arteryComparison";
test("Each marker stays with one erythrocyte over a shared interval, including rewind and rest", () => {
  const record = timeline("run", 60, false, "scan"),
    scene = muscleBed();
  const ring = scene.group.children.find((o) => typeof o.userData.cellIndex === "number")!;
  const cells = scene.group.getObjectByName("erythrocyte") as T.InstancedMesh;
  const matrix = new T.Matrix4();
  const position = (index: number, finding: boolean, at: number) => {
    const pair = branchPair(record[index], "scan");
    const model = finding ? pair.finding! : pair.open;
    scene.pose(model, 97, 0.64, "", capillaryPosition(at, model.supply, pair.open.supply));
    assert.ok(ring.visible);
    cells.getMatrixAt(ring.userData.cellIndex, matrix);
    assert.ok(Math.abs(ring.position.x - matrix.elements[12]) < 1e-5);
    assert.ok(Math.abs(ring.position.y - matrix.elements[13]) < 1e-5);
    return ring.position.x;
  };
  const start = position(48, false, 0),
    end = position(48, false, 1);
  assert.ok(start < -4.5 && end > 4.5);
  assert.ok(Math.abs(position(48, true, 0) - start) < 1e-5);
  for (const at of [0.1, 0.4, 0.6, 1]) {
    assert.ok(Math.abs(position(0, true, at) - position(0, false, at)) < 1e-5);
    assert.ok(position(48, true, at) < position(48, false, at));
  }
  const mid = position(48, true, 0.51);
  assert.ok(position(48, true, 1) < end - 3);
  assert.equal(position(48, true, 0.51), mid);
  scene.pose(branchPair(record[0], "scan").open, 32, 0.15, "");
  assert.equal(ring.visible, false);
  scene.dispose();
});
import { stopPicture } from "../../app/body/gallery";
test("Path pictures keep sips, mouthfuls, organ sites and the whole-body comparisons distinct", () => {
  const keys = new Set(destinations.map(previewId));
  const tiles = (id: "meal" | "drink" | "run" | "heat", label: string) =>
    pathsFor(id, true)
      .find((p) => p.label === label)!
      .stops.map((s) => stopPicture(id, s));
  for (const id of ["run", "meal", "drink", "heat"] as const) {
    for (const path of pathsFor(id, true)) {
      const stops = tiles(id, path.label);
      assert.ok(stops.every((key) => keys.has(key) || /^path-[a-z0-9-]+$/.test(key)));
    }
  }
  const water = tiles("drink", "Water"),
    sugar = tiles("meal", "Carbs");
  assert.equal(sugar[2], "cutaway");
  assert.ok(!water.slice(0, 4).some((key) => sugar.includes(key)));
  assert.equal(new Set(tiles("heat", "Cooling")).size, tiles("heat", "Cooling").length);
  assert.equal(new Set(tiles("run", "Adrenaline")).size, tiles("run", "Adrenaline").length);
  assert.equal(
    new Set([tiles("run", "Oxygen")[0], tiles("drink", "ADH")[0], tiles("meal", "Insulin")[0]]).size,
    3,
  );
});
import { atArrival, receiving } from "../../app/body/receiving";
import { passageNote } from "../../app/body/swallow";
test("One mouthful, filling and digestion agree at zero without a second dose", () => {
  const meal = timeline("meal", 75, false, null, "mixed")[0],
    water = timeline("drink", 600)[0];
  const specimen = stomachScene(),
    depth = studyFor("stomach", "cutaway", "meal", true)!;
  const crumb = specimen.group.children.find((o) => o.userData.crumb === 3) as T.InstancedMesh;
  const sip = specimen.group.children.find((o) => o.userData.intake) as T.Mesh;
  const wall = (specimen.group.getObjectByName("muscle") as T.Mesh).geometry.attributes.position;
  const snapshot = (initial: typeof meal, arrival?: number) => {
    specimen.update(initial, 0, 0, "", 0.92, 0, false, { ...depth, arrival });
    const visible = Array.from(
      specimen.group.children.filter((c) => c.visible && c.name === "meal") as T.Mesh[],
    );
    const index = 109 * 72;
    return {
      lumen: new T.Vector3().fromBufferAttribute(wall, index).toArray(),
      count: crumb.count,
      stream: sip.visible,
      samples: visible.map((node) =>
        node instanceof T.InstancedMesh
          ? Array.from(node.instanceMatrix.array.slice(0, node.count * 16))
          : Array.from(node.geometry.attributes.position.array.slice(0, 117)),
      ),
    };
  };
  for (const f of [meal, water]) {
    let old = 0;
    for (let i = 0; i <= 330; i++) {
      const progress = i / 330,
        portion = atArrival(f, progress);
      const amount = gastricState(portion).amount;
      assert.ok(amount >= old && amount <= gastricState(f).amount);
      assert.ok(Math.abs(amount / receiving(progress).share - gastricState(f).amount) < 1e-7);
      old = amount;
    }
    assert.equal(atArrival(f, 1), f);
    const one = snapshot(f, 0),
      middle = snapshot(f, 0.5);
    assert.equal(middle.stream, f === water);
    if (f === meal) {
      assert.equal(one.count, 1);
      assert.ok(middle.count > one.count);
    }
    const full = snapshot(f, 1);
    assert.notDeepEqual(one.lumen, full.lumen);
    assert.equal(full.stream, false);
    assert.deepEqual(snapshot(f), full);
    assert.deepEqual(snapshot(f, 0.5), middle);
  }
  assert.match(passageNote(swallowAt(8.3, true), false), /held/);
  assert.match(passageNote(swallowAt(11), false), /rests on the folds/);
  assert.match(passageNote(swallowAt(11), true), /spread/);
  specimen.dispose();
});
import { biteState, findBite } from "../../app/body/bolus";
test("Find a bite chooses a visible cluster and favours pieces breaking apart at this moment", () => {
  for (const frames of [timeline("meal", 15), timeline("meal", 75, false, null, "mixed")]) {
    for (const frame of frames) {
      const load = gastricState(frame);
      const current = Array.from({ length: 12 }, (_, i) => biteState(load, i + 1));
      const id = findBite(load);
      if (!id) {
        assert.ok(current.every((s) => !s || s === "traces"));
      } else {
        const picked = current[id - 1];
        assert.ok(picked && picked !== "traces");
        if (current.includes("separating")) assert.equal(picked, "separating");
      }
    }
  }
  assert.equal(findBite(gastricState(timeline("drink", 600)[2])), undefined);
});
test("Bite stops follow the chosen pieces and skip changes too small to see", () => {
  const mixed = timeline("meal", 75, false, null, "mixed"),
    small = timeline("meal", 15);
  const stops = biteMoments(mixed, "bite-1");
  assert.deepEqual(
    stops.map((x) => x.name),
    ["Together", "Splitting", "Apart", "Traces"],
  );
  assert.notDeepEqual(stops, biteMoments(mixed, "bite-7"));
  assert.deepEqual(
    biteMoments(small, "bite-3").map((x) => x.name),
    ["Together", "Splitting"],
  );
  assert.deepEqual(biteMoments(mixed, "meal"), []);
  for (const run of [small, mixed])
    for (let id = 1; id <= 12; id++) {
      const stops = biteMoments(run, "bite-" + id);
      const states = run.map((f) => biteState(gastricState(f), id));
      const visible = [...new Set(states.filter(Boolean))];
      assert.deepEqual(
        stops.map((x) => states[x.at]),
        visible,
      );
      assert.ok(stops.every((s, i) => i === 0 || stops[i - 1].at < s.at));
    }
});
test("A picked bite stays on its original surfaces and follows the same squeeze in both views", () => {
  const data = timeline("meal", 75, false, null, "mixed");
  const empty = timeline("meal", 15)[240];
  assert.equal(biteState(gastricState(data[0]), 1), "together");
  assert.equal(biteState(gastricState(data[24]), 1), "separating");
  assert.equal(biteState(gastricState(data[56]), 1), "apart");
  assert.equal(biteState(gastricState(data[220]), 1), "traces");
  assert.equal(biteState(gastricState(empty), 1), undefined);
  for (const [index, g] of [stomachScene(), gastricVista()].entries()) {
    const study = studyFor("stomach", index ? "antrum~cutaway~bite-1" : "cutaway~~bite-1", "meal", true)!;
    assert.equal(study.targetGroup, "meal");
    const render = (target: string, phase = 2.112, f = data[0]) => {
      g.update(f, 0, 0, target, 1, phase, false, { ...study, followBite: 1 });
      g.group.updateMatrixWorld(true);
    };
    render("");
    const pieces = g.group.children.filter((m) => m.userData.crumb) as T.InstancedMesh[];
    const selected = g.group.children.filter((m) => m.name === "chosen-bite") as T.InstancedMesh[];
    const sample = (mesh: T.InstancedMesh, i: number) => {
      const matrix = new T.Matrix4(),
        color = new T.Color();
      mesh.getMatrixAt(i, matrix);
      mesh.getColorAt(i, color);
      return [matrix.toArray(), color.toArray()];
    };
    assert.equal(pieces.length, 19);
    const before = pieces.map((m) => sample(m, 6));
    const origin = new T.Vector3(0, index ? 2.8 : 0, index ? 157 : 356);
    assert.ok(
      pieces.some((m) => {
        const pos = new T.Vector3().fromArray(sample(m, 6)[0], 12).applyMatrix4(m.matrixWorld);
        return g.pick(new T.Raycaster(origin, pos.sub(origin).normalize())) === "bite-1";
      }),
    );
    render("bite-1");
    const view = () => selected.filter((m) => m.visible).map((m) => sample(m, 0));
    assert.deepEqual(view(), before);
    render("bite-1", 3.37);
    assert.notDeepEqual(view(), before);
    assert.deepEqual(
      view(),
      pieces.map((m) => sample(m, 6)),
    );
    render("bite-1", 3.37, empty);
    assert.equal(view().length, 0);
    render("bite-1");
    assert.deepEqual(view(), before);
    render("meal");
    assert.equal(view().length, 0);
    g.dispose();
  }
});
import { pepsinScene } from "../../app/body/pepsin";
import pepsin from "../../app/body/pepsin.json" with { type: "json" };
test("One successful pepsin encounter is separate from the amount of protein cut across a meal", () => {
  const mixed = timeline("meal", 75, false, null, "mixed")[48];
  const less = timeline("meal", 75, false, "acidity", "mixed")[48];
  const d = studyFor("stomach", "pepsin~gland!cutaway!protein~bond", "meal", true)!;
  assert.equal(d.parent, "gland~cutaway~protein");
  assert.equal(d.target, "bond");
  assert.equal(stepsOf(d).length, 4);
  assert.equal(studyFor("stomach", "pepsin", "meal", false), null);
  assert.equal(studyFor("stomach", "pepsin", "drink", true), null);
  assert.equal(
    pepsin.enzyme.reduce((n, run) => n + run.trace.length, 0),
    326,
  );
  const room = pepsinScene();
  const render = (t: number, f = mixed, active = "") => {
    room.update(f, 0, 0, active, 1, t);
    room.group.updateMatrixWorld(true);
    const parts: T.Mesh[] = [];
    room.group.traverseVisible((o) => {
      if (o instanceof T.Mesh) parts.push(o);
    });
    const ends = parts.filter((m) => m.name === "bond");
    const centers = ends.map((m) => new T.Box3().setFromObject(m).getCenter(new T.Vector3()));
    return {
      ends: centers.map((v) => v.toArray()),
      waters: parts.filter((m) => m.name === "water").map((m) => m.position.toArray()),
    };
  };
  const meet = render(0.41);
  assert.equal(meet.ends.length, 3);
  assert.equal(meet.waters.length, 3);
  assert.deepEqual(render(0.41, mixed, "water"), meet);
  assert.deepEqual(render(0.41, less, "bond"), meet);
  assert.equal(render(0.53).ends.length, 2);
  const release = render(0.94);
  assert.equal(release.ends.length, 2);
  assert.ok(release.ends[1][0] - release.ends[0][0] > 1.3);
  assert.equal(release.waters.length, 3);
  assert.ok(release.waters[0][0] < -0.7 && release.waters[2][0] > 0.7);
  assert.equal(render(0.42, timeline("meal", 75)[48]).ends.length, 0);
  assert.deepEqual(render(0.41), meet);
  room.dispose();
  assert.ok(less.intactProtein > mixed.intactProtein);
  assert.ok(mixed.stomachPeptides > less.stomachPeptides);
  for (const f of [less, mixed])
    assert.ok(Math.abs(f.intactProtein + f.stomachPeptides - f.stomachProtein) < 1e-8);
});
import { coronaryEye, mouths as origins, sinusPoint } from "../../app/body/coronaryPaths";
import { coronaryMotion } from "../../app/body/coronaryTiming";
test("Both coronary openings join the sinus without a cap, through pressure changes and the surgical cut", () => {
  const d = diorama(),
    update = arteryWalls(d);
  const key = (p: T.BufferAttribute, i: number) =>
    [p.getX(i), p.getY(i), p.getZ(i)].map((x) => x.toFixed(4)).join(",");
  for (const cut of [0, 0.53, 1])
    for (const pulse of [0, 1]) {
      update(cut, pulse);
      const wall = new Set<string>();
      for (const e of d.group.children) {
        if (e instanceof T.Mesh && e.name === "ascending" && e.visible) {
          const pos = e.geometry.attributes.position;
          for (let i = 0; i < pos.count; i++) wall.add(key(pos, i));
        }
      }
      for (const p of origins) {
        const rim = new Set<string>();
        for (const e of d.group.children) {
          if (!(e instanceof T.Mesh) || e.name !== p.id) continue;
          const pos = e.geometry.attributes.position;
          if (pos.count === 25 * 49) for (let i = 0; i < 48; i++) rim.add(key(pos, i));
        }
        assert.equal(rim.size, 96);
        for (const point of rim) assert.ok(wall.has(point), p.id + " " + point);
        const mark = sinusPoint(p.angle, p.height, pulse);
        const ray = new T.Raycaster(coronaryEye.eye, mark.clone().sub(coronaryEye.eye).normalize());
        const first = d.firstHit(ray);
        assert.equal(first?.object.name, p.id);
        assert.ok(first!.distance > mark.distanceTo(coronaryEye.eye) + 0.1);
        assert.equal(studyFor("heart", "aorta~chambers~" + p.id, "run")!.target, p.id);
      }
    }
  d.dispose();
});
test("The left coronary illustration advances faster during relaxation, even while aortic inflow is zero", () => {
  for (const [heartRate, strokeVolume, map, sympathetic] of [
    [72, 70, 90, 0.15],
    [138, 90, 105, 0.68],
  ]) {
    const c = heartCycle({ heartRate, strokeVolume, map, sympathetic });
    const eject = (c.events.aortic.opens + c.events.aortic.closes) / 2,
      relax = recoilPhase(c)!;
    const progress = (t: number, side: 0 | 1) =>
      coronaryMotion(c, side, t + 0.015) - coronaryMotion(c, side, t - 0.015);
    assert.equal(outflowAt(c, relax).valve.flux, 0);
    assert.ok(progress(relax, 0) > progress(eject, 0) * 2);
    assert.ok(progress(eject, 1) > progress(eject, 0));
    assert.ok(progress(eject, 0) > 0);
    for (const side of [0, 1] as const) {
      assert.equal(coronaryMotion(c, side, 0), 0);
      assert.equal(coronaryMotion(c, side, 1), 1);
    }
  }
});
import { flavorAt } from "../../app/body/flavorReplay";
test("The same bite gives a tongue cue before retronasal delivery. Pinching the nose removes only the nasal response", () => {
  const route = "flavor~chew!body~~pinched";
  const d = studyFor("stomach", route, "meal")!;
  assert.equal(studyFor("stomach", route, "drink"), null);
  assert.equal(d.parent, "chew~body");
  assert.equal(d.blocked, true);
  for (const site of d.sites) {
    const selected = studyFor("stomach", targetAddress(d, site.id), "meal")!;
    assert.equal(selected.target, site.id);
    assert.equal(selected.blocked, true);
    assert.equal(targetAddress(selected, site.id), route);
  }
  for (let i = 0; i <= 100; i++) {
    const a = flavorAt(i / 100),
      b = flavorAt(i / 100, true);
    assert.equal(a.taste, b.taste);
    assert.equal(a.release, b.release);
    assert.equal(b.airflow + b.roof + b.smell, 0);
  }
  assert.ok(flavorAt(0.34).taste > 0 && flavorAt(0.34).smell === 0);
  assert.ok(flavorAt(0.56).roof > 0 && flavorAt(0.56).smell === 0);
  assert.ok(flavorAt(0.77).smell > 0.9);
});
import { tasteAt } from "../../app/body/tasteSignal";
import { tasteBud, sugarPosition } from "../../app/body/tasteBud";
test("Sugar stays outside a taste cell while local ATP release separates the cell response from the nerve response", () => {
  const parent = "flavor~chew!body~tongue~pinched";
  const base = address("taste-bud", parent),
    view = base + "~~held";
  const held = studyFor("stomach", view, "meal")!;
  assert.equal(studyFor("stomach", view, "drink"), null);
  assert.equal(held.parent, parent);
  assert.equal(held.blocked, true);
  for (const site of held.sites) {
    const selected = studyFor("stomach", targetAddress(held, site.id), "meal")!;
    assert.equal(selected.parent, parent);
    assert.equal(selected.target, site.id);
    assert.equal(targetAddress(selected, site.id), view);
  }
  for (let i = 0; i <= 100; i++) {
    const t = i * 0.01,
      a = tasteAt(t),
      b = tasteAt(t, true);
    assert.deepEqual([a.contact, a.receptor, a.cell], [b.contact, b.receptor, b.cell]);
    assert.equal(b.atp + b.nerve, 0);
    assert.ok(a.cell >= a.atp && a.atp >= a.nerve);
    for (let j = 0; j < 3; j++) assert.ok(sugarPosition(j, t).y > 28.4);
  }
  assert.equal(tasteAt(0.845).nerve, 1);
  assert.ok(tasteAt(0.44, true).cell > 0);
  const bud = tasteBud(),
    f = timeline("meal", 75)[48];
  const update = (at: number, off = false, open = 1) => {
    bud.update(f, 0, 0, "", open, at, false, off ? held : studyFor("stomach", base, "meal")!);
    bud.group.updateMatrixWorld();
  };
  update(0.61);
  const channel = bud.group.children.find((c) => c.userData.messenger) as T.InstancedMesh;
  const fiber = bud.group.children.find((c) => c.userData.signal)!;
  assert.ok(channel.count > 1);
  const ray = new T.Raycaster(new T.Vector3(-1.8, 0, 100), new T.Vector3(0, 0, -1));
  assert.equal(bud.pick(ray), "sweet");
  update(0.61, true);
  assert.equal(channel.count, 0);
  update(0.845);
  assert.ok(fiber.userData.signal.value > 0 && fiber.userData.signal.value < 1);
  update(0.845, true, 0);
  assert.equal(fiber.userData.signal.value, -1);
  assert.equal(bud.pick(ray), "pore");
  bud.dispose();
});
import { smellCells } from "../../app/body/olfaction";
import { olfactionAt } from "../../app/body/olfactionSignal";
import { odorCell } from "../../app/body/olfactoryFibers";
import { aromaPath, thread } from "../../app/body/olfactoryCilia";
test("One aroma stops at a cilium while a signal continues up an axon. Interrupting delivery only quiets the smell cue", () => {
  const normal = studyFor("stomach", "smell-cells", "meal")!,
    parent = "flavor~chew!body~smell~pinched";
  const view = address("smell-cells", parent),
    stopped = studyFor("stomach", view, "meal")!;
  assert.equal(studyFor("stomach", view, "drink"), null);
  assert.equal(stopped.blocked, true);
  assert.equal(normal.blocked, false);
  for (const s of stopped.sites) {
    const selected = studyFor("stomach", targetAddress(stopped, s.id), "meal")!;
    assert.equal(selected.target, s.id);
    assert.equal(selected.parent, parent);
    assert.equal(targetAddress(selected, s.id), view);
  }
  for (let i = 0; i <= 100; i++) {
    const t = i * 0.01,
      a = olfactionAt(t),
      b = olfactionAt(t, true);
    assert.equal(a.breath.taste, b.breath.taste);
    assert.equal(b.binding + b.response + b.breath.roof, 0);
    assert.equal(b.signal, -1);
    assert.ok(aromaPath(0, t).y < -20);
    if (a.signal > 0) assert.ok(a.response > 0);
  }
  const contact = aromaPath(0, 0.62);
  assert.ok(contact.distanceTo(thread(0, 0).getPointAt(0.512)) < 0.51);
  assert.ok(contact.equals(aromaPath(0, 0.92)));
  const scene = smellCells(),
    f = timeline("meal", 75)[48];
  const render = (off = false, open = 1) => {
    scene.update(f, 0, 0, "", open, 0.78, false, off ? stopped : normal);
    scene.group.updateMatrixWorld();
  };
  render();
  const arriving = scene.group.children.find((m) => m.userData.arrival) as T.InstancedMesh;
  const pulse = scene.group.children.find((m) => m.userData.signal)!;
  const cell = odorCell(0, 0.63);
  const ray = new T.Raycaster(new T.Vector3(cell.x, cell.y, 95), new T.Vector3(0, 0, -1));
  assert.equal(scene.pick(ray), "soma");
  assert.ok(arriving.count > 0 && pulse.userData.signal.value > 0);
  render(true);
  assert.equal(arriving.count, 0);
  assert.equal(pulse.userData.signal.value, -1);
  assert.equal(scene.pick(ray), "soma");
  render(false, 0);
  assert.equal(scene.pick(ray), "support");
  assert.ok(arriving.count > 0 && pulse.userData.signal.value > 0);
  scene.dispose();
});
import { sameBite } from "../../app/body/depth";
import { viewedAt } from "../../app/body/activityAreas";
test("Taste and smell belong to a bite, pepsin needs meal protein, and existing numbered protein bookmarks stay in place", () => {
  const pinched = studyFor("stomach", "flavor~chew!body~tongue~pinched", "meal");
  const bud = studyFor("stomach", sameBite(pinched, "taste-bud"), "meal")!;
  const nose = studyFor("stomach", sameBite(bud, "smell-cells"), "meal")!;
  assert.equal(bud.blocked, false);
  assert.equal(nose.blocked, true);
  assert.equal(sameBite(nose, "flavor~chew!body"), "flavor~chew!body~smell~pinched");
  const key = (q: string, mixed: boolean) => findScenes(q, null, "meal", mixed).map(sceneKey);
  assert.ok(key("taste bud", false).includes("taste-bud"));
  assert.ok(key("olfactory", false).includes("smell-cells"));
  assert.ok(key("flavour", true).includes("flavor"));
  assert.ok(!key("pepsin", false).includes("pepsin"));
  assert.ok(key("pepsin", true).includes("pepsin"));
  assert.equal(viewedAt("smell-cells"), "Nose");
  assert.equal(viewedAt("taste-bud"), "Tongue");
  const old = readPath("meal", true, "Protein.3")!,
    cut = readPath("meal", true, "Protein.pepsin")!;
  assert.equal(old.path.stops[old.index].view, "antrum~cutaway");
  assert.equal(cut.path.stops[cut.index].metric, "stomachPeptides");
  assert.equal(readPath("meal", false, "Protein.pepsin"), undefined);
  assert.equal(readPath("meal", true, "Carbs.pepsin"), undefined);
  for (const d of destinations) {
    if (!available(d, "meal", true) || available(d, "meal", false)) continue;
    const mixed = studyFor(d.region, d.view, "meal", true);
    const carbs = studyFor(d.region, d.view, "meal", false);
    assert.ok(mixed);
    // A bookmarked crossing sits on top of a valid intestinal view. In a
    // different meal only that parent survives, with its own absorption reading.
    if (d.preset === "packet") {
      assert.equal(mixed.transfer, "fat");
      assert.equal(carbs?.kind, "tunnel");
      assert.equal(carbs?.transfer, undefined);
      assert.equal(carbs?.target, "uptake");
      assert.ok(carbs?.metrics.includes("absorption"));
    } else assert.equal(carbs, null);
  }
});
test("A flavor route carries one breath comparison across the two working tissues", () => {
  for (const mixed of [true, false]) {
    const first = readPath("meal", mixed, "Flavor.2")!;
    assert.equal(first.path.stops.length, 4);
    assert.deepEqual(
      first.path.stops.map((s) => s.view.split("~")[0]),
      ["chew", "flavor", "taste-bud", "smell-cells"],
    );
    const tongue = studyFor(
      "stomach",
      sameBite(studyFor("stomach", "flavor~chew!body~~pinched", "meal"), "taste-bud"),
      "meal",
    )!;
    assert.equal(tongue.blocked, false);
    const next = sameBite(tongue, "smell-cells");
    assert.equal(studyFor("stomach", next, "meal")?.blocked, true);
    assert.equal(onPath(first, "stomach", next, false)?.index, 3);
    assert.equal(pathSelection("meal", mixed, "stomach", next, "Carbs", false).path, first.path);
  }
  assert.equal(readPath("drink", false, "Flavor.2"), undefined);
});
import { legTimes, plantarPath, soleSignal, calfBlock } from "../../app/body/plantarSignal";
import { nerveGeometry, prepareNerves, frameNerves } from "../../app/body/nerveGeometry";
import { nerveSites, wires } from "../../app/body/nerveStudy";
import nerveTracks from "../../app/body/nerveTracks.json";
test("Nerve paths retain exact branch joins on both sides and carry a signal only on the chosen track", async () => {
  const actual: Record<string, number[][]> = nerveTracks;
  assert.deepEqual(Object.keys(wires).sort(), Object.keys(actual).sort());
  assert.equal(Object.values(actual).flat().length, 798);
  assert.ok(nerveSites.every((s) => s.note && !s.note.includes("undefined")));
  await prepareNerves();
  for (const [id, branch] of Object.entries(actual)) {
    const g = nerveGeometry(id),
      p = g.getAttribute("position");
    assert.ok(p.count > 8 && Array.from(p.array).every(Number.isFinite), id);
    assert.ok(g.getIndex()!.count > 0);
    const site = frameNerves("nerve-on-" + id, "left");
    assert.ok(site.h > 0);
    for (const path of branch)
      for (let i = 0; i < path.length; i += 10) {
        assert.ok(
          site.center.distanceTo(new T.Vector3().fromArray(path, i).multiplyScalar(0.1)) < site.h / 2,
          id,
        );
      }
    g.dispose();
  }
  for (const foot of ["left", "right"] as const) {
    const parts = plantarPath.map((p) => actual[foot + "-" + p][0]);
    for (let i = 1; i < parts.length; i++)
      assert.deepEqual(parts[i - 1].slice(0, 3), parts[i].slice(-10, -7));
    for (const [i, k] of plantarPath.entries()) {
      const g = nerveGeometry(foot + "-" + k);
      const timing = Array.from(g.getAttribute("arrival").array).filter((t) => t >= 0);
      assert.ok(Math.abs(timing[0] - legTimes[i + 1]) < 1e-6);
      assert.ok(Math.abs(timing.at(-1)! - legTimes[i]) < 1e-6);
      assert.ok(timing.every((t, j) => !j || t <= timing[j - 1]));
      g.dispose();
    }
    assert.deepEqual(soleSignal(0.235, foot, false), soleSignal(0.235, foot, true));
    assert.equal(soleSignal(0.47, foot, false).branch, foot + "-sciatic-nerve");
    assert.equal(soleSignal(0.88, foot, true).at, calfBlock);
    assert.equal(soleSignal(0.88, foot, true).branch, foot + "-tibial-nerve");
    const map = studyFor("brain", "nerves~body~~" + foot + "-held", "drink")!;
    const next = studyFor("brain", targetAddress(map, "right-median-nerve"), "drink")!;
    assert.equal(next.foot, foot);
    assert.equal(next.blocked, true);
    assert.equal(next.target, "right-median-nerve");
    assert.equal(next.parent, "body");
  }
});
import { dorsalPath, toeArea, firstRelay } from "../../app/body/ascendingTouch";
import { ascent } from "../../app/body/plantarSignal";
import { plantarRoot } from "../../app/body/nerveGeometry";
test("The toe route meets its own sciatic endpoint, climbs on the near side and crosses before the thalamus", async () => {
  await prepareNerves();
  for (const foot of ["left", "right"] as const) {
    const s = foot === "left" ? 1 : -1;
    const roots = plantarRoot(s);
    const knot = nerveTracks[foot === "left" ? "left-sciatic-nerve" : "right-sciatic-nerve"][0];
    assert.ok(roots[0].distanceTo(new T.Vector3().fromArray(knot).multiplyScalar(0.1)) < 0.0001);
    assert.ok(roots[0].distanceTo(roots[1]) < 6);
    const ascending = dorsalPath(s, roots[roots.length - 1]);
    for (const p of [...roots, ...ascending]) assert.ok(s * (p.x + 0.7) > 0);
    assert.deepEqual(ascending.at(-1), firstRelay(s));
    assert.ok(s * (toeArea(s).x + 0.7) < 0);
    assert.equal(soleSignal(ascent.medulla, foot, false).crossed, false);
    assert.equal(soleSignal(ascent.crossed, foot, false).crossed, true);
    assert.equal(soleSignal(ascent.relay, foot, false).cortex, undefined);
    assert.equal(soleSignal(0.988, foot, false).cortex, s === 1 ? "right" : "left");
    for (const t of Object.values(ascent))
      assert.equal(soleSignal(t, foot, true).branch, foot + "-tibial-nerve");
  }
});
import { axonAt, axonMoments } from "../../app/body/axonSignal";
import { axonScene } from "../../app/body/axon";
import { pack as packBundles } from "../../app/body/nerveBundle";
test("A quiet middle node leaves the first node intact but removes the downstream signal", () => {
  const marker = studyFor("brain", "axon~nerves!body!right-tibial-nerve!right-held~node", "meal")!;
  assert.equal(marker.blocked, true);
  const next = studyFor("brain", targetAddress(marker, "gates"), "meal")!;
  assert.equal(next.parent, marker.parent);
  const outer = studyFor("brain", next.parent, "meal")!;
  assert.equal(outer.foot, "right");
  assert.equal(outer.blocked, true);
  assert.equal(outer.target, "right-tibial-nerve");
  for (let j = 0; j <= 100; j++) {
    const u = axonAt(j / 100, false),
      held = axonAt(j / 100, true);
    assert.deepEqual(u.nodes[0], held.nodes[0]);
    for (const node of held.nodes.slice(1)) {
      assert.equal(node.gate, 0);
      assert.equal(node.reached, false);
      assert.equal(node.fired, 0);
    }
    assert.ok(held.crest < 0);
    assert.ok(!held.beyond);
  }
  assert.ok(axonAt(0.52, false).nodes[1].gate > 0.96);
  assert.ok(axonAt(0.814, false).nodes[2].fired > 0.53);
  assert.equal(axonAt(0.52, true).lost, 1);
  assert.ok(axonAt(0.979, false).beyond);
  assert.equal(axonMoments(true).length, axonMoments(false).length);
  const groups = packBundles(1.268, { y: 0.05, z: 0.72, r: 0.466 }, 0.427, 0.123, 22);
  assert.ok(groups.length >= 8);
  for (const [i, a] of groups.entries()) {
    assert.ok(Math.hypot(a.y, a.z) + a.r <= 1.268);
    for (const b of groups.slice(0, i)) assert.ok(Math.hypot(a.y - b.y, a.z - b.z) > a.r + b.r);
  }
  const scene = axonScene();
  const run = (zone: string, t: number, opening: number) => {
    scene.group.userData.zone = zone;
    scene.update({} as Parameters<typeof scene.update>[0], 0, 0, "", opening, t, false, next);
    scene.group.updateMatrixWorld(true);
  };
  run("axon", 0.4, 0);
  const ray = new T.Raycaster(new T.Vector3(0, 0.1, 5), new T.Vector3(0, 0, -1));
  assert.equal(scene.pick(ray), "outer");
  run("axon-node", 0.54, 1);
  const inside = scene.pick(ray);
  assert.ok(inside && ["axon", "node", "gates"].includes(inside));
  assert.equal(scene.group.getObjectByName("outer")!.visible, false);
  run("axon", 0.4, 0);
  assert.equal(scene.pick(ray), "outer");
  scene.dispose();
});
import { nerveVisit } from "../../app/body/depth";
test("Local nerve activities preserve foot, selected branch and the interrupted path", () => {
  const n = studyFor("brain", "nerves~body~right-tibial-nerve~right-held", "meal")!;
  const next = nerveVisit(n, "axon~nerves!body!left-tibial-nerve");
  const detail = studyFor("brain", next, "meal")!;
  assert.equal(detail.blocked, true);
  assert.equal(nerveVisit(detail, "nerves~body"), "nerves~body~right-tibial-nerve~right-held");
  assert.equal(nerveVisit(n, "touch"), "touch");
  for (const q of ["myelin", "big toe"]) {
    const hits = findScenes(q, null, "run");
    assert.ok(hits.some((d) => nearOrgan(d, "muscle") && nearOrgan(d, "brain", "nerves")));
  }
});
import { closestNerve } from "../../app/body/nerveGeometry";
test("A click between sampled rings picks the nearer displayed nerve and respects the side mask", () => {
  const camera = new T.PerspectiveCamera(37, 1, 0.1, 5500);
  camera.position.set(0, 0, 4000);
  camera.updateMatrixWorld();
  const line = (name: string, x: number, scale: number) => {
    const g = new T.BufferGeometry();
    g.userData.strands = [{ pts: [new T.Vector3(x, -65, 0), new T.Vector3(x, 65, 0)], radius: [0.5, 0.5] }];
    const m = new T.Mesh(g, new T.ShaderMaterial({ uniforms: { enlarge: { value: scale } } }));
    m.name = name;
    return m;
  };
  const paths = [line("side branch", 28, 0.48), line("active", 38, 1.05)];
  const pick = (x: number, side = 0) => {
    const ray = new T.Raycaster();
    const screen = new T.Vector3(x, 0, 0).project(camera);
    ray.setFromCamera(new T.Vector2(screen.x, screen.y), camera);
    return closestNerve(ray, paths, side);
  };
  assert.equal(pick(34.5), "active");
  assert.equal(pick(31), "side branch");
  assert.equal(pick(35, -1), undefined);
  assert.equal(pick(35, 1), "active");
  paths[1].visible = false;
  assert.equal(pick(35), "side branch");
  assert.equal(pick(65), undefined);
  for (const m of paths) {
    m.geometry.dispose();
    m.material.dispose();
  }
});
test("A gastric bite sheds into the moving pool. Aging and reversing one squeeze preserve picked surfaces", () => {
  const data = timeline("meal", 75, false, null, "mixed");
  const g = gastricVista();
  const selected = studyFor("stomach", "antrum~cutaway~bite-1", "meal", true)!;
  const frame = (i: number, wave = 0.52, target = "bite-1") => {
    g.update(data[i], 0, 0, target, 1, 4.4 * wave, false, { ...selected, followBite: 1 });
    g.group.updateMatrixWorld(true);
  };
  const flakes = g.group.getObjectByName("loose-crumb") as T.InstancedMesh;
  const chips = g.group.children.filter((o) => o.userData.crumb) as T.InstancedMesh[];
  const snapshot = () => chips.map((piece) => Array.from(piece.geometry.getAttribute("position").array));
  const pieces = () => Array.from(flakes.instanceMatrix.array.slice(0, flakes.count * 16));
  frame(0);
  const dry = snapshot();
  const initial = flakes.count;
  frame(24);
  const wet = pieces(),
    surface = snapshot();
  // A direct link starts with an empty slot list. Loose pieces must be
  // as visible on first draw as after selecting this bite again.
  const coat = flakes.material as T.Material;
  assert.equal(coat.opacity, 1);
  frame(24, 0.52, "meal");
  frame(24);
  assert.equal(coat.opacity, 1);
  assert.deepEqual(pieces(), wet);
  assert.ok(flakes.visible && flakes.count > initial + 8 && wet.every(Number.isFinite));
  assert.notDeepEqual(dry, surface);
  frame(24, 0.83);
  assert.notDeepEqual(pieces(), wet);
  assert.deepEqual(snapshot(), surface, "replaying the contraction must not age the food");
  frame(24, 0.52, "meal");
  assert.equal(flakes.visible, false);
  frame(24);
  assert.deepEqual(pieces(), wet);
  frame(60);
  assert.notDeepEqual(snapshot(), surface);
  frame(24);
  assert.deepEqual(pieces(), wet);
  frame(0);
  assert.deepEqual(snapshot(), dry);
  g.dispose();
});
import { sortingAt } from "../../app/body/pylorus";
test("The outlet comparison keeps both samples in place and the lining blocks distant ducts inside", () => {
  const run = timeline("meal", 75, false, null, "mixed");
  const s = bendScene(),
    study = studyFor("gut", "bend~antrum~sorting", "meal", true)!;
  assert.equal(study.target, "sorting");
  assert.equal(studyFor("gut", "bend~cutaway~sorting", "drink", false)!.target, "");
  const mesh = (name: string) => s.group.getObjectByName(name) as T.Mesh<T.BufferGeometry, T.Material>;
  const position = (id: string) => mesh(id).position.clone();
  const frame = (target: string, lumen = false, t = 0.68, i = 48) => {
    s.update(run[i], 0, 0, target, 1, t * squeezeSeconds, false, {
      ...study,
      target,
      followPortion: lumen,
      lumen,
    });
    s.group.updateMatrixWorld(true);
  };
  try {
    frame("");
    const flake = position("flake"),
      coarse = position("coarse");
    frame("sorting");
    assert.deepEqual(position("flake"), flake);
    assert.deepEqual(position("coarse"), coarse);
    for (const m of ["flake", "coarse"]) {
      assert.equal(mesh(m).material.opacity, 1);
      assert.ok(mesh(m).geometry.getAttribute("fleck"));
    }
    assert.ok(mesh("portion").material.opacity < 1);
    frame("flake");
    const lining = mesh("folds").material;
    assert.ok(lining.transparent && !lining.depthWrite);
    for (const t of [0.68, stops[1].at, stops[2].at]) {
      frame("flake", true, t);
      assert.equal(lining.transparent, false);
      assert.equal(lining.depthWrite, true);
      assert.equal(mesh("flake").material.opacity, 1);
      assert.ok(mesh("portion").material.opacity > 0.5);
    }
    frame("flake");
    assert.ok(lining.transparent && !lining.depthWrite);
    assert.deepEqual(position("flake"), flake);
    frame("sorting", false, 0.68, 0);
    assert.ok(!mesh("coarse").visible && !mesh("flake").visible);
  } finally {
    s.dispose();
  }
});
test("The returning piece and crossing flake can be selected on the moving stomach section before entering the bend", () => {
  const frames = timeline("meal", 75, false, null, "mixed");
  const cut = stomachScene(),
    bend = bendScene();
  const inner = studyFor("gut", "bend~cutaway", "meal", true)!;
  const draw = (f: (typeof frames)[number], t: number, target = "") => {
    cut.update(f, 0, 0, target, 0.96, t * squeezeSeconds);
    cut.group.updateMatrixWorld(true);
    bend.update(f, 0, 0, "", 1, t * squeezeSeconds, false, inner);
  };
  const ids = ["coarse", "flake"];
  const piece = (id: string) => cut.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.Material>;
  for (const f of [frames[0], timeline("drink", 600)[15]]) {
    draw(f, 0.68);
    for (const id of ids) assert.ok(!piece(id).visible);
    assert.equal(outletWindow(cut.group, "gate"), undefined);
  }
  const marks: number[][] = [];
  for (const t of [0.39, 0.68, 0.92]) {
    draw(frames[48], t);
    marks.push(ids.map((id) => piece(id).position.x));
    for (const id of ids) {
      const detail = studyFor("stomach", "cutaway~~" + id, "meal", true)!;
      assert.equal(detail.target, id);
      assert.equal(detail.targetGroup, "gate");
      assert.equal(studyFor("stomach", "cutaway~~" + id, "drink")!.target, "");
      const m = piece(id),
        p = m.getWorldPosition(new T.Vector3());
      const next = bend.group.getObjectByName(id) as T.Mesh;
      assert.ok(m.visible && next.visible);
      assert.ok(m.quaternion.angleTo(next.quaternion) < 1e-6);
      assert.equal(
        cut.pick(new T.Raycaster(p.clone().add(new T.Vector3(0, 0, 500)), new T.Vector3(0, 0, -1))),
        id,
      );
      draw(frames[48], t, id);
      assert.ok(m.getWorldPosition(new T.Vector3()).distanceTo(p) < 0.001);
      assert.equal(m.material.opacity, 1);
      const other = piece(ids.find((k) => k !== id)!).material;
      assert.ok(other.opacity < 0.3);
      const props = () => [other.opacity, other.transparent, other.depthWrite];
      const dim = props();
      const win = outletWindow(cut.group, id)!;
      assert.deepEqual(win.point, p.toArray());
      win.context(() => assert.deepEqual(props(), [1, false, true]));
      assert.deepEqual(props(), dim);
      assert.throws(
        () =>
          win.context(() => {
            throw Error("interrupted");
          }),
        /interrupted/,
      );
      assert.deepEqual(props(), dim);
    }
  }
  assert.ok(marks[1][0] < marks[0][0] && marks[2][0] > marks[1][0], "the large piece turns back");
  assert.ok(marks[1][1] < marks[0][1] && marks[2][1] < marks[1][1], "the flake continues on");
  cut.dispose();
  bend.dispose();
});
test("Both pieces are in reach at the outlet and the flake stays in view from inside on a phone", () => {
  const f = timeline("meal", 75, false, null, "mixed")[48];
  const s = bendScene(),
    view = studyFor("gut", "bend~antrum", "meal", true)!;
  const at = (name: string) => s.group.getObjectByName(name)!.getWorldPosition(new T.Vector3());
  const camera = new T.PerspectiveCamera(27, 1.63, 0.17, 500);
  const center = new T.Vector3(-14, 1144, 54);
  camera.position
    .set(-0.2, -0.06, 1)
    .setLength(66 / camera.aspect / (2 * Math.tan((27 * Math.PI) / 360)))
    .add(center);
  camera.lookAt(center);
  camera.updateMatrixWorld();
  for (const i of [0, 4, 8, 14, 39, 68, 81, 92, 99]) {
    s.update(f, 0, 0, "sorting", 1, (i / 100) * squeezeSeconds, false, { ...view, atPylorus: true });
    s.group.updateMatrixWorld(true);
    for (const name of ["coarse", "flake"]) {
      const p = at(name).project(camera);
      assert.ok(Math.abs(p.x) < 0.93 && Math.abs(p.y) < 0.93, name + " cropped at " + i);
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2(p.x, p.y), camera);
      assert.equal(s.pick(ray), name, name + " under the liquid at " + i);
    }
  }
  const phone = new T.PerspectiveCamera(passageEye.fov, 360 / 705, 0.024, 500);
  phone.position.z = passageEye.radius;
  phone.updateMatrixWorld();
  for (let i = 0; i <= 20; i++) {
    s.update(f, 0, 0, "flake", 1, (i / 20) * endPhase * squeezeSeconds, false, {
      ...view,
      followPortion: true,
      lumen: true,
    });
    s.group.updateMatrixWorld(true);
    const p = at("flake").project(phone);
    assert.ok(Math.abs(p.x) < 0.74 && Math.abs(p.y) < 0.46 && p.z < 1, "lost flake at " + i);
  }
  s.dispose();
});
test("One squeeze turns a coarse piece back while a flake crosses into the first bend", () => {
  const data = timeline("meal", 75, false, null, "mixed"),
    water = timeline("drink", 600);
  const s = bendScene(),
    view = studyFor("gut", "bend~antrum", "meal", true)!;
  const piece = (id: string) => s.group.getObjectByName(id) as T.Mesh;
  const show = (frame: (typeof data)[number], p: number, continued = false, t = "") => {
    s.update(frame, 0, 0, t, 1, p * squeezeSeconds, false, { ...view, followPortion: continued });
    s.group.updateMatrixWorld(true);
  };
  for (const f of [data[0], water[48]]) {
    show(f, 0.68);
    assert.ok(!piece("flake").visible && !piece("coarse").visible);
  }
  const frame = data[48];
  let prior = pylorusAt - 55;
  for (let i = 1; i <= 100; i++) {
    const a = entryAt(frame, (squeezeSeconds * i) / 100),
      pair = sortingAt(a);
    assert.ok(pair.visible && pair.coarse.s < pylorusAt - 8);
    if (i <= 75) assert.ok(pair.coarse.s >= prior);
    if (i > 76) assert.ok(pair.coarse.s <= prior);
    prior = pair.coarse.s;
    if (Math.abs(pair.flake.s - pylorusAt) < 2) assert.ok(a.motion.gate > 0.4);
  }
  show(frame, 0.68);
  const flakePosition = piece("flake").position.clone();
  for (const name of ["flake", "coarse"]) {
    const p = piece(name).position.clone();
    const eye = new T.Vector3(-36, 1140, 128);
    assert.equal(s.pick(new T.Raycaster(eye, p.clone().sub(eye).normalize())), name);
    show(frame, 0.68, false, name);
    assert.ok(piece(name).position.equals(p));
    assert.ok((piece("portion").material as T.Material).opacity < 0.5);
  }
  show(frame, 0.68, true, "flake");
  assert.ok(flakePosition.equals(piece("flake").position));
  show(frame, stops[1].at, true, "flake");
  assert.ok(piece("flake").position.distanceTo(portionRing(stops[1].at).p) < 11);
  show(frame, 0.68);
  assert.ok(flakePosition.equals(piece("flake").position));
  assert.equal(studyFor("gut", "bend~~flake", "drink", false)!.target, "");
  s.dispose();
});
test("A villus opens at its fold with separate pickable blood and lymph paths and reversible context", () => {
  const v = intestineScene(true);
  const meal = timeline("meal", 75, false, null, "mixed"),
    drink = timeline("drink", 600)[48];
  const local = (target: string) => studyFor("gut", address("tunnel", "", target), "meal", true)!;
  const key = "villus-5673";
  const mesh = (name: string) => v.group.getObjectByName(name) as T.InstancedMesh;
  const update = (target: string, atTip: boolean, cut = 1, f = meal[48], dt = 0) => {
    const d = local(target);
    v.update(f, dt, 0, d.target, cut, 0, false, { ...d, atTip });
    v.group.updateMatrixWorld(true);
  };
  update(key, false);
  const core = mesh("villus-core");
  const original = core.matrixWorld.clone();
  const cells = core.children.filter((q) => q instanceof T.InstancedMesh) as T.InstancedMesh[];
  const matrix = (m: T.InstancedMesh, i: number) => {
    const x = new T.Matrix4();
    m.getMatrixAt(i, x);
    return x;
  };
  for (const id of [0, 16631, 5673]) {
    update("villus-" + id, true);
    assert.deepEqual(matrix(mesh("villi"), id), core.matrix);
    const world = core.matrixWorld;
    const red = cells.find((part) => part.userData.form === "erythrocyte")!;
    assert.ok(red.count > 0);
    for (const index of [0, 20, red.count - 1]) {
      const placed = matrix(red, index).premultiply(world);
      const size = new T.Vector3().setFromMatrixScale(placed);
      assert.ok(
        size.x > 0 && Math.abs(size.x - size.y) + Math.abs(size.x - size.z) < size.x * 1e-5,
        "the villus lean and stretch must not turn the red disc into a rod",
      );
    }
    assert.ok(new T.Vector3(0.04, 0.41, 0.01).applyMatrix4(world).length() < 0.001);
  }
  const cam = new T.PerspectiveCamera(27, 1.5, 0.15, 500);
  cam.position.set(1.552, 1.481, 7.055);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  function at(x: number, y: number) {
    const r = new T.Raycaster();
    r.setFromCamera(new T.Vector2(x, y), cam);
    return v.pick(r);
  }
  assert.equal(at(0, 0), "lymph");
  assert.equal(at(0.06, 0), "blood");
  const positions = () => mesh("selectedVillus").geometry.getAttribute("position").array.slice();
  const open = positions();
  update(key, true, 0);
  assert.notDeepEqual(open, positions());
  assert.match(at(0, 0) ?? "", /^(epithelium|goblet)$/);
  update(key + "-lymph", true);
  assert.deepEqual(open, positions());
  assert.equal(local(key + "-lymph").tipFlow, "lymph");
  assert.equal(local("villus-16632-lymph").tipFlow, undefined);
  assert.ok(cells[1].count > 0);
  update(key, false);
  assert.deepEqual(original, core.matrixWorld);
  update(key + "-blood", true, 1, drink);
  assert.equal(cells[1].count, 0);
  assert.ok(cells[0].count > 0);
  const initial = matrix(cells[0], 3);
  update(key, true, 1, drink, 0.41);
  assert.notDeepEqual(initial, matrix(cells[0], 3));
  assert.deepEqual(matrix(mesh("villi"), 5673), core.matrix);
  update("", false);
  assert.equal(core.visible, false);
  v.dispose();
});
import { liquidPoint, portalPoint, onward } from "../../app/body/villusContact";
import { villusNetwork } from "../../app/body/selectedVillus";
test("A crossing on the selected fold keeps its root, vessel endpoints and the shape of the particle", () => {
  const view = intestineScene(true),
    frame = timeline("meal", 75, false, null, "mixed")[48];
  const core = view.group.getObjectByName("villus-core")!,
    net = villusNetwork();
  const tracer = view.group.getObjectByName("uptake-light") as T.PointLight;
  let lights = 0;
  view.group.traverseVisible((o) => {
    if (o instanceof T.Light) lights++;
  });
  const draw = (path: string, t: number, dt = 0) => {
    const d = studyFor("gut", path, "meal", true)!;
    view.update(frame, dt, 0, d.target, 0.83, t, false, { ...d, atTip: true });
    view.group.updateMatrixWorld(true);
    let count = 0;
    view.group.traverseVisible((o) => {
      if (o instanceof T.Light) count++;
    });
    assert.equal(count, lights);
    if (d.transfer) assert.ok(tracer.getWorldPosition(new T.Vector3()).distanceTo(view.follow!) < 1e-5);
    else assert.equal(tracer.intensity, 0);
    return d;
  };
  try {
    for (const site of ["villus-5673", "villus-4925", "villus-0", "villus-16631"]) {
      const origin = address("tunnel", "passage", site + "-lymph");
      draw(origin, 0, 0.73);
      const root = core.matrix.clone();
      const local = address("tunnel", origin, site) + "~";
      for (const k of ["fat", "amino", "glucose"]) {
        const d = draw(local + k, 0.21, 0.23);
        assert.equal(d.transfer, k);
        assert.equal(d.parent, origin);
        assert.equal(d.atTip, true);
        assert.equal(d.target, site);
        assert.deepEqual(core.matrix, root);
        assert.ok(view.follow!.distanceTo(portalPoint().applyMatrix4(core.matrixWorld)) < 1e-5);
        const patch = view.group
          .getObjectsByProperty("name", "lining-contact")
          .find((p) => p.visible && p.parent!.visible)!;
        const radii = new T.Vector3().setFromMatrixScale(patch.matrixWorld);
        assert.ok(Math.hypot(radii.x - radii.y, radii.z - radii.y) < 1e-6);
        draw(local + k, 0.685);
        const end = k === "fat" ? net.lymph.getPointAt(0.083) : net.branches[3].getPoint(0.375);
        assert.ok(view.follow!.distanceTo(end.applyMatrix4(core.matrixWorld)) < 1e-5);
        draw(origin, 0);
        assert.deepEqual(core.matrix, root);
        assert.ok(!patch.parent!.visible);
      }
    }
    for (const bad of [
      "tunnel~tunnel!!villus-0~villus-1~fat",
      "tunnel~tunnel!!villus-0-goblet~villus-0~glucose",
      "tunnel~tunnel!!villus-5673~villus-5673~water",
    ])
      assert.equal(studyFor("gut", bad, "meal", true)!.transfer, undefined);
  } finally {
    view.dispose();
  }
});
test("The enlarged crossing starts on a wet part of the same fold and takes a material-specific vessel", () => {
  const v = intestineScene(true),
    mixed = timeline("meal", 75, false, null, "mixed"),
    drink = timeline("drink", 600);
  const core = v.group.getObjectByName("villus-core")!,
    patch = v.group.getObjectByName("lining-contact")!;
  const pos = () => patch.userData.position.clone() as T.Vector3;
  const play = (k: string, t: number, f = mixed[48]) => {
    const d = studyFor("gut", "tunnel~tunnel~uptake~" + k, k === "water" ? "drink" : "meal", true)!;
    assert.equal(d.transfer, k);
    v.update(f, 0, 0, d.target, 1, t, false, d);
    v.group.updateMatrixWorld(true);
  };
  play("glucose", 0.4, mixed[0]);
  assert.equal(patch.visible, false);
  play("fat", 0.47, { ...mixed[48], fatUptake: 0 });
  assert.equal(patch.visible, false);
  const net = villusNetwork(),
    unit = new T.Matrix4();
  for (const k of ["glucose", "amino", "fat", "water"] as const) {
    const f = k === "water" ? drink[48] : mixed[48];
    play(k, 0.21, f);
    assert.ok(patch.visible);
    const tip = portalPoint().applyMatrix4(core.matrix);
    assert.ok(pos().distanceTo(tip) < 1e-5);
    const surface = (
      core.parent!.children.filter(
        (x) => x.name === "contents" && !(x instanceof T.InstancedMesh),
      )[1] as T.Mesh
    ).geometry.getAttribute("position");
    const cols = 26,
      rows = surface.count / (cols + 1) - 1;
    const s = { points: surface, rows, columns: cols } as Parameters<typeof liquidPoint>[0];
    const r = Array.from({ length: rows + 1 }, (_, i) => ({ x: surface.getX(i * (cols + 1)) })) as Parameters<
      typeof liquidPoint
    >[1];
    assert.ok(liquidPoint(s, r, tip.x, tip.z)!.distanceTo(tip) < 0.51);
    const restored = pos();
    unit.copy(core.matrix);
    play(k, 0.685, f);
    const delivery = k === "fat" ? net.lymph.getPointAt(0.083) : net.branches[3].getPoint(0.375);
    assert.ok(pos().distanceTo(delivery.applyMatrix4(core.matrix)) < 1e-6);
    assert.deepEqual(unit, core.matrix);
    assert.ok(onward(net, k, 0.685).distanceTo(onward(net, k, 0.68499)) < 0.001);
    play(k, 0.91, f);
    assert.ok(pos().applyMatrix4(core.matrix.clone().invert()).y < 0.36);
    play(k, 0.21, f);
    assert.deepEqual(restored, pos());
  }
  v.update(mixed[48], 0, 0, "", 1);
  assert.ok(!core.visible && !patch.visible);
  v.dispose();
});
test("Meal entry, lining activity and named path all agree on the selected material", () => {
  const mixed = timeline("meal", 75, false, null, "mixed");
  const keys = new Set<string>();
  for (const [label, material] of [
    ["Carbs", "glucose"],
    ["Protein", "amino"],
    ["Fat", "fat"],
    ["Water", "water"],
  ] as const) {
    const id = material === "water" ? "drink" : "meal";
    const mark = readPath(id, true, label + ".contact")!,
      stop = mark.path.stops[mark.index];
    assert.equal(studyFor("gut", stop.view, id, true)?.transfer, material);
    const key = stopPicture(id, stop);
    keys.add(key);
    if (label !== "Water") {
      assert.equal(entryViews(id, false, null, mixed[0], label)[1].key, "villus");
      const card = entryViews(id, false, null, mixed[48], label)[1];
      assert.equal(card.key, key);
      assert.equal(card.place.view, stop.view);
      assert.equal(entryViews(id, true, null, mixed[48], label)[0].key, "islet");
    }
    const entry = pathSelection(id, true, "gut", "tunnel~tunnel~uptake~" + material, "Carbs", false);
    assert.equal(pathAt(entry), label + ".contact");
  }
  assert.equal(keys.size, 4);
  const lumen = readPath("meal", true, "Carbs.6")!;
  const gain = onPath(lumen, "gut", "tunnel~tunnel~uptake~glucose", false)!;
  assert.equal(pathAt(gain), "Carbs.contact");
  assert.equal(onPath(gain, "gut", "tunnel~tunnel~uptake~fat", false)?.detour, true);
  assert.equal(pathAt(onPath(gain, "gut", "tunnel", false)!), "Carbs.6");
  assert.equal(readPath("meal", true, "Carbs.7")!.path.stops[gain.index + 1].view, "villus~passage");
});
import { valveBlood, valveSample } from "../../app/body/valveBlood";
import { valveNormal, valveOrigin } from "../../app/pulse/valveSeat";
test("Enlarged cells cross each valve forward only while it passes blood and retrace the same path", () => {
  const blood = valveBlood({});
  for (const heartRate of [72, 138]) {
    const c = heartCycle({ heartRate, strokeVolume: 77, map: 92, sympathetic: 0.5 });
    for (const [k, room] of [
      ["mitral", "lv"],
      ["tricuspid", "rv"],
      ["aortic", "lv"],
      ["pulmonary", "rv"],
    ] as const) {
      const sample = blood.group.getObjectByName("Passing " + k) as T.InstancedMesh;
      const axis = valveNormal(k),
        origin = valveOrigin(k);
      let seen = 0,
        previous: number[] = [];
      const pos = new T.Vector3(),
        m = new T.Matrix4();
      for (let i = 0; i < c.samples; i++) {
        const t = (i + 0.5) / c.samples;
        const flow = valveSample(c, k, t);
        blood.update(c, t, room, "");
        if (!sample.visible) {
          previous = [];
          continue;
        }
        assert.ok(c.open[k][i] && c.passed[k][i + 1] > c.passed[k][i]);
        const radius: number[] = [];
        const z = Array.from({ length: sample.count }, (_, index) => {
          sample.getMatrixAt(index, m);
          const d = pos.setFromMatrixPosition(m).sub(origin).dot(axis);
          radius.push(pos.addScaledVector(axis, -d).length());
          return d;
        });
        if (flow.opening > 0.9 && previous.length) {
          for (const [j, d] of z.entries()) {
            // The pulmonary branches turn back across the extended
            // plane over 45 mm away from the valve. Measure passage
            // inside the root, including both sides of the opening.
            if (k === "pulmonary" && radius[j] > 20) continue;
            if (previous[j] < 0 && d >= 0) seen++;
            if (Math.abs(previous[j]) < 9) assert.ok(d >= previous[j] - 0.00001, k);
          }
        }
        const saved = sample.instanceMatrix.array.slice();
        blood.update(c, (t + 0.19) % 1, room, "");
        blood.update(c, t, room, "");
        assert.deepEqual(sample.instanceMatrix.array, saved);
        previous = z;
      }
      assert.ok(seen > 8, k + " " + heartRate);
      blood.update(c, 0.7, room, "supports");
      assert.equal(sample.visible, false);
    }
  }
  blood.update(
    heartCycle({ heartRate: 88, strokeVolume: 79, map: 93, sympathetic: 0.3 }),
    0.77,
    undefined,
    "",
  );
  assert.equal(blood.group.visible, false);
  blood.dispose();
});
test("The enlarged cells clear the offset seams of partly opened valve leaflets", () => {
  // Measure against the actual interpolated triangles in heart coordinates,
  // before the shared contraction shader moves both cells and tissue.
  const blood = valveBlood({});
  const c = heartCycle({ heartRate: 138, strokeVolume: 90, map: 92, sympathetic: 0.5 });
  const matrix = new T.Matrix4(),
    p = new T.Vector3(),
    q = new T.Vector3(),
    tri = new T.Triangle();
  for (const [k, room, times] of [
    ["mitral", "lv", [0.6321, 0.6393, 0.9036, 0.9107]],
    ["tricuspid", "rv", [0.5964, 0.9179, 0.925, 0.9393]],
    ["aortic", "lv", [0.1276, 0.1321, 0.4107, 0.4173]],
    ["pulmonary", "rv", [0.1393, 0.1418, 0.4179, 0.4255]],
  ] as const) {
    const mesh = blood.group.getObjectByName("Passing " + k) as T.InstancedMesh;
    const sheets = valveParts[k].map(([id]) => valveLeaflet(k, id));
    for (const t of times) {
      const { opening } = valveSample(c, k, t);
      blood.update(c, t, room, "");
      assert.ok(mesh.visible && opening > 0 && opening < 0.8);
      const cells = [];
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, matrix);
        const radius = q.setFromMatrixScale(matrix).x;
        const at = new T.Vector3().setFromMatrixPosition(matrix);
        if (radius > 0.02 && at.distanceTo(valveOrigin(k)) < 10) cells.push({ radius, at });
      }
      assert.ok(cells.length > 0, k + " should show a crossing");
      for (const g of sheets) {
        const { position, opened, rim } = g.attributes;
        const points = Array.from({ length: position.count }, (_, i) =>
          rim.getX(i) < 0
            ? null
            : new T.Vector3()
                .fromBufferAttribute(position, i)
                .lerp(q.fromBufferAttribute(opened, i), opening),
        );
        const ix = g.index!;
        for (let j = 0; j < ix.count; j += 3) {
          const a = points[ix.getX(j)],
            b = points[ix.getX(j + 1)],
            d = points[ix.getX(j + 2)];
          if (!a || !b || !d) continue;
          tri.set(a, b, d);
          for (const { at, radius } of cells) {
            const free = tri.closestPointToPoint(at, p).distanceTo(at) - radius;
            if (free < 0) assert.fail(k + " crossing overlaps a flap at " + t);
          }
        }
      }
    }
    sheets.forEach((g) => g.dispose());
  }
  blood.dispose();
});
import { volumeStop, turns as ventricularTurns } from "../../app/body/ventricularBlood";
test("The ventricular tip keeps blood after ejection and follows the chosen side and time", () => {
  const blood = valveBlood({});
  const sample = blood.group.getObjectByName("Blood near the ventricular tip") as T.InstancedMesh;
  try {
    for (const heartRate of [72, 138]) {
      const c = heartCycle({ heartRate, strokeVolume: 90, map: 97, sympathetic: 0.55 });
      for (const side of ["lv", "rv"] as const) {
        const full = volumeStop(c, side, true),
          left = volumeStop(c, side, false);
        assert.equal(beatValue(c.volume[side], full.phase), Math.max(...c.volume[side]));
        assert.equal(beatValue(c.volume[side], left.phase), Math.min(...c.volume[side]));
        assert.ok(left.amount > 0 && full.amount > left.amount);
        assert.ok(
          Math.abs(
            full.amount -
              left.amount -
              (side === "lv" ? c.summary.strokeVolume : c.summary.rightStrokeVolume),
          ) < 0.16,
        );
        const read = (t: number) => {
          blood.update(c, t, side, side, true);
          assert.ok(sample.visible);
          return sample.instanceMatrix.array.slice();
        };
        const emitted = read(left.phase);
        assert.notDeepEqual(emitted, read(full.phase));
        assert.deepEqual(emitted, read(left.phase));
        const end = read(1);
        assert.ok(read(0).every((x, i) => Math.abs(x - end[i]) < 1e-4));
        for (const focus of [
          "wall",
          "ridges",
          "supports",
          side === "lv" ? "mitral-outer" : "tricuspid-front",
        ]) {
          blood.update(c, left.phase, side, focus, true);
          assert.ok(sample.visible);
          const paint = sample.material as T.ShaderMaterial;
          assert.ok(paint.transparent && !paint.depthWrite);
          assert.ok(paint.uniforms.cellAlpha.value > 0 && paint.uniforms.cellAlpha.value < 0.4);
          assert.deepEqual(sample.instanceMatrix.array.slice(), emitted);
          blood.update(c, full.phase, side, focus, true);
          assert.notDeepEqual(sample.instanceMatrix.array.slice(), emitted);
          blood.update(c, left.phase, side, side + "-blood", true);
          assert.ok(!paint.transparent && paint.depthWrite);
          assert.equal(paint.uniforms.cellAlpha.value, 1);
          assert.deepEqual(sample.instanceMatrix.array.slice(), emitted);
        }
        blood.update(c, full.phase, side, "");
        assert.ok(!sample.visible);
      }
    }
  } finally {
    blood.dispose();
  }
});
import { outflowShape } from "../../app/body/valveOutlets";
test("The two open valve seats look into bending arterial walls, including under expansion", () => {
  for (const key of ["aortic", "pulmonary"] as const) {
    const g = outflowShape(key),
      m = new T.MeshBasicMaterial({ side: T.DoubleSide }),
      wall = new T.Mesh(g, m);
    const ray = new T.Raycaster(valveOrigin(key), valveNormal(key), 0, 140);
    const distance = () => {
      g.computeBoundingSphere();
      return ray.intersectObject(wall)[0].distance;
    };
    // A ray along the axis meets the far wall of the turn. The old
    // open-ended cuffs revealed either a background or a sealed end.
    const d = distance();
    assert.ok(key === "aortic" ? d > 44 && d < 62 : d > 20 && d < 30, key);
    g.setAttribute("position", g.getAttribute("full"));
    assert.ok(distance() > d);
    g.dispose();
    m.dispose();
  }
});
import { faceActivity } from "../../app/body/faceActivity";
test("An activity entered from the face preserves its surface and respects the current experiment", () => {
  for (const id of ["run", "meal", "drink", "heat"] as const) {
    for (const site of [
      "left-eye",
      "right-ear",
      "right-optic",
      "chiasm",
      "nose",
      "conchae",
      "larynx",
      "pharynx",
      "tongue",
      "lips",
      "molars",
      "voice",
      "flap",
      "submandibular",
    ]) {
      for (const location of ["", "~solo", "~body"]) {
        const parent = "surface~face-" + site + location;
        const jump = faceActivity(parent.replace(/~body$/, ""), id, location === "~body");
        const senses = /eye|ear|optic|chiasm/.test(site);
        const nasal = ["nose", "conchae"].includes(site);
        const throat = ["larynx", "pharynx", "voice", "flap"].includes(site);
        const air = nasal ? id !== "meal" : throat && id !== "meal" && id !== "drink";
        const allowed =
          senses || nasal || throat || id === "meal" || (id === "drink" && ["lips", "tongue"].includes(site));
        assert.equal(!!jump, allowed, parent + " " + id);
        if (!jump) continue;
        assert.equal(jump.organ, senses ? "brain" : air ? "lungs" : "stomach");
        const result = studyFor(jump.organ, jump.view, id)!;
        assert.equal(result.kind, jump.kind);
        assert.equal(result.parent, parent);
        assert.equal(result.target, jump.view.split("~")[2] ?? "");
      }
    }
  }
});
import { tearAt, lidY } from "../../app/body/tearModel";
test("One blink spreads the same pulse. Only the closed openings cause spillover", () => {
  for (let j = 0; j <= 200; j++) {
    const t = j / 200,
      open = tearAt(t),
      closed = tearAt(t, true);
    assert.equal(open.blink, closed.blink);
    assert.equal(open.made, closed.made);
    assert.equal(open.spill, 0);
    assert.equal(closed.entered, 0);
    assert.equal(closed.drained, 0);
    for (const f of [open, closed]) {
      assert.ok(Math.min(f.surface, f.corner, f.duct, f.drained, f.spill) >= -1e-12);
      assert.ok(Math.abs(f.surface + f.corner + f.duct + f.drained + f.spill - f.made) < 1e-12);
    }
    for (let x = -10.6; x <= 12.8; x += 0.5) {
      const gap = lidY(x, true, open.blink) - lidY(x, false, open.blink);
      assert.ok(gap >= 0);
      if (t === 0.33) assert.equal(gap, 0);
    }
  }
  assert.ok(tearAt(0.8).drained > 0 && tearAt(0.8).duct > 0);
  assert.ok(tearAt(0.9, true).spill > 0 && tearAt(0.9, true).slide > 0);
  const from = "surface~face-left-lid~solo",
    v = faceActivity(from, "run")!;
  const study = studyFor(v.organ, v.view + "~~blocked", "run")!;
  assert.equal(study.glandSide, "left");
  const pick = studyFor(v.organ, targetAddress(study, "duct"), "run")!;
  assert.ok(pick.blocked && pick.target === "duct");
  assert.equal(pick.parent, from);
});
import { organEntries } from "../../app/body/EntryViews";
test("An organ offers relevant entrances on this clock without importing another example", () => {
  for (const id of ids)
    for (const mixed of id === "meal" ? [false, true] : [false]) {
      const frames = timeline(
        id,
        id === "drink" ? 600 : id === "heat" ? 36 : id === "run" ? 60 : 75,
        false,
        null,
        mixed ? "mixed" : "carbs",
      );
      for (const f of [frames[0], frames[48], frames[240]]) {
        for (const region of regions) {
          const cards = organEntries(region, id, mixed, f, "Carbs");
          assert.ok(cards.length > 0 && cards.length <= 2, region + " in " + id);
          assert.equal(cards.length, new Set(cards.map((c) => c.key)).size);
          for (const { place, label } of cards) {
            assert.ok(available(place, id, mixed) && nearOrgan(place, region), region + " " + label);
            if (place.view === "activity" || place.view === "delivery") assert.equal(place.region, "vessels");
            else assert.ok(studyFor(place.region, place.view, id, mixed), region + " " + place.view);
          }
        }
      }
      const at = (region: (typeof regions)[number]) =>
        organEntries(region, id, mixed, frames[48], "Carbs").map((c) => sceneKey(c.place));
      if (id === "run") assert.deepEqual(at("muscle"), ["fibres", "calf-section"]);
      if (id === "meal") assert.deepEqual(at("muscle"), ["uptake", "reserve"]);
      if (id === "drink") assert.deepEqual(at("kidneys"), ["glomerulus", "collecting"]);
      if (id === "meal") assert.deepEqual(at("kidneys"), ["glomerulus", "proximal"]);
      if (id === "heat") assert.deepEqual(at("skin"), ["sweat", "sweat-duct"]);
    }
});
import {
  cutSites,
  cutPit,
  pitNumber,
  pitSites,
  releaseAt as pitReleaseAt,
  edgeAtRelease,
  emergingPit,
  nextRelease,
  contractionAt,
} from "../../app/body/gastricPits";
test("Every pit retains its own highlighted film, contact and phase on the same squeeze", () => {
  const v = gastricVista(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const parts = v.group.children.filter((p) => p.userData.pitNumber) as T.Mesh<
    T.BufferGeometry,
    T.Material
  >[];
  assert.equal(parts.length, 3 * pitSites.length);
  try {
    for (let k = 1; k <= pitSites.length; k++) {
      const id = "pit-" + k;
      const d = studyFor("stomach", address("antrum", "cutaway", id), "meal", true)!;
      assert.equal(d.target, id);
      assert.equal(d.targetGroup, "juice");
      for (const u of [0.12, 0.42, 0.76]) {
        const phase = contractionAt(k, u);
        assert.ok(Math.abs(pitReleaseAt(k, phase) - u) < 1e-8);
        v.update(f, 0, 0, id, 1, phase * squeezeSeconds);
        const current = parts.filter((m) => m.userData.pitNumber === k);
        const films = parts.filter((m) => m.visible && m.material.opacity > 0.42);
        assert.ok(films.every((m) => current.includes(m)));
        assert.equal(films.length, u > 0.62 ? 3 : 2);
      }
    }
    v.update(f, 0, 0, "juice", 1, 0.39 * squeezeSeconds);
    assert.ok(parts.filter((m) => m.userData.pit !== undefined).every((m) => m.material.opacity === 1));
    for (const t of ["pit-0", "pit-01", "pit-15", "pit-", "pit-8.5", "pit-Infinity"])
      assert.equal(pitNumber(t), 0);
  } finally {
    v.dispose();
  }
});
import { describeSite, locateSite, neighborhood, mapOutlines } from "../../app/body/locationGuide";
test("A tissue opened independently has a surrounding region, including studies entered through another organ", () => {
  assert.equal(locateSite("stomach", "amylase"), "mouth");
  assert.equal(locateSite("stomach", "gastric-fluid"), "stomach");
  assert.equal(locateSite("gut", "villus"), "small");
  assert.equal(locateSite("gut", "flora"), "colon");
  assert.equal(locateSite("brain", "hair"), "ears");
  assert.equal(locateSite("bladder", "ovarian"), "pelvic");
  assert.equal(locateSite("pancreas", "mixing"), "bend");
  let studied = 0;
  for (const d of destinations) {
    const q = new URL(sampleFor(d).href, "http://localhost").searchParams;
    const depth = studyFor(d.region, d.view, settings(q).id, q.has("food"));
    if (!depth) continue;
    studied++;
    const key = locateSite(d.region, depth.kind);
    const {
      sites,
      height,
      center: [x, y],
    } = neighborhood(key);
    assert.ok(sites.includes(key), d.title);
    assert.equal(new Set(sites).size, sites.length);
    for (const s of sites) {
      assert.ok(describeSite(s).region);
      const pts = [...mapOutlines[s].matchAll(/(\d+),(\d+)/g)];
      assert.ok(
        pts.some(([, a, b]) => Math.abs(+a - x) < height * 0.66 && Math.abs(+b - y) < height * 0.5),
        s + " visible on " + d.title,
      );
    }
  }
  assert.ok(studied > 100);
});
import { isletCells, insideCell, isletPoint, isletVessel } from "../../app/body/isletSection";
import { betaNames } from "../../app/body/isletSites";
import { releaseCount, dockPoint } from "../../app/body/islet";
test("Release sites stay within each beta cell contact, leaving the rest of the capillary open", () => {
  const cells = isletCells(),
    active = cells.filter((c) => c.contact);
  assert.deepEqual(
    active.map((c) => c.id),
    betaNames,
  );
  for (const c of cells) {
    assert.ok(insideCell(c, c.x, c.d) > 4);
    if (!c.contact) continue;
    for (let j = 0; j < 72; j++) {
      const x = dockPoint(c, j);
      assert.ok(x > c.contact[0] + 3 && x < c.contact[1] - 3);
      assert.ok(insideCell(c, x, 1.25) > 1);
      const edge = isletPoint(x, c.side, 0);
      const vessel = isletVessel(x / 224 + 0.5);
      assert.ok(Math.abs(Math.abs(edge.y - vessel.y) - 10.76) < 0.5);
    }
  }
  assert.equal(releaseCount(0), 0);
});
test("Picking a beta cell retains its neighbors and the local release phase on a round trip", () => {
  const f = timeline("meal", 75)[72];
  const scene = isletScene();
  const view = (key: string, phase: number) => {
    scene.update(f, 0.2, 0, key, 1, phase);
    scene.group.updateMatrixWorld(true);
    let packets = 0;
    const channel: number[] = [];
    scene.group.traverse((o) => {
      if (o instanceof T.InstancedMesh) {
        assert.ok(o.count <= o.instanceMatrix.count);
        if (o.name === "insulin") packets += o.count;
        if (o.name === "blood" || o.name === "insulin")
          channel.push(...o.instanceMatrix.array.slice(0, o.count * 16));
      }
    });
    return { packets, channel };
  };
  const full = view("", 0.36);
  const cell = view("beta-5", 0.36);
  assert.ok(cell.packets > 0 && cell.packets < full.packets);
  for (const key of betaNames) {
    const object = scene.group.getObjectByName(key) as T.Mesh<T.BufferGeometry, T.Material>;
    assert.ok(object.visible);
    assert.equal(object.material.opacity === 1, key === "beta-5");
  }
  assert.notDeepEqual(view("beta-5", 0.62).channel, cell.channel);
  assert.deepEqual(view("beta-5", 0.36), cell);
  assert.deepEqual(view("", 0.36), full);
  const d = studyFor("pancreas", "islet~pancreas-cut!!islet-4~beta-14", "meal")!;
  assert.equal(d.targetGroup, "beta");
  assert.equal(d.title, "Beta cell 14");
  assert.equal(targetAddress(d, d.target), address("islet", d.parent));
  assert.equal(studyFor("pancreas", "islet~~beta-19", "meal")!.target, "");
  scene.dispose();
});
import { betaEvent, packetPoint, source, windowY, floor as betaFloor } from "../../app/body/betaPacket";
import { betaReleaseScene } from "../../app/body/betaRelease";
test("A granule opens before its contents reach the capillary, and a held membrane leaves them all inside", () => {
  for (let i = 0; i <= 200; i++) {
    const t = i / 200,
      a = betaEvent(t),
      b = betaEvent(t, true);
    assert.equal(a.calcium, b.calcium);
    assert.equal(a.dock, b.dock);
    assert.equal(b.radius, 0);
    assert.equal(b.stored, 1);
    assert.ok(a.radius >= 0 && a.stored >= 0 && a.gap >= 0 && a.blood >= 0 && a.downstream >= 0);
    assert.ok(Math.abs(a.stored + a.gap + a.blood + a.downstream - 1) < 1e-9);
    if (a.stored > 0 && a.stored < 1) assert.ok(a.radius > 0);
    for (let j = 0; j < 42; j++) {
      const p = packetPoint(t, j / 41, j * 2.4);
      if (p.scale <= 0.01) continue;
      if (Math.abs(p.y - betaFloor) < 0.27) assert.ok(Math.abs(p.x - source) < a.radius);
      if (Math.abs(p.y - windowY) < 0.26) assert.ok(Math.abs(p.x - source) < 1.07);
      if (p.x > source + 1.6) assert.ok(p.arrived);
    }
  }
  const frame = timeline("meal", 75)[72],
    d = studyFor("pancreas", "beta-release~islet!!beta-5", "meal")!;
  const held = studyFor("pancreas", "beta-release~islet!!beta-5~~held", "meal")!;
  const lower = studyFor("pancreas", "beta-release~islet!!beta-14", "meal")!;
  assert.equal(d.parent, "islet~~beta-5");
  assert.equal(held.blocked, true);
  assert.equal(studyFor("pancreas", targetAddress(held, "trigger"), "meal")!.blocked, true);
  const s = betaReleaseScene();
  const sample = (t: number, study = d) => {
    s.update(frame, 0, 0, "", 1, t, false, study);
    s.group.updateMatrixWorld(true);
    let count = 0;
    s.group.traverseVisible((o) => {
      if (o instanceof T.InstancedMesh) {
        assert.ok(o.count <= o.instanceMatrix.count);
        if (o.name === "insulin") count += o.count;
      }
    });
    assert.ok(s.follow);
    return { p: s.follow.clone(), count };
  };
  assert.equal(sample(0.32).count, 0);
  assert.ok(sample(0.44).count > 0);
  const open = sample(0.76);
  assert.ok(open.p.y < windowY && open.p.x > source);
  const stopped = sample(0.76, held);
  assert.equal(stopped.count, 0);
  assert.ok(stopped.p.y > betaFloor);
  assert.equal(sample(0.76, lower).p.y, -open.p.y);
  assert.deepEqual(sample(0.76), open);
  s.dispose();
});
import { plates, granuleSites, hepaticWindow, plateTilt, granuleOffset } from "../../app/body/liverPlates";
import { liverCells } from "../../app/body/liverSites";
import { insideCell as cellMargin } from "../../app/body/cellSection";
test("Glycogen made and mobilised reconcile with the liver store independently of tracer and blood exchange", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  const run = timeline("run", 65);
  for (const t of [meal, run, timeline("meal", 15), timeline("meal", 120, false, "sensitivity", "mixed")]) {
    assert.equal(t[0].liverFuel, undefined);
    for (let i = 1; i < t.length; i++) {
      const f = t[i],
        fuel = f.liverFuel!;
      assert.ok(fuel.made >= 0 && fuel.split >= 0 && f.liverTracer >= 0);
      assert.equal(fuel.seconds, f.time - t[i - 1].time);
      assert.ok(Math.abs(f.stored - t[i - 1].stored - fuel.made + fuel.split) < 1e-8);
    }
  }
  const early = meal[20].liverFuel!;
  assert.ok(meal[20].liverChange > 0 && early.exchange > 0 && early.made > 0 && early.net < 0);
  assert.ok(meal[120].liverFuel!.net > 0 && meal[120].liverFuel!.split === 0);
  assert.ok(run[120].liverFuel!.exchange < 0 && run[120].liverFuel!.made === 0 && run[120].liverTracer === 0);
});
test("The selected hepatocyte keeps its position, nucleus and stores while its neighbour fades", () => {
  const group = plates();
  assert.deepEqual(
    group.map((c) => c.id),
    liverCells,
  );
  for (const c of group) {
    assert.ok(c.contact && c.contact[1] > c.contact[0] + 12);
    const sites = granuleSites(c);
    assert.equal(sites.length, 14);
    for (const s of sites) assert.ok(cellMargin(c, s.x, s.d) > s.r);
    const close = hepaticWindow(c.id, true);
    assert.ok(close.width < hepaticWindow(c.id).width);
    const near = sites.map((s) => {
      const p = s.point.clone().applyEuler(plateTilt).sub(close.center);
      return Math.hypot(p.x, p.y) + s.r <= close.width / 2;
    });
    assert.ok(
      near.some((inView, i) => inView && i % 2 === 0 && granuleOffset(liverCells.indexOf(c.id), i / 2) < 0.2),
    );
    assert.ok(near.some((inView, i) => inView && i % 2 === 1));
    const d = studyFor("liver", address("lobule", "sinusoids", c.id), "meal", true)!;
    assert.equal(d.target, c.id);
    assert.equal(d.targetGroup, "tissue");
  }
  const t = timeline("meal", 75, false, null, "mixed"),
    s = storageScene(false);
  const visible = (name: string) =>
    s.group.children.reduce((n, m) => n + (m.name === name && m instanceof T.InstancedMesh ? m.count : 0), 0);
  const shape = (id: string) => s.group.getObjectByName(id) as T.Mesh<T.BufferGeometry, T.Material>;
  s.update(t[20], 0, 0, "", 1);
  assert.ok(visible("making") > 0 && visible("breaking") > 0);
  const a = shape("hepatocyte-4"),
    b = shape("hepatocyte-5");
  const initial = a.position.clone();
  s.update(t[120], 0.2, 0, "hepatocyte-4", 1);
  assert.ok(visible("making") > 0 && visible("breaking") === 0);
  assert.ok(a.position.equals(initial) && a.material.opacity === 1 && b.material.opacity < 0.2);
  const owned = s.group.children.filter((m) => m.userData.cell === "hepatocyte-4");
  assert.ok(
    owned.length > 0 &&
      owned.every((m) => (m as T.Mesh<T.BufferGeometry, T.Material>).material.opacity === 1),
  );
  const dense = visible("glycogen");
  const half = timeline("meal", 75, false, "sensitivity", "mixed");
  const taggedAmount = () => {
    let n = 0;
    for (const m of s.group.children) {
      if (m.name !== "glycogen" || !(m instanceof T.InstancedMesh) || m.userData.cell !== "hepatocyte-4")
        continue;
      const mat = new T.Matrix4();
      for (let i = 0; i < m.count; i++) {
        m.getMatrixAt(i, mat);
        n += mat.determinant();
      }
    }
    return n;
  };
  s.update(t[48], 0, 0, "", 1);
  const usual = taggedAmount();
  s.update(half[48], 0, 0, "", 1);
  assert.ok(taggedAmount() > 0 && taggedAmount() < usual);
  s.update(t[48], 0, 0, "", 1);
  assert.equal(taggedAmount(), usual);
  s.update(t[0], 0, 0, "hepatocyte-5", 1);
  assert.ok(dense > 0 && visible("glycogen") === 0 && visible("making") === 0 && visible("breaking") === 0);
  assert.ok(a.material.opacity < 0.2 && Number(b.material.opacity) === 1);
  s.update(t[120], 0, 0, "", 1);
  assert.equal(visible("glycogen"), dense);
  s.group.updateMatrixWorld(true);
  for (const { id } of group) {
    const source = address("lobule", "sinusoids", id);
    const path = address("lobule", source);
    const location = hepaticWindow(id);
    assert.ok(location.height > 40 && location.width > 22);
    const cell = studyFor("liver", path, "meal", true)!;
    assert.equal(cell.hepatocyte, id);
    assert.equal(cell.parent, source);
    assert.equal(cell.back, "Back to storage");
    const pair = studyFor("liver", variant(cell, "pair", ""), "meal", true)!;
    assert.equal(pair.cellPair, true);
    const stores = studyFor("liver", targetAddress(pair, "glycogen"), "meal", true)!;
    assert.ok(stores.cellPair && stores.hepatocyte === id && stores.target === "glycogen");
    const other = studyFor("liver", targetAddress(stores, "reserve"), "meal", true)!;
    assert.ok(other.cellPair && other.hepatocyte === id);
    assert.equal(other.metrics[0], "otherLiver");
    assert.equal(other.sites.find((s) => s.id === "reserve")?.trace, "otherLiver");
    assert.equal(stores.metrics[0], "mealLiver");
    assert.ok(!studyFor("liver", variant(stores, "", "glycogen"), "meal", true)!.cellPair);
    assert.ok(!studyFor("liver", address("lobule", "sinusoids", id) + "~pair", "meal", true)!.cellPair);
    s.update(t[120], 0, 0, "", 1, 0, false, cell);
    const core = s.group.children.find(
      (o) =>
        o.name === id &&
        o instanceof T.Mesh &&
        !(o instanceof T.InstancedMesh) &&
        o.material.userData.cellPart === "nucleus",
    ) as T.Mesh<T.BufferGeometry, T.Material>;
    const dir = new T.Vector3(0, 0, -1).applyQuaternion(s.group.quaternion);
    const at = core.getWorldPosition(new T.Vector3());
    assert.equal(s.pick(new T.Raycaster(at.clone().addScaledVector(dir, -26), dir)), "nucleus");
    for (const part of ["nucleus", "mitochondria", "brush", "reticulum", "glycogen", "action"]) {
      const view = address("lobule", source, part);
      const one = studyFor("liver", view, "meal", true)!;
      assert.equal(one.target, part);
      assert.equal(one.hepatocyte, id);
      s.update(t[120], 0, 0, part, 1, 0, false, one);
      assert.equal(core.material.opacity, part === "nucleus" ? 1 : 0.135);
      assert.ok(core.getWorldPosition(new T.Vector3()).equals(at));
      const items = s.group.children.filter(
        (o) =>
          o instanceof T.Mesh &&
          (o.name === id || o.userData.cell === id) &&
          o.material.userData.cellPart === part,
      );
      assert.ok(
        items.some(
          (o) =>
            o instanceof T.Mesh &&
            (!(o instanceof T.InstancedMesh) || o.count > 0) &&
            o.material.opacity === 1,
        ),
        id + " " + part,
      );
      const chain = studyFor("liver", address("branch-tip", view), "meal", true)!;
      assert.equal(chain.parent, view);
      assert.ok(chain.title.startsWith("Cell " + (liverCells.indexOf(id) + 1) + " ·"));
    }
  }
  s.dispose();
});
import { storeSugarScene, storageEvent } from "../../app/body/storeSugar";
import { canStoreLiverSugar, reachesStorage, storageSteps } from "../../app/body/storageStudy";
test("One glucose enters through a liver pore before taking the storage route", () => {
  const f = timeline("meal", 75, false, null, "mixed");
  const channel = address("sinusoid-wall", "sinusoids~portal-glucose~blood", "carrier");
  const jump = address("store-glucose", channel);
  const d = studyFor("liver", jump + "~~entered98", "meal", true)!;
  assert.equal(d.liverSugar, 0.98);
  assert.equal(d.parent, channel);
  assert.equal(d.storeRing, undefined);
  assert.equal(studyFor("muscle", jump + "~~entered98", "meal", true), null);
  for (const wrong of [
    jump,
    jump + "~~entered82",
    jump + "~~entered102",
    (jump + "~~entered98").replace("portal-glucose", "portal-amino"),
  ]) {
    assert.equal(studyFor("liver", wrong, "meal", true), null, wrong);
  }
  assert.equal(canStoreLiverSugar(f[0]), false);
  assert.equal(canStoreLiverSugar(f[8]), false);
  assert.ok(canStoreLiverSugar(f[48]));
  assert.equal(canStoreLiverSugar({ ...f[48], liverFuel: { ...f[48].liverFuel!, made: 0 } }), false);
  const focus = studyFor("liver", targetAddress(d, "enzyme"), "meal", true)!;
  assert.equal(focus.liverSugar, 0.98);
  assert.equal(focus.parent, channel);
  assert.match(focus.note, /predicted/);
  assert.match(stepsOf(d)[1].what, /Glucokinase/);
  for (const from of ["lobule~body", "lobule~lobule!body!hepatocyte-11~glucose~pair"]) {
    const fromStore = address("sinusoid-wall", from);
    const crossing = studyFor("liver", fromStore, "meal", true)!;
    assert.equal(crossing.liverPass?.kind, "glucose");
    assert.equal(crossing.back, "Back to storage");
    assert.equal(crossing.parent, from);
    assert.equal(studyFor("liver", targetAddress(crossing, "carrier"), "meal", true)?.parent, from);
    assert.equal(
      studyFor("liver", address("store-glucose", fromStore) + "~~entered96", "meal", true)!.parent,
      fromStore,
    );
    assert.equal(studyFor("liver", fromStore, "drink"), null);
  }
  assert.ok(stepsOf(d).every((e) => !/GLUT4|muscle/i.test(e.what)));
  const muscle = studyFor("muscle", address("store-glucose", "uptake~~ring-6"), "meal", true)!;
  const scene = storeSugarScene();
  try {
    const visible = (s: typeof d, t: number) => {
      scene.update(f[48], 0, 0, "enzyme", 1, t, false, s);
      const proteins = scene.group.children.filter((x) => x.name === "enzyme" && x.visible);
      assert.equal(proteins.length, 1);
      return proteins[0];
    };
    for (const t of [0.1, 0.89]) {
      const one = visible(d, t);
      assert.notEqual(one, visible(muscle, t));
      assert.equal(one, visible(focus, t));
    }
    for (const t of [0.37, 0.61]) assert.equal(visible(d, t), visible(muscle, t));
  } finally {
    scene.dispose();
  }
});
test("One admitted glucose can be prepared for glycogen without losing its membrane address", () => {
  const parent = address("uptake", "reserve~inside", "ring-6");
  const view = address("store-glucose", parent);
  const d = studyFor("muscle", view, "meal", true)!;
  assert.equal(d.parent, parent);
  assert.equal(d.storeRing, "ring-6");
  assert.equal(studyFor("muscle", targetAddress(d, "p1"), "meal", true)!.parent, parent);
  assert.equal(studyFor("muscle", "store-glucose", "meal"), null);
  assert.equal(studyFor("muscle", address("store-glucose", "uptake~~ring-42"), "meal"), null);
  assert.equal(studyFor("muscle", view, "run"), null);
  const f = timeline("meal", 75, false, null, "mixed");
  const half = timeline("meal", 75, false, "sensitivity", "mixed");
  assert.equal(reachesStorage(f[0], "ring-6"), false);
  assert.equal(reachesStorage(f[120], "ring-6"), true);
  assert.equal(reachesStorage(half[120], "ring-6"), false);
  assert.equal(reachesStorage(half[120], "ring-2"), true);
  const poses = storageSteps.map((s) => {
    const { six, one, carried, longer } = storageEvent(s.at);
    return [six, one, carried, longer];
  });
  assert.deepEqual(poses, [
    [0, 0, 0, 0],
    [1, 0, 0, 0],
    [1, 1, 0, 0],
    [0, 1, 0, 0],
    [0, 1, 1, 0],
    [0, 1, 1, 0],
    [0, 0, 1, 1],
  ]);
  const scene = storeSugarScene();
  try {
    const pose = (t: number, part: string) => {
      scene.update(f[120], 0, 0, part, 1, t, false, d);
      scene.group.updateMatrixWorld();
      const invariant: number[] = [];
      scene.group.traverseVisible((m) => {
        if (m instanceof T.Mesh) invariant.push(...m.matrixWorld.toArray());
      });
      assert.ok(invariant.length > 80 && invariant.every(Number.isFinite));
      return invariant;
    };
    const two = pose(0.37, "");
    for (let n = 0; n <= 100; n++) {
      const s = storageEvent(n / 100);
      assert.ok(!s.one || !s.longer);
      if (s.carried) assert.equal(s.six, 0);
      pose(n / 100, n % 2 ? "p1" : "");
    }
    assert.deepEqual(pose(0.37, "p6"), two);
  } finally {
    scene.dispose();
  }
});
import { branchEvent, branchTipScene } from "../../app/body/branchTip";
import { releasingAt } from "../../app/body/glycogenStudy";
import { terminal, attachedO } from "../../app/body/sugarChain";
test("The ring changes its partner at the end of an intact glycogen branch", () => {
  assert.ok(Math.abs(terminal.distanceTo(attachedO) - 0.144) < 1e-5);
  for (let i = 0; i <= 200; i++) {
    const t = i / 200;
    for (const split of [true, false]) {
      const a = branchEvent(t, split);
      assert.ok(a.joined >= 0 && a.paired >= 0 && a.joined + a.paired <= 1.00001);
      if (a.joined === 1) assert.ok(a.unit.length() < 1e-8 && a.turn === 0);
      if (a.paired === 1) assert.ok(a.unit.distanceTo(a.other) < 1e-8);
    }
  }
  assert.deepEqual(
    [false, true].map((split) => [branchEvent(0, split).joined, branchEvent(1, split).joined]),
    [
      [0, 1],
      [1, 0],
    ],
  );
  const f = timeline("meal", 75, false, null, "mixed")[20];
  const scene = branchTipScene();
  for (const reverse of [false, true]) {
    const d = studyFor(
      "liver",
      "branch-tip~lobule!!hepatocyte-4" + (reverse ? "~~split" : ""),
      "meal",
      true,
    )!;
    assert.equal(d.parent, "lobule~~hepatocyte-4");
    const selected = studyFor("liver", targetAddress(d, "enzyme"), "meal", true)!;
    assert.equal(selected.glycogen?.split, reverse);
    for (const t of [0, 0.415, 0.46, 0.58, 0.8, 1]) {
      scene.update(f, 0, 0, "", 1, t, false, d);
      const link = scene.group.getObjectByName("link")!;
      assert.equal(link.visible, branchEvent(t, reverse).joined > 0);
      assert.ok(scene.follow!.distanceTo(branchEvent(t, reverse).unit) < 1e-9);
    }
  }
  scene.dispose();
});
test("Liver and muscle choose which end reaction to illustrate from their individual transfers", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  assert.equal(releasingAt(meal[20], false, ""), true);
  assert.equal(releasingAt(meal[20], false, "making"), false);
  assert.equal(releasingAt(meal[20], true, ""), false);
  const run = timeline("run", 65);
  assert.equal(releasingAt(run[120], true, ""), true);
  for (const t of [run, meal, timeline("meal", 75, false, "walk", "mixed")]) {
    assert.equal(t[0].muscleFuel, undefined);
    for (let i = 1; i < t.length; i++) {
      const f = t[i],
        a = f.muscleFuel!;
      assert.ok(Math.abs(f.muscleStore - t[i - 1].muscleStore - a.made + a.split) < 1e-7);
    }
  }
});
test("From the ventricle and both sides of the pulmonary turn the same cells advance into both branches", () => {
  const blood = valveBlood({}),
    outlet = pulmonaryOutlet();
  const trunk = outlet.group.getObjectByName("Pulmonary outlet")!;
  const view = studyFor("heart", "lung-outlet~lung-loop!chambers!trunk", "run")!;
  const f = timeline("run", 60)[48];
  const mesh = blood.group.getObjectByName("Passing pulmonary") as T.InstancedMesh;
  const c = heartCycle({ heartRate: 138, strokeVolume: 85, map: 99, sympathetic: 0.62 });
  const positions = (sample: T.InstancedMesh) => {
    const points: T.Vector3[] = [];
    for (let i = 0; i < sample.count; i++) {
      const m = new T.Matrix4();
      sample.getMatrixAt(i, m);
      if (new T.Vector3().setFromMatrixScale(m).x > 0.025)
        points.push(new T.Vector3().setFromMatrixPosition(m));
    }
    return points;
  };
  try {
    for (const phase of [0.19, 0.28, 0.34]) {
      blood.update(c, phase, "rv", "");
      assert.ok(mesh.visible);
      const seen = positions(mesh);
      assert.ok(seen.some((v) => v.y > 16 && v.z < 0));
      for (const side of ["pulmonary-root", "lung-split"] as const) {
        outlet.update(f, 0, 0, "", 1, phase, false, {
          ...view,
          pulse: c,
          outletView: { side, position: 0.5 },
        });
        for (const branch of ["rightA", "leftA"]) {
          const points = positions(trunk.getObjectByName(branch) as T.InstancedMesh);
          assert.ok(points.length > 20 && points.some((p) => p.z < -14));
          for (const p of points)
            assert.ok(
              seen.some((q) => p.distanceTo(q) < 0.0001),
              side + " " + branch,
            );
        }
      }
    }
  } finally {
    outlet.dispose();
    blood.dispose();
  }
});
import { bodyBend } from "../../app/body/bend";

test("The stomach window describes a delivery only when material crosses its outlet", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  const drink = timeline("drink", 600);
  const ring = crossSection(pylorusAt / crossSection(1).s);
  for (const sample of [meal[0], drink[0], meal[48], drink[24], drink[220]]) {
    let sent = false;
    for (let pct = 0; pct < 100; pct++) {
      const a = entryAt(sample, (squeezeSeconds * pct) / 100);
      if (outletAction(a) === "Into intestine") {
        sent = true;
        assert.ok(passing(ring, a).fluid > 0.01);
      }
    }
    assert.equal(sent, sample === meal[48] || sample === drink[24]);
  }
});
test("A portion passes the same gate and moves into the bend on the body", () => {
  const s = bodyBend(),
    meal = timeline("meal", 75, false, null, "mixed"),
    sip = timeline("drink", 600)[24];
  const stream = s.group.getObjectByName("portion") as T.Mesh;
  const section = (after: number) => {
    const p = stream.geometry.getAttribute("position"),
      uv = stream.geometry.getAttribute("uv");
    const box = new T.Box3(),
      where = (pylorusAt + after) / crossSection(1).s;
    let nearest = Infinity;
    for (let i = 0; i < uv.count; i++) {
      const delta = Math.abs(uv.getX(i) - where);
      if (delta > nearest) continue;
      if (delta < nearest) {
        nearest = delta;
        box.makeEmpty();
      }
      box.expandByPoint(new T.Vector3().fromBufferAttribute(p, i));
    }
    return box;
  };
  const width = (d: number) => section(d).getSize(new T.Vector3()).length();
  for (const f of [meal[48], sip]) {
    s.update(f, 0, 0, "", 1, 0.7 * squeezeSeconds);
    const throat = section(0);
    assert.ok(
      throat.getCenter(new T.Vector3()).distanceTo(crossSection(pylorusAt / crossSection(1).s).p) < 2,
    );
    assert.ok(width(0) > 3 && stream.visible);
    const before = width(20);
    s.update(f, 0, 0, "", 1, 0.94 * squeezeSeconds);
    assert.ok(width(0) < 0.15);
    assert.ok(width(20) > 1.4 * before);
    s.group.updateMatrixWorld(true);
    const pick = crossSection(papillaAt / crossSection(1).s).p;
    assert.ok(s.pick(new T.Raycaster(pick.clone().add(new T.Vector3(0, 0, 160)), new T.Vector3(0, 0, -1))));
  }
  s.update(meal[0], 0, 0, "", 1, 0.7 * squeezeSeconds);
  assert.ok(width(0) < 0.15 && width(20) < 0.15);
  s.dispose();
});
test("The moving wall and the cells on its cut keep their site through magnification and return", () => {
  const model = intestineScene(true),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const site = "villus-5673";
  const step = (site: string, atTip: boolean, open = 0, elapsed = 0) => {
    const study = studyFor("gut", address("tunnel", "", site), "meal", true)!;
    model.update(f, elapsed, 0, study.target, open, 0, false, { ...study, atTip });
    model.group.updateMatrixWorld(true);
    return study;
  };
  const mesh = (name: string) => model.group.getObjectByName(name) as T.InstancedMesh;
  const read = (m: T.InstancedMesh, i: number) => {
    const a = new T.Matrix4();
    m.getMatrixAt(i, a);
    return a;
  };
  step(site, true);
  const patch = mesh("epithelial layer"),
    core = mesh("villus-core"),
    all = mesh("villi"),
    near = mesh("nearby-villi");
  const [cells, gobs, drops] = patch.children.filter(
    (x) => x instanceof T.InstancedMesh,
  ) as T.InstancedMesh[];
  const cam = new T.PerspectiveCamera(27, 1.5, 0.15, 500);
  cam.position.set(1.552, 1.481, 7.055);
  cam.lookAt(0, 0, 0);
  cam.updateMatrixWorld();
  const cast = (obj: T.InstancedMesh, i: number) => {
    const screen = new T.Vector3()
      .setFromMatrixPosition(read(obj, i))
      .applyMatrix4(obj.matrixWorld)
      .project(cam);
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2(screen.x, screen.y), cam);
    return model.pick(ray);
  };
  assert.deepEqual(patch.matrixWorld, core.matrixWorld);
  assert.ok(!all.visible && near.visible && patch.visible);
  assert.equal(near.count, 120);
  assert.deepEqual(read(near, 0), read(all, 5673 - 5 * 108 - 5));
  assert.ok(cells.count > gobs.count && gobs.count > 0);
  assert.equal(drops.count, gobs.count * 6);
  assert.ok(Array.from({ length: gobs.count }, (_, i) => i).some((i) => cast(drops, i * 6) === "goblet"));
  const n = cells.count,
    at = read(cells, 83);
  const selected = step(site + "-goblet", true);
  assert.equal(selected.tipCell, "goblet");
  assert.equal(selected.tipFlow, undefined);
  assert.equal(step(site + "-epithelium", true, 1).tipCell, "epithelium");
  assert.ok(cells.count < n);
  step(site, true, 0, 0.4);
  assert.equal(cells.count, n);
  assert.deepEqual(at, read(cells, 83));
  assert.deepEqual(patch.matrix, read(all, 5673));
  assert.deepEqual(core.matrixWorld, patch.matrixWorld);
  step(site, false);
  assert.ok(all.visible && !patch.visible && !near.visible);
  assert.equal(step("villus-16632-goblet", false).tipCell, undefined);
  model.dispose();
});
test("The tracer enters a visible absorptive cell and reaches the correct side of its membrane", () => {
  const passage = intestineScene(true);
  const mixed = timeline("meal", 75, false, null, "mixed")[48],
    drink = timeline("drink", 600)[48];
  const root = passage.group.getObjectByName("villus-core")!;
  const patch = passage.group.getObjectByName("lining-contact")!;
  let start: T.Matrix4 | undefined;
  for (const material of ["glucose", "amino", "fat", "water"] as const) {
    const water = material === "water";
    const d = studyFor("gut", "tunnel~tunnel~uptake~" + material, water ? "drink" : "meal", true)!;
    for (const [phase, y] of [
      [0.21, 1],
      [0.33, 0],
      [0.45, -1],
      [0.21, 1],
    ]) {
      passage.update(water ? drink : mixed, 0, 0, d.target, 0.29, phase, false, d);
      passage.group.updateMatrixWorld(true);
      const cell = patch.getObjectByName("absorbing-cell")!;
      assert.ok(patch.visible && cell.visible);
      const local = patch.userData.position.clone().applyMatrix4(cell.matrix.clone().invert());
      assert.ok(local.distanceTo(new T.Vector3(0, y, 0)) < 1e-6);
      assert.ok(passage.follow!.distanceTo(patch.localToWorld(patch.userData.position.clone())) < 1e-6);
      if (!water) {
        start ??= root.matrix.clone();
        assert.deepEqual(root.matrix, start);
      }
    }
  }
  passage.update(mixed, 0, 0, "", 1);
  assert.ok(!patch.visible);
  passage.dispose();
});
import { stomachEye } from "../../app/body/stomachCavity";
test("Through the inlet uses the opened stomach’s own folds, fluid, secretion and wave", () => {
  const food = timeline("meal", 75, false, null, "mixed")[36],
    water = timeline("drink", 600)[36],
    empty = timeline("run", 60)[36];
  const s = stomachScene();
  const d = studyFor("stomach", "cutaway~cutaway~~inside", "meal", true)!;
  assert.equal(d.lumen, true);
  const picked = studyFor("stomach", targetAddress(d, "juice"), "meal", true)!;
  assert.equal(picked.target, "juice");
  assert.equal(picked.lumen, true);
  assert.equal(picked.parent, "cutaway");
  const mesh = s.group.getObjectByName("lining") as T.Mesh;
  const liquid = s.group.children.filter(
    (o) => o.name === "meal" && !(o instanceof T.InstancedMesh) && !o.userData.intake,
  ) as T.Mesh[];
  const [front, top, , waterTop] = liquid;
  const trail = s.group.children.find((o) => o.userData.stream === 1) as T.Mesh;
  const coords = (m: T.Mesh) => m.geometry.getAttribute("position").array.slice();
  const visit = (u: number, phase = 0.55, f = food) => {
    s.update(f, 0, 0, "", u, squeezeSeconds * phase, false, d);
    s.group.updateMatrixWorld(true);
  };
  const outer = () => {
    s.update(food, 0, 0, "", 0, squeezeSeconds * 0.55);
    s.group.updateMatrixWorld(true);
  };
  outer();
  const shut = coords(mesh),
    normal = s.group.matrixWorld.clone();
  assert.ok(front.visible && top.visible);
  visit(0.27);
  assert.ok(!front.visible && top.visible && !waterTop.visible);
  assert.deepEqual(coords(mesh), shut);
  const a = coords(top),
    bead = coords(trail);
  for (const u of [0, 0.18, 0.35, 0.6, 0.8, 1]) {
    visit(u);
    const { eye, aim } = stomachEye(u, gastricState(food).fill);
    const world = eye.applyMatrix4(s.group.matrixWorld);
    assert.ok(world.distanceTo(new T.Vector3(0, 0, 0.23)) < 1e-6);
    assert.ok(aim.applyMatrix4(s.group.matrixWorld).z < 0);
    assert.deepEqual(coords(top), a);
    assert.deepEqual(coords(trail), bead);
  }
  visit(0.6, 0.62);
  assert.notDeepEqual(coords(top), a);
  assert.notDeepEqual(coords(trail), bead);
  visit(0.6, 0.55, water);
  assert.ok(waterTop.visible && !top.visible);
  visit(0.6, 0.55, empty);
  assert.ok(!s.group.children.some((o) => o.name === "meal" && o.visible));
  outer();
  assert.deepEqual(s.group.matrixWorld, normal);
  assert.deepEqual(coords(mesh), shut);
  s.dispose();
});
import { sheet } from "../../app/body/tissue";
import { mealSurface } from "../../app/body/stomachCavity";
test("The stomach waterline finds either triangle even where the pool extends unevenly under a fold", () => {
  const pool = sheet(2, 1);
  // One narrow row followed by a long, twisted extension.
  [
    [0, 1, 5],
    [3, 7, 6],
    [0, 8, 4],
    [3, 2, 3],
    [0, 5, -10],
    [3, 0, -3],
  ].forEach(([x, y, z], i) => pool.points.setXYZ(i, x, y, z));
  const surface = mealSurface(pool);
  for (const u of [0.18, 0.31, 0.82])
    for (const v of [0.04, 0.2, 0.52, 0.67, 0.94]) {
      const p = surface.sample(u, v, new T.Vector3());
      assert.ok(Math.abs(surface.height(p) - p.y) < 0.0001);
    }
  pool.g.dispose();
});
test("The stomach waterline on the actual folds responds to a squeeze and a smaller pool, then clears", () => {
  const food = timeline("meal", 75, false, null, "mixed"),
    water = timeline("drink", 600),
    empty = timeline("run", 60);
  const s = stomachScene(),
    ride = studyFor("stomach", "cutaway~cutaway~~inside", "meal", true)!;
  const lining = (s.group.getObjectByName("lining") as T.Mesh).geometry;
  const gap = lining.getAttribute("abovePool"),
    points = lining.getAttribute("position");
  const visit = (f: (typeof food)[number], phase: number) => {
    s.update(f, 0, 0, "", 0.95, squeezeSeconds * phase, false, ride);
    const edge = Array.from(gap.array).flatMap((d, i) => (Math.abs(d) < 0.8 ? [points.getY(i)] : []));
    assert.ok(edge.length > 100);
    assert.ok(gap.array.every(Number.isFinite));
    return edge.reduce((a, b) => a + b) / edge.length;
  };
  const initial = visit(food[48], 0.46),
    at = gap.array.slice();
  visit(food[48], 0.82);
  assert.notDeepEqual(gap.array, at);
  assert.ok(visit(food[120], 0.46) < initial - 8);
  assert.ok(visit(water[48], 0.46) < visit(water[10], 0.46) - 10);
  visit(food[48], 0.46);
  assert.deepEqual(gap.array, at);
  s.update(empty[48], 0, 0, "", 0.95, squeezeSeconds * 0.46, false, ride);
  assert.ok(gap.array.every((d) => d > 10));
  visit(food[48], 0.46);
  s.update(food[48], 0, 0, "", 0.95, squeezeSeconds * 0.46);
  assert.ok(gap.array.every((d) => d > 10));
  s.dispose();
});
import { intakeEye } from "../../app/body/stomachCavity";
import { arrivalWave, arrivalPoint } from "../../app/body/receiving";
import { fillingInlet } from "../../app/body/receiving";
test("Looking up from the pool, the inlet opens for each swallow without exposing the outside wall", () => {
  const meal = timeline("meal", 75, false, null, "mixed")[0],
    water = timeline("drink", 600)[0];
  const s = stomachScene(),
    d = studyFor("stomach", "swallow~body", "meal", true)!;
  const camera = new T.PerspectiveCamera(85, 930 / 642, 0.02, 500);
  camera.position.set(0, 0, 0.23);
  camera.updateMatrixWorld();
  const ray = new T.Raycaster();
  function view(frame: number, late = false, f = meal) {
    s.update(f, 0, 0, "", 0.08, 0, late, { ...d, lumen: true, arrival: frame / 330 });
    s.group.updateMatrixWorld(true);
    function first(y: number) {
      ray.setFromCamera(new T.Vector2(472 / 465 - 1, 1 - y / 321), camera);
      return ray
        .intersectObjects(s.group.children, true)
        .find(
          (h) =>
            h.object.visible && (h.object as T.Mesh<T.BufferGeometry, T.Material>).material?.opacity > 0.02,
        )!;
    }
    assert.equal(first(206).object.name, "lining");
    return first(290);
  }
  const rest = view(0),
    open = view(6),
    held = view(6, true);
  assert.equal(rest.object.name, "entry");
  assert.equal(open.object.name, "entry");
  assert.ok(open.distance > rest.distance + 5);
  assert.ok(Math.abs(held.distance - rest.distance) < 0.01);
  // Compare with the start of the next swallow. The eye rises with the pool.
  assert.ok(Math.abs(view(28).distance - view(30).distance) < 0.01);
  const sip = s.group.children.find((o) => o.userData.intake)!;
  view(6, true, water);
  assert.equal(sip.visible, false);
  view(12, true, water);
  assert.equal(sip.visible, true);
  for (const late of [true, false]) {
    let prev = 0;
    for (let j = 0; j <= 300; j++) {
      const t = j / 300,
        { travel, phase } = fillingInlet(t, late);
      assert.ok(travel >= prev);
      if (phase.waiting && phase.open === 0) assert.equal(travel, 0);
      if (t >= 0.5) assert.equal(travel, t);
      prev = travel;
    }
  }
  s.dispose();
});
import { arrivalView, fallPosition } from "../../app/body/receiving";
test("Follow one arrival keeps the falling contents in view on a narrow phone", () => {
  const camera = new T.PerspectiveCamera(85, 390 / 752, 0.02, 500);
  camera.position.z = 0.23;
  camera.updateMatrixWorld();
  for (const late of [true, false])
    for (const water of [true, false]) {
      let previous = 0;
      for (let j = 0; j <= 300; j++) {
        const t = j / 300,
          tilt = arrivalView(t, water, late);
        assert.ok(tilt >= previous && tilt <= previous + 5);
        previous = tilt;
        const { travel } = fillingInlet(t, late);
        const at = fallPosition(travel, water) - (water ? 0.14 : 0);
        if (at < 0.13 || at > 1) continue;
        for (const fill of [0.04, 0.64, 1]) {
          const p = arrivalPoint(new T.Vector3(), at, -63 + 52 * fill);
          p.applyMatrix4(intakeEye(tilt / 100, fill).frame).project(camera);
          assert.ok(Math.abs(p.x) < 0.52 && Math.abs(p.y) < 0.45 && p.z < 1);
        }
      }
      assert.equal(previous, 100);
    }
});
test("A sip loses its boundary in the pool and chewed pieces settle at different speeds", () => {
  const water = timeline("drink", 600)[0],
    meal = timeline("meal", 75, false, null, "mixed")[0];
  const s = stomachScene(),
    d = studyFor("stomach", "swallow~body", "meal", true)!;
  const jet = s.group.children.find((o) => o.userData.intake) as T.Mesh;
  const exposure = jet.geometry.getAttribute("color");
  const bubbles = s.group.children.find(
    (o) => o instanceof T.InstancedMesh && o.name === "meal" && o.userData.entrained,
  ) as T.InstancedMesh;
  const crumbs = s.group.children.filter((o) => o.userData.crumb) as T.InstancedMesh[];
  const update = (f: typeof meal, t: number, inside = true) =>
    s.update(f, 0, 0, "", 0.48, 0, false, { ...d, arrival: t / 330, lumen: inside });
  update(water, 165);
  assert.ok(jet.visible && exposure.array.every((v) => v === 1));
  const before = bubbles.count;
  update(water, 173);
  assert.ok(
    exposure.array.some((v) => v === 0) &&
      exposure.array.some((v) => v > 0 && v < 1) &&
      exposure.array.some((v) => v === 1),
  );
  assert.ok(bubbles.count > before + 10 && bubbles.count <= bubbles.instanceMatrix.count);
  const contact = exposure.array.slice();
  update(water, 173, false);
  assert.deepEqual(exposure.array, contact);
  update(water, 180);
  assert.ok(!jet.visible && bubbles.count < before + 5);
  update(water, 173);
  assert.deepEqual(contact, exposure.array);
  const drop = (frame: number) => {
    update(meal, frame);
    assert.ok(!jet.visible && !bubbles.visible);
    const a = new T.Matrix4(),
      b = new T.Matrix4();
    // During the second arrival, the new group precedes the original
    // one in the instance array. Measure spacing in units of its size.
    crumbs[0].getMatrixAt(0, a);
    crumbs[7].getMatrixAt(0, b);
    return {
      rotation: new T.Quaternion().setFromRotationMatrix(new T.Matrix4().extractRotation(a)),
      spacing:
        new T.Vector3().setFromMatrixPosition(a).distanceTo(new T.Vector3().setFromMatrixPosition(b)) /
        new T.Vector3().setFromMatrixScale(a).x,
    };
  };
  const mouth = drop(12),
    falling = drop(18),
    impact = drop(23);
  assert.ok(mouth.rotation.angleTo(falling.rotation) > 0.25);
  assert.ok(impact.spacing > falling.spacing * 1.15);
  assert.deepEqual(drop(12), mouth);
  s.dispose();
});
test("Filling from inside keeps the incoming bite, liquid impact and wall in the section's coordinates", () => {
  const food = timeline("meal", 75, false, null, "mixed")[0],
    water = timeline("drink", 600)[0];
  const s = stomachScene(),
    d = studyFor("stomach", "swallow~body", "meal", true)!;
  const parts = s.group.children.filter((o) => o.userData.crumb) as T.InstancedMesh[];
  const sip = s.group.children.find((o) => o.userData.intake) as T.Mesh;
  const [front, top, , waterTop] = s.group.children.filter(
    (o) => o.name === "meal" && !(o instanceof T.InstancedMesh) && !o.userData.intake,
  ) as T.Mesh[];
  const mark = (frame: number, u: number, inside = true, f = food) => {
    const arrival = frame / 330,
      load = gastricState(atArrival(f, arrival));
    s.update(f, 0, 0, "", u, 0, false, { ...d, lumen: inside, arrival });
    s.group.updateMatrixWorld(true);
    if (inside) {
      const { eye, aim } = intakeEye(u, load.fill);
      assert.ok(eye.applyMatrix4(s.group.matrixWorld).distanceTo(new T.Vector3(0, 0, 0.23)) < 1e-6);
      assert.ok(aim.applyMatrix4(s.group.matrixWorld).z < 0);
      assert.ok(!front.visible);
    }
    assert.equal(
      sip.visible,
      f === water && receiving(arrival).through > 0 && receiving(arrival).through < 0.98,
    );
    assert.equal(waterTop.visible, f === water);
    assert.equal(top.visible, f === food);
    return parts.map((m) => Array.from(m.instanceMatrix.array.slice(0, m.count * 16)));
  };
  for (const frame of [food, water]) {
    const id = frame === food ? "meal" : "drink";
    const fromPool = studyFor("stomach", "cutaway~cutaway~~pool", id, true)!;
    assert.ok(fromPool.facingInlet && fromPool.lumen);
    for (const tilt of [0, 0.27, 0.58, 0.97]) {
      const arrived = mark(330, tilt, true, frame);
      const eye = s.group.matrixWorld.clone();
      const skin = (frame === food ? top : waterTop).geometry.attributes.position;
      const freeSurface = skin.array.slice();
      s.update(frame, 0, 0, "", tilt, 0, false, fromPool);
      s.group.updateMatrixWorld(true);
      assert.ok(eye.equals(s.group.matrixWorld));
      assert.deepEqual(skin.array, freeSurface);
      assert.deepEqual(
        parts.map((m) => Array.from(m.instanceMatrix.array.slice(0, m.count * 16))),
        arrived,
      );
      const travel = studyFor("stomach", "cutaway~cutaway~~inside", id, true)!;
      s.update(frame, 0, 0, "", tilt, 0, false, travel);
      s.group.updateMatrixWorld(true);
      assert.ok(!eye.equals(s.group.matrixWorld));
    }
  }
  const pose = mark(165, 0.94, false);
  assert.ok(front.visible);
  assert.equal(parts.length, 19);
  for (const u of [0, 0.55, 1]) assert.deepEqual(mark(165, u), pose);
  const surface = top.geometry.getAttribute("position").array.slice();
  mark(165, 0.25);
  assert.deepEqual(top.geometry.getAttribute("position").array, surface);
  const dry = mark(163, 0.55);
  assert.notDeepEqual(mark(171, 0.55), dry);
  const spot = arrivalPoint(new T.Vector3(), 1, 0);
  for (const liquid of [true, false]) {
    assert.equal(arrivalWave(0.5, liquid), undefined);
    const push = arrivalWave(0.7, liquid)!;
    assert.ok(push(spot.x, spot.z) < -1);
    assert.ok(push(spot.x + (liquid ? 4.6 : 6.64), spot.z) > 1);
    assert.equal(push(spot.x + 56, spot.z), 0);
    assert.equal(arrivalWave(1, liquid), undefined);
  }
  for (const n of [0, 21, 50, 165, 170, 299, 330]) {
    mark(n, 0.87, true, water);
    assert.ok(parts.every((m) => !m.visible && m.count === 0));
  }
  assert.deepEqual(mark(165, 0.58), pose);
  s.dispose();
});
test("Selectable mouthfuls intersect the surface in both views and soften on the meal clock", () => {
  const meal = timeline("meal", 75, false, null, "mixed"),
    s = stomachScene();
  const target = studyFor("stomach", "cutaway~~bite-7", "meal", true)!;
  const all = s.group.children.filter((m) => m.name === "chosen-bite") as T.InstancedMesh[];
  const [front, top] = s.group.children.filter(
    (m) => m.name === "meal" && !(m instanceof T.InstancedMesh) && !m.userData.intake,
  ) as T.Mesh[];
  const sample = (n: number, inside = true, phase = 0.61) => {
    const f = meal[n];
    s.update(f, 0, 0, "bite-7", inside ? 0.95 : 1, squeezeSeconds * phase, false, {
      ...target,
      lumen: inside,
    });
    assert.equal(front.visible, !inside);
    assert.ok(all.length === 19 && all.every((o) => o.visible) && top.visible);
    const liquid = -63 + 52 * gastricState(f).fill;
    let low = Infinity,
      high = -Infinity,
      volumeScale = 0;
    const positions = all.map((m) => {
      const x = new T.Matrix4();
      m.getMatrixAt(0, x);
      const p = m.geometry.getAttribute("position"),
        q = new T.Vector3();
      for (let i = 0; i < p.count; i += 3) {
        q.fromBufferAttribute(p, i).applyMatrix4(x);
        low = Math.min(low, q.y - liquid);
        high = Math.max(high, q.y - liquid);
      }
      volumeScale += Math.abs(x.determinant());
      return x.toArray();
    });
    assert.ok(low < 0.5 && high > -0.5);
    const shadow = top.geometry.getAttribute("color");
    assert.ok(shadow.array.some((x) => x < 0.6));
    return { positions, volumeScale };
  };
  const first = sample(0);
  assert.deepEqual(sample(0, false), first);
  const mixed = sample(24);
  assert.deepEqual(sample(24, false), mixed);
  const separated = sample(48);
  assert.equal(meal[48].time, 24 * 60);
  assert.ok(separated.volumeScale < mixed.volumeScale && mixed.volumeScale < first.volumeScale);
  assert.notDeepEqual(sample(48, true, 0.14).positions, separated.positions);
  assert.deepEqual(sample(0), first);
  const sip = timeline("drink", 600)[0];
  s.update(sip, 0, 0, "", 0.95, 0, false, { ...target, lumen: true });
  assert.ok(all.every((o) => !o.visible));
  s.dispose();
});
import { localPicture } from "../../app/body/gallery";
import { localTitle } from "../../app/body/activities";
test("Meal and Water distinguish the filling replay and a visit to the current contents", () => {
  const drink = timeline("drink", 550),
    meal = timeline("meal", 60, false, null, "mixed");
  const local = (water: boolean) =>
    organEntries("stomach", water ? "drink" : "meal", !water, water ? drink[26] : meal[32], "Carbs");
  const here = local(false),
    other = local(true);
  assert.deepEqual(
    here.map((x) => sceneKey(x.place)),
    ["cavity", "filling"],
  );
  assert.deepEqual(
    other.map((x) => sceneKey(x.place)),
    ["cavity", "filling"],
  );
  assert.equal(entryViews("meal", false, null, meal[32])[0].key, here[0].key);
  for (const { key, place } of other) {
    assert.equal(key, localPicture(place, "drink"));
    assert.notEqual(key, previewId(place));
    assert.doesNotMatch(localTitle(place, "drink"), /food|bite|meal/);
    for (const c of ids) assert.equal(available(place, c), c === "drink" || c === "meal");
  }
  const [c, f] = here.map(({ place }) => new URL(sampleFor(place).href, "http://localhost").searchParams);
  assert.equal(c.get("angle"), "gastric-cavity");
  assert.equal(c.get("cut"), "95");
  assert.equal(f.get("angle"), "inside-filling");
  assert.equal(f.get("filling"), "165");
  assert.ok(nearOrgan(here[1].place, "stomach", "swallow"));
});

test("the insulin replay uses the independent blood pools and bounds its bookmark", async () => {
  const { signalStops, signalBookmark, signalIndex, signalOrigin } =
    await import("../../app/body/InsulinJourney");
  const cut = address("pancreas-cut", "surface", "cluster-12") + "~wall";
  const source = address("islet", cut, "beta-3") + "~network";
  const view = address("beta-release", source, "blood");
  assert.equal(signalOrigin(cut)?.source?.vein, "Splenic vein");
  const packet = signalOrigin(view, 0.83);
  assert.deepEqual(packet?.release, { view, phase: 0.83 });
  assert.equal(packet?.source?.view, cut);
  const general = signalOrigin(address("beta-release", "islet~~beta-8"), 0.83);
  assert.ok(general?.release && !general.source);
  for (const bad of [undefined, 0, 0.48, 1.1, NaN]) assert.equal(signalOrigin(view, bad), undefined);
  assert.equal(signalOrigin(view + "~held", 0.92), undefined);
  assert.equal(signalOrigin(address("beta-release", "pancreas-cut"), 0.92), undefined);
  const position = (suffix: string) =>
    signalBookmark(new URLSearchParams("case=meal&watch=insulin&signalAt=" + suffix));
  assert.equal(position("0"), 0);
  const nested = (suffix: string) =>
    signalBookmark(new URLSearchParams("case=meal&watch=insulin&organ=muscle&signalFrom=" + suffix));
  assert.equal(nested("946&phase=.81"), 946);
  for (const invalid of ["-1", "990.5", "1001", "840&signalAt=345", "240&pair=1"])
    assert.equal(nested(invalid), undefined);
  assert.equal(position("740&signalFrom=930"), undefined);
  assert.equal(position("1000"), 1000);
  for (const invalid of ["1001", "x", "-1", "35.5", "9&pair=1", "50&organ=heart"])
    assert.equal(position(invalid), undefined);
  assert.equal(signalStops[signalIndex(377)].metric, "venousInsulin");
  assert.equal(signalStops[signalIndex(567)].metric, "lungInsulin");
  assert.equal(signalStops[signalIndex(823)].metric, "action");
  assert.equal(signalStops[signalIndex(1000)].metric, "mealMuscle");
});
test("the four valve close-ups follow the heart's own filling and ejection intervals", async () => {
  const { signalStops, signalBeat, signalPart } = await import("../../app/body/InsulinJourney");
  const { insulinWindows } = await import("../../app/body/mealWindows");
  for (const heartRate of [70, 134]) {
    const c = heartCycle({ heartRate, strokeVolume: 76, map: 90, sympathetic: heartRate > 90 ? 0.67 : 0.18 });
    for (const [i, valve, first, last, ventricle] of [
      [3, "tricuspid", "liver", "heart", "rv"],
      [4, "pulmonary", "heart", "lungs", "rv"],
      [5, "mitral", "lungs", "heart", "lv"],
      [6, "aortic", "heart", "muscle", "lv"],
    ] as const) {
      const start = signalStops[i].at,
        end = signalStops[i + 1].at;
      assert.equal(signalPart(valve, "heart"), ventricle);
      assert.deepEqual(
        insulinWindows(undefined, valve).map((v) => v.key),
        [first, last],
      );
      for (let n = start; n < end; n += 5) {
        const phase = signalBeat(c, i, n)!;
        assert.ok(phase >= 0 && phase < 1);
        assert.equal(c.open[valve][Math.floor(phase * c.samples)], 1);
      }
      assert.notEqual(signalBeat(c, i, start), signalBeat(c, i, end - 1));
    }
    assert.equal(signalBeat(c, 7, 831), undefined);
  }
});
test("the camera in the colon keeps its parent selection and water responds to contact time", async () => {
  const { poolDepth } = await import("../../app/body/colonContents");
  const start = "colon-path~large~transverse";
  const view = address("colon-path", start) + "~~inside";
  const inside = studyFor("gut", view, "meal")!;
  assert.equal(inside.lumen, true);
  assert.equal(inside.parent, start);
  const seen = studyFor("gut", targetAddress(inside, "fluid"), "meal")!;
  assert.equal(seen.target, "fluid");
  assert.equal(seen.lumen, true);
  const back = studyFor("gut", address("flora", targetAddress(inside, "fluid")), "meal")!;
  assert.equal(back.parent, targetAddress(inside, "fluid"));
  assert.equal(studyFor("gut", view, "drink"), null);
  const water = (h: number, fast: boolean, withFibre = true) => {
    const f = colonAt([{ hour: 5, share: 1 }], h, fast, withFibre);
    return poolDepth(sampleShape(f).fluid, f.filled);
  };
  assert.equal(water(4, false), 0);
  assert.ok(water(6, false) > water(12, false));
  assert.ok(water(26, false) < water(26, true));
  assert.equal(water(12, true, false), water(12, true));
});
import { glomerulusScene, prepareGlomerulus } from "../../app/body/glomerulus";
test("every reference podocyte has a neighbouring capillary region and a way back from the slit", async () => {
  await prepareGlomerulus();
  const scene = glomerulusScene(),
    f = timeline("drink", 600)[45];
  try {
    const parent = address("nephron", address("kidney", "surface~kidney-right", "pyramid-9"), "filter");
    for (const n of Array.from({ length: 15 }, (_, i) => i + 1)) {
      for (const kind of ["cell", "loop"]) {
        const target = kind + "-" + n,
          path = address("glomerulus", parent, target);
        const d = studyFor("kidneys", path, "drink")!;
        assert.equal(d.target, target);
        assert.equal(d.parent, parent);
        assert.equal(d.scope, "Both kidneys");
        assert.equal(studyFor("kidneys", address("filter-wall", path), "drink")!.parent, path);
        const hit = scene.group.getObjectByName(target) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
        scene.update(f, 0, 0, target, 1);
        assert.ok(hit.geometry.index!.count > 210);
        assert.equal(hit.material.opacity, 1);
        assert.equal(
          (scene.group.getObjectByName("cup") as T.Mesh<T.BufferGeometry, T.Material>).material.transparent,
          true,
        );
        const nearby = scene.group.getObjectByName((kind === "cell" ? "loop" : "cell") + "-" + n) as T.Mesh<
          T.BufferGeometry,
          T.Material
        >;
        assert.ok(nearby.material.opacity < 0.1);
        assert.equal(studyFor("kidneys", targetAddress(d, d.targetGroup!), "drink")!.target, "");
      }
    }
    for (const target of ["cell-0", "cell-16", "loop-2abc", "loop-01"])
      assert.equal(studyFor("kidneys", address("glomerulus", parent, target), "drink")!.target, "");
    const ray = new T.Raycaster(new T.Vector3(0, 0, 70), new T.Vector3(0, 0, -1));
    scene.update(f, 0.1, 0, "", 0);
    scene.group.updateMatrixWorld();
    assert.equal(scene.pick(ray), "cup");
    scene.update(f, 0.1, 0, "", 1);
    scene.group.updateMatrixWorld();
    assert.match(scene.pick(ray)!, /^(cell|loop)-/);
  } finally {
    scene.dispose();
  }
});
test("vessel windows reveal opposite currents and each red cell stays inside its own wall", async () => {
  await prepareGlomerulus();
  const scene = glomerulusScene(),
    f = timeline("drink", 600)[45];
  try {
    scene.update(f, 0, 0, "", 1);
    const probes = ["inlet", "exit"].map((id) => {
      const wall = scene.group.getObjectByName(id) as T.Mesh;
      const cells = wall.parent!.children.find(
        (m) => m.name === id && m instanceof T.InstancedMesh,
      ) as T.InstancedMesh;
      const matrix = new T.Matrix4();
      const at = (i: number) => {
        cells.getMatrixAt(i, matrix);
        return new T.Vector3().setFromMatrixPosition(matrix);
      };
      return { wall, cells, at, before: at(2), dir: id === "inlet" ? -1 : 1 };
    });
    scene.update(f, 0.025, 0, "", 1);
    for (const { at, before, dir } of probes) assert.ok((at(2).y - before.y) * dir > 0.04);
    for (let step = 0; step < 10; step++) {
      // Four transverse rays must meet the actual reference wall before
      // leaving the vessel. Sample the centres before and after each wrap.
      for (const { wall, at, dir, cells } of probes) {
        const axis = dir === -1 ? new T.Vector3(0.5, 0.866, 0.02) : new T.Vector3(0.369, 0.66, 0.653);
        const right = new T.Vector3().crossVectors(axis, new T.Vector3(1, 0, 0)).normalize();
        const up = new T.Vector3().crossVectors(axis, right).normalize();
        for (let i = step % 3; i < cells.count; i += 3) {
          const p = at(i);
          for (const d of [right, up, right.clone().negate(), up.clone().negate()]) {
            const hit = new T.Raycaster(p, d).intersectObject(wall, false)[0];
            assert.ok(
              hit && hit.distance > 0.58 && hit.distance < 6.1,
              wall.name + " " + i + " " + hit?.distance,
            );
          }
        }
      }
      scene.update(f, 0.21, 0, "", 1);
    }
    const still = probes[0].at(3);
    scene.update(f, 0, 0, "inlet", 0.5);
    assert.deepEqual(probes[0].at(3), still);
  } finally {
    scene.dispose();
  }
});
test("the nephron shares the filter’s capillary bed and the proximal rim through the cut", async () => {
  await prepareGlomerulus();
  const f = timeline("drink", 600)[48],
    view = nephronScene();
  try {
    const parts: T.Mesh<T.BufferGeometry, T.Material>[] = [];
    view.group.traverse((o) => {
      if (o instanceof T.Mesh && o.userData.filterPart) parts.push(o);
    });
    const bed = parts.filter((m) => m.userData.filterPart.startsWith("loop-"));
    assert.equal(bed.length, 15);
    const cup = parts.find((m) => m.userData.filterPart === "cup")!;
    const coil = view.group.getObjectByName("proximal") as T.Mesh;
    const pos = (m: T.Mesh, i: number) =>
      new T.Vector3().fromBufferAttribute(m.geometry.getAttribute("position"), i).applyMatrix4(m.matrixWorld);
    for (const opening of [0, 0.076, 0.28, 0.7, 1]) {
      view.update(f, 0.04, 0, "blood", opening);
      view.group.updateMatrixWorld(true);
      assert.ok(bed.every((m) => m.material.opacity === 1));
      const start = cup.geometry.getAttribute("position").count - 105;
      for (let j = 0; j <= 26; j++)
        assert.ok(
          pos(cup, start + 4 * j).distanceTo(pos(coil, 55 - j)) < 0.001,
          "rim at " + j + " opening " + opening,
        );
    }
    view.update(f, 0, 0, "proximal", 1);
    assert.ok(parts.find((m) => m.userData.filterPart === "fluid")!.material.opacity > 0.5);
    assert.ok(bed.every((m) => m.material.opacity < 0.1));
  } finally {
    view.dispose();
  }
});
import { proximalScene } from "../../app/body/proximalTubule";
import { filteredRings, renalSugar, renalSodium } from "../../app/body/renalGlucose";

test("the first coil distinguishes how much glucose is filtered from a local recovery example", () => {
  const usual = timeline("meal", 75, false, null, "mixed")[120];
  const less = timeline("meal", 75, false, "sensitivity", "mixed")[120];
  const drink = timeline("drink", 600)[48],
    low = timeline("drink", 600, false, "filtration")[48];
  for (const f of [usual, less, drink, low])
    assert.ok(Math.abs(f.filteredGlucose * 100 - f.glucose * f.gfr) < 1e-8);
  assert.ok(less.filteredGlucose > usual.filteredGlucose);
  assert.ok(low.filteredGlucose < drink.filteredGlucose);
  assert.ok(renalSugar(0.3).distanceTo(renalSodium(0.3)) < 1.6);
  assert.ok(renalSugar(0.66).distanceTo(renalSodium(0.66)) > 6.3);
  assert.ok(renalSugar(0.51).y < 0 && renalSugar(0.51).y > -11);
  assert.ok(renalSugar(0.92).y < -18 && renalSugar(0.92).x > 7);
  const scene = proximalScene();
  const counts = (f: typeof usual) => {
    scene.update(f, 0, 0, "", 1, 0.32);
    const rings = scene.group.children.find(
      (m) => m instanceof T.InstancedMesh && m.name === "glucose",
    ) as T.InstancedMesh;
    assert.equal(rings.count, filteredRings(f.filteredGlucose));
    return rings.count;
  };
  try {
    assert.ok(counts(less) > counts(usual));
    assert.ok(counts(drink) > counts(low));
    const d = studyFor("kidneys", address("proximal", "nephron~kidney~proximal"), "meal")!;
    assert.equal(d.parent, "nephron~kidney~proximal");
    for (const site of d.sites) {
      const selected = studyFor("kidneys", targetAddress(d, site.id), "meal")!;
      assert.equal(selected.target, site.id);
      assert.ok(scene.group.getObjectByName(site.id), site.id);
    }
  } finally {
    scene.dispose();
  }
});
import { mealReadings, sampledTimes, mealSamples, type SampleReading } from "../../app/body/mealSamples";

test("timed samples compare exact meal instants without interpolating or altering the run", () => {
  const input: SampleReading = {
    name: "glucose",
    unit: "mg/dL",
    value: 137,
    second: 3600,
    source: "fictional",
  };
  assert.deepEqual(mealReadings([{ ...input, second: 4200, value: null }, input]), [
    { second: 3600, glucose: 137, insulin: null },
    { second: 4200, glucose: null, insulin: null },
  ]);
  for (const patch of [
    { unit: "mmol/L" },
    { value: -1 },
    { value: Infinity },
    { second: -1 },
    { second: 7210 },
    { source: "personal" },
    { name: "insulin" },
  ])
    assert.throws(() => mealReadings([{ ...input, ...patch } as SampleReading]));
  assert.throws(() => mealReadings([input, input]));
  const data = insulinExperiment({ id: "meal", dose: 75, recipe: "mixed", trial: "sensitivity" });
  const at = data.frames[120].glucose,
    before = data.reference[120].glucose;
  const samples = sampledTimes(data);
  assert.deepEqual(
    samples.map((s) => s.index),
    [0, 60, 120, 180, 240],
  );
  assert.equal(samples[2].insulin, null);
  assert.equal(samples[3].glucose, null);
  assert.equal(samples[2].glucose, 137);
  assert.notEqual(at, before);
  assert.equal(data.frames[120].glucose, at);
  assert.equal(data.reference[120].glucose, before);
  assert.deepEqual(sampledTimes({ ...data, dose: 80 }), []);
  assert.deepEqual(sampledTimes({ ...data, recipe: "carbs" }), []);
  assert.deepEqual(sampledTimes({ ...data, id: "drink" }), []);
  assert.equal(mealSamples.length, 5);
});
test("The colon ride and both renal interiors have unique, reversible examples", () => {
  const seen = new Set<string>();
  for (const [key, base] of [
    ["proximal", "nephron~kidney~proximal"],
    ["glomerulus", "nephron~kidney~filter"],
    ["ride", "colon-path~large"],
  ]) {
    const d = destinations.find((d) => sceneKey(d) === key)!;
    const q = new URL(sampleFor(d).href, "http://localhost").searchParams;
    assert.ok(!seen.has(previewId(d)));
    seen.add(previewId(d));
    for (const id of ids) {
      assert.equal(available(d, id), key !== "ride" || id === "meal");
      if (!available(d, id)) continue;
      const s = studyFor(d.region, q.get("view")!, id, true)!;
      assert.equal(s.parent, base);
      assert.equal(!!s.lumen, key === "ride");
      assert.ok(studyFor(d.region, base, id, true));
    }
  }
});
import { readFileSync as readCoronaryGraph } from "node:fs";
import { coronaryBend } from "../../app/body/coronaryBend";
import { supplyMap } from "../../app/body/coronarySurface";
import { coronarySection } from "../../app/body/coronarySection";

test("A coronary section keeps its labelled station and all cells within the fitted bend", () => {
  const graph = JSON.parse(readCoronaryGraph("public/models/vessel-graph.json", "utf8"));
  const s = coronarySection(),
    f = timeline("run", 60)[48];
  const c = heartCycle({
    heartRate: f.heartRate,
    map: f.map,
    sympathetic: f.sympathetic,
    strokeVolume: f.strokeVolume,
  });
  const blood = s.group.children.find(
    (m) => m.name === "blood" && m instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  s.connect!(graph);
  const mat = new T.Matrix4(),
    p = new T.Vector3(),
    scale = new T.Vector3();
  try {
    for (const { id } of supplyMap) {
      const bend = coronaryBend(graph, id)!;
      const parent = "surface~" + id;
      const study = studyFor("heart", address("coronary-slice", parent), "run")!;
      assert.equal(study.parent, parent);
      assert.ok(bend.station >= 0.4 && bend.station <= 0.6);
      assert.ok(bend.curve.some((p) => p.y > 1) && bend.curve.some((p) => p.y < -1));
      const update = (t: number, opening: number) =>
        s.update(f, 0, 0, "", opening, t, false, { ...study, pulse: c });
      const capture = () => Array.from(blood.instanceMatrix.array.slice(0, 16 * blood.count));
      for (const phase of [0.07, 0.29, 0.78]) {
        update(phase, 1);
        assert.equal(s.group.userData.branch, id);
        assert.ok(blood.count > 150);
        for (let j = 0; j < blood.count; j++) {
          blood.getMatrixAt(j, mat);
          p.setFromMatrixPosition(mat);
          scale.setFromMatrixScale(mat);
          const closest = Math.min(...bend.curve.map((q) => p.distanceTo(q)));
          assert.ok(closest + scale.x < 0.98 * bend.radius, id + " outside lumen");
        }
        const snapshot = capture();
        update(phase, 0);
        assert.deepEqual(capture(), snapshot);
        assert.equal(s.pick(new T.Raycaster(new T.Vector3(0, 0, 65), new T.Vector3(0, 0, -1))), "outer");
        update(phase + 0.02, 0.91);
        assert.notDeepEqual(capture(), snapshot);
      }
      update(0, 1);
      const seam = capture();
      update(1, 1);
      // Lane instances exchange indices at the edge. There is no flash on reset.
      const order = (a: number[]) =>
        Array.from({ length: blood.count }, (_, i) =>
          a
            .slice(i * 16, i * 16 + 16)
            .map((x) => Math.round(x * 1000))
            .join("/"),
        ).sort();
      assert.deepEqual(order(capture()), order(seam));
    }
  } finally {
    s.dispose();
  }
});
import { sectionProfile, reach } from "../../app/body/coronaryProfile";
test("The coronary cap and lipid-rich material meet along the same tapered edge after every cut", () => {
  const graph = JSON.parse(readCoronaryGraph("public/models/vessel-graph.json", "utf8"));
  const s = coronarySection(),
    f = timeline("run", 60)[48];
  const d = studyFor("heart", "coronary-slice~surface!lad~~narrow", "run")!;
  s.connect!(graph);
  const boundary = (key: string, w: number) => {
    const meshes = s.group.children.filter(
      (o): o is T.Mesh => o instanceof T.Mesh && o.visible && o.name === key,
    );
    const full = meshes.find((o) => {
      const p = o.geometry.getAttribute("coat");
      return p.getW(0) === w && p.getW(p.count - 1) === w;
    });
    assert.ok(full);
    return full.geometry as T.BufferGeometry;
  };
  let first: Float32Array | undefined;
  try {
    for (const cut of [0.96, 0.18, 0.55, 0, 0.96]) {
      s.update(f, 0, 0, "cap", cut, 0.64, false, d);
      const a = boundary("cap", 1),
        b = boundary("plaque", 0);
      const positions = a.getAttribute("position").array as Float32Array;
      assert.deepEqual(positions, b.getAttribute("position").array);
      assert.equal(a.drawRange.count, b.drawRange.count);
      assert.ok(a.drawRange.count > 100 && a.drawRange.count < a.index!.count);
      const fixed = a.getAttribute("coat");
      let tapered = 0;
      for (let i = 0; i < fixed.count; i++) {
        const x = a.getAttribute("uv").getY(i);
        const col = 0.49 * Math.PI * cut + 2 * Math.PI * (1 - 0.49 * cut) * x;
        if (Math.abs(fixed.getY(i) + Math.sin(col)) > 0.00001) tapered++;
      }
      assert.ok(tapered > 10);
      if (!first) first = positions.slice();
      else if (cut === 0.96) assert.deepEqual(positions, first);
    }
  } finally {
    s.dispose();
  }
});

test("Only a local what-if narrows the selected bend and creates a pickable eccentric plaque", () => {
  const graph = JSON.parse(readCoronaryGraph("public/models/vessel-graph.json", "utf8"));
  const s = coronarySection(),
    [rest, ...exercise] = timeline("run", 60, false, "ldl");
  const hard = exercise[47],
    mat = new T.Matrix4(),
    point = new T.Vector3(),
    size = new T.Vector3();
  s.connect!(graph);
  assert.equal(reach(rest.output, true).met, 1);
  assert.equal(reach(hard.output, false).met, 1);
  assert.equal(Math.round(reach(hard.output, true).met * 100), 64);
  const blood = s.group.children.find(
    (m) => m.name === "blood" && m instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  try {
    for (const { id } of supplyMap) {
      const parent = address("coronary-slice", "surface~" + id),
        q = parent + "~~narrow";
      const ref = studyFor("heart", parent, "run")!,
        d = studyFor("heart", q, "run")!;
      assert.ok(d.coronaryExample && !ref.coronaryExample);
      assert.equal(targetAddress(d, "plaque"), parent + "~plaque~narrow");
      assert.equal(studyFor("heart", parent + "~plaque~scan", "run")!.target, "");
      const bend = coronaryBend(graph, id)!,
        profile = sectionProfile(bend, true);
      assert.equal(Math.round(100 * profile.radius(bend.station) ** 2), 16);
      assert.ok(profile.volume < 1 && profile.volume > 0.5);
      assert.ok(Math.abs(profile.position(0)) < 1e-6 && Math.abs(profile.position(1) - 1) < 1e-6);
      // Equal increments in cumulative volume cover more distance at the throat.
      let move = 0;
      for (let i = 0; i < 1000; i++) {
        const a = profile.position(i / 1000),
          b = profile.position((i + 1) / 1000);
        assert.ok(b > a);
        move = Math.max(move, b - a);
      }
      const initial = profile.position(0.001);
      assert.ok(move / initial > 6.1 && move / initial < 6.3);
      const along = Array.from({ length: 241 }, (_, j) => {
        const t = j / 240,
          { p, up } = bend.at(t),
          w = profile.radius(t);
        return { p: p.addScaledVector(up, (1 - w) * bend.radius), w };
      });
      for (const phase of [0, 0.19, 0.6, 0.89]) {
        s.update(hard, 0, 0, "", 1, phase, false, d);
        for (let i = 0; i < blood.count; i++) {
          blood.getMatrixAt(i, mat);
          point.setFromMatrixPosition(mat);
          size.setFromMatrixScale(mat);
          const dist = Math.min(
            ...along.map(({ p, w }) => (point.distanceTo(p) + size.x) / (w * bend.radius)),
          );
          assert.ok(dist < 1, id + " cell " + i + " extends into plaque " + dist);
        }
      }
      for (const node of s.group.children) {
        if (!(node instanceof T.Mesh) || !["cap", "plaque"].includes(node.name) || !node.visible) continue;
        const g = node.geometry as T.BufferGeometry;
        for (let j = 0; j < g.drawRange.count; j += 7) {
          const index = g.index!.getX(j);
          assert.ok(Math.abs(g.getAttribute("uv").getX(index) - bend.station) < 0.277);
        }
      }
      s.update(hard, 0, 0, "", 1, 0.6, false, ref);
      assert.ok(!s.group.children.some((m) => m.visible && ["cap", "plaque"].includes(m.name)));
    }
  } finally {
    s.dispose();
  }
});
import { coronarySeat } from "../../app/body/insideCoronary";
import { coronaryAddress } from "../../app/body/depth";
test("Travel stays inside each moving coronary view and the lining is continuous past the section", () => {
  const graph = JSON.parse(readCoronaryGraph("public/models/vessel-graph.json", "utf8"));
  const s = coronarySection(),
    f = timeline("run", 60)[48];
  s.connect!(graph);
  const eye = new T.Vector3(0, 0, 0.23);
  try {
    for (const { id } of supplyMap)
      for (const narrow of [true, false]) {
        const bend = coronaryBend(graph, id)!;
        const profile = sectionProfile(bend, narrow);
        const parent = "surface~" + id;
        const section = studyFor("heart", address("coronary-slice", parent), "run")!;
        const d = studyFor("heart", coronaryAddress(section, true, narrow, "plaque"), "run")!;
        assert.equal(d.target, "");
        assert.ok(d.lumen);
        assert.deepEqual(
          d.sites.map((s) => s.id),
          ["blood", "lining"],
        );
        const selected = studyFor("heart", targetAddress(d, "lining"), "run")!;
        assert.ok(selected.lumen && selected.coronaryExample === narrow && selected.parent === parent);
        let prev: T.Vector3 | undefined;
        for (let i = 0; i <= 100; i++) {
          const { t, frame, eye: p } = coronarySeat(bend, profile, i / 100);
          const { p: center, up } = bend.at(t),
            w = profile.radius(t);
          center.addScaledVector(up, bend.radius * (1 - w));
          assert.ok(p.distanceTo(center) < 0.24 * bend.radius * w);
          assert.ok(p.clone().applyMatrix4(frame).distanceTo(eye) < 1e-5);
          if (prev) assert.ok(prev.distanceTo(p) < 2.1);
          prev = p;
        }
        for (const n of [0, 0.5, 1]) {
          s.update(f, 0, 0, "", n, 0.645, false, d);
          s.group.updateMatrixWorld(true);
          const facing = (dir: T.Vector3) => s.pick(new T.Raycaster(eye, dir.normalize()));
          for (const dir of [
            [0, 0, -1],
            [0, 0, 1],
            [1, 0, -1],
            [-1, 0, -1],
            [0, -1, 0],
            [0, 1, 0],
          ]) {
            assert.ok(
              ["lining", "blood"].includes(facing(new T.Vector3(...dir)) ?? ""),
              id + " " + n + " " + dir,
            );
          }
        }
        s.update(f, 0, 0, "", 0, 0.645, false, section);
        s.group.updateMatrixWorld(true);
        assert.equal(s.pick(new T.Raycaster(new T.Vector3(0, 0, 65), new T.Vector3(0, 0, -1))), "outer");
      }
  } finally {
    s.dispose();
  }
});
import { coronaryDelivery } from "../../app/body/coronaryDelivery";
test("The marked red cell falls behind the open reference under effort and catches up at rest", () => {
  const trip = coronaryDelivery(),
    frames = timeline("run", 60);
  const ring = trip.group.children.find((m) => m.userData.cellIndex !== undefined)!;
  const outline = trip.group.children.find((m) => m.userData.openReference)!;
  const blood = trip.group.children.find(
    (m) => m.name === "erythrocyte" && (m as T.InstancedMesh).isInstancedMesh,
  ) as T.InstancedMesh;
  try {
    for (const { id } of supplyMap)
      for (const through of [true, false]) {
        const wall = studyFor(
          "heart",
          address("coronary-slice", "surface~" + id, through ? "lining" : "plaque") +
            "~" +
            (through ? "through-narrow" : "narrow"),
          "run",
        )!;
        const parent = coronaryAddress(wall);
        const view = studyFor("heart", address("coronary-bed", parent), "run")!;
        const marked = studyFor("heart", targetAddress(view, "erythrocyte"), "run")!;
        assert.ok(marked.coronaryExample);
        assert.equal(marked.parent, parent);
        const control = studyFor("heart", coronaryAddress(marked, false, false), "run")!;
        assert.equal(control.target, "erythrocyte");
        assert.equal(control.coronaryExample, false);
        const back = studyFor("heart", control.parent, "run")!;
        assert.equal(back.parent, "surface~" + id);
        assert.equal(back.lumen, through);
        assert.equal(back.target, through ? "lining" : "");
        for (const i of [0, 48]) {
          const f = frames[i],
            pulse = heartCycle(f);
          let prev = -9;
          for (const t of [0, 0.21, 0.45, 0.65, 0.94, 1]) {
            trip.update(f, 0, 0, "erythrocyte", 1, t, false, { ...control, pulse });
            assert.ok(!outline.visible);
            const ideal = ring.position.clone();
            trip.update(f, 0, 0, "erythrocyte", 1, t, false, { ...marked, pulse });
            assert.ok(ring.visible && ring.position.x >= prev);
            prev = ring.position.x;
            const mat = new T.Matrix4();
            blood.getMatrixAt(ring.userData.cellIndex, mat);
            assert.ok(Math.abs(mat.elements[12] - ring.position.x) < 1e-5);
            assert.ok(Math.abs(mat.elements[13] - ring.position.y) < 1e-5);
            if (!i || t === 0) {
              assert.ok(!outline.visible && ring.position.distanceTo(ideal) < 0.0001);
            } else if (t > 0.44) {
              assert.ok(outline.visible && ring.position.x < ideal.x - 0.3);
              assert.ok(outline.position.distanceTo(ideal) < 0.04);
            }
          }
        }
      }
  } finally {
    trip.dispose();
  }
});
test("The distal patch survives rinsing. A probe or a symptom cannot put it on the wall", () => {
  const view = "reflux~cutaway!!entry~~",
    at = (kind: string) => studyFor("stomach", view + kind + "-wall", "meal")!;
  const report = at("finding"),
    control = at("probe");
  assert.ok(report.esophagus?.wall);
  const d = studyFor("stomach", targetAddress(report, "break"), "meal")!;
  assert.equal(d.target, "break");
  assert.ok(d.esophagus?.wall && d.esophagus.finding);
  const f = timeline("meal", 75)[48],
    s = junctionScene();
  const hit = () => s.pick(new T.Raycaster(new T.Vector3(0, 0, 28), new T.Vector3(0, 0, -1)));
  function apply(q: typeof report, t: number, cut = 0) {
    s.update(f, 0, 0, "", cut, t, false, q);
    s.group.updateMatrixWorld(true);
  }
  try {
    apply(report, 0);
    const face = s.group.getObjectByName("break") as T.Mesh;
    const g = face.geometry;
    assert.ok(g.index!.count > 200);
    const ys = Array.from(g.index!.array, (i) => g.attributes.position.getY(i));
    assert.ok(Math.abs(Math.max(...ys) - Math.min(...ys) - 9) < 1.4);
    const resting = Array.from(g.attributes.position.array);
    assert.equal(hit(), "break");
    apply(report, 0.35);
    assert.equal(hit(), "juice");
    apply(report, 0.35, 1);
    assert.equal(hit(), "break");
    assert.notDeepEqual(g.attributes.position.array, Float32Array.from(resting));
    apply(report, 0.6);
    assert.equal(hit(), "break");
    apply(report, 0.84);
    assert.equal(hit(), "saliva");
    apply(report, 1);
    assert.equal(hit(), "break");
    assert.deepEqual(Array.from(g.attributes.position.array), resting);
    for (const q of [control, at("symptom"), at("held")]) {
      apply(q, 0);
      assert.ok(!face.visible);
      assert.equal(hit(), "lining");
      assert.ok(!q.sites.find((s) => s.id === "break"));
    }
    apply(report, 0.6);
    assert.equal(hit(), "break");
    const primary = studyFor("stomach", view + "finding", "meal")!;
    apply(primary, 0.6, 1);
    assert.ok(!face.parent!.visible);
  } finally {
    s.dispose();
  }
});
import { selectedBranch } from "../../app/body/coronaryLink";
test("Pulse receives only an explicit local branch, even in a scan comparison", () => {
  const q = new URLSearchParams("case=run&organ=heart&compare=scan");
  const lookup = (view: string) => {
    q.set("view", view);
    return selectedBranch(new URLSearchParams(q.toString()));
  };
  for (const item of supplyMap) {
    const d = studyFor("heart", address("coronary-slice", "surface~" + item.id), "run")!;
    for (const inside of [true, false])
      for (const narrow of [true, false]) {
        const section = coronaryAddress(d, inside, narrow, "blood");
        const stem = lookup(section)!;
        assert.equal(stem.loss, narrow ? 60 : 0);
        assert.equal(stem.inside, inside);
        assert.equal(stem.part, "blood");
        assert.equal(stem.name, d.scope.split(" · ")[0]);
        assert.deepEqual(lookup(address("coronary-bed", section, "fibre")), {
          ...stem,
          part: "",
          inside: false,
        });
      }
  }
  for (const invalid of [
    "",
    "surface~right-coronary",
    "coronary-slice~surface!unknown~~narrow",
    "coronary-bed~chambers!lad",
  ])
    assert.equal(lookup(invalid), undefined);
  q.set("organ", "lungs");
  assert.equal(lookup("coronary-slice~surface!lad~~narrow"), undefined);
});
import { prepareNose as loadBulb } from "../../app/body/nasalPassage";
import { bulbAt } from "../../app/body/bulbSignal";
import { olfactoryBulb } from "../../app/body/olfactoryBulb";
import { toggleAroma } from "../../app/body/depth";
test("the nasal axons traverse their openings and the same breath controls the bulb output", async () => {
  const parent = address("smell-cells", "flavor~chew!body~nerve", "axon");
  const path = address("smell-bulb", parent);
  const on = studyFor("stomach", path, "meal")!;
  assert.equal(studyFor("stomach", path, "drink"), null);
  const off = studyFor("stomach", toggleAroma(on), "meal")!;
  assert.equal(off.blocked, true);
  assert.equal(toggleAroma(off), path);
  const l = studyFor("stomach", off.parent, "meal")!;
  assert.equal(l.target, "axon");
  assert.equal(l.blocked, true);
  assert.equal(sameBite(off, "flavor"), "flavor~chew!body~nerve~pinched");
  assert.ok(bulbAt(0.24).nerve > 0.5);
  assert.equal(bulbAt(0.24).relay, 0);
  assert.equal(bulbAt(0.52).relay, 1);
  assert.ok(bulbAt(0.52).tract < 0);
  assert.ok(bulbAt(0.81).tract > 0.5);
  for (let i = 0; i <= 100; i++) {
    const a = bulbAt(i * 0.01),
      b = bulbAt(i * 0.01, true);
    assert.equal(a.source.breath.taste, b.source.breath.taste);
    assert.ok(b.nerve < 0 && b.tract < 0 && b.relay === 0);
  }
  await loadBulb();
  const anatomy = olfactoryBulb(),
    f = timeline("meal", 75)[48];
  const step = (d: typeof on, t: number, open = 1) => {
    anatomy.update(f, 0, 0, d.target, open, t, false, d);
    anatomy.group.updateMatrixWorld();
  };
  step(on, 0.52);
  const meshes = anatomy.group.children.filter(
    (n): n is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => n instanceof T.Mesh,
  );
  const holes = meshes.find((x) => x.name === "plate")!.userData.openings;
  assert.equal(holes.length, 6);
  for (let i = 0; i < 6; i++) {
    const fiber = meshes.find((x) => x.userData.reference === "FJ" + (4013 + i))!;
    assert.ok(fiber);
    const hole = holes[i],
      p = fiber.geometry.attributes.position;
    if (i) assert.ok(hole.x - holes[i - 1].x > hole.r + holes[i - 1].r);
    for (let j = 0; j < p.count; j++) {
      const x = p.getX(j),
        y = p.getY(j),
        z = p.getZ(j);
      if (Math.abs(y - 1.63 + 0.171 * x) < 0.5) assert.ok(Math.hypot(x - hole.x, z - hole.z) < hole.r);
    }
  }
  const light = meshes.find((x) => x.userData.example)!;
  assert.ok(light.material.emissiveIntensity > 1);
  const tract = meshes.find((x) => x.name === "tract")!;
  step(off, 0.52);
  assert.equal(light.material.emissiveIntensity, 0);
  step(off, 0.81);
  assert.ok(tract.userData.front.value < 0);
  step(on, 0.81);
  assert.ok(tract.userData.front.value > 0);
  for (const { id } of on.sites) {
    const focus = studyFor("stomach", targetAddress(on, id), "meal")!;
    step(focus, 0.55);
    assert.equal(focus.parent, parent);
    const chosen = meshes.find((m) => m.name === id)!;
    assert.equal(chosen.material.opacity, 1);
    assert.ok(meshes.some((x) => x.name !== id && x.material.opacity < 0.18));
  }
  const near = new T.Raycaster(new T.Vector3(1.38, 6.23, 30), new T.Vector3(0, 0, -1));
  step(on, 0.5, 0);
  assert.equal(anatomy.pick(near), "bulb");
  anatomy.dispose();
});
import { relayAt } from "../../app/body/relaySignal";
import { olfactoryRelay } from "../../app/body/olfactoryRelay";
import { contactCenter } from "../../app/body/nerveContact";
test("a second neuron can respond after a burst of release and the pinched bite reaches all three scales", () => {
  const root = address("smell-cells", "flavor~chew!body~nerve", "axon");
  const parent = address("smell-bulb", root, "relay");
  const path = address("smell-relay", parent, "contact");
  const on = studyFor("stomach", path, "meal")!;
  assert.equal(studyFor("stomach", path, "drink"), null);
  const off = studyFor("stomach", toggleAroma(on), "meal")!;
  assert.equal(toggleAroma(off), path);
  assert.ok(off.blocked);
  assert.equal(sameBite(off, "flavor"), "flavor~chew!body~nerve~pinched");
  assert.equal(studyFor("stomach", off.parent, "meal")!.target, "relay");
  const rise = relayAt(0.19),
    release = relayAt(0.39),
    next = relayAt(0.56),
    body = relayAt(0.71),
    tract = relayAt(0.84);
  assert.ok(rise.input > 0 && rise.release === 0 && rise.axon < 0);
  assert.ok(release.release > 0.93 && release.receiving < 0 && release.soma === 0 && release.axon < 0);
  assert.ok(next.receiving > 0 && next.axon < 0);
  assert.ok(body.soma > 0.9 && tract.axon > 0.5);
  const scene = olfactoryRelay(),
    f = timeline("meal", 75)[48];
  const meshes = scene.group.children.filter(
    (n): n is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => n instanceof T.Mesh,
  );
  const pulse = meshes.find((m) => m.name === "axon")!.material.userData.front;
  const visible = (d: typeof on, t: number, cut = 1) => {
    scene.update(f, 0, 0, d.target, cut, t, false, d);
    scene.group.updateMatrixWorld();
  };
  for (let i = 0; i <= 100; i++) {
    const q = relayAt(i * 0.01, true);
    assert.ok(q.input < 0 && q.release === 0 && q.receiving < 0 && q.soma === 0 && q.axon < 0);
  }
  visible(on, 0.84);
  assert.ok(pulse.value > 0.5);
  visible(off, 0.84);
  assert.ok(pulse.value < 0);
  const ray = new T.Raycaster(
    contactCenter.clone().add(new T.Vector3(0, -0.65, 12)),
    new T.Vector3(0, 0, -1),
  );
  const local = meshes.find((m) => m.name === "local");
  assert.ok(local instanceof T.InstancedMesh);
  visible(on, 0.39, 0);
  const full = local.count;
  visible(on, 0.39);
  assert.ok(local.count < full);
  assert.equal(scene.pick(ray), "contact");
  for (const { id } of on.sites) {
    const d = id === on.target ? on : studyFor("stomach", targetAddress(on, id), "meal")!;
    visible(d, 0.39);
    assert.equal(d.target, id);
    assert.equal(d.parent, parent);
    assert.ok(meshes.some((m) => m.name === id));
    for (const m of meshes) assert.equal(m.material.opacity === 1, m.name === id);
  }
  scene.dispose();
});
import {
  cleftAt,
  glutamate as odorTransmitter,
  count as releaseSample,
  floorY as releaseFloor,
  roofY as receivingRoof,
} from "../../app/body/smellRelease";
import { smellContact } from "../../app/body/smellContact";
test("a local vesicle hold keeps the calcium response, while a pinched nose removes the arriving signal", () => {
  const entrance = address(
    "smell-relay",
    address("smell-bulb", address("smell-cells", "flavor~chew!body~nerve", "axon"), "relay"),
    "contact",
  );
  const path = address("smell-contact", entrance, "glutamate") + "~held";
  const held = studyFor("stomach", path, "meal")!;
  assert.ok(held.held && !held.blocked);
  assert.equal(studyFor("stomach", path, "drink"), null);
  const quiet = studyFor("stomach", toggleAroma(held), "meal")!;
  assert.ok(quiet.blocked && quiet.held);
  assert.equal(toggleAroma(quiet), path);
  assert.equal(sameBite(quiet, "flavor"), "flavor~chew!body~nerve~pinched");
  const other = studyFor("stomach", targetAddress(quiet, "sac"), "meal")!;
  assert.ok(other.held && other.blocked);
  assert.equal(studyFor("stomach", other.parent, "meal")!.held, undefined);
  const scene = smellContact(),
    f = timeline("meal", 75)[48];
  const normal = studyFor("stomach", address("smell-contact", entrance), "meal")!;
  const detail = (d: typeof normal, t: number, opening = 1) => {
    scene.update(f, 0, 0, d.target, opening, t, false, d);
    scene.group.updateMatrixWorld();
  };
  const current = scene.group.children.find(
    (n) => n.name === "gate" && n instanceof T.InstancedMesh && n.instanceMatrix.count === 144,
  );
  assert.ok(current instanceof T.InstancedMesh);
  detail(normal, 0.76);
  assert.ok(current.count > 0);
  detail(held, 0.76);
  assert.equal(current.count, 0);
  assert.ok(cleftAt(0.2, false, true).trigger > 0.91);
  const crossing = new Set<number>();
  for (let j = 0; j <= 120; j++) {
    const t = j / 120,
      q = cleftAt(t),
      off = cleftAt(t, true),
      stop = cleftAt(t, false, true);
    assert.equal(q.trigger, stop.trigger);
    assert.equal(off.trigger, 0);
    assert.ok(stop.pore === 0 && stop.received === 0 && stop.gate === 0 && off.gate === 0);
    for (let i = 0; i < releaseSample; i++) {
      const { pos: p } = odorTransmitter(q, i),
        closed = odorTransmitter(stop, i).pos;
      assert.ok(closed.y < releaseFloor);
      assert.ok(p.y < receivingRoof);
      if (Math.abs(p.y - releaseFloor) < 0.081)
        assert.ok(Math.hypot(p.x, p.z) < q.pore, "outside neck " + i + " " + j);
      if (p.y > releaseFloor) crossing.add(i);
    }
  }
  assert.equal(crossing.size, releaseSample);
  for (const site of normal.sites) {
    const focus = studyFor("stomach", targetAddress(normal, site.id), "meal")!;
    detail(focus, 0.5);
    assert.equal(focus.target, site.id);
    const part = scene.group.children.find((m) => m.name === site.id);
    assert.ok(part instanceof T.Mesh);
    assert.equal(part.material.opacity, 1);
  }
  scene.dispose();
});
import { tasteRouteAt } from "../../app/body/tasteRouteStudy";
import { anteriorTasteRoute, relaySite } from "../../app/body/tasteFibers";
import { toggleTaste } from "../../app/body/depth";
test("the taste fiber follows the registered chorda, shares the bud ATP switch and ends at the illustrated relay", async () => {
  const parent = address("taste-bud", "flavor~chew!body~tongue~pinched", "fiber");
  const path = address("taste-path", parent, "chorda");
  const on = studyFor("stomach", path, "meal")!;
  assert.equal(studyFor("stomach", path, "drink"), null);
  const quiet = studyFor("stomach", toggleTaste(on), "meal")!;
  assert.ok(quiet.blocked);
  assert.equal(toggleTaste(quiet), path);
  const back = studyFor("stomach", quiet.parent, "meal")!;
  assert.equal(back.target, "fiber");
  assert.equal(back.blocked, true);
  assert.equal(sameBite(quiet, "flavor"), "flavor~chew!body~tongue~pinched");
  assert.equal(studyFor("stomach", targetAddress(quiet, "stem"), "meal")!.blocked, true);
  for (let i = 0; i <= 100; i++) {
    const actual = tasteRouteAt(i / 100),
      held = tasteRouteAt(i / 100, true);
    assert.equal(held.source.cell, actual.source.cell);
    assert.equal(held.relay, 0);
    assert.equal(held.activation, 0);
    assert.equal(held.travel, -1);
  }
  assert.equal(tasteRouteAt(0.5).activation, 1);
  assert.equal(tasteRouteAt(0.64).relay, 0);
  assert.equal(tasteRouteAt(0.99).relay, 1);
  await prepareNerves();
  const route = anteriorTasteRoute(new T.Vector3(-10.4, 1542.6, 54.1));
  const parts = [route.ending, route.alongJaw, route.acrossEar, route.bridge, route.facial, route.central];
  for (let j = 1; j < parts.length; j++) {
    const gap = parts[j][0].distanceTo(parts[j - 1].at(-1)!);
    assert.ok(gap < 0.001, "gap between segments " + j + " = " + gap);
  }
  assert.ok(route.central.at(-1)!.equals(relaySite));
  assert.ok(route.acrossEar[0].equals(new T.Vector3(-30.9, 1562.2, 3.8)));
  assert.ok(route.facial[0].x < -45 && route.facial[0].y < 1580);
  assert.ok(route.facial.at(-1)!.distanceTo(relaySite) < 20);
});
test("taste and smell investigations use the actual place, support local entry and keep independent interventions", () => {
  for (const [query, kind, place] of [
    ["chorda", "taste-path", "Taste nerve"],
    ["olfactory bulb", "smell-bulb", "Olfactory bulb"],
    ["mitral cell", "smell-relay", "Olfactory bulb"],
    ["glutamate", "smell-contact", "Smell synapse"],
  ]) {
    const scene = findScenes(query, null, "meal", true).find((d) => sceneKey(d) === kind);
    assert.ok(scene, kind);
    const link = new URL(sampleFor(scene).href, "http://localhost");
    assert.equal(link.searchParams.get("view"), scene.view);
    assert.equal(viewedAt(kind), place);
    assert.ok(nearOrgan(scene, "stomach", "flavor") && nearOrgan(scene, "face") && nearOrgan(scene, "brain"));
    assert.ok(!nearOrgan(scene, "stomach", "cutaway"));
    assert.ok(available(scene, "meal", false) && !available(scene, "drink", false));
    assert.equal(studyFor("stomach", scene.view, "meal")!.kind, kind);
  }
  const origin = studyFor("stomach", "flavor~chew!body~tongue~pinched", "meal")!;
  const held = studyFor(
    "stomach",
    toggleTaste(studyFor("stomach", sameBite(origin, "taste-bud"), "meal")!),
    "meal",
  )!;
  const nerve = studyFor("stomach", sameBite(held, "taste-path~taste-bud"), "meal")!;
  assert.ok(nerve.blocked);
  const returned = studyFor("stomach", sameBite(nerve, "taste-bud"), "meal")!;
  assert.ok(returned.blocked);
  const contact = studyFor(
    "stomach",
    sameBite(nerve, "smell-contact~smell-relay!smell-bulb%21smell-cells"),
    "meal",
  )!;
  assert.ok(contact.blocked && !contact.held);
  assert.equal(studyFor("stomach", sameBite(contact, "flavor"), "meal")?.blocked, true);
});
import { coarsePath } from "../../app/body/underMeal";
test("The coarse fragment turns before the outlet and stays pickable through one submerged squeeze", () => {
  const v = gastricVista(),
    frames = timeline("meal", 75, false, null, "mixed"),
    f = frames[48];
  const d = studyFor("stomach", "antrum~antrum!cutaway~~below", "meal", true)!;
  assert.equal(d.submerged, true);
  assert.equal(d.parent, "antrum~cutaway");
  const picked = studyFor("stomach", targetAddress(d, "returning"), "meal", true)!;
  assert.ok(picked.submerged);
  assert.equal(picked.target, "returning");
  const piece = v.group.getObjectByName("returning") as T.InstancedMesh;
  const local = new T.Matrix4(),
    center = new T.Vector3(),
    eye = new T.Vector3(0, 0, 0.23);
  try {
    const poses: number[] = [];
    for (const t of [0, 0.15, 0.27, 0.43, 0.55, 0.68, 0.8, 0.92, 1]) {
      v.update(f, 0, 0, "", 0.77, t * squeezeSeconds, false, d);
      v.group.updateMatrixWorld(true);
      assert.ok(piece.visible);
      piece.getMatrixAt(0, local);
      center.setFromMatrixPosition(local);
      poses.push(center.z);
      assert.ok(Math.abs(center.z - coarsePath(t).z) < 1e-5);
      center.applyMatrix4(piece.matrixWorld);
      assert.ok(center.z < 0 && Math.abs(center.x) < -0.35 * center.z);
      assert.equal(v.pick(new T.Raycaster(eye, center.sub(eye).normalize())), "returning", "phase " + t);
    }
    assert.ok(Math.min(...poses) > 0 && poses[4] < poses[0] - 9 && poses[8] === poses[0]);
    const before = v.group.matrix.clone();
    v.update(f, 0, 0, "returning", 0.77, 0, false, picked);
    assert.ok(v.group.matrix.equals(before));
    v.update({ ...f, stomach: 0, stomachFat: 0, stomachProtein: 0 }, 0, 0, "", 0.77, 0, false, d);
    assert.ok(!piece.visible);
    v.update(f, 0, 0, "", 0.77, 0, false, studyFor("stomach", d.parent, "meal", true)!);
    assert.ok(!piece.visible && v.group.matrixAutoUpdate);
  } finally {
    v.dispose();
  }
});
import { portionDistance, waveAtWall } from "../../app/body/outletPortion";
test("The same flake rises from below the meal to the surface and reaches the ring on the bend pulse", () => {
  const s = gastricVista(),
    meal = timeline("meal", 75, false, null, "mixed");
  const view = studyFor("stomach", "antrum~antrum!cutaway~flake~below", "meal", true)!;
  const above = studyFor("stomach", "antrum~cutaway~flake", "meal", true)!;
  assert.equal(above.target, "flake");
  assert.ok(!above.submerged);
  assert.equal(targetAddress(above, "flake"), "antrum~cutaway");
  const flake = s.group.getObjectByName("flake") as T.Mesh;
  try {
    s.update(meal[0], 0, 0, "flake", 0.72, 0, false, view);
    assert.equal(flake.visible, false);
    for (const t of [0.08, 0.36, 0.49, releasePhase, 0.83]) {
      const f = meal[48],
        time = t * squeezeSeconds,
        at = sortingAt(entryAt(f, time));
      s.update(f, 0, 0, "flake", 0.72, time, false, view);
      assert.equal(flake.visible, at.visible);
      assert.ok(Math.abs(flake.position.z + portionDistance(t)) < 1e-6);
      assert.equal(flake.position.z > 0, at.flake.s < pylorusAt - 1e-5);
      assert.ok(Math.abs(flake.rotation.z - 4.1 * t) < 1e-6);
      const pose = flake.matrix.clone();
      s.update(f, 0, 0, "flake", 1, time, false, above);
      assert.equal(flake.visible, at.visible);
      assert.ok(pose.equals(flake.matrix));
      if (t === releasePhase) {
        assert.ok(Math.abs(at.flake.s - pylorusAt) < 1e-6 && Math.abs(flake.position.z) < 1e-6);
        s.update(f, 0, 0, "", 1, time);
        s.group.updateMatrixWorld(true);
        for (const z of [22.635, 43.748, 67.72]) {
          const eye = new T.Vector3(0, 2.8, z);
          assert.equal(s.pick(new T.Raycaster(eye, flake.position.clone().sub(eye).normalize())), "flake");
        }
      }
    }
    for (const f of [meal[0], timeline("drink", 600)[10], timeline("run", 60)[4]]) {
      s.update(f, 0, 0, "flake", 1, releasePhase * squeezeSeconds, false, above);
      assert.equal(flake.visible, false);
    }
  } finally {
    s.dispose();
  }
});
test("Magnifying an attached villus preserves its local axes, neighbors, cut and circulation", () => {
  const s = bendScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const site = "leaf-26947";
  function draw(suffix: string, cut: number, dt = 0, open = true) {
    const d = studyFor(
      "gut",
      address("bend", "antrum~cutaway", site + suffix) + (open ? "~open" : ""),
      "meal",
      true,
    )!;
    assert.equal(d.atTip, open);
    assert.equal(d.targetGroup, "villi");
    assert.equal(d.scope, "Whole intestine");
    s.update(f, dt, 0, d.target, cut, portionSeconds, false, { ...d, lumen: true, followPortion: true });
    s.group.updateMatrixWorld(true);
    return d;
  }
  try {
    draw("", 1, 0, false);
    const projection = s.group.getObjectByName("selected-villus")!;
    const original = projection.matrixWorld.clone();
    const root = new T.Vector3().setFromMatrixPosition(projection.matrix);
    draw("", 0);
    const body = s.group.getObjectByName("bend-tissue")!;
    const core = s.group.getObjectByName("villus-core")!;
    const around = s.group.getObjectByName("adjacent villi") as T.InstancedMesh;
    const cover = body.children.find((x) => x.name === "selectedVillus") as T.InstancedMesh;
    const caps = core.children.find((x) => x instanceof T.InstancedMesh) as T.InstancedMesh;
    assert.ok(cover.userData.site === 26947 && around.count > 4 && around.count <= 80);
    assert.ok(root.distanceTo(new T.Vector3().setFromMatrixPosition(core.matrix)) < 1e-7);
    assert.ok(
      new T.Vector3()
        .setFromMatrixColumn(projection.matrix, 2)
        .distanceTo(new T.Vector3().setFromMatrixColumn(core.matrix, 1)) < 1e-7,
    );
    assert.ok(!projection.parent!.visible && body.parent!.visible);
    const eye = new T.Vector3(0.22, 0.21, 1).setLength(7.38);
    const ray = new T.Raycaster(eye, eye.clone().negate().normalize());
    assert.equal(s.pick(ray), "epithelium");
    const m = core.matrixWorld.clone();
    const pos = Array.from(caps.instanceMatrix.array);
    const picked = draw("-lymph", 1);
    assert.equal(picked.tipFlow, "lymph");
    assert.equal(picked.title, "Central lacteal");
    assert.deepEqual(Array.from(caps.instanceMatrix.array), pos);
    assert.ok(["blood", "lymph"].includes(s.pick(ray)!));
    assert.equal(draw("-goblet", 0.44, 0.35).tipCell, "goblet");
    assert.notDeepEqual(Array.from(caps.instanceMatrix.array), pos);
    assert.ok(core.matrixWorld.equals(m));
    draw("", 1, 0, false);
    assert.ok(projection.parent!.visible && !body.parent!.visible);
    assert.ok(projection.matrixWorld.equals(original));
  } finally {
    s.dispose();
  }
});
import { bendCrossing } from "../../app/body/depth";
test("A held duodenal projection supplies one cell and two different exits during transfer", () => {
  const s = bendScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const origin = address("bend", "antrum~cutaway", "leaf-26947-blood") + "~open";
  const d = studyFor("gut", origin, "meal", true)!;
  const key = bendCrossing(d, "glucose", 0.9923);
  const back = studyFor("gut", key, "meal", true)!;
  assert.equal(back.portionPhase, 0.9923);
  assert.equal(back.parent, origin);
  const change = bendCrossing(back, "fat");
  assert.equal(studyFor("gut", change, "meal", true)?.parent, origin);
  assert.equal(studyFor("gut", change, "meal", false)?.transfer, undefined);
  assert.equal(studyFor("gut", key, "drink")?.transfer, undefined);
  assert.equal(studyFor("gut", key.replace("-992300", "-1111111"), "meal", true)?.transfer, undefined);
  assert.equal(studyFor("gut", key.replace("26947-blood", "26941-blood"), "meal", true)?.transfer, undefined);
  const run = (kind: "glucose" | "amino" | "fat", t: number) => {
    const view = studyFor("gut", bendCrossing(back, kind), "meal", true)!;
    assert.equal(view.target, "leaf-26947");
    assert.equal(view.transfer, kind);
    s.update(f, 0, 0, view.target, 1, t, false, { ...view, followPortion: true, lumen: true });
    s.group.updateMatrixWorld(true);
    const core = s.group.getObjectByName("villus-core")!;
    const v = s.follow!.clone();
    assert.ok(v.distanceTo(onward(villusNetwork(), kind, t).applyMatrix4(core.matrixWorld)) < 1e-6);
    return v;
  };
  try {
    const cell = run("glucose", 0.31);
    const lining = s.group.getObjectByName("absorbing-cell")!;
    const local = lining.worldToLocal(cell.clone());
    assert.ok(Math.abs(local.y) < 1 && Math.hypot(local.x, local.z) < 0.01);
    assert.ok(cell.distanceTo(run("fat", 0.31)) < 1e-7);
    const sugar = run("glucose", 0.81);
    assert.ok(sugar.distanceTo(run("amino", 0.81)) < 1e-7);
    const fat = run("fat", 0.81);
    assert.ok(fat.distanceTo(sugar) > 0.16);
    assert.ok(cell.distanceTo(run("glucose", 0.31)) < 1e-7);
    s.update(f, 0, 0, d.target, 0.64, 0.9923 * portionSeconds, false, {
      ...d,
      lumen: true,
      followPortion: true,
    });
    const film = s.group.getObjectByName("lining-contact")!;
    assert.ok(film.parent!.visible);
    assert.equal(film.userData.material, "glucose");
  } finally {
    s.dispose();
  }
});
import {
  foldPit,
  stomachLift,
  juiceContact,
  juiceSource,
  pitWindow,
  releaseWindow,
} from "../../app/body/glandJuice";
test("One pit keeps the phase of its gland, moving rim and meal contact in the paired views", () => {
  const v = gastricVista(),
    g = glandScene();
  const film = g.group.children.find((o) => o.userData.confluence) as T.Mesh;
  const sample = (pit: number, stage: number, drink: boolean) => {
    const t = contractionAt(pit, stage) * squeezeSeconds;
    const f = drink ? water : food;
    const key = "pit-" + pit;
    const entry = address("antrum", "cutaway", key);
    const d = studyFor("stomach", address("gland", entry, "chief"), drink ? "drink" : "meal", !drink)!;
    assert.equal(d.gastricPit, pit);
    v.update(f, 0, 0, key, 1, t);
    g.update(f, 0, 0, d.target, 1, t, false, d);
    g.group.updateMatrixWorld(true);
    assert.ok(Math.abs(film.userData.release - pitReleaseAt(pit, t / squeezeSeconds)) < 1e-7);
    const spec = pitWindow(v.group, pit, g.group)[0];
    const m = v.group.children.find((o) => o.userData.pit === pit - 1) as T.Mesh;
    const mouth = new T.Vector3().fromBufferAttribute(m.geometry.getAttribute("position"), 0);
    const pool: T.Vector3 = m.userData.landing;
    const camera = new T.PerspectiveCamera(spec.fov, 1, 0.1, 900);
    camera.position
      .copy(spec.axis)
      .setLength(spec.scale / (2 * Math.tan((spec.fov * Math.PI) / 360)))
      .add(spec.center);
    camera.lookAt(spec.center);
    camera.updateMatrixWorld(true);
    for (const p of [mouth, pool]) {
      const q = p.clone().project(camera);
      assert.ok(Math.hypot(q.x, q.y) < 1 && Math.abs(q.z) < 1, [pit, stage, drink, q.x, q.y, q.z].join(" "));
    }
    return spec.center;
  };
  const food = timeline("meal", 75, false, null, "mixed")[48],
    water = timeline("drink", 600)[48];
  try {
    for (const drink of [false, true])
      for (let pit = 1; pit <= pitSites.length; pit++) {
        const a = sample(pit, 0.12, drink),
          b = sample(pit, 0.42, drink),
          c = sample(pit, 0.76, drink);
        assert.ok(a.distanceTo(b) + b.distanceTo(c) > 0.001);
      }
  } finally {
    v.dispose();
    g.dispose();
  }
});
test("The current beside a gastric pit is sampled above the mucus, separately from gland output", () => {
  const room = glandScene();
  const parent = address("antrum", "cutaway", "pit-8");
  const gland = address("gland", parent, "juice");
  const study = studyFor("stomach", gland, "meal", true)!;
  assert.equal(wetSample(study), "juice");
  for (const target of ["chief", "parietal", "pit", "protein", "mucus"]) {
    assert.equal(wetSample(studyFor("stomach", address("gland", parent, target), "meal", true)), "");
  }
  const entry = studyFor("stomach", address("gastric-fluid", gland), "meal", true)!;
  assert.equal(entry.back, "Back to gland");
  assert.equal(entry.parent, gland);
  try {
    const f = timeline("meal", 75, false, null, "mixed")[48];
    for (const phase of [0.03, 0.22, 0.47, 0.85]) {
      room.update(f, 0, 0, "juice", 0.78, phase * squeezeSeconds, false, study);
      room.group.updateMatrixWorld(true);
      const a = currentWindow(room.group, "juice", 0.2),
        b = currentWindow(room.group, "juice", 0.8);
      assert.deepEqual(a.point, b.point);
      assert.ok(new T.Vector3().fromArray(a.offset).distanceTo(new T.Vector3().fromArray(b.offset)) > 20);
      const pos = room.group.worldToLocal(new T.Vector3().fromArray(a.point));
      assert.ok(Math.abs(pos.x) > 25 && pos.y > 50 && pos.y < 72);
    }
  } finally {
    room.dispose();
  }
});
test("Above the lining, gastric juice reaches food. pH changes pepsin, not liquid motion or meal time", () => {
  const scene = glandScene();
  const meal = timeline("meal", 75, false, null, "mixed")[48];
  const buffered = timeline("meal", 75, false, "acidity", "mixed")[48];
  const view = studyFor(
    "stomach",
    address("gland", address("antrum", "cutaway", "pit-1"), "juice"),
    "meal",
    true,
  )!;
  const liquid = scene.group.getObjectByName("juice") as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const enzymes = scene.group.getObjectByName("enzyme") as T.InstancedMesh;
  const protein = scene.group.children.find(
    (o) => o.name === "protein" && o instanceof T.InstancedMesh && o.geometry.type === "SphereGeometry",
  ) as T.InstancedMesh;
  const mat = new T.Matrix4(),
    pos = new T.Vector3();
  function sample(frame: typeof meal, phase: number) {
    scene.update(frame, 0, 0, view.target, 1, phase * squeezeSeconds, false, view);
    scene.group.updateMatrixWorld(true);
    const surface = liquid.geometry.getAttribute("position");
    const layer = Array.from({ length: surface.count }, (_, i) => surface.getY(i));
    let above = 0;
    for (let i = 0; i < enzymes.count; i++) {
      enzymes.getMatrixAt(i, mat);
      pos.setFromMatrixPosition(mat);
      if (pos.y > 44) above++;
      assert.ok(pos.toArray().every(Number.isFinite));
    }
    return {
      layer,
      above,
      active: enzymes.count,
      samples: protein.count,
      colour: liquid.material.color.getHex(),
    };
  }
  try {
    assert.equal(view.target, "juice");
    const fed = sample(meal, 0.12);
    assert.ok(fed.above > 0 && fed.active > fed.above);
    const picked = new Set<string>();
    const dir = new T.Vector3(0, 0, -1).transformDirection(scene.group.matrixWorld);
    for (let i = 0; i < protein.count; i += 3) {
      protein.getMatrixAt(i, mat);
      pos.setFromMatrixPosition(mat);
      const origin = new T.Vector3(pos.x, pos.y, 129).applyMatrix4(scene.group.matrixWorld);
      const ray = new T.Raycaster(origin, dir);
      assert.ok(ray.intersectObject(liquid).length);
      const hit = scene.pick(ray);
      if (hit) picked.add(hit);
    }
    for (let i = 1; i <= 10; i++) assert.ok(picked.has("coil-" + i));
    const milder = sample(buffered, 0.12);
    assert.deepEqual(milder.layer, fed.layer);
    assert.ok(milder.active < fed.active && cutShare(buffered) < cutShare(meal));
    assert.notDeepEqual(sample(meal, 0.44).layer, fed.layer);
    assert.deepEqual(sample(meal, 0.12), fed);
    const water = sample(timeline("drink", 600)[24], 0.12);
    const empty = sample(timeline("run", 60)[36], 0.12);
    assert.equal(water.samples + empty.samples, 0);
    assert.notEqual(water.colour, fed.colour);
    assert.ok(Math.max(...empty.layer) < Math.max(...water.layer) - 14);
  } finally {
    scene.dispose();
  }
});
test("A gland section uncovers the upper channel, fork and chief cells in order and closes again", () => {
  const s = glandScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const sites = [
    [1, 22],
    [-23, -10],
    [22, -48],
  ];
  try {
    s.group.updateMatrixWorld(true);
    const sample = (open: number) => {
      s.update(f, 0, 0, "", open, 0.34);
      const active = s.group.children.filter((m) => m.visible && m.name);
      for (const m of active) if (m instanceof T.InstancedMesh) assert.ok(m.count <= m.instanceMatrix.count);
      return sites.map(([x, y]) => {
        const ray = new T.Raycaster(
          new T.Vector3(x, y, 130).applyMatrix4(s.group.matrixWorld),
          new T.Vector3(0, 0, -1).transformDirection(s.group.matrixWorld),
        );
        const hit = ray.intersectObjects(active, false)[0];
        assert.equal(s.pick(ray), hit.object.name);
        return !!hit.object.userData.nearGland;
      });
    };
    assert.deepEqual(sample(0), [true, true, true]);
    assert.deepEqual(sample(0.27), [false, true, true]);
    assert.deepEqual(sample(0.74), [false, false, true]);
    assert.deepEqual(sample(1), [false, false, false]);
    assert.deepEqual(sample(0), [true, true, true]);
  } finally {
    s.dispose();
  }
});
import { cutShare, splitAt, portionNumber } from "../../app/body/glandStudy";
import { isolatedCoil, sampleLens } from "../../app/body/foodProtein";
test("Protein examples split in proportion to the stomach pools and the same selected strand fills both lenses", () => {
  const high = timeline("meal", 75, false, "acidity", "mixed"),
    low = timeline("meal", 75, false, null, "mixed");
  const id = "coil-5";
  const parent = address("antrum", "cutaway", "pit-1");
  const view = address("gland", parent, id);
  const sample = studyFor("stomach", view, "meal", true)!;
  assert.equal(sample.targetGroup, "protein");
  assert.equal(sample.target, id);
  assert.equal(studyFor("stomach", view, "meal")!.target, "");
  for (const invalid of ["coil-11", "coil-01", "coil-0", "food-10", "coil-4.7"])
    assert.equal(portionNumber(invalid), 0);
  const both = glandScene(),
    lens = isolatedCoil();
  const part = (scene: typeof both, shape: string) =>
    scene.group.children.find(
      (o) => o.name === "one-coil" && o instanceof T.InstancedMesh && o.geometry.type === shape,
    ) as T.InstancedMesh;
  const round = part(both, "SphereGeometry"),
    large = part(lens, "SphereGeometry");
  const bonds = part(lens, "CylinderGeometry");
  const tests = [0, 24, 48, 90, 240];
  try {
    for (const series of [high, low])
      for (const i of tests) {
        const f = series[i];
        const u = cutShare(f);
        const count = Array.from({ length: 10 }, (_, j) => splitAt(u, j + 1)).filter(Boolean).length;
        assert.ok(Math.abs(count - (10 * f.stomachPeptides) / f.stomachProtein) <= 0.5);
        both.update(f, 0, 0, id, 0.59, 0.53);
        lens.update(f, 0, 0, id, 0.59, 0.53);
        both.group.updateMatrixWorld(true);
        const [a, b] = sampleLens(0.53, 5, both.group, true);
        assert.deepEqual(a.point, b.point);
        assert.ok(
          a.center
            .clone()
            .applyMatrix4(both.group.matrixWorld)
            .distanceTo(new T.Vector3().fromArray(a.point)) < 1e-6,
        );
        assert.equal(round.count, large.count);
        assert.equal(large.count - bonds.count, splitAt(u, 5) ? 2 : 1);
        for (let k = 0; k < round.count; k++) {
          const x = new T.Matrix4(),
            y = x.clone();
          round.getMatrixAt(k, x);
          large.getMatrixAt(k, y);
          assert.ok(x.equals(y));
          const pos = new T.Vector3().setFromMatrixPosition(y);
          assert.ok(pos.distanceTo(a.center) < a.scale * 0.5);
        }
      }
    assert.equal(splitAt(cutShare(high[48]), 5), false);
    assert.equal(splitAt(cutShare(low[48]), 5), true);
  } finally {
    both.dispose();
    lens.dispose();
  }
});
import { pitOnFold } from "../../app/body/glandStudy";
test("A cavity visit keeps its origin while offering one illustrated fold. A selected pit takes precedence", () => {
  const origin = address("cutaway", "cutaway~surface", "juice") + "~inside";
  const gland = studyFor("stomach", address("gland", origin), "meal", true)!;
  assert.equal(gland.gastricPit, 1);
  assert.equal(gland.parent, origin);
  assert.equal(gland.back, "Back inside");
  const pit = studyFor("stomach", pitOnFold(gland), "meal", true)!;
  assert.equal(pit.parent, origin);
  assert.equal(pit.back, "Back inside");
  const specific = address("antrum", origin, "pit-13");
  const other = studyFor("stomach", address("gland", specific), "drink")!;
  assert.equal(other.gastricPit, 13);
  assert.equal(pitOnFold(other), specific);
  assert.equal(studyFor("stomach", "gland~cutaway", "meal", true)!.gastricPit, undefined);
});
import {
  activitySample,
  bodySection,
  fromSection,
  sectionLens,
  lobuleFromSection,
} from "../../app/body/BodySection";
import { portalGroup, portalGroups } from "../../app/body/hepaticBranches";
test("Corresponding liver branches lead to their own opening and keep readings at the appropriate scale", () => {
  const unique = new Set<string>();
  for (const group of portalGroups) {
    assert.deepEqual([...new Set(group.entries.map((e) => e[1]))], ["portal", "supply", "ducts"]);
    for (const [id, role, name] of group.entries) {
      assert.equal(portalGroup(id)?.name, group.name);
      assert.ok(name.startsWith(group.name));
      assert.ok(!unique.has(id));
      unique.add(id);
    }
  }
  for (const [branch, role, metric] of [
    ["FJ3074", "portal", "portal"],
    ["FJ3075", "artery", "hepaticArtery"],
    ["FJ3072", "bile", "bileStore"],
    ["FJ2414", "central", "hepaticOut"],
  ]) {
    const route = address("liver-cut", "", branch),
      source = studyFor("liver", route, "meal", true)!;
    const next = studyFor("liver", lobuleFromSection(source, route), "meal", true)!;
    assert.equal(next.target, role);
    assert.equal(next.parent, route);
    assert.equal(source.metrics[0], metric);
    assert.equal(next.metrics[0], metric);
    for (const [origin, solute] of [
      ["sugar-body", "taggedPortal"],
      ["protein-body", "proteinPortal"],
    ]) {
      const path = address("liver-cut", origin, branch),
        entry = studyFor("liver", path, "meal", true)!;
      const focused = studyFor("liver", lobuleFromSection(entry, path), "meal", true)!;
      assert.equal(entry.metrics[0], solute);
      assert.equal(focused.metrics[0], solute);
      assert.equal(focused.target, role);
    }
  }
});

test("Open liver vessels carry meal sugar into the corresponding lobule and on to the channel", () => {
  for (const [branch, role] of [
    ["portal", "portal"],
    ["FJ3074", "portal"],
    ["FJ3075", "artery"],
    ["FJ2414", "central"],
    ["FJ3072", "bile"],
    ["ducts", "bile"],
    ["tissue", "tissue"],
  ]) {
    const origin = address("liver-cut", "surface~lateral", branch) + "~wall";
    const section = studyFor("liver", origin, "meal", true)!;
    const path = lobuleFromSection(section, origin);
    const lobule = studyFor("liver", path, "meal", true)!;
    const channel = studyFor("liver", address("sinusoid-wall", path), "meal", true)!;
    const blood = ["portal", "artery", "central"].includes(role);
    assert.equal(lobule.target, role);
    assert.equal(lobule.parent, origin);
    assert.equal(lobule.portalCargo, blood ? "glucose" : undefined);
    assert.equal(channel.liverPass?.kind, lobule.portalCargo);
    assert.equal(studyFor("liver", path, "run")?.portalCargo, undefined);
    if (blood) assert.equal(lobule.scope, "From this meal · whole liver");
  }
});

test("The organ beside the body uses the same structure IDs as the entered section", () => {
  const heart = activitySample("heart", "run", true, "chambers.lv")!;
  assert.equal(heart.study.target, "lv");
  assert.equal(heart.study.kind, "chambers");
  assert.equal(heart.pin, "chambers.lv");
  const cell = activitySample("pancreas", "meal", true, "islet.beta-3")!;
  assert.equal(cell.study.target, "beta-3");
  assert.equal(cell.study.targetGroup, "beta");
  assert.equal(activitySample("pancreas", "meal", true, heart.pin)?.pin, "");
  assert.equal(activitySample("liver", "meal", true, "lobule.blood")?.study.target, "blood");
  assert.equal(activitySample("liver", "meal", false, "lobule.blood"), undefined);
  assert.equal(activitySample("kidneys", "drink", false, ""), undefined);
});
test("The pancreas section in the body carries the selected islet and surface to both scales", () => {
  const area = "surface~tail";
  const p = address("pancreas-cut", area, "cluster-12");
  assert.equal(bodySection("liver", p, "meal"), undefined);
  assert.equal(bodySection("pancreas", area, "meal"), undefined);
  const scene = bodySection("pancreas", p, "meal")!;
  assert.equal(scene.parent, area);
  assert.equal(scene.targetGroup, "hormone");
  assert.equal(sectionLens(scene).mark![0], 51);
  assert.equal(targetAddress(scene, "cluster-12"), address("pancreas-cut", area));
  for (const [key, kind] of [
    ["cluster-12", "islet"],
    ["tissue", "acinus"],
    ["juice", "biliary"],
  ]) {
    const path = address("pancreas-cut", area, key);
    const spot = bodySection("pancreas", path, "meal")!;
    const next = studyFor("pancreas", fromSection(spot, path)!.view, "meal", true)!;
    assert.equal(next.kind, kind);
    assert.equal(next.parent, path);
  }
});
test("A liver route in the body opens the corresponding lobule port or common duct with whole-organ readings", () => {
  for (const [id, role, metric, destination] of [
    ["FJ3126", "portal", "portal", "portal"],
    ["FJ3117", "supply", "hepaticArtery", "artery"],
    ["FJ3119", "hepatic", "hepaticOut", "central"],
    ["FJ3123", "ducts", "bileStore", "bile"],
  ]) {
    const path = address("liver-cut", "surface~lateral", id);
    const branch = bodySection("liver", path, "meal")!;
    assert.equal(branch.target, id);
    assert.equal(branch.targetGroup, role);
    assert.equal(branch.metrics[0], metric);
    const next = studyFor("liver", fromSection(branch, path)!.view, "meal", true)!;
    assert.equal(next.kind, role === "ducts" ? "biliary" : "sinusoids");
    assert.equal(next.target, destination);
    assert.equal(next.parent, path);
  }
  assert.equal(bodySection("pancreas", "pancreas-cut~surface~cluster-8", "meal")!.metrics[0], "release");
  assert.equal(bodySection("pancreas", "pancreas-cut~surface~juice", "meal")!.metrics[0], "lipaseSupply");
});
import { ureterDestination } from "../../app/body/ureterStudy";
test("Located kidney sections follow one side through the urine wave. Unlocated views retain both inlets", () => {
  for (const side of ["right", "left"]) {
    const source = address("kidney", "surface~kidney-" + side, "pyramid-4");
    const k = bodySection("kidneys", source, "drink")!;
    assert.equal(k.kidneySide, side);
    const next = studyFor("kidneys", fromSection(k, source)!.view, "drink")!;
    assert.equal(next.kind, "ureter");
    assert.equal(next.parent, source);
    assert.equal(ureterDestination(next), side + "-inlet");
    const known = studyFor("kidneys", address("ureter", "surface~ureter-" + side + "~activity"), "drink")!;
    assert.equal(ureterDestination(known), side + "-inlet");
  }
  const example = studyFor("kidneys", address("ureter", "kidney~~ureter"), "drink")!;
  assert.equal(ureterDestination(example), "ureters");
});
test("A bladder section in the body connects its inlets, folds and outlet to the same stored instant", () => {
  for (const id of ["left-inlet", "right-inlet", "urine", "outlet", "wall", "dome", "lining", ""]) {
    const origin = address("reservoir", "surface", id);
    const section = bodySection("bladder", origin, "drink")!;
    assert.equal(section.target, id);
    assert.equal(section.bladderView, undefined);
    const next = studyFor("bladder", fromSection(section, origin)!.view, "drink", false, 304.7)!;
    assert.equal(next.parent, origin);
    if (id.endsWith("-inlet")) {
      assert.equal(next.kind, "ureter");
      assert.equal(next.kidneySide, id.split("-")[0]);
    } else {
      assert.equal(next.kind, "voiding");
      assert.equal(next.outflow!.volume, 304.7);
    }
  }
});
import { inletPhase, inletTime, transitSeconds } from "../../app/body/urinaryTransit";
test("an observer stays inside the filling bladder and can touch either mouth or the closed neck", () => {
  const frames = timeline("drink", 600),
    scene = bladderScene();
  const study = studyFor("bladder", "reservoir", "drink")!;
  const water = scene.group.getObjectByName("urine")!;
  const ray = new T.Raycaster(new T.Vector3(0, 0, 0.23), new T.Vector3(0, 0, -1));
  try {
    for (const index of [0, 16, 48, 120, 240]) {
      const f = frames[index];
      for (const [bladderSeat, focus] of [
        ["bladder-right", "right-inlet"],
        ["bladder-left", "left-inlet"],
        ["bladder-neck", "outlet"],
      ] as const) {
        const entry = { ...study, bladderSeat };
        for (const t of [0.25, 0.75]) {
          scene.update(f, 0, 0, "", 0.81, inletTime(t), false, entry);
          scene.group.updateMatrixWorld();
          assert.equal(scene.pick(ray), focus, bladderSeat + " at " + index + " / " + t);
          assert.equal(water.visible, false);
          const m = scene.group.matrix.clone();
          scene.update(f, 0, 0, focus, 0.81, inletTime(t), false, entry);
          scene.group.updateMatrixWorld();
          assert.ok(scene.group.matrix.equals(m));
        }
      }
      scene.update(f, 0, 0, "", 0.81, inletTime(0.75), false, study);
      scene.group.updateMatrixWorld();
      assert.ok(scene.group.matrix.equals(new T.Matrix4()));
      assert.equal(water.visible, f.bladder > 0.01);
    }
  } finally {
    scene.dispose();
  }
});
test("the smooth bladder floor stays selectable under the fluid, between folds and outlet", () => {
  const scene = bladderScene(),
    frames = timeline("drink", 600);
  const wall = scene.group.getObjectByName("lining") as T.Mesh<T.BufferGeometry>;
  const g = wall.geometry;
  const ray = new T.Raycaster();
  ray.ray.direction.set(0, 0, -1);
  // Follow the same location on the material instead of picking a screen rectangle.
  function at(v: number) {
    const uv = g.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) {
      if (Math.abs(uv.getX(i) - v) < 0.007 && Math.abs(uv.getY(i) - 0.5) < 0.0001) {
        ray.ray.origin.fromBufferAttribute(g.getAttribute("position") as T.BufferAttribute, i);
        ray.ray.origin.z += 100;
        return scene.pick(ray);
      }
    }
  }
  try {
    for (const opening of [0.37, 0.75, 1])
      for (const index of [0, 16, 48, 120, 180]) {
        const f = frames[index];
        scene.update(f, 0, 0, "", opening, inletTime(0.25));
        scene.group.updateMatrixWorld();
        assert.equal(at(0.2), "trigone");
        assert.equal(at(0.1), "outlet");
        assert.equal(at(0.33), index ? "urine" : "lining");
        const xyz = g.getAttribute("position").array.slice();
        scene.update(f, 0, 0, "trigone", opening, inletTime(0.75));
        assert.deepEqual(g.getAttribute("position").array, xyz);
        assert.equal(at(0.2), "trigone");
      }
    assert.equal(studyFor("bladder", "reservoir~~trigone", "drink")?.target, "trigone");
  } finally {
    scene.dispose();
  }
});
test("the last segment of each ureter stays behind the opened lining as storage changes", () => {
  const f = timeline("drink", 600),
    scene = bladderScene();
  const wall = scene.group.getObjectByName("lining")!;
  const ray = new T.Raycaster();
  ray.ray.direction.set(0, 0, -1);
  try {
    for (const side of ["left", "right"] as const) {
      const id = side + "-inlet";
      const duct = scene.group.children.find(
        (m) =>
          m.name === id && m instanceof T.Mesh && m.geometry.type === "TubeGeometry" && m.renderOrder !== 3,
      ) as T.Mesh<T.TubeGeometry>;
      const { radialSegments: n, tubularSegments: m } = duct.geometry.parameters;
      const p = duct.geometry.getAttribute("position");
      for (const i of [0, 12, 48, 120, 240]) {
        scene.update(f[i], 0, 0, "", 1, inletTime(side === "left" ? 0.75 : 0.25));
        scene.group.updateMatrixWorld();
        let underneath = 0;
        for (let k = m - 4; k <= m; k++) {
          for (let j = 0; j < n; j += 3) {
            const v = k * (n + 1) + j;
            ray.ray.origin.set(p.getX(v), p.getY(v), 90);
            const surface = ray.intersectObject(wall, false)[0];
            if (!surface) continue;
            assert.ok(p.getZ(v) <= surface.point.z, side + " tube projected above lining at " + i);
            underneath++;
          }
        }
        assert.ok(underneath > 20);
      }
    }
  } finally {
    scene.dispose();
  }
});
test("A travelling pocket reaches its own opening and pauses without adding volume", () => {
  const scene = bladderScene(),
    f = timeline("drink", 600)[120],
    stored = f.bladder;
  const jet = (side: string) =>
    scene.group.children.find((m) => m.name === side + "-inlet" && m.renderOrder === 3)!;
  const water = scene.group.getObjectByName("urine") as T.Mesh<T.BufferGeometry>;
  try {
    for (const side of ["right", "left"] as const) {
      const t = timeForWave(1, side);
      for (const offset of [0, -1, 5]) {
        const clock = t + offset * transitSeconds;
        assert.ok(Math.abs(inletPhase(clock) - (side === "right" ? 0.25 : 0.75)) < 1e-8);
        assert.ok(Math.abs(waveCenter(inletTime(inletPhase(clock)), side) - 1) < 1e-8);
        scene.update(f, 0.37, 0, "", 1, clock);
        assert.ok(jet(side).visible && !jet(side === "right" ? "left" : "right").visible);
        const held = jet(side).scale.clone();
        scene.update(f, 0, 0, "urine", 0.81, clock);
        assert.deepEqual(jet(side).scale, held);
        assert.ok(water.visible);
        const depth = water.geometry.getAttribute("pathDepth");
        assert.ok(Math.max(...depth.array) > 15 && Math.min(...depth.array) === 0);
        scene.update({ ...f, urine: 0 }, 0, 0, "", 1, clock);
        assert.equal(jet(side).visible, false);
        scene.update({ ...f, bladder: 0 }, 0, 0, "", 1, clock);
        assert.equal(water.visible, false);
        assert.equal(jet(side).visible, false);
      }
    }
    assert.equal(f.bladder, stored);
  } finally {
    scene.dispose();
  }
});
test("A jet leaves a closed inlet and disperses without changing the stored volume", () => {
  const scene = bladderScene(),
    f = timeline("drink", 600)[120],
    volume = f.bladder;
  try {
    for (const side of ["right", "left"] as const) {
      const jet = scene.group.children.find(
        (m) => m.name === side + "-inlet" && m.renderOrder === 3,
      ) as T.Mesh<T.TubeGeometry>;
      const peak = side === "right" ? 0.25 : 0.75;
      const read = (phase: number) => {
        scene.update(f, 0, 0, "", 1, inletTime(phase));
        assert.ok(jet.visible);
        const dye = jet.geometry.getAttribute("dye"),
          u = jet.geometry.getAttribute("uv");
        let total = 0,
          dist = 0,
          near = 0;
        for (let i = 0; i < dye.count; i++) {
          const strength = dye.getX(i);
          total += strength;
          dist += strength * u.getX(i);
          if (u.getX(i) < 0.1) near += strength;
        }
        assert.ok(total > 0);
        return { center: dist / total, near };
      };
      const at = read(peak),
        mix = read(peak + 0.11);
      assert.ok(at.near > 0 && mix.near === 0);
      assert.ok(mix.center > at.center + 0.26);
      assert.deepEqual(read(peak), at);
      scene.update(f, 0, 0, "", 1, inletTime(peak + 0.38));
      assert.equal(jet.visible, false);
      for (const inactive of [
        { ...f, bladder: 6 },
        { ...f, urine: 0 },
      ]) {
        scene.update(inactive, 0, 0, "", 1, inletTime(peak + 0.11));
        assert.equal(jet.visible, false);
      }
    }
    assert.equal(f.bladder, volume);
  } finally {
    scene.dispose();
  }
});
import { entryPictures } from "../../app/body/gallery";
test("The default and signal views of each experiment have two distinct renderable examples", () => {
  const canDraw = new Set<string>(entryPictures);
  for (const id of ["meal", "run", "drink", "heat"] as const) {
    const f = timeline(id, id === "meal" ? 75 : id === "run" ? 60 : id === "drink" ? 600 : 38)[48];
    for (const watch of [true, false])
      for (const nutrient of ["Carbs", "Protein", "Fat"] as const) {
        const doors = entryViews(id, watch, null, f, nutrient);
        assert.equal(new Set(doors.map((d) => d.key)).size, 2);
        for (const d of doors) assert.ok(canDraw.has(d.key), d.key);
      }
  }
});
test("Every insulin stop opens its own functional tissue, including both venous stops", async () => {
  const { signalStops } = await import("../../app/body/InsulinJourney");
  const studies = signalStops.map(({ inside }) => studyFor(inside.organ, inside.view, "meal", true)!);
  assert.deepEqual(
    studies.map((s) => [s.kind, s.target]),
    [
      ["islet", "beta-5"],
      ["sinusoids", "portal"],
      ["insulin-capture", ""],
      ["chambers", "rv"],
      ["lung-loop", "trunk"],
      ["lung-loop", "la"],
      ["chambers", "lv"],
      ["uptake", ""],
      ["reserve", ""],
    ],
  );
  assert.equal(studies[7].parent, "reserve~inside");
});
test("The uptake windows follow local event time and storage has a separate scene", async () => {
  const { insulinWindows } = await import("../../app/body/mealWindows");
  const { signalIndex, signalProgress } = await import("../../app/body/InsulinJourney");
  assert.equal(insulinWindows(undefined, undefined, "action")[1].kind, "uptake");
  const [surface, receptor] = insulinWindows("out", undefined, "liverInsulin");
  assert.equal(surface.kind, "insulin-capture");
  assert.equal(receptor.kind, surface.kind);
  assert.deepEqual(surface.point, receptor.point);
  assert.ok("follow" in receptor && receptor.follow);
  assert.ok(receptor.scale < surface.scale);
  assert.equal(insulinWindows(undefined, undefined, "mealMuscle")[1].kind, "reserve");
  const meal = timeline("meal", 75, false, null, "mixed");
  const stores = (f: (typeof meal)[number]) => insulinWindows(undefined, undefined, "mealMuscle", f);
  assert.equal(stores(meal[0])[1].kind, "reserve");
  assert.ok(meal[1].muscleFuel?.made && meal[1].mealMuscle < 0.005);
  assert.equal(stores(meal[1])[1].kind, "reserve");
  assert.equal(stores({ ...meal[120], muscleFuel: undefined })[1].kind, "reserve");
  const [fibre, tip] = stores(meal[120]);
  assert.equal(fibre.kind, "reserve");
  assert.equal(tip.kind, "branch-tip");
  assert.deepEqual(tip.point, fibre.point);
  assert.ok("posed" in tip && tip.posed && tip.region === fibre.key);
  assert.equal(signalProgress(signalIndex(947), 947), 36 / 89);
  assert.equal(insulinWindows("out")[0].kind, "sinusoids");
  for (const [n, expected] of [
    [38, 0.5],
    [267, 0.66],
    [816, 0],
    [873, 0.6],
    [1000, 1],
  ])
    assert.equal(signalProgress(signalIndex(n), n), expected);
});
test("Short links preserve an event, a cut and a pause with a fitted camera", async () => {
  const { viewLink, readView } = await import("../../app/body/viewLink");
  const settings = readView(new URLSearchParams("still=1&phase=0&cut=0"))!;
  assert.equal(settings.frozen, true);
  assert.equal(settings.moment, 0);
  assert.equal(settings.cut, 0);
  const link = new URL(viewLink("http://localhost/body/", settings));
  assert.equal(link.searchParams.has("pose"), false);
  assert.deepEqual(readView(link.searchParams), settings);
  assert.equal(readView(new URLSearchParams("case=meal&cut=-1&phase=1.4")), undefined);
  assert.equal(readView(new URLSearchParams("case=run&still=0")), undefined);
  assert.equal(readView(new URLSearchParams("still=1&pose=invalid")), undefined);
});
import { leafletIds, leafletGroup, valveLeaflet } from "../../app/pulse/valveSeat";
for (const outlet of ["aortic", "pulmonary"] as const)
  test(
    "the three " + outlet + " pockets keep their attachments, close edge to edge and separate on ejection",
    () => {
      const cusps = leafletIds
        .filter((id) => leafletGroup(id) === outlet)
        .map((id) => valveLeaflet(outlet, id));
      assert.equal(cusps.length, 3);
      for (const [index, cusp] of cusps.entries()) {
        const next = cusps[(index + 1) % 3];
        const rim = cusp.getAttribute("rim");
        const width = (rim.array as Float32Array).findIndex((t) => t > 0);
        const at = (g: T.BufferGeometry, i: number, attribute = "position") =>
          new T.Vector3().fromBufferAttribute(g.getAttribute(attribute), i);
        for (let j = 0; j < width; j++) assert.ok(at(cusp, j).distanceTo(at(cusp, j, "opened")) < 1e-4);
        for (let j = 0; j < width / 2; j++) {
          const a = rim.count - 1 - j,
            b = rim.count - width + j;
          assert.ok(at(cusp, a).distanceTo(at(next, b)) < 1e-4, "no daylight along the paired seam");
          if (j > width / 4)
            assert.ok(at(cusp, a, "opened").distanceTo(at(next, b, "opened")) > 5, "open passage");
        }
      }
      cusps.forEach((g) => g.dispose());
    },
  );
test("pocket blood follows the held breath, while narrowing changes the local opening independently", () => {
  const view = alveolarScene();
  const f = { tidal: 990, breaths: 22 } as import("../../app/body/model").Frame;
  const target = "pocket-17",
    study = studyFor("lungs", address("alveoli", "bronchiole~activity!FJ2458~sacs", target), "run")!;
  const sample = (n: number, phase: number) => {
    const cycle = ductBreath(f, phase);
    view.update(
      f,
      0.12,
      cycle.full,
      target,
      1,
      0,
      false,
      { ...study, pocket: 17, branch: alveolarUnit(22, n) },
      cycle,
    );
  };
  try {
    sample(40, 0.45);
    let lining: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> | undefined;
    view.group.traverse((obj) => {
      if (obj.name === "selected-pocket" && obj instanceof T.Mesh && obj.geometry.getAttribute("sheetPoint"))
        lining = obj;
    });
    assert.ok(lining);
    const m = lining.material;
    const shader = {
      uniforms: {} as Record<string, T.IUniform>,
      vertexShader: T.ShaderLib.standard.vertexShader,
      fragmentShader: T.ShaderLib.standard.fragmentShader,
    };
    m.onBeforeCompile(shader as Parameters<typeof m.onBeforeCompile>[0], {} as T.WebGLRenderer);
    const { passage, unitFill } = shader.uniforms;
    assert.equal(passage.value, 0.45);
    const late = unitFill.value;
    sample(40, 0.45);
    assert.equal(passage.value, 0.45);
    sample(0, 0.45);
    assert.equal(passage.value, 0.45);
    assert.notEqual(unitFill.value, late);
    sample(40, 0.71);
    assert.equal(passage.value, 0.71);
    sample(40, 0.45);
    assert.equal(passage.value, 0.45);
    assert.equal(unitFill.value, late);
  } finally {
    view.dispose();
  }
});
import { pocketCell, wallSample } from "../../app/body/airwayStudy";
test("a picked lining sample keeps its identity in the open exchange wall across the replay seam", () => {
  const parent = "bronchiole~activity!FJ2458~sacs";
  for (const phase of [0, 0.05, 0.45, 0.69, 0.998, 1]) {
    const ids = new Set<number>();
    for (let id = 1; id <= 11; id++) {
      const at = cellTransit(id, phase);
      const target = wallSample(17, phase, at);
      assert.equal(pocketCell(target), id);
      ids.add(pocketCell(target));
      const view = address("alveoli", parent, target);
      const cut = studyFor("lungs", address("air-sac", view, "red-" + id), "run")!;
      assert.equal(cut.target, "red-" + id);
      assert.equal(cut.parent, view);
      assert.equal(studyFor("lungs", cut.parent, "run")!.target, target);
    }
    assert.equal(ids.size, 11);
  }
  for (const key of ["pocket-12-red-12", "pocket-12-red-0", "pocket-49-red-1", "pocket-1-red-01"])
    assert.equal(pocketCell(key), 0);
});
test("Following an absorption route keeps its place on either branch and leaves old numeric links alone", () => {
  const pictures = new Set<string>();
  for (const label of ["Carbs", "Protein", "Fat", "Water"] as const) {
    const id = label === "Water" ? "drink" : "meal";
    const code = label + ".drainage";
    const saved = readPath(id, true, code)!;
    const { index, path } = saved,
      stop = path.stops[index];
    assert.equal(stop.region, "vessels");
    assert.equal(stop.metric, mealRoute(label).trace);
    const picture = stopPicture(id, stop);
    assert.match(picture, /^path-flow-/);
    pictures.add(picture);
    assert.match(path.stops[index - 1].view, /^villus/);
    for (const view of ["absorption-route", "absorption-route~ileum", "absorption-route~jejunum"]) {
      const here = onPath(saved, "vessels", view, false)!;
      assert.equal(here.detour, false);
      assert.equal(pathAt(here), code);
    }
    const next = path.stops[index + 1];
    if (label !== "Water") assert.equal(next.view, mealRoute(label).view);
    else assert.equal(next.region, "kidneys");
  }
  assert.equal(pictures.size, 4);
  for (const [id, key, kind] of [
    ["meal", "Carbs.8", "liver-cut"],
    ["meal", "Carbs.9", "sinusoids"],
  ] as const) {
    const { path, index } = readPath(id, true, key)!;
    assert.equal(path.stops[index].view.split("~")[0], kind);
  }
});
test("Both pancreatic juice and bile leave the papilla and reach the meal in section and from inside", () => {
  const meals = timeline("meal", 75, false, null, "mixed"),
    s = bendScene();
  const papilla = s.group.getObjectByName("papilla")!;
  const streams = s.group.children.filter(
    (e): e is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> =>
      e instanceof T.Mesh && ["bile", "pancreas"].includes(e.name) && !(e.geometry instanceof T.TubeGeometry),
  );
  assert.equal(streams.length, 2);
  const food = (s.group.getObjectByName("portion") as T.Mesh).geometry.getAttribute("position");
  const sample = new T.Vector3(),
    tip = new T.Vector3();
  for (const lumen of [false, true]) {
    const study = { ...studyFor("gut", "bend~cutaway~papilla", "meal", true)!, followPortion: lumen, lumen };
    for (const minute of [1, 48, 120]) {
      s.update(meals[minute], 0, 0, "papilla", 1, stops[1].at * squeezeSeconds, false, study);
      for (const jet of streams) {
        const points = jet.geometry.getAttribute("position");
        assert.ok(jet.visible && jet.material.opacity > 0.9);
        assert.ok(
          sample.fromBufferAttribute(points, 0).distanceTo(papilla.position) < 0.5,
          "starts in opening",
        );
        tip.fromBufferAttribute(points, points.count - 1);
        let distance = Infinity;
        for (let j = 0; j < food.count; j++)
          distance = Math.min(distance, sample.fromBufferAttribute(food, j).distanceTo(tip));
        assert.ok(distance < 0.55, "reaches moving meal surface");
      }
    }
    for (const jet of streams) {
      s.update(meals[48], 0, 0, jet.name, 1, 3, false, study);
      assert.ok(jet.material.opacity > 3 * streams.find((other) => other !== jet)!.material.opacity);
    }
    s.update(meals[0], 0, 0, "papilla", 1, 1, false, study);
    assert.ok(streams.every((jet) => !jet.visible));
  }
  s.dispose();
});
test("Opening a fat drop from the intestine preserves both guides to its location", () => {
  const entry = readPath("meal", true, "Fat.2")!;
  const visit = address("mixing", "bend~cutaway~papilla");
  const drop = onPath(entry, "gut", visit, false)!;
  assert.ok(!drop.detour);
  assert.equal(pathAt(drop), "Fat.6");
  assert.equal(pathAt(pathSelection("meal", true, "gut", visit, "Fat", false)), "Fat.6");
  const scene = studyFor("gut", visit, "meal", true)!;
  assert.equal(scene.back, "Back to opening");
  assert.equal(pathAt(onPath(drop, "gut", scene.parent, false)!), "Fat.2");
  assert.equal(studyFor("pancreas", "mixing~biliary", "meal", true)!.back, "Back to ducts");
});
test("Keep drop selection and its intestinal entrance when comparing enzyme activity", () => {
  const q = "mixing~bend!cutaway!papilla~~pair";
  const paired = studyFor("gut", q, "meal", true)!;
  assert.ok(paired.oilPair);
  assert.equal(paired.parent, "bend~cutaway~papilla");
  const chosen = studyFor("gut", targetAddress(paired, "lipase"), "meal", true)!;
  assert.ok(chosen.oilPair);
  assert.equal(chosen.target, "lipase");
  assert.equal(targetAddress(chosen, "lipase"), q);
  assert.ok(!studyFor("gut", q, "meal", false)!.oilPair);
});
import { lipaseScene } from "../../app/body/lipase";
import lipaseFold from "../../app/body/lipase.json" with { type: "json" };
test("One triglyceride yields two outer chains while the backbone keeps its middle chain", () => {
  const parent = "mixing~bend!cutaway!papilla~lipase~pair";
  const d = studyFor("gut", address("lipase-cut", parent), "meal", true)!;
  assert.equal(d.parent, parent);
  assert.equal(studyFor("liver", "lipase-cut", "drink", true), null);
  assert.equal(studyFor("pancreas", "lipase-cut", "meal", false), null);
  assert.deepEqual(
    lipaseFold.enzyme.map((run) => run.trace.length),
    [29, 375, 44],
  );
  assert.equal(
    lipaseFold.anchor.reduce((n, run) => n + run.trace.length, 0),
    85,
  );
  assert.deepEqual(lipaseFold.active[0][2], [0, 0, 0]);
  const meal = timeline("meal", 75, false, null, "mixed")[48],
    half = timeline("meal", 75, false, "lipase", "mixed")[48];
  assert.ok(meal.fatSplit > half.fatSplit);
  const room = lipaseScene();
  function draw(at: number, selection = "", f = meal) {
    room.update(f, 0, 0, selection, 1, at);
    room.group.updateMatrixWorld(true);
    const outer: number[][] = [],
      middle: number[][] = [];
    room.group.traverseVisible((o) => {
      if (o instanceof T.Mesh && (o.name === "outer" || o.name === "core")) {
        (o.name === "outer" ? outer : middle).push(o.getWorldPosition(new T.Vector3()).toArray());
      }
    });
    assert.equal(middle.length, 3);
    assert.equal(middle[0][0], middle[2][0]);
    return outer;
  }
  const all = draw(0.26);
  assert.equal(all.length, 4);
  assert.equal(draw(0.47).length, 3);
  const free = draw(0.95);
  assert.equal(free.length, 2);
  assert.ok(free[0][0] < -1 && free[1][0] > 1);
  assert.deepEqual(draw(0.26, "core", half), all);
  room.dispose();
});
test("The micelle stays on the fluid side while two fatty acids and a monoglyceride enter the lining before lymph packaging", () => {
  const gut = intestineScene(true),
    meal = timeline("meal", 75, false, null, "mixed")[48];
  const d = studyFor("gut", "tunnel~tunnel!passage~uptake~fat", "meal", true)!;
  const packet = gut.group.getObjectByName("dietary-lipid")!;
  const product = packet.getObjectByName("lipid-products")!,
    salts = packet.getObjectByName("bile-salts")!,
    coated = packet.getObjectByName("chylomicron")!;
  const draw = (t: number) => {
    gut.update(meal, 0, 0, d.target, 1, t, false, d);
    gut.group.updateMatrixWorld(true);
    return product.getWorldPosition(new T.Vector3());
  };
  try {
    const start = draw(0.075);
    assert.ok(salts.visible && product.visible && !coated.visible);
    assert.ok(start.distanceTo(salts.getWorldPosition(new T.Vector3())) < 1e-5);
    const positions = product.children.slice(0, 3).map((o) => o.getWorldPosition(new T.Vector3()).x);
    assert.ok(positions[2] - positions[0] > 0.07);
    const at = draw(0.214);
    const cell = gut.group.getObjectByName("absorbing-cell")!;
    assert.ok(cell.worldToLocal(salts.getWorldPosition(new T.Vector3())).y > 1);
    assert.ok(cell.worldToLocal(at).y < 1);
    draw(0.32);
    assert.ok(!salts.visible && product.visible && !coated.visible);
    draw(0.72);
    assert.ok(!salts.visible && !product.visible && coated.visible);
    assert.ok(coated.getWorldPosition(new T.Vector3()).distanceTo(gut.follow!) < 1e-5);
    assert.ok(draw(0.075).distanceTo(start) < 1e-6);
    const water = studyFor("gut", "tunnel~tunnel!passage~uptake~water", "drink")!;
    gut.update(timeline("drink", 600)[48], 0, 0, water.target, 1, 0.33, false, water);
    assert.equal(packet.visible, false);
  } finally {
    gut.dispose();
  }
});
test("The selectable lymph outlet shares a complete ring with the duct and opens onto the venous return", () => {
  const route = lymphScene();
  try {
    const arch = route.group.getObjectByName("duct") as T.Mesh<T.TubeGeometry>;
    const [outlet, plume] = route.group.children.filter(
      (o) => o.name === "angle",
    ) as T.Mesh<T.TubeGeometry>[];
    const start = outlet.geometry.drawRange.start;
    assert.ok(start > 0 && start === arch.geometry.drawRange.count);
    assert.equal(start + outlet.geometry.drawRange.count, arch.geometry.getIndex()!.count);
    for (let i = 0; i < 18; i++) {
      const j = (start / (6 * 18)) * 19 + i;
      const at = (obj: T.Mesh) =>
        new T.Vector3().fromBufferAttribute(obj.geometry.getAttribute("position"), j);
      assert.deepEqual(at(arch), at(outlet));
    }
    assert.ok(plume.geometry.parameters.path.getPointAt(0).distanceTo(thoracic.getPointAt(1)) < 1e-6);
    route.update(timeline("meal", 75, false, null, "mixed")[120], 0, 0, "angle", 1);
    assert.ok((arch.material as T.Material).opacity < 0.2);
    assert.equal((outlet.material as T.Material).opacity, 1);
    assert.equal(plume.visible, true);
  } finally {
    route.dispose();
  }
});
import { lymphValveScene } from "../../app/body/lymphValve";
test("A meal particle reaches blood through an open junction and both margins meet behind it", () => {
  const valve = lymphValveScene(),
    f = timeline("meal", 75, false, null, "mixed")[120];
  const read = studyFor("gut", address("lymph-valve", "lymph~fat-body~angle"), "meal", true)!;
  assert.equal(read.parent, "lymph~fat-body~angle");
  assert.equal(studyFor("gut", "lymph-valve", "meal", false), null);
  const leaflet = (name: string) =>
    (valve.group.getObjectByName(name) as T.Mesh).geometry.getAttribute("position");
  const packet = valve.group.getObjectByName("arriving-fat")!,
    left = leaflet("near"),
    right = leaflet("far");
  const xyz = (p: typeof left, i: number) => new T.Vector3().fromBufferAttribute(p, i);
  function position(t: number, open = 1, target = "") {
    valve.update(f, 0, 0, target, open, t, false, read);
    valve.group.updateMatrixWorld(true);
    return packet.position.clone();
  }
  try {
    const ahead = position(0.05);
    assert.ok(ahead.y > 6 && ahead.x > 2);
    assert.ok(xyz(left, left.count - 1).distanceTo(xyz(right, right.count - 1)) < 1e-5);
    const rim = 73,
      roots = [left, right].map((side) => Array.from({ length: rim }, (_, i) => xyz(side, i)));
    // The base climbs the inside of the duct and comes back to the
    // opening. The two free edges meet across the entire visible span.
    for (let i = left.count - rim; i < left.count; i++)
      assert.ok(xyz(left, i).distanceTo(xyz(right, i)) < 1e-5);
    for (const line of roots) assert.ok(line.at(-1)!.y - line[0].y > 1.6);
    const cells = valve.group.getObjectByName("blood") as T.InstancedMesh,
      mat = new T.Matrix4(),
      c = new T.Vector3(),
      v = new T.Vector3();
    for (let t = 0; t <= 1; t += 0.025) {
      position(t);
      for (let n = 0; n < cells.count; n++) {
        cells.getMatrixAt(n, mat);
        c.setFromMatrixPosition(mat);
        if (Math.abs(c.x) > 3.4 || c.y < -0.75) continue;
        for (const flap of [left, right])
          for (let j = 0; j < flap.count; j += 2) {
            assert.ok(
              v.fromBufferAttribute(flap, j).distanceTo(c) > mat.getMaxScaleOnAxis(),
              "Blood must clear the valve",
            );
          }
      }
    }
    const through = position(0.48);
    assert.ok(Math.abs(through.x) < 0.4);
    assert.ok(xyz(left, left.count - 1).distanceTo(xyz(right, right.count - 1)) > 2.2);
    for (const [j, side] of [left, right].entries())
      for (let i = 0; i < rim; i++) assert.ok(xyz(side, i).distanceTo(roots[j][i]) < 1e-6);
    assert.ok(through.distanceTo(position(0.48, 0.55, "near")) < 1e-7);
    for (let i = 29; i <= 75; i++) {
      const center = position(i / 100, 1);
      for (const side of [left, right])
        for (let j = 0; j < side.count; j++) {
          const point = xyz(side, j);
          assert.ok(point.distanceTo(center) > 0.546, "Clear both leaflets at " + i);
        }
    }
    const past = position(0.91);
    assert.ok(past.y < 0 && past.x < -6);
    for (let i = left.count - rim; i < left.count; i++)
      assert.ok(xyz(left, i).distanceTo(xyz(right, i)) < 1e-5);
    assert.deepEqual(position(0.05), ahead);
    valve.update({ ...f, lymphOutflow: 0 }, 0, 0, "", 1, 0.48);
    assert.ok(packet.children.every((o) => !o.visible));
  } finally {
    valve.dispose();
  }
});

import { readFileSync as readValveAtlas } from "node:fs";
import { chamberParts, chamberPartId } from "../../app/pulse/section";
import { valveParts } from "../../app/pulse/valveParts";
import { chamberIn, valveIn } from "../../app/body/chamberSection";
import { chamberSpread, seatFor, inSight, viewsInHeart } from "../../app/body/heartVisit";

test("All eleven sheets keep their atlas identity on either side, with the pressure of the parent valve", () => {
  const atlas = JSON.parse(readValveAtlas("public/models/atlas.json", "utf8")).parts as {
    id: string;
    name: string;
  }[];
  const beat = heartCycle({ heartRate: 77, strokeVolume: 76, map: 90, sympathetic: 0.18 });
  const unique = new Set<number>();
  for (const id of leafletIds) {
    const valve = leafletGroup(id)!;
    const name = valveParts[valve].find(([key]) => key === id)![1];
    const inlet = valve === "mitral" || valve === "tricuspid";
    assert.equal(
      name + (inlet ? " leaflet of " : " cusp of ") + valve + " valve",
      atlas.find((p) => p.id === id)?.name,
    );
    const slot = chamberPartId(id);
    unique.add(slot);
    assert.equal(chamberParts[slot], id);
    assert.ok(slot > 0 && slot < 256);
    const d = studyFor("heart", address("chambers", "", id), "run")!;
    assert.equal(d.target, id);
    assert.ok(d.title.includes(name));
    assert.equal(valveIn(d.target), valve);
    assert.equal(chamberIn(id), chamberIn(valve));
    assert.equal(seatFor(id).to, valve);
    for (const view of viewsInHeart) assert.equal(inSight(view, id), inSight(view, valve));
    if (!inlet) {
      const other = studyFor(
        "heart",
        address(valve === "aortic" ? "aorta" : "lung-outlet", "chambers", id),
        "run",
      )!;
      assert.equal(other.target, id);
      assert.ok(other.title.toLowerCase().includes(name.toLowerCase()));
    }
    for (const phase of [0.2, 0.76]) {
      assert.deepEqual(localHeartReading(beat, phase, id), localHeartReading(beat, phase, valve));
    }
  }
  assert.equal(unique.size, 11);
});
test("The map names the place where fat is split or delivered, including on entry from another organ", () => {
  for (const origin of ["pancreas", "liver", "gut", "gallbladder"] as const) {
    assert.equal(locateSite(origin, "lipase-cut"), "bend");
    assert.equal(locateSite(origin, "mixing"), "bend");
  }
  for (const key of ["lipase-cut", "mixing", "proteolysis", "pan-amylase", "bend"])
    assert.equal(viewedAt(key), "Duodenum");
  const linked = destinations.filter((d) => nearOrgan(d, "pancreas", "lipase-cut")).map(sceneKey);
  for (const key of ["bend", "biliary", "mixing", "pan-amylase", "acinus"])
    assert.ok(linked.includes(key), key);
  assert.ok(!linked.includes("beta-release"));
  assert.ok(neighborhood("bend").sites.includes("pancreaticDuct"));
  assert.equal(viewedAt("lymph-valve"), "Left collarbone");
  assert.equal(locateSite("gut", "lymph-valve"), "leftVeins");
  assert.equal(locateSite("vessels", "lymph", "angle"), "leftVeins");
  assert.equal(locateSite("gut", "lymph", "duct"), "thoracic");
  assert.equal(locateSite("vessels", "lymph", "intestinal"), "small");
  assert.ok(neighborhood("leftVeins").sites.includes("clavicle"));
  assert.ok(neighborhood("thoracic").sites.includes("leftVeins"));
});
import { outerLevels } from "../../app/body/Surroundings";
test("Step out uses the selected parent addresses even for a shared deep link with no history", () => {
  const view = "acid-gate~parietal!gland%21cutaway%21parietal!pump";
  const acid = studyFor("stomach", view, "meal", true)!;
  const levels = outerLevels({ depth: acid, id: "meal", focus: "stomach", mixed: true });
  assert.deepEqual(
    levels.map((l) => l.address),
    ["parietal~gland!cutaway!parietal~pump", "gland~cutaway~parietal", "cutaway"],
  );
  const atPit = studyFor("stomach", "gland~antrum!cutaway!pit-5", "meal", true)!;
  const pit = outerLevels({ depth: atPit, id: "meal", focus: "stomach", mixed: true })[0];
  assert.equal(pit.name, "Pit 5");
  assert.equal(pit.address, "antrum~cutaway~pit-5");
  assert.deepEqual(outerLevels({ depth: acid, id: "run", focus: "lungs", mixed: false }), []);
});
test("Colon water rests in the pouches without fibre. Uptake colour stops at the end of the tagged sample", () => {
  const frames = timeline("meal", 75),
    pulses = arrivals(frames),
    scene = colonScene();
  const water = scene.group.getObjectByName("water") as T.Mesh;
  const solid = scene.group.getObjectByName("fibre") as T.Mesh;
  const gas = scene.group.getObjectByName("gas") as T.InstancedMesh;
  const edges = scene.group.children.filter((m) => m.name === "pouch") as T.Mesh[];
  function frame(hour: number, fast = false, fibre = true, motion = 2, opening = 1) {
    const d = studyFor("gut", "colon~~water", "meal")!;
    atSample(d, colonAt(pulses, hour, fast, fibre));
    scene.update(frames[48], 0, 0, "water", opening, motion, false, d);
    const wet = water.geometry.getAttribute("position").array;
    const edge = edges.flatMap((m) => Array.from(m.geometry.getAttribute("color").array));
    const uptake = edge.some((value, i) => i % 3 === 2 && value - edge[i - 2] > 0.2);
    return {
      water: water.visible,
      solid: solid.visible,
      gas: gas.visible,
      uptake,
      note: d.note,
      shape: wet.slice(),
      color: edge.slice(),
    };
  }
  const start = frame(4);
  assert.ok(!start.water && !start.solid && !start.gas && !start.uptake);
  const wet = frame(6);
  assert.ok(wet.water && wet.solid && wet.gas && wet.uptake);
  assert.match(wet.note, /mL per hour/);
  const plain = frame(6, false, false);
  assert.ok(plain.water && !plain.solid && !plain.gas && plain.uptake);
  assert.deepEqual(wet.shape, plain.shape);
  assert.notDeepEqual(wet.color, frame(6, false, false, 2.43).color);
  assert.notDeepEqual(wet.shape, frame(6, false, true, 2, 0.1).shape);
  const stored = frame(26);
  assert.ok(stored.water && stored.solid && !stored.uptake && !stored.gas);
  assert.match(stored.note, /reached the rectum/);
  assert.notDeepEqual(frame(26, true).shape, stored.shape);
  assert.ok(!frame(16, true).uptake && frame(16, false).uptake);
  assert.deepEqual(frame(6), wet);
  scene.dispose();
});
import { colonExchangeScene } from "../../app/body/colonExchange";
test("The crypt field opens into circulation. Tagged water stops at exit and perfusion continues", () => {
  const scene = colonExchangeScene();
  const frames = timeline("meal", 75),
    pulses = arrivals(frames);
  const parent = address("colon", "large", "water"),
    view = address("colon-wall", parent);
  assert.equal(studyFor("gut", view, "drink"), null);
  const wall = studyFor("gut", view, "meal", true)!;
  assert.equal(wall.parent, parent);
  const named = (id: string) =>
    scene.group.children.filter((o) => o.name === id && o instanceof T.Mesh) as T.Mesh[];
  const cells = (id: string) => named(id).filter((o) => o instanceof T.InstancedMesh) as T.InstancedMesh[];
  const showing = (id: string) => named(id).some((o) => o.visible);
  const draw = (hour: number, fast = false, fibre = true, second = 1, opening = 1) => {
    const f = colonAt(pulses, hour, fast, fibre);
    atSample(wall, f);
    scene.update(frames[48], 0, 0, "", opening, second, false, wall);
    const red = cells("blood").find((m) => m.geometry.type === "LatheGeometry")!;
    return {
      red: red.instanceMatrix.array.slice(),
      flow: showing("water"),
      ions: showing("salt"),
      pieces: cells("crypt")[0].count,
    };
  };
  const before = draw(4),
    wet = draw(6);
  assert.ok(before.pieces > 0 && !before.flow && !before.ions);
  assert.ok(wet.flow && wet.ions && wet.red.some((n) => !!n));
  assert.ok(draw(6, false, true, 1, 0).pieces > wet.pieces);
  assert.deepEqual(draw(6, false, false), wet);
  const late = draw(16, true);
  assert.ok(!late.flow && !late.ions && draw(16).flow);
  assert.notDeepEqual(late.red, draw(16, true, false, 1.8).red);
  assert.deepEqual(draw(6), wet);
  // Open the same gland from front to centre. The cut faces follow
  // the plane even as it crosses a nucleus or a pale mucus cup.
  const section = (opening: number) => {
    draw(6, false, true, 1, opening);
    scene.group.updateMatrixWorld(true);
    const pieces = scene.group.children.filter(
      (m) => m.visible && m.userData.section === "crypt",
    ) as T.Mesh[];
    const depth = 35.5 - 35.45 * opening;
    let n = 0;
    for (const { geometry: g } of pieces) {
      const p = g.getAttribute("position");
      n += g.drawRange.count;
      for (let i = 0; i < g.drawRange.count; i++) {
        const offset = p.getZ(i) - depth;
        assert.ok(offset >= 0 && offset < 0.33);
      }
    }
    assert.ok(n > 0);
    return n;
  };
  const pick = (x: number, y: number) =>
    scene.pick(new T.Raycaster(new T.Vector3(x, y, 100), new T.Vector3(0, 0, -1)));
  const open = section(1);
  assert.equal(pick(12, -4), "cup-137");
  assert.equal(pick(12, -9), "cup-143");
  assert.equal(pick(12, 4), "crypt");
  assert.equal(pick(10, 4), "cup-136", "a removed cell must not intercept the cut");
  assert.equal(pick(25, 19), "cells");
  assert.notEqual(section(0.89), open);
  assert.equal(pick(-16, -26), "crypt");
  assert.equal(pick(-16, 16), "cup-123");
  assert.equal(section(1), open);
  assert.equal(pick(10, 4), "cup-136");
  const chosen = studyFor("gut", targetAddress(wall, "cup-137"), "meal", true)!;
  assert.equal(chosen.targetGroup, "goblet");
  assert.equal(targetAddress(chosen, "cup-137"), view);
  assert.equal(gobletNumber("cup-" + (gobletCount + 1)), undefined);
  assert.equal(gobletNumber("cup-0"), undefined);
  assert.equal(cells("goblet")[0].instanceMatrix.count, gobletCount);
  const spot = scene.group.children.find((m) => m.userData.release) as T.Mesh;
  const trace = (key: string, t: number, opening = 1) => {
    scene.update(frames[48], 0, 0, key, opening, t, false, wall);
    scene.group.updateMatrixWorld(true);
    return spot.geometry.getAttribute("position").array.slice();
  };
  const start = trace("cup-137", 0);
  assert.ok(spot.visible);
  assert.equal(pick(12, -4), "cup-137");
  assert.equal(pick(12, -9), "cup-143");
  assert.equal(cells("held-cup")[0].count, 1);
  const expanded = trace("cup-137", 1.34);
  assert.notDeepEqual(expanded, start);
  assert.deepEqual(trace("cup-137", 0), start);
  const moved = trace("cup-143", 0);
  assert.ok(moved[1] < start[1] - 4);
  trace("cup-123", 0);
  assert.ok(!spot.visible);
  trace("cup-123", 0, 0.89);
  assert.equal(pick(-16, 16), "cup-123");
  trace("", 0);
  assert.ok(!spot.visible && !showing("held-cup"));
  for (const site of wall.sites) {
    assert.ok(showing(site.id), site.name);
    const selected = studyFor("gut", targetAddress(wall, site.id), "meal", true)!;
    assert.equal(selected.target, site.id);
    assert.equal(selected.parent, parent);
  }
  for (const mesh of scene.group.children)
    if (mesh instanceof T.InstancedMesh) {
      assert.ok(mesh.count <= mesh.instanceMatrix.count);
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
    }
  scene.dispose();
});
import { capillaryLoop, loopRadius } from "../../app/body/colonPerfusion";
import { saltPoint, waterPoint } from "../../app/body/colonUptake";
test("the crossing separates salt in a surface cell from water passing between cells into plasma", () => {
  const path = capillaryLoop(1);
  const t = timeline("meal", 75);
  const study = studyFor("gut", address("colon-wall", "colon-wall~colon!!water") + "~~cross", "meal", true)!;
  atSample(study, colonAt(arrivals(t), 6, false, true));
  const scene = colonExchangeScene();
  const trace = (p: T.Vector3) =>
    scene.pick(new T.Raycaster(new T.Vector3(p.x, p.y, 70), new T.Vector3(0, 0, -1)));
  try {
    for (let i = 0; i <= 100; i++) {
      const q = i / 100,
        p = waterPoint(q);
      if (i) assert.ok(p.distanceTo(waterPoint(q - 0.01)) < 1.07, "no jump at a junction");
      for (let j = 0; j < 18; j++) {
        const a = saltPoint(q, j);
        assert.ok(Math.hypot((a.x - 26.34) / 1.34, (a.y - 15.38) / 1.95) > 1.16, "outside nucleus");
      }
      if (q >= 0.38 && q <= 0.586) assert.ok(Math.abs(p.x - 29.28) < 0.42);
      if (q >= 0.74) {
        let gap = Infinity;
        for (let j = 0; j <= 150; j++) gap = Math.min(gap, p.distanceTo(path.getPoint(0.45 + j * 0.002)));
        assert.ok(gap < loopRadius && gap > 1.99, "near plasma margin");
      }
      if (i % 5) continue;
      scene.update(t[120], 0, 0, "", q, 0, false, study);
      scene.group.updateMatrixWorld();
      assert.equal(trace(p), "water", "front at " + i);
      if (i <= 25) assert.equal(trace(saltPoint((q + 0.052) / 0.355, 0)), "salt");
    }
    atSample(study, colonAt(arrivals(t), 16, true, true));
    scene.update(t[120], 0, 0, "", 0.95, 1, false, study);
    assert.ok(
      scene.group.children.filter((o) => o.name === "water" || o.name === "salt").every((o) => !o.visible),
    );
  } finally {
    scene.dispose();
  }
});
test("One held goblet cell releases part of its store into a widening gel at the same hour", () => {
  const parent = address("colon-wall", address("colon", "", "water"), "cup-137");
  const path = address("colon-wall", parent) + "~~secrete";
  const site = studyFor("gut", path, "meal", true)!;
  assert.equal(site.mucusStep, 137);
  assert.equal(site.parent, parent);
  for (const other of ["cup-0", "cup-999", "cells", "crypt"]) {
    const branch = address("colon-wall", address("colon-wall", "", other)) + "~~secrete";
    assert.equal(studyFor("gut", branch, "meal", true), null);
  }
  const lens = studyFor("gut", targetAddress(site, "gel"), "meal", true)!;
  assert.equal(lens.mucusStep, 137);
  assert.equal(lens.target, "gel");
  assert.equal(targetAddress(lens, "gel"), path);
  const scene = colonExchangeScene();
  const f = colonAt([{ hour: 5, share: 1 }], 6, false, true);
  const initial = { ...f },
    frame = timeline("meal", 75)[48];
  const draw = (t: number, d = site) => {
    atSample(d, f);
    scene.update(frame, 0, 0, d.target, 1, t, false, d);
    scene.group.updateMatrixWorld(true);
  };
  try {
    draw(0.11);
    const group = scene.group.children.find((o) => o instanceof T.Group)!;
    const store = group.children.find((o) => o.userData.store) as T.InstancedMesh;
    const gel = group.children.find((o) => o.userData.release) as T.Mesh;
    const pick = (x: number, y: number) =>
      scene.pick(new T.Raycaster(new T.Vector3(x, y, 48), new T.Vector3(0, 0, -1)));
    const count = store.count,
      original = store.instanceMatrix.array.slice(0, count * 16);
    assert.ok(count > 20 && !gel.visible);
    assert.equal(pick(0, -2), "granules");
    assert.equal(pick(0, -8), "nucleus");
    assert.equal(pick(4, -4), "cells");
    const span = () => {
      gel.geometry.computeBoundingBox();
      return gel.geometry.boundingBox!.getSize(new T.Vector3()).x;
    };
    draw(0.52);
    assert.ok(gel.visible && store.count < count);
    const narrow = span();
    draw(0.92, lens);
    assert.ok(span() > narrow * 2 && store.count > 0);
    assert.equal(pick(0, 2), "gel");
    draw(0.11);
    assert.deepEqual(store.instanceMatrix.array.slice(0, store.count * 16), original);
    assert.ok(!gel.visible);
    draw(0.11, studyFor("gut", parent, "meal", true)!);
    assert.equal(pick(12, -4), "cup-137");
    assert.deepEqual(f, initial);
  } finally {
    scene.dispose();
  }
});
test("One water crossing holds the section open and keeps the selected parent", () => {
  const parent = address("colon-wall", address("colon", "", "water"), "cells");
  const at = address("colon-wall", parent) + "~~cross";
  const d = studyFor("gut", at, "meal", true)!;
  assert.ok(d.waterStep);
  const selected = studyFor("gut", targetAddress(d, "salt"), "meal", true)!;
  assert.equal(selected.parent, parent);
  assert.equal(targetAddress(selected, "salt"), at);
  const scene = colonExchangeScene();
  const m = timeline("meal", 75);
  atSample(d, colonAt(arrivals(m), 6, false, true));
  const shapes = scene.group.children.filter((o) => o instanceof T.InstancedMesh) as T.InstancedMesh[];
  const snapshot = (position: number) => {
    scene.update(m[48], 0, 0, "", position, 1, false, d);
    const read = (key: string) =>
      shapes.filter((o) => o.name === key).map((o) => o.instanceMatrix.array.slice(0, 16 * o.count));
    return { lining: read("cells"), blood: read("blood"), gold: read("salt") };
  };
  const first = snapshot(0.1),
    next = snapshot(0.4);
  assert.deepEqual(first.lining, next.lining);
  assert.deepEqual(first.blood, next.blood);
  assert.notDeepEqual(first.gold, next.gold);
  assert.deepEqual(first, snapshot(0.1));
  scene.dispose();
});
import { inRightLeg, kneeStudy } from "../../app/body/movement";
import { attachments } from "../../app/body/legAttachments";
test("A leg muscle selected in the body stays identifiable during extension and the tendon reflex", () => {
  const numbered = new Set<string>();
  for (const site of attachments) {
    const src = "FJ" + site.source;
    assert.equal(inRightLeg(src), site.id);
    numbered.add(site.id);
    assert.equal(kneeStudy(false, false, src, site.id).title, site.name);
    const view = address("knee", src, site.id);
    const target = studyFor("muscle", view, "run", true)!;
    assert.equal(target.parent, src);
    assert.equal(studyFor("muscle", address("tap", view, site.id), "run", true)!.target, site.id);
    assert.equal(inRightLeg(src + "M"), "");
  }
  assert.equal(numbered.size, attachments.length);
});
test("The extra cuff moment follows the horizontal reach of the same shin", () => {
  const flat = kneeAt(0, true),
    bent = kneeAt(60, true);
  assert.equal(flat.arm, 0.32);
  assert.ok(Math.abs(bent.arm - 0.16) < 1e-8);
  for (const a of [0, 20, 45, 60, 82]) {
    const k = kneeAt(a, true);
    assert.equal(kneeAt(a, false).arm, k.arm);
    assert.equal(k.moment, 2 * 9.81 * k.arm);
    assert.equal(kneeAt(a, false).moment, 0);
  }
});
test("Whole-body muscle links point back to the original right-side study", () => {
  const part = "FJ1394";
  const root = address("knee", part + "~body", "outer-calf");
  const d = studyFor("muscle", root, "run", true)!;
  assert.equal(d.back, "Back to body");
  assert.equal(d.parent, part + "~body");
  assert.equal(studyFor("muscle", targetAddress(d, "soleus"), "run", true)!.parent, d.parent);
  assert.equal(kneeStudy(false, false, "FJ1394M~body", "").back, "Back to muscles");
  assert.equal(kneeStudy(false, true, "FJ3365", "").back, "Back to bones");
});
import { inArm, limbSource, upperLimb } from "../../app/body/elbowStudy";
test("Selecting either arm preserves the source, joint view and chosen side", () => {
  const seen = new Set<string>();
  for (const site of upperLimb)
    for (const src of site.ids)
      for (const left of [false, true]) {
        const id = limbSource(src, left);
        assert.ok(!seen.has(id));
        seen.add(id);
        assert.deepEqual(inArm(id), { target: site.id, left });
        const d = studyFor("muscle", address("elbow", id + "~body", site.id), "run", true)!;
        assert.equal(d.target, site.id);
        assert.equal(d.elbow?.left, left);
        assert.equal(d.back, "Back to body");
        assert.equal(d.parent, id + "~body");
      }
  assert.equal(inArm("FJ3315"), undefined);
  const d = studyFor("bones", "elbow~FJ3277~radius~joint", "meal", true)!;
  assert.equal(d.back, "Back to bones");
  assert.equal(d.elbow?.left, true);
  assert.equal(d.elbow?.zoom, true);
  const clear = studyFor("bones", targetAddress(d, "radius"), "meal", true)!;
  assert.equal(clear.target, "");
  assert.deepEqual(clear.elbow, d.elbow);
  assert.equal(studyFor("bones", targetAddress(clear, "triceps"), "meal", true)?.target, "triceps");
});
test("Forearm turn keeps the arm selection and the two independent angles distinct", () => {
  for (const id of ["FJ1478", "FJ1478M"]) {
    const root = address("elbow", id + "~body", "biceps") + "~joint";
    const q = address("elbow", root, "thumb") + "~turn";
    const study = studyFor("muscle", q, "run")!;
    assert.equal(study.elbow?.left, id.endsWith("M"));
    assert.equal(study.parent, root);
    assert.equal(study.back, "Back to elbow");
    assert.equal(study.target, "thumb");
    const after = studyFor("muscle", targetAddress(study, "membrane"), "run")!;
    assert.equal(after.target, "membrane");
    assert.equal(after.elbow?.turn, 0);
    const original = studyFor("muscle", after.parent, "run")!;
    assert.equal(original.target, "biceps");
    assert.equal(original.elbow?.zoom, true);
    assert.equal(original.elbow?.turn, undefined);
    assert.equal(original.parent, id + "~body");
  }
});
test("Explore separates example findings from activities in the current experiment", () => {
  for (const [q, key, subject, area] of [
    ["palm", "palm", "Movement", "Arm & hand"],
    ["biceps", "elbow", "Movement", "Arm & hand"],
    ["lipase", "lipase-cut", "Digestion", "Gallbladder & ducts"],
    ["lymph", "lymph-valve", "Fuel", "Lymph & fat"],
    ["sodium", "crossing", "Digestion", "Colon"],
    ["crypts", "colon-wall", "Digestion", "Colon"],
    ["micelle", "fat-uptake", "Digestion", "Small intestine"],
    ["droplets", "drops", "Digestion", "Gallbladder & ducts"],
  ] as const) {
    const s = findScenes(q, subject, "meal", true, true).find((d) => sceneKey(d) === key)!;
    assert.ok(s, key);
    assert.equal(areaOf(s)?.name, area);
    const input = new URL(sampleFor(s).href, "http://localhost").searchParams;
    const study = studyFor(
      s.region,
      input.get("view")!,
      input.get("case") === "run" ? "run" : "meal",
      input.has("food"),
    )!;
    assert.ok(study, key);
    if (key === "crossing") assert.ok(study.waterStep);
    if (key === "palm") assert.equal(study.elbow?.turn, 0);
    if (key === "drops") {
      assert.ok(study.oilPair);
      assert.equal(available(s, "meal", true), false);
      assert.equal(available(s, "meal", true, true), true);
    }
    if (key === "fat-uptake") assert.equal(study.transfer, "fat");
    assert.equal(available(s, "run"), subject === "Movement");
    assert.equal(available(s, "meal", false), subject === "Movement" || area === "Colon");
  }
});
test("A fat package keeps the same teaching scale across contact sites on folds of different heights", () => {
  const scene = intestineScene(true);
  const study = studyFor("gut", "tunnel~tunnel!passage~uptake~fat", "meal", true)!;
  const product = scene.group.getObjectByName("lipid-products")!;
  const selected = scene.group.getObjectByName("selectedVillus") as T.InstancedMesh;
  const sites = new Set<number>();
  const spans: number[] = [];
  try {
    for (const dose of [45, 75, 110]) {
      const f = timeline("meal", dose, false, null, "mixed")[48];
      scene.update(f, 0, 0, study.target, 1, 0.075, false, study);
      scene.group.updateMatrixWorld(true);
      assert.ok(selected.visible && product.visible);
      sites.add(selected.userData.site);
      const [first, , last] = product.children.map((item) => item.getWorldPosition(new T.Vector3()));
      spans.push(last.distanceTo(first));
    }
    assert.ok(sites.size > 1);
    assert.ok(Math.min(...spans) > 0.07);
    assert.ok(Math.max(...spans) - Math.min(...spans) < 1e-5);
  } finally {
    scene.dispose();
  }
});
import { intestinalCurrent } from "../../app/body/intestinalCurrent";
test("A wet streak can be selected where it reaches the lining, without a trail across the opposite bank", () => {
  const painted = intestinalCurrent();
  const head = new T.Vector2(0.33, 0.993),
    tail = new T.Vector2(0.25, 0.942);
  try {
    painted.start(0);
    painted.touch(head, 1);
    assert.equal(painted.at(head), false, "A wet rim alone is not an uptake site");
    painted.disturb(tail.x, tail.y, 0.64, 1.67, 34);
    assert.equal(painted.at(tail), false, "Ripples trailing food must not offer uptake");
    painted.stroke(1, tail, head, 0.95);
    painted.disturb(head.x, head.y, 0.48, 1, 34);
    assert.ok(painted.at(head));
    assert.ok(painted.at(head.clone().lerp(tail, 0.5)));
    assert.equal(painted.at(new T.Vector2(0.33, 0.001)), false);
    painted.start(1);
    assert.equal(painted.at(head), false);
  } finally {
    painted.dispose();
  }
});
test("Inspecting the current reveals the active crossings in place and pausing keeps the same sample", () => {
  const passage = intestineScene(true),
    frame = timeline("meal", 75, false, null, "mixed")[48];
  const markers = passage.group.children
    .flatMap((g) => g.children)
    .filter((o) => o.name === "uptake" && o instanceof T.InstancedMesh) as T.InstancedMesh[];
  const before = () => markers.map((o) => Array.from(o.instanceMatrix.array.slice(0, 16 * o.count)));
  try {
    passage.update(frame, 0.24, 0, "", 1);
    assert.equal(markers.length, 4);
    assert.ok(markers.every((m) => !m.visible));
    const point = before();
    passage.update(frame, 0, 0, "uptake", 1);
    assert.deepEqual(
      markers
        .filter((m) => m.visible)
        .map((m) => m.userData.form)
        .sort(),
      ["amino", "lipid", "sugar"],
    );
    assert.deepEqual(before(), point);
    const pile = passage.group.getObjectByName("villi") as T.InstancedMesh;
    const edge = pile.geometry.getAttribute("immersion");
    const wetTips = () =>
      Array.from({ length: pile.count }, (_, i) => i).filter((i) => edge.getX(i) < 0 && edge.getZ(i) > 0);
    const first = wetTips();
    assert.ok(first.length > 4);
    assert.ok((pile.material as T.Material).opacity > 0.5);
    passage.update(frame, 0.45, 0, "uptake", 1);
    assert.notDeepEqual(before(), point);
    assert.notDeepEqual(wetTips(), first);
    passage.update(frame, 0, 0, "", 1);
    assert.ok(markers.every((m) => !m.visible));
    assert.equal((pile.material as T.Material).opacity, 1);
    passage.update(timeline("meal", 75)[0], 0, 0, "", 1);
    assert.deepEqual(wetTips(), []);
  } finally {
    passage.dispose();
  }
});
test("Picking a stomach structure preserves the moving boundary and the level of the contents", () => {
  const v = gastricVista();
  const meshes = v.group.children.filter(
    (x) => x instanceof T.Mesh && !(x instanceof T.InstancedMesh),
  ) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[];
  const at = (name: string) => meshes.find((m) => m.name === name)!;
  const gate = at("gate"),
    wall = at("wall"),
    level = at("meal");
  const shape = () => [gate, wall, level].map((m) => [...m.geometry.getAttribute("position").array]);
  const meal = timeline("meal", 75, false, null, "mixed")[17];
  try {
    for (const phase of [0.2, 0.72]) {
      const show = (name: string) => v.update(meal, 0, 0, name, 1, phase * squeezeSeconds);
      show("");
      const view = shape();
      assert.ok(level.visible);
      show("wall");
      assert.equal(wall.material.opacity, 1);
      for (const part of [level, gate]) assert.ok(part.material.opacity > 0.5 && part.material.opacity < 0.9);
      assert.deepEqual(shape(), view);
      show("duodenum");
      assert.ok(gate.material.opacity > 0.3 && gate.material.opacity < 0.5);
      assert.equal(at("duodenum").material.opacity, 1);
      show("meal");
      assert.equal(level.material.opacity, 1);
      assert.ok(wall.material.opacity > 0.5 && wall.material.opacity < 0.9);
      show("gate");
      assert.equal(gate.material.opacity, 1);
      show("juice");
      assert.ok(gate.material.opacity > 0.4);
      show("");
      assert.deepEqual(shape(), view);
      for (const part of [wall, level, gate]) assert.equal(part.material.opacity, 1);
    }
  } finally {
    v.dispose();
  }
});
import { matchTissue, pairedStudy, pairedRing } from "../../app/body/pairedMeal";
import { matchNote } from "../../app/body/InsulinResponse";
test("Tissue matches name visible structures in both samples, including each beta cell", () => {
  for (const kind of ["islet", "reserve", "uptake"] as const) {
    for (const site of pairedStudy(kind).sites) {
      const token = kind + "." + site.id;
      const selected = matchTissue(token, kind === "uptake");
      assert.equal(selected?.id, site.id);
      assert.ok(selected?.note);
      if (kind !== "islet") assert.equal(matchTissue(token, kind === "reserve"), undefined);
    }
  }
  for (const id of betaNames) assert.equal(matchTissue("islet." + id, true)?.id, id);
  for (const invalid of [
    "",
    "islet.",
    "islet.beta-19",
    "reserve.beta-5",
    "islet.blood.1",
    "lobule.blood",
    "islet.toString",
  ])
    assert.equal(matchTissue(invalid, false), undefined);
});
test("The explanation distinguishes resting muscle from the same meal at two sensitivities", () => {
  const meal = insulinExperiment({ id: "meal", dose: 75, trial: "sensitivity", recipe: "mixed" });
  const carrier = matchTissue("uptake.carrier", true)!,
    stores = matchTissue("reserve.glycogen", false)!;
  assert.match(matchNote(carrier, meal.reference[0], meal.frames[0]), /at rest/);
  assert.match(matchNote(stores, meal.reference[0], meal.frames[0]), /before the meal/);
  assert.match(matchNote(carrier, meal.reference[120], meal.frames[120]), /more insulin.*fewer carriers/);
  assert.match(matchNote(stores, meal.reference[120], meal.frames[120]), /4\.15 g.*2\.87 g/);
});
test("In the same patch of bronchiole, dust travels upstream on both halves of a replay", () => {
  const model = bronchioleScene(),
    f = timeline("run", 60)[48];
  const study = studyFor("lungs", "bronchiole~activity!FJ2458~cilia", "run")!;
  study.branch = chamber(f.breaths, 40);
  const dust = model.group.getObjectByName("mucus") as T.InstancedMesh;
  const tips = model.group.getObjectByName("cilia") as T.InstancedMesh;
  const samples = (p: number) => {
    model.update(f, 0.09, 0, "cilia", 1, 0, false, study, breathAt(f, p));
    const puffs = Array.from({ length: dust.count }, (_, i) => {
      const a = new T.Matrix4();
      dust.getMatrixAt(i, a);
      // The incoming slot has zero scale before it enters the cut.
      return a.elements[10] === 0 ? -72 : a.elements[12];
    });
    return { phase: p, puffs, stroke: tips.instanceMatrix.array.slice(0, 16 * 32) };
  };
  try {
    const a = samples(0.28),
      b = samples(0.33),
      c = samples(0.65),
      d = samples(0.7);
    assert.ok(tips.count > 0 && dust.count > 0);
    assert.ok((dust.material as T.Material).opacity >= 0.5);
    model.update(f, 0, 0, "mucus", 1, 0, false, study, breathAt(f, 0.7));
    assert.ok((tips.material as T.Material).opacity >= 0.5);
    assert.equal((dust.material as T.Material).opacity, 1);
    assert.ok(regionAt(study.branch, 0.28).flow > 0 && regionAt(study.branch, 0.65).flow < 0);
    for (const [from, to] of [
      [a, b],
      [c, d],
    ]) {
      assert.notDeepEqual(from.stroke, to.stroke);
      const inside = from.puffs.flatMap((x, i) => (x > -54 && x < 12 ? [to.puffs[i] - x] : []));
      const expected = -18.5 * (filmTravel(to.phase) - filmTravel(from.phase));
      assert.ok(expected < -0.5 && expected > -2.2);
      assert.ok(inside.length > 20 && inside.every((dx) => dx < 0 && Math.abs(dx - expected) < 0.0001));
    }
    assert.deepEqual(samples(0.28), a);
    const positions = (p: number) => samples(p).puffs.sort((x, y) => x - y);
    const before = positions(0),
      after = positions(1);
    assert.ok(before.every((v, i) => Math.abs(after[i] - v) < 0.0001));
  } finally {
    model.dispose();
  }
});
import { bronchioleEye } from "../../app/body/bronchiole";
test("Looking down the small airway shows its own current splitting, reversing and pausing", () => {
  const scene = bronchioleScene(),
    f = timeline("run", 60)[48],
    study = studyFor("lungs", "bronchiole~activity!FJ2458", "run")!;
  const open = chamber(f.breaths, 0),
    tight = chamber(f.breaths, 40);
  const current = scene.group
    .getObjectsByProperty("name", "")
    .find((o) => o.userData.current === "bronchiole") as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
  const air = current.material.uniforms.air.value as T.Vector3;
  const draw = (unit: typeof open, phase: number, down = true) => {
    scene.update(f, 0, 0, "", 0.92, 0, false, { ...study, lumen: down, branch: unit }, breathAt(f, phase));
    return current.visible ? (air.y === 0 ? "in" : "out") : "still";
  };
  const when = betweenPeaks(tight);
  assert.equal(draw(open, 0.42), "still");
  assert.equal(draw(open, when), "out");
  assert.equal(draw(tight, when), "in");
  const p = current.geometry.getAttribute("position");
  let upper = 0,
    lower = 0;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i);
    if (x < 0 && x > -22) assert.ok(Math.hypot(y, p.getZ(i)) < 12);
    if (x < 64) continue;
    if (y > 8) upper++;
    else if (y < -8) lower++;
    else assert.fail("The current entered the gap between the two openings");
  }
  assert.ok(upper && lower);
  assert.equal(draw(tight, 0.71), "out");
  assert.equal(draw(tight, 0.71, false), "still");
  scene.dispose();
});
test("The small-airway route stays inside the folded tube and the fork can be picked on either side", () => {
  const f = timeline("run", 60)[48],
    local = bronchioleScene();
  const d = studyFor("lungs", "bronchiole~activity!FJ2458", "run")!;
  d.lumen = true;
  d.branch = chamber(f.breaths, 50);
  const move = (u: number, phase: number) => {
    local.update(f, 0, 0, "", u, 0, false, d, breathAt(f, phase));
    local.group.updateMatrixWorld();
    return local.group.matrixWorld.clone();
  };
  try {
    const eye = new T.Vector3(0, 0, 0.23);
    for (const at of [0, 0.23, 0.43, 0.66, 0.8, 1]) {
      const origin = bronchioleEye(at);
      const transform = move(at, 0.03);
      const u = (origin.x + 72) / 111;
      assert.ok(origin.applyMatrix4(transform).distanceTo(eye) < 1e-6);
      for (let a = 0; a < 2 * Math.PI; a += 0.025) assert.ok(lumen(u, a, 50) > 5);
      assert.deepEqual(move(at, 0.77), transform);
    }
    for (const phase of [0.05, 0.34, 0.45, 0.86]) {
      move(1, phase);
      for (const side of [1, -1]) {
        const ray = new T.Raycaster(eye, new T.Vector3(0, side * 0.25, -1).normalize());
        assert.equal(local.pick(ray), side === 1 ? "upper" : "lower");
      }
    }
  } finally {
    local.dispose();
  }
});
test("Duct travel remains at the same row as the whole wall expands", () => {
  const f = timeline("run", 60)[48],
    d = alveolarScene();
  const study = studyFor("lungs", "alveoli", "run")!;
  study.lumen = true;
  study.branch = chamber(f.breaths, 40);
  const rims = d.group.getObjectByName("rims") as T.Mesh;
  const here = (at: number, phase: number) => {
    d.update(f, 0, 0, "", at, 0, false, study, breathAt(f, phase));
    d.group.updateMatrixWorld(true);
    return rims.worldToLocal(new T.Vector3(0, 0, 0.23)).x;
  };
  try {
    let last = -1;
    for (const at of [0, 0.27, 0.5, 0.84, 1]) {
      const x = here(at, 0.04);
      assert.ok(x > 0 && x > last && x < ductLength);
      assert.ok(Math.abs(x - here(at, 0.55)) < 1e-6);
      last = x;
    }
  } finally {
    d.dispose();
  }
});
test("An enlarged air space remembers the earlier positions, rejecting invalid stops", () => {
  const valid = new URLSearchParams("still=1&cut=40&ductAt=23&airwayAt=0&branchAt=81&rimAt=48");
  const mark = readView(valid)!;
  assert.deepEqual([mark.cut, mark.ductAt, mark.airwayAt, mark.branchAt, mark.rimAt], [40, 23, 0, 81, 48]);
  assert.deepEqual(readView(new URL(viewLink("http://localhost/body/", mark)).searchParams), mark);
  for (const x of ["-3", "NaN", "103", "Infinity", ""]) {
    const invalid = readView(
      new URLSearchParams("still=1&branchAt=" + x + "&airwayAt=" + x + "&ductAt=" + x + "&rimAt=" + x),
    )!;
    assert.deepEqual(
      [invalid.ductAt, invalid.airwayAt, invalid.branchAt, invalid.rimAt],
      Array(4).fill(undefined),
    );
  }
  assert.equal(readView(new URLSearchParams("still=1&rimAt=2.1"))!.rimAt, undefined);
});
function cellDimensions(cell: T.Mesh) {
  const g = cell.geometry;
  const vertices = Array.from({ length: g.getAttribute("position").count }, () => new T.Vector3());
  const idx = g.index!,
    cross = new T.Vector3(),
    ab = new T.Vector3(),
    ac = new T.Vector3();
  function measures() {
    for (let j = 0; j < vertices.length; j++) cell.getVertexPosition(j, vertices[j]);
    let volume = 0,
      area = 0;
    for (let k = 0; k < idx.count; k += 3) {
      const a = vertices[idx.getX(k)],
        b = vertices[idx.getX(k + 1)],
        c = vertices[idx.getX(k + 2)];
      volume += a.dot(cross.crossVectors(b, c));
      area += cross.crossVectors(ab.subVectors(a, b), ac.subVectors(a, c)).length();
    }
    return { volume: Math.abs(volume) / 6, area: area / 2 };
  }
  return { vertices, measures };
}

test("A lung red cell folds in the narrow reaches with its volume and membrane area intact", () => {
  const d = exchangeScene(),
    f = timeline("run", 60)[48];
  const cell = d.group.getObjectByName("cells") as T.Mesh;
  const { vertices, measures } = cellDimensions(cell),
    initial = measures();
  let largest = 0,
    smallest = 1;
  const startScale = new T.Vector3();
  try {
    for (let k = 0; k <= 48; k++) {
      const phase = passagePhase(1, k / 48);
      d.update(f, 0, 0, "red-1", 1, 0, false, undefined, sacBreath(f, phase));
      const now = measures();
      assert.ok(Math.abs(now.volume / initial.volume - 1) < 0.004);
      assert.ok(Math.abs(now.area / initial.area - 1) < 0.012);
      if (!k) startScale.copy(cell.scale);
      assert.ok(cell.scale.distanceTo(startScale) < 1e-6);
      cell.updateMatrix();
      let widest = 0;
      for (const p of vertices) {
        p.applyMatrix4(cell.matrix);
        widest = Math.max(widest, Math.hypot(p.y - sacAxis(p.x), p.z));
      }
      if (bore(cell.position.x) < 0.39) smallest = Math.min(smallest, widest);
      if (bore(cell.position.x) > 0.47) largest = Math.max(largest, widest);
    }
    assert.ok(largest - smallest > 0.05);
  } finally {
    d.dispose();
  }
});

test("The disc has two thin wells and clears the curved capillary as it bends", () => {
  const d = exchangeScene(),
    f = timeline("run", 60)[48];
  const cell = d.group.getObjectByName("cells") as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const profile = cell.geometry.getAttribute("position"),
    normals = cell.geometry.getAttribute("normal");
  try {
    let high = 0,
      low = 0,
      centre = 0;
    for (let i = 0; i < profile.count; i++) {
      const y = profile.getY(i);
      if (Math.hypot(profile.getX(i), profile.getZ(i)) < 1e-6) {
        centre = Math.max(centre, Math.abs(y));
        assert.ok(y * normals.getY(i) > 0);
      }
      high = Math.max(y, high);
      low = Math.min(y, low);
    }
    assert.ok(centre > 0 && high > 2.6 * centre && -low > 2.6 * centre);
    const vertex = new T.Vector3();
    for (let phase = 0.06; phase < 0.951; phase += 0.015) {
      const b = sacBreath(f, phase);
      d.update(f, 0, b.full, "red-1", 1, 0, false, undefined, b);
      cell.updateMatrix();
      for (let j = 0; j < profile.count; j++) {
        cell.getVertexPosition(j, vertex).applyMatrix4(cell.matrix);
        assert.ok(Math.hypot(vertex.y - sacAxis(vertex.x), vertex.z) < bore(vertex.x));
      }
    }
  } finally {
    d.dispose();
  }
});
test("The same oxygen symbols stay on the turning cell", () => {
  const d = exchangeScene(),
    f = timeline("run", 60)[48];
  const cell = d.group.getObjectByName("cells") as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const marker = d.group.getObjectsByProperty("name", "oxygen").at(-1) as T.InstancedMesh;
  const matrix = new T.Matrix4(),
    left = new T.Vector3(),
    centre = new T.Vector3();
  try {
    const sites = new Map<number, number>();
    for (const phase of [0.1, 0.22, 0.375, 0.52, 0.76, 0.85, 0.91]) {
      const b = sacBreath(f, phase);
      d.update(f, 0, b.full, "red-1", 1, 0, false, undefined, b);
      cell.updateMatrix();
      const load = oxygenLoad(f, false, phase);
      assert.ok(marker.count >= load.pairs * 2);
      const local = cell.matrix.clone().invert();
      for (let slot = 0; slot < load.pairs; slot++) {
        marker.getMatrixAt(2 * slot, matrix);
        left.setFromMatrixPosition(matrix);
        marker.getMatrixAt(2 * slot + 1, matrix);
        centre.setFromMatrixPosition(matrix).lerp(left, 0.5).applyMatrix4(local);
        centre.y -= 0.019;
        if (!sites.has(slot)) {
          let best = Infinity;
          const point = new T.Vector3();
          for (let k = 0; k < cell.geometry.getAttribute("position").count; k++) {
            const dist = cell.getVertexPosition(k, point).distanceTo(centre);
            if (dist < best) {
              best = dist;
              sites.set(slot, k);
            }
          }
        }
        assert.ok(cell.getVertexPosition(sites.get(slot)!, left).distanceTo(centre) < 1e-5);
      }
    }
    assert.ok(sites.size >= 4);
  } finally {
    d.dispose();
  }
});
import { organNow } from "../../app/body/organNow";
test("A distant organ reports this experiment's own blood flow and leads back to digestion or filtration", () => {
  for (const [id, dose, metric, next] of [
    ["meal", 75, "gutFlow", "gut"],
    ["drink", 600, "kidneyFlow", "kidneys"],
  ] as const) {
    const f = timeline(id, dose)[48];
    const heart = organNow(id, "heart", f, "Carbs")!;
    assert.ok(heart.note.includes(f[metric].toFixed(2) + " L/min"));
    assert.equal(heart.next, next);
    for (const organ of ["brain", "lungs"] as const) {
      const detail = organNow(id, organ, f, "Carbs")!;
      assert.ok(detail.cue.includes(organ === "brain" ? f.brainFlow.toFixed(2) : f.tidal.toFixed(0)));
      assert.equal(detail.next, "heart");
    }
  }
});
test("Selecting a related organ describes the same nutrient at the same time", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  const f = meal[90];
  for (const [kind, remaining, inside] of [
    ["Carbs", f.stomach, f.gut],
    ["Protein", f.stomachProtein, f.gutProtein],
    ["Fat", f.stomachFat, f.gutFat],
  ] as const) {
    const stomach = organNow("meal", "stomach", f, kind)!;
    assert.equal(stomach.next, "gut");
    const gut = organNow("meal", stomach.next, f, kind)!;
    assert.ok(stomach.note.includes(remaining.toFixed(1) + " g"));
    assert.ok(stomach.note.includes(inside.toFixed(1) + " g"));
    assert.ok(gut.note.includes(inside.toFixed(1) + " g"));
    assert.notEqual(organNow("meal", "stomach", meal[0], kind)!.note, stomach.note);
    if (kind === "Fat") {
      assert.match(gut.note, /lymph/);
      assert.equal(gut.next, "vessels");
    } else {
      assert.equal(gut.next, "liver");
      assert.ok(
        gut.note.includes((kind === "Carbs" ? f.taggedPortal : f.proteinPortal).toFixed(1) + " mg/dL"),
      );
    }
  }
  const drink = timeline("drink", 600)[48];
  const gut = organNow("drink", "gut", drink, "Carbs")!,
    kidneys = organNow("drink", gut.next, drink, "Carbs")!,
    bladder = organNow("drink", kidneys.next, drink, "Carbs")!;
  assert.equal(gut.next, "kidneys");
  assert.equal(kidneys.next, "bladder");
  assert.ok(gut.note.includes(drink.absorbed.toFixed(0) + " mL"));
  assert.ok(kidneys.note.includes(drink.gfr.toFixed(1) + " mL/min"));
  assert.ok(bladder.note.includes(drink.urine.toFixed(2) + " mL/min"));
  assert.equal(organNow("drink", "pancreas", drink, "Carbs"), undefined);
});
test("Portrait chamber views recover the sides of the valve without moving the eye", () => {
  for (const s of viewsInHeart) {
    const base = Math.tan((s.fov * Math.PI) / 360);
    assert.equal(chamberSpread(s.zone, 1.3, s.fov), 1);
    for (const aspect of [0.47, 0.52, 0.66, 0.8, 0.96]) {
      const wide = chamberSpread(s.zone, aspect, s.fov);
      assert.ok(wide >= 1);
      assert.ok((360 / Math.PI) * Math.atan(base * wide) <= 126.001);
      if (s.to) assert.ok(wide * aspect > 0.798);
      assert.ok(Math.abs(s.center.distanceTo(s.eye) - s.radius) < 1e-6);
    }
  }
  assert.equal(chamberSpread("cell-rv", 0.47, 76), 1);
});
test("The muscle views retain the ventricular side and stay distinct from the inlet and outlet views", () => {
  const tips = viewsInHeart.filter((s) => !s.to);
  assert.deepEqual(
    tips.map((s) => s.from),
    ["lv", "rv"],
  );
  assert.equal(seatFor("ridges").zone, "in-lv-apex");
  for (const v of tips) {
    assert.ok(inSight(v, "ridges"));
    assert.equal(v.eye.distanceTo(v.center).toFixed(2), v.radius.toFixed(2));
    const valves = viewsInHeart.filter((s) => s.from === v.from && s.to);
    assert.equal(valves.length, 2);
    for (const valve of valves) assert.ok(v.axis.dot(valve.axis) < 0);
  }
  for (const v of viewsInHeart) if (v.from.endsWith("a")) assert.equal(inSight(v, "ridges"), false);
});
import { activationAt, activationScene } from "../../app/body/trypsinActivation";
import activatorReference from "../../app/body/enteropeptidase.json" with { type: "json" };
test("A pancreatic precursor loses one chain at the brush border before its new end moves", () => {
  const parent = "acinus~pancreas-cut!!tissue~cargo";
  const key = address("trypsin-start", parent);
  const live = studyFor("pancreas", key, "meal", true)!,
    held = studyFor("pancreas", key + "~~held", "meal", true)!;
  assert.equal(live.parent, parent);
  assert.equal(held.blocked, true);
  assert.equal(studyFor("pancreas", targetAddress(held, "tail"), "meal", true)?.blocked, true);
  assert.equal(studyFor("gut", key, "meal", false), null);
  assert.equal(studyFor("pancreas", key, "drink", true), null);
  assert.equal(locateSite("pancreas", live.kind), "bend");
  assert.deepEqual(
    [activatorReference.base[0].trace.length, activatorReference.light[0].trace.length],
    [261, 235],
  );
  assert.deepEqual(activatorReference.tip.at(-1), [0, 0, 0]);
  const normal = activationAt(0.39);
  const gap = normal.end[0].distanceTo(normal.tail[0]);
  for (let i = 0; i <= 100; i++) {
    const t = i / 100,
      a = activationAt(t),
      b = activationAt(t, true);
    assert.equal(a.link, t < 0.465);
    assert.equal(a.tail.length, 8);
    assert.ok(b.link && b.seat === 0 && Math.abs(b.tail[0].distanceTo(b.end[0]) - gap) < 1e-6);
    if (t <= 0.46) assert.deepEqual(a, b);
    if (t <= 0.59) assert.equal(a.seat, 0);
    if (t > 0.86) assert.ok(a.seat === 1 && a.tail[0].distanceTo(a.end[0]) > 3);
    for (let j = 1; j < a.end.length; j++) {
      const r = a.end[j - 1].distanceTo(a.end[j]);
      assert.ok(r > 0.28 && r < 0.44);
    }
  }
  const room = activationScene(),
    frame = timeline("meal", 75, false, null, "mixed")[48];
  const count = (d: typeof live, at: number) => {
    room.update(frame, 0, 0, "", 1, at, false, d);
    return room.group.children.filter((o) => o.visible && o.name === "tail").length;
  };
  try {
    const joined = count(live, 0.28);
    assert.equal(count(live, 0.72), joined - 1);
    assert.equal(count(held, 0.72), joined);
    assert.equal(count(live, 0.28), joined);
    assert.equal(stepsOf(live).at(-1)?.name, "Trypsin");
    assert.equal(stepsOf(held).at(-1)?.name, "Inactive");
  } finally {
    room.dispose();
  }
});
import { ductEnds, ductOpening } from "../../app/body/inletGeometry";
import { lookAtOpening } from "../../app/body/insideBend";
test("The two colored bands cross their duct ends at the papilla and move in a fixed field of view", () => {
  const room = bendScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const d = {
    ...studyFor("gut", "bend~cutaway~papilla", "meal", true)!,
    lumen: true,
    followPortion: true,
    atOpening: true,
  };
  const jets = room.group.children.filter(
    (n): n is T.Mesh =>
      n instanceof T.Mesh && ["pancreas", "bile"].includes(n.name) && !(n.geometry instanceof T.TubeGeometry),
  );
  assert.equal(jets.length, 2);
  const camera = new T.PerspectiveCamera(passageEye.fov, 1, 0.024, 80);
  camera.position.z = passageEye.radius;
  camera.updateMatrixWorld();
  const projected = lookAtOpening();
  const previous = new Map<string, T.Vector3>();
  try {
    for (const u of [0.28, 0.642, 0.92]) {
      room.update(f, 0, 0, "papilla", 1, u * portionSeconds, false, d);
      room.group.updateMatrixWorld(true);
      const mound = room.group.getObjectByName("papilla")!;
      assert.ok(mound.position.distanceTo(ductOpening.origin) < 1e-6);
      assert.ok(mound.parent!.matrix.equals(projected));
      for (const jet of jets) {
        const points = jet.geometry.getAttribute("position");
        const uv = jet.geometry.attributes.uv;
        let width = 1;
        while (width < uv.count && uv.getX(width) === 0) width++;
        const centre = (start: number) => {
          const point = new T.Vector3(),
            sum = new T.Vector3();
          // Ignore the duplicated seam and average the complete ring.
          for (let i = 0; i < width - 1; i++) sum.add(point.fromBufferAttribute(points, start + i));
          return sum.multiplyScalar(1 / (width - 1));
        };
        const base = centre(0);
        const end = ductEnds[jet.name === "bile" ? "bile" : "juice"].at(-1)!;
        assert.ok(base.distanceTo(new T.Vector3(...end)) < 0.003, "starts at the matching end");
        const inFrame = base.clone().applyMatrix4(projected).project(camera);
        assert.ok(Math.abs(inFrame.x) < 0.44 && Math.abs(inFrame.y) < 0.5);
        const meal = centre(points.count - width);
        if (previous.has(jet.name)) assert.ok(previous.get(jet.name)!.distanceTo(meal) > 0.05);
        previous.set(jet.name, meal);
      }
    }
  } finally {
    room.dispose();
  }
});
import { biteSight, biteWindow } from "../../app/body/bolus";
test("The stomach lens follows the chosen pieces on the liquid and vanishes with them", () => {
  const s = stomachScene(),
    meal = timeline("meal", 75, false, null, "mixed");
  const at = (target: string, n = 48, part = 0.62) => {
    s.update(meal[n], 0, 0, target, 1, squeezeSeconds * part);
    s.group.updateMatrixWorld(true);
    return biteWindow(s.group);
  };
  assert.equal(at("meal"), undefined);
  const picked = at("bite-3")!;
  assert.equal(picked.kind, "cutaway");
  const layer = s.group.children.filter((o) => o.visible && o instanceof T.Mesh && o.layers.isEnabled(1));
  assert.equal(layer.filter((o) => o.name === "chosen-bite").length, 19);
  assert.equal(layer.filter((o) => o.name === "meal" && !o.userData.crumb).length, 2);
  for (const part of layer) {
    assert.ok(part.layers.isEnabled(0));
    if (!(part instanceof T.InstancedMesh)) continue;
    const matrix = new T.Matrix4();
    part.getMatrixAt(0, matrix);
    const c = new T.Vector3().setFromMatrixPosition(matrix).applyMatrix4(part.matrixWorld);
    assert.ok(c.distanceTo(picked.center) < picked.scale / 2);
  }
  assert.notDeepEqual(at("bite-3", 48, 0.1)?.point, picked.point);
  assert.notDeepEqual(at("bite-7")?.point, picked.point);
  assert.equal(at("bite-3", 240), undefined);
  assert.deepEqual(at("bite-3"), picked);
  assert.equal(at("juice"), undefined);
  s.dispose();
});
test("Pick all ten visible pit mouths on the stomach and keep the same release into the gland", () => {
  const s = stomachScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const pits = s.group.children.find((o) => o.userData.mouth) as T.InstancedMesh;
  const matrix = new T.Matrix4(),
    center = new T.Vector3();
  const streams = s.group.children.filter((o) => o.userData.stream) as T.Mesh[];
  try {
    assert.equal(cutSites.length, 10);
    assert.equal(streams.length, cutSites.length);
    s.update(f, 0, 0, "", 0.96, 0.63 * squeezeSeconds);
    s.group.updateMatrixWorld(true);
    for (let i = 0; i < cutSites.length; i++) {
      const n = i + 1,
        id = "pit-" + n;
      pits.getMatrixAt(i, matrix);
      center.setFromMatrixPosition(matrix).applyMatrix4(pits.matrixWorld);
      const ray = new T.Raycaster(new T.Vector3(center.x, center.y, 400), new T.Vector3(0, 0, -1));
      assert.equal(s.pick!(ray), id);
      const cut = address("cutaway", "", id);
      const study = studyFor("stomach", cut, "meal", true)!;
      assert.equal(study.targetGroup, "juice");
      assert.equal(study.target, id);
      const gland = studyFor("stomach", address("gland", cut, "parietal"), "meal", true)!;
      assert.equal(gland.gastricPit, n);
      assert.equal(gland.parent, cut);
    }
    for (let i = 0; i < cutSites.length; i++) {
      const n = i + 1,
        id = "pit-" + n;
      const phase = contractionAt(n, 0.12);
      s.update(f, 0, 0, id, 0.96, phase * squeezeSeconds);
      assert.deepEqual(
        streams.filter((o) => o.visible).map((o) => o.userData.stream),
        [n],
      );
      pits.getMatrixAt(i, matrix);
      const pos = streams[i].geometry.getAttribute("position");
      assert.ok(
        center.setFromMatrixPosition(matrix).distanceTo(new T.Vector3().fromBufferAttribute(pos, 0)) < 0.001,
      );
      const end = new T.Vector3().fromBufferAttribute(pos, pos.count - 1);
      s.update(f, 0, 0, id, 0.96, contractionAt(n, 0.76) * squeezeSeconds);
      assert.ok(end.distanceTo(new T.Vector3().fromBufferAttribute(pos, pos.count - 1)) > 15);
    }
    // The wet patch widens and turns on the surface, then tapers out.
    // A single straight strip from the pit would also pass a tip-only test.
    const dive = studyFor("stomach", "cutaway~cutaway~juice~inside", "meal", true)!;
    for (const inside of [false, true]) {
      let curved = 0;
      for (const [i, stream] of streams.entries()) {
        s.update(
          f,
          0,
          0,
          "pit-" + (i + 1),
          inside ? 0.52 : 1,
          contractionAt(i + 1, 0.826) * squeezeSeconds,
          false,
          inside ? dive : undefined,
        );
        const p = stream.geometry.getAttribute("position");
        const uv = stream.geometry.getAttribute("uv");
        const flow = stream.geometry.getAttribute("flow");
        let join = 0,
          side = 0;
        while (flow.getX(join) < -1e-6) join++;
        while (uv.getY(side) < 1) side++;
        const row = side + 1,
          front = p.count - row;
        const middle = join + Math.round(((front - join) / row) * 0.63) * row;
        const at = (k: number) => new T.Vector3().fromBufferAttribute(p, k);
        const width = (k: number) => at(k).distanceTo(at(k + side));
        assert.ok(width(middle) > 3 * width(join));
        assert.ok(width(front) < 0.001);
        const center = (k: number) => at(k + side / 2);
        const chord = new T.Line3(center(join), center(front));
        const nearest = chord.closestPointToPoint(center(middle), true, new T.Vector3());
        if (nearest.distanceTo(center(middle)) > 0.55) curved++;
      }
      assert.ok(curved >= 5);
    }
    assert.equal(cutPit("pit-11"), 0);
    assert.equal(cutPit("pit-05"), 0);
  } finally {
    s.dispose();
  }
});

test("A wet dome grows at the same moving opening before the release spreads down the wall", () => {
  const scene = stomachScene(),
    meal = timeline("meal", 75, false, null, "mixed")[48];
  const mouth = scene.group.children.find((o) => o.userData.mouth && !o.userData.meniscus) as T.InstancedMesh;
  const cap = scene.group.children.find((o) => o.userData.meniscus) as T.InstancedMesh;
  const a = new T.Matrix4(),
    b = new T.Matrix4(),
    origin = new T.Vector3(),
    top = new T.Vector3();
  try {
    for (let i = 0; i < cutSites.length; i++) {
      const target = "pit-" + (i + 1);
      const swell = (t: number) => {
        scene.update(meal, 0, 0, target, 0.96, contractionAt(i + 1, t) * squeezeSeconds);
        mouth.getMatrixAt(i, a);
        cap.getMatrixAt(i, b);
        origin.setFromMatrixPosition(a);
        assert.ok(top.setFromMatrixPosition(b).distanceTo(origin) < 1e-5);
        assert.ok(
          new T.Vector3(0, 0, 1).transformDirection(a).dot(new T.Vector3(0, 0, 1).transformDirection(b)) >
            0.999,
        );
        return top.set(0, 0, 1).applyMatrix4(b).distanceTo(origin);
      };
      const start = swell(0.003),
        rise = swell(0.034),
        out = swell(0.064);
      assert.ok(start < 0.01 && rise > 0.19 && rise < out && out > 0.55);
      assert.ok(swell(0.35) < 0.01);
      assert.equal(swell(0.064), out);
      // The meniscus now stretches downstream from the same lip. It
      // must still touch the film as the rest of the bead comes out.
      scene.update(meal, 0, 0, target, 0.96, contractionAt(i + 1, 0.09) * squeezeSeconds);
      cap.getMatrixAt(i, b);
      const stream = scene.group.children.find((o) => o.userData.stream === i + 1) as T.Mesh;
      const surface = stream.geometry.getAttribute("position");
      const inverse = b.clone().invert();
      assert.ok(
        Array.from({ length: surface.count }, (_, j) =>
          top.fromBufferAttribute(surface, j).applyMatrix4(inverse).length(),
        ).some((length) => length < 1),
      );
    }
  } finally {
    scene.dispose();
  }
});

test("The window follows the wet tip while its pointer stays at the opening on the fold", () => {
  const scene = stomachScene();
  const wall = scene.group.getObjectByName("lining") as T.Mesh<T.BufferGeometry, T.Material>;
  const stream = scene.group.children.find((o) => o.userData.stream === 1) as T.Mesh;
  const p = stream.geometry.getAttribute("position");
  const camera = new T.PerspectiveCamera(46, 1, 0.1, 300);
  const ray = new T.Raycaster(),
    aim = new T.Vector3();
  try {
    for (const f of [timeline("meal", 75, false, null, "mixed")[48], timeline("drink", 600)[15]]) {
      let origin: T.Vector3 | undefined;
      for (const t of [0.02, 0.086, 0.15, 0.36, 0.597, 0.65, 0.78, 0.94]) {
        scene.update(f, 0, 0, "juice", 0.88, squeezeSeconds * t);
        scene.group.updateMatrixWorld(true);
        const lens = releaseWindow(scene.group)!;
        const point = new T.Vector3(...lens.point);
        if (!origin) origin = point;
        assert.ok(point.distanceTo(origin) < 0.1);
        aim.fromBufferAttribute(p, p.count - 7).applyMatrix4(stream.matrixWorld);
        camera.position
          .copy(lens.axis)
          .setLength(lens.scale / (2 * Math.tan((lens.fov * Math.PI) / 360)))
          .add(lens.center);
        camera.lookAt(lens.center);
        camera.updateMatrixWorld(true);
        const { x, y } = aim.clone().project(camera);
        assert.ok(Math.hypot(x, y) < 0.49);
        ray.set(camera.position, aim.clone().sub(camera.position).normalize());
        ray.far = aim.distanceTo(camera.position) - 0.17;
        wall.geometry.computeBoundingSphere();
        assert.equal(ray.intersectObject(wall, false).length, 0);
        const opacity = wall.material.opacity;
        lens.context(() => assert.equal(wall.material.opacity, 1));
        assert.equal(wall.material.opacity, opacity);
      }
    }
  } finally {
    scene.dispose();
  }
});

test("A view above the pool enters at a swelling pit even as earlier releases disperse", () => {
  const sources = new Set<number>();
  for (let k = 0; k <= 1000; k++) {
    const phase = k / 1000;
    const pit = emergingPit(phase);
    sources.add(pit);
    const first = nextRelease(pit, phase, 0.016);
    const local = pitReleaseAt(pit, first.phase);
    assert.ok(local >= 0 && local < 0.16, "already down the fold at " + phase);
    assert.ok(Math.abs(pitReleaseAt(pit, contractionAt(pit, local)) - local) < 1e-6);
  }
  assert.equal(sources.size, cutSites.length);
  for (const side of ["pool", "inside"]) {
    const origin = "cutaway~cutaway~juice~" + side;
    const view = studyFor("stomach", origin, "meal", true)!;
    const path = variant({ ...view, parent: origin }, "along-8", "pit-8");
    const ride = studyFor("stomach", path, "meal", true)!;
    assert.equal(ride.followPit, 8);
    assert.equal(ride.parent, origin);
    assert.equal(ride.back, "Back inside");
  }
});

test("A release meets the same moving fragment that opens under the surface", () => {
  const cut = stomachScene(),
    sample = juiceScene();
  const meal = timeline("meal", 75, false, null, "mixed")[48],
    water = timeline("drink", 600)[14];
  const phone = new T.PerspectiveCamera(passageEye.fov, 390 / 743, 0.024, 500);
  phone.position.z = passageEye.radius;
  phone.updateMatrixWorld(true);
  const ray = new T.Raycaster();
  const surface = () => cut.group.getObjectByName("wet-piece")!.parent!;
  try {
    for (let pit = 1; pit <= cutSites.length; pit++) {
      const source = "cutaway~cutaway~pit-" + pit + "~along-" + pit;
      const ride = studyFor("stomach", source, "meal", true)!;
      const picked = studyFor("stomach", targetAddress(ride, "wet-piece"), "meal", true)!;
      assert.equal(picked.followPit, pit);
      assert.equal(picked.target, "wet-piece");
      assert.equal(studyFor("stomach", source.replace("pit-" + pit, "wet-piece"), "drink")?.target, "");
      cut.update(meal, 0, 0, ride.target, 0.95, contractionAt(pit, 0.35) * squeezeSeconds, false, ride);
      cut.group.updateMatrixWorld(true);
      assert.equal(cut.atLiquid!(phone), undefined);
      for (const cycle of [0.76, 0.88]) {
        const seconds = contractionAt(pit, cycle) * squeezeSeconds;
        cut.update(meal, 0, 0, ride.target, 0.95, seconds, false, ride);
        cut.group.updateMatrixWorld(true);
        const pose = cut.group.matrix.clone();
        const edgeAtPool = surface()
          .children.filter((p) => !(p instanceof T.InstancedMesh))
          .sort((a, b) => b.position.x - a.position.x)[0];
        assert.ok(edgeAtPool.visible);
        const tip = new T.Vector2();
        assert.equal(cut.atLiquid!(phone, tip), "wet-piece");
        ray.setFromCamera(tip, phone);
        assert.equal(cut.pick!(ray), "wet-piece");
        phone.rotateY(Math.PI);
        phone.updateMatrixWorld(true);
        assert.equal(cut.atLiquid!(phone), undefined);
        phone.rotation.set(0, 0, 0);
        phone.updateMatrixWorld(true);
        if (cycle === 0.88) {
          const p = edgeAtPool.getWorldPosition(new T.Vector3()).project(phone);
          assert.ok(Math.hypot(p.x, p.y) < 0.17);
          ray.setFromCamera(new T.Vector2(p.x, p.y), phone);
          assert.equal(cut.pick!(ray), "wet-piece");
        }
        const at = edgeAtRelease(cycle);
        sample.update(meal, 0, 0, "flake", 0, at);
        sample.group.updateMatrixWorld(true);
        const enlarged = sample.group.getObjectByName("flake")!;
        assert.ok(
          edgeAtPool.matrix.elements.every((x, i) => Math.abs(x - enlarged.matrix.elements[i]) < 1e-9),
        );
        cut.update(meal, 0, 0, picked.target, 0.95, seconds, false, picked);
        cut.group.updateMatrixWorld(true);
        assert.deepEqual(cut.group.matrix, pose);
      }
    }
    const path = "cutaway~cutaway~pit-4~along-4";
    for (const frame of [water, timeline("run", 60)[48]]) {
      const d = studyFor("stomach", path, "drink")!;
      cut.update(frame, 0, 0, d.target, 0.95, 0.27 * squeezeSeconds, false, d);
      assert.equal(cut.atLiquid!(phone), undefined);
      assert.ok(surface().children.every((p) => !p.visible));
    }
    cut.update(meal, 0, 0, "", 1, 0);
    assert.ok(surface().children.every((p) => !p.visible));
  } finally {
    sample.dispose();
    cut.dispose();
  }
});
test("The juice ride keeps the rendered bead in view from each pit through the fold and onto the meal", () => {
  const scene = stomachScene(),
    meal = timeline("meal", 75, false, null, "mixed"),
    drink = timeline("drink", 600)[14];
  const wall = scene.group.children.find((o) => o.name === "lining") as T.Mesh;
  const phone = new T.PerspectiveCamera(passageEye.fov, 320 / 700, 0.024, 500);
  phone.position.z = passageEye.radius;
  phone.updateMatrixWorld();
  const ray = new T.Raycaster();
  try {
    for (let pit = 1; pit <= cutSites.length; pit++) {
      const key = "pit-" + pit;
      const old = "cutaway~cutaway~" + key + "~inside";
      const from = studyFor("stomach", old, "meal", true)!;
      const entry = variant({ ...from, parent: old }, "along-" + pit, key);
      const ride = studyFor("stomach", entry, "meal", true)!;
      assert.equal(ride.followPit, pit);
      assert.equal(ride.parent, old);
      assert.equal(ride.back, "Back inside");
      const adjacent = studyFor("stomach", targetAddress(ride, "lining"), "meal", true)!;
      assert.equal(adjacent.followPit, pit);
      const stream = scene.group.children.find((o) => o.userData.stream === pit) as T.Mesh;
      const points = stream.geometry.getAttribute("position");
      const place = (part: number, frame = meal[48], detail = ride) => {
        scene.update(
          frame,
          0,
          0,
          detail.target,
          0.95,
          contractionAt(pit, part) * squeezeSeconds,
          false,
          detail,
        );
        scene.group.updateMatrixWorld(true);
        return scene.group.matrix.clone();
      };
      for (const [phase, frame] of [
        [0.12, meal[48]],
        [0.42, meal[48]],
        [0.62, meal[0]],
        [0.62, meal[48]],
        [0.62, meal[230]],
        [0.62, drink],
        [0.82, meal[48]],
      ] as const) {
        place(phase, frame);
        const vertex = points.count - 7;
        const tip = new T.Vector3().fromBufferAttribute(points, vertex).applyMatrix4(stream.matrixWorld);
        const projected = tip.clone().project(phone);
        assert.ok(
          Math.abs(projected.x) < 0.92 && Math.abs(projected.y) < 0.58,
          "outside phone at " + key + " / " + phase,
        );
        ray.set(phone.position, tip.clone().sub(phone.position).normalize());
        ray.far = phone.position.distanceTo(tip) - 0.15;
        wall.geometry.computeBoundingSphere();
        assert.equal(ray.intersectObject(wall, false).length, 0, "behind a fold at " + key + " / " + phase);
      }
      const held = place(0.79);
      assert.deepEqual(place(0.79, meal[48], adjacent), held);
      assert.notDeepEqual(place(0.79, meal[48], from), held);
      assert.deepEqual(place(0.79), held);
      const last = nextRelease(pit, contractionAt(pit, 0.879), 0.04);
      assert.equal(last.hold, true);
      assert.ok(Math.abs(pitReleaseAt(pit, last.phase) - 0.88) < 1e-6);
      const first = nextRelease(pit, last.phase, 0.02);
      assert.ok(!first.hold && pitReleaseAt(pit, first.phase) < 0.05);
    }
    assert.equal(studyFor("stomach", "cutaway~~~along-11", "meal", true)?.followPit, undefined);
  } finally {
    scene.dispose();
  }
});
test("Inside the stomach the visible front stirs the food it touches, even as selection changes", () => {
  const s = gastricVista();
  const top = s.group.children.find(
    (o) => o instanceof T.Mesh && o.material.customProgramCacheKey().startsWith("antral-surface"),
  ) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const m = top.material;
  const shader = {
    uniforms: {} as Record<string, T.IUniform>,
    vertexShader: T.ShaderLib.standard.vertexShader,
    fragmentShader: T.ShaderLib.standard.fragmentShader,
  };
  m.onBeforeCompile(shader as Parameters<typeof m.onBeforeCompile>[0], {} as T.WebGLRenderer);
  const tracks = shader.uniforms.wash.value as T.Vector4[];
  const meal = timeline("meal", 75, false, null, "mixed")[48];
  const step = (id: number, t: number, target = "pit-" + id, f = meal) => {
    s.update(f, 0, 0, target, 1, contractionAt(id, t) * squeezeSeconds);
    return tracks[2 * (id - 1)].toArray();
  };
  const none = [0, 0, 0, 0];
  try {
    assert.equal(tracks.length, 2 * pitSites.length);
    for (let id = 1; id <= pitSites.length; id++) {
      assert.deepEqual(step(id, 0.61), none);
      const first = step(id, 0.62);
      const path = step(id, 0.77);
      const [x, z, a, b] = first;
      assert.ok(
        (a - x) * (path[2] - path[0]) + (b - z) * (path[3] - path[1]) > 0,
        "start towards the pool at pit " + id,
      );
      const spread = s.group.children.find((o) => o.userData.contact === id - 1) as T.Mesh;
      assert.ok(spread.visible);
      const pts = spread.geometry.getAttribute("position"),
        uv = spread.geometry.getAttribute("uv");
      const mid = [];
      for (let i = 0; i < pts.count; i++)
        if (Math.abs(uv.getY(i) - 0.5) < 1e-6) mid.push([pts.getX(i), pts.getZ(i)]);
      assert.deepEqual(path, [...mid[0], ...mid.at(-1)!]);
      const turn = tracks[2 * id - 1];
      assert.deepEqual([turn.x, turn.y], mid[Math.floor(mid.length / 2)]);
      assert.equal(turn.w, 1);
      const chunks = s.group.children.find(
        (o) => o.name === "meal" && o instanceof T.InstancedMesh && o.count > 150 && o.material.depthWrite,
      ) as T.InstancedMesh;
      assert.ok(chunks.renderOrder > top.renderOrder);
      assert.ok(chunks.count <= chunks.instanceMatrix.count);
      const before = chunks.instanceMatrix.array.slice();
      assert.deepEqual(step(id, 0.77, "juice"), path);
      assert.deepEqual(chunks.instanceMatrix.array, before);
      assert.deepEqual(step(id, 0.77, "pit-" + ((id % pitSites.length) + 1)), path);
      assert.deepEqual(chunks.instanceMatrix.array, before);
      assert.ok(turn.w < 0.2);
    }
    for (const f of [timeline("drink", 600)[4], timeline("run", 60)[4]]) {
      step(1, 0.77, "pit-1", f);
      assert.ok(tracks.every((t) => t.toArray().every((n) => n === 0)));
    }
  } finally {
    s.dispose();
  }
});
test("The meal receives a trail only after juice reaches its actual surface", () => {
  const s = stomachScene(),
    meal = timeline("meal", 75, false, null, "mixed");
  const inside = studyFor("stomach", "cutaway~cutaway~juice~inside", "meal", true)!;
  const top = s.group.children.find(
    (o) => o instanceof T.Mesh && o.material.customProgramCacheKey() === "gastric-liquid",
  ) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const stream = s.group.children.find((o) => o.userData.stream === 1) as T.Mesh;
  const m = top.material;
  const shader = {
    uniforms: {} as Record<string, T.IUniform>,
    vertexShader: T.ShaderLib.standard.vertexShader,
    fragmentShader: T.ShaderLib.standard.fragmentShader,
  };
  m.onBeforeCompile(shader as Parameters<typeof m.onBeforeCompile>[0], {} as T.WebGLRenderer);
  const tracks = shader.uniforms.wash.value as T.Vector4[];
  const step = (t: number, target = "pit-1", frame = meal[48], dive = true) => {
    s.update(
      frame,
      0,
      0,
      target,
      dive ? 0.95 : 1,
      contractionAt(1, t) * squeezeSeconds,
      false,
      dive ? inside : undefined,
    );
    return tracks[0].toArray();
  };
  try {
    const none = [0, 0, 0, 0];
    assert.deepEqual(step(0.6), none);
    assert.ok(top.material.depthWrite);
    const early = step(0.66);
    const path = step(0.83);
    const extent = ([x, z, u, v]: number[]) => Math.hypot(u - x, v - z);
    assert.ok(extent(early) > 1 && extent(path) > extent(early) * 2);
    const a = stream.geometry.getAttribute("position"),
      flow = stream.geometry.getAttribute("flow"),
      uv = stream.geometry.getAttribute("uv");
    const points: number[] = [];
    for (let i = 0; i < a.count; i++) {
      if (flow.getX(i) >= 0 && Math.abs(uv.getY(i) - 0.5) < 1e-6) points.push(i);
    }
    const at = (k: number) => [a.getX(k), a.getZ(k)];
    assert.deepEqual(path, [...at(points[0]), ...at(points.at(-1)!)]);
    assert.deepEqual(tracks[1].toArray().slice(0, 2), at(points[Math.floor(points.length / 2)]));
    assert.equal(tracks[1].w, 1);
    assert.ok(tracks.slice(2).every((q) => q.toArray().every((n) => n === 0)));
    assert.deepEqual(step(0.83, ""), path);
    assert.deepEqual(step(0.83, "pit-2"), none);
    assert.notDeepEqual(step(0.83, "pit-1", meal[120]), path);
    assert.notDeepEqual(step(0.83, "pit-1", meal[48], false), path);
    assert.ok(!top.material.depthWrite);
    assert.deepEqual(step(0.83, "pit-1", timeline("drink", 600)[5]), none);
    assert.deepEqual(step(0.83, "pit-1", timeline("run", 60)[5]), none);
    assert.deepEqual(step(0.83), path);
    step(0.99);
    assert.ok(tracks[1].w < 0.05);
  } finally {
    s.dispose();
  }
});
test("A cutaway secretion starts on its pit and spreads along the current meal surface", () => {
  const s = stomachScene(),
    meal = timeline("meal", 75, false, null, "mixed");
  const mouths = s.group.children.find((o) => o.userData.mouth) as T.InstancedMesh;
  const stream = s.group.children.find((o) => o.userData.stream === 1) as T.Mesh;
  const water = timeline("drink", 600)[12];
  const surface = s.group.children.filter(
    (o) => o.name === "meal" && o instanceof T.Mesh && !(o instanceof T.InstancedMesh) && !o.userData.intake,
  ) as T.Mesh[];
  const inside = studyFor("stomach", "cutaway~cutaway~juice~inside", "meal", true)!;
  const at = (n: number, dive = false) => {
    const render = (t: number) =>
      s.update(
        n === -1 ? water : meal[n],
        0,
        0,
        "juice",
        dive ? 0.52 : 1,
        contractionAt(1, t) * squeezeSeconds,
        false,
        dive ? inside : undefined,
      );
    render(0.125);
    const position = stream.geometry.getAttribute("position");
    const origin = new T.Matrix4();
    mouths.getMatrixAt(0, origin);
    assert.ok(
      new T.Vector3()
        .fromBufferAttribute(position, 0)
        .distanceTo(new T.Vector3().setFromMatrixPosition(origin)) < 0.001,
    );
    const tip = () => new T.Vector3().fromBufferAttribute(position, position.count - 1);
    const before = tip();
    render(0.9);
    const top = new T.Mesh(
      surface[n === -1 ? 3 : 1].geometry,
      new T.MeshBasicMaterial({ side: T.DoubleSide }),
    );
    top.geometry.computeBoundingSphere();
    const end = tip();
    const hit = new T.Raycaster(
      end.clone().add(new T.Vector3(0, 1, 0)),
      new T.Vector3(0, -1, 0),
    ).intersectObject(top)[0];
    assert.ok(hit && Math.abs(hit.distance - 1.093) < 0.01, "The tip must touch the rendered surface");
    assert.ok(before.distanceTo(end) > 15);
    top.material.dispose();
    return end;
  };
  const first = at(0);
  assert.ok(first.y - at(120).y > 15);
  at(240);
  at(-1);
  at(48, true);
  assert.deepEqual(at(0), first);
  s.dispose();
});
import { adipocytes, adipocyte, dropletId } from "../../app/body/adipocytes";
test("a fat cell wraps its own selectable droplet while stored mass is shared", () => {
  const where = address("adipose", "lymph", "droplet-9");
  const selected = studyFor("gut", where, "meal", true)!;
  assert.equal(selected.title, "Droplet 9");
  assert.equal(selected.targetGroup, "reserve");
  assert.equal(siteTrace(selected), "fatReserve");
  assert.equal(targetAddress(selected, "reserve"), address("adipose", "lymph"));
  assert.equal(dropletId("droplet-0"), 0);
  assert.equal(dropletId("droplet-" + (adipocytes.length + 1)), 0);
  const cells = adiposeScene(),
    f = timeline("meal", 75, false, null, "mixed")[180];
  const before = JSON.stringify(f);
  cells.update(f, 0, 0, selected.target, 1);
  cells.group.updateMatrixWorld(true);
  for (const [index, site] of adipocytes.entries()) {
    const key = "droplet-" + (index + 1);
    const mesh = cells.group.getObjectByName(key) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    assert.ok(mesh);
    assert.equal(mesh.material.opacity === 1, key === selected.target);
    const geometry = adipocyte(site);
    for (let i = 0; i < 160; i++) {
      const { r, oilR } = geometry.rim((2 * Math.PI * i) / 160);
      assert.ok(Number.isFinite(r) && oilR >= 6 && oilR < r - 1, key + " rim " + oilR);
    }
    geometry.oil.dispose();
    geometry.wall.dispose();
  }
  const { x, y } = adipocytes[8];
  assert.equal(
    cells.pick(new T.Raycaster(new T.Vector3(x, y, 160), new T.Vector3(0, 0, -1))),
    selected.target,
  );
  cells.update(f, 0, 0, "reserve", 1);
  assert.equal(
    (cells.group.getObjectByName("droplet-8") as T.Mesh<T.BufferGeometry, T.Material>).material.opacity,
    1,
  );
  assert.equal(JSON.stringify(f), before);
  cells.dispose();
});
import { ribosomeScene, ribosomePose } from "../../app/body/ribosome";
test("one translation step preserves the meal and respects the open subunits when picking", () => {
  const route = address("ribosome", "protein-body", "chain");
  const d = studyFor("muscle", route, "meal", true)!;
  assert.equal(siteTrace(d), "proteinStored");
  assert.equal(studyFor("muscle", route, "run"), null);
  assert.equal(studyFor("gut", route, "meal", true), null);
  assert.equal(ribosomePose(0.03).start.id, "9P76");
  assert.equal(ribosomePose(0.345).start.id, "9P7W");
  assert.equal(ribosomePose(0.525).u, 0);
  assert.equal(ribosomePose(0.525).link, 1);
  assert.equal(ribosomePose(0.719).start.id, "9P8H");
  assert.equal(ribosomePose(0.972).end.id, "9P72");
  assert.equal(ribosomePose(0.972).u, 1);
  const cells = ribosomeScene(),
    f = timeline("meal", 75, false, null, "mixed")[180];
  const before = JSON.stringify(f);
  const aim = (cut: number, t: number, target = "") => {
    cells.update(f, 0, 0, target, cut, t);
    cells.group.updateMatrixWorld(true);
    const eye = cells.follow!.clone();
    eye.z += 300;
    return cells.pick(new T.Raycaster(eye, new T.Vector3(0, 0, -1)));
  };
  assert.equal(aim(0, 0.345), "large");
  const start = cells.follow!.clone();
  for (const t of [0.03, 0.345, 0.525, 0.719, 0.972]) assert.equal(aim(1, t), "amino");
  assert.ok(cells.follow!.distanceTo(start) > 5);
  aim(1, 0.719, "amino");
  for (const key of ["large", "small"]) {
    const mesh = cells.group.getObjectByName(key) as T.Mesh<T.BufferGeometry, T.Material>;
    assert.ok(mesh.material.opacity < 0.3);
    assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite));
  }
  assert.equal(JSON.stringify(f), before);
  cells.dispose();
});
import { muscleAminoScene, muscleAminoState } from "../../app/body/muscleAmino";
import { compileVisible, mealSamples as tissueWindows } from "../../app/body/mealWindows";
import { mealLocation } from "../../app/body/balance";
test("the mixed meal supplies muscle blood, a separate free pool and new protein", () => {
  const seq = timeline("meal", 75, false, null, "mixed");
  const start = seq[0],
    early = seq[60],
    now = seq[180];
  assert.deepEqual(muscleAminoState(start), { plasma: 0, free: 0, deposit: 0, flux: 0 });
  assert.ok(early.muscleAmino > 250 && early.muscleAminoBlood > 10 && early.proteinGain < 0.1);
  assert.ok(now.muscleAmino > 3400 && now.muscleAminoBlood > 160 && now.proteinGain > 9);
  let integral = 0;
  for (const [i, f] of seq.entries()) {
    assert.ok(f.muscleAmino + f.muscleAminoBlood <= 1000 * f.proteinCirculating + 1e-6);
    if (i) integral += (f.proteinGain * (f.time - seq[i - 1].time)) / 60;
    assert.ok(Math.abs(integral - 1000 * f.proteinStored) < 1e-6);
  }
  const samples = tissueWindows(mealLocation("proteinStored"))!;
  assert.deepEqual(
    samples.map((s) => s.metric),
    ["muscleAminoBlood", "proteinGain"],
  );
  for (const item of samples) {
    const view = address(item.kind, item.parent, item.target);
    assert.equal(studyFor("muscle", view, "meal", false), null);
    assert.ok(studyFor("muscle", view, "meal", true)?.metrics.includes(item.metric));
  }
  const cells = muscleAminoScene(),
    before = JSON.stringify(now);
  const shape = (f: typeof now) => {
    cells.update(f, 0, 0, "", 1);
    cells.group.updateMatrixWorld(true);
    const count: number[] = [];
    cells.group.traverse((c) => {
      if (c instanceof T.InstancedMesh) {
        assert.ok(c.count <= c.instanceMatrix.count, c.name);
        assert.ok(c.instanceMatrix.array.every(Number.isFinite));
        if (c.name === "chain") count.push(c.count);
      }
    });
    return count;
  };
  const first = shape(start),
    fed = shape(now);
  assert.equal(first[1], 0);
  assert.equal(first[0], fed[0]);
  assert.ok(fed[1] > 60);
  assert.equal(cells.pick(new T.Raycaster(new T.Vector3(0, -6, 125), new T.Vector3(0, 0, -1))), "factory");
  assert.deepEqual(shape(start), first);
  assert.equal(JSON.stringify(now), before);
  cells.dispose();
});
import { bloodInspection, tracerReading } from "../../app/body/mealBlood";

test("Blood map readings distinguish an absent meal tracer from a small arrival", () => {
  const [empty, first] = timeline("meal", 75, false, null, "mixed");
  assert.equal(tracerReading(empty.mealBlood.glucose.muscle), "0.0 mg/dL");
  for (const [metric, levels] of [
    ["mealCirculating", first.mealBlood.glucose],
    ["proteinCirculating", first.mealBlood.aminoAcids],
  ] as const) {
    assert.ok(levels.muscle > 0 && levels.muscle < 0.05);
    assert.equal(tracerReading(levels.muscle), "<0.1 mg/dL");
    assert.match(bloodInspection(first, metric, "muscle")!.note, /<0\.1 mg\/dL/);
  }
  assert.equal(tracerReading(6.47), "6.5 mg/dL");
});
test("A held blood map inspection reads the active side of the sampled organ", async () => {
  const { inspectedPool } = await import("../../app/body/FoodJourney");
  const f = timeline("meal", 75, false, null, "mixed")[48];
  for (const [at, organ, expected] of [
    [0.211, "liver", "portal"],
    [0.332, "liver", "liver"],
    [0.415, "heart", "returning"],
    [0.573, "lungs", "lungs"],
    [0.616, "heart", "lungs"],
    [0.692, "heart", "arterial"],
    [0.844, "muscle", "arterial"],
    [0.98, "muscle", "muscle"],
  ] as const) {
    const pool = inspectedPool(organ, at);
    assert.equal(pool, expected);
    for (const [metric, levels] of [
      ["mealCirculating", f.mealBlood.glucose],
      ["proteinCirculating", f.mealBlood.aminoAcids],
    ] as const) {
      const d: NonNullable<ReturnType<typeof bloodInspection>> = bloodInspection(f, metric, organ, pool)!;
      assert.equal(d.sample, pool);
      assert.equal(f[d.readings[0]], levels[expected]);
      assert.ok(d.note.includes(tracerReading(levels[expected])));
    }
  }
  assert.equal(inspectedPool("liver", 0.692), undefined);
  assert.equal(inspectedPool("heart", undefined), undefined);
});
test("a nutrient label always shows this meal in that compartment at the chosen instant", () => {
  const frames = timeline("meal", 75, false, null, "mixed"),
    f = frames[180];
  const { aminoAcids, glucose } = f.mealBlood;
  assert.equal(aminoAcids.portal, f.proteinPortal);
  assert.equal(glucose.portal, f.taggedPortal);
  assert.equal(glucose.liver, f.liverTracer);
  assert.equal(glucose.arterial, f.taggedArterial);
  assert.ok(Object.values(frames[0].mealBlood.aminoAcids).every((n) => n === 0));
  const plain = timeline("meal", 75)[180].mealBlood;
  assert.ok(plain.glucose.arterial > 0);
  assert.ok(Object.values(plain.aminoAcids).every((n) => n === 0));
  for (const [organ, site] of [
    ["liver", "liver"],
    ["heart", "returning"],
    ["lungs", "lungs"],
    ["muscle", "muscle"],
  ] as const) {
    for (const [metric, pools] of [
      ["proteinCirculating", aminoAcids],
      ["mealCirculating", glucose],
    ] as const) {
      const d = bloodInspection(f, metric, organ)!;
      assert.equal(f[d.readings[0]], pools[site]);
      assert.ok(d.note.includes(pools[site].toFixed(1) + " mg/dL"));
    }
    assert.equal(bloodInspection(f, "fatCirculating", organ), undefined);
  }
});

import { livePicture, liveSections, sectionCue, sectionInfo } from "../../app/body/WatchTogether";

test("The kidney window describes the selected flow and keeps bladder volume separate", () => {
  const [filter, filling] = liveSections("drink", "Carbs");
  const f = timeline("drink", 600, false, null)[48];
  for (const [m, label, cue] of [
    ["gfr", /filtered/, /from blood/],
    ["reclaimed", /returned/, /to blood/],
    ["urine", /Urine production/, /urine/],
  ] as const) {
    assert.match(sectionInfo(filter, m).scope, label);
    assert.match(sectionCue(filter, f, m), cue);
    assert.equal(sectionInfo(filling, m).scope, "Total volume in the bladder");
  }
});

test("live windows link the posed surfaces with their lights and leave the other cuts alone", () => {
  const body = new T.Scene(),
    wall = new T.Group(),
    section = new T.Group(),
    concealed = new T.Group();
  const lining = new T.Mesh(),
    distant = new T.Mesh(),
    key = new T.DirectionalLight();
  section.add(lining, key, concealed);
  concealed.add(distant);
  concealed.visible = false;
  body.add(wall, section);
  const linked: T.Object3D[] = [];
  const camera = new T.PerspectiveCamera();
  const renderer = {
    info: { programs: ["body"] },
    compile(group: T.Group, lens: T.Camera) {
      assert.equal(lens, camera);
      group.traverse((node) => {
        if (node.type === "Mesh" || node.type === "DirectionalLight") linked.push(node);
      });
      this.info.programs.push("lining");
    },
  };
  const work = compileVisible(renderer as unknown as T.WebGLRenderer, camera, wall, undefined, section);
  assert.deepEqual(work, ["lining"]);
  assert.deepEqual(linked, [lining, key]);
  assert.equal(wall.parent, body);
  assert.equal(section.parent, body);
  assert.equal(distant.parent, concealed);
  assert.equal(concealed.visible, false);
});
test("Loading a close-up keeps drink, meal, and the current villus material distinct", () => {
  const drink = timeline("drink", 100),
    food = timeline("meal", 75, false, null, "mixed");
  const [stomach, villus] = liveSections("drink", "Carbs", true, false, true);
  assert.equal(livePicture(stomach, drink[24]), "live-mix-water");
  assert.equal(livePicture(stomach, drink[200]), "live-mix-empty");
  assert.equal(livePicture(liveSections("meal", "Carbs")[0], food[0]), "live-mix");
  const samples = new Set([
    livePicture(villus, drink[24]),
    livePicture(liveSections("meal", "Carbs")[1], food[0]),
  ]);
  for (const part of ["Carbs", "Protein", "Fat"] as const)
    samples.add(livePicture(liveSections("meal", part, true)[1], food[48]));
  assert.equal(samples.size, 5);
});
test("The stomach sample looks at the actual outlet and holds both pieces through the crossing", () => {
  const [section] = liveSections("meal", "Carbs");
  assert.ok(section.key === "mix");
  const ring = crossSection(pylorusAt / crossSection(1).s);
  assert.ok(new T.Vector3(...section.point).distanceTo(ring.p) < 0.01);
  const cut = stomachScene(),
    meal = timeline("meal", 75, false, null, "mixed");
  const eye = new T.PerspectiveCamera(27, 1, 0.01, 1000),
    center = new T.Vector3(...section.offset);
  eye.position
    .fromArray(section.direction)
    .setLength(section.scale / (2 * Math.tan((eye.fov * Math.PI) / 360)))
    .add(center);
  eye.lookAt(center);
  eye.updateMatrixWorld();
  const projected = (id: string) =>
    cut.group.getObjectByName(id)!.getWorldPosition(new T.Vector3()).project(eye);
  for (const minute of [24, 103]) {
    const f = meal[minute * 2];
    assert.match(sectionCue(section, f), /turn back/);
    const xs: number[] = [];
    for (const phase of [0.15, 0.51, 0.67, 0.76, 0.8, 0.96]) {
      cut.update(f, 0, 0, "", 1, phase * squeezeSeconds);
      cut.group.updateMatrixWorld(true);
      const lip = (cut.group.userData.throat as T.Vector3)
        .clone()
        .applyMatrix4(cut.group.matrixWorld)
        .project(eye);
      const returning = projected("coarse"),
        flake = projected("flake");
      assert.ok(Math.hypot(lip.x, lip.y) < 0.55 && Math.hypot(returning.x, returning.y) < 0.77);
      assert.ok(returning.x > lip.x);
      xs.push(returning.x);
      if (phase >= 0.51 && phase <= 0.8) assert.ok(Math.hypot(flake.x, flake.y) < 0.92);
      if (phase === 0.51) assert.ok(flake.x > lip.x);
      if (phase === 0.76) assert.ok(flake.x < lip.x);
    }
    assert.ok(xs[2] < xs[0] - 0.25 && xs[5] > xs[2] + 0.25);
  }
  cut.update(meal[0], 0, 0, "", 1, 0.7 * squeezeSeconds);
  assert.equal(cut.group.getObjectByName("flake")!.visible, false);
  assert.match(sectionCue(section, meal[0]), /No food/);
  cut.dispose();
});

test("Every close-up opens its own tissue and meals keep the nutrient on both sides of a meal", () => {
  for (const scenario of ["run", "meal", "drink", "heat"] as const) {
    const windows = liveSections(scenario, "Carbs");
    assert.notEqual(windows[0].key, windows[1].key);
    for (const { region, kind } of windows) {
      assert.equal(studyFor(region, kind, scenario, true)?.kind, kind);
    }
  }
  assert.deepEqual(
    liveSections("meal", "Protein").map((s) => s.metric),
    ["stomachProtein", "proteinUptake"],
  );
  assert.deepEqual(
    liveSections("meal", "Fat").map((s) => s.metric),
    ["stomachFat", "fatUptake"],
  );
  assert.deepEqual(
    liveSections("drink", "Carbs").map((s) => s.key),
    ["filter", "filling"],
  );
  const intake = liveSections("drink", "Carbs", false, false, true);
  assert.deepEqual(
    intake.map((s) => s.metric),
    ["water", "waterUptake"],
  );
  assert.deepEqual(
    intake.map((s) => studyFor(s.region, s.kind, "drink", false)?.kind),
    ["cutaway", "villus"],
  );
  const sample = readView(new URLSearchParams("full=1&still=1&windows=off"))!;
  assert.equal(sample.noWindows, true);
  assert.deepEqual(readView(new URL(viewLink("http://localhost/body/", sample)).searchParams), sample);
  assert.equal(readView(new URLSearchParams("still=1&windows=off"))!.noWindows, undefined);
});

test("Absorption keeps the villus in place and reads the same nutrient at each liver opening", () => {
  const frames = timeline("meal", 75, false, null, "mixed");
  for (const [portion, route, nutrient, metric, uptake, output, tissue] of [
    ["Carbs", "portal-glucose", "glucose", "taggedPortal", "absorption", "liverTracer", "mealLiver"],
    [
      "Protein",
      "portal-amino",
      "aminoAcids",
      "proteinPortal",
      "proteinUptake",
      "proteinHepatic",
      "proteinLiver",
    ],
  ] as const) {
    const [inlet, villus] = liveSections("meal", portion, true, true);
    assert.deepEqual(villus, liveSections("meal", portion, true)[1]);
    assert.equal(villus.metric, uptake);
    assert.equal(inlet.metric, metric);
    assert.equal(inlet.kind, "sinusoids");
    const s = studyFor("liver", "sinusoids~" + route, "meal", true)!;
    assert.equal(s.back, "Back to absorption");
    const section = address("liver-cut", portion === "Protein" ? "protein-body" : "sugar-body", "FJ1893");
    const branch = studyFor("liver", section, "meal", true)!;
    const path = address("sinusoids", section, "portal");
    const lobule = studyFor("liver", path, "meal", true)!;
    const wall = studyFor("liver", address("sinusoid-wall", path), "meal", true)!;
    assert.equal(lobule.portalCargo, portion === "Protein" ? "amino" : "glucose");
    assert.equal(branch.portalCargo, lobule.portalCargo);
    assert.equal(lobule.back, "Back to section");
    assert.equal(lobule.parent, section);
    assert.equal(lobule.target, "portal");
    assert.deepEqual(lobule.metrics, s.metrics);
    assert.equal(lobule.reading(frames[48]), s.reading(frames[48]));
    assert.equal(wall.liverPass?.kind, lobule.portalCargo);
    assert.equal(wall.parent, path);
    assert.equal(
      studyFor(
        "liver",
        address("sinusoid-wall", address("sinusoids", "liver-cut~inside~portal")),
        "meal",
        true,
      )?.liverPass,
      undefined,
    );
    for (const [part, key] of [
      ["portal", metric],
      ["central", output],
      ["tissue", tissue],
    ] as const)
      assert.equal(s.sites.find((p) => p.id === part)?.trace, key);
    for (const f of [frames[0], frames[48], frames[180]]) {
      assert.equal(f[metric], f.mealBlood[nutrient].portal);
      assert.equal(f[output], f.mealBlood[nutrient].liver);
      if (f[metric] === 0 && f[output] === 0) assert.match(s.reading(f), /three blood samples/);
      assert.ok(s.reading(f).includes(f[metric].toFixed(1) + " mg/dL"));
      assert.ok(s.reading(f).includes(f[output].toFixed(1) + " mg/dL"));
    }
  }
  const [vein, lining] = liveSections("meal", "Fat", true, true);
  assert.equal(vein.kind, "lymph-valve");
  assert.equal(vein.region, "vessels");
  assert.equal(vein.metric, "lymphOutflow");
  assert.deepEqual(lining, liveSections("meal", "Fat", true)[1]);
  assert.equal(lining.metric, "fatUptake");
  const valve = studyFor(vein.region, address(vein.kind, "fat-pair"), "meal", true)!;
  assert.equal(valve.back, "Back to absorption");
  assert.equal(valve.parent, "fat-pair");
  assert.ok(frames[120][lining.metric] > frames[120][vein.metric]);
  assert.ok(frames[120][vein.metric] > 0);
  assert.equal(frames[0][vein.metric], 0);
});
import { pairedLayout, heartLayout, frameAbsorption } from "../../app/body/mealWindows";
test("The absorption glass holds the cell while the visible sample moves to either vessel", () => {
  const scene = villusScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const lens = new T.PerspectiveCamera(27, 1, 0.1, 1000);
  try {
    for (const [part, kind] of [
      ["Carbs", "glucose"],
      ["Protein", "amino"],
      ["Fat", "fat"],
      ["Water", "water"],
    ] as const) {
      let at = 0;
      const drink = part === "Water",
        sample = liveSections(
          drink ? "drink" : "meal",
          drink ? "Carbs" : part,
          true,
          false,
          drink,
          () => at,
        )[1];
      assert.ok(sample.key === "absorb" && sample.direction);
      const d = studyFor("gut", "villus~~~" + kind, drink ? "drink" : "meal", true)!;
      const frame = drink ? timeline("drink", 600)[48] : f;
      const held = new T.Vector3(),
        entry = new T.Vector3();
      const wide = sample.scale;
      let right = 0,
        left = 0;
      for (const n of [0, 13, 16, 19, 21, 24, 31, 34, 40, 45, 51, 60, 64, 69, 73, 75, 77, 81, 90, 100, 32]) {
        at = n / 100;
        scene.update(frame, 0, 0, "", 1, at, false, d);
        const cargo = scene.follow!.clone(),
          target = frameAbsorption(new T.Vector3(), scene.follow!);
        assert.ok(scene.follow!.equals(cargo));
        if (n === 21) {
          held.copy(target);
          entry.copy(cargo);
        }
        if (n >= 21 && n <= 69) assert.ok(held.distanceTo(target) < 1e-6);
        lens.position
          .fromArray(sample.direction)
          .setLength(sample.scale / (2 * Math.tan((27 * Math.PI) / 360)))
          .add(target);
        lens.lookAt(target);
        lens.updateMatrixWorld(true);
        cargo.project(lens);
        assert.ok(Math.hypot(cargo.x, cargo.y) < 0.78, kind + " clipped at " + n);
        if (n === 21) right = cargo.x;
        // Both faces in the same frame. They should span about half
        // the diameter and the exit should still be inside the rim.
        if (n === 45) {
          const brush = entry.clone().project(lens);
          assert.ok(brush.x - cargo.x > 0.9 && brush.x < 0.8);
          assert.ok(sample.scale < wide * 0.62);
        }
        if (n === 69) assert.equal(sample.scale, wide);
        if (n === 69) left = cargo.x;
      }
      assert.ok(right > 0.2 && left < -0.2);
    }
  } finally {
    scene.dispose();
  }
});
test("Sideways phone lenses leave space beside each caption and above the controls", () => {
  for (const [w, h] of [
    [548, 175],
    [647, 230],
    [824, 245],
    [888, 289],
    [997, 400],
  ]) {
    const { left, side, first, second } = pairedLayout(w, h, true, true, true);
    assert.ok(side >= 80 && left - side / 2 >= 0);
    assert.equal(first, second);
    const caption = Math.max(106, Math.min(0.16 * (w + 20), 158));
    assert.ok(left + side / 2 + 4 + caption < w * 0.395);
    assert.ok(first - side / 2 >= 0 && first + side / 2 < h - 84);
    assert.equal(heartLayout(w, h, true, true).shortcut, "foot");
  }
});
test("On a tall phone the stomach and villus leave the outside turns exposed", () => {
  for (const [w, h] of [
    [332, 395],
    [362, 439],
    [402, 527],
    [384, 510],
    [316, 477],
  ]) {
    const { left, side, first, second } = pairedLayout(w, h, true, true);
    assert.ok(side >= 60 && left - side / 2 >= 0);
    assert.ok(left + side / 2 <= 0.24 * w);
    assert.ok(first < second && second + side / 2 <= h - 200);
  }
});
test("Paired windows stay inside the canvas with room for direct picking through the middle", () => {
  for (const [w, h] of [
    [290, 238],
    [292, 336],
    [331, 496],
    [360, 650],
    [438, 440],
    [510, 700],
    [855, 512],
    [1069, 448],
    [1366, 740],
  ]) {
    const { left, side, first, second } = pairedLayout(w, h, w < 1000);
    assert.ok(left - side / 2 >= 0 && left + side / 2 < w * 0.415);
    for (const y of [first, second]) {
      assert.ok(y - side / 2 >= 0 && y + side / 2 < h - 122, JSON.stringify({ w, h, y, side }));
    }
  }
});

import { conditionFor } from "../../app/body/WatchTogether";
import { alternateDose } from "../../app/body/model";
test("A live comparison keeps its two doses in order and leaves active inputs alone", () => {
  for (const [id, first, second] of [
    ["run", 60, 30],
    ["run", 10, 60],
    ["drink", 600, 300],
    ["drink", 100, 600],
  ] as const) {
    assert.equal(alternateDose(id, first), second);
    const origin = conditionFor({ id, dose: first, trial: null })!;
    const comparison = conditionFor({ id, dose: second, trial: first })!;
    assert.deepEqual(comparison, { ...origin, changed: true });
  }
  assert.equal(conditionFor({ id: "run", dose: 60, trial: "hemoglobin" }), undefined);
  assert.equal(conditionFor({ id: "meal", dose: 75, trial: "sensitivity" }), undefined);
  assert.equal(conditionFor({ id: "drink", dose: 600, trial: "filtration" }), undefined);
  assert.equal(conditionFor({ id: "heat", dose: 38, trial: "aldosterone" }), undefined);
  const evaporation = conditionFor({ id: "heat", dose: 38, trial: "runoff" })!;
  assert.deepEqual([evaporation.left, evaporation.right, evaporation.changed], ["75%", "25%", true]);
  assert.ok(conditionFor({ id: "meal", dose: 75, trial: null, recipe: "mixed" })!.changed);
});
test("A shared leg trace is reversible and does not alter the held pose", () => {
  const where = new URL("http://localhost/body/?case=run&t=48&still=1&phase=0.42&leg=supply");
  const bookmark = readView(where.searchParams)!;
  assert.equal(bookmark.leg, "supply");
  for (const direction of ["return", undefined, "supply"] as const) {
    const next = readView(new URL(viewLink(where.href, { ...bookmark, leg: direction })).searchParams);
    assert.equal(next?.leg, direction);
    assert.equal(next?.moment, 0.42);
    assert.ok(next?.frozen);
  }
  where.searchParams.set("leg", "side");
  assert.equal(readView(where.searchParams)?.leg, undefined);
});
test("Leg vessel choices match every wall on the two recorded atlas routes", async () => {
  const { legSegments, legWalls, legWall, lungSide, pulmonaryWalls, legSample, routeChamber } =
    await import("../../app/body/legTrace");
  const { readFileSync } = await import("node:fs");
  const g: import("../../app/physical/vessel-flow").VesselGraph = JSON.parse(
    readFileSync("public/models/vessel-graph.json", "utf8"),
  );
  const valid = new Uint8Array(g.segments.length);
  g.segments.forEach(
    (s, i) =>
      (valid[i] = +(["source", "contact"].includes(s.junction) && (s.parent === null || !!valid[s.parent]))),
  );
  const on = legSegments(g, valid);
  const lung = lungSide(g, valid);
  for (const id of [1, 2]) {
    const active = g.segments.filter((_, i) => lung[i] === id);
    assert.ok(active.length > 25);
    assert.ok(
      active.every(
        (s) => s.circuit === (id === 1 ? "pulmonary-venous" : "pulmonary-arterial") && s.away === (id === 2),
      ),
    );
    assert.ok(active.some((s) => s.points[0] < -400) && active.some((s) => s.points[0] > 400));
  }
  assert.ok(lung.every((side, i) => !side || (!on[i] && valid[i] === 1)));
  for (const [side, direction, opposite] of [
    [1, "supply", "return"],
    [2, "return", "supply"],
  ] as const) {
    const sites = new Set<string>();
    for (const [i, segment] of g.segments.entries()) {
      if (lung[i] !== side) continue;
      const id = segment.part;
      const chest = legWall(direction, id)!;
      assert.ok(chest.lung);
      assert.equal(legWall(opposite, id), undefined);
      assert.equal(routeChamber(direction, id), undefined);
      assert.equal(legSample(direction, id, true), undefined);
      sites.add(chest.id);
    }
    assert.deepEqual(sites, new Set(pulmonaryWalls[direction].map((w) => w.id)));
  }
  for (const direction of ["supply", "return"] as const) {
    const supply = direction === "supply";
    const parts = new Set(g.segments.filter((s, i) => on[i] === (supply ? 1 : 2)).map((s) => s.part));
    assert.equal(parts.size, supply ? 16 : 14);
    assert.deepEqual(parts, new Set(legWalls[direction].map((w) => w.id)));
    for (const id of parts) {
      const one = legWall(direction, id)!;
      if (one.side) {
        const other = legWall(supply ? "return" : "supply", one.other)!;
        assert.equal(other.other, id);
        assert.equal(other.side, one.side);
      }
    }
  }
  assert.equal(legWall("return", "FJ2170"), undefined);
});
test("A beat on the leg route keeps both pumps and downstream flow distinct", async () => {
  const { heartEnd, routeChamber } = await import("../../app/body/legTrace");
  const { routeBeat } = await import("../../app/body/beat");
  const c = heartCycle({ heartRate: 138, strokeVolume: 90, map: 97, sympathetic: 0.55 });
  assert.equal(routeChamber("return", heartEnd.return), "ra");
  assert.equal(routeChamber("supply", heartEnd.supply), "lv");
  assert.equal(routeChamber("supply", heartEnd.return), undefined);
  assert.equal(routeChamber("return", "FJ2117"), undefined);
  assert.equal(routeChamber("supply"), undefined);
  for (const t of [0, 0.18, 0.22, 0.5, 0.77, 1]) {
    const lv = routeBeat(c, t, "lv"),
      ra = routeBeat(c, t, "ra");
    for (const [readout, room, valve, bed, inlet] of [
      [lv, "lv", "aortic", "systemic", "toLeft"],
      [ra, "ra", "pulmonary", "lungs", "toRight"],
    ] as const) {
      assert.equal(readout.valve, transport(c, valve, t).progress);
      assert.equal(readout.veins, transport(c, inlet, t).progress);
      assert.equal(readout.beds, transport(c, bed, t).progress);
      assert.equal(readout.rate, transport(c, room === "lv" ? valve : inlet, t).flux);
      const change =
        room === "lv"
          ? transport(c, "mitral", t).value - transport(c, "aortic", t).value
          : transport(c, "toRight", t).value - transport(c, "tricuspid", t).value;
      assert.ok(Math.abs(c.volume[room][0] + change - readout.amount) < 0.02);
    }
  }
  const shut = routeBeat(c, 0.6, "lv"),
    filling = routeBeat(c, 0.72, "lv");
  assert.equal(shut.rate, 0);
  assert.equal(shut.valve, filling.valve);
  assert.ok(filling.beds > shut.beds);
  assert.ok(filling.amount > shut.amount);
  assert.ok(routeBeat(c, 0.22, "lv").rate > 0);
});
test("Each leg has its own muscle example and calf phase", async () => {
  const { legSample, calfMoment } = await import("../../app/body/legTrace");
  const left = legSample("return", "FJ2117", true)!,
    right = legSample("return", "FJ2171", true)!;
  assert.equal(left.kind, "calf-section");
  assert.equal(right.kind, "calf-section");
  assert.ok(left.point[0] === -right.point[0] && left.point[0] > 0);
  assert.equal(legSample("return", "FJ2117", false)?.kind, "fibres");
  assert.equal(legSample("supply", "FJ2170", true)?.kind, "fibres");
  assert.equal(legSample("return", "FJ2173", true)?.kind, "fibres");
  assert.equal(legSample("return", "FJ3441", true), undefined);
  assert.equal(legSample("return", "FJ2170", true), undefined);
  for (const t of [0.03, 0.22, 0.44, 0.61, 0.9]) {
    assert.equal(calfMoment(t, right.left), t);
    assert.ok(Math.abs(Math.abs(calfMoment(t, left.left) - t) - 0.5) < 1e-9);
    assert.ok(Math.abs(calfMoment(calfMoment(t, true), true) - t) < 1e-9);
  }
  for (const [kind, expected] of [
    ["fibres", "fibres"],
    ["calf-section", "calf-section"],
  ] as const) {
    const sample = studyFor("muscle", kind + "~leg", "run")!;
    assert.equal(sample.kind, expected);
    assert.equal(sample.back, "Back to leg vessel");
    assert.equal(studyFor("muscle", targetAddress(sample, sample.sites[0].id), "run")?.parent, "leg");
  }
});
test("Muscle red cells bend into the changing bore, keep their volume and carry oxygen on the mesh", async () => {
  const { flexibleCell, cellInStream, capillaryRadius, oxygenOnCup } =
    await import("../../app/body/capillaryCell");
  const { muscleStream } = await import("../../app/body/muscleCapillary");
  const path = new T.CatmullRomCurve3(
    Array.from({ length: 55 }, (_, i) => muscleStream(-5.48 + (10.96 * i) / 54)),
  );
  const g = flexibleCell(),
    cell = new T.Mesh(g, new T.MeshBasicMaterial()),
    pose = cellInStream(path),
    seat = oxygenOnCup(g);
  const { vertices, measures } = cellDimensions(cell);
  const cross = new T.Vector3();
  const initial = measures();
  cell.scale.setScalar(0.765);
  let minimum = 1,
    maximum = 0;
  for (let i = 0; i <= 40; i++) {
    pose(cell, 0.04 + i * 0.023, i % 4);
    const current = measures();
    assert.ok(Math.abs(current.volume / initial.volume - 1) < 0.004);
    assert.ok(Math.abs(current.area / initial.area - 1) < 0.012);
    let radius = 0;
    cell.updateMatrix();
    for (const p of vertices) {
      p.applyMatrix4(cell.matrix);
      const r = p.distanceTo(muscleStream(p.x));
      assert.ok(r < capillaryRadius(p.x) - 0.016);
      radius = Math.max(radius, r);
    }
    minimum = Math.min(minimum, radius);
    maximum = Math.max(maximum, radius);
    for (let j = 0; j < 6; j++) {
      const gas = seat(cell, j, cross);
      let nearest = 1;
      for (const p of vertices) nearest = Math.min(nearest, p.distanceTo(gas));
      assert.ok(nearest < 0.018);
    }
  }
  assert.ok(maximum - minimum > 0.05);
  g.dispose();
  cell.material.dispose();
});
test("The eye follows its chosen cell inside an intact wall and returns to the section", async () => {
  const { muscleSeat, phaseAtCell, rideProgress, transitFraction } =
    await import("../../app/body/fibreExchange");
  const { fibreScene } = await import("../../app/body/fibres");
  const { timeline } = await import("../../app/body/model");
  const { passageEye } = await import("../../app/body/insideBend");
  const f = timeline("run", 60)[48],
    view = fibreScene();
  for (const key of ["behind-wall-0", "behind-wall-01", "behind-arm-4", "behind-fibre-13", "behind-wall-1!"])
    assert.equal(muscleSeat(key), 0);
  const ray = new T.Raycaster(new T.Vector3(0, 0, passageEye.radius), new T.Vector3(0, 0, -1));
  for (let id = 1; id <= 12; id++) {
    const key = "carrier-" + id;
    assert.equal(muscleSeat("behind-wall-" + id), id);
    assert.equal(muscleSeat("behind-fibre-" + id), id);
    const phase = phaseAtCell(id, 0.04 + (id - 1) * 0.083);
    const d = studyFor("muscle", "fibres~leg~" + key, "run")!;
    view.update(f, 0, 0, key, 1, phase, false, { ...d, muscleSeat: id });
    view.group.updateMatrixWorld(true);
    const frame = view.group.matrixWorld.clone();
    ray.ray.direction.set(0, 0, -1);
    assert.equal(view.pick(ray), key);
    ray.ray.direction.set(-1.6, 0, -1).normalize();
    assert.equal(view.pick(ray), "vessel");
    view.update(f, 0, 0, "vessel", 1, phase, false, { ...d, muscleSeat: id });
    view.group.updateMatrixWorld(true);
    assert.deepEqual(view.group.matrixWorld, frame);
    const stop = rideProgress(id, phaseAtCell(id, 0.968), 0.2, 6);
    assert.ok(stop.end);
    assert.ok(Math.abs(transitFraction(stop.phase, id - 1) - 0.97) < 1e-6);
    assert.ok(transitFraction(rideProgress(id, stop.phase, 0.02, 6).phase, id - 1) < 0.04);
  }
  view.update(f, 0, 0, "", 1, 0.33);
  view.group.updateMatrixWorld(true);
  assert.ok(view.group.matrixAutoUpdate);
  assert.ok(new T.Vector3().setFromMatrixPosition(view.group.matrixWorld).length() < 1e-6);
  view.dispose();
});
test("One muscle carrier keeps its load, landing site and identity across the short loop", async () => {
  const { phaseAtCell, transitFraction, carrierId, cargoLabel, oxygenSplit, leavingAt } =
    await import("../../app/body/fibreExchange");
  const { fibreScene } = await import("../../app/body/fibres");
  const { timeline } = await import("../../app/body/model");
  const f = timeline("run", 60)[48],
    example = fibreScene();
  const amounts = oxygenSplit(f);
  assert.equal(amounts.stays + amounts.leaves, Math.round(f.content));
  assert.equal(amounts.stays, Math.round(f.muscleOutlet));
  assert.deepEqual(oxygenSplit({ content: 120, muscleOutlet: 151 }), { stays: 120, leaves: 0 });
  for (let id = 1; id <= 12; id++) {
    const key = "carrier-" + id,
      d = studyFor("muscle", "fibres~leg~" + key, "run")!;
    assert.equal(d.target, key);
    assert.equal(d.targetGroup, "cells");
    assert.equal(targetAddress(d, "cells"), "fibres~leg");
    assert.equal(carrierId(key), id);
    const where = leavingAt((id - 1) % 4);
    assert.equal(cargoLabel(id, where - 0.045, f), "Carrying");
    assert.equal(cargoLabel(id, where + 0.04, f), "Releasing");
    for (const t of [0.027, 0.264, 0.5, 0.701, 0.934]) {
      const clock = phaseAtCell(id, t);
      assert.ok(clock >= 0 && clock < 3);
      assert.ok(Math.abs(transitFraction(clock, id - 1) - t) < 1e-8);
    }
  }
  for (const invalid of ["carrier-0", "carrier-01", "carrier-13", "carrier-1!", "red-1"]) {
    assert.equal(carrierId(invalid), 0);
    assert.equal(studyFor("muscle", "fibres~leg~" + invalid, "run")?.target, "");
  }
  const cells = example.group.children.filter((m) => m.name === "cells") as T.Mesh<
    T.BufferGeometry,
    T.Material
  >[];
  const update = (key: string, q: number) => {
    example.update(f, 0, 0, key, 1, q);
    example.group.updateMatrixWorld(true);
    return cells[0].getWorldPosition(new T.Vector3());
  };
  const before = update("", 0.33);
  const ray = new T.Raycaster(before.clone().add(new T.Vector3(0, 0, 6)), new T.Vector3(0, 0, -1));
  assert.equal(example.pick(ray), "carrier-1");
  assert.deepEqual(update("carrier-1", 0.33), before);
  assert.equal(cells[0].material.opacity, 1);
  assert.ok(cells.slice(1).every((m) => m.material.opacity < 0.2));
  const goals = example.group.children.filter((m) => m.name === "mitochondria") as T.Mesh<
    T.BufferGeometry,
    T.Material
  >[];
  assert.equal(goals.filter((m) => m.material.opacity === 1).length, 3);
  const x = update("carrier-1", 0.9999),
    y = update("carrier-1", 1.0001);
  assert.ok(y.x > x.x && x.distanceTo(y) < 0.005);
  assert.deepEqual(update("carrier-1", 0.33), before);
  update("cells", 0.33);
  assert.ok(cells.every((m) => m.material.opacity === 1));
  example.dispose();
});
test("One held step retains distinct breath and muscle passage positions", async () => {
  const { readView, viewLink } = await import("../../app/body/viewLink");
  const mark = readView(new URLSearchParams("still=1&phase=.13&airAt=.39&fibreAt=.61&full=1"))!;
  const link = new URL(viewLink("http://localhost/body/?case=run", mark));
  const restored = readView(link.searchParams)!;
  assert.equal(restored.airAt, 0.39);
  assert.equal(restored.fibreAt, 0.61);
  assert.equal(restored.moment, 0.13);
  const invalid = readView(new URLSearchParams("still=1&phase=.7&airAt=-.1&fibreAt=2.9"))!;
  assert.equal(invalid.airAt, undefined);
  assert.equal(invalid.fibreAt, undefined);
  const fresh = new URL(viewLink(link.href, invalid));
  assert.ok(!fresh.searchParams.has("airAt") && !fresh.searchParams.has("fibreAt"));
});
test("Following fluid up the sweat duct brings the surface to the start of a fresh bead", async () => {
  const { glandTravel, wettingAtTravel, glandLabel, wetting } = await import("../../app/body/poreFilm");
  const { glandState } = await import("../../app/body/sweat");
  for (let i = 0; i <= 100; i++) {
    const t = wettingAtTravel(i / 100);
    assert.ok(t >= 0 && t <= 1);
    assert.equal(Math.round(100 * glandTravel(t)), i);
  }
  assert.deepEqual([0.1, 0.4, 0.53, 0.75].map(glandLabel), ["In coil", "Up duct", "At pore", "On skin"]);
  assert.equal(glandTravel(0), glandTravel(1));
  const phase = wettingAtTravel(0.53);
  assert.equal(phase, 0);
  const state = glandState(timeline("heat", 38)[48]);
  assert.ok(wetting(wettingAtTravel(0.71), state).radius > wetting(phase, state).radius);
});
test("Vapor above sweat is selectable without blocking the liquid under it", () => {
  const scene = sweatScene();
  try {
    scene.update(timeline("heat", 38)[48], 0, 0, "", 1, 0.54);
    scene.group.updateMatrixWorld(true);
    const camera = new T.PerspectiveCamera(27, 1305.90625 / 441, 0.2, 300);
    const focus = new T.Vector3(-7.5, 25.3, 2);
    camera.position
      .set(0.12, 1.03, 1)
      .setLength(21.5 / (2 * Math.tan((13.5 * Math.PI) / 180)))
      .add(focus);
    camera.lookAt(focus);
    camera.updateMatrixWorld(true);
    const ray = new T.Raycaster();
    for (const [x, y, front, pick] of [
      [0.416, 0.48, "mist", "drop"],
      [0.398, 0.32, "mist", "mist"],
      [0.34, 0.37, "skin", "skin"],
      [0.48, 0.66, "drop", "drop"],
    ] as const) {
      ray.setFromCamera(new T.Vector2(2 * x - 1, 1 - 2 * y), camera);
      const layers = ray.intersectObjects(
        scene.group.children.filter((m) => m.visible && m.name),
        false,
      );
      assert.equal(layers[0].object.name, front);
      assert.equal(scene.pick(ray), pick);
    }
  } finally {
    scene.dispose();
  }
});

test("At a held pore the same liquid spreads, drains and recedes without changing the experiment", async () => {
  const { wetting, wettingLabel } = await import("../../app/body/poreFilm");
  const { glandState } = await import("../../app/body/sweat");
  const { sweatScene } = await import("../../app/body/skin");
  const { timeline } = await import("../../app/body/model");
  const high = timeline("heat", 38)[48],
    low = timeline("heat", 38, false, "runoff")[48];
  const both = [glandState(high), glandState(low)];
  assert.ok(wetting(0.54, both[1]).length > wetting(0.54, both[0]).length);
  for (const f of both) {
    const pulse = wetting(0.54, f);
    assert.ok(pulse.radius > wetting(0.09, f).radius);
    assert.ok(pulse.radius > wetting(0.92, f).radius);
    assert.deepEqual(wetting(0, f), wetting(1, f));
    assert.equal(wettingLabel(0.54), "Draining");
  }
  const scene = sweatScene();
  const [cap, trail] = scene.group.children.filter(
    (m) => m.name === "drop" && !(m instanceof T.InstancedMesh),
  ) as T.Mesh<T.BufferGeometry, T.Material>[];
  const sample = (phase: number, frame = high) => {
    scene.update(frame, 0, 0, "drop", 1, phase);
    const points = (m: typeof cap) => m.geometry.getAttribute("position").array.slice();
    for (const part of [cap, trail]) {
      part.geometry.computeBoundingBox();
      assert.ok(part.geometry.boundingBox!.max.z <= 6);
      assert.ok(points(part).every(Number.isFinite));
    }
    return [cap.geometry.boundingBox!.max.x, trail.geometry.boundingBox!.max.x, points(cap)];
  };
  const full = sample(0.54),
    start = sample(0.09),
    run = sample(0.54, low);
  assert.ok(Number(full[0]) > Number(start[0]));
  assert.ok(Number(run[1]) > Number(full[1]));
  assert.deepEqual(sample(0.54), full);
  assert.equal(cap.material.opacity, 1);
  scene.update(high, 0, 0, "salt", 1, 0.54);
  assert.ok(cap.material.opacity < 0.2);
  const { sweatStudy } = await import("../../app/body/sweat");
  const studied = sweatStudy("surface~230,1013,23~230,1013,23~bead-0", "");
  assert.equal(studied.skinBead, 0);
  function crown(age: number, f = high) {
    scene.update(f, 0, 0, "", 1, age, false, studied);
    for (const part of [cap, trail]) {
      part.geometry.computeBoundingBox();
      assert.ok(part.geometry.boundingBox!.max.z <= 6);
      assert.ok(part.geometry.getAttribute("position").array.every(Number.isFinite));
    }
    return cap.geometry.boundingBox!.clone();
  }
  assert.deepEqual(crown(0.22), crown(0.22, low));
  const stem = crown(0.37),
    mist = crown(0.71);
  assert.ok(mist.max.y < stem.max.y);
  assert.ok(crown(0.71, low).min.x > mist.max.x);
  assert.deepEqual(crown(0.71), mist);
  assert.ok(crown(0.98).max.x - crown(0.98).min.x < 0.01);
  assert.deepEqual(sample(0.54), full);
  scene.dispose();
});
test("The paired meal follows only a nutrient actually crossing the wall at this minute", async () => {
  const { mealCrossing } = await import("../../app/body/absorptionStudy");
  const { timeline } = await import("../../app/body/model");
  const { liveSections } = await import("../../app/body/WatchTogether");
  const { viewLink, readView } = await import("../../app/body/viewLink");
  const meal = timeline("meal", 75, false, null, "mixed"),
    plain = timeline("meal", 75);
  for (const [food, k] of [
    ["Carbs", "glucose"],
    ["Protein", "amino"],
    ["Fat", "fat"],
  ] as const) {
    assert.equal(mealCrossing(meal[0], food), undefined);
    assert.equal(mealCrossing(meal[48], food), k);
    assert.equal(mealCrossing(plain[48], food), k === "glucose" ? k : undefined);
    const active = liveSections("meal", food, true)[1];
    assert.ok(
      "follow" in active && active.follow && active.scale < liveSections("meal", food, false)[1].scale,
    );
    const sample = studyFor("gut", "villus~~~" + k, "meal", true)!;
    assert.equal(sample.transfer, k);
    assert.ok(sample.replay);
  }
  const marked = readView(new URLSearchParams("still=1&phase=.43&across=.59&waveAt=.21"))!;
  assert.deepEqual(readView(new URL(viewLink("http://localhost/body/", marked)).searchParams), marked);
});
test("The villus has a fixed capillary window facing the cell for small solutes only", () => {
  const room = villusScene(),
    g = room.group;
  const f = timeline("meal", 75, false, null, "mixed")[48],
    drink = timeline("drink", 600)[48];
  const pore = g.getObjectByName("pore") as T.Mesh<T.BufferGeometry, T.Material>;
  const wall = g.children.filter(
    (o): o is T.Mesh =>
      o instanceof T.Mesh &&
      o.name === "blood" &&
      o.geometry.type === "BufferGeometry" &&
      !(o instanceof T.InstancedMesh),
  );
  const trunk = (name: string) =>
    g.children.find(
      (o) =>
        o instanceof T.Mesh &&
        o.name === name &&
        o.geometry instanceof T.TubeGeometry &&
        o.geometry.parameters.radius >= 2.6,
    ) as T.Mesh<T.TubeGeometry>;
  const blood = trunk("blood"),
    v = blood.geometry.parameters.path,
    lymph = trunk("lymph").geometry.parameters.path;
  const go = trajectory(v, lymph);
  const { p, u, vessel } = go("glucose", capillaryEntry);
  const axis = v.getTangentAt(u),
    face = p.clone().sub(vessel).projectOnPlane(axis).normalize();
  const ray = (angle: number) => {
    const n = face.clone().applyAxisAngle(axis, angle);
    return new T.Raycaster(
      g.localToWorld(vessel.clone().addScaledVector(n, 8)),
      n.negate().transformDirection(g.matrixWorld),
      0,
      8,
    );
  };
  const positions = pore.geometry.getAttribute("position");
  const rim = () => new T.Vector3().fromBufferAttribute(positions, 39);
  const fixed = rim();
  try {
    for (const kind of ["glucose", "water", "amino", "fat", "glucose"] as const) {
      const water = kind === "water",
        fat = kind === "fat";
      const d = studyFor("gut", "villus~passage~pore~" + kind, water ? "drink" : "meal", true)!;
      assert.equal(d.target, fat ? "" : "pore");
      assert.equal(stepsOf(d).filter((m) => m.name === "Through a pore").length, fat ? 0 : 1);
      for (const t of [0.585, capillaryEntry, 0.76, capillaryEntry]) {
        room.update(water ? drink : f, 0, 0, d.target, 1, t, false, d);
        g.updateMatrixWorld(true);
        assert.equal(pore.visible, !fat);
        assert.equal(blood.visible, fat);
        if (fat) continue;
        assert.ok(pore.material.opacity > 0.8 && fixed.equals(rim()));
        assert.equal(ray(0).intersectObjects([...wall, pore], false).length, 0);
        for (const angle of [1.15, -1.15, Math.PI - 0.07])
          assert.ok(ray(angle).intersectObjects(wall, false).length);
        if (t === capillaryEntry) {
          assert.ok(room.follow!.distanceTo(g.localToWorld(p.clone())) < 0.0001);
          assert.equal(room.pick(ray(0)), "uptake");
        }
      }
    }
    room.update(f, 0, 0, "", 1);
    assert.ok(!pore.visible && blood.visible);
  } finally {
    room.dispose();
  }
});
test("A villus opens the lacteal between two attached edges, closes and restores the same passage", () => {
  const f = timeline("meal", 75, false, null, "mixed")[48];
  const d = studyFor("gut", "villus~tunnel~junction~fat", "meal", true)!;
  assert.equal(d.target, "junction");
  assert.equal(studyFor("gut", "villus~tunnel~junction~glucose", "meal", true)!.target, "");
  const room = villusScene(),
    g = room.group;
  const sides = g.children.filter((o) => o.userData.lactealLip) as T.Mesh<T.TubeGeometry>[];
  const borders = g.children.filter((o) => o.name === "junction") as T.Mesh<T.BufferGeometry, T.Material>[];
  assert.equal(sides.length, 2);
  assert.equal(borders.length, 2);
  const curve = sides[0].geometry.parameters.path;
  const vein = g.children.find(
    (o) => o instanceof T.Mesh && o.name === "blood" && o.geometry.parameters?.radius > 2.6,
  ) as T.Mesh<T.TubeGeometry>;
  const go = trajectory(vein.geometry.parameters.path, curve);
  const { p, u, vessel } = go("fat", lactealEntry);
  const up = curve.getTangentAt(u);
  const face = p.clone().sub(vessel).projectOnPlane(up).normalize();
  const at = (t: number, kind = d) => {
    room.update(f, 0, 0, kind.target, 1, t, false, kind);
    g.updateMatrixWorld(true);
  };
  const ray = (angle: number) => {
    const normal = face.clone().applyAxisAngle(up, angle);
    const start = g.localToWorld(vessel.clone().addScaledVector(normal, 11));
    return new T.Raycaster(start, normal.negate().transformDirection(g.matrixWorld), 0, 11);
  };
  const rim = (row: number) =>
    new T.Vector3().fromBufferAttribute(borders[0].geometry.getAttribute("position"), row * 5);
  try {
    at(0.45);
    const end = rim(0),
      lip = rim(19);
    assert.ok(ray(0).intersectObjects(sides, false).length);
    at(lactealEntry);
    assert.ok(room.follow!.distanceTo(g.localToWorld(p.clone())) < 1e-5);
    assert.ok(rim(0).distanceTo(end) < 0.01 && rim(19).distanceTo(lip) > 2);
    assert.equal(ray(0).intersectObjects([...sides, ...borders], false).length, 0);
    for (const a of [-1.39, 1.39, Math.PI]) assert.ok(ray(a).intersectObjects(sides, false).length);
    assert.equal(room.pick(ray(0)), "uptake");
    const held = rim(19);
    at(0.79);
    assert.ok(ray(0).intersectObjects(sides, false).length);
    assert.ok(rim(19).distanceTo(lip) < 0.01);
    at(lactealEntry);
    assert.ok(held.distanceTo(rim(19)) < 0.01);
    at(lactealEntry, studyFor("gut", "villus~~~glucose", "meal", true)!);
    assert.ok(borders.every((m) => !m.visible));
    assert.ok(ray(0).intersectObjects(sides, false).length);
  } finally {
    room.dispose();
  }
});
test("A visitor can isolate a micelle, its products and the new package in front of the correct cell", () => {
  const frame = timeline("meal", 75, false, null, "mixed")[48];
  const room = villusScene(),
    d = studyFor("gut", "villus~~~fat", "meal", true)!;
  const active = room.group.getObjectByName("dietary-lipid")!,
    products = active.getObjectByName("lipid-products")!,
    coat = active.getObjectByName("chylomicron")!;
  const paint = (p: T.Object3D, i = 0) =>
    (p.children[i] as T.Mesh<T.BufferGeometry, T.Material>).material.opacity;
  const visible = (t: number, key = "", view = d) => {
    room.update(frame, 0, 0, key, 1, t, false, view);
    room.group.updateMatrixWorld(true);
    const ray = new T.Raycaster(room.follow!.clone().add(new T.Vector3(0, 0, 51)), new T.Vector3(0, 0, -1));
    return room.pick(ray);
  };
  try {
    for (const t of [0.08, 0.2, 0.27, 0.36, 0.59, 0.79, 0.92, 0.36]) {
      assert.equal(visible(t), "uptake");
      if (t < 0.4) assert.ok(products.visible && paint(products) > 0.95);
      if (t > 0.45) assert.ok(coat.visible && paint(coat, 1) > 0.95);
    }
    const vessel = room.group.children.find((o) => o.userData.lactealLip) as T.Mesh<
      T.BufferGeometry,
      T.Material
    >;
    const blood = room.group.getObjectByName("blood") as T.Mesh<T.BufferGeometry, T.Material>;
    // A selection preserves the replay subject, and fades the other vessel.
    assert.equal(visible(0.79, "lymph"), "uptake");
    assert.ok(paint(coat, 0) > 0.9 && paint(coat, 1) > 0.95);
    assert.ok(vessel.material.opacity > 0.45 && blood.material.opacity < 0.1);
    assert.equal(visible(0.79, "blood"), "uptake");
    assert.ok(vessel.material.opacity < 0.1 && blood.material.opacity > 0.45);
    visible(0.79, "uptake");
    assert.ok(paint(coat, 0) > 0.9 && paint(coat, 1) > 0.95);
    const hidden = coat.getWorldPosition(new T.Vector3());
    const ray = new T.Raycaster(hidden.clone().add(new T.Vector3(0, 0, 50)), new T.Vector3(0, 0, -1));
    assert.ok(ray.intersectObject(coat, true).length > 0);
    for (const k of ["glucose", "amino"]) {
      const other = studyFor("gut", "villus~~~" + k, "meal", true)!;
      assert.equal(visible(0.26, "", other), "uptake");
      assert.equal(ray.intersectObject(coat, true).length, 0);
    }
    visible(0.09);
    assert.equal(ray.intersectObject(coat, true).length, 0);
  } finally {
    room.dispose();
  }
});
test("The live bladder window keeps both inlets inside its round frame at every fill level", () => {
  const scene = bladderScene(),
    frames = timeline("drink", 600),
    study = studyFor("bladder", "reservoir", "drink")!;
  const view = liveSections("drink", "Carbs")[1];
  assert.equal(view.kind, "reservoir");
  const camera = new T.PerspectiveCamera(view.fov, 1, 0.1, 900);
  camera.position.z = view.scale / (2 * Math.tan((view.fov * Math.PI) / 360));
  camera.updateMatrixWorld();
  const mark = new T.Vector3();
  for (const n of [0, 9, 25, 48, 76, 120, 186, 240]) {
    for (const phase of [0.25, 0.75]) {
      scene.update(frames[n], 0, 0, "", 1, inletTime(phase), false, {
        ...study,
        bladderSeat: "bladder-floor",
      });
      scene.group.updateMatrixWorld(true);
      for (const side of ["left", "right"]) {
        const inlet = scene.group.children.find(
          (p) => p.name === side + "-inlet" && p instanceof T.Mesh && p.geometry instanceof T.SphereGeometry,
        )!;
        inlet.getWorldPosition(mark).project(camera);
        assert.ok(mark.z < 1 && mark.z > -1);
        assert.ok(Math.hypot(mark.x, mark.y) < 0.86);
        assert.ok((side === "left" ? 1 : -1) * mark.x > 0.31);
      }
    }
  }
  scene.dispose();
});

test("The water windows retain the ureter phase independently of feeding and the experiment minute", async () => {
  const { viewLink, readView } = await import("../../app/body/viewLink");
  const { inletPhase, inletTime, waveCenter } = await import("../../app/body/urinaryTransit");
  const { liveSections } = await import("../../app/body/WatchTogether");
  const bladder = liveSections("drink", "Carbs")[1];
  assert.equal(bladder.kind, "reservoir");
  assert.equal(bladder.metric, "bladder");
  for (const [side, f] of [
    ["right", 0.25],
    ["left", 0.75],
  ] as const) {
    const marked = readView(new URLSearchParams("still=1&jetAt=" + f + "&phase=.63"))!;
    const loaded = readView(new URL(viewLink("http://localhost/body/", marked)).searchParams)!;
    assert.equal(loaded.moment, 0.63);
    assert.equal(loaded.jetAt, f);
    const t = inletTime(loaded.jetAt);
    assert.ok(Math.abs(inletPhase(t) - f) < 1e-7);
    assert.ok(Math.abs(waveCenter(t, side) - 1) < 1e-7);
  }
  assert.equal(readView(new URLSearchParams("still=1&jetAt=1.01"))!.jetAt, undefined);
});
test("the observer travels down the open nephron and faces its actual cells around the bend", async () => {
  await prepareGlomerulus();
  const room = nephronScene(),
    f = timeline("drink", 600)[48];
  const ray = new T.Raycaster(new T.Vector3(0, 0, passageEye.radius), new T.Vector3(0, 0, -1));
  const down = room.group.getObjectByName("descending") as T.Mesh;
  const up = room.group.getObjectByName("ascending") as T.Mesh;
  const pos = () => down.geometry.getAttribute("position").array.slice();
  function sample(view: string, phase: number, select = "") {
    room.group.userData.zone = view;
    room.update(f, 0, 0, select, 0.81, phase);
    room.group.updateMatrixWorld(true);
    return room.group.matrixWorld.clone();
  }
  try {
    sample("henle", 0.31);
    const cut = pos();
    for (let i = 0; i <= 40; i++) {
      const t = 0.25 + i / 160;
      const view = sample("loop-wall", t);
      const hit = room.pick(ray);
      if (t > 0.275 && t < 0.48)
        assert.equal(hit, t < (13 * 0.78) / 29 ? "descending" : "ascending", "picked at " + t);
      assert.ok(ray.intersectObjects([down, up], false).length > 0 || t <= 0.275 || t >= 0.48);
      const ahead = sample("loop-ride", t);
      assert.ok(!view.equals(ahead));
      assert.ok(ahead.elements.every(Number.isFinite));
      assert.ok(ahead.equals(sample("loop-ride", t, hit)));
      assert.ok(view.equals(sample("loop-wall", t)));
    }
    assert.ok(sample("henle", 0.31).equals(new T.Matrix4()));
    assert.deepEqual(pos(), cut);
  } finally {
    room.dispose();
  }
});
test("The marked stretch of thin limb reaches tissue and then ascending blood on the loop clock", async () => {
  const { loopPickup, loopSource, tintAt, recoveryStage, loopPhase } =
    await import("../../app/body/filtrate");
  const { loopReturnScene } = await import("../../app/body/loopReturn");
  const { loopReturnStudy } = await import("../../app/body/water");
  const f = timeline("drink", 600)[48];
  const parent = "nephron~kidney~descending";
  const study = loopReturnStudy(parent, "tissue");
  assert.equal(study.parent, parent);
  assert.equal(study.target, "tissue");
  assert.equal(loopReturnStudy(parent, "duct").target, "");
  for (const u of [0, 0.5, 1]) {
    assert.equal(loopPickup(u, 0), tintAt(loopSource(u)));
    assert.ok(loopPickup(u, 0) < loopPickup(u, 0.5));
    assert.ok(loopPickup(u, 0.5) < loopPickup(u, 1));
  }
  assert.deepEqual(
    [0, 0.2, 0.34, 0.54, 0.9].map((v) => recoveryStage(loopPhase(v))),
    ["In tubule", "At wall", "In tissue", "In plasma", "Up vessel"],
  );
  const room = loopReturnScene();
  function draw(t: number, opening = 1, target = "") {
    room.update(f, 0, 0, target, opening, loopPhase(t));
    room.group.updateMatrixWorld(true);
    const cells = room.group.children.find((c) => c.name === "cells") as T.InstancedMesh;
    return Array.from({ length: cells.count }, (_, i) => {
      const m = new T.Matrix4();
      cells.getMatrixAt(i, m);
      return new T.Vector3().setFromMatrixPosition(m);
    });
  }
  const hit = (x: number, y = 0) =>
    room.pick(new T.Raycaster(new T.Vector3(x, y, 80), new T.Vector3(0, 0, -1)));
  const left = draw(0.34);
  assert.equal(hit(13), "tubule");
  assert.equal(hit(0.5), "tissue");
  for (const p of left.filter((p) => Math.abs(p.y) < 29)) assert.equal(hit(p.x, p.y), "cells");
  assert.deepEqual(draw(0.34, 1, "tissue"), left);
  const right = draw(0.54);
  for (const [i, p] of left.entries()) {
    assert.ok(p.x < 0 && right[i].x < 0);
    if (p.y < 27) assert.ok(right[i].y > p.y);
  }
  draw(0.34, 0);
  assert.equal(hit(-12), "vessel");
  assert.deepEqual(draw(0.34), left);
  room.dispose();
});

test("The filtered band stays in the open tube and reaches the same exchange strips on a backward seek", async () => {
  const { filtrateStage, tintAt, filtratePosition, loopFraction, loopPhase } =
    await import("../../app/body/filtrate");
  const { readView, viewLink } = await import("../../app/body/viewLink");
  await prepareGlomerulus();
  const room = nephronScene();
  const f = timeline("drink", 600)[48];
  const at = (u: number) => {
    room.update(f, 0.19, 0, "", 1, u);
    room.group.updateMatrixWorld(true);
    return room.follow!.clone();
  };
  const balance = f.gfr - f.reclaimed - f.urine;
  try {
    assert.ok(Math.abs(balance) < 1e-7);
    for (let i = 0; i <= 100; i++) {
      const u = i / 100,
        p = filtratePosition(u);
      assert.ok(Math.abs(u - tintAt(p.t, p.duct)) < 1e-6);
    }
    const lumen = room.group.children.filter(
      (m): m is T.Mesh =>
        m instanceof T.Mesh &&
        m.geometry instanceof T.TubeGeometry &&
        m.geometry.hasAttribute("wash") &&
        !m.userData.exchange,
    );
    const fields = room.group.children.filter(
      (m): m is T.Mesh => m.name === "recovery" && m instanceof T.Mesh,
    );
    assert.equal(lumen.length, 5);
    assert.equal(fields.length, 5);
    // The lining uses a second copy of the tracer coordinate so the
    // same pulse can reach its cut face before the adjacent tissue.
    const lining = room.group.children.filter(
      (m): m is T.Mesh => m instanceof T.Mesh && m.geometry.hasAttribute("layer"),
    );
    assert.deepEqual(
      lining.map((m) => m.name),
      ["descending", "ascending"],
    );
    const down = lining[0].geometry,
      up = lining[1].geometry;
    for (const opening of [0, 0.39, 0.82, 1]) {
      room.update(f, 0, 0, "", opening, 0.31);
      for (const g of [down, up]) {
        const wash = g.getAttribute("wash"),
          layer = g.getAttribute("layer");
        const inside = g.getAttribute("position");
        assert.ok(inside.array.every(Number.isFinite));
        assert.ok(layer.array.every(Number.isFinite));
        assert.equal(layer.getX(0), 0);
        assert.ok(layer.array.includes(1));
        const stream = lumen
          .find((m) => m.name === (g === down ? "descending" : "ascending"))!
          .geometry.getAttribute("wash");
        assert.ok(Math.abs(wash.getX(0) - stream.getX(0)) < 1e-6);
        assert.ok(Math.abs(wash.getX(wash.count - 1) - stream.getX(stream.count - 1)) < 1e-6);
      }
      // No unfilled slivers between the two coils and the hairpin.
      const streams = lumen.filter((o) => o.name !== "duct");
      for (let i = 1; i < streams.length; i++) {
        const a = streams[i - 1].geometry as T.TubeGeometry,
          b = streams[i].geometry as T.TubeGeometry;
        const m = a.parameters.radialSegments + 1;
        const before = a.attributes.position,
          after = b.attributes.position;
        for (let j = 0; j < m; j++) {
          const x = new T.Vector3().fromBufferAttribute(before, before.count - m + j);
          const y = new T.Vector3().fromBufferAttribute(after, j);
          assert.ok(x.distanceTo(y) < 1e-5, "continuous fluid across " + streams[i].name);
        }
      }
      // The lining stays thin through the turn, then thickens.
      const wall = up.getAttribute("layer");
      assert.equal(wall.getY(0), 1);
      assert.equal(wall.getY(wall.count - 1), 0);
      const start = up.getAttribute("position"),
        end = down.getAttribute("position");
      const d = new T.Vector3().fromBufferAttribute(start, 0);
      assert.ok(d.distanceTo(new T.Vector3().fromBufferAttribute(end, end.count - 1)) < 1e-5);
    }
    room.group.userData.zone = "tracking";
    at(0.31);
    assert.equal(room.group.getObjectByName("interstitium")!.visible, true);
    room.group.userData.zone = "";
    at(0.31);

    for (const [t, segment, label] of [
      [0.08, "proximal", "First coil"],
      [0.31, "descending", "Down the loop"],
      [0.39, "ascending", "Up the loop"],
      [0.59, "distal", "Last coil"],
      [0.89, "duct", "Collecting duct"],
    ] as const) {
      const center = at(t);
      assert.equal(filtrateStage(t), label);
      const g = lumen.find((o) => o.name === segment)!.geometry;
      const u = g.getAttribute("wash"),
        v = g.getAttribute("position");
      let best = Infinity;
      for (let j = 0; j < u.count; j++)
        if (Math.abs(t - u.getX(j)) < 0.008)
          best = Math.min(best, center.distanceTo(new T.Vector3().fromBufferAttribute(v, j)));
      if (segment === "duct") {
        // Compare the followed point with the centre of the stained
        // section. Distance to a single vertex also includes lumen radius.
        const n = (g as T.TubeGeometry).parameters.radialSegments;
        let i = 0;
        for (let j = n + 1; j < u.count; j += n + 1)
          if (Math.abs(t - u.getX(j)) < Math.abs(t - u.getX(i))) i = j;
        const axis = new T.Vector3()
          .fromBufferAttribute(v, i)
          .lerp(new T.Vector3().fromBufferAttribute(v, i + n / 2), 0.5);
        assert.ok(center.distanceTo(axis) < 0.32);
        assert.ok(best > 4 && best < 6.6);
      } else assert.ok(best < 6, segment);
      at(0.98);
      assert.deepEqual(at(t), center);
    }
    const spans = fields.map((m) =>
      Array.from(m.geometry.getAttribute("wash").array).map((x) => filtrateStage(x)),
    );
    assert.ok(
      spans.every((row) => row.every((k) => ["First coil", "Down the loop", "Collecting duct"].includes(k))),
    );
    const salt = room.group.children.filter(
      (m): m is T.Mesh => m instanceof T.Mesh && m.userData.exchange === "salt",
    );
    assert.equal(salt.length, 1);
    assert.equal(salt[0].name, "ascending");
    const out = salt[0].geometry.getAttribute("wash");
    for (let i = 0; i < out.count; i++) {
      assert.equal(filtrateStage(out.getX(i)), "Up the loop");
      assert.ok(filtratePosition(out.getX(i)).t * 29 >= 16);
    }
    for (let i = 0; i <= 100; i++) {
      const fraction = i / 100;
      assert.ok(Math.abs(loopFraction(loopPhase(fraction)) - fraction) < 1e-6);
    }
    const bed = room.group.getObjectByName("interstitium")!;
    assert.equal(bed.visible, false);
    room.group.userData.zone = "henle";
    const descent = at(0.31);
    assert.ok(bed.visible);
    assert.equal(
      room.pick(new T.Raycaster(new T.Vector3(-3, -29, 90), new T.Vector3(0, 0, -1))),
      "interstitium",
    );
    const ribbon = fields.find((m) => m.userData.limb === "descending")!;
    // At the transfer patch the red cells must be on the way back up.
    // Match the moving cell nearest the middle of the actual outer edge.
    const wall = ribbon.geometry.getAttribute("position");
    const across = ribbon.geometry.getAttribute("uv");
    const edge = Array.from({ length: wall.count }, (_, i) => i).filter((i) => across.getX(i) > 0.999);
    const mid = edge[Math.floor(edge.length / 2)];
    const contact = new T.Vector3().fromBufferAttribute(wall, mid);
    const receives = room.group.children.filter(
      (m): m is T.Mesh => m instanceof T.Mesh && m.geometry.hasAttribute("returnTime"),
    );
    assert.equal(receives.length, 2);
    for (const m of receives) {
      const v = m.geometry.getAttribute("position"),
        stamp = m.geometry.getAttribute("returnTime");
      let nearest = Infinity,
        arrival = 0;
      for (let i = 0; i < v.count; i++)
        if (stamp.getY(i) > 0.9) {
          const d = new T.Vector3().fromBufferAttribute(v, i).distanceTo(contact);
          if (d < nearest) {
            nearest = d;
            arrival = stamp.getX(i);
          }
        }
      assert.ok(nearest < 2);
      const from = ribbon.geometry.getAttribute("wash").getX(mid);
      assert.ok(arrival - from > 0.07 && arrival - from < 0.09);
    }
    at(0.38);
    const cellPosition = (m: T.InstancedMesh, i: number) => {
      const matrix = new T.Matrix4();
      m.getMatrixAt(i, matrix);
      return new T.Vector3().setFromMatrixPosition(matrix);
    };
    const red = room.group.children.filter(
      (m): m is T.InstancedMesh => m instanceof T.InstancedMesh && m.name === "blood",
    );
    const [closest] = red
      .flatMap((m) => Array.from({ length: m.count }, (_, i) => ({ m, i, p: cellPosition(m, i) })))
      .sort((a, b) => a.p.distanceToSquared(contact) - b.p.distanceToSquared(contact));
    assert.ok(closest.p.distanceTo(contact) < 4);
    at(0.381);
    assert.ok(cellPosition(closest.m, closest.i).y > closest.p.y);
    at(0.38);
    assert.deepEqual(cellPosition(closest.m, closest.i), closest.p);
    room.update(f, 0, 0, "descending", 1, 0.31);
    assert.ok((ribbon.material as T.Material).opacity > 0.89);
    assert.ok((salt[0].material as T.Material).opacity < 0.2);
    room.update(f, 0, 0, "ascending", 1, 0.46);
    assert.ok((ribbon.material as T.Material).opacity < 0.2);
    assert.ok((salt[0].material as T.Material).opacity > 0.89);
    room.group.userData.zone = "";
    assert.deepEqual(at(0.31), descent);
    assert.equal(bed.visible, false);
    const start = at(0.77999),
      mouth = at(0.78);
    assert.ok(start.distanceTo(mouth) < 1.3);
    const saved = readView(new URLSearchParams("still=1&filterAt=.31&jetAt=.75"))!;
    assert.deepEqual(readView(new URL(viewLink("http://localhost/body/", saved)).searchParams), saved);
  } finally {
    room.dispose();
  }
});
test("Opening a surface holds its selection through a branch, a tissue sample, and a return", () => {
  for (const [organ, exterior, target, layer] of [
    ["liver", "surface~caudate", "FJ3074", "sinusoids"],
    ["pancreas", "surface~head", "cluster-12", "islet"],
  ] as const) {
    const name = organ === "liver" ? "liver-cut" : "pancreas-cut";
    const panel = address(name, exterior);
    const view = studyFor(organ, panel + "~~wall", "meal")!;
    assert.equal(view.surfaceWall, true);
    assert.equal(view.parent, exterior);
    const link = targetAddress(view, target),
      selected = studyFor(organ, link, "meal")!;
    assert.equal(selected.target, target);
    assert.ok(selected.surfaceWall);
    const deeper = studyFor(organ, address(layer, link), "meal")!;
    assert.equal(deeper.parent, link);
    assert.equal(targetAddress(selected, target), panel + "~~wall");
    assert.ok(!studyFor(organ, panel, "meal")!.surfaceWall);
  }
});

import { villusWindow } from "../../app/body/insideBend";
test("Find a visible villus crossing the surface of this meal or drink in the first bend", () => {
  const scene = bendScene();
  const eye = new T.PerspectiveCamera(passageEye.fov, 1.32, 0.01, 200);
  eye.position.z = passageEye.radius;
  eye.updateMatrixWorld(true);
  const fluid = scene.group
    .getObjectsByProperty("name", "portion")
    .find(
      (x) =>
        x instanceof T.Mesh &&
        !(x instanceof T.InstancedMesh) &&
        x.geometry.attributes.position.count > 10000,
    )!;
  const mixed = timeline("meal", 75, false, null, "mixed"),
    water = timeline("drink", 600);
  const found = new Set<string>();
  try {
    for (const [f, t, id] of [
      [mixed[48], 1, "meal"],
      [mixed[26], 1, "meal"],
      [water[24], 1, "drink"],
      [mixed[48], 0.68, "meal"],
    ] as const) {
      const study = studyFor("gut", "bend~cutaway", id, true)!;
      function draw(target = "") {
        scene.update(f, 0, 0, target, 1, t * portionSeconds, false, {
          ...study,
          lumen: true,
          followPortion: true,
        });
        scene.group.updateMatrixWorld(true);
      }
      draw();
      const projected = new T.Vector2(NaN, NaN);
      const key = scene.atLiquid!(eye, projected)!;
      assert.ok(Math.abs(projected.x) < 1 && Math.abs(projected.y) < 1);
      const touch = new T.Raycaster();
      touch.setFromCamera(projected, eye);
      assert.equal(scene.pick(touch), key, "The on-screen mark points to the same leaf before any selection");
      assert.match(key, /^leaf-\d+$/);
      found.add(key);
      draw(key);
      const lens = villusWindow(scene.group, eye)!;
      const leaf = scene.group.getObjectByName("selected-villus")!;
      assert.ok(
        leaf.visible && lens.center.distanceTo(leaf.localToWorld(new T.Vector3(0.08, 0, 0.54))) < 1e-5,
      );
      const root = leaf.localToWorld(new T.Vector3()),
        tip = leaf.localToWorld(new T.Vector3(0.14, 0, 0.84));
      const edge = new T.Raycaster(root, tip.clone().sub(root).normalize(), 0, root.distanceTo(tip));
      assert.ok(edge.intersectObject(fluid, false).length, "the liquid intersects the exposed projection");
      const view = new T.Raycaster(eye.position, tip.sub(eye.position).normalize());
      assert.equal(scene.pick(view), key, "a pointer reaches the same visible leaf");
    }
    assert.ok(found.size >= 3);
    scene.update(mixed[0], 0, 0, "", 0.6, 0);
    assert.equal(scene.atLiquid!(eye), undefined);
    assert.equal(villusWindow(scene.group, eye), undefined);
  } finally {
    scene.dispose();
  }
});

test("The intake film connects the same villus to a vessel only when this nutrient is entering", () => {
  const s = bendScene();
  const f = timeline("meal", 75, false, null, "mixed")[48];
  const carbs = timeline("meal", 75)[48];
  const drink = timeline("drink", 600)[24];
  const display = (part: string, frame: typeof f, t: number) => {
    const id = frame === drink ? "drink" : "meal";
    const site = frame === drink ? "leaf-27469" : "leaf-27321";
    const d = studyFor("gut", address("bend", "antrum~cutaway", site + part) + "~open", id, frame === f)!;
    s.update(frame, 0, 0, d.target, 1, portionSeconds, false, {
      ...d,
      followPortion: true,
      lumen: true,
      tipPhase: t,
    });
    s.group.updateMatrixWorld(true);
    const film = s.group.getObjectByName("lining-contact")!;
    return film.parent!.visible ? film.userData.material : null;
  };
  try {
    assert.equal(display("", f, 0.31), "glucose");
    const entrance = s.follow!.clone();
    assert.equal(display("-lymph", f, 0.31), "fat");
    assert.ok(entrance.distanceTo(s.follow!) < 1e-6);
    assert.equal(display("-lymph", f, 0.8), "fat");
    const fat = s.follow!.clone();
    assert.equal(display("-blood", f, 0.8), "glucose");
    assert.ok(fat.distanceTo(s.follow!) > 0.16);
    assert.equal(display("-goblet", f, 0.2), null);
    assert.equal(display("-lymph", carbs, 0.1), null);
    assert.equal(display("-blood", carbs, 0.1), "glucose");
    assert.equal(display("-blood", drink, 0.2), "water");
    assert.equal(display("-lymph", drink, 0.2), null);
    assert.equal(display("", { ...f, fatUptake: 0, proteinUptake: 0, absorption: 0 }, 0.1), null);
  } finally {
    s.dispose();
  }
});

test("Named lung neighbours preserve the bronchus across both trees and leave an unmatched segment open", async () => {
  const { branches } = await import("../../app/body/bronchialRoutes");
  const { companion, supplyTo, fromBronchus, seePair, breathDuringBeat } =
    await import("../../app/body/lungNeighbours");
  const { namedVessels } = await import("../../app/body/pulmonaryBranches");
  const paired = namedVessels.filter((b) => companion(b.id));
  assert.equal(paired.length, 29);
  for (const b of paired) {
    const air = companion(b.id)!;
    assert.equal(air.lobe.startsWith("Left"), b.group === "leftA");
    assert.equal(b.group.endsWith("A"), true);
    for (const id of b.parts) assert.equal(companion(id), air);
  }
  for (const { id } of branches) {
    const vessel = supplyTo(id);
    if (id === "FJ2456") {
      assert.equal(vessel, "");
      continue;
    }
    const view = "activity~" + id + "~wall";
    assert.equal(companion(vessel)?.id, id);
    const d = studyFor("heart", seePair(view, id), "run")!;
    assert.ok(fromBronchus(d.parent));
    assert.equal(d.parent, view);
    assert.equal(d.airPair?.id, id);
    assert.equal(d.target, vessel);
    const main = studyFor("heart", address("lung-loop", view, vessel) + "~main", "run")!;
    assert.equal(main.airPair?.picked, companion(vessel)?.main);
  }
  assert.equal(companion("FJ2934"), undefined);
  assert.equal(companion("FJ2973"), undefined);
  assert.equal(companion("FJ3009")?.id, "FJ2457");
  assert.equal(companion("FJ2897")?.id, "FJ2441");
  assert.equal(breathDuringBeat(4, 15, 75), 0.2);
  assert.equal(breathDuringBeat(24, 23, 138), 1);
});

test("The coarse edge sheds the outgoing flake before their paths diverge", () => {
  const s = gastricVista(),
    frames = timeline("meal", 75, false, null, "mixed");
  const d = studyFor("stomach", "antrum~antrum!cutaway~~below", "meal", true)!;
  const piece = s.group.getObjectByName("returning") as T.InstancedMesh;
  const flake = s.group.getObjectByName("flake") as T.Mesh;
  const grains: T.InstancedMesh[] = [];
  s.group.traverse((o) => {
    if (o.name === "returning" && o !== piece && o instanceof T.InstancedMesh) grains.push(o);
  });
  const point = new T.Vector3(),
    matrix = new T.Matrix4(),
    previous = new T.Vector3();
  function at(minute: number, t: number) {
    s.update(frames[minute], 0, 0, "", 0.72, squeezeSeconds * t, false, d);
    piece.getMatrixAt(0, matrix);
    return point.setFromMatrixPosition(matrix).distanceTo(flake.position);
  }
  try {
    assert.equal(grains.length, 1);
    for (const m of [10, 48, 120]) {
      const joined = at(m, 0.07);
      assert.ok(flake.visible && grains[0].visible);
      assert.ok(joined < matrix.getMaxScaleOnAxis() + 0.55);
      assert.ok(at(m, 0.22) > joined + 1.3);
      assert.ok(at(m, 0.39) > 6.8);
      for (let i = 0; i <= 68; i++) {
        at(m, i / 100);
        if (i) assert.ok(previous.distanceTo(flake.position) < 1.25);
        previous.copy(flake.position);
      }
      assert.ok(!grains[0].visible);
      assert.ok(Math.abs(flake.position.z) < 1e-5);
    }
    at(48, 0.17);
    assert.ok(grains[0].visible);
    at(0, 0.17);
    assert.ok(!grains[0].visible && !flake.visible);
    at(240, 0.17);
    assert.ok(!grains[0].visible);
  } finally {
    s.dispose();
  }
});

test("A suspended wake belongs to the actual tear and disappears out of the meal", () => {
  const scene = gastricVista(),
    meal = timeline("meal", 75, false, null, "mixed");
  const near = studyFor("stomach", "antrum~antrum!cutaway~~crust", "meal", true)!;
  const free = studyFor("stomach", variant(near, "below", ""), "meal", true)!;
  const above = studyFor("stomach", "antrum~cutaway", "meal", true)!;
  const grains = scene.group.getObjectByName("suspension") as T.InstancedMesh;
  const flake = scene.group.getObjectByName("flake") as T.Mesh;
  const piece = scene.group.getObjectByName("returning") as T.InstancedMesh;
  const uniforms = (name: string) => {
    const m = (scene.group.getObjectByName(name) as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>)
      .material;
    const shader = {
      uniforms: {} as Record<string, T.IUniform>,
      vertexShader: T.ShaderLib.standard.vertexShader,
      fragmentShader: T.ShaderLib.standard.fragmentShader,
    };
    m.onBeforeCompile(shader as Parameters<typeof m.onBeforeCompile>[0], {} as T.WebGLRenderer);
    return shader.uniforms;
  };
  const { mealHaze, mealFrame, tornFrom, tornTo } = uniforms("flake");
  const start = tornFrom.value as T.Vector4,
    end = tornTo.value as T.Vector4;
  const at = (t: number, study = near, depth = 0.72, f = meal[48]) => {
    scene.update(f, 0, 0, study.target, depth, squeezeSeconds * t, false, study);
    assert.ok(grains.count <= grains.instanceMatrix.count);
    return grains.instanceMatrix.array.slice(0, grains.count * 16);
  };
  try {
    for (const name of ["returning", "suspension", "wall", "lining", "gate"])
      assert.equal(uniforms(name).mealHaze.value, mealHaze.value);
    const joined = at(0.06);
    const gap = () => Math.hypot(start.x - end.x, start.y - end.y, start.z - end.z);
    const joinedDistance = gap();
    assert.ok(joinedDistance < 0.7);
    assert.equal(start.w, 0);
    const wake = at(0.23);
    assert.ok(start.w > 0.9 && wake.length > joined.length + 75 * 16);
    const a = start.clone(),
      b = end.clone(),
      matrix = new T.Matrix4();
    piece.getMatrixAt(0, matrix);
    const fixedA = new T.Vector3(a.x, a.y, a.z).applyMatrix4(matrix.clone().invert());
    const fixedB = new T.Vector3(b.x, b.y, b.z).applyMatrix4(flake.matrix.clone().invert());
    assert.ok(fixedA.length() < 1.1 && fixedB.length() < 1);
    assert.ok(gap() > joinedDistance + 2);
    for (const [m, local] of [
      [piece, fixedA],
      [flake, fixedB],
    ] as const) {
      const pos = m.geometry.getAttribute("position"),
        p = new T.Vector3();
      let distance = Infinity;
      for (let j = 0; j < pos.count; j++)
        distance = Math.min(distance, p.fromBufferAttribute(pos, j).distanceTo(local));
      assert.ok(distance < 1e-5, "Each end of the tear rests on the moving mesh");
    }
    assert.ok(
      new T.Vector3(0, 0, 1)
        .applyMatrix4(scene.group.matrix)
        .applyMatrix4(mealFrame.value)
        .distanceTo(new T.Vector3(0, 0, 1)) < 1e-6,
    );
    at(0.29);
    piece.getMatrixAt(0, matrix);
    assert.ok(fixedA.applyMatrix4(matrix).distanceTo(new T.Vector3(start.x, start.y, start.z)) < 1e-5);
    assert.ok(fixedB.applyMatrix4(flake.matrix).distanceTo(new T.Vector3(end.x, end.y, end.z)) < 1e-5);
    at(0.68);
    assert.equal(start.w, 0);
    at(0.23, free, 0);
    assert.equal(mealHaze.value.x, 0);
    at(0.23, free, 1);
    assert.ok(mealHaze.value.x > 0.9);
    at(0.23, near, 0.72, meal[0]);
    assert.equal(start.w, 0);
    at(0.23, near, 0.72, timeline("drink", 600)[12]);
    assert.equal(mealHaze.value.x, 0);
    at(0.23, above);
    assert.equal(mealHaze.value.x, 0);
    assert.ok(!grains.visible);
    assert.deepEqual(at(0.23), wake);
    assert.deepEqual(start, a);
    assert.deepEqual(end, b);
  } finally {
    scene.dispose();
  }
});
test("Following the crust moves only the eye and keeps it in the meal through a passing wave", () => {
  const scene = gastricVista(),
    frames = timeline("meal", 75, false, null, "mixed");
  const d = studyFor("stomach", "antrum~antrum!cutaway~~crust", "meal", true)!;
  const site = studyFor("stomach", targetAddress(d, "returning"), "meal", true)!;
  const wide = studyFor("stomach", variant(site, "below", site.target), "meal", true)!;
  assert.ok(site.followCrust && site.submerged && wide.submerged && !wide.followCrust);
  assert.equal(site.parent, wide.parent);
  const eye = new T.Vector3(0, 0, 0.23),
    matrix = new T.Matrix4(),
    aim = new T.Vector3();
  const piece = scene.group.getObjectByName("returning") as T.InstancedMesh;
  const update = (minute: number, cut: number, phase: number, study: typeof d) => {
    scene.update(frames[minute], 0, 0, study.target, cut, squeezeSeconds * phase, false, study);
    scene.group.updateMatrixWorld(true);
    piece.getMatrixAt(0, matrix);
    aim.setFromMatrixPosition(matrix).applyMatrix4(piece.matrixWorld);
  };
  try {
    for (const minute of [48, 120, 240])
      for (const cut of [0, 0.72, 1])
        for (const phase of [0.08, 0.22, 0.63, 0.66, 0.68, 0.77, 0.92]) {
          update(minute, cut, phase, d);
          assert.equal(
            scene.pick(new T.Raycaster(eye, aim.sub(eye).normalize())),
            "returning",
            [minute, cut, phase].join("/"),
          );
        }
    update(48, 0.72, 0.14, d);
    const frame = scene.group.matrix.clone(),
      local = matrix.clone();
    update(48, 0.72, 0.14, site);
    assert.ok(scene.group.matrix.equals(frame));
    update(48, 0.72, 0.14, wide);
    assert.ok(!scene.group.matrix.equals(frame));
    assert.ok(local.equals(matrix));
    update(48, 0.72, 0.14, site);
    assert.ok(scene.group.matrix.equals(frame));
  } finally {
    scene.dispose();
  }
});

test("A wet flake loses its edge in the bend and rewinds to the same rim and detached crumbs", () => {
  const s = bendScene(),
    meals = timeline("meal", 75, false, null, "mixed");
  const view = studyFor("gut", "bend~antrum!cutaway~flake", "meal", true)!;
  const core = s.group.getObjectByName("flake") as T.Mesh;
  const loose = s.group.children.find(
    (m) => m.name === "flake" && m instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  function advance(p: number, f = meals[48], lumen = true) {
    s.update(f, 0, 0, "flake", 1, p * portionSeconds, false, { ...view, lumen, followPortion: true });
    s.group.updateMatrixWorld(true);
    return [...core.geometry.getAttribute("position").array];
  }
  function rim() {
    return [...loose.instanceMatrix.array.slice(0, loose.count * 16)];
  }
  try {
    const gate = advance(releasePhase / endPhase);
    assert.ok(core.visible && !loose.visible);
    const sample = advance(0.56),
      grains = rim();
    assert.ok(loose.visible && loose.count > 0);
    assert.notDeepEqual(sample, gate);
    const m = new T.Matrix4();
    loose.getMatrixAt(0, m);
    const point = new T.Vector3().setFromMatrixPosition(m);
    assert.ok(point.distanceTo(core.position) > 2.4);
    point.applyMatrix4(loose.matrixWorld);
    const eye = new T.Vector3(0, 0, 0.23);
    assert.equal(s.pick(new T.Raycaster(eye, point.sub(eye).normalize())), "flake");
    assert.deepEqual(advance(0.56, meals[48], false), sample);
    const end = advance(1);
    const size = (v: number[]) => v.reduce((s, x) => s + x * x, 0);
    assert.ok(size(end) < 0.8 * size(gate));
    assert.deepEqual(advance(0.56), sample);
    assert.deepEqual(rim(), grains);
    assert.deepEqual(advance(releasePhase / endPhase), gate);
    assert.ok(!loose.visible);
    advance(0.62);
    advance(0.62, meals[0]);
    assert.ok(!loose.visible && !core.visible);
    advance(0.62);
    advance(0.62, timeline("drink", 600)[48]);
    assert.ok(!loose.visible && !core.visible);
  } finally {
    s.dispose();
  }
});

import { wallSeat } from "../../app/body/insideBend";

test("A wet villus keeps the chosen meal material even when only other nutrients cross", async () => {
  const { mealSample, tipCrossings, uptakeKinds } = await import("../../app/body/absorptionStudy");
  const { rateLabel } = await import("../../app/body/model");
  const meal = timeline("meal", 75, false, null, "mixed");
  for (const view of [
    "bend~antrum!cutaway~leaf-27321",
    "bend~antrum!cutaway~leaf-27321~open",
    "tunnel~passage~villus-5680",
    "villus~passage",
  ]) {
    const d = studyFor("gut", view, "meal", true)!;
    for (const [nutrient, kind] of [
      ["Carbs", "glucose"],
      ["Protein", "amino"],
      ["Fat", "fat"],
    ] as const) {
      d.mealSample = mealSample(d, nutrient);
      assert.deepEqual(tipCrossings(meal[48], d), [kind]);
      const key = uptakeKinds[kind].metric;
      assert.deepEqual(tipCrossings(meal[0], d), []);
      assert.deepEqual(tipCrossings({ ...meal[48], [key]: 0 }, d), []);
      assert.equal(rateLabel(meal[0], key), "0.00");
    }
  }
  const at = "bend~antrum!cutaway~leaf-27321-";
  const blood = studyFor("gut", at + "blood", "meal", true)!;
  assert.equal(mealSample(blood, "Protein"), "amino");
  assert.equal(mealSample(blood, "Fat"), "glucose");
  assert.equal(mealSample(studyFor("gut", at + "lymph", "meal", true)!, "Carbs"), "fat");
  assert.equal(rateLabel(meal[1], "proteinUptake"), "<0.01");
  assert.equal(rateLabel(meal[48], "proteinUptake"), "0.10");
});

test("Blood and lymph at one wet villus lead to the corresponding whole-intestine reading", () => {
  const at = "bend~antrum!cutaway~leaf-27321-";
  const lymph = studyFor("gut", at + "lymph", "meal", true)!;
  const blood = studyFor("gut", at + "blood", "meal", true)!;
  const f = timeline("meal", 75, false, null, "mixed")[48];
  assert.equal(siteTrace(lymph), "fatUptake");
  assert.equal(lymph.metrics[0], "fatUptake");
  assert.match(lymph.reading(f), /food fat enters lymph/);
  assert.equal(siteTrace(blood), "absorption");
  const crossing = studyFor(
    "gut",
    "bend~bend!antrum%21cutaway!leaf-27321-lymph!open~leaf-27321~fat-1000000",
    "meal",
    true,
  )!;
  assert.equal(crossing.transfer, "fat");
  assert.equal(siteTrace(crossing), "fatUptake");
  const drink = studyFor("gut", at + "blood", "drink", false)!;
  assert.equal(siteTrace(drink), "waterUptake");
});

test("A wet edge offers an explicit crossing back to the same villus and portion", async () => {
  const { wetEdgePoint } = await import("../../app/body/WetEdge");
  const at = "bend~antrum!cutaway~leaf-27321";
  const origin = studyFor("gut", at, "meal", true)!;
  const route = bendCrossing(origin, "amino", 0.991234, "edge");
  const replay = studyFor("gut", route, "meal", true)!;
  assert.equal(replay.transfer, "amino");
  assert.equal(replay.wetOrigin, at);
  assert.equal(replay.portionPhase, 0.991234);
  const alternate = studyFor("gut", bendCrossing(replay, "fat"), "meal", true)!;
  assert.equal(alternate.wetOrigin, at);
  assert.equal(alternate.portionPhase, 0.991234);
  assert.equal(studyFor("gut", bendCrossing(origin, "amino"), "meal", true)?.wetOrigin, undefined);
  assert.equal(studyFor("gut", route.replace("27321!edge", "27908!edge"), "meal", true)?.transfer, undefined);
  const s = bendScene(),
    frame = timeline("meal", 75, false, null, "mixed")[48];
  const pin = s.group.getObjectByName("selected-villus") as T.Mesh;
  const eye = new T.PerspectiveCamera(passageEye.fov, 0.62, 0.01, 200);
  eye.position.z = passageEye.radius;
  eye.updateMatrixWorld(true);
  try {
    function show(phase: number) {
      s.update(frame, 0, 0, origin.target, 0, portionSeconds * phase, false, {
        ...origin,
        followPortion: true,
        lumen: true,
        wallSeat: 27321,
      });
      s.group.updateMatrixWorld(true);
      return wetEdgePoint(s.group, eye);
    }
    const mark = show(1)!;
    assert.ok(mark);
    const ray = new T.Raycaster();
    ray.setFromCamera(new T.Vector2(mark.x, mark.y), eye);
    const hit = ray.intersectObject(pin, false)[0];
    const gap = pin.geometry.getAttribute("clearance");
    const { a, b, c } = hit.face!;
    const point = (k: number) =>
      new T.Vector3().fromBufferAttribute(pin.geometry.getAttribute("position"), k);
    const weights = T.Triangle.getBarycoord(
      pin.worldToLocal(hit.point.clone()),
      point(a),
      point(b),
      point(c),
      new T.Vector3(),
    );
    const actual = gap.getX(a) * weights.x + gap.getX(b) * weights.y + gap.getX(c) * weights.z;
    assert.ok(Math.abs(actual) < 1e-4, "the projected point is on the zero-clearance contour");
    assert.equal(show(0.58), undefined, "above the wave, there is no liquid edge");
    assert.ok(show(1)!.distanceTo(mark) < 1e-6);
    eye.rotateY(Math.PI);
    eye.updateMatrixWorld(true);
    assert.equal(wetEdgePoint(s.group, eye), undefined, "the contact is behind the camera");
  } finally {
    s.dispose();
  }
});

test("A crumb by the lens leaves the villus and its liquid edge reachable", () => {
  const s = bendScene(),
    f = timeline("meal", 75)[24];
  const key = "leaf-27908",
    view = studyFor("gut", "bend~cutaway!cutaway!bite-7!pool~" + key, "meal", true)!;
  const camera = new T.PerspectiveCamera(passageEye.fov, 0.62, 0.01, 200);
  camera.position.z = passageEye.radius;
  camera.updateMatrixWorld(true);
  const ray = new T.Raycaster();
  try {
    s.update(f, 0, 0, key, 0, portionSeconds, false, {
      ...view,
      followPortion: true,
      lumen: true,
      wallSeat: 27908,
    });
    s.group.updateMatrixWorld(true);
    const villus = s.group.getObjectByName("selected-villus") as T.Mesh;
    const grain = s.group
      .getObjectsByProperty("name", "portion")
      .find((m) => m instanceof T.InstancedMesh && m.visible) as T.InstancedMesh;
    assert.equal(s.group.userData.contact, "edge");
    ray.setFromCamera(new T.Vector2(0.36, -0.1), camera);
    assert.ok(ray.intersectObject(grain, false)[0].distance < ray.intersectObject(villus, false)[0].distance);
    assert.equal(s.pick(ray), key);
    ray.setFromCamera(new T.Vector2(0.7, -0.17), camera);
    assert.equal(s.pick(ray), "portion", "the liquid beside the tissue is still selectable");
    for (const { geometry } of [
      villus,
      ...s.group
        .getObjectsByProperty("name", "folds")
        .filter((m): m is T.InstancedMesh => m instanceof T.InstancedMesh),
    ]) {
      const { position, normal, uv } = geometry.attributes;
      const end = position.count - 1;
      for (let i = 0, start = 0; i <= end; i++) {
        const n = new T.Vector3().fromBufferAttribute(normal, i);
        assert.ok(Math.abs(1 - n.length()) < 1e-4);
        if (uv.getY(i) === 0) start = i;
        if (uv.getY(i) === 1)
          assert.ok(
            n.distanceTo(new T.Vector3().fromBufferAttribute(normal, start)) < 1e-5,
            "no crease along the wrapped edge",
          );
        if (uv.getX(i) === 1)
          assert.ok(
            new T.Vector3()
              .fromBufferAttribute(position, i)
              .distanceTo(new T.Vector3().fromBufferAttribute(position, end)) < 1e-6,
            "no hole at the tip",
          );
      }
    }
  } finally {
    s.dispose();
  }
});

test("Staying at the wall keeps a moving villus in place while the wash advances, recedes and rewinds", () => {
  const s = bendScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const view = studyFor("gut", "bend~antrum!cutaway~leaf-27321", "meal", true)!;
  const pin = s.group.getObjectByName("selected-villus") as T.Mesh;
  const seat = wallSeat("beside-leaf-27321");
  assert.equal(seat, 27321);
  assert.equal(wallSeat("beside-leaf-99999"), undefined);
  const at = (p: number, key = "leaf-27321", observer: number | undefined = seat, frame = f) => {
    s.update(frame, 0, 0, key, 1, p * portionSeconds, false, {
      ...view,
      followPortion: true,
      lumen: true,
      wallSeat: observer,
    });
    s.group.updateMatrixWorld(true);
    assert.ok(pin.visible);
    return s.group.userData.contact;
  };
  try {
    const flow = s.group.getObjectByName("portion") as T.Mesh;
    const original = flow.geometry.index!.array.slice();
    assert.equal(at(1), "edge");
    const film = pin.parent!.children.find((m) => m.userData.wallFilm) as T.Mesh;
    assert.ok(film.visible);
    assert.equal(film.material, flow.material);
    assert.notDeepEqual(flow.geometry.index!.array, original);
    const stream = flow.geometry.getAttribute("position");
    const uv = film.geometry.getAttribute("uv"),
      pts = film.geometry.getAttribute("position");
    const snapshot = pts.array.slice();
    // Every outer vertex lies on an original stream edge, including
    // the two places where the UV coordinates cross zero.
    const rowCount = bendGrid.along + 2 * bendGrid.extension;
    const stride = stream.count / (rowCount + 1);
    const anchor = uv.getX(0),
      end = uv.getX(uv.count - 1);
    let maxJoin = 0;
    for (let k = 0; k < pts.count; k++) {
      if (uv.getX(k) !== anchor && uv.getX(k) !== end && Math.abs(uv.getY(k)) !== 0.25) continue;
      const r = uv.getX(k) * rowCount,
        c = ((uv.getY(k) + 1) % 1) * (stride - 1);
      const i = Math.floor(r) * stride + Math.floor(c);
      const read = (n: number) => new T.Vector3().fromBufferAttribute(stream, n);
      const lower = read(i).lerp(read(i + 1), c % 1),
        upper = read(i + stride).lerp(read(i + stride + 1), c % 1);
      maxJoin = Math.max(
        maxJoin,
        lower.lerp(upper, r % 1).distanceTo(new T.Vector3().fromBufferAttribute(pts, k)),
      );
    }
    assert.ok(maxJoin < 0.0002, "The contact mesh joins the stream along all four edges");
    const marks = () => [...pin.geometry.getAttribute("clearance").array];
    const surface = marks();
    assert.ok(Math.min(...surface) < 0 && Math.max(...surface) > 0);
    assert.equal(at(0.58), "above");
    assert.ok(Math.min(...marks()) > 0);
    const cam = pin.parent!.matrix.clone(),
      where = pin.matrix.clone();
    // Same neighbouring projection as the browser tap, at +12% of
    // the canvas height from centre and 37% down from the top.
    const half = Math.tan((passageEye.fov * Math.PI) / 360);
    const ray = new T.Raycaster(
      new T.Vector3(0, 0, passageEye.radius),
      new T.Vector3(0.24 * half, 0.26 * half, -1).normalize(),
    );
    const small = s.pick(
      new T.Raycaster(new T.Vector3(0, 0, passageEye.radius), new T.Vector3(0, 0.38 * half, -1).normalize()),
    );
    assert.equal(small, "leaf-127320");
    at(0.58, small);
    assert.ok(pin.parent!.matrix.equals(cam));
    assert.ok(!pin.matrix.equals(where));
    const nearby = pin.matrix.clone();
    const extra = waveAtWall(127320),
      primary = waveAtWall(27320);
    assert.equal(extra.seat, 127320);
    assert.equal(extra.start, primary.start);
    assert.equal(extra.end, primary.end);
    assert.equal(extra.at(0.58), primary.at(0.58));
    assert.equal(bendIndex("leaf-427320"), undefined);
    at(0.58);
    assert.ok(pin.matrix.equals(where));
    at(0.58, small);
    assert.ok(pin.matrix.equals(nearby));
    at(0.58);
    const next = s.pick(ray);
    assert.equal(next, "leaf-27394");
    at(0.58, next);
    assert.ok(pin.parent!.matrix.equals(cam));
    assert.ok(!pin.matrix.equals(where));
    assert.equal(at(1), "edge");
    assert.deepEqual(marks(), surface);
    assert.deepEqual(pts.array, snapshot);
    const contact = pin.matrixWorld.clone();
    const visibleRay = new T.Raycaster(
      new T.Vector3(0, 0, passageEye.radius),
      new T.Vector3(0.05 * half, 0.08 * half, -1).normalize(),
    );
    assert.equal(s.pick(visibleRay), "blood");
    const core = pin.getObjectByName("villus-core")!;
    const particles = core.children.filter((m): m is T.InstancedMesh => m instanceof T.InstancedMesh);
    const [blood, fat] = particles;
    assert.ok(blood.count > 0 && fat.count > 0);
    const before = blood.instanceMatrix.array.slice(),
      packets = fat.instanceMatrix.array.slice();
    const liquid = stream.array.slice(),
      rim = pts.array.slice();
    s.update(f, 0.4, 0, view.target, 1, portionSeconds, false, {
      ...view,
      lumen: true,
      followPortion: true,
      wallSeat: seat,
      wallFlow: 0.4,
    });
    s.group.updateMatrixWorld(true);
    assert.notDeepEqual(blood.instanceMatrix.array, before);
    assert.notDeepEqual(fat.instanceMatrix.array, packets);
    assert.equal(s.group.userData.contact, "edge");
    assert.deepEqual(stream.array, liquid);
    assert.deepEqual(pts.array, rim);
    assert.deepEqual(marks(), surface);
    assert.ok(pin.matrixWorld.equals(contact));
    assert.equal(at(1), "edge");
    assert.deepEqual(blood.instanceMatrix.array, before);
    assert.deepEqual(fat.instanceMatrix.array, packets);
    s.update(f, 0, 0, view.target, 0, portionSeconds, false, {
      ...view,
      lumen: true,
      followPortion: true,
      wallSeat: seat,
    });
    s.group.updateMatrixWorld(true);
    assert.equal(s.pick(visibleRay), "leaf-27321");
    // The visible tops are the same epithelial and goblet cells as
    // the ones lining this site when its full section is opened.
    const skin = pin.getObjectByName("epithelial layer")!;
    assert.ok(skin.visible);
    for (const goblet of [false, true]) {
      const kind = goblet ? "goblet" : "epithelium";
      const caps = skin.children.find((o) => o.userData.lining === kind) as T.InstancedMesh;
      const cells = liningLayout().filter((cell) => cell.y >= epithelialBase && cell.goblet === goblet);
      assert.ok(caps.count > 0);
      assert.equal(caps.count, cells.length);
      const mid = Math.floor(caps.count / 2),
        pose = new T.Matrix4();
      caps.getMatrixAt(mid, pose);
      assert.ok(pose.elements.every((x, i) => Math.abs(x - cells[mid].pose.elements[i]) < 1e-6));
    }
    assert.ok(pin.matrixWorld.equals(contact));
    assert.deepEqual(marks(), surface);
    assert.equal(at(0.58), "above");
    assert.ok(!skin.visible);
    assert.notDeepEqual(blood.instanceMatrix.array, before);
    at(1);
    assert.ok(pin.matrixWorld.equals(contact));
    assert.deepEqual(blood.instanceMatrix.array, before);
    const drink = timeline("drink", 600)[24];
    assert.equal(at(1, "leaf-27469", 27469, drink), "edge");
    assert.equal(fat.count, 0);
    assert.ok(blood.count > 0);
    assert.equal(at(0.5, "leaf-27469", 27469, drink), "above");
    // A wave can still intersect a buried triangle at the foot.
    assert.equal(at(0.58, "leaf-27469", 27469, drink), "above");
    const xyz = pin.geometry.getAttribute("position");
    assert.ok(marks().every((d, i) => xyz.getZ(i) < epithelialBase || d > 0));
    s.update(f, 0, 0, "leaf-27321", 1, portionSeconds, false, { ...view, lumen: true, followPortion: true });
    assert.equal(s.group.userData.contact, undefined);
    assert.equal(Math.min(...marks()), 1);
    assert.ok(!film.visible);
    assert.deepEqual(flow.geometry.index!.array, original);
  } finally {
    s.dispose();
  }
});

test("The slow wave keeps one portion clock and gives the end of the rise time to play", () => {
  const approach = waveAtWall(27321),
    upstream = waveAtWall(17352);
  assert.ok(upstream.start > 0 && upstream.end < approach.start);
  assert.equal(approach.end, portionSeconds);
  assert.ok(approach.start < portionSeconds * 0.98);
  for (const band of [upstream, approach, waveAtWall(27469)]) {
    const { start, end, at, progress, advance } = band;
    assert.ok(start < end && end <= portionSeconds);
    assert.equal(at(1), end);
    assert.ok(Math.abs(at(0) - start) < 1e-9);
    for (const u of [0, 0.11, 0.56, 0.84, 0.953, 1]) {
      assert.ok(Math.abs(progress(at(u)) - u) < 1e-8);
      assert.ok(Math.abs(advance(at(u), 0) - at(u)) < 1e-8);
    }
    for (const dt of [1 / 120, 1 / 24, 0.115]) {
      let t = start;
      for (let i = 0; i < Math.ceil(5.65 / dt); i++) {
        const next = advance(t, dt);
        assert.ok(next >= t && next <= end);
        t = next;
      }
      assert.equal(t, end);
    }
    assert.ok(at(0.9) - at(0.7) < at(0.3) - at(0.1));
  }
});

test("The split replay holds both pieces at the same phase across frame rates and preserves the stomach parent", () => {
  for (const dt of [1 / 120, 1 / 24, 0.17]) {
    let t = startSplit;
    for (let i = 0; i < Math.ceil(4 / dt); i++) t = advanceSplit(t, dt);
    assert.equal(t, endSplit);
    assert.equal(Math.round((100 * t) / squeezeSeconds), 29);
  }
  for (const parent of ["cutaway", "cutaway~body", "cutaway~cutaway~~inside", "antrum~cutaway"]) {
    const d = studyFor("stomach", "cutaway", "meal", true)!;
    const near = studyFor("stomach", variant({ ...d, kind: "antrum", parent }, "crust", ""), "meal", true)!;
    assert.ok(near.submerged && near.followCrust);
    assert.equal(near.parent, parent);
  }
});

test("Blood shading shares the live samples and leaves section and tissue inspection clear", () => {
  const blood = valveBlood({});
  const c = heartCycle({ heartRate: 138, strokeVolume: 90, map: 98, sympathetic: 0.55 });
  try {
    const field = (name: string) => {
      const sample = blood.group.getObjectByName(name) as T.InstancedMesh;
      const light = sample.getObjectByName("Light in " + name) as T.Mesh<
        T.InstancedBufferGeometry,
        T.ShaderMaterial
      >;
      assert.equal(light.parent, sample);
      assert.equal(light.geometry.getAttribute("samplePose"), sample.instanceMatrix);
      assert.equal(light.material.depthWrite, false);
      return { sample, light };
    };
    const current = field("Ventricular current");
    for (const side of ["lv", "rv"] as const) {
      const inlet = side === "lv" ? "mitral" : "tricuspid";
      const atValve = field("Passing " + inlet);
      for (const phase of [0.06, 0.23, 0.5, 0.775, 0.96]) {
        blood.update(c, phase, side, "");
        assert.equal(atValve.sample.visible && atValve.light.visible, valveSample(c, inlet, phase).show);
        assert.ok(current.light.visible);
        assert.equal(current.light.geometry.instanceCount, current.sample.count);
        blood.update(c, phase, side, inlet);
        assert.equal(current.sample.visible, false);
        assert.equal(atValve.light.visible, false);
      }
    }
    blood.update(c, 0.35, "ra", "");
    assert.ok(field("Atrial current").sample.visible);
    blood.update(c, 0.35, undefined, "", false, undefined, true, 28);
    assert.ok(current.sample.visible);
    assert.equal(current.light.visible, false);
    assert.equal(field("Atrial current").light.visible, false);
  } finally {
    blood.dispose();
  }
});

test("A ventricle still holds moving blood when its two valves are shut", () => {
  const blood = valveBlood({});
  const stream = blood.group.getObjectByName("Ventricular current") as T.InstancedMesh;
  try {
    for (const heartRate of [72, 138, 182]) {
      const c = heartCycle({ heartRate, strokeVolume: 90, map: 98, sympathetic: 0.55 });
      for (const side of ["lv", "rv"] as const) {
        const read = (t: number) => {
          blood.update(c, t, side, "");
          assert.ok(stream.visible);
          return stream.instanceMatrix.array.slice(0, 16 * stream.count);
        };
        const inlet = side === "lv" ? "mitral" : "tricuspid";
        const outlet = side === "lv" ? "aortic" : "pulmonary";
        const min = volumeStop(c, side, false),
          max = volumeStop(c, side, true);
        const full = read(max.phase);
        const left = read(min.phase);
        assert.ok(left.length > 0 && left.length < full.length);
        const cellsPerML = full.length / 16 / max.amount;
        let closed = 0;
        for (let i = 0; i < c.samples; i += 3) {
          const t = i / c.samples;
          const pose = read(t);
          assert.ok(pose.every(Number.isFinite));
          assert.ok(Math.abs(stream.count - c.volume[side][i] * cellsPerML) < 2);
          if (!c.open[inlet][i] && !c.open[outlet][i] && !c.open[inlet][i + 1] && !c.open[outlet][i + 1]) {
            const next = read((i + 1) / c.samples);
            assert.equal(next.length, pose.length);
            assert.notDeepEqual(next, pose);
            assert.deepEqual(read(t), pose);
            closed++;
          }
        }
        assert.ok(closed > 0);
        assert.deepEqual(read(1), read(0));
        assert.deepEqual(read(min.phase), left);
        const held = read(0.5);
        blood.update(c, 0.5, side, "ridges");
        assert.ok(stream.visible);
        assert.deepEqual(stream.instanceMatrix.array.slice(0, 16 * stream.count), held);
        blood.update(c, 0.5, "ra", "");
        assert.equal(stream.visible, false);
      }
    }
  } finally {
    blood.dispose();
  }
});
test("A red-cell pick reads the volume on the current side independently of the valve", () => {
  const blood = valveBlood({}),
    c = heartCycle({ heartRate: 138, strokeVolume: 90, map: 94, sympathetic: 0.6 });
  const stream = blood.group.getObjectByName("Ventricular current") as T.InstancedMesh<
    T.BufferGeometry,
    T.ShaderMaterial
  >;
  try {
    for (const side of ["lv", "rv"] as const) {
      const id = `${side}-blood` as const;
      const track = studyFor("heart", "chambers~~" + id, "run")!;
      assert.equal(track.target, id);
      assert.equal(beatTrace(c, "chambers", id).id, "volume-" + side);
      for (const t of [0.24, 0.5, 0.775]) {
        assert.deepEqual(localHeartReading(c, t, id), localHeartReading(c, t, side));
        blood.update(c, t, side, id);
        assert.ok(stream.visible);
        assert.equal(chamberParts[stream.material.uniforms.keyId.value], id);
        const k = side === "lv" ? "aortic" : "pulmonary";
        const outlet = blood.group.getObjectByName("Passing " + k) as T.InstancedMesh<
          T.BufferGeometry,
          T.ShaderMaterial
        >;
        assert.equal(outlet.visible, valveSample(c, k, t).show);
        if (outlet.visible) assert.equal(chamberParts[outlet.material.uniforms.keyId.value], id);
      }
      for (const view of viewsInHeart) assert.equal(inSight(view, id), view.from === side);
    }
  } finally {
    blood.dispose();
  }
});
import { rideClock, followHeartCell, inMovingHeart } from "../../app/body/ventricularPassage";
test("One ride spans filling and the next ejection, with both crossings through open valves", () => {
  const group = new T.Group(),
    cell = new T.Vector3(),
    pos = new T.Vector3(),
    prior = new T.Quaternion();
  for (const heartRate of [55, 72, 138, 160, 182]) {
    const c = heartCycle({ heartRate, strokeVolume: 89, map: 97, sympathetic: 0.56 });
    for (const side of ["lv", "rv"] as const) {
      const ride = rideClock(c, side),
        locations = new Set<string>();
      let last = -1,
        time = 0,
        resets = 0;
      const inlet = side === "lv" ? "mitral" : "tricuspid",
        outlet = side === "lv" ? "aortic" : "pulmonary";
      const passages = new Set<string>();
      for (let i = 0; i <= 600; i++) {
        const phase = ride.phase(i / 600);
        if (phase < time) resets++;
        time = phase;
        const rideAt = ride.at(phase);
        locations.add(rideAt.location);
        assert.ok(Math.abs(rideAt.x - i / 600) < 0.000001);
        const s = followHeartCell(group, cell, c, side, phase);
        assert.ok(s >= last - 0.00001);
        last = s;
        if (i) assert.ok(group.quaternion.angleTo(prior) < 0.11);
        prior.copy(group.quaternion);
        const eye = inMovingHeart(pos.copy(cell), c, phase)
          .applyQuaternion(group.quaternion)
          .add(group.position);
        assert.ok(eye.length() < 0.00001);
        for (const valve of [inlet, outlet] as const) {
          pos.copy(cell).sub(valveOrigin(valve));
          if (pos.length() > 4 || Math.abs(pos.dot(valveNormal(valve))) > 0.6) continue;
          const flow = valveSample(c, valve, phase);
          assert.ok(flow.show && flow.opening > 0.55, valve + " at " + heartRate);
          passages.add(valve);
        }
      }
      assert.equal(resets, 1);
      assert.deepEqual([...passages], [inlet, outlet]);
      assert.deepEqual(
        [...locations],
        side === "lv"
          ? ["Left atrium", "Mitral valve", "Left ventricle", "Aortic valve", "Aorta"]
          : ["Right atrium", "Tricuspid valve", "Right ventricle", "Pulmonary valve", "Pulmonary trunk"],
      );
      assert.equal(beatTrace(c, "cell-" + side, side).id, "passage-" + side);
    }
  }
});
test("Stepping off the red cell removes the rider and leaves the original chamber samples available", () => {
  const c = heartCycle({ heartRate: 138, strokeVolume: 89, map: 97, sympathetic: 0.56 }),
    b = valveBlood({}),
    group = new T.Group();
  const leader = b.group.getObjectByName("One passing cell") as T.InstancedMesh<
    T.BufferGeometry,
    T.ShaderMaterial
  >;
  const flow = b.group.getObjectByName("Ventricular current")!;
  const arch = b.group.getObjectByName("Flow into the arch") as T.InstancedMesh;
  try {
    for (const side of ["lv", "rv"] as const) {
      const id = side + "-cell";
      b.update(c, 0.24, side, id, false, group);
      assert.ok(leader.visible && !flow.visible);
      assert.equal(chamberParts[leader.material.uniforms.keyId.value], id);
      b.update(c, 0.24, side, "", false, group);
      assert.ok(leader.visible && flow.visible);
      assert.equal(arch.visible, side === "lv");
      if (arch.visible) assert.ok(arch.count > 0 && arch.count <= arch.instanceMatrix.count);
      const pose = new T.Matrix4(),
        clock = rideClock(c, side);
      const sample = (at: number) => {
        b.update(c, clock.phase(at), side, "", false, group);
        leader.getMatrixAt(0, pose);
        // Elongation trades width for length and is reversible.
        assert.ok(Math.abs(pose.determinant() - 0.98 * 0.86 * 0.94) < 1e-5);
        return new T.Vector3().setFromMatrixScale(pose).x;
      };
      const length = sample(0.16);
      const lengths = Array.from({ length: 21 }, (_, i) => sample(i / 20));
      assert.ok(Math.max(...lengths) - Math.min(...lengths) > 0.04);
      assert.equal(sample(0.16), length);
      const wall = side === "lv" ? "aorta-lining" : "trunk-lining";
      assert.equal(chamberIn(wall), side);
      assert.equal(valveIn(wall), undefined);
      for (const view of viewsInHeart) assert.equal(inSight(view, wall), view.from === side);
      b.update(c, clock.phase(0.9), side, wall, false, group);
      assert.ok(leader.visible && !arch.visible && !flow.visible);
      assert.ok(leader.material.uniforms.guide.value > 0 && leader.material.uniforms.guide.value < 0.5);
      b.update(c, clock.phase(0.9), side, "", false, group);
      assert.equal(leader.material.uniforms.guide.value, 1);
      b.update(c, 0.24, side, "");
      assert.ok(!leader.visible && flow.visible && !arch.visible);
    }
  } finally {
    b.dispose();
  }
});

test("Exercise keeps the live heart off the muscle and out of the way of the walking figure", () => {
  for (const [w, h] of [
    [292, 254],
    [347, 331],
    [332, 464],
    [362, 508],
    [723, 620],
    [864, 585],
    [1175, 509],
    [1462, 649],
    [1844, 935],
  ]) {
    const compact = w < 1000;
    const { second, left, side } = pairedLayout(w, h, compact);
    const heart = heartLayout(w, h, compact);
    if (heart.shortcut) {
      assert.ok(h <= 350);
      assert.equal(heart.shortcut, h < 300 ? "foot" : "corner");
      continue;
    }
    const x = heart.cx - heart.side / 2,
      y = heart.cy - heart.side / 2;
    assert.ok(heart.side >= 63 && x > w * 0.52 && y > 0 && x + heart.side <= w);
    if (w < 748) assert.ok(y + heart.side + 56 <= second - side / 2);
    else assert.ok(x + heart.side < w - left - side / 2);
  }
});

test("Pleural surfaces stay apposed while lung and chest move along the same breath", () => {
  const d = studyFor("lungs", address("pleura", "chest-wall~outer"), "run")!;
  const f = timeline("run", 60)[48];
  assert.equal(d.back, "Back to ribs");
  assert.equal(d.parent, "chest-wall~outer");
  for (const site of d.sites) {
    const selected = studyFor("lungs", targetAddress(d, site.id), "run")!;
    assert.equal(selected.target, site.id);
    assert.equal(selected.parent, d.parent);
  }
  const rest = pleuralMotion(0, f.tidal),
    deep = pleuralMotion(1, f.tidal);
  assert.ok(deep.lift > pleuralMotion(1, 500).lift && deep.stretch > rest.stretch);
  assert.equal(pleuralMotion(1, 0).lift, 0);
  const s = pleuralSection();
  try {
    const wall = s.group.getObjectByName("parietal")!;
    const lung = s.group.getObjectByName("visceral")!;
    const film = s.group.getObjectByName("film")! as T.Mesh;
    const track = (mesh: T.Object3D, y: number) => mesh.localToWorld(new T.Vector3(0, y, 0));
    const h = (film.geometry as T.BoxGeometry).parameters.height / 2;
    const gap = track(wall, h).distanceTo(track(lung, -h));
    assert.ok(gap > 0);
    for (const [phase, cut] of [
      [0, 0],
      [0.4, 0.5],
      [1, 1],
      [0, 1],
    ]) {
      s.update(f, 0, phase, "film", cut);
      s.group.updateMatrixWorld(true);
      assert.ok(track(film, h).distanceTo(track(wall, h)) < 1e-5);
      assert.ok(track(film, -h).distanceTo(track(lung, -h)) < 1e-5);
      assert.equal(track(wall, h).distanceTo(track(lung, -h)) > gap + 1e-3, phase > 0);
      if (phase === 0.4)
        s.group.traverse((m) => {
          if (m instanceof T.Mesh)
            for (const name of ["position", "normal", "uv"])
              assert.ok(m.geometry.getAttribute(name).array.every(Number.isFinite));
        });
    }
  } finally {
    s.dispose();
  }
});

test("Looking between the pleural surfaces shows the slip and keeps both sheets attached to their projections", () => {
  const f = timeline("run", 60)[48];
  const s = wetPleura();
  const wall = s.group.getObjectByName("parietal")!;
  const lung = s.group.getObjectByName("visceral")!;
  const far = s.group.getObjectByName("film")! as T.Mesh<T.BufferGeometry, T.Material>;
  const top = wall.parent!.getObjectByName("tips")! as T.InstancedMesh;
  const bottom = lung.parent!.getObjectByName("tips")! as T.InstancedMesh;
  try {
    assert.ok(top.count > 120 && bottom.count > 120 && top !== bottom);
    const w = new T.Vector3(),
      l = new T.Vector3();
    for (const phase of [0, 0.45, 1, 0.82, 0]) {
      const motion = pleuralMotion(phase, f.tidal);
      s.update(f, 0, phase, "tips", 1);
      s.group.updateMatrixWorld(true);
      const delta = bottom.getWorldPosition(l).x - top.getWorldPosition(w).x;
      assert.ok(Math.abs(delta - 2.24 * (motion.lung - motion.wall)) < 1e-6);
      assert.equal(far.material.transparent, false);
      const hit = (y: number) =>
        s.pick(new T.Raycaster(new T.Vector3(0, 0, 0.23), new T.Vector3(0, y, -1).normalize()));
      assert.equal(hit(0), "film");
      assert.ok(["parietal", "tips"].includes(hit(0.76)!));
      assert.ok(["visceral", "tips"].includes(hit(-0.76)!));
    }
  } finally {
    s.dispose();
  }
});

test("A release into the salivary duct can be retraced to the same moment of one chew", () => {
  const f = timeline("meal", 75)[48];
  const mouth = studyFor("stomach", "chew~body~saliva", "meal", true)!;
  const path = address("salivary", "chew~body~saliva");
  const d = studyFor("stomach", path, "meal", true)!;
  assert.equal(d.parent, "chew~body~saliva");
  assert.equal(studyFor("stomach", path, "drink"), null);
  const cache = new Map<StudyKind, SceneClock>();
  const chew = clockFor(cache, mouth, false)!;
  chew.seek(0.34);
  assert.equal(clockFor(cache, d, false), chew);
  assert.equal(clockFor(cache, d, false)!.current, 0.34);
  const s = salivaryScene();
  try {
    const packets = s.group.getObjectByName("granules") as T.InstancedMesh;
    s.update(f, 0, 0, "", 1, 0.14);
    const start = packets.count;
    s.update(f, 0, 0, "", 1, 0.4);
    assert.ok(packets.count < start && packets.count > 0);
    assert.ok(parotidAt(0.31).front < parotidAt(0.44).front);
    assert.ok(parotidAt(0.44).front < parotidAt(0.57).front);
    assert.ok(parotidAt(0.31).wet > parotidAt(0.98).wet);
    s.update(f, 0, 0, "", 0.45, 0.14);
    assert.equal(packets.count, start);
    s.group.updateMatrixWorld();
    const touch = (x: number, y: number) =>
      s.pick(new T.Raycaster(new T.Vector3(x, y, 20), new T.Vector3(0, 0, -1)));
    assert.equal(touch(-4.55, 0), "fluid");
    assert.notEqual(touch(5, 0), "fluid");
    s.group.traverse((m) => {
      if (m instanceof T.Mesh)
        for (const name of ["position", "normal", "uv"])
          assert.ok(m.geometry.getAttribute(name).array.every(Number.isFinite));
    });
    s.update(f, 0, 0, "", 1, 0.44);
    s.group.updateMatrixWorld();
    assert.equal(touch(5, 0), "fluid");
  } finally {
    s.dispose();
  }
});

test("Missing or mismatched collections never become a left parotid observation", () => {
  const sample = parotidSamples.a!;
  assert.equal(flowRate(sample), 0.36);
  assert.equal(flowRate(parotidSamples.b), 0.09);
  assert.equal(flowRate(), undefined);
  assert.equal(flowRate({ ...sample, minutes: 0 }), undefined);
  assert.equal(flowRate({ ...sample, source: "whole mouth" }), undefined);
  assert.equal(flowRate({ ...sample, source: "right parotid" }), undefined);
  assert.equal(flowRate({ ...sample, stimulated: false }), undefined);
  assert.equal(flowRate({ ...sample, volumeMl: NaN }), undefined);
  assert.equal(flowRate({ ...sample, volumeMl: -1 }), undefined);
  assert.equal(indicator("example").value, undefined);
  const mouth = studyFor("stomach", "chew~body~~opening-b", "meal")!;
  assert.equal(mouth.collection, "b");
  assert.equal(studyFor("stomach", targetAddress(mouth, "saliva"), "meal")!.collection, "b");
  assert.equal(studyFor("stomach", "chew~body", "meal")!.collection, "example");
});

test("Explore can open the duct without inventing a collection and can keep one on a gland trip", () => {
  const outlet = findScenes("cheek duct", null, "meal")[0];
  assert.equal(sceneKey(outlet), "cheek-opening");
  const plain = referenceView(outlet)!;
  const open = (key: string) => studyFor("stomach", key, "meal")!;
  assert.equal(open(plain).collection, "example");
  assert.equal(open(outlet.view).collection, "a");
  const gland = findScenes("parotid gland", null, "meal")[0];
  assert.equal(sceneKey(gland), "salivary");
  assert.equal(findScenes("cheek duct", null, "run").length, 0);
  const spot = open("chew~body~~opening-b");
  const inner = open(sameBite(spot, gland.view));
  const back = open(sameBite(inner, plain));
  assert.equal(back.collection, "b");
  assert.equal(back.papilla, true);
  assert.equal(back.parent, "body");
  assert.equal(open(sameBite(back, "chew")).collection, "b");
  assert.equal(open(sameBite(back, "chew")).papilla, false);
});

import { fundusScene, nerveHead, retinaPoint } from "../../app/body/fundus";
test("The right retinal surface places the optic disc nasally, keeps the centre clear and changes the footprint with focus", () => {
  const view = studyFor("brain", "fundus~focus!eyes!retina", "run")!;
  const scene = fundusScene(),
    section = opticalScene();
  try {
    const head = retinaPoint(nerveHead.u, nerveHead.v);
    const macula = retinaPoint(0, 0);
    assert.ok(head.z < -4 && head.y > 0.5);
    assert.ok(Math.abs(head.angleTo(macula) * retinaX - 4.79) < 0.05);
    const spot = scene.group.getObjectByName("fovea")!;
    const expose = (setting: number) => {
      view.optics = focusAt(true, setting, 5.4);
      scene.update({} as Parameters<typeof scene.update>[0], 0, 0, "", 1, 0, false, view);
      scene.group.updateMatrixWorld(true);
      return spot.scale.y;
    };
    const defocus = expose(0);
    assert.ok(defocus > 4 * expose(100));
    const at = (u: number, v: number) =>
      scene.pick(new T.Raycaster(new T.Vector3(), retinaPoint(u, v).normalize()));
    assert.equal(at(0, 0), "fovea");
    assert.equal(at(5.2, 0.71), "disc");
    assert.equal(locateSite("brain", view.kind), "eyes");
    const trees = ["arteries", "veins"].map((s) => scene.group.getObjectByName(s) as T.Mesh);
    const cut = section.group.getObjectsByProperty("name", "retina") as T.Mesh[];
    for (const tree of trees) {
      const points = tree.geometry.getAttribute("position");
      assert.ok(cut.some((p) => p.geometry.getAttribute("position").count === points.count));
      const q = new T.Vector3();
      let gap = Infinity;
      for (let i = 0; i < points.count; i++) {
        q.fromBufferAttribute(points, i);
        assert.ok(Math.abs(q.length() - retinaX) < 0.31);
        gap = Math.min(gap, q.distanceTo(macula));
      }
      assert.ok(gap > 0.36);
    }
  } finally {
    scene.dispose();
    section.dispose();
  }
});

import {
  coneAt,
  cells as coneCells,
  inGap,
  onStripe,
  illumination,
  halfWidth,
  pitch,
  stride as coneRowSpacing,
} from "../../app/simulation/coneLight";
import { coneScene } from "../../app/body/cones";
test("Two retinal stripes blur across the same cone apertures, with consistent energy and an aperture-dependent gap", () => {
  assert.ok(Math.abs(1e6 / (pitch * coneRowSpacing) - 158400) < 100);
  const clear = focusAt(true, 100, 5.4),
    soft = focusAt(true, 91, 5.4),
    narrow = focusAt(true, 91, 2);
  assert.equal(illumination(onStripe, clear), 1);
  assert.equal(illumination(inGap, clear), 0);
  assert.ok(illumination(inGap, soft) > 0.43);
  assert.ok(illumination(inGap, narrow) < 0.03);
  // Integrated horizontal exposure is fixed, even as light spreads out
  // beyond the visible patch. Hold the collecting radius constant.
  for (const lens of [clear, soft, narrow, focusAt(false, 100, 5.4)]) {
    let total = 0;
    for (let j = -2700; j <= 2700; j++) total += 0.1 * illumination({ ...onStripe, x: j * 0.1 }, lens);
    assert.ok(Math.abs(total - 4 * halfWidth) < 0.01);
    for (const cell of coneCells) {
      const actual = illumination(cell, lens);
      assert.ok(actual >= 0 && actual <= 1);
      assert.ok(Math.abs(actual - illumination({ ...cell, x: -cell.x }, lens)) < 1e-8);
    }
  }
});
test("Turn the cone mosaic in place and keep a chosen cone in the section", () => {
  assert.equal(coneAt("cone-0"), undefined);
  assert.equal(coneAt("cone-1e2"), undefined);
  const start = studyFor("brain", "cones", "run")!;
  const view = studyFor("brain", targetAddress(start, onStripe.id), "run")!;
  assert.equal(view.target, onStripe.id);
  assert.equal(view.parent, "fundus~focus!eyes!retina~fovea");
  const scene = coneScene();
  try {
    const patch = scene.group.getObjectByName("mosaic") as T.InstancedMesh;
    const ghost = scene.group.getObjectByName("neighbours") as T.InstancedMesh;
    const expose = (cut: number, target: string, setting = 100) => {
      view.optics = focusAt(true, setting, 5.4);
      scene.update({} as Parameters<typeof scene.update>[0], 0, 0, target, cut, 0, false, view);
      scene.group.updateMatrixWorld(true);
    };
    const pick = (cell: typeof inGap, y = 0) =>
      scene.pick(new T.Raycaster(new T.Vector3(cell.x, -cell.z + y, 200), new T.Vector3(0, 0, -1)));
    expose(0, "");
    assert.equal(patch.count, coneCells.length);
    const old = new T.Matrix4(),
      now = new T.Matrix4();
    patch.getMatrixAt(onStripe.i, old);
    for (const cell of [inGap, onStripe, coneCells[59], coneCells[241]]) assert.equal(pick(cell), cell.id);
    expose(0, view.target);
    assert.equal(patch.count, 1);
    assert.equal(ghost.count, coneCells.length - 1);
    patch.getMatrixAt(0, now);
    assert.ok(old.equals(now));
    assert.equal(pick(inGap), inGap.id);
    assert.equal(patch.instanceColor!.getX(0), 1);
    expose(0, view.target, 91);
    assert.ok(patch.instanceColor!.getX(0) < 0.5);
    expose(1, "");
    assert.equal(patch.count, coneCells.filter((c) => c.row === 0).length);
    assert.equal(pick(inGap), inGap.id);
    expose(1, coneCells[12].id);
    assert.equal(patch.count, 1);
    assert.equal(ghost.count, coneCells.filter((c) => c.row === 0).length);
  } finally {
    scene.dispose();
  }
});

import { coneResponse } from "../../app/simulation/coneResponse";
import { coneSignalScene } from "../../app/body/coneResponse";
import { enterCone, compareCone, signalCone, coneMoments } from "../../app/body/coneSignalStudy";

test("Cone light precedes channel closure and reduced release, while the gap can stay dark", () => {
  const lens = focusAt(true, 100, 5.4);
  const r = (phase: number) => coneResponse(onStripe.id, lens, phase);
  assert.equal(r(0.1).closure, 0);
  assert.ok(r(0.18).light > 0.4 && r(0.18).closure === 0);
  assert.ok(r(0.24).closure > 0 && r(0.24).negative === 0);
  assert.ok(r(0.3).negative > 0 && r(0.3).quiet === 0);
  assert.equal(r(0.56).quiet, 1);
  assert.equal(r(0.81).light, 0);
  assert.equal(r(0.81).quiet, 1);
  assert.equal(r(1).quiet, 0);
  for (let j = 0; j <= 100; j++) {
    const t = coneResponse(inGap.id, lens, j / 100);
    assert.equal(t.light + t.negative + t.quiet, 0);
  }
  const soft = coneResponse(inGap.id, focusAt(true, 91, 5.4), 0.57);
  assert.ok(soft.quiet > 0.1 && soft.quiet < 1);
});
test("The same retinal location drives both the gates and the release site", () => {
  const read = (path: string) => studyFor("brain", path, "run")!;
  const mosaic = address("cones", "fundus~focus!eyes!retina~fovea", coneCells[127].id);
  const first = read(enterCone(mosaic));
  assert.equal(first.parent, mosaic);
  const selected = read(targetAddress(first, "terminal"));
  const stripe = read(compareCone(selected, false)),
    dark = read(compareCone(selected, true));
  const scene = coneSignalScene();
  try {
    assert.equal(stripe.target, "terminal");
    assert.equal(signalCone(dark), inGap);
    assert.equal(signalCone(stripe), onStripe);
    const lens = focusAt(true, 100, 5.4);
    function expose(d: typeof first) {
      d.optics = lens;
      scene.update({} as Parameters<typeof scene.update>[0], 0, 0, "", 1, 0.58, false, d);
      scene.group.updateMatrixWorld(true);
      return ["gates", "terminal"].map(
        (name) => scene.group.getObjectsByProperty("name", name).filter((obj) => obj.visible).length,
      );
    }
    const low = expose(stripe),
      high = expose(dark);
    assert.ok(high[0] > low[0] && high[1] > low[1]);
    assert.match(coneMoments(dark)[3].what, /keeps releasing/);
    assert.match(coneMoments(stripe)[3].what, /Less calcium/);
    const pick = (x: number, y: number) =>
      scene.pick(new T.Raycaster(new T.Vector3(x, y, 10), new T.Vector3(0, 0, -1)));
    assert.equal(pick(-8, 0.7), "sensor");
    assert.equal(pick(0.5, 0), "body");
    assert.equal(pick(7.98, 0.6), "terminal");
    assert.equal(pick(8, -2), "bipolar");
    assert.deepEqual(expose(stripe), low);
  } finally {
    scene.dispose();
  }
});

test("An eye search opens three scales of the same optical example", () => {
  for (const [q, key] of [
    ["blind spot", "fundus"],
    ["cone mosaic", "cones"],
    ["phototransduction", "cone-signal"],
  ]) {
    const sample = findScenes(q, "Senses")[0];
    assert.equal(sceneKey(sample), key);
    assert.equal(areaOf(sample)?.name, "Eyes");
    assert.ok(nearOrgan(sample, "brain"));
    assert.equal(insideViews.includes(previewId(sample)), key === "fundus");
    const params = new URL(sampleFor(sample).href, "http://localhost").searchParams;
    assert.equal(params.get("lens"), key === "fundus" ? "0" : "100");
    const visit = studyFor("brain", params.get("view")!, "run")!;
    assert.equal(visit.kind, key);
    if (key === "cones") assert.equal(visit.parent, "fundus~focus!eyes!retina~fovea");
  }
});

import { oxygenPath, circuitBeat, atrialCross, ejection } from "../../app/body/circuitPath";
import { course as oxygenCourse, runSample } from "../../app/body/circuitStudy";
import { circuitCell } from "../../app/body/circuitCell";
test("One oxygen circuit uses contacting walls, closes the loop and crosses each valve while open", () => {
  const graph: import("../../app/physical/vessel-flow").VesselGraph = JSON.parse(
    readCoronaryGraph("public/models/vessel-graph.json", "utf8"),
  );
  const path = oxygenPath(graph);
  for (const [k, track] of Object.entries(path.tracks)) {
    for (const i of track.chain) {
      const s = graph.segments[i];
      assert.ok(s.junction === "source" || s.junction === "contact");
      assert.equal(s.away, k === "artery" || k === "trunk");
    }
  }
  assert.deepEqual(path.tracks.vein.parts.slice(-2), ["FJ3484", "FJ2099"]);
  assert.equal(path.tracks.artery.parts.at(-1), "FJ2063");
  assert.ok(path.point(1).distanceTo(path.point(0)) < 1e-6);
  for (let j = 1; j <= 5000; j++) assert.ok(path.point(j / 5000).distanceTo(path.point((j - 1) / 5000)) < 2);
  for (const heartRate of [65, 117, 165]) {
    const c = heartCycle({ heartRate, strokeVolume: 79, map: 93, sympathetic: 0.45 });
    for (const [i, valve, when] of [
      [1, "mitral", atrialCross],
      [1, "aortic", ejection],
      [5, "tricuspid", atrialCross],
      [5, "pulmonary", ejection],
    ] as const) {
      const t = T.MathUtils.lerp(oxygenCourse[i].start, oxygenCourse[i + 1].start, when);
      const phase = circuitBeat(c, t);
      assert.equal(c.open[valve][Math.floor(phase * c.samples)], 1);
    }
    for (let i = 1; i <= 1000; i++) {
      const before = circuitBeat(c, (i - 1) / 1000),
        after = circuitBeat(c, i / 1000);
      assert.ok((after - before + 1) % 1 < 0.015);
    }
  }
});
test("One oxygen circuit reversibly tracks regional and mixed samples and responds to oxygen capacity", () => {
  const normal = timeline("run", 60)[48],
    low = timeline("run", 60, false, "hemoglobin")[48];
  const cell = circuitCell();
  function count(f: typeof normal, t: number) {
    cell.update(f, 0, 0, "", 1, t);
    return cell.group.getObjectsByProperty("name", "oxygen").filter((m) => m.parent!.visible).length / 2;
  }
  for (const f of [normal, low]) {
    const loaded = runSample(f, 0.37);
    assert.equal(loaded.content, f.content);
    assert.equal(runSample(f, 0.81).content, f.venousContent);
    assert.equal(runSample(f, 0).content, f.venousContent);
    assert.equal(runSample(f, 0.72).content, f.muscleOutlet);
    assert.equal(runSample(f, 0).content, runSample(f, 1).content);
    assert.ok(runSample(f, 0.5).content > runSample(f, 0.56).content);
    assert.ok(runSample(f, 0.04).content < runSample(f, 0.09).content);
    const first = count(f, 0.37);
    assert.ok(first > count(f, 0.72));
    assert.equal(first, count(f, 0.37));
  }
  assert.equal(count(normal, 0.37), 4);
  assert.equal(count(low, 0.37), 3);
  assert.equal(count(normal, 0.72), 2);
  assert.equal(count(low, 0.72), 1);
  for (const f of [normal, low])
    for (const t of [0.37, 0.72]) {
      count(f, t);
      const visible = cell.group.getObjectsByProperty("name", "oxygen").filter((m) => m.parent!.visible);
      const area = visible.reduce((sum, m) => sum + m.parent!.scale.x ** 2, 0) / 2;
      assert.ok(Math.abs((area * 201) / 4 - runSample(f, t).content) < 1e-6);
    }
  cell.dispose();
});

import { heldCircuit, visitStop } from "../../app/body/circuitStops";
import { lungProgress } from "../../app/body/circuitStudy";
import { passagePhase as phaseInLung } from "../../app/body/oxygenCarrier";
test("Oxygen trip restores the chosen wall and clock from all seven interiors", () => {
  const trip = studyFor("vessels", "oxygen-loop~oxygen-map~vein", "run")!;
  const actual = visitStop(trip, 0.086313, true);
  assert.equal(actual.kind, "iliac");
  assert.notEqual(actual.t, 0.086313);
  assert.equal(heldCircuit(studyFor(actual.organ, actual.view, "run")!.parent)!.at, 0.086313);
  for (const s of oxygenCourse) {
    const p = visitStop(trip, s.at, false);
    const d = studyFor(p.organ, p.view, "run")!;
    assert.equal(d.kind, p.kind);
    assert.equal(p.key, s.id);
    assert.deepEqual(heldCircuit(d.parent), { at: s.at, view: "oxygen-loop~oxygen-map~vein" });
    assert.equal(studyFor(p.organ, targetAddress(d, d.sites[0].id), "run")!.parent, d.parent);
  }
  assert.equal(heldCircuit("oxygen-loop~oxygen-map~~held-1000001"), undefined);
  assert.equal(heldCircuit("oxygen-loop~oxygen-map~~held-NaN"), undefined);
});
test("Oxygen trip matches the magnified air sac and switches to mixed blood in the right heart", () => {
  for (const sample of [null, "hemoglobin"] as const) {
    const run = timeline("run", 60, false, sample);
    for (const j of [0, 8, 48, 122, 200]) {
      const f = run[j];
      for (const t of [0, 0.04, 0.07, 0.09, 0.14]) {
        const data = runSample(f, t);
        assert.equal(data.content, oxygenLoad(f, false, phaseInLung(1, lungProgress(data.part))).content);
      }
      assert.equal(runSample(f, 0.36).content, f.content);
      assert.equal(runSample(f, 0.75).content, f.muscleOutlet);
      assert.equal(runSample(f, 0.82).content, f.venousContent);
      assert.equal(runSample(f, 0.96).content, f.venousContent);
    }
  }
});

test("The oxygen circuit belongs to blood vessels and reuses exercise only", () => {
  const routes = destinations.filter((d) => sceneKey(d) === "oxygen-loop");
  assert.equal(routes.length, 1);
  const trip = routes[0];
  assert.equal(areaOf(trip)?.name, "Blood vessels");
  assert.ok(firstLook.some((k) => k === previewId(trip)));
  assert.ok(findScenes("one circuit", null, "run").includes(trip));
  for (const id of ["meal", "heat", "drink"] as const) assert.ok(!available(trip, id));
  const link = new URL(sampleFor(trip).href, "http://localhost");
  assert.equal(link.searchParams.get("case"), "run");
  assert.equal(link.searchParams.get("organ"), "vessels");
  assert.equal(studyFor("vessels", link.searchParams.get("view")!, "run")?.parent, "oxygen-map");
});

import { iliacPaths } from "../../app/body/iliacPath";
import { iliacScene } from "../../app/body/iliac";
import { iliacAddress } from "../../app/body/iliacStudy";
test("Iliac junctions preserve camera and cell clearance through both sides", () => {
  const graph: import("../../app/physical/vessel-flow").VesselGraph = JSON.parse(
    readCoronaryGraph("public/models/vessel-graph.json", "utf8"),
  );
  for (const returning of [false, true]) {
    const paths = iliacPaths(returning);
    const parent = graph.segments[returning ? 1011 : 3320];
    assert.deepEqual(
      parent.points.slice(-3).map((n) => n / 10),
      returning ? [-10.5, 1028.5, 15.4] : [4, 1027, 21.9],
    );
    assert.ok(Math.abs(paths.walls[0].at(-1)!.r - parent.radiusMm) < 0.01);
    for (const side of ["left", "right"] as const) {
      const route = paths[side],
        end = route.seat(returning ? 0 : 1).eye;
      assert.ok((side === "left" ? end.x : -end.x) > 5);
      let prev = route.seat(0);
      for (let n = 0; n <= 300; n++) {
        const s = n / 300,
          pose = route.seat(s),
          section = route.section(s);
        assert.ok(paths.lumen(section.center) - section.width > 1.42);
        assert.ok(paths.lumen(pose.eye) > 3);
        assert.ok(prev.aim.angleTo(pose.aim) < 0.033);
        assert.ok((pose.eye.y - prev.eye.y) * (returning ? 1 : -1) >= -1e-6);
        assert.ok(
          pose.eye
            .clone()
            .applyMatrix4(pose.frame)
            .distanceTo(new T.Vector3(0, 0, 0.23)) < 1e-6,
        );
        prev = pose;
      }
    }
  }
});
test("Iliac choices and in-place selection survive nested addresses", () => {
  const trip = studyFor("vessels", "oxygen-loop~exercise~artery", "run")!;
  assert.equal(visitStop(trip, 0.37, false).kind, "aorta");
  assert.equal(visitStop(trip, 0.76, false).kind, "caval-mouths");
  for (const at of [0.4, 0.72]) {
    const visit = visitStop(trip, at, false);
    assert.equal(visit.kind, "iliac");
    const opening = studyFor(visit.organ, visit.view, "run")!;
    assert.deepEqual(opening.iliac, { vein: at > 0.5, side: "left" });
    const side = studyFor("vessels", iliacAddress(opening.parent, { vein: at > 0.5, side: "right" }), "run")!;
    for (const site of side.sites) {
      const chosen = studyFor("vessels", targetAddress(side, site.id), "run")!;
      assert.equal(chosen.target, site.id);
      assert.deepEqual(chosen.iliac, side.iliac);
      assert.deepEqual(heldCircuit(chosen.parent), { at, view: "oxygen-loop~exercise~artery" });
    }
  }
});
test("Iliac red cells move in opposite directions on supply and return and respond to exercise", () => {
  const scene = iliacScene(),
    frame = timeline("run", 60)[48];
  try {
    for (const vein of [false, true]) {
      const d = studyFor(
        "vessels",
        iliacAddress("oxygen-loop~exercise~~held-400000", { vein, side: "left" }),
        "run",
      )!;
      function centers(t: number, flow: number) {
        scene.update({ ...frame, muscleFlow: flow }, 0, 0, "", 1, t, false, d);
        const world = scene.group.children.find((o) => o.visible && o.getObjectByName("blood"))!;
        const cells = world.getObjectByName("blood") as T.InstancedMesh;
        const m = new T.Matrix4();
        return Array.from({ length: cells.count }, (_, i) => {
          cells.getMatrixAt(i, m);
          return new T.Vector3().setFromMatrixPosition(m);
        });
      }
      const p = centers(0, 1);
      const a = centers(0.01, 1),
        b = centers(0.01, 12);
      const upward = vein ? 1 : -1;
      let n = 0;
      for (let i = 0; i < p.length; i++) {
        if (p[i].y < 12 || p[i].y > 43) continue;
        const slow = upward * (a[i].y - p[i].y),
          fast = upward * (b[i].y - p[i].y);
        assert.ok(fast > slow && slow > 0);
        n++;
      }
      assert.ok(n > 22);
      assert.deepEqual(centers(0.01, 1), a);
    }
  } finally {
    scene.dispose();
  }
});

test("The full figure opens the matching pelvic branch for either circulation direction", async () => {
  const { legWall, legSample, routeChamber } = await import("../../app/body/legTrace");
  const graph: import("../../app/physical/vessel-flow").VesselGraph = JSON.parse(
    readCoronaryGraph("public/models/vessel-graph.json", "utf8"),
  );
  for (const [supply, back, side] of [
    ["FJ1932", "FJ3659", ""],
    ["FJ3565", "FJ3566", "right"],
    ["FJ3464", "FJ3465", "left"],
  ] as const) {
    for (const vein of [false, true]) {
      const trace = vein ? "return" : "supply",
        id = vein ? back : supply;
      assert.equal(legWall(trace, id)?.other, vein ? supply : back);
      assert.equal(routeChamber(trace, id), undefined);
      const sample = legSample(trace, id, true);
      assert.ok(sample?.kind === "iliac");
      assert.deepEqual(sample.study.iliac, { vein, side: side || "left" });
      assert.deepEqual(studyFor("vessels", sample.view, "run")!.iliac, sample.study.iliac);
      assert.equal(sample.study.parent, "leg");
      let distance = Infinity;
      for (const wall of graph.segments)
        if (wall.part === id) {
          const p = wall.points;
          for (let j = 3; j < p.length; j += 3) {
            const from = new T.Vector3().fromArray(p, j - 3).multiplyScalar(0.1),
              to = new T.Vector3().fromArray(p, j).multiplyScalar(0.1);
            const a = new T.Vector3().fromArray(sample.point);
            const nearest = new T.Line3(from, to).closestPointToPoint(a, true, new T.Vector3());
            distance = Math.min(distance, a.distanceTo(nearest));
          }
        }
      assert.ok(distance < 1, id + " misses its own wall by " + distance);
    }
  }
});

test("Step inside finds the pelvic junctions on exercise with a working trip back", () => {
  const d = findScenes("common iliac", null, "run").find((s) => s.preset === "iliac")!;
  assert.ok(d);
  assert.ok(insideViews.includes(previewId(d)));
  assert.equal(areaOf(d)?.name, "Blood vessels");
  for (const id of ["meal", "drink", "heat"] as const) assert.equal(available(d, id), false);
  const link = new URL(sampleFor(d).href, "http://localhost");
  const specimen = studyFor(d.region, link.searchParams.get("view")!, "run")!;
  assert.deepEqual(specimen.iliac, { vein: false, side: "left" });
  assert.equal(heldCircuit(specimen.parent)?.at, 0.4);
});

import { rootMap } from "../../app/body/intervillus";
test("Small-intestine relief follows the same root coordinates and leaves space for crypts", () => {
  const roots = Array.from({ length: 96 }, (_, i) => ({
    u: (Math.floor(i / 8) + 0.51) / 12,
    a: ((i % 8) + 0.48) / 8,
    width: 0.93,
    depth: 1.21,
  }));
  const map = rootMap(roots, 12, 8, true);
  try {
    const { data, width, height } = map.image;
    for (const root of roots) {
      const k = 2 * (Math.floor(root.u * width) + Math.floor(root.a * height) * width);
      assert.ok(data[k] > 181);
      assert.equal(data[k + 1], 0);
    }
    let mouths = 0;
    for (let k = 0; k < data.length; k += 2)
      if (data[k + 1] > 242) {
        assert.ok(data[k] < 44);
        mouths++;
      }
    assert.ok(mouths > 8);
  } finally {
    map.dispose();
  }
});
test("The wet edge uses the current liquid triangles and clears on an empty gut", () => {
  const mixed = timeline("meal", 75, false, null, "mixed"),
    s = intestineScene(true);
  const layer = s.group.getObjectByName("villi") as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const placement = layer.geometry.getAttribute("immersion");
  const field = layer.material.userData.level.value as T.DataTexture;
  const { data, width, height } = field.image;
  let disposed = false;
  field.addEventListener("dispose", () => {
    disposed = true;
  });
  const sample = (food: (typeof mixed)[number], dt: number) => {
    s.update(food, dt, 0, "", 1);
    const liquid = layer.parent!.children.find(
      (x) =>
        x.visible &&
        x.name === "contents" &&
        x instanceof T.Mesh &&
        x.geometry.getAttribute("position").count === width * height,
    ) as T.Mesh;
    const pos = liquid.geometry.getAttribute("position");
    for (let j = 0; j < width * height; j += 31) {
      assert.equal(data[2 * j], pos.getY(j));
      assert.equal(data[2 * j + 1], pos.getZ(j));
    }
    let across = 0;
    for (let n = 0; n < placement.count; n++) if (placement.getX(n) * placement.getZ(n) < 0) across++;
    assert.ok(across > 5);
    const edge = (s.group.getObjectByName("selectedVillus") as T.InstancedMesh).geometry.getAttribute(
      "immersion",
    );
    const index = Array.from({ length: placement.count }, (_, i) => i).find(
      (n) => placement.getX(n) * placement.getZ(n) < 0,
    )!;
    s.update(food, 0, 0, "villus-" + index, 1);
    for (let j = 0; j < 3; j++) assert.equal(edge.array[j], placement.array[3 * index + j]);
    return data.slice();
  };
  try {
    const one = sample(mixed[48], 0),
      two = sample(mixed[48], 0.47);
    assert.notDeepEqual(one, two);
    const drink = timeline("drink", 600);
    assert.notDeepEqual(two, sample(drink[48], 0));
    s.update(mixed[0], 0, 0, "", 1);
    assert.ok(placement.array.every((x) => x === 3));
  } finally {
    s.dispose();
  }
  assert.ok(disposed);
});

test("The same folds open around a bite, narrow behind it and return when the wave passes", () => {
  const view = swallowScene();
  const rec = timeline("meal", 75, false, null, "mixed")[48];
  try {
    const wall = view.group
      .getObjectsByProperty("name", "tube")
      .find((m): m is T.Mesh => m instanceof T.Mesh && m.userData.wallSpan && m.userData.lining)!;
    const { uv, position } = wall.geometry.attributes;
    let width = 1;
    while (uv.getY(width) < 1) width++;
    const center = Math.round((position.count / (width + 1) - 1) * 0.5) * (width + 1);
    const at = (index: number) => new T.Vector3().fromBufferAttribute(position, center + index);
    const section = (tick: number) => {
      view.update(rec, 0, 0, "", 0, tick / 30);
      assert.ok(at(0).distanceTo(at(width)) < 0.001);
      const across = Array.from({ length: width / 2 }, (_, i) => at(i).distanceTo(at(i + width / 2)));
      return {
        opening: across.reduce((a, b) => a + b) / across.length,
        variation: Math.max(...across) - Math.min(...across),
      };
    };
    const rest = section(77),
      open = section(123),
      close = section(141);
    assert.ok(open.opening > rest.opening * 3);
    assert.ok(open.variation < 0.4 * rest.variation);
    assert.ok(close.opening < rest.opening);
    const later = section(192);
    assert.ok(Math.abs(later.opening - rest.opening) < 0.01);
    assert.deepEqual(section(123), open);
  } finally {
    view.dispose();
  }
});

test("Foam cell uptake wraps before transport, releases before storage and rewinds", () => {
  const frame = timeline("run", 60)[48];
  const sector = address("coronary-slice", "surface~lad", "plaque") + "~narrow";
  const pore = studyFor("heart", address("foam-cell", sector, "sac"), "run")!;
  assert.equal(pore.parent, sector);
  assert.equal(pore.kind, "foam-cell");
  assert.equal(pore.back, "Back to branch");
  assert.equal(pore.replay?.moment, 0.5);
  const contact = foamAt(0.36),
    bubble = foamAt(0.5),
    digested = foamAt(0.75);
  assert.ok(contact.indent > 0.8 && contact.seal === 0);
  assert.equal(bubble.seal, 1);
  assert.ok(bubble.transport > 0 && bubble.intact === 1);
  assert.equal(digested.intact, 0);
  assert.equal(digested.storage, 0);
  assert.equal(foamAt(1).storage, 1);
  const scene = foamScene();
  const pick = (x: number, y: number) =>
    scene.pick(new T.Raycaster(new T.Vector3(x, y, 3), new T.Vector3(0, 0, -1)));
  const at = (t: number, cut = 1) => {
    scene.update(frame, 0, 0, "", cut, t);
    scene.group.updateMatrixWorld(true);
  };
  try {
    at(0.06);
    assert.equal(pick(-1.39, 0.22), "ldl");
    assert.equal(pick(1.21, -0.23), "nucleus");
    assert.equal(pick(0.168, -0.044), "lysosome");
    // The pocket must enclose the cargo before the two membranes part.
    // The outermost point of the enlarged particle is 0.141 from its center.
    const shell = scene.group
      .getObjectsByProperty("name", "macrophage")
      .filter((x): x is T.Mesh => x instanceof T.Mesh && x.geometry.hasAttribute("color"));
    assert.equal(shell.length, 2);
    const vertex = new T.Vector3();
    for (const t of [0.25, 0.31, 0.36, 0.4, 0.412, 0.417, 0.418, 0.419, 0.425, 0.45]) {
      const { x, y, z } = foamAt(t),
        center = new T.Vector3(x, y, z);
      at(t);
      for (const m of shell) {
        const pos = m.geometry.attributes.position;
        let distance = Infinity;
        for (let j = 0; j < pos.count; j++)
          distance = Math.min(distance, vertex.fromBufferAttribute(pos, j).distanceToSquared(center));
        assert.ok(distance > 0.145 ** 2, "The pocket overlaps its cargo at " + t);
      }
    }
    at(0.5);
    assert.equal(pick(bubble.x, bubble.y), "sac");
    at(0.5, 0);
    assert.equal(pick(bubble.x, bubble.y), "macrophage");
    at(0.945);
    assert.equal(pick(0.16, 0.42), "stores");
    at(0.06);
    assert.equal(pick(-1.39, 0.22), "ldl");
  } finally {
    scene.dispose();
  }
});
test("Ventricular flow follows both valve integrals without reversing at closure", () => {
  const blood = valveBlood({});
  try {
    const fluid = (id: "lv" | "rv") => blood.group.getObjectByName(id + " turning blood")!;
    for (const heartRate of [72, 138]) {
      const c = heartCycle({ heartRate, strokeVolume: 77, map: 92, sympathetic: 0.5 });
      for (const room of ["lv", "rv"] as const) {
        const inlet = room === "lv" ? "mitral" : "tricuspid",
          outlet = room === "lv" ? "aortic" : "pulmonary";
        const stream = fluid(room);
        const sample = stream.children[0] as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
        const state = sample.material.uniforms.transported.value as T.Vector3;
        const stroke = c.passed[outlet][c.samples];
        let lastIn = 0,
          lastOut = 0;
        for (let i = 0; i < c.samples; i += 2) {
          const t = i / c.samples;
          blood.update(c, t, undefined, "", false, undefined, true);
          assert.ok(stream.visible && state.y > 0);
          assert.ok(Math.abs(state.x - transport(c, inlet, t).progress) < 1e-8);
          const out = c.volume[room][0] / stroke + state.x - state.y;
          assert.ok(Math.abs(out - transport(c, outlet, t).progress) < 1e-8);
          assert.ok(state.x >= lastIn - 1e-8 && out >= lastOut - 1e-8);
          lastIn = state.x;
          lastOut = out;
        }
        blood.update(c, 0, room, "");
        const start = state.clone();
        assert.ok(stream.visible && !fluid(room === "lv" ? "rv" : "lv").visible);
        blood.update(c, 1, room, "");
        assert.ok(state.equals(start));
        blood.update(c, 0.68, room, inlet);
        assert.equal(stream.visible, false);
      }
    }
  } finally {
    blood.dispose();
  }
});
test("In section each crossing uses its own valve, and blood turns on both sides after it shuts", () => {
  const blood = valveBlood({});
  const sample = (id: string) => blood.group.getObjectByName(id) as T.InstancedMesh;
  const left = sample("Ventricular current"),
    right = sample("Right ventricular current in section");
  try {
    for (const heartRate of [72, 138]) {
      const c = heartCycle({ heartRate, strokeVolume: 77, map: 92, sympathetic: 0.5 });
      const draw = (t: number, focus = "") => blood.update(c, t, undefined, focus, false, undefined, true);
      let closed = 0;
      for (let i = 0; i < c.samples; i += 2) {
        const t = (i + 0.5) / c.samples;
        draw(t);
        assert.ok(blood.group.visible && left.visible && right.visible && left.count > 0 && right.count > 0);
        let open = 0;
        for (const k of ["mitral", "tricuspid", "aortic", "pulmonary"] as const) {
          const passing = sample("Passing " + k),
            s = valveSample(c, k, t);
          assert.equal(passing.visible, s.show);
          if (!passing.visible) continue;
          assert.ok(c.open[k][i] && c.passed[k][i + 1] > c.passed[k][i]);
          open++;
        }
        if (!open) closed++;
      }
      assert.ok(closed > 0);
      draw(0.68, "lv");
      assert.ok(left.visible && !right.visible);
      draw(0.68, "rv");
      assert.ok(!left.visible && right.visible);
      draw(0.68, "wall");
      assert.ok(!left.visible && !right.visible);
      blood.update(c, 0.68, "lv", "");
      assert.ok(left.visible && !right.visible);
      blood.update(c, 0.68, undefined, "");
      assert.equal(blood.group.visible, false);
    }
  } finally {
    blood.dispose();
  }
});
import { cutAt } from "../../app/pulse/section";
import { bloodStreams, valveRoute } from "../../app/pulse/streams";
test("The pulmonary bend and aortic arch stay connected to their valves at a shallow cut", () => {
  const blood = valveBlood({}),
    c = heartCycle({ heartRate: 138, strokeVolume: 85, map: 99, sympathetic: 0.62 });
  const mesh = (name: string) => blood.group.getObjectByName(name) as T.InstancedMesh;
  const centers = (name: string) => {
    const layer = mesh(name),
      m = new T.Matrix4(),
      p: T.Vector3[] = [];
    if (!layer.visible) return p;
    for (let i = 0; i < layer.count; i++) {
      layer.getMatrixAt(i, m);
      if (new T.Vector3().setFromMatrixScale(m).x > 0.02) p.push(new T.Vector3().setFromMatrixPosition(m));
    }
    return p;
  };
  try {
    const phase = 0.27,
      turn = "Passing pulmonary",
      rise = "Flow into the arch";
    assert.ok(valveSample(c, "pulmonary", phase).show);
    const draw = (cut: number, t = phase, id = "rv") =>
      blood.update(c, t, undefined, id, false, undefined, true, chamberCut(100 - cut));
    draw(62);
    assert.ok(centers(turn).length > 0 && centers(turn).every((p) => p.z > -2));
    draw(43);
    const fromAbove = centers(turn);
    assert.ok(fromAbove.some((p) => p.z < -17));
    assert.equal(centers(rise).length, 0);
    blood.update(c, phase, "rv", "");
    assert.deepEqual(centers(turn), fromAbove);
    // Recoil can still carry blood downstream when the valve shuts.
    draw(43, 0.66);
    assert.ok(!valveSample(c, "pulmonary", 0.66).show);
    const after = centers(turn).filter((p) => p.z < -17);
    draw(43, 0.76);
    assert.ok(after.length > 0 && !valveSample(c, "pulmonary", 0.76).show);
    assert.notDeepEqual(
      centers(turn).filter((p) => p.z < -17),
      after,
    );
    draw(26, phase, "lv");
    assert.ok(centers(rise).some((p) => p.y > 44));
    assert.equal(centers(turn).length, 0);
    draw(43, phase, "lv");
    assert.ok(centers(rise).length > 0 && centers(rise).every((p) => p.z > -37));
    const throat = valveRoute("pulmonary");
    // The current arriving at the valve must overlap the actual turn
    // of the ventricular cells. The branch-only path starts too far up.
    const turnSamples = ventricularTurns.rv.arc.getPoints(240).slice(120);
    for (let n = 0; n <= 30; n++) {
      const point = throat(new T.Vector3(), n / 100, 0, 0, 1);
      assert.ok(
        turnSamples.some((s) => s.distanceTo(point) < 4),
        "turn to jet at " + n,
      );
      assert.ok(point.distanceTo(throat(new T.Vector3(), n / 100, 1, 0, 1)) > 6);
    }
    assert.ok(throat(new T.Vector3(), 0.5, 0, 0, 1).distanceTo(valveOrigin("pulmonary")) < 1e-5);
    assert.ok(throat(new T.Vector3(), 1, 0, 0, 1).distanceTo(new T.Vector3(9, 18, 13)) < 1e-5);
  } finally {
    blood.dispose();
  }
});

test("Inside a heart chamber the visible current follows just the open adjacent valve", () => {
  const streams = bloodStreams({}),
    c = heartCycle({ heartRate: 138, strokeVolume: 85, map: 99, sympathetic: 0.62 });
  try {
    for (const room of ["la", "ra", "lv", "rv"] as const) {
      for (const phase of [0.27, 0.75]) {
        streams.update(c, phase, room);
        const visible = streams.group.children.filter((p) => p.visible) as T.Mesh<
          T.BufferGeometry,
          T.ShaderMaterial
        >[];
        if (room.endsWith("a") && phase < 0.5) {
          assert.equal(visible.length, 0);
          continue;
        }
        assert.equal(visible.length, 1);
        assert.equal(visible[0].material.uniforms.left.value, Number(room[0] === "l"));
        assert.ok(visible[0].material.uniforms.aperture.value > 0);
      }
    }
  } finally {
    streams.dispose();
  }
});
test("Each atrium shows the same upstream current in section and inside, including when both inlets shut", () => {
  const blood = valveBlood({});
  const c = heartCycle({ heartRate: 138, strokeVolume: 90, map: 94, sympathetic: 0.6 });
  const stream = (name: string) =>
    blood.group.getObjectByName(name) as T.InstancedMesh<T.BufferGeometry, T.ShaderMaterial>;
  const left = stream("Atrial current"),
    right = stream("Right atrial current in section");
  const section = (phase: number, id = "") => blood.update(c, phase, undefined, id, false, undefined, true);
  try {
    for (const t of [0.24, 0.27, 0.48, 0.7, 0.92]) {
      section(t);
      assert.ok(left.visible && right.visible);
      assert.equal(left.material.uniforms.left.value, 1);
      assert.equal(right.material.uniforms.left.value, 0);
      const a = left.instanceMatrix.array.slice(),
        b = right.instanceMatrix.array.slice();
      assert.notDeepEqual(a, b);
      section(t, "la");
      assert.ok(left.visible && !right.visible);
      section(t, "ra");
      assert.ok(right.visible && !left.visible);
      section(t, "mitral");
      assert.ok(!left.visible && !right.visible);
      blood.update(c, t, "la", "");
      assert.ok(left.visible && !right.visible);
      assert.deepEqual(left.instanceMatrix.array, a);
      blood.update(c, t, "ra", "");
      assert.deepEqual(left.instanceMatrix.array, b);
      if (t === 0.24) {
        assert.ok(!stream("Passing mitral").visible && !stream("Passing tricuspid").visible);
        section(0.27);
        assert.notDeepEqual(left.instanceMatrix.array, a);
        assert.notDeepEqual(right.instanceMatrix.array, b);
      }
    }
  } finally {
    blood.dispose();
  }
});
test("Upstream blood turns as the valve stays shut, on both approaches and on the ride", () => {
  const scene = valveBlood({});
  const sample = scene.group.getObjectByName("Atrial current") as T.InstancedMesh;
  const c = heartCycle({ heartRate: 138, strokeVolume: 90, map: 94, sympathetic: 0.6 });
  const mat = new T.Matrix4(),
    pos = new T.Vector3(),
    size = new T.Vector3();
  try {
    for (const [side, seat, k] of [
      ["la", "lv", "mitral"],
      ["ra", "rv", "tricuspid"],
    ] as const) {
      const z = valveNormal(k),
        v = valveOrigin(k);
      function read(t: number) {
        scene.update(c, t, side, "");
        assert.ok(sample.visible);
        for (let i = 0; i < sample.count; i++) {
          sample.getMatrixAt(i, mat);
          const d = pos.setFromMatrixPosition(mat).sub(v).dot(z);
          const r = size.setFromMatrixScale(mat).x;
          assert.ok(d + r < (side === "la" ? -15 : -17), "Outside the upstream volume");
          assert.ok(pos.addScaledVector(z, -d).length() + r < (side === "la" ? 13 : 14));
        }
        return sample.instanceMatrix.array.slice();
      }
      const hold = read(0.24);
      assert.equal(chamberParts[(sample.material as T.ShaderMaterial).uniforms.keyId.value], side + "-blood");
      assert.equal(beatTrace(c, "chambers", side + "-blood").id, "volume-" + side);
      scene.update(c, 0.24, side, side + "-blood");
      assert.ok(sample.visible);
      assert.equal(scene.group.getObjectByName("Passing " + k)?.visible, false);
      assert.notDeepEqual(read(0.28), hold);
      assert.deepEqual(read(1), read(0));
      for (let i = 0; i < 32; i++) read(i / 32);
      assert.deepEqual(read(0.24), hold);
      scene.update(c, 0.24, seat, "", false, new T.Group());
      assert.ok(sample.visible);
      assert.deepEqual(sample.instanceMatrix.array, hold);
      scene.update(c, 0.24, seat, "");
      assert.equal(sample.visible, false);
      scene.update(c, 0.24, side, k);
      assert.equal(sample.visible, false);
    }
  } finally {
    scene.dispose();
  }
});
test("The ride follows the volume, valve rate and pressure at the cell's current location", () => {
  for (const heartRate of [72, 138, 182]) {
    const c = heartCycle({ heartRate, strokeVolume: 79, map: 92, sympathetic: 0.6 });
    for (const side of ["lv", "rv"] as const) {
      const clock = rideClock(c, side);
      const seen = new Set<string>();
      for (let i = 0; i <= 60; i++) {
        const t = clock.phase(i / 60);
        const { site } = clock.at(t);
        if (seen.has(site)) continue;
        seen.add(site);
        const expected =
          site === "aorta" || site === "pulmonaryArtery"
            ? ([beatValue(c.pressure[site], t), "mmHg"] as const)
            : site === "ra" || site === "la" || site === "lv" || site === "rv"
              ? ([beatValue(c.volume[site], t), "mL"] as const)
              : ([transport(c, site, t).flux, "mL/s"] as const);
        assert.equal(rideReading(c, t, site).amount, Math.round(expected[0]) + " " + expected[1]);
        assert.equal(beatTrace(c, "cell-" + side, site).at(t), expected[0]);
      }
      assert.equal(seen.size, 5);
    }
  }
});

test("Bile spreads from the cell plate into the matching duct without borrowing a red-cell route", async () => {
  const { bileDistances } = await import("../../app/body/bileNetwork");
  const paths = lobularPaths(),
    parts = bileDistances(paths);
  const scene = liverLobule(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const camera = new T.Vector3(0.074, -0.16, 0.984).normalize();
  const outlets = parts.filter(({ p }) => p.canal === undefined);
  const mains = parts.filter(({ p }) => p.canal !== undefined && p.feederAt === undefined);
  assert.equal(outlets.length, 6);
  assert.equal(mains.length, 24);
  for (const { p, distance } of mains) {
    const id = p.canal!;
    const common = outlets[Math.floor(id / 4)].p;
    assert.equal(p.curve.points.at(-1), common.curve.points[0]);
    assert.equal(common.curve.points.at(-1)!.x, openings(Math.floor(id / 4)).bile.x);
    assert.ok(distance(0) < 0 && Math.abs(distance(1) - 1) < 1e-6);
    const feeders = parts.filter(({ p: q }) => q.canal === id && q.feederAt !== undefined);
    assert.equal(feeders.length, 3);
    const knots = p.curve.getLengths((p.curve.points.length - 1) * 32);
    for (const { p: q, distance: side } of feeders) {
      assert.equal(q.curve.points.at(-1), p.curve.points[q.feederAt!]);
      const t = knots[q.feederAt! * 32] / knots.at(-1)!;
      assert.ok(Math.abs(side(1) - distance(t)) < 1e-6);
      assert.ok(side(0) < side(1));
    }
    scene.update(f, 0, 0, "", 1);
    scene.group.updateMatrixWorld(true);
    const ray = new T.Raycaster(p.curve.getPointAt(0.8).addScaledVector(camera, 25), camera.clone().negate());
    const target = scene.pick(ray);
    assert.equal(target, "canal-" + id);
    const view = address("sinusoids", "portal-glucose", target);
    const select = studyFor("liver", view, "meal", true)!;
    assert.equal(select.canal, id);
    assert.equal(select.replay, undefined);
    const trace = studyFor("liver", view + "~trace", "meal", true)!;
    assert.equal(trace.targetGroup, "bile");
    assert.equal(trace.lobularCell, undefined);
    assert.equal(trace.replay?.label(0.38), "Spread");
    scene.update(f, 0, 0, trace.target, 1, 0.38, false, trace);
  }
  const bad = studyFor("liver", "sinusoids~liver-cut~canal-24~trace", "meal")!;
  assert.equal(bad.canal, undefined);
  assert.equal(bad.replay, undefined);
  scene.dispose();
});

test("one bile salt leaves a shared liver surface and stays in a held pump", () => {
  const path = "sinusoids~portal-glucose~canal-2~trace";
  const d = studyFor("liver", address("canaliculus", path), "meal")!;
  const lock = studyFor("liver", variant(d, "held", "pump"), "meal")!;
  const salt = studyFor("liver", targetAddress(lock, "salt"), "meal")!;
  assert.equal(salt.blocked, true);
  assert.equal(salt.parent, path);
  assert.equal(salt.target, "salt");
  const f = timeline("meal", 75, false, null, "mixed")[48];
  const s = grooveScene();
  const pick = (x: number, y: number) =>
    s.pick(new T.Raycaster(new T.Vector3(x, y, 3), new T.Vector3(0, 0, -1)));
  try {
    for (const t of [0.06, 0.24, 0.46, 0.68, 0.94]) {
      s.update(f, 0, 0, "", 1, t, false, d);
      s.group.updateMatrixWorld(true);
      const q = saltCrossingAt(t);
      assert.equal(pick(q.position.x, q.position.y), "salt");
      assert.equal(pick(-1.8, 0.3), "source");
      assert.equal(pick(1.5, 0.5), "neighbour");
      assert.equal(pick(0, 1.17), "seam");
      assert.equal(pick(-1.33, 0.106), "pump");
      assert.equal(pick(0.93, 0.01), "brush");
      assert.equal(pick(0, 0), "bile");
    }
    const end = s.follow!.clone();
    assert.ok(end.z < -1 && end.x > -0.4);
    s.update(f, 0, 0, "", 1, 0.94, false, lock);
    const trapped = s.follow!.clone();
    assert.ok(trapped.z > 0 && trapped.x < -1.2);
    s.update(f, 0, 0, "", 1, 0.24, false, d);
    assert.deepEqual(s.follow, trapped);
    s.update(f, 0, 0, "", 1, 0.94, false, d);
    assert.deepEqual(s.follow, end);
  } finally {
    s.dispose();
  }
});

test("the bile salt pump uses both reference poses and one clock across magnifications", () => {
  const d = studyFor("liver", "canaliculus~sinusoids!body!canal-15!trace~pump", "meal")!;
  const inside = studyFor("liver", pumpStructure(address(d.kind, d.parent, d.target)), "meal")!;
  const stop = studyFor("liver", variant(inside, "held", "lobes"), "meal")!;
  const pickSalt = studyFor("liver", targetAddress(stop, "salt"), "meal")!;
  const back = studyFor("liver", pickSalt.parent, "meal")!;
  const cache = new Map<StudyKind, SceneClock>();
  const clip = clockFor(cache, d, false)!;
  clip.seek(0.678);
  assert.equal(back.blocked, true);
  assert.equal(back.parent, d.parent);
  assert.equal(back.target, "pump");
  assert.equal(clockFor(cache, inside, false), clip);
  assert.equal(clockFor(cache, back, false)?.current, 0.678);
  assert.equal(stop.replay!.label(0.678), "No release");
  const f = timeline("meal", 75, false, null, "mixed")[48];
  const s = bsepScene(),
    pick = (x: number, y: number) =>
      s.pick(new T.Raycaster(new T.Vector3(x, y, 11), new T.Vector3(0, 0, -1)));
  const show = (t: number, cut: number, held = false) => {
    s.update(f, 0, 0, "", cut, t, false, held ? stop : inside);
    s.group.updateMatrixWorld(true);
    const q = bsepAt(t, held);
    const traces = s.group.getObjectsByProperty("name", "tunnel") as T.Mesh[];
    assert.equal(traces.length, 5);
    for (const run of traces) assert.equal(run.morphTargetInfluences![0], q.close);
    assert.equal(q.close, saltCrossingAt(t, held).close);
    return q;
  };
  try {
    show(0.246, 0);
    assert.equal(pick(0, 0), "lipids");
    const bound = show(0.246, 1);
    assert.equal(bound.close, 0);
    assert.equal(bound.offset.length(), 0);
    assert.equal(pick(0, 0), "salt");
    assert.equal(pick(-7, 1.67), "lobes");
    assert.equal(pick(-0.93, 1.53), "tunnel");
    assert.equal(show(0.678, 1).close, 1);
    assert.equal(pick(0, 0), "tunnel");
    assert.equal(pick(5.18, 0), "salt");
    assert.deepEqual(show(0.678, 1, true), bound);
    assert.equal(pick(0, 0), "salt");
  } finally {
    s.dispose();
  }
});

test("the gallbladder contracts against a fixed cystic duct and the exposed tissue remains selectable", () => {
  const model = timeline("meal", 75, false, null, "mixed");
  const peak = dischargePeak(model);
  assert.equal(peak, 40);
  assert.ok(model[peak].bileStore > 80 && model.at(-1)!.bileStore < 23);
  assert.ok(model.at(-1)!.bileRelease < model[peak].bileRelease);
  const path = address("biliary", "sinusoids~body~canal-2~trace", "reservoir");
  for (const region of ["liver", "gut", "pancreas", "gallbladder"] as const) {
    const d = studyFor(region, address("bile-pouch", path), "meal", true)!;
    const selected = studyFor(region, targetAddress(d, "cystic"), "meal", true)!;
    assert.equal(selected.parent, path);
    assert.equal(siteTrace(selected), "bileRelease");
  }
  const s = pouchScene();
  const show = (i: number, cut: number) => {
    s.update(model[i], 0, 0, "", cut);
    s.group.updateMatrixWorld(true);
  };
  const pick = (x: number, y: number) =>
    s.pick(new T.Raycaster(new T.Vector3(x, y, 70), new T.Vector3(0, 0, -1)));
  const surface = (id: string) => s.group.getObjectByName(id) as T.Mesh;
  function row(mesh: T.Mesh, first: boolean, j: number) {
    const uv = mesh.geometry.getAttribute("uv");
    let index = 0;
    while (uv.getX(index) < 0.999) index++;
    const k = j * (index + 1) + (first ? 0 : index);
    return mesh.localToWorld(mesh.getVertexPosition(k, new T.Vector3()));
  }
  try {
    show(0, 0);
    assert.equal(pick(0, 0), "wall");
    const duct = surface("cystic"),
      neck = surface("neck"),
      tip = row(duct, true, 3);
    for (const t of [0, peak, 240]) {
      show(t, 0.76);
      assert.equal(pick(0, 0), "bile");
      assert.equal(pick(28, 9), "neck");
      assert.equal(pick(32, 5), "cystic");
      assert.ok(row(duct, true, 3).distanceTo(tip) < 0.0001);
      for (let j = 0; j < 240; j += 13)
        assert.ok(row(duct, false, j).distanceTo(row(neck, true, j)) < 0.0001);
    }
    show(peak, 0.76);
    assert.equal(pick(0, -4), "folds");
    show(peak, 0);
    assert.equal(pick(0, 0), "wall");
  } finally {
    s.dispose();
  }
});

test("the gallbladder trip looks into the shared duct from the same meal and returns to the chosen fold", () => {
  const path = address(
    "bile-pouch",
    address("biliary", "sinusoids~body~canal-2~trace", "reservoir"),
    "folds",
  );
  const d = studyFor("liver", address("bile-pouch", path), "meal", true)!;
  assert.equal(d.parent, path);
  assert.equal(stepsOf(d).length, 6);
  const selected = studyFor("liver", targetAddress(d, "common"), "meal", true)!;
  assert.equal(selected.parent, path);
  assert.equal(selected.lumen, true);
  assert.equal(studyFor("liver", selected.parent, "meal", true)?.target, "folds");
  const camera = new T.Raycaster(new T.Vector3(0, 0, passageEye.radius), new T.Vector3(0, 0, -1));
  const s = pouchScene(),
    model = timeline("meal", 75, false, null, "mixed");
  try {
    for (const i of [0, 48, 240]) {
      const show = (t: number) => {
        s.update(model[i], 0, 0, "", 0.76, t, false, d);
        s.group.updateMatrixWorld(true);
        return s.pick(camera);
      };
      assert.equal(show(0.1), "folds");
      assert.equal(show(0.54), "neck");
      assert.equal(show(0.77), "cystic");
      assert.equal(show(1), "common");
      assert.equal(show(0.1), "folds");
      s.update(model[i], 0, 0, "", 0);
      s.group.updateMatrixWorld(true);
      assert.equal(s.pick(new T.Raycaster(new T.Vector3(0, 0, 55), new T.Vector3(0, 0, -1))), "wall");
      assert.equal(s.group.getObjectByName("common")!.visible, false);
    }
  } finally {
    s.dispose();
  }
});

import { bilePosition, bileDistance, storedRoute } from "../../app/body/bileRoute";
import { bilePathScene } from "../../app/body/pancreaticJourney";

test("stored bile crosses the cystic junction and reaches the exact illustrated intestinal outlet", () => {
  const from = address("bile-pouch", address("bile-pouch", "biliary~~reservoir", "neck"), "cystic");
  const view = address("bile-route", from);
  const d = studyFor("gallbladder", view, "meal", true)!;
  const selected = studyFor("gallbladder", targetAddress(d, "sample"), "meal", true)!;
  assert.equal(selected.parent, from);
  assert.equal(siteTrace(selected), "bileRelease");
  assert.match(stepsOf({ ...d, bileQuiet: true })[0].what, /No bile/);
  assert.match(stepsOf(d)[0].what, /bright yellow/);
  assert.equal(studyFor("gallbladder", view, "meal", false), null);
  const s = bilePathScene(),
    model = timeline("meal", 75, false, null, "mixed");
  try {
    assert.ok(bilePosition(0.218).distanceTo(new T.Vector3(...storedRoute[6])) < 0.03);
    assert.ok(bilePosition(1).distanceTo(new T.Vector3(...ductEnds.bile.at(-1)!)) < 1e-5);
    assert.ok(bilePosition(1).distanceTo(ductOpening.origin) < 0.24);
    for (let i = 1; i <= 100; i++) assert.ok(bileDistance(i / 100) > bileDistance((i - 1) / 100));
    for (const t of [0.069, 0.218, 0.38, 0.625, 0.85, 0.991, 0.38]) {
      for (const f of [model[0], model[40], model[240]]) {
        s.update(f, 0, 0, "", 1, t, false, { ...d, lumen: true });
        s.group.updateMatrixWorld(true);
        const point = bilePosition(t);
        assert.ok(point.distanceTo(s.follow!) < 0.001);
        const ray = new T.Raycaster(point.clone().add(new T.Vector3(0, 0, 10)), new T.Vector3(0, 0, -1));
        assert.equal(s.pick(ray), "sample");
      }
    }
  } finally {
    s.dispose();
  }
});

test("Search separates bile production, storage, and food-triggered discharge", () => {
  const gland = findScenes("gallbladder", null);
  assert.deepEqual(gland.slice(0, 2).map(sceneKey), ["bile-pouch", "inside-bile"]);
  assert.equal(insideViews.includes(previewId(gland[0])), false);
  assert.equal(insideViews.includes(previewId(gland[1])), true);
  assert.ok(studyFor(gland[1].region, gland[1].view, "run")?.lumen);
  for (const [term, key] of [
    ["bile channel", "bile-channel"],
    ["pancreatic juice", "juice-path"],
    ["bile salt pump", "bsep"],
    ["canaliculus", "canaliculus"],
    ["cystic duct", "bile-route"],
  ]) {
    const d = findScenes(term, "Digestion", "meal", true).find((x) => sceneKey(x) === key);
    assert.ok(d, key);
    const travel = key === "juice-path" || key === "bile-route";
    assert.equal(available(d, "drink"), !travel);
    assert.equal(available(d, "meal", false), !travel);
    assert.ok(nearOrgan(d, d.region));
    if (travel) assert.ok(nearOrgan(d, "gut", "biliary"));
    if (key === "bile-channel") assert.equal(studyFor("liver", d.view, "meal", true)?.canal, 2);
  }
});

test("Following the mucus pair preserves the incoming pulse and changes the gel from below", () => {
  const path = "gastric-fluid~antrum!cutaway!juice";
  const wide = studyFor("stomach", path, "meal", true)!;
  const gel = studyFor("stomach", variant({ ...wide, parent: path }, "gel", ""), "meal", true)!;
  const low = studyFor("stomach", variant(gel, "gel-low", "lining"), "meal", true)!;
  assert.equal(variant(gel, "gel", ""), "gastric-fluid~gastric-fluid!antrum%21cutaway%21juice~~gel");
  assert.ok(gel.byGel && !gel.blocked && low.byGel && low.blocked);
  assert.equal(gel.parent, path);
  assert.equal(studyFor("stomach", targetAddress(low, "near"), "meal", true)?.blocked, true);
  assert.equal(studyFor("stomach", targetAddress(gel, "blood"), "meal", true)?.target, "blood");
  assert.equal(studyFor("stomach", targetAddress(gel, "crumb"), "drink", false)?.target, "");
  const scene = juiceScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const cut = scene.group.getObjectByName("lining")!.parent!.parent!;
  const gelFace = cut.children.find((o) => o.name === "gel") as T.Mesh;
  const stream = scene.group.children.filter(
    (m): m is T.Mesh<T.BufferGeometry, T.ShaderMaterial> =>
      m instanceof T.Mesh && m.name === "juice" && m.material instanceof T.ShaderMaterial,
  );
  assert.equal(stream.length, 3);
  const draw = (t: number, d: typeof gel) => {
    scene.update(f, 1, 0, d.target, 0, t, false, d);
    assert.ok(gelFace.visible);
    assert.ok(
      scene.follow!.distanceTo(
        nearAt(t)
          .add(scene.group.position)
          .add(new T.Vector3(0, -13.4, 0)),
      ) < 1e-6,
    );
    assert.ok(stream.every((m) => m.visible === (t > 0.045 && t < 0.77)));
    return Array.from(gelFace.geometry.getAttribute("color").array);
  };
  draw(0.019, gel);
  const mid = draw(0.44, gel);
  const incoming = () => stream.map((m) => Array.from(m.geometry.getAttribute("position").array));
  const first = incoming();
  draw(0.54, gel);
  assert.notDeepEqual(incoming(), first);
  assert.notDeepEqual(draw(0.44, low), mid);
  assert.deepEqual(incoming(), first);
  assert.notDeepEqual(draw(0.98, low), draw(0.98, gel));
  assert.equal(bufferReading(barrierAt(0.98, true), 1), "Acid present");
  assert.equal(bufferReading(barrierAt(0.98, false), 1), "Buffered");
  assert.deepEqual(draw(0.44, gel), mid);
  scene.dispose();
});

test("Explore opens three journeys without introducing fermentation into the wrong sample", () => {
  const acid = findScenes("bicarbonate", null, "drink").find((d) => d.preset === "mucus-pulse")!;
  const filter = findScenes("albumin", null, "run").find((d) => d.preset === "renal-glucose")!;
  const fuel = findScenes("butyrate", null).find((d) => d.preset === "fibre-fuel")!;
  assert.ok(studyFor("stomach", acid.view, "drink")?.byGel);
  assert.equal(studyFor("kidneys", filter.view, "run")?.filterTrack, "glucose");
  assert.ok(studyFor("gut", fuel.view, "meal")?.fuelStep);
  assert.ok(!available(fuel, "meal", true, false, false));
  assert.ok(!available(fuel, "drink", false, false, true));
  assert.ok(findScenes("fuel", null, "meal", true, false, true).includes(fuel));
  for (const d of [acid, filter, fuel]) {
    assert.ok(nearOrgan(d, d.region));
    assert.ok(firstLook.includes(previewId(d)));
    assert.equal(new URL(sampleFor(d).href, "http://localhost").searchParams.get("view"), d.view);
  }
});

import { boundary as exchangeBoundary } from "../../app/body/circuitExchange";
test("The red cell bends into both exchanging reaches without shrinking or piercing either wall", () => {
  const lens = circuitCell(),
    f = timeline("run", 60)[48];
  const cell = lens.group.getObjectByName("cell") as T.Mesh;
  const walls = [lens.group.getObjectByName("air wall")!, lens.group.getObjectByName("working fibre")!];
  const { vertices, measures } = cellDimensions(cell),
    base = measures();
  try {
    for (let i = 0; i <= 240; i++) {
      lens.update(f, 0, 0, "", 1, i / 240);
      const sample = measures();
      assert.ok(Math.abs(sample.volume / base.volume - 1) < 0.004);
      assert.ok(Math.abs(sample.area / base.area - 1) < 0.012);
      assert.deepEqual(cell.scale.toArray(), [1, 1, 1]);
      const wall = walls.find((o) => o.visible);
      if (!wall) continue;
      const side = wall === walls[0] ? 1 : -1;
      let radius = 0;
      for (const p of vertices) {
        p.applyMatrix4(cell.matrix);
        radius = Math.max(radius, Math.abs(p.y - cell.position.y));
        const gap = side * (wall.position.y - p.y) + exchangeBoundary(p.x - wall.position.x);
        assert.ok(gap > 0.005);
      }
      if (Math.abs(wall.position.y) < 0.19) assert.ok(radius < 0.41);
    }
  } finally {
    lens.dispose();
  }
});
test("The oxygen lens opens only the wall at the exchanging end and keeps the red cell in blood", () => {
  const lens = circuitCell();
  const cell = lens.group.getObjectByName("cell") as T.Mesh;
  const air = lens.group.getObjectByName("air wall")!,
    muscle = lens.group.getObjectByName("working fibre")!;
  const stream = lens.group.getObjectByName("stream") as T.InstancedMesh;
  const cargo = [...new Set(lens.group.getObjectsByProperty("name", "oxygen").map((m) => m.parent!))];
  const frame = timeline("run", 60)[48];
  const pose = (t: number) => {
    lens.update(frame, 0, 0, "", 1, t);
    return [
      cell.matrix.toArray(),
      cargo.filter((p) => p.visible).map((p) => p.position.toArray()),
      stream.visible ? Array.from(stream.instanceMatrix.array) : [],
    ];
  };
  const blood = pose(0.36);
  assert.ok(!air.visible && !muscle.visible && stream.visible);
  pose(0.73);
  assert.ok(!air.visible && !muscle.visible && stream.visible);
  assert.deepEqual(pose(0.36), blood);
  for (const [from, to, side] of [
    [0.02, 0.105, 1],
    [0.497, 0.588, -1],
  ]) {
    const first = pose(from);
    let arrived = false,
      through = false;
    for (let i = 0; i <= 36; i++) {
      const t = from + ((to - from) * i) / 36;
      pose(t);
      assert.equal(air.visible, side === 1);
      assert.equal(muscle.visible, side === -1);
      assert.equal(stream.visible, false);
      const wall = side === 1 ? air : muscle;
      const edge = wall.position.y * side;
      assert.equal(cell.morphTargetInfluences!.at(-1), 1);
      for (const pair of cargo) {
        if (!pair.visible) continue;
        const y = side * pair.position.y;
        if (y > edge + 0.215) arrived = true;
        if (y > edge + 0.01 && y < edge + 0.115) through = true;
      }
    }
    assert.ok(arrived && through);
    assert.deepEqual(pose(from), first);
  }
  lens.dispose();
});

import { holdCircuit } from "../../app/body/circuitStops";
import { oxygenPressure, oxygenFraction } from "../../app/simulation/transport";
test("the oxygen circuit opens equal volumes and one protein at the same stop", () => {
  const data: Series = {
    frames: timeline("run", 60, false, "hemoglobin"),
    reference: timeline("run", 60),
    resting: [],
    trial: "hemoglobin",
    dose: 60,
    id: "run",
  };
  const i = 48;
  const trip = studyFor("vessels", "oxygen-loop~exercise~left", "run")!;
  for (const at of [0, 0.061, 0.237, 0.37, 0.54, 0.718, 0.865, 1]) {
    const handle = holdCircuit(trip, at);
    for (const lane of ["reference", "current"] as const) {
      const f = lane === "reference" ? data.reference[i] : data.frames[i];
      const local = runSample(f, at);
      const view = address("capacity", handle, lane + "-4");
      const d = studyFor("vessels", view, "run")!;
      setBloodExample(d, data, i);
      assert.equal(d.tripAt, at);
      assert.deepEqual(heldCircuit(d.parent), { at, view: "oxygen-loop~exercise~left" });
      assert.deepEqual(d.metrics, ["hemoglobin", "capacity"]);
      const field = globinField(f, d.sample, d.tripAt);
      assert.equal(field.content, local.content);
      assert.equal(field.count, lane === "reference" ? 10 : 7);
      assert.equal(d.referenceReadings, lane === "reference");
      if (at === 0.061 || at === 0.54) {
        assert.ok(local.filled > 0 && local.filled < 1);
        const expected = 100 * oxygenFraction(oxygenPressure(local.content / 1000, f.hemoglobin / 15));
        assert.ok(Math.abs(field.saturation - expected) < 1e-6);
      } else
        assert.equal(
          field.saturation,
          at === 0.718 ? f.muscleSaturation : at === 0.237 || at === 0.37 ? f.saturation : f.venousSaturation,
        );
      const protein = studyFor("vessels", address("hemoglobin", view, "oxygen"), "run")!;
      setBloodExample(protein, data, i);
      assert.equal(protein.loadedSites, field.amounts[4]);
      assert.equal(protein.referenceReadings, d.referenceReadings);
      assert.equal(protein.tripAt, at);
      assert.equal(protein.parent, view);
      assert.ok(!protein.note.includes("Switch"));
    }
  }
});

import { carbonForm, carbonBalance, returnTime } from "../../app/body/carbonStudy";
import { carbonPath } from "../../app/body/carbonTrail";
import * as exerciseCarbon from "../../app/simulation/engine";
import { totalSubstance as totalInBlood } from "../../app/simulation/transport";
test("carbon return uses the same ten second window for muscle, all production and clearance", () => {
  const state = exerciseCarbon.createBody(),
    frames = timeline("run", 60);
  exerciseCarbon.applyAction(state, { kind: "environment", values: { exercise: 0.6 } });
  assert.equal(frames[0].carbonMade, 0);
  assert.equal(frames[0].clearance, 0);
  for (let i = 1; i <= 130; i++) {
    if (i === 121) exerciseCarbon.applyAction(state, { kind: "environment", values: { exercise: 0 } });
    const before = totalInBlood(state, "carbonDioxide");
    const f = frames[i],
      prev = state.transport.musclePassage.produced;
    exerciseCarbon.advance(state, 10);
    const after = totalInBlood(state, "carbonDioxide");
    assert.ok(f.muscleCarbon > 0 && f.muscleCarbon < f.carbonMade);
    assert.ok(Math.abs(f.muscleCarbon - (state.transport.musclePassage.produced - prev) * 6) < 0.00001);
    assert.ok(Math.abs((after - before) * 6 - (f.carbonMade - f.clearance)) < 0.00001);
  }
  assert.ok(frames[1].carbonMade > frames[1].clearance);
  assert.ok(Math.abs(frames[48].carbonMade - frames[48].clearance) < 3);
  assert.ok(frames[121].clearance > frames[121].carbonMade * 2);
  assert.match(carbonBalance(frames[121]), /earlier/);
});
test("carbon return changes form in the cell and visits the corresponding anatomical stops", () => {
  const original = studyFor("vessels", "oxygen-loop~exercise~vein", "run")!;
  const held = holdCircuit(original, 0.422003);
  const view = address("oxygen-loop", held, "right");
  const d = studyFor("vessels", view, "run")!;
  assert.ok(d.carbonLoop);
  assert.equal(d.parent, held);
  assert.equal(stepsOf(d).length, 8);
  const frames = timeline("run", 60),
    lens = circuitCell();
  const f = frames[48];
  const pose = (time: number) => {
    lens.update(f, 0, 0, "", 1, time, false, d);
    return [...new Set(lens.group.getObjectsByProperty("name", "carbon").map((m) => m.parent!))].map((o) =>
      o.position.toArray(),
    );
  };
  const start = pose(0.052);
  assert.equal(start.length, 2);
  assert.ok(start.every((p) => p[1] < -0.29 && Math.abs(p[0]) < 0.44));
  assert.ok(Math.abs(start[0][0] - start[1][0]) > 0.33);
  assert.ok(pose(0.121).every((p) => Math.abs(p[0]) < 0.2));
  assert.ok(pose(0.44).every((p) => Math.abs(p[0]) > 0.35));
  assert.ok(pose(0.86).every((p) => Math.abs(p[0]) < 0.2));
  assert.ok(pose(0.96).every((p) => p[1] > 0.44));
  assert.deepEqual(pose(0.052), start);
  assert.equal(carbonForm(0.42), "HCO₃⁻");
  assert.equal(carbonForm(0.96), "CO₂");
  assert.equal(carbonPath(0.36).plasma, 1);
  for (const [time, key] of [
    [0, "muscle"],
    [0.25, "vein"],
    [0.5, "right"],
    [0.68, "pulmonary"],
    [0.76, "lung"],
    [1, "lung"],
  ] as const) {
    const stop = visitStop(d, time, false);
    assert.equal(stop.key, key);
    assert.equal(stop.t, returnTime(time));
    const child = studyFor(stop.organ, stop.view, "run")!;
    assert.deepEqual(heldCircuit(child.parent), { at: time, view });
  }
  lens.update(f, 0, 0, "", 1, 0.069, false, original);
  assert.ok(lens.group.getObjectsByProperty("name", "carbon").every((o) => !o.parent!.visible));
  assert.ok(lens.group.getObjectsByProperty("name", "oxygen").some((o) => o.parent!.visible));
  lens.dispose();
});

import { shiftPose, shiftScene } from "../../app/body/redCellShift";
import { exchangeSeat } from "../../app/body/carbonCellStudy";
import carbonFold from "../../app/body/carbonFold.json" with { type: "json" };

test("the red cell returns each molecular carrier through the same pocket in the opposite direction", () => {
  const xyz = (x: number[]) => new T.Vector3(...x).multiplyScalar(0.01);
  const z = xyz(carbonFold.enzyme.zinc),
    co2 = xyz(carbonFold.enzyme.carbon);
  assert.ok(z.distanceTo(co2) < 0.4);
  assert.equal(carbonFold.enzyme.surface.f.length, 9000);
  const site = xyz(carbonFold.exchange[1].site).add(new T.Vector3(0.74, 1.63, 0));
  assert.ok(shiftPose(0.68).carbon.distanceTo(site) < 0.9);
  assert.ok(shiftPose(0.661).carbon.distanceTo(site) < 1e-6);
  assert.ok(shiftPose(0.826).chloride.distanceTo(site) < 1e-6);
  assert.ok(shiftPose(0.305).carbon.distanceTo(co2.add(new T.Vector3(-4.21, -3.45, 0))) < 1e-6);
  for (let i = 0; i <= 100; i++) {
    const a = shiftPose(i / 100),
      b = shiftPose((100 - i) / 100, true);
    for (const k of ["carbon", "proton", "water", "chloride"] as const)
      assert.ok(a[k].distanceTo(b[k]) < 1e-6);
    assert.ok(Math.abs(a.form - b.form) < 1e-6 && Math.abs(a.open - b.open) < 1e-6);
  }
  assert.equal(shiftPose(0.29).open, 0);
  assert.equal(shiftPose(0.74).open, 1);
  assert.equal(shiftPose(1).open, 0);
  assert.ok(shiftPose(1).chloride.y < 0 && shiftPose(1).carbon.y > 5);
});
test("the red cell pick respects the pocket cut and retains the held circulation on both sides", () => {
  const original = studyFor("vessels", "oxygen-loop~exercise~vein", "run")!;
  const co2 = studyFor("vessels", address("oxygen-loop", holdCircuit(original, 0.54), "right"), "run")!;
  const parent = holdCircuit(co2, 0.88);
  const a = studyFor("vessels", address("gas-cell", parent), "run")!;
  const b = studyFor("vessels", variant(a, "lung", "exchanger"), "run")!;
  const c = studyFor("vessels", targetAddress(b, "enzyme"), "run")!;
  assert.ok(c.gasToAir && c.target === "enzyme");
  assert.equal(c.parent, parent);
  assert.equal(heldCircuit(c.parent)!.at, 0.88);
  assert.equal(stepsOf(c).length, 5);
  assert.match(stepsOf(c)[3].name, /CO₂/);
  assert.ok(!exchangeSeat(0.13).lung && exchangeSeat(0.13).at > 0.31);
  assert.ok(exchangeSeat(0.88).lung && exchangeSeat(0.88).at > 0.66);
  const f = timeline("run", 60)[48],
    s = shiftScene();
  const pick = (t: number, x: number, y: number, cut = 1) => {
    s.update(f, 0, 0, "", cut, t, false, a);
    s.group.updateMatrixWorld(true);
    return s.pick!(new T.Raycaster(new T.Vector3(x, y, 18), new T.Vector3(0, 0, -1)));
  };
  assert.equal(pick(0.32, -4.21, -3.45), "carbon");
  assert.equal(pick(0.066, -6.66, 1.63, 0), "lipids");
  const q = shiftPose(0.075).carbon;
  assert.equal(pick(0.075, q.x, q.y), "carbon");
  assert.equal(pick(0.335, 5.52, 5.95), "chloride");
  assert.equal(pick(0.91, -4.21, -3.45, 0), "enzyme");
  const exchange = s.group.getObjectsByProperty("name", "exchanger") as T.Mesh[];
  assert.equal(exchange.length, 6);
  for (const t of [0.33, 0.74, 0.91, 0.74, 0.33]) {
    s.update(f, 0, 0, "exchanger", 1, t, false, a);
    assert.ok(exchange.every((m) => m.morphTargetInfluences![0] === shiftPose(t).open));
  }
  s.dispose();
});

for (const k of ["pulmonary", "aortic"] as const)
  test(k + " cusps retain the hinge while the moving sheet clears the arterial wall", () => {
    const origin = valveOrigin(k),
      axis = valveNormal(k);
    const g = outflowShape(k),
      m = new T.MeshBasicMaterial({ side: T.DoubleSide }),
      wall = new T.Mesh(g, m);
    const ray = new T.Raycaster();
    // Compare the two rendered surfaces, independently of the analytic hinge.
    const gap = (point: T.Vector3) => {
      const z = point.clone().sub(origin).dot(axis);
      const start = origin.clone().addScaledVector(axis, z);
      const dir = point.clone().sub(start),
        r = dir.length();
      ray.set(start, dir.normalize());
      return ray.intersectObject(wall)[0].distance - r;
    };
    for (const id of leafletIds.filter((id) => leafletGroup(id) === k)) {
      const sheet = valveLeaflet(k, id);
      const rim = sheet.getAttribute("rim"),
        width = (rim.array as Float32Array).findIndex((t) => t > 0);
      const at = (i: number, key: string) => new T.Vector3().fromBufferAttribute(sheet.getAttribute(key), i);
      for (const fraction of [0.1875, 0.5, 0.8125]) {
        const i = Math.round(fraction * (width - 1));
        const start = at(i, "position");
        assert.ok(at(i, "opened").distanceTo(start) < 1e-4);
        const join = gap(start);
        assert.ok(join > -0.29 && join < 0.02, id + " attachment " + join);
        const belly = i + Math.round((rim.count / width - 1) * 0.5) * width;
        for (const state of ["position", "opened"]) {
          const space = gap(at(belly, state));
          assert.ok(space > 0.52, id + " " + state + " pocket " + space);
        }
      }
      sheet.dispose();
    }
    g.dispose();
    m.dispose();
  });

import { pulmonaryCells, branchSamples, perBeat, streamSpin } from "../../app/body/pulmonaryCells";

test("After pulmonary closure the column clears the seal and continues down both branches across the beat boundary", () => {
  const sample = pulmonaryCells(),
    p = new T.Vector3(),
    q = new T.Vector3();
  const axis = valveNormal("pulmonary"),
    origin = valveOrigin("pulmonary");
  for (const heartRate of [72, 138, 170]) {
    const c = heartCycle({ heartRate, strokeVolume: 90, map: 101, sympathetic: 0.62 });
    for (const t of [0.54, 0.72, 0.89]) {
      const f = lungFlowAt(c, t),
        g = lungFlowAt(c, t + 0.01);
      assert.equal(f.valve.flux, 0);
      assert.ok(g.lungs.progress > f.lungs.progress);
      let count = 0,
        widest = 0;
      for (let branch = 0; branch < 2; branch++)
        for (let i = 0; i < branchSamples; i++) {
          const a = sample(f, 0, branch, i, p);
          if (a < 0.24) continue;
          const z = q.copy(p).sub(origin).dot(axis),
            r = q.addScaledVector(axis, -z).length();
          if (z <= 0 || z >= 9 || r >= 10) continue;
          assert.ok(z - a > 4, "no visible pile-up over the seal");
          widest = Math.max(widest, r);
          sample(g, 0, branch, i, q);
          assert.ok(q.distanceTo(p) > 0.005);
          count++;
        }
      assert.ok(count >= 3 && widest > 4);
    }
    const end = lungFlowAt(c, 1 - 1e-9),
      start = lungFlowAt(c, 0);
    for (let b = 0; b < 2; b++) {
      let continued = 0;
      for (let i = 0; i < branchSamples - perBeat; i++) {
        const a = sample(end, swing(c, "pulmonary", 1 - 1e-9), b, i, p);
        if (a <= 0.1) continue;
        const next = sample(start, swing(c, "pulmonary", 0), b, i + perBeat, q);
        assert.ok(Math.abs(next - a) < 1e-5);
        assert.ok(p.distanceTo(q) < 1e-4);
        assert.ok(Math.abs(streamSpin(b, i, p) - streamSpin(b, i + perBeat, q)) < 1e-5);
        continued++;
      }
      assert.ok(continued > perBeat / 2);
    }
  }
});

import { mealCurrent } from "../../app/body/gastricTiming";
import { returningAt } from "../../app/body/outletFragments";

test("Suspended food stays in the moving cut face as the stomach squeezes and empties", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  const scene = stomachScene();
  const solids = scene.group.children.filter((m) => m.userData.suspended) as T.InstancedMesh[];
  const matrix = new T.Matrix4(),
    point = new T.Vector3(),
    size = new T.Vector3();
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 0, -1));
  const sample = (frame: (typeof meal)[number], phase: number) => {
    scene.update(frame, 0, 0, "", 1, phase * squeezeSeconds);
    const face = scene.group.children.find((m) => m.visible && m.userData.poolFace) as T.Mesh;
    const surface = new T.Mesh(face.geometry, new T.MeshBasicMaterial({ side: T.DoubleSide }));
    let count = 0;
    const near: number[] = [];
    for (const pieces of solids) {
      if (!pieces.visible) continue;
      count += pieces.count;
      for (let j = 0; j < pieces.count; j += 5) {
        pieces.getMatrixAt(j, matrix);
        point.setFromMatrixPosition(matrix);
        size.setFromMatrixScale(matrix);
        ray.ray.origin.set(point.x, point.y, 120);
        const distance = Math.min(...ray.intersectObject(surface).map((hit) => point.distanceTo(hit.point)));
        assert.ok(distance < 0.58 * size.x + 0.09, `fragment offset ${distance}, radius ${size.x}`);
        near.push(...point.toArray());
      }
    }
    surface.material.dispose();
    assert.equal(count, gastricState(frame).particles);
    return near;
  };
  try {
    const first = sample(meal[2], 0.18);
    assert.ok(first.length > 30);
    const mid = sample(meal[48], 0.67);
    assert.notDeepEqual(sample(meal[48], 0.87), mid);
    assert.ok(sample(meal[200], 0.68).length < mid.length);
    assert.deepEqual(sample(timeline("drink", 600)[0], 0.65), []);
    assert.deepEqual(sample(meal[2], 0.18), first);
  } finally {
    scene.dispose();
  }
});

test("Pigment and fine food share a reversible forward push and a returning center current inside the pool", () => {
  const scene = stomachScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  const sample = (phase: number) => {
    scene.update(f, 0, 0, "", 1, squeezeSeconds * phase);
    const face = scene.group.children.find((m) => m.visible && m.userData.poolFace) as T.Mesh;
    const uv = face.geometry.getAttribute("uv");
    const { approach, rebound } = returningAt(gastricMotion(gastricState(f), squeezeSeconds * phase).phase);
    const flow = mealCurrent(approach, rebound, gastricState(f).fill);
    // Move the material painted at a vertex back to the displayed point.
    for (const i of [0, 14, 27, 42, 54])
      for (const j of [0, 10, 42, 68, 88]) {
        const k = i * 89 + j,
          v = flow.along(uv.getX(k), uv.getY(k));
        const u = flow.across(uv.getY(k), v);
        assert.ok(Math.abs(v - i / 54) < 1e-6 && Math.abs(u - j / 88) < 1e-6);
      }
    return [0.48, 0.1].map((u) => flow.along(0.58, u));
  };
  try {
    const rest = sample(0),
      passing = sample(0.73),
      returning = sample(0.872);
    assert.ok(passing[0] > rest[0] + 0.15);
    assert.ok(returning[0] < passing[0] - 0.22);
    assert.ok(returning[1] > returning[0] + 0.24);
    assert.deepEqual(sample(0.73), passing);
    assert.deepEqual(sample(1), rest);
    assert.equal(mealCurrent(1, 0.8, 0).along(0.72, 0.41), 0.72);
  } finally {
    scene.dispose();
  }
});

test("The selected villus carries material around one bend with the returning blood", () => {
  const net = villusNetwork(),
    { blood, drain, branches } = net;
  const left = branches[blood.index];
  assert.ok(left.getPoint(1).distanceTo(drain.getPointAt(blood.start)) < 1e-7);
  assert.ok(left.getTangent(1).dot(drain.getTangentAt(blood.start)) > 0.995);
  const steps: number[] = [];
  let prev = onward(net, "glucose", 0.685);
  for (let i = 1; i <= 315; i++) {
    const phase = 0.685 + 0.001 * i;
    const p = onward(net, "glucose", phase);
    steps.push(p.distanceTo(prev));
    assert.ok(p.distanceTo(onward(net, "amino", phase)) < 1e-6);
    assert.ok(p.distanceTo(onward(net, "water", phase)) < 1e-6);
    prev = p;
  }
  assert.ok(Math.max(...steps) < 1.25 * Math.min(...steps), "speed stays continuous through the join");
  assert.ok(prev.distanceTo(drain.getPoint(1)) < 1e-6);
  assert.ok(onward(net, "fat", 1).distanceTo(net.lymph.getPointAt(0.793)) < 1e-6);
  const gut = intestineScene(true),
    f = timeline("meal", 75, false, null, "mixed")[120];
  try {
    const core = gut.group.getObjectByName("villus-core")!;
    const red = core.children.find((m) => m.userData.form === "erythrocyte") as T.InstancedMesh;
    const d = studyFor("gut", "tunnel~tunnel!!villus-5680!wet-0~villus-5680~glucose", "meal", true)!;
    for (const phase of [0.685, 0.77, 0.85, 0.89, 0.92, 0.955, 1, 0.77]) {
      gut.update(f, 0, 0, d.target, 1, phase, false, d);
      gut.group.updateMatrixWorld(true);
      const gap = blood.spacing / 2,
        s = blood.distance(phase);
      const near = onward(net, "glucose", phase).applyMatrix4(core.matrixWorld);
      assert.ok(near.distanceTo(gut.follow!) < 1e-6);
      for (const ds of [-gap, gap]) {
        const p = blood.point(s + ds);
        const m = new T.Matrix4(),
          q = new T.Vector3();
        let found = false;
        for (let j = 0; j < red.count; j++) {
          red.getMatrixAt(j, m);
          if (q.setFromMatrixPosition(m).distanceTo(p) < 1e-5) found = true;
        }
        assert.ok(found, "no neighbouring cell at " + phase + " offset " + ds);
      }
    }
  } finally {
    gut.dispose();
  }
});

test("The column stays round and holds both faces on a leaning wet villus during entry and repackaging", () => {
  const gut = intestineScene(true);
  const frame = timeline("meal", 75, false, null, "mixed")[48];
  const network = villusNetwork();
  const villus = gut.group.getObjectByName("villus-core")!;
  const x = new T.Vector3(),
    y = new T.Vector3(),
    z = new T.Vector3();
  try {
    for (const path of ["tunnel~tunnel!!villus-5680!wet-0~villus-5680~", "tunnel~tunnel!passage~uptake~"]) {
      for (const kind of ["glucose", "fat"] as const) {
        const d = studyFor("gut", path + kind, "meal", true)!;
        for (const [t, h] of [
          [0.21, 1],
          [0.33, 0],
          [0.45, -1],
          [0.73, NaN],
        ]) {
          gut.update(frame, 0, 0, d.target, 1, t, false, d);
          gut.group.updateMatrixWorld(true);
          const cell = gut.group.getObjectByName("absorbing-cell")!;
          cell.matrixWorld.extractBasis(x, y, z);
          assert.ok(y.length() > 2 * x.length() && Math.abs(x.length() - z.length()) < 1e-7);
          assert.ok(Math.abs(x.dot(y)) + Math.abs(y.dot(z)) + Math.abs(z.dot(x)) < 1e-7);
          const target = onward(network, kind, t).applyMatrix4(villus.matrixWorld);
          assert.ok(gut.follow!.distanceTo(target) < 1e-6);
          if (Number.isFinite(h))
            assert.ok(cell.localToWorld(new T.Vector3(0, h, 0)).distanceTo(target) < 1e-6);
        }
      }
    }
  } finally {
    gut.dispose();
  }
});

import { inspectCrossing } from "../../app/body/depth";
test("A paused lining inspection keeps the original projection, crossing, and return path", () => {
  const leaf = studyFor(
    "gut",
    address("bend", "antrum~cutaway", "leaf-26947-blood") + "~open",
    "meal",
    true,
  )!;
  for (const view of [
    bendCrossing(leaf, "fat", 0.9923),
    "tunnel~tunnel!!villus-5680!wet-0~villus-5680~glucose",
    "tunnel~tunnel!passage~uptake~water",
  ]) {
    const experiment = view.endsWith("water") ? "drink" : "meal";
    const read = (v: string) => studyFor("gut", v, experiment, true)!;
    const original = read(view);
    assert.ok(original.transfer);
    for (const part of ["cell", "nucleus", "brush", "base", "blood", "lymph", "cargo"] as const) {
      const chosen = read(inspectCrossing(original, part));
      assert.equal(chosen.crossingPart, part);
      assert.equal(chosen.transfer, original.transfer);
      assert.equal(chosen.parent, original.parent);
      assert.equal(chosen.washAt, original.washAt);
      assert.equal(chosen.portionPhase, original.portionPhase);
      assert.equal(inspectCrossing(chosen), view);
    }
    assert.equal(read(view + "-typo").transfer, undefined);
    assert.equal(
      studyFor("gut", view + "-base", experiment === "drink" ? "meal" : "drink", true)?.crossingPart,
      undefined,
    );
  }
});

test("Fat fragments fit an opened duodenal cell and free particles stay round despite the leaning vessel", () => {
  const gut = bendScene();
  const meal = timeline("meal", 75, false, null, "mixed")[48];
  const d = studyFor(
    "gut",
    "bend~bend!antrum%21cutaway!leaf-26947!open~leaf-26947~fat-1000000",
    "meal",
    true,
  )!;
  const draw = (at: number) => {
    gut.update(meal, 0, 0, d.target, 1, at, false, { ...d, followPortion: true, lumen: true });
    gut.group.updateMatrixWorld(true);
  };
  const span = (name: string) =>
    new T.Box3().setFromObject(gut.group.getObjectByName(name)!, true).getSize(new T.Vector3());
  try {
    draw(0.33);
    const cell = gut.group.getObjectByName("absorbing-cell")!,
      width = 2 * cell.getWorldScale(new T.Vector3()).x;
    const pieces = span("lipid-products");
    assert.ok(pieces.y > 0.4 * width && pieces.y < width);
    const place = gut.follow!.clone();
    draw(0.73);
    const free = gut.group
      .getObjectByName("villus-core")!
      .children.find((a) => a.userData.form === "lipid") as T.InstancedMesh;
    assert.ok(free.count > 1);
    const local = new T.Matrix4(),
      scale = new T.Vector3();
    for (let i = 0; i < free.count; i++) {
      free.getMatrixAt(i, local);
      scale.setFromMatrixScale(local.premultiply(free.matrixWorld));
      assert.ok(scale.x > 0.01 && Math.abs(scale.x - scale.y) + Math.abs(scale.y - scale.z) < 1e-6);
    }
    assert.ok(span("chylomicron").x > pieces.y);
    draw(0.33);
    assert.ok(gut.follow!.distanceTo(place) < 1e-6);
    assert.ok(span("lipid-products").distanceTo(pieces) < 1e-6);
  } finally {
    gut.dispose();
  }
});

import { isletBranches, isletPaths } from "../../app/body/isletBed";
test("Islet branches meet the opened channel and red cell paths remain connected", () => {
  const branches = isletBranches(),
    seen = new Set<number>();
  for (const path of isletPaths) {
    const route = path.map((i) => {
      seen.add(i);
      return branches[i];
    });
    assert.ok(route[0].path.getPoint(1).distanceTo(isletVessel(0)) < 1e-5);
    assert.ok(route.at(-1)!.path.getPoint(0).distanceTo(isletVessel(1)) < 1e-5);
    for (let i = 1; i < route.length; i++) {
      assert.ok(route[i - 1].path.getPoint(1).distanceTo(route[i].path.getPoint(0)) < 1e-5);
    }
  }
  assert.equal(seen.size, branches.length);
});
test("The islet keeps the same selected beta cell in both views and separates release from blood flow", () => {
  const d = studyFor("pancreas", "islet~~~network", "meal")!;
  const chosen = studyFor("pancreas", targetAddress(d, "beta-5"), "meal")!;
  const narrow = studyFor("pancreas", "islet~~beta-5", "meal")!;
  assert.ok(chosen.isletNetwork);
  assert.equal(targetAddress(chosen, chosen.target), "islet~~~network");
  assert.ok(d.sites.some((s) => s.id === "pericytes"));
  assert.ok(!narrow.sites.some((s) => s.id === "pericytes"));
  const scene = isletScene(),
    f = timeline("meal", 75)[72];
  let previous: T.Object3D | undefined;
  const sample = (study: typeof d, release: number) => {
    scene.update({ ...f, release }, 0, 0, study.target, 1, 0.36, false, study);
    const selected = scene.group.getObjectByName("beta-5")!;
    if (previous) assert.equal(selected, previous);
    previous = selected;
    const support = scene.group.getObjectByName("pericytes") as
      T.Mesh<T.BufferGeometry, T.Material> | undefined;
    if (study.isletNetwork) {
      assert.ok(support?.visible);
      if (study.target === "beta-5") assert.ok(support.material.opacity < 0.25);
    } else assert.ok(!support?.visible);
    let moving = 0,
      releaseMarks = 0;
    scene.group.traverseVisible((o) => {
      if (!(o instanceof T.InstancedMesh)) return;
      assert.ok(o.count <= o.instanceMatrix.count, o.name);
      if (o.name === "blood") moving += o.count;
      if (o.name === "insulin") releaseMarks += o.count;
    });
    return { moving, releaseMarks };
  };
  const close = sample(narrow, f.release),
    wide = sample(chosen, f.release);
  assert.ok(close.moving < wide.moving);
  assert.ok(wide.releaseMarks > 0);
  assert.equal(wide.releaseMarks, close.releaseMarks);
  assert.deepEqual(sample(chosen, 0), { moving: wide.moving, releaseMarks: 0 });
  assert.deepEqual(sample(narrow, f.release), close);
  assert.deepEqual(sample(chosen, f.release), wide);
  scene.dispose();
});

test("The two insulin release windows show the same event before, at and past the vessel wall", async () => {
  const { insulinWindows } = await import("../../app/body/mealWindows");
  const { signalStops, signalProgress } = await import("../../app/body/InsulinJourney");
  const f = timeline("meal", 75, false, null, "mixed")[120];
  const [left, right] = insulinWindows(undefined, undefined, "release", f);
  assert.equal(left.kind, "islet");
  assert.equal(right.kind, "beta-release");
  assert.deepEqual(left.point, right.point);
  assert.notEqual(
    insulinWindows(undefined, undefined, "release", { ...f, release: 0 })[1].kind,
    "beta-release",
  );
  const study = studyFor("pancreas", signalStops[0].inside.view, "meal")!;
  assert.ok(study.isletBurst);
  const scene = isletScene();
  const sample = (at: number) => {
    scene.update(f, 0, 0, study.target, 1, signalProgress(0, at), false, study);
    let sacs = 0,
      tagged = 0;
    scene.group.traverseVisible((m) => {
      if (!(m instanceof T.InstancedMesh)) return;
      if (m.name === "granules" && !m.userData.cell) sacs += m.count;
      if (m.name === "insulin") tagged += m.count;
    });
    return { sacs, tagged };
  };
  assert.deepEqual(sample(7), { sacs: 1, tagged: 0 });
  const opening = sample(36);
  assert.ok(opening.sacs && opening.tagged);
  const out = sample(57);
  assert.equal(out.sacs, 0);
  assert.ok(out.tagged > opening.tagged);
  assert.deepEqual(sample(7), { sacs: 1, tagged: 0 });
  scene.dispose();
});

test("The insulin inflow follows both vessels, rewinds, and stays separate from a red cell ride", async () => {
  const { signalStops } = await import("../../app/body/InsulinJourney");
  const f = timeline("meal", 75, false, null, "mixed")[120];
  const inlet = studyFor("liver", signalStops[1].inside.view, "meal")!;
  const a = studyFor("liver", targetAddress(inlet, "artery"), "meal")!;
  const cache = new Map<StudyKind, SceneClock>();
  const c = clockFor(cache, inlet, false)!;
  c.seek(0.64);
  assert.equal(clockFor(cache, a, false), c);
  assert.equal(stepsOf(a)[stepAt(stepsOf(a), c.current)].name, "Between cells");
  assert.notEqual(clockFor(cache, studyFor("liver", "sinusoids~body~cell-0", "meal"), false), c);
  assert.ok(!studyFor("liver", "sinusoids~liver-cut~portal~inflow", "meal")?.insulinInflow);
  const s = liverLobule();
  const red = s.group.children.find(
    (o) => o instanceof T.InstancedMesh && o.name === "blood",
  ) as T.InstancedMesh;
  const at = (t: number) => {
    s.update(f, 0.022, 0, a.target, 1, t, false, a);
    return red.instanceMatrix.array.slice(0, 16 * 12);
  };
  const seen = at(0.26);
  assert.notDeepEqual(seen, at(0.61));
  assert.deepEqual(seen, at(0.26));
  assert.ok((red.material as T.Material).opacity > 0.5);
  s.dispose();
});
test("Air sac taps follow attached oxygen onto the right cell and free oxygen into the gas view", () => {
  const scene = exchangeScene(),
    f = timeline("run", 60)[48];
  const oxygen = scene.group.getObjectByName("oxygen") as T.InstancedMesh;
  const ray = new T.Raycaster(),
    position = new T.Vector3(),
    m = new T.Matrix4();
  const aim = (index: number) => {
    oxygen.getMatrixAt(index, m);
    position.setFromMatrixPosition(m).applyMatrix4(oxygen.matrixWorld);
    ray.ray.origin.copy(position);
    ray.ray.origin.z = 8;
    ray.ray.direction.set(0, 0, -1);
    return scene.pick(ray);
  };
  try {
    for (const phase of [0.315, 0.63]) {
      const pulse = sacBreath(f, phase);
      scene.update(f, 0, pulse.full, "", 1, 0, false, undefined, pulse);
      scene.group.updateMatrixWorld(true);
      let next = 0;
      for (let id = 1; id <= cellCount; id++) {
        const count = oxygenLoad(f, false, cellTransit(id, phase)).pairs;
        if (id === 1 || id === 3) assert.equal(aim(next), "red-" + id);
        next += 2 * count;
      }
      const gas = studyFor("lungs", "air-sac~activity~oxygen", "run")!;
      const at = gasMoment("oxygen", phase, 0.28),
        air = sacBreath(f, at);
      scene.update(f, 0, air.full, "oxygen", 1, 0, false, { ...gas, gasPassage: true }, air);
      scene.group.updateMatrixWorld(true);
      assert.equal(aim(0), "oxygen");
    }
  } finally {
    scene.dispose();
  }
});

test("A pituitary pulse releases ADH, while silence leaves the granule sealed and calcium outside", async () => {
  const { adhReleaseScene } = await import("../../app/body/adhRelease");
  const s = adhReleaseScene(),
    key = "adh-release~pituitary!!neuron-3";
  const open = studyFor("pituitary", key, "heat")!;
  const held = studyFor("pituitary", key + "~~held", "heat")!;
  assert.equal(open.parent, "pituitary~~neuron-3");
  assert.equal(held.blocked, true);
  assert.equal(studyFor("pituitary", targetAddress(held, "trigger"), "heat")!.blocked, true);
  const frame = timeline("heat", 38)[96];
  const sample = (t: number, d = open) => {
    s.update(frame, 0, 0, "", 1, t, false, d);
    s.group.updateMatrixWorld(true);
    let molecules = 0,
      ions = 0,
      blood = 0;
    s.group.traverseVisible((o) => {
      if (o instanceof T.InstancedMesh) {
        assert.ok(o.count <= o.instanceMatrix.count);
        if (o.name === "adh") molecules += o.count;
        if (o.name === "trigger") ions += o.count;
        if (o.name === "blood") blood += o.count;
      }
    });
    assert.ok(s.follow);
    return { p: s.follow.clone(), ions, molecules, blood };
  };
  assert.ok(sample(0.24).ions > sample(0.24, held).ions);
  assert.equal(sample(0.325).molecules, 0);
  assert.ok(sample(0.48).molecules > 0);
  const crossed = sample(0.815);
  assert.ok(crossed.p.y < windowY && crossed.p.x > source);
  const quiet = sample(0.815, held);
  assert.equal(quiet.molecules, 0);
  assert.ok(quiet.p.y > betaFloor && quiet.blood > 0);
  assert.equal(quiet.blood, crossed.blood);
  assert.deepEqual(sample(0.815), crossed);
  s.dispose();
});

test("The cut collecting duct and the enlarged cell share channel identities as the signal falls", async () => {
  const { ductEdges, surfaceLabel } = await import("../../app/body/water");
  await prepareGlomerulus();
  const scene = nephronScene(),
    series = timeline("drink", 600);
  const active = scene.group.children.find(
    (m) => m.name === "gate" && m instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const held = scene.group.children.find((m) => m.name === "gate" && !(m instanceof T.InstancedMesh))!;
  const pick = (v: T.Vector3) =>
    scene.pick(new T.Raycaster(v.clone().add(new T.Vector3(0, 0, 110)), new T.Vector3(0, 0, -1)));
  const see = (i: number, key = "") => {
    scene.update(series[i], 0, 0, key, 1, 0.895);
    scene.group.updateMatrixWorld(true);
  };
  try {
    for (const i of [0, 48, 90, 48]) {
      see(i);
      const ids = ductEdges
        .flat()
        .filter((site) => surfaceLabel(site, series[i]) === "Surface")
        .map((s) => s.id);
      const hits = new Set<string | undefined>(),
        m = new T.Matrix4();
      for (let j = 0; j < active.count; j++) {
        active.getMatrixAt(j, m);
        hits.add(pick(new T.Vector3().setFromMatrixPosition(m)));
      }
      assert.deepEqual(hits, new Set(ids));
    }
    const path = "nephron~kidney~aqp2-20";
    const here = studyFor("kidneys", path, "drink")!;
    assert.equal(here.targetGroup, "gate");
    assert.equal(studyFor("kidneys", "nephron~kidney~aqp2-19", "drink")!.target, "");
    const deep = studyFor("kidneys", address("collecting", path, here.target), "drink")!;
    assert.equal(deep.parent, path);
    assert.equal(deep.target, here.target);
    see(48, here.target);
    assert.equal(pick(held.position), here.target);
    const begin = held.position.clone();
    see(90, here.target);
    assert.equal(pick(held.position), here.target);
    assert.ok(held.position.x > begin.x + 1.5);
    see(48, here.target);
    assert.ok(held.position.equals(begin));
  } finally {
    scene.dispose();
  }
});
test("A collecting site keeps its host cell and follows the local surface threshold after a drink", async () => {
  const { surfaceLabel, waterSite } = await import("../../app/body/water");
  const d = studyFor("kidneys", "collecting~nephron!!gate~aqp2-20", "drink")!;
  assert.equal(d.targetGroup, "gate");
  assert.equal(targetAddress(d, d.target), "collecting~nephron!!gate");
  assert.equal(studyFor("kidneys", "collecting~~aqp2-37", "drink")!.target, "");
  const s = collectingScene(),
    trial = timeline("drink", 750);
  const site = waterSite(d.target)!,
    at = gateSites[site.i];
  const pick = (x: number, y: number) =>
    s.pick(new T.Raycaster(new T.Vector3(x, y, 40), new T.Vector3(0, 0, -1)));
  for (const tick of [12, 144, 12]) {
    const frame = trial[tick],
      active = tick === 12;
    s.update(frame, 0, 0, d.target, 1);
    s.group.updateMatrixWorld(true);
    assert.equal(surfaceLabel(site, frame), active ? "Surface" : "Stored");
    const current = s.group.children.find(
      (o) => o.name === "marked" && o instanceof T.Mesh && o.geometry instanceof T.TubeGeometry,
    )!;
    assert.equal(current.visible, active);
    const cells = s.group.children.filter((o) => o.userData.ductCell !== undefined);
    assert.ok(cells.some((c) => c.userData.ductCell === site.cell));
    for (const m of cells)
      if (m instanceof T.Mesh) assert.equal(m.material.opacity === 1, m.userData.ductCell === site.cell);
    if (active) assert.equal(pick(at.x + 0.33, at.here), d.target);
    else {
      const sac = s.group.children.find(
        (o) => o.name === "marked" && o instanceof T.Mesh && o.geometry instanceof T.SphereGeometry,
      )!;
      assert.equal(sac.visible, true);
      assert.equal(pick(sac.position.x, sac.position.y), d.target);
    }
  }
  // A covered site cannot be selected through the outer wall.
  s.update(trial[12], 0, 0, "", 0.15);
  assert.equal(pick(at.x + 0.33, at.here), "wall");
  s.dispose();
});

test("One duct molecule reaches both actual openings or stays in the lumen at a stored site", async () => {
  const { oneWater } = await import("../../app/body/waterTravel");
  const { setWaterPath } = await import("../../app/body/water");
  for (const [i, site] of gateSites.entries()) {
    const x = oneWater(i, 0.22, false),
      y = oneWater(i, 0.63, false);
    assert.ok(Math.hypot(site.x - x.x, site.here - x.y) < 1e-4);
    assert.ok(Math.hypot(site.out - y.x, site.exit - y.y) < 1e-4);
    const z = oneWater(i, 0.94, false);
    assert.ok(Math.abs(z.y - floor(z.x)) < 1);
    for (let j = 0; j <= 40; j++) {
      const t = oneWater(i, j / 40, true);
      assert.ok(t.y > face(t.x, -1, 0) && t.y < face(t.x, 1, 0) && Math.abs(t.x) < 28);
    }
  }
  const path = address("water-crossing", address("collecting", "nephron~~gate", "aqp2-20"));
  const d = studyFor("kidneys", path, "drink")!,
    s = collectingScene();
  assert.equal(d.ductGate, 19);
  assert.equal(studyFor("kidneys", "water-crossing~collecting", "drink"), null);
  const trial = timeline("drink", 750);
  const sample = (at: number, t: number) => {
    setWaterPath(d, trial[at]);
    s.update(trial[at], 0.01, 0, d.target, 1, t, false, d);
    assert.ok(s.follow);
    return s.follow.clone();
  };
  const fromBlood = sample(12, 0.94);
  assert.equal(d.blocked, false);
  assert.equal(d.replay?.label(0.94), "Return to blood");
  const held = sample(144, 0.94);
  assert.equal(d.blocked, true);
  assert.equal(d.replay?.label(0.94), "Downstream");
  assert.ok(held.x > fromBlood.x && held.y > fromBlood.y);
  assert.deepEqual(sample(12, 0.94), fromBlood);
  s.dispose();
});
test("A held intestinal current preserves folding, fluid height and travelling fragments through a crossing", () => {
  for (const id of ["meal", "drink"] as const) {
    const frame = id === "meal" ? timeline("meal", 75, false, null, "mixed")[48] : timeline("drink", 600)[48];
    const passage = intestineScene(),
      space = intestineScene(true);
    try {
      const view = studyFor("gut", "tunnel", id, true)!;
      const section = studyFor("gut", "passage", id, true)!;
      const now = 5.848,
        material = id === "meal" ? "glucose" : "water";
      const sample = (scene: typeof space, d: typeof view, mixAt: number, opening = 0) => {
        scene.update(frame, 0.23, 0, d.target, opening, 0.12, false, { ...d, mixAt });
        const wall = scene.group.getObjectByName("folds") as T.Mesh;
        const part = wall.parent!.children.find(
          (m) => m.userData.form === (id === "meal" ? "crumb" : "bubbles"),
        ) as T.InstancedMesh;
        const sheet = wall.parent!.children.find(
          (m) =>
            m.name === "contents" &&
            m.visible &&
            m instanceof T.Mesh &&
            !(m instanceof T.InstancedMesh) &&
            m.geometry.name === "Intestinal free surface",
        ) as T.Mesh;
        assert.ok(part.count > 0);
        return {
          villi: (wall.parent!.getObjectByName("villi") as T.InstancedMesh).instanceMatrix.array.slice(),
          food: part.instanceMatrix.array.slice(0, 16 * part.count),
          wall: wall.geometry.attributes.position.array.slice(),
          fluid: sheet.geometry.attributes.position.array.slice(),
        };
      };
      const a = sample(space, view, now);
      assert.deepEqual(sample(passage, section, now), a);
      // The cut should uncover this very meal, not pour it into a narrower tube.
      const open = sample(passage, section, now, 1);
      for (let row = 0; row < 209; row++) {
        const k = row * 27 * 3;
        assert.deepEqual(open.fluid.slice(k, k + 14 * 3), a.fluid.slice(k, k + 14 * 3));
        const stride = a.wall.length / 209 / 3;
        const j = (row * stride + Math.ceil(stride * 0.26)) * 3;
        const end = (row * stride + Math.floor(stride * 0.74)) * 3;
        assert.deepEqual(open.wall.slice(j, end), a.wall.slice(j, end));
      }
      for (let row = 0; row < 154; row++) {
        const k = row * 108 * 16;
        assert.deepEqual(open.villi.slice(k + 32 * 16, k + 76 * 16), a.villi.slice(k + 32 * 16, k + 76 * 16));
        assert.equal(open.villi[k], 0);
        assert.equal(open.villi[k + 107 * 16 + 5], 0);
      }
      let kept = 0;
      for (let i = 0; i < a.food.length; i += 16) {
        if (Math.hypot(open.food[i], open.food[i + 1], open.food[i + 2]) === 0) continue;
        assert.deepEqual(open.food.slice(i, i + 16), a.food.slice(i, i + 16));
        kept++;
      }
      assert.ok(kept > 0 && kept < a.food.length / 16);
      assert.deepEqual(sample(passage, section, now), a);
      const b = sample(space, view, now + 0.34);
      assert.notDeepEqual(a.food, b.food);
      assert.notDeepEqual(a.fluid, b.fluid);
      assert.notDeepEqual(a.wall, b.wall);
      const spot = studyFor("gut", "tunnel~tunnel!!villus-5680!wet-0~villus-5680~" + material, id, true)!;
      assert.equal(spot.transfer, material);
      sample(space, spot, now);
      assert.deepEqual(sample(space, view, now), a);
    } finally {
      space.dispose();
      passage.dispose();
    }
  }
});

test("A villus keeps its index, pose and wet boundary from the section to the inner field", () => {
  const frame = timeline("meal", 75, false, null, "mixed")[48];
  const section = intestineScene(),
    inside = intestineScene(true);
  try {
    const read = (scene: typeof section, key: string, opening: number, mixAt: number) => {
      const d = studyFor("gut", address(scene === inside ? "tunnel" : "passage", "", key), "meal", true)!;
      scene.update(frame, 0.027, 0, d.target, opening, 0, false, { ...d, mixAt });
      const s = scene.group.getObjectByName("selectedVillus") as T.InstancedMesh;
      if (!s.visible) return;
      const site = wallIndex(key);
      assert.ok(site !== undefined);
      assert.equal(s.userData.site, site);
      const pile = scene.group.getObjectByName("villi") as T.InstancedMesh;
      const matrix = new T.Matrix4(),
        same = new T.Matrix4();
      s.getMatrixAt(0, matrix);
      pile.getMatrixAt(site, same);
      assert.deepEqual(matrix, same);
      return { matrix, level: s.geometry.attributes.immersion.array.slice() };
    };
    for (const time of [0.2, 1.35, 8.4]) {
      const key = "villus-7827";
      const root = read(inside, key, 1, time);
      assert.ok(root);
      assert.deepEqual(read(section, key, 1, time), root);
      assert.deepEqual(read(section, key, 0.44, time), root);
      assert.equal(read(section, "villus-7800", 1, time), undefined);
      assert.deepEqual(read(section, "villus-7800", 0, time), read(inside, "villus-7800", 1, time));
    }
  } finally {
    section.dispose();
    inside.dispose();
  }
});

test("At the intestinal waterline the eye clears the moving surface while the meal stays in place", () => {
  const passage = intestineScene(true);
  const cam = new T.PerspectiveCamera(72, 0.54, 0.15, 400);
  const sheet = passage.group
    .getObjectByName("folds")!
    .parent!.children.filter((o) => o instanceof T.Mesh && o.geometry.name === "Intestinal free surface");
  const ray = new T.Raycaster();
  try {
    for (const id of ["meal", "drink"] as const) {
      const frame =
        id === "meal" ? timeline("meal", 75, false, null, "mixed")[48] : timeline("drink", 600)[48];
      const study = studyFor("gut", "tunnel", id, true)!;
      const set = (d: number, t: number, low: boolean) => {
        cam.position.set(0.09, 0.055, 1).setLength(d);
        cam.position.y += 4.8;
        cam.lookAt(0, 4.8, 0);
        cam.updateMatrixWorld();
        passage.update(frame, 0.01, 0, "", 1, 0, false, {
          ...study,
          mixAt: t,
          tunnelDistance: d,
          waterlineEye: low ? cam.position : undefined,
        });
        passage.group.updateMatrixWorld(true);
      };
      for (const d of [80.5, 64, 48, 33, 20.15]) {
        for (const t of [0, 1.35, 2.84, 4.37]) {
          set(d, t, true);
          const pool = sheet.find((o) => o.visible) as T.Mesh;
          const xyz = pool.geometry.attributes.position;
          const before = xyz.array.slice();
          const at = pool.worldToLocal(cam.position.clone());
          assert.ok(Math.abs(at.x + d) < 0.0001);
          const vertex = 13 + 27 * Math.round((0.5 - d / 205) * 208);
          assert.ok(at.y > xyz.getY(vertex) + 2.2);
          assert.ok(Math.abs(at.z - xyz.getZ(vertex)) < 1);
          ray.setFromCamera(new T.Vector2(0, -0.7), cam);
          const hit = ray.intersectObjects([pool, passage.group.getObjectByName("folds")!], false)[0];
          assert.ok(hit && hit.distance > 1.0 && hit.distance < 87);
          const pose = passage.group.matrix.clone();
          set(d, t, false);
          assert.notDeepEqual(pose, passage.group.matrix);
          assert.deepEqual(xyz.array, before);
          set(d, t, true);
          assert.deepEqual(pose, passage.group.matrix);
        }
      }
    }
  } finally {
    passage.dispose();
  }
});

test("The section and the close ride keep the same red cell in the moving heart", () => {
  const currents = valveBlood({}),
    frame = new T.Group(),
    transform = new T.Matrix4(),
    here = new T.Vector3(),
    there = new T.Vector3();
  const disc = currents.group.getObjectByName("One passing cell") as T.InstancedMesh<
    T.BufferGeometry,
    T.ShaderMaterial
  >;
  try {
    for (const heartRate of [72, 138, 182]) {
      const c = heartCycle({ heartRate, strokeVolume: 80, map: 93, sympathetic: 0.56 });
      for (const side of ["lv", "rv"] as const) {
        const ride = rideClock(c, side);
        const focus = side + "-cell";
        for (let i = 0; i <= 60; i++) {
          const phase = ride.phase(i / 60);
          currents.update(c, phase, undefined, focus, false, undefined, true, i - 25);
          assert.ok(currents.group.visible && disc.visible);
          assert.equal(chamberParts[disc.material.uniforms.keyId.value], focus);
          disc.getMatrixAt(0, transform);
          here.setFromMatrixPosition(transform);
          currents.update(c, phase, side, "", false, frame);
          disc.getMatrixAt(0, transform);
          there.setFromMatrixPosition(transform);
          assert.ok(there.distanceTo(here) < 1e-5);
          inMovingHeart(here, c, phase).applyQuaternion(frame.quaternion).add(frame.position);
          assert.ok(here.length() < 1e-4);
        }
        currents.update(c, 0.22, undefined, side, false, undefined, true, -22);
        assert.ok(!disc.visible);
      }
    }
  } finally {
    currents.dispose();
  }
});

test("a meal crosses both sides of the pump only during the four solved openings", async () => {
  const { foodPassage } = await import("../../app/body/FoodJourney");
  const { throughValve } = await import("../../app/pulse/valveTiming");
  assert.equal(foodPassage(375.999), undefined);
  assert.equal(foodPassage(813), undefined);
  for (const heartRate of [62, 134]) {
    const c = heartCycle({ heartRate, strokeVolume: 76, map: 90, sympathetic: heartRate > 90 ? 0.67 : 0.18 });
    for (const [start, end, key, room, filling] of [
      [376, 462, "tricuspid", "rv", true],
      [462, 532, "pulmonary", "rv", false],
      [616, 692, "mitral", "lv", true],
      [692, 813, "aortic", "lv", false],
    ] as const) {
      const volumes = [];
      for (const u of [0, 0.15, 0.5, 0.78, 0.99999]) {
        const pass = foodPassage(start + (end - start) * u)!;
        assert.equal(pass.valve, key);
        assert.equal(pass.chamber, room);
        assert.equal(pass.filling, filling);
        const phase = throughValve(c, pass.valve, pass.fraction)!;
        const sample = Math.floor(phase * c.samples);
        assert.equal(c.open[key][sample], 1);
        volumes.push(c.volume[room][sample]);
      }
      assert.ok((volumes.at(-1)! - volumes[0]) * (filling ? 1 : -1) > 10);
    }
  }
});

test("the fibre and membrane agree on which numbered samples cross and where they stop", async () => {
  const { muscleFuelScene, carrierSite } = await import("../../app/body/muscleFuel");
  const { glucoseSamples, fibreOutcome } = await import("../../app/body/recruitment");
  const scene = muscleFuelScene();
  const ordinary = timeline("meal", 75)[120],
    weak = timeline("meal", 75, false, "sensitivity")[120];
  const sixth = glucoseSamples[5];
  try {
    const find = (sample: string, name: string) =>
      scene.group.children.find((o) => o.userData.sample === sample && o.name === name) as T.Mesh<
        T.BufferGeometry,
        T.Material
      >;
    for (const f of [ordinary, weak]) {
      scene.update(f, 0, 0, "ring-6", 1);
      scene.group.updateMatrixWorld(true);
      for (const s of glucoseSamples) {
        const hit = studyFor("muscle", "reserve~blood-trip~" + s.id, "meal")!;
        assert.equal(hit.target, s.id);
        assert.equal(hit.targetGroup, "action");
        const state = fibreOutcome(f, s);
        assert.equal(state.crossing, sampleStage(f, 1, s.id) === "Inside cell");
        const gate = find(s.id, "action");
        assert.equal(gate.visible, state.crossing);
        assert.ok(gate.position.distanceTo(carrierSite(s.index)) < 1e-6);
        assert.equal(find(s.id, "glucose").material.opacity === 1, s === sixth);
      }
      const ring = find(sixth.id, "glucose");
      assert.ok(ring.visible && ring.scale.x > 1);
      assert.equal(ring.position.y < carrierSite(5).y, f === ordinary);
    }
    for (let j = 0; j < 96; j++) {
      scene.update(weak, 0.036, 0, "ring-6", 1);
      assert.ok(find("ring-6", "glucose").position.y > carrierSite(5).y);
    }
    const none = { ...ordinary, taggedMuscle: 0 };
    scene.update(none, 0, 0, "", 1);
    assert.ok(!find("ring-6", "glucose").visible);
    assert.equal(fibreOutcome(none, sixth).present, false);
    assert.equal(studyFor("muscle", "reserve~blood-trip~ring-11", "meal")?.target, "");
  } finally {
    scene.dispose();
  }
});

import { upperBreath } from "../../app/body/upperBreath";
test("The upper airway follows the head and trachea through a stride and reverses with the common breath", async () => {
  await loadBulb();
  const face = new T.Mesh(),
    windpipe = new T.Mesh();
  const body = Object.assign(
    new Map([
      ["face", face],
      ["airway", windpipe],
    ]),
    { structures: new Map() },
  );
  const upper = upperBreath(body as unknown as Parameters<typeof upperBreath>[0]);
  const parts = upper.group.children as T.Mesh<T.BufferGeometry, T.ShaderMaterial>[];
  const [right, left, throat, other, voice] = parts.map((p) => p.geometry.getAttribute("position"));
  const f = { breaths: 23, tidal: 992 };
  const incoming = breathAt(f, 0.18);
  upper.update(incoming, false);
  assert.ok(right.count > 1000);
  assert.equal(left.count, right.count);
  assert.ok(Math.abs(left.getX(10) + right.getX(10) + 1.2) < 0.001);
  assert.ok(upper.pick(new T.Raycaster(new T.Vector3(-6, 1530, 200), new T.Vector3(0, 0, -1))));
  assert.ok(Math.abs(throat.getX(throat.count - 1) - other.getX(other.count - 1)) < 0.001);
  const top = new T.Vector3().fromBufferAttribute(right, 14);
  const base = new T.Vector3().fromBufferAttribute(voice, voice.count - 1);
  assert.equal(base.y, 1471);
  assert.equal(parts[0].material.uniforms.pulse.value.y, incoming.flow);
  face.matrix.makeTranslation(5, 9, 7);
  windpipe.matrix.makeTranslation(1, -2, 3);
  upper.update(breathAt(f, 0.71), false);
  assert.ok(parts[0].material.uniforms.pulse.value.y < 0);
  const landmark = new T.Vector3().fromBufferAttribute(right, 14);
  assert.ok(landmark.distanceTo(top.applyMatrix4(face.matrix)) < 0.001);
  assert.ok(
    landmark.fromBufferAttribute(voice, voice.count - 1).distanceTo(base.applyMatrix4(windpipe.matrix)) <
      0.001,
  );
  face.matrix.identity();
  windpipe.matrix.identity();
  upper.update(breathAt(f, 0), false);
  assert.equal(voice.getY(voice.count - 1), 1471);
  assert.equal(parts[0].material.uniforms.pulse.value.y, 0);
  upper.dispose();
});

test("Each airway journey clears the divider and looks straight into its own moving duct", () => {
  const a = bronchioleScene(),
    f = timeline("run", 60)[48];
  const eye = new T.Vector3(0, 0, passageEye.radius),
    forward = new T.Vector3(0, 0, -1);
  const d = studyFor("lungs", "bronchiole~activity!FJ2458~upper", "run")!;
  for (const arm of ["upper", "lower"] as const)
    for (const phase of [0.02, 0.52]) {
      let previous: T.Vector3 | undefined;
      for (let at = 0; at <= 100; at += 5) {
        a.update(
          f,
          0,
          0,
          arm,
          1,
          0,
          false,
          { ...d, branch: chamber(f.breaths, 50), lumen: true, through: { arm, at } },
          breathAt(f, phase),
        );
        a.group.updateMatrixWorld();
        const walls: T.Mesh[] = [];
        a.group.traverseVisible((o) => {
          if (o instanceof T.Mesh && o.userData.fork) walls.push(o);
        });
        const local = eye.clone().applyMatrix4(a.group.matrixWorld.clone().invert());
        if (previous) {
          assert.ok(local.x > previous.x && local.distanceTo(previous) < 4);
          const hit = new T.Raycaster(eye, forward).intersectObjects(walls, false)[0];
          assert.equal(hit.object.userData.fork, arm);
          assert.ok(hit.distance > 24);
        }
        previous = local;
        if (at === 100) {
          const duct = walls.find((o) => o.userData.fork === arm && !o.userData.layer)!.parent!;
          const world = duct.matrixWorld.clone().invert();
          assert.ok(
            eye
              .clone()
              .applyMatrix4(world)
              .distanceTo(new T.Vector3(ductLength * 0.035, 0, 0)) < 0.00001,
          );
          assert.ok(forward.clone().transformDirection(world).x > 0.99999);
        }
      }
    }
  a.dispose();
});

import { describeBite } from "../../app/body/gastric";
test("An interior bite stays under the same moving glass whether at the surface or under the liquid", () => {
  const s = stomachScene(),
    frames = timeline("meal", 75, false, null, "mixed");
  const at = (id: number, progress: number, phase: number, t = 48) => {
    const d = studyFor("stomach", "cutaway~cutaway~bite-" + id + "~inside", "meal", true)!;
    const f = frames[t];
    describeBite(d, f);
    s.update(f, 0, 0, d.target, progress, squeezeSeconds * phase, false, d);
    s.group.updateMatrixWorld(true);
    const glass = biteWindow(s.group);
    return { glass, d };
  };
  const liquid = s.group.children.find((p) => p.userData.mealSurface) as T.Mesh<T.BufferGeometry, T.Material>;
  for (const id of [2, 7]) {
    const first = at(id, 1, 0.38);
    assert.match(first.d.note, id === 2 ? /Below the surface/ : /At the surface/);
    const lens = first.glass!;
    assert.ok(lens.context);
    const site = lens.center.clone().applyMatrix4(s.group.matrixWorld.clone().invert());
    assert.ok(liquid.material.depthWrite);
    const opacity = liquid.material.opacity;
    assert.ok(opacity > 0.7);
    lens.context(() => assert.ok(liquid.material.opacity < opacity * 0.4));
    assert.equal(liquid.material.opacity, opacity);
    const second = at(id, 0.59, 0.38).glass!;
    assert.ok(
      second.center.clone().applyMatrix4(s.group.matrixWorld.clone().invert()).distanceTo(site) < 0.0001,
    );
    assert.ok(Math.abs(second.scale - lens.scale) < 0.0001);
    const moved = at(id, 1, 0.68).glass!;
    assert.ok(moved.center.distanceTo(lens.center) > 0.1);
    assert.deepEqual(at(id, 1, 0.38).glass!.point, lens.point);
    const late = at(id, 1, 0.38, 240);
    if (id === 2) {
      assert.ok(!late.glass);
      assert.match(late.d.note, /too small/);
    } else {
      assert.ok(late.glass);
      assert.match(late.d.note, /tiny fragments/);
    }
  }
  s.dispose();
});

import { cardiomyocyte } from "../../app/body/cardiomyocyte";
import { myocyteShape, supplyShare } from "../../app/body/myocyteStudy";
test("one beating heart cell opens over its nucleus, with separate muscle, joints and blood supplied by the parent branch", () => {
  const wall = "chambers~surface~wall~wall";
  const view = address("myocyte", wall);
  const d = studyFor("heart", view, "run")!;
  assert.equal(d.parent, wall);
  const lower = address(
    "coronary-bed",
    address("coronary-slice", "surface~right-coronary") + "~~narrow",
    "myocardium",
  );
  const fromBed = studyFor("heart", address("myocyte", lower, "mitochondria"), "run")!;
  assert.equal(fromBed.parent, lower);
  assert.equal(fromBed.coronaryExample, true);
  assert.match(fromBed.scope, /Right ventricle/);
  assert.equal(supplyShare(12, false), 1);
  assert.ok(supplyShare(12, true) < 0.85);
  const pulse = heartCycle({ heartRate: 138, strokeVolume: 84, map: 87, sympathetic: 0.63 });
  for (const right of [false, true]) {
    const a = myocyteShape(pulse, 0.4, right),
      b = myocyteShape(pulse, 0.92, right);
    assert.ok(a.length < b.length && b.width < a.width);
    assert.ok(Math.abs(a.length * a.width ** 2 - 1) < 1e-7);
    assert.deepEqual(myocyteShape(pulse, 0, right), myocyteShape(pulse, 1, right));
  }
  const f = timeline("run", 60)[48],
    scene = cardiomyocyte();
  try {
    const pick = (x: number, y: number) =>
      scene.pick(new T.Raycaster(new T.Vector3(x, y, 10), new T.Vector3(0, 0, -1)));
    const open = (amount: number) => {
      scene.update(f, 0, 0, "", amount, 0.775, false, { ...d, pulse });
      scene.group.updateMatrixWorld(true);
    };
    open(0);
    assert.equal(pick(0, 0), "membrane");
    open(0.88);
    assert.equal(pick(0, 0), "nucleus");
    assert.equal(pick(-5.3, -1.75), "mitochondria");
    assert.equal(pick(-5.3, -1.18), "fibrils");
    assert.equal(pick(5.81, -1.05), "junction");
    for (const mesh of scene.group.getObjectsByProperty("isMesh", true)) {
      if (mesh instanceof T.Mesh)
        assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite), mesh.name);
    }
  } finally {
    scene.dispose();
  }
});

import { heartBand } from "../../app/body/heartBand";
import { bandSteps, bandStop, heartBandAt } from "../../app/body/heartBandStudy";

test("a heart sarcomere receives the signal before shortening, pumps calcium back and preserves its parent cell", () => {
  const wall = address("myocyte", "chambers~~wall", "fibrils");
  const d = studyFor("heart", address("heart-band", wall, "pump"), "run")!;
  assert.equal(d.parent, wall);
  assert.equal(d.target, "pump");
  const rightWall = address(
    "myocyte",
    address("coronary-bed", "coronary-slice~surface!right-coronary"),
    "junction",
  );
  const rightBand = studyFor("heart", address("heart-band", rightWall), "run")!;
  assert.match(rightBand.scope, /Right ventricle/);
  assert.equal(rightBand.parent, rightWall);
  const scene = heartBand();
  const frame = timeline("run", 60)[48];
  try {
    for (const heartRate of [65, 138]) {
      const pulse = heartCycle({ heartRate, strokeVolume: 84, map: 87, sympathetic: 0.63 });
      for (const right of [false, true]) {
        const times = bandSteps.map((s) => bandStop(pulse, s, right));
        assert.ok(times.every((t, i) => t > 0 && t < 1 && (!i || times[i - 1] < t)));
        const [a, b, c, e] = times.map((t) => heartBandAt(pulse, t, right));
        assert.ok(a.entry > 0.4 && a.release === 0 && a.calcium === 0);
        assert.ok(b.release > 0.92 && b.calcium > 0 && b.calcium < 0.8);
        assert.ok(c.span < b.span && c.calcium > 0.93 && c.overlap > b.overlap);
        assert.ok(e.uptake > 0.93 && e.calcium < c.calcium);
        for (const t of [...times, 0, 1]) {
          const band = heartBandAt(pulse, t, right);
          assert.equal(band.span, 2.85 * myocyteShape(pulse, t, right).length);
          assert.equal(band.thick, a.thick);
          assert.equal(band.thin, a.thin);
        }
      }
      scene.update(frame, 0, 0, "", 1, bandStop(pulse, "Signal"), false, { ...d, pulse });
      scene.group.updateMatrixWorld(true);
      const x = 5 * heartBandAt(pulse, bandStop(pulse, "Signal")).span;
      const pick = (x: number, y: number) =>
        scene.pick(new T.Raycaster(new T.Vector3(x, y, 10), new T.Vector3(0, 0, -1)));
      assert.equal(pick(x + 2.45, 0), "tubule");
      assert.equal(pick(x + 1.65, 1.5), "trigger");
      assert.equal(pick(x + 0.53, 1.5), "gate");
      assert.equal(pick(x, -4.2), "store");
      assert.equal(pick(6, 0), "myosin");
      assert.equal(pick(5, -1.4), "actin");
    }
  } finally {
    scene.dispose();
  }
});

test("The last duct ring meets the wash inside the cup and stays selectable after changing the minute", async () => {
  const { cupFraction, cupPhase, filtrateStage } = await import("../../app/body/filtrate");
  await prepareGlomerulus();
  const room = nephronScene(),
    series = timeline("drink", 600);
  room.group.userData.zone = "renal-cup";
  const mesh = (name: string) =>
    room.group.children.find(
      (m) =>
        m.name === name &&
        m instanceof T.Mesh &&
        m.geometry.hasAttribute("wash") &&
        (name !== "duct" || m.geometry instanceof T.TubeGeometry),
    ) as T.Mesh;
  const stream = mesh("duct"),
    wash = mesh("calyx");
  const pick = (x: number, y: number) =>
    room.pick(new T.Raycaster(new T.Vector3(x, y, 112), new T.Vector3(0, 0, -1)));
  try {
    const radii: number[] = [];
    for (const i of [48, 90, 48]) {
      room.update(series[i], 0.2, 0, "", 1, cupPhase(0.73));
      room.group.updateMatrixWorld(true);
      assert.ok(wash.visible);
      const edge = stream.geometry.getAttribute("position"),
        pool = wash.geometry.getAttribute("position");
      assert.ok([...pool.array].every(Number.isFinite));
      const n = (stream.geometry as T.TubeGeometry).parameters.radialSegments + 1;
      for (const field of ["position", "uv", "wash"]) {
        const a = stream.geometry.getAttribute(field),
          b = wash.geometry.getAttribute(field);
        for (let j = 0; j < n; j++) {
          const r = a.count - n + j;
          assert.ok(Math.abs(a.getX(r) - b.getX(j)) < 0.0001, field + " x");
          if (field !== "wash") assert.ok(Math.abs(a.getY(r) - b.getY(j)) < 0.0001, field + " y");
          if (field === "position") assert.ok(Math.abs(a.getZ(r) - b.getZ(j)) < 0.0001, field + " z");
        }
      }
      radii.push(edge.getZ(edge.count - 1));
      assert.equal(pick(68, -25), "duct");
      assert.equal(pick(80, -48), "papilla");
      assert.equal(pick(68, -65), "calyx");
      assert.equal(pick(87, -55), "calyx");
    }
    assert.equal(radii[0], radii[2]);
    assert.ok(radii[1] > radii[0]);
    const band = wash.geometry.getAttribute("wash");
    assert.ok(Math.abs(band.getX(band.count - 1) - 1) < 1e-6);
    for (let i = 0; i <= 100; i++) assert.ok(Math.abs(cupFraction(cupPhase(i / 100)) - i / 100) < 1e-6);
    assert.equal(filtrateStage(cupPhase(0.5)), "At the tip");
    assert.equal(filtrateStage(cupPhase(0.75)), "Into cup");
    const pos = wash.geometry.getAttribute("position").array.slice();
    room.update(series[48], 0, 0, "calyx", 1, 0.99);
    assert.ok((wash.material as T.Material).opacity > 0.7);
    assert.ok((stream.material as T.Material).opacity < 0.2);
    assert.deepEqual(wash.geometry.getAttribute("position").array, pos);
    room.update({ ...series[48], urine: 0 }, 0, 0, "", 1, 0.99);
    assert.ok(!wash.visible);
    room.update(series[48], 0, 0, "", 1, 0.99);
    assert.ok(wash.visible);
    for (const target of ["papilla", "calyx"])
      assert.equal(studyFor("kidneys", "nephron~kidney~" + target, "drink")!.target, target);
  } finally {
    room.dispose();
  }
});

test("Each papilla drains over its own receiving surfaces, across both shared rims and into the ureter", async () => {
  const { drainageAddress } = await import("../../app/body/renalDrain");
  const { ureterDestination } = await import("../../app/body/ureterStudy");
  const f = timeline("drink", 600)[48];
  await prepareKidneys();
  for (const right of [false, true]) {
    const room = referenceKidney(right),
      side = right ? "right" : "left";
    try {
      const meshes = room.group.children.filter(
        (m): m is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> => m instanceof T.Mesh,
      );
      const cups = meshes.filter((m) => m.name === "cups"),
        pipe = meshes.find((m) => m.name === "ureter")!;
      const n = right ? 10 : 11;
      for (let i = 0; i < n; i++) {
        const section = address("kidney", "surface~kidney-" + side, "pyramid-" + (i + 1));
        const source = address("nephron", section, "calyx") + "~exit-738-96";
        const link = drainageAddress(source);
        const d = studyFor("kidneys", link, "drink")!;
        assert.equal(d.renalTrip!.example, false);
        assert.equal(d.renalTrip!.pyramid, i + 1);
        assert.deepEqual(d.renalTrip!.resume, { at: 0.738, cut: 96 });
        const route = targetAddress(d, "major"),
          branch = studyFor("kidneys", route, "drink")!;
        assert.equal(branch.parent, source);
        assert.equal(targetAddress(branch, "major"), link);
        const tube = studyFor("kidneys", address("ureter", route), "drink")!;
        assert.equal(tube.kidneySide, side);
        assert.equal(ureterDestination(tube), side + "-inlet");
        room.update(f, 0, 0, "", 1, 0.26, undefined, d);
        const [a, b] = kidneyBranch(right, i),
          parts = [cups[a], cups[b + 10], cups.at(-1)!];
        const phase = parts[0].geometry.getAttribute("renalAt"),
          at = [0.17, 0.35, 0.54, 0.76];
        for (const [j, m] of parts.entries()) {
          assert.equal(m.material.opacity, 1);
          assert.equal(m.geometry.getAttribute("renalAt"), phase);
          const ids = new Set(m.geometry.index!.array);
          const times = [...ids].map((k) => phase.getX(k));
          assert.ok(Math.abs(Math.min(...times) - at[j]) < 0.0001);
          assert.ok(Math.abs(Math.max(...times) - at[j + 1]) < 0.0001);
          if (j > 0) {
            const shared = [...new Set(parts[j - 1].geometry.index!.array)].filter((k) => ids.has(k));
            assert.ok(shared.length >= 3 && shared.every((k) => Math.abs(phase.getX(k) - at[j]) < 0.0001));
          }
        }
        assert.ok(Math.abs(Math.min(...pipe.geometry.getAttribute("renalAt").array) - 0.76) < 0.002);
        room.update(f, 0, 0, "major", 1, 0.44, undefined, branch);
        assert.deepEqual(
          parts.map((m) => m.material.opacity > 0.5),
          [false, true, false],
        );
      }
      room.update(f, 0, 0, "", 1);
      assert.ok(cups.every((m) => m.material.opacity === 1 && m.material.depthWrite));
    } finally {
      room.dispose();
    }
  }
  const example = drainageAddress("nephron~kidney~calyx~exit-730-100");
  assert.equal(studyFor("kidneys", example, "drink")!.renalTrip!.example, true);
  assert.equal(ureterDestination(studyFor("kidneys", address("ureter", example), "drink")!), "ureters");
});

test("Muscle folds brighten with demand and respond locally on oxygen arrival, including a backward scrub", async () => {
  const { phaseAtCell, leavingAt, transferSpan, muscleActivity } =
    await import("../../app/body/fibreExchange");
  const { fibreScene } = await import("../../app/body/fibres");
  const { timeline } = await import("../../app/body/model");
  const view = fibreScene(),
    run = timeline("run", 60),
    easy = timeline("run", 30)[48];
  const work: T.Vector3[] = [];
  view.group.traverse((obj) => {
    if (!(obj instanceof T.Mesh) || !obj.geometry.getAttribute("foldSeat")) return;
    const m = obj.material as T.MeshStandardMaterial;
    const s = {
      uniforms: {} as Record<string, T.IUniform>,
      vertexShader: T.ShaderLib.standard.vertexShader,
      fragmentShader: T.ShaderLib.standard.fragmentShader,
    };
    m.onBeforeCompile(s as Parameters<typeof m.onBeforeCompile>[0], {} as T.WebGLRenderer);
    assert.equal(obj.geometry.getAttribute("foldSeat").count, obj.geometry.getAttribute("position").count);
    work.push(s.uniforms.foldWork.value);
  });
  assert.equal(work.length, 5);
  assert.ok(muscleActivity(run[48].muscleUse) > muscleActivity(easy.muscleUse));
  assert.ok(muscleActivity(easy.muscleUse) > muscleActivity(run[0].muscleUse));
  for (let id = 1; id <= 12; id++) {
    const lane = (id - 1) % 4;
    const move = (q: number, f = run[48]) => {
      view.update(f, 0, 0, "carrier-" + id, 1, phaseAtCell(id, leavingAt(lane) + q * transferSpan));
      for (const w of work) assert.equal(w.x, muscleActivity(f.muscleUse));
      return work.map((w) => w.z > 0);
    };
    const none = work.map(() => false);
    assert.deepEqual(move(0.45), none);
    assert.deepEqual(
      move(1.04),
      work.map((_, i) => i === lane + 1),
    );
    const at = work[lane + 1].clone();
    move(1.24);
    assert.ok(work[lane + 1].y > at.y);
    assert.deepEqual(move(1.62), none);
    move(1.04);
    assert.ok(at.equals(work[lane + 1]));
    assert.deepEqual(move(1.04, { ...run[48], muscleOutlet: run[48].content }), none);
    assert.deepEqual(move(1.04, { ...run[48], muscleUse: 0 }), none);
  }
  view.dispose();
});

test("A cut at the carrier clears the foreground and leaves an intact membrane at an empty site", () => {
  const f = timeline("meal", 75, false, null, "mixed")[48],
    half = timeline("meal", 75, false, "sensitivity", "mixed")[48];
  const s = uptakeScene();
  try {
    const d = studyFor("muscle", address("uptake", "reserve", "ring-5"), "meal")!;
    const draw = (frame = f, id = "ring-5") => {
      s.update(frame, 0, 0, id, 1, deliverySeconds * 0.86, false, { ...d, ridingGlucose: id });
      s.group.updateMatrixWorld(true);
    };
    const find = (id: string, kind = "carrier") =>
      s.group.children.find((k) => k.userData.sample === id && k.name === kind)!;
    const whole = s.group.children.filter((k) => k.name === "membrane" && k instanceof T.InstancedMesh);
    draw();
    const cut = s.group.children.find((k) => k.userData.section === "lipids") as T.InstancedMesh;
    assert.ok(cut.visible && cut.count > 100);
    assert.ok(whole.length && whole.every((k) => !k.visible));
    assert.ok(!find("ring-1").visible);
    const nearest = (id: string) => {
      const site = find(id, "glucose").position;
      const matrix = new T.Matrix4(),
        p = new T.Vector3();
      let nearest = Infinity,
        edge = -Infinity;
      for (let i = 0; i < cut.count; i++) {
        cut.getMatrixAt(i, matrix);
        p.setFromMatrixPosition(matrix);
        edge = Math.max(edge, p.z);
        nearest = Math.min(nearest, Math.hypot(p.x - site.x, p.z - site.z));
      }
      assert.ok(Math.abs(edge - site.z) < 0.06);
      return nearest;
    };
    assert.ok(find("ring-5").visible && nearest("ring-5") > 2.49);
    draw(half);
    assert.ok(!find("ring-5").visible && nearest("ring-5") < 0.2);
    draw(f, "ring-6");
    assert.ok(find("ring-1").visible && nearest("ring-6") > 2.49);
    s.update(f, 0, 0, "ring-5", 1, deliverySeconds * 0.86);
    assert.ok(!cut.visible && whole.some((k) => k.visible));
  } finally {
    s.dispose();
  }
});

test("The liver crossing and the blood map meet at the liver and yield to the first valve", async () => {
  const { liverMoment, foodPassage } = await import("../../app/body/FoodJourney");
  const { bloodMapCargo } = await import("../../app/body/sinusoidCargo");
  assert.equal(liverMoment(183), undefined);
  assert.equal(liverMoment(184), 0.08);
  for (let i = 185; i < 376; i++) {
    assert.ok(liverMoment(i)! > liverMoment(i - 1)!);
    assert.equal(foodPassage(i), undefined);
  }
  assert.equal(liverMoment(376), undefined);
  assert.equal(foodPassage(376)?.valve, "tricuspid");
  assert.equal(bloodMapCargo("blood-trip~fat"), undefined);
  for (const kind of ["amino", "glucose"]) {
    const channel = studyFor("liver", address("sinusoid-wall", "blood-trip~" + kind), "meal", true)!;
    assert.equal(channel.liverPass?.kind, kind);
    assert.equal(channel.back, "Back to blood map");
    assert.equal(bloodMapCargo(channel.parent), kind);
  }
});

test("The free glucose ring clears the liver pore in either direction", async () => {
  const { cargoAt, crossingStudy } = await import("../../app/body/sinusoidCargo");
  const { liverZoom } = await import("../../app/body/hepaticCrossing");
  const f = timeline("meal", 75, false, null, "mixed");
  const incoming = cargoAt("glucose", f[48]),
    outgoing = cargoAt("glucose", f[8]);
  const scan = sinusoidScene();
  const v = new T.Vector3();
  for (const moment of [8, 48]) {
    const state = moment === 8 ? outgoing : incoming;
    const d = crossingStudy("blood-trip~glucose", "", state);
    for (let j = 37; j <= 60; j++) {
      const u = j / 100;
      const t = state.direction < 0 ? 1 - u : u;
      scan.update(f[moment], 0, 0, "", 1, t, false, d);
      scan.group.updateMatrixWorld();
      const m = scan.group.children.find((m) => m.visible && m.name === "cargo") as T.Mesh;
      const pos = m.geometry.getAttribute("position");
      let radius = 0;
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(m.matrix);
        radius = Math.max(radius, Math.hypot(v.x, v.z));
      }
      assert.ok(radius > 0.3 && radius < 1, "ring radius " + radius);
      assert.ok(Math.abs(liverZoom(incoming, u) - liverZoom(outgoing, 1 - u)) < 1e-6);
    }
  }
  assert.equal(liverZoom(incoming, 0.84), liverZoom(outgoing, 0.16));
  assert.ok(liverZoom(incoming, 0.84) > liverZoom(incoming, 0.49));
});

test("The two faces of a wet villus meet their own glucose sample and separate from fat", () => {
  const gut = intestineScene(true);
  const meal = timeline("meal", 75, false, null, "mixed")[48];
  const replay = (kind: string, t: number) => {
    const d = studyFor("gut", "tunnel~tunnel!!villus-5680!wet-0~villus-5680~" + kind, "meal", true)!;
    gut.update(meal, 0, 0, d.target, 1, t, false, d);
    gut.group.updateMatrixWorld(true);
    return d.replay!;
  };
  try {
    const a = replay("glucose", 0.21);
    const cell = gut.group.getObjectByName("absorbing-cell")!;
    const find = (name: string) => cell.children.find((m) => m.userData.transport === name) as T.Mesh;
    const entry = find("SGLT1"),
      exit = find("GLUT2");
    assert.equal(a.label(0.21), "Through the brush");
    assert.ok(entry.visible && exit.visible);
    assert.ok(entry.getWorldPosition(new T.Vector3()).distanceTo(gut.follow!) < 1e-6);
    const opening = entry.morphTargetInfluences!.slice();
    replay("glucose", 0.257);
    assert.notDeepEqual(entry.morphTargetInfluences, opening);
    const b = replay("glucose", 0.45);
    assert.equal(b.label(0.45), "Out of the cell");
    assert.ok(exit.getWorldPosition(new T.Vector3()).distanceTo(gut.follow!) < 1e-6);
    const held = exit.matrixWorld.clone();
    const steps = replay("glucose-base", 0.45);
    assert.equal(steps.label(0.38), "Inside the cell");
    assert.equal(steps.label(0.45), "At GLUT2");
    assert.equal(steps.label(0.51), "Just outside");
    assert.ok(exit.matrixWorld.equals(held));
    const plane = exit.userData.sectionPlane.value;
    assert.ok(plane < -0.25);
    assert.ok(exit.getWorldPosition(new T.Vector3()).distanceTo(gut.follow!) < 1e-6);
    replay("glucose-base", 0.59);
    assert.equal(Math.abs(exit.userData.sectionPlane.value), 0);
    assert.ok(exit.getWorldPosition(new T.Vector3()).distanceTo(gut.follow!) > 0.01);
    replay("glucose-base", 0.45);
    assert.equal(exit.userData.sectionPlane.value, plane);
    for (const kind of ["fat", "amino"]) {
      const c = replay(kind, 0.21);
      assert.equal(entry.visible || exit.visible, false);
      assert.notEqual(c.label(0.21), a.label(0.21));
    }
    replay("glucose", 0.21);
    assert.ok(entry.visible && exit.visible);
    assert.deepEqual(entry.morphTargetInfluences, opening);
  } finally {
    gut.dispose();
  }
});

test("The muscle stop on the blood map holds the same site when insulin sensitivity changes", async () => {
  const { arrivalSite, muscleMoment, foodPassage } = await import("../../app/body/FoodJourney");
  const f = timeline("meal", 75, false, null, "mixed")[48],
    h = timeline("meal", 75, false, "sensitivity", "mixed")[48];
  const site = arrivalSite(f);
  assert.equal(site.id, "ring-6");
  assert.equal(muscleMoment(812, site), undefined);
  assert.equal(muscleMoment(1001, site), undefined);
  assert.equal(muscleMoment(813, site), 0.76);
  for (let i = 814; i <= 1000; i++) {
    assert.ok(muscleMoment(i, site)! > muscleMoment(i - 1, site)!);
    assert.equal(foodPassage(i), undefined);
  }
  const d = studyFor("muscle", address("uptake", "blood-trip", site.id), "meal")!;
  assert.equal(d.back, "Back to blood map");
  assert.equal(d.parent, "blood-trip");
  const sample = uptakeScene();
  const ring = sample.group.children.find((m) => m.name === "glucose" && m.userData.sample === site.id)!;
  const at = (value: number, frame: typeof f) => {
    const phase = muscleMoment(value, site)!;
    sample.update(frame, 0, 0, d.target, 1, phase * deliverySeconds, false, { ...d, ridingGlucose: site.id });
    assert.ok(ring.visible);
    assert.ok(Math.abs(sample.follow!.x - ring.position.x) < 0.1 || phase < 0.81);
    return ring.position.y;
  };
  try {
    assert.ok(at(825, f) > 0);
    assert.ok(at(966, f) < 0);
    assert.ok(at(966, h) > 0);
    assert.ok(at(966, f) < 0);
  } finally {
    sample.dispose();
  }
});

test("The muscle exchanger takes turns with a single pocket and leaves the meal totals alone", async () => {
  const { exchangeMoment, foodPassage } = await import("../../app/body/FoodJourney");
  const { exchangePose, exchangeScene } = await import("../../app/body/exchanger");
  const { exchangeSteps, showsExchange } = await import("../../app/body/exchangeStudy");
  const frames = timeline("meal", 75, false, null, "mixed");
  const f = frames[48],
    waiting = frames[0];
  const start = [f.muscleAminoBlood, f.muscleAmino, f.proteinStored];
  assert.ok(showsExchange(f));
  assert.ok(!showsExchange(waiting));
  assert.ok(!showsExchange({ ...f, muscleAmino: 0 }));
  assert.equal(exchangeMoment(812), undefined);
  assert.equal(exchangeMoment(1001), undefined);
  assert.equal(studyFor("muscle", "amino-exchange", "meal"), null);
  const d = studyFor("muscle", "amino-exchange~blood-trip", "meal", true)!;
  assert.equal(d.back, "Back to blood map");
  assert.equal(d.replay!.label(exchangeMoment(966)!), "Blue binds");
  for (let i = 813; i <= 1000; i++) {
    const t = exchangeMoment(i)!;
    assert.ok(t >= 0 && t <= 1 && (i === 813 || t > exchangeMoment(i - 1)!));
    assert.equal(foodPassage(i), undefined);
    const q = exchangePose(t);
    assert.ok(q.outer * q.inner === 0);
    assert.ok(Math.abs(q.incoming.y) > 2 || Math.abs(q.outgoing.y) > 2);
  }
  const s = exchangeScene();
  const incoming = s.group.getObjectByName("incoming")!,
    outgoing = s.group.getObjectByName("outgoing")!;
  const coat = s.group.getObjectByName("carrier") as T.Mesh;
  function at(index: number, target = "", frame = f) {
    s.update(frame, 0, 0, target, 1, exchangeSteps[index].at);
    s.group.updateMatrixWorld(true);
    return [incoming.parent!.position.y, outgoing.parent!.position.y];
  }
  try {
    const initial = at(0);
    assert.ok(initial[0] > 3 && initial[1] < -3);
    assert.equal(at(2)[0], 0);
    assert.deepEqual(coat.morphTargetInfluences, [0, 0]);
    assert.ok(at(3)[0] < 0);
    assert.ok(coat.morphTargetInfluences![1] > 0.98);
    assert.equal(at(4, "outgoing")[1], 0);
    assert.ok((coat.material as T.Material).opacity < 0.2);
    const done = at(6);
    assert.ok(done[0] < -3 && done[1] > 3);
    assert.deepEqual(at(0), initial);
    at(2, "", waiting);
    assert.ok(!incoming.visible && !outgoing.visible);
    at(2);
    assert.ok(incoming.visible && outgoing.visible);
    assert.deepEqual([f.muscleAminoBlood, f.muscleAmino, f.proteinStored], start);
  } finally {
    s.dispose();
  }
});

test("A blood replay starts at the villus and a link from inside a cell keeps its origin", async () => {
  const { gutMoment, fromBloodMap, liverMoment } = await import("../../app/body/FoodJourney");
  const { brushEntry } = await import("../../app/body/brushStudy");
  assert.equal(gutMoment(-1), undefined);
  assert.equal(gutMoment(184), undefined);
  for (let i = 0; i < 184; i++) {
    assert.ok(gutMoment(i)! > 0 && gutMoment(i)! < 1);
    if (i) assert.ok(gutMoment(i)! > gutMoment(i - 1)!);
    assert.equal(liverMoment(i), undefined);
  }
  assert.equal(fromBloodMap("villus~passage~blood-trip"), false);
  for (const kind of ["amino", "glucose"]) {
    const parent = "blood-trip~" + kind;
    const view = address("villus", parent) + "~~" + kind;
    const d = studyFor("gut", view, "meal", true)!;
    assert.equal(d.back, "Back to blood map");
    assert.equal(d.transfer, kind);
    assert.ok(fromBloodMap(d.parent));
    const label = (at: number) => d.replay!.label(gutMoment(at)!);
    assert.equal(label(0), "At the surface");
    assert.equal(label(45), "Across the lining");
    assert.equal(label(125), "Into blood");
    assert.equal(label(180), "Out of the villus");
    if (kind === "glucose") {
      const cell = address("villus", parent, "brush") + "~glucose";
      const held = studyFor("gut", brushEntry(cell, gutMoment(125)!, true), "meal", true)!;
      assert.ok(fromBloodMap(held.parent));
    }
  }
});

test("The villus section keeps both glucose passages registered to the same absorbing cell", async () => {
  const f = timeline("meal", 75, false, null, "mixed")[48];
  const s = villusScene();
  const { unpackStudy } = await import("../../app/body/studyAddress");
  const { heldBrush, brushEntry } = await import("../../app/body/brushStudy");
  const d = studyFor("gut", "villus~blood-trip!glucose~~glucose", "meal", true)!;
  const cell = "villus~blood-trip!glucose~brush~glucose";
  const brush = studyFor("gut", brushEntry(cell, 0.21, "cell"), "meal", true)!;
  assert.ok(heldBrush(brush.parent)?.framed);
  assert.ok(
    !heldBrush(
      unpackStudy(brushEntry("tunnel~tunnel!!villus-5680!wet-184~villus-5680~glucose-brush", 0.21, "cell"))
        .parent,
    ),
  );
  const entry = s.group.children.find((m) => m.userData.transport === "SGLT1") as T.Mesh;
  const exit = s.group.children.find((m) => m.userData.transport === "GLUT2") as T.Mesh;
  const fringe = s.group.children.find(
    (m) => m.name === "brush" && m.userData.cellPart && m instanceof T.InstancedMesh,
  ) as T.InstancedMesh;
  const waterFrame = timeline("drink", 600)[48];
  const step = (k: string, t: number, target = "") => {
    const view = studyFor("gut", "villus~~~" + k, k === "water" ? "drink" : "meal", true)!;
    assert.equal(view.transfer, k);
    s.update(k === "water" ? waterFrame : f, 0, 0, target, 1, t, false, view);
    s.group.updateMatrixWorld(true);
    return s.follow!.clone();
  };
  try {
    s.group.userData.zone = "at-enterocyte";
    assert.equal(d.replay!.label(0.21), "Through the brush");
    assert.equal(d.replay!.label(0.45), "Out of the cell");
    for (const [mesh, t, name] of [
      [entry, 0.21, "brush"],
      [exit, 0.45, "base"],
    ] as const) {
      const sugar = step("glucose", t);
      assert.ok(mesh.visible && mesh.name === name);
      assert.ok(mesh.getWorldPosition(new T.Vector3()).distanceTo(sugar) < 1e-5);
      step("glucose", 0.33, name);
      assert.equal((mesh.material as T.Material).opacity, 1);
      assert.ok(((mesh === entry ? exit : entry).material as T.Material).opacity < 0.1);
    }
    const count = fringe.count;
    for (const material of ["amino", "fat"]) {
      step(material, 0.33);
      assert.ok(!entry.visible && !exit.visible);
      assert.ok(fringe.count > count);
    }
    step("glucose", 0.33);
    assert.ok(entry.visible && exit.visible && fringe.count === count);
    // The tracked example is still readable and pickable when inspecting
    // a different feature. Ordinary streams have no instances during a replay.
    for (const material of ["glucose", "water", "amino", "fat"]) {
      step(material, 0.33);
      const example: T.Mesh<T.BufferGeometry, T.Material>[] = [];
      s.group.traverseVisible((m) => {
        if (m instanceof T.Mesh && !(m instanceof T.InstancedMesh) && m.name === "uptake") example.push(m);
      });
      assert.ok(example.length, material);
      const normal = example.map((m) => m.material.opacity);
      const at = s.follow!.clone();
      for (const part of ["brush", "base", "nucleus", "cell", "blood", "lymph", ""]) {
        step(material, 0.33, part);
        assert.deepEqual(
          example.map((m) => m.material.opacity),
          normal,
          material + " " + part,
        );
        assert.equal(s.follow!.distanceTo(at), 0);
        const direction = new T.Vector3().fromArray(absorptionEye).normalize();
        assert.equal(
          s.pick(new T.Raycaster(at.clone().addScaledVector(direction, 43), direction.negate())),
          "uptake",
        );
      }
    }
  } finally {
    s.dispose();
  }
});

test("The red cell ride keeps the selected part, clock and body stop independent", () => {
  const cache = new Map<StudyKind, SceneClock>();
  const path = "oxygen-loop~exercise~vein";
  const route = studyFor("vessels", path, "run")!;
  const ride = studyFor("vessels", address("blood-ride", path), "run")!;
  assert.equal(ride.parent, path);
  const clock = clockFor(cache, route, false)!;
  assert.equal(clockFor(cache, ride, false), clock);
  for (const part of ["wall", "cell", "oxygen", "stream"]) {
    const chosen = targetAddress(ride, part);
    const zoom = studyFor("vessels", chosen, "run")!;
    assert.equal(zoom.target, part);
    for (const stage of oxygenCourse) {
      clock.seek(stage.at);
      const stop = visitStop(zoom, clock.current, true);
      assert.equal(stop.key, stage.id);
      const inside = studyFor(stop.organ, stop.view, "run")!;
      assert.deepEqual(heldCircuit(inside.parent), { at: stage.at, view: chosen });
    }
  }
  assert.equal(studyFor("vessels", address("blood-ride", path, "bad"), "run")!.target, "");
});

test("In the red cell ride the visible surface picks the part in place and other tissues fade", () => {
  const ride = circuitCell();
  const f = timeline("run", 60)[48];
  const item = (key: string) => ride.group.getObjectByName(key) as T.Mesh<T.BufferGeometry, T.Material>;
  const ray = (x: number, y: number) => new T.Raycaster(new T.Vector3(x, y, 3.5), new T.Vector3(0, 0, -1));
  const view = (target: string, phase = 0.54) => {
    ride.update(f, 0, 0, target, 1, phase);
    ride.group.updateMatrixWorld(true);
  };
  try {
    view("");
    const matrix = item("cell").matrixWorld.clone();
    assert.equal(ride.pick(ray(0.04, 0.24)), "cell");
    assert.equal(ride.pick(ray(0, -0.62)), "wall");
    const pair = ride.group.getObjectsByProperty("name", "oxygen").find((p) => p.parent!.visible)!;
    const at = pair.getWorldPosition(new T.Vector3());
    assert.equal(ride.pick(ray(at.x, at.y)), "oxygen");
    view("cell");
    assert.deepEqual(item("cell").matrixWorld, matrix);
    assert.equal(item("cell").material.opacity, 1);
    assert.equal(item("oxygen").material.opacity, 1);
    assert.ok(item("endothelium").material.opacity < 0.2);
    assert.ok(item("stream").material.opacity < 0.2);
    view("wall");
    assert.equal(item("endothelium").material.opacity, 1);
    assert.ok(item("cell").material.opacity < 0.2);
    view("", 0.35);
    assert.equal(ride.pick(ray(0, 0)), "cell");
    assert.equal(item("cell").material.opacity, 1);
    view("");
    assert.deepEqual(item("cell").matrixWorld, matrix);
  } finally {
    ride.dispose();
  }
});

test("With the red cell on the carbon return, the marker and visits follow the same route back", () => {
  const origin = studyFor("vessels", "oxygen-loop~exercise", "run")!;
  const trip = address("oxygen-loop", holdCircuit(origin, 0.54));
  const ride = address("blood-ride", trip, "carbon");
  const d = studyFor("vessels", ride, "run")!;
  assert.equal(d.parent, trip);
  assert.equal(d.target, "carbon");
  assert.ok(d.carbonLoop);
  assert.equal(stepsOf(d).length, 8);
  assert.equal(studyFor("vessels", targetAddress(d, "oxygen"), "run")!.target, "");
  assert.equal(
    studyFor("vessels", address("blood-ride", "oxygen-loop~exercise", "carbon"), "run")!.target,
    "",
  );
  const tissue = circuitCell();
  const frame = timeline("run", 60)[48];
  try {
    for (const step of stepsOf(d)) {
      const stop = visitStop(d, step.at, false);
      assert.equal(stop.t, returnTime(step.at));
      assert.deepEqual(heldCircuit(studyFor(stop.organ, stop.view, "run")!.parent), {
        at: step.at,
        view: ride,
      });
      tissue.update(frame, 0, 0, "carbon", 1, step.at, false, d);
      tissue.group.updateMatrixWorld(true);
      const atom = tissue.group.getObjectByName("carbon") as T.Mesh<T.BufferGeometry, T.Material>;
      assert.equal(atom.material.opacity, 1);
      const point = atom.getWorldPosition(new T.Vector3());
      point.z = 3.5;
      assert.equal(tissue.pick(new T.Raycaster(point, new T.Vector3(0, 0, -1))), "carbon");
      assert.ok(tissue.group.getObjectsByProperty("name", "oxygen").every((o) => !o.parent!.visible));
    }
  } finally {
    tissue.dispose();
  }
});

test("Lung blood on a meal trip takes up oxygen while its meal markers stay on the blood side", async () => {
  const { lungMoment, foodPassage } = await import("../../app/body/FoodJourney");
  const { mealGas } = await import("../../app/body/mealLung");
  const frames = timeline("meal", 75, false, null, "mixed"),
    f = frames[120];
  assert.equal(lungMoment(531.999), undefined);
  assert.equal(lungMoment(616), undefined);
  assert.equal(lungMoment(574), 0.5);
  assert.equal(mealGas(f, 0), Math.round(f.venousContent));
  assert.equal(mealGas(f, 1), Math.round(f.content));
  const trip = circuitCell();
  const point = new T.Vector3();
  const wall = trip.group.getObjectByName("air wall")!;
  const here = (name: string) =>
    trip.group.getObjectsByProperty("name", name).filter((m) => m.visible && m.parent!.visible) as T.Mesh[];
  try {
    for (const nutrient of ["glucose", "amino"]) {
      const path = address("meal-lung", "blood-trip~" + nutrient);
      const view = studyFor("lungs", path, "meal", true)!;
      assert.equal(view.bloodNutrient, nutrient === "amino" ? "aminoAcids" : "glucose");
      assert.equal(studyFor("lungs", targetAddress(view, "cargo"), "meal", true)!.target, "cargo");
      assert.equal(stepsOf(view).length, 4);
      for (let n = 532; n < 616; n++) {
        const t = lungMoment(n)!;
        assert.equal(foodPassage(n), undefined);
        assert.ok(mealGas(f, t) <= mealGas(f, t + 0.001));
        trip.update(f, 0, 0, "", 1, t, false, view);
        trip.group.updateMatrixWorld(true);
        const markers = here("cargo");
        assert.ok(markers.length && wall.visible);
        for (const marker of markers) {
          const coords = marker.geometry.getAttribute("position");
          for (let i = 0; i < coords.count; i++) {
            point.fromBufferAttribute(coords, i).applyMatrix4(marker.matrixWorld);
            assert.ok(
              point.y < wall.position.y + exchangeBoundary(point.x - wall.position.x),
              "meal marker in air",
            );
          }
        }
        const at = markers[0].getWorldPosition(point);
        at.z = 2.5;
        assert.equal(trip.pick(new T.Raycaster(at, new T.Vector3(0, 0, -1))), "cargo");
      }
      trip.update(f, 0, 0, "cargo", 1, 0.5, false, view);
      assert.equal((here("cargo")[0].material as T.Material).opacity, 1);
      assert.ok((here("cell")[0].material as T.Material).opacity < 0.2);
      trip.update(frames[0], 0, 0, "", 1, 0.5, false, view);
      assert.equal(here("cargo").length, 0);
      assert.ok(here("oxygen").length);
    }
    assert.equal(studyFor("lungs", "meal-lung~blood-trip!fat", "meal"), null);
  } finally {
    trip.dispose();
  }
});

test("The pool cue follows the same pit as the fold and only appears on a spread of juice", () => {
  const scene = stomachScene(),
    ray = new T.Raycaster();
  const frames = [timeline("meal", 75, false, null, "mixed")[48], timeline("drink", 600)[48]];
  const view = studyFor("stomach", "cutaway~cutaway~~inside", "meal", true)!;
  try {
    for (const [w, h] of [
      [1366, 676],
      [390, 745],
      [320, 499],
      [568, 249],
    ]) {
      const eye = new T.PerspectiveCamera(passageEye.fov, w / h, 0.024, 500);
      eye.position.z = passageEye.radius;
      if (w < 500) eye.setViewOffset(w, h, 0, stomachLift(h), w, h);
      eye.updateMatrixWorld(true);
      for (const f of frames) {
        const at = (phase: number, frame = f) => {
          scene.update(frame, 0, 0, "", 0.95, phase * squeezeSeconds, false, view);
          scene.group.updateMatrixWorld(true);
          return juiceContact(scene.group, eye, 95);
        };
        assert.equal(at(0.45), undefined);
        const p = at(0.904);
        assert.ok(p);
        assert.equal(juiceContact(scene.group, eye, 57), undefined);
        ray.setFromCamera(new T.Vector2(p.x, p.y), eye);
        assert.equal(scene.pick(ray), "pit-" + foldPit);
        const later = at(0.97);
        assert.ok(later && later.distanceTo(p) > 0.01);
        assert.equal(at(0.18), undefined);
        assert.deepEqual(at(0.904), p);
        eye.rotateY(Math.PI);
        eye.updateMatrixWorld(true);
        assert.equal(juiceContact(scene.group, eye, 95), undefined);
        eye.rotateY(-Math.PI);
        eye.updateMatrixWorld(true);
      }
    }
    const f = timeline("run", 60)[48];
    scene.update(f, 0, 0, "", 0.95, 0.904 * squeezeSeconds, false, view);
    assert.equal(
      scene.group.children.find((m) => m.userData.stream === foldPit)!.userData.contactRow,
      undefined,
    );
  } finally {
    scene.dispose();
  }
});

test("By folds keeps the labelled source on a visible gastric pit for meal and water", () => {
  const s = stomachScene();
  const ray = new T.Raycaster();
  try {
    for (const frame of [timeline("meal", 75, false, null, "mixed")[48], timeline("drink", 600)[16]]) {
      const d = studyFor("stomach", "cutaway~cutaway~~inside", frame.water ? "drink" : "meal", true)!;
      for (const phase of [0.17, 0.45, 0.91]) {
        s.update(frame, 0, 0, "", 0.57, phase * squeezeSeconds, false, d);
        s.group.updateMatrixWorld(true);
        for (const [w, h] of [
          [320, 499],
          [568, 255],
          [1366, 676],
        ]) {
          const eye = new T.PerspectiveCamera(passageEye.fov, w / h, 0.024, 500);
          eye.position.z = passageEye.radius;
          if (w === 320) eye.setViewOffset(w, h, 0, stomachLift(h), w, h);
          eye.updateMatrixWorld(true);
          const p = juiceSource(s.group, eye, 57);
          assert.ok(p);
          ray.setFromCamera(new T.Vector2(p.x, p.y), eye);
          assert.equal(s.pick(ray), "pit-" + foldPit);
          assert.equal(juiceSource(s.group, eye, 95), undefined);
          eye.rotateY(Math.PI);
          eye.updateMatrixWorld(true);
          assert.equal(juiceSource(s.group, eye, 57), undefined);
        }
      }
    }
  } finally {
    s.dispose();
  }
});

test("The outlet section keeps the meeting point of the moving cusps and the lining behind it", async () => {
  const { valveOutlets } = await import("../../app/body/valveOutlets");
  const { fourChamberNormal } = await import("../../app/pulse/section");
  for (let n = 1; n <= 100; n++) {
    assert.ok(chamberCut(n) > chamberCut(n - 1));
    if (n <= 10 || n >= 55) assert.ok(Math.abs(chamberCut(n) - cutAt(n)) < 1e-6);
  }
  const walls = valveOutlets({});
  const layer = (k: string) =>
    walls.group.getObjectByName(k + " outflow") as T.Mesh<T.BufferGeometry, T.ShaderMaterial>;
  try {
    for (const heartRate of [72, 138]) {
      const c = heartCycle({
        heartRate,
        strokeVolume: heartRate === 72 ? 70 : 90,
        map: 96,
        sympathetic: heartRate === 72 ? 0.16 : 0.72,
      });
      for (const side of ["rv", "lv"] as const) {
        const { phase, valve, opening } = sectionAt(c, side, false)!;
        const h = chamberCut(100 - opening);
        const ids = leafletIds.filter((id) => leafletGroup(id) === valve);
        assert.equal(ids.length, 3);
        const tips = ids.map((id) => {
          const g = valveLeaflet(valve, id);
          const width = (g.attributes.rim.array as Float32Array).findIndex((t) => t > 0);
          const p = new T.Vector3().fromBufferAttribute(
            g.attributes.position,
            g.attributes.position.count - 1 - Math.floor(width / 2),
          );
          g.dispose();
          return p;
        });
        assert.ok(tips.every((p) => p.distanceTo(tips[0]) < 0.001));
        for (let i = 0; i < 100; i++) {
          const p = inMovingHeart(tips[0].clone(), c, i / 100);
          assert.ok(p.dot(fourChamberNormal) < h, valve + " loses its centre at " + i);
        }
        walls.update(c, phase, undefined, valve, true, undefined, h);
        const wall = layer(valve);
        assert.ok(wall.visible && wall.material.depthWrite);
        assert.equal(wall.material.uniforms.inSection.value, 1);
        assert.equal(wall.material.uniforms.liningId.value, chamberPartId(valve));
        const full = wall.material.uniforms.stretch.value;
        walls.update(c, 0.72, undefined, "wall", true, undefined, h);
        assert.ok(!wall.material.depthWrite);
        assert.notEqual(wall.material.uniforms.stretch.value, full);
        walls.update(c, 0.72, side, "", true);
        assert.equal(wall.material.uniforms.inSection.value, 0);
        assert.equal(
          wall.material.uniforms.liningId.value,
          chamberPartId(side === "lv" ? "aorta-lining" : "trunk-lining"),
        );
        assert.ok(wall.visible);
        assert.ok(walls.group.children.every((m) => m === wall || !m.visible));
        walls.update(c, 0.72, undefined, "");
        assert.equal(walls.group.visible, false);
      }
    }
  } finally {
    walls.dispose();
  }
});

test("Both pressure readings, the sign and the moving valve come from the same beat sample", async () => {
  const { valvePressure } = await import("../../app/body/chamberSection");
  const { across } = await import("../../app/pulse/valveTiming");
  for (const heartRate of [72, 138]) {
    const c = heartCycle({
      heartRate,
      strokeVolume: heartRate > 100 ? 90 : 70,
      map: 97,
      sympathetic: heartRate > 100 ? 0.73 : 0.15,
    });
    for (const k of ["mitral", "tricuspid", "aortic", "pulmonary"] as const) {
      const [up, down] = across[k];
      const states = new Set<boolean>();
      for (let j = 0; j < c.samples; j++) {
        const t = (j + 0.5) / c.samples;
        const { before, after, open, difference } = valvePressure(c, t, k);
        assert.equal(before, c.pressure[up][j]);
        assert.equal(after, c.pressure[down][j]);
        assert.equal(before - after, difference);
        assert.equal(open, before > after);
        assert.equal(swing(c, k, t) > 0, open);
        const d = localHeartReading(c, t, k);
        assert.equal(d.stage, open ? "Open" : "Closed");
        states.add(open);
      }
      assert.equal(states.size, 2);
      assert.deepEqual(valvePressure(c, 1, k), valvePressure(c, (c.samples - 0.5) / c.samples, k));
    }
  }
});

test("Air follows the moving water and food surface inside the dimmed stomach", () => {
  const drink = timeline("drink", 600),
    meal = timeline("meal", 75, false, null, "mixed");
  const s = stomachScene(),
    d = studyFor("stomach", "cutaway~cutaway~meal~inside", "drink", true)!;
  const caps = s.group.children.find((m) => m.userData.airCaps) as T.InstancedMesh<
    T.SphereGeometry,
    T.MeshStandardMaterial
  >;
  const wall = s.group.getObjectByName("lining") as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
  const tone = wall.material.color.clone(),
    mat = new T.Matrix4(),
    up = new T.Vector3(),
    point = new T.Vector3();
  const probe = new T.MeshBasicMaterial({ side: T.DoubleSide });
  try {
    assert.ok(caps.material.transparent && !caps.material.depthWrite);
    assert.ok(caps.geometry.parameters.thetaLength < Math.PI * 0.6);
    for (const f of [drink[3], drink[48], meal[48]]) {
      const pool = s.group.children.find((m) =>
        f.water ? m.userData.waterSurface : m.userData.mealSurface,
      ) as T.Mesh;
      const surface = new T.Mesh(pool.geometry, probe);
      for (const phase of [0.15, 0.45, 0.78]) {
        s.update(f, 0, 0, "meal", 0.95, squeezeSeconds * phase, false, d);
        assert.ok(pool.visible && caps.visible && caps.count > 0);
        assert.ok(wall.material.depthWrite && !wall.material.transparent);
        assert.ok(wall.material.color.r < tone.r);
        surface.geometry.computeBoundingSphere();
        for (let i = 0; i < caps.count; i++) {
          caps.getMatrixAt(i, mat);
          up.setFromMatrixColumn(mat, 1).normalize();
          point.setFromMatrixPosition(mat).add(up);
          const hit = new T.Raycaster(point, up.negate()).intersectObject(surface)[0];
          assert.ok(hit && Math.abs(hit.distance - 1) < 0.001, "cap base touches the final sheet");
          assert.ok(Math.abs(up.dot(hit.face!.normal)) > 0.99, "cap follows local slope");
        }
      }
    }
    s.update(drink[215], 0, 0, "meal", 0.95, 0, false, d);
    assert.ok(!caps.visible && !s.group.children.find((m) => m.userData.waterSurface)!.visible);
    s.update(drink[48], 0, 0, "meal", 0.68, 0);
    assert.ok(!caps.visible && wall.material.transparent && !wall.material.depthWrite);
    assert.deepEqual(wall.material.color, tone);
  } finally {
    probe.dispose();
    s.dispose();
  }
});

test("A followed mouthful keeps the layout and viewing angle of the moving stomach lens", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  const outer = stomachScene(),
    inner = gastricVista();
  const lamp = inner.group.children.find((o) => o instanceof T.PointLight) as T.PointLight;
  const home = lamp.position.clone(),
    power = lamp.intensity;
  const arrangement = (group: T.Group) => {
    const chosen = group.children.filter((o) => o.name === "chosen-bite" && o.visible) as T.InstancedMesh[];
    assert.equal(chosen.length, 19);
    // Ignore the difference between the two pool scales and let each
    // wave seat the pieces at its own height.
    const mat = new T.Matrix4();
    const layout = chosen.flatMap((o) => {
      o.getMatrixAt(0, mat);
      return [mat.elements[12], mat.elements[14]];
    });
    return layout.map((x, i) => (x - layout[i % 2]) / mat.getMaxScaleOnAxis());
  };
  let offset: T.Vector3 | undefined;
  try {
    for (const [id, t, phase] of [
      [7, 0, 0.45],
      [7, 24, 0.65],
      [7, 48, 0.34],
      [2, 24, 0.86],
      [4, 36, 0.17],
      [9, 70, 0.4],
      [1, 0, 0.2],
      [11, 0, 0.83],
    ]) {
      const target = "bite-" + id,
        at = phase * squeezeSeconds;
      const s = studyFor("stomach", "cutaway~cutaway~" + target + "~inside", "meal", true)!;
      const v = studyFor("stomach", "antrum~cutaway~" + target, "meal", true)!;
      outer.update(meal[t], 0, 0, target, 0.95, at, false, s);
      inner.update(meal[t], 0, 0, target, 1, at, false, { ...v, followBite: id });
      outer.group.updateMatrixWorld(true);
      const a = arrangement(outer.group),
        b = arrangement(inner.group);
      assert.ok(a.every((x, i) => Math.abs(x - b[i]) < 1e-5));
      const lens = biteWindow(outer.group)!;
      const view = lens.axis.clone().transformDirection(outer.group.matrixWorld.clone().invert());
      assert.ok(view.dot(biteSight().normalize()) > 0.9999);
      const light = lamp.position.clone().sub(inner.follow!);
      offset ??= light;
      assert.ok(offset.distanceTo(light) < 1e-5);
    }
    inner.update(meal[2], 0, 0, "", 1, 0);
    assert.deepEqual(lamp.position, home);
    assert.equal(lamp.intensity, power);
  } finally {
    outer.dispose();
    inner.dispose();
  }
});

test("Watch breakup follows only the interval this mouthful takes to come apart", () => {
  const meal = timeline("meal", 75, false, null, "mixed");
  const distinct = new Set<number>();
  for (let id = 1; id <= 12; id++) {
    const target = "bite-" + id,
      interval = breakupInterval(meal, target)!;
    const phase = (i: number) => biteState(gastricState(meal[i]), id);
    assert.equal(phase(interval.from), "together");
    assert.equal(phase(interval.to - 1), "separating");
    assert.equal(phase(interval.to), "apart");
    assert.ok(interval.ms > 100);
    distinct.add(interval.to);
  }
  assert.ok(distinct.size > 4);
  const a = meal[17],
    b = meal[18];
  assert.equal(blendBiteFrames(a, b, 0), a);
  assert.equal(blendBiteFrames(a, b, 1), b);
  const mid = blendBiteFrames(a, b, 0.5);
  const first = gastricState(a),
    last = gastricState(b);
  assert.ok(gastricState(mid).broken > first.broken && gastricState(mid).broken < last.broken);
  assert.ok(Math.abs(gastricState(mid).amount - (first.amount + last.amount) / 2) < 1e-6);
  assert.equal(breakupInterval(meal, "meal"), undefined);
  assert.equal(breakupInterval(timeline("meal", 15), "bite-3"), undefined);
  assert.equal(breakupInterval(timeline("drink", 600), "bite-1"), undefined);
});

test("A protein example belongs to the mixed meal and keeps the selected bite on a round trip", () => {
  const from = address("antrum", address("cutaway", "surface", "bite-7"), "bite-7");
  const visit = (view: string) => studyFor("stomach", view, "meal", true)!;
  const sample = variant(visit(from), "coil-5", "bite-7");
  const lens = visit(sample);
  assert.equal(lens.biteProtein, 5);
  assert.equal(lens.target, "bite-7");
  assert.equal(siteTrace(lens), "stomachPeptides");
  assert.equal(visit(address("pepsin", sample, "bond")).parent, sample);
  assert.equal(variant(lens, "", lens.target), from);
  assert.equal(visit(targetAddress(lens, "wall")).biteProtein, undefined);
  assert.equal(visit(targetAddress(lens, "bite-8")).biteProtein, undefined);
  assert.equal(visit(from + "~coil-11").biteProtein, undefined);
  assert.equal(visit("antrum~cutaway~meal~coil-5").biteProtein, undefined);
  assert.equal(studyFor("stomach", sample, "meal")!.biteProtein, undefined);
  assert.equal(studyFor("stomach", sample, "drink")!.biteProtein, undefined);
});

test("A cut exposes the tip before the base and still-covered cells block vessel selection", () => {
  const s = bendScene();
  try {
    const f = timeline("meal", 75, false, null, "mixed")[48];
    const seat = 27321;
    const d = studyFor("gut", "bend~antrum!cutaway~leaf-27321", "meal", true)!;
    const half = Math.tan((passageEye.fov * Math.PI) / 360);
    const ray = (dx: number) =>
      new T.Raycaster(
        new T.Vector3(0, 0, passageEye.radius),
        new T.Vector3(2 * dx * half, 0.058 * half, -1).normalize(),
      );
    // The longer blades put the capillary loop farther out. The
    // lymphatic near the base sits behind a translucent neighbour.
    const nearBase = ray(-0.06),
      middle = ray(0.022),
      tip = ray(0.1);
    const pin = s.group.getObjectByName("selected-villus")!;
    const at = (cut: number) => {
      s.update(f, 0, 0, d.target, cut, portionSeconds, false, {
        ...d,
        lumen: true,
        followPortion: true,
        wallSeat: seat,
      });
      s.group.updateMatrixWorld(true);
      assert.equal(s.group.userData.contact, "edge");
      return [nearBase, middle, tip].map((r) => s.pick(r));
    };
    const covered = [d.target, d.target, d.target];
    assert.deepEqual(at(0), covered);
    const before = pin.matrixWorld.clone();
    assert.deepEqual(at(0.24), [d.target, d.target, "blood"]);
    assert.deepEqual(at(0.45), [d.target, "blood", "blood"]);
    assert.deepEqual(at(1), ["lymph", "blood", "blood"]);
    assert.deepEqual(at(0), covered);
    assert.ok(pin.matrixWorld.equals(before));
  } finally {
    s.dispose();
  }
});

test("Meal markers identify the inlet to each turn and preserve structure-specific readings", async () => {
  const { carriesMeal, chamberStudy, mealPassage } = await import("../../app/body/chamberSection");
  const f = timeline("meal", 75, false, null, "mixed");
  for (const nutrient of ["aminoAcids", "glucose"] as const) {
    const zero = f[0].mealBlood[nutrient];
    for (const [place, pool] of [
      ["rv", "returning"],
      ["lv", "lungs"],
      ["mitral", "lungs"],
      ["tricuspid", "returning"],
      ["pulmonary", "lungs"],
      ["aortic", "arterial"],
    ] as const) {
      assert.equal(carriesMeal(zero, place), false);
      assert.equal(carriesMeal({ ...zero, [pool]: 0.001 }, place), true);
      assert.equal(carriesMeal({ ...f[48].mealBlood[nutrient], [pool]: 0 }, place), false);
    }
    for (const key of ["rv-blood", "lv-blood", "rv", "lv", "tricuspid", "pulmonary", "mitral", "aortic"]) {
      const study = chamberStudy("blood-trip", key);
      const read = mealPassage(study, nutrient);
      assert.match(read(f[0]), /no tracer/);
      assert.match(read(f[48]), nutrient === "glucose" ? /glucose/ : /amino acids/);
    }
    for (const key of ["FJ2421", "ridges", "tricuspid-front", "rv-cell", "supports"]) {
      const study = chamberStudy("blood-trip", key);
      assert.equal(study.target, key);
      assert.equal(mealPassage(study, nutrient), study.reading);
    }
  }
});
test("The rolling liquid near the tip follows the retained cells, yields to tissue and stays out of the valve", () => {
  const blood = valveBlood({});
  const c = heartCycle({ heartRate: 72, strokeVolume: 70, map: 92, sympathetic: 0.4 });
  const fluid = blood.group.getObjectByName("Liquid near the ventricular tip") as T.InstancedMesh<
    T.BufferGeometry,
    T.ShaderMaterial
  >;
  const cells = blood.group.getObjectByName("Blood near the ventricular tip") as T.InstancedMesh;
  const { tipState, tipOrigin, tipBasis } = fluid.material.uniforms;
  try {
    for (const side of ["rv", "lv"] as const) {
      const cell = new T.Matrix4();
      for (const full of [true, false]) {
        const amount = (full ? c.summary.endDiastolic : c.summary.endSystolic)[side];
        const at = c.volume[side].indexOf(amount) / c.samples;
        blood.update(c, at, side, side + "-blood", true);
        assert.ok(fluid.visible && cells.visible);
        assert.ok(Math.abs(tipState.value.y - (full ? 0 : 1)) < 1e-6);
        assert.equal(tipState.value.z, +(side === "lv"));
        assert.ok(Math.abs(tipBasis.value.determinant() - 1) < 1e-6);
        for (let j = 0; j < cells.count; j++) {
          cells.getMatrixAt(j, cell);
          assert.ok(new T.Vector3().setFromMatrixPosition(cell).distanceTo(tipOrigin.value) < 15);
        }
      }
      blood.update(c, 0.3, side, "ridges", true);
      assert.ok(!fluid.visible && cells.visible);
      blood.update(c, 0.72, side, side === "lv" ? "mitral" : "tricuspid");
      assert.ok(!fluid.visible && !cells.visible);
    }
  } finally {
    blood.dispose();
  }
});

test("The digestive overview shares its wall finishes while a close-up still marks one level", async () => {
  const { bodyEsophagus } = await import("../../app/body/swallowScene");
  const g = new T.BufferGeometry(),
    outside = bodyEsophagus(g),
    inside = swallowScene();
  const keys = (group: T.Group) =>
    group
      .getObjectsByProperty("name", "tube")
      .filter(
        (v): v is T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> =>
          v instanceof T.Mesh && !!v.userData.wallSpan,
      )
      .map((v) => v.material.customProgramCacheKey());
  try {
    outside.update(1, null, false);
    const shared = keys(outside.group);
    assert.deepEqual(shared, ["swallow-lining", "tissue", "wall-section", "wall-section"]);
    assert.deepEqual(
      keys(inside.group),
      shared.map((key) => key + "-level"),
    );
    outside.update(0, null, true);
    assert.deepEqual(keys(outside.group), shared);
  } finally {
    outside.dispose();
    inside.dispose();
    g.dispose();
  }
});

test("Muscle views keep the chosen side through energy and sugar activities before geometry loads", async () => {
  const { muscleSource, muscleDestination } = await import("../../app/body/movement");
  const { sceneKey } = await import("../../app/body/activityAreas");
  const route = (key: string, from: string) => {
    const example = destinations.find((d) => sceneKey(d) === key)!;
    return muscleDestination(example.view, muscleSource(from));
  };
  for (const id of ["FJ1443", "FJ1433M"]) {
    const place = route("muscle-passage", id)!;
    assert.equal(place, "fibres~" + id + "~carrier-1");
    const motor = route("synthase", place)!;
    assert.equal(
      studyFor("muscle", motor, "run")!.parent,
      address("mitochondrion", address("fibres", id), "motor"),
    );
    assert.equal(route("sarcomere", motor), address("sarcomere", address("fibres", id, "contractile")));
    const ring = route("glucose-crossing", id)!;
    assert.equal(studyFor("muscle", ring, "meal")!.target, "ring-6");
    assert.equal(route("muscle-sugar", ring), address("branch-tip", address("reserve", id)));
    assert.equal(route("insulin-arrival", ring), address("insulin-arrival", address("reserve", id)));
    assert.equal(route("knee", ring), undefined);
  }
  for (const invalid of [
    "",
    "surface",
    "FJ143",
    "FJ999999",
    "leg",
    "fibres~leg",
    "other~FJ1443",
    "FJ1443!bad",
  ])
    assert.equal(muscleSource(invalid), "");
});

test("Sodium and glucose enter together, then only the ions visit the lateral pump", async () => {
  const { intestinalIons } = await import("../../app/body/intestinalPump");
  const outside = intestinalIons(0.11),
    enter = intestinalIons(0.21),
    split = intestinalIons(0.27);
  for (const i of [0, 1]) {
    assert.ok(outside.na[i].y > 1);
    assert.equal(enter.na[i].y, 1);
    assert.ok(split.na[i].y < 0.5);
  }
  assert.deepEqual(outside.na[2], split.na[2]);
  assert.ok(outside.na[2].y < 0);
  const motor = intestinalIons(0.37),
    out = intestinalIons(0.44),
    back = intestinalIons(0.53);
  const near = (p: T.Vector3) => p.distanceTo(new T.Vector3(-0.054, -0.225, -0.957)) < 0.1;
  assert.equal(motor.na.filter(near).length, 3);
  assert.ok(out.na.every((p) => p.z < -1.25));
  assert.ok(out.k.length === 2 && out.k.every((p) => p.z < -1));
  // Inside the column, clear of the membrane on every side.
  assert.ok(back.k.every((p) => Math.hypot(p.x, p.z) < 0.5));
  assert.ok(out.turn > 0.99 && back.turn === 0);
  // Time runs both ways on the local replay. Check the path between
  // the brush and the protein, including the join to the shared cycle.
  let last = outside;
  for (let i = 111; i < 560; i++) {
    const cur = intestinalIons(i / 1000);
    for (const k of ["na", "k"] as const)
      cur[k].forEach((p, j) => {
        assert.ok(last[k][j].distanceTo(p) < 0.05);
        const r = Math.hypot((p.x + 0.326) / 0.39, (p.y + 0.446) / 0.219, (p.z - 0.421) / 0.34);
        assert.ok(r > 1, "Ion inside the nucleus");
      });
    last = cur;
  }
  assert.deepEqual(intestinalIons(0.21), enter);
  const s = bendScene(),
    f = timeline("meal", 75, false, null, "mixed")[48];
  try {
    const origin = studyFor("gut", "bend~antrum!cutaway~leaf-27321~open", "meal", true)!;
    const link = bendCrossing(origin, "glucose", 0.998);
    const selected = studyFor("gut", link + "-sodium", "meal", true)!;
    assert.equal(selected.crossingPart, "sodium");
    assert.equal(selected.portionPhase, 0.998);
    assert.equal(inspectCrossing(selected), link);
    const beats = stepsOf(selected);
    for (const e of beats) assert.equal(selected.replay!.label(e.at), e.name);
    const draw = (t: number, d = selected) => {
      s.update(f, 0, 0, d.target, 1, t, false, { ...d, followPortion: true, lumen: true });
      s.group.updateMatrixWorld(true);
    };
    draw(0.21);
    const cell = s.group.getObjectByName("absorbing-cell")!;
    const gate = cell.children.find((o) => o.userData.transport === "NaK") as T.Mesh;
    const ions = (id: string) => cell.children.filter((o) => o.userData.ion === id && o.visible);
    assert.equal(ions("Na").length, 2);
    assert.equal(ions("K").length, 0);
    const eye = gate.getWorldPosition(new T.Vector3());
    const first = gate.morphTargetInfluences!.slice();
    draw(0.44);
    assert.deepEqual(gate.getWorldPosition(new T.Vector3()), eye);
    assert.notDeepEqual(gate.morphTargetInfluences, first);
    assert.equal(ions("Na").length, 3);
    assert.equal(ions("K").length, 2);
    draw(0.53);
    assert.equal(ions("Na").length, 0);
    assert.equal(ions("K").length, 2);
    for (const kind of ["fat", "amino"] as const) {
      const other = studyFor("gut", bendCrossing(selected, kind) + "-sodium", "meal", true)!;
      assert.equal(other.transfer, kind);
      assert.equal(other.crossingPart, undefined);
      draw(0.28, other);
      assert.equal(gate.visible, false);
      assert.equal(ions("Na").length, 0);
      assert.equal(ions("K").length, 0);
    }
    draw(0.21);
    assert.deepEqual(gate.morphTargetInfluences, first);
    assert.equal(ions("Na").length, 2);
  } finally {
    s.dispose();
  }
});

import { exampleBelt, beltAt } from "../../app/simulation/regionalBreath";
import { signalView, sideView } from "../../app/body/LungSignals";

test("A regional breath can still rise when its partner falls. Neither local reading is computed from tidal volume", () => {
  assert.equal(beltAt(undefined, 0.42), undefined);
  const split = beltAt(exampleBelt, 0.42)!;
  assert.equal(split.left.trend, 1);
  assert.equal(split.right.trend, -1);
  assert.ok(Math.abs(split.left.height - 0.724) < 1e-8);
  assert.ok(Math.abs(split.right.height - 0.798) < 1e-8);
  const other = beltAt({ left: exampleBelt.right, right: exampleBelt.left }, 0.42)!;
  assert.deepEqual(other.left, split.right);
  assert.deepEqual(other.right, split.left);
  for (const phase of [0, 1]) {
    for (const signal of Object.values(beltAt(exampleBelt, phase)!)) {
      assert.equal(signal.height, 0);
      assert.equal(signal.trend, 0);
    }
  }
  assert.equal(beltAt(exampleBelt, 0.55)!.left.trend, 0);
  assert.equal(beltAt(exampleBelt, 0.3)!.right.trend, 0);
});

test("A belt observation does not survive its removal or become a branch setting", () => {
  assert.equal(signalView(sideView("left"))?.side, "left");
  assert.equal(signalView(sideView("left", "left"))?.side, undefined);
  assert.equal(signalView(sideView("right", "left"))?.sample, exampleBelt);
  assert.equal(signalView("activity~breath-total")?.sample, undefined);
  for (const view of ["activity", "activity~FJ2453~wall", "activity~belt-left~wall", "activity~belt-other"])
    assert.equal(signalView(view), undefined);
});

test("Torn bite faces shed smaller scraps that ride the liquid and keep their source at both scales", () => {
  const meal = timeline("meal", 75),
    water = timeline("drink", 600);
  for (const [i, scene] of [stomachScene(), gastricVista()].entries()) {
    const study = studyFor("stomach", i ? "antrum~cutaway~bite-7" : "cutaway~cutaway~~pool", "meal", false)!;
    const pulp = scene.group.children.find((o) => o.userData.pulpFrom) as T.InstancedMesh;
    const pose = (n: number, phase = 0, target = "", frames = meal) => {
      scene.update(frames[n], 0, 0, target, 0.84, phase * squeezeSeconds, false, study);
      scene.group.updateMatrixWorld(true);
      return pulp.instanceMatrix.array.slice(0, pulp.count * 16);
    };
    try {
      assert.ok(pulp);
      assert.equal(pose(0).length, 0);
      const separated = pose(24);
      assert.ok(pulp.visible && pulp.count > 0);
      assert.ok(
        Array.from(pulp.userData.pulpFrom as Uint8Array)
          .slice(0, pulp.count)
          .includes(7),
      );
      assert.deepEqual(pose(24, 0, "bite-7"), separated);
      assert.notDeepEqual(pose(24, 0.36, "bite-7"), separated);
      assert.ok(pose(48).length > separated.length);
      assert.equal(pose(24, 0, "", water).length, 0);
      assert.ok(!pulp.visible);
      assert.deepEqual(pose(24), separated);
      if (!i) {
        const camera = new T.PerspectiveCamera(passageEye.fov, 1, 0.01, 250),
          ray = new T.Raycaster();
        camera.position.z = passageEye.radius;
        camera.updateMatrixWorld(true);
        ray.setFromCamera(new T.Vector2(0.01535, -0.06312), camera);
        assert.ok(
          ray.intersectObjects(
            scene.group.children.filter((o) => o.visible && o.name),
            false,
          )[0].object === pulp,
        );
        assert.equal(scene.pick(ray), "bite-7");
      }
    } finally {
      scene.dispose();
    }
  }
});

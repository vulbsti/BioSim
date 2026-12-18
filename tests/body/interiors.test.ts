import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { timeline } from "../../app/body/model";
import { address, studyFor, targetAddress } from "../../app/body/depth";
import { intestinalState, intestineScene } from "../../app/body/intestine";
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
      assert.equal(!!active("uptake"), !!intestinalState(f).flux);
      assert.equal(!!active("contents"), intestinalState(f).visible);
    }
    assert.ok(region.pick(new T.Raycaster(new T.Vector3(0, 0, 300), new T.Vector3(0, 0, -1))));
    region.dispose();
  }
});

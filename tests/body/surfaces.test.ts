import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import test from "node:test";
import { decodeLayers, decodeSurface, surfaces, type Surface } from "../../app/surfaces/data";

import type { Atlas } from "../../app/anatomy";
import { loadBody, paint } from "../../app/body/anatomy";
import { snapshot } from "../../app/body/model";
import { createBody } from "../../app/simulation/engine";
import {
  interior,
  detailsFor,
  picked,
  closeUp,
  sections,
  groupBranches,
  selectedPart,
} from "../../app/body/explore";

function asset(name: Surface | "layers") {
  const source = readFileSync("public/models/surfaces/" + name + ".bin.gz");
  return new Uint8Array(gunzipSync(source)).buffer;
}

const expected = {
  stomach: { kinds: [12], center: [38, 1177, 38], size: [134, 116, 113] },
  kidneys: { kinds: [10], center: [1, 1107, -14], size: [178, 123, 52] },
  pancreas: { kinds: [13], center: [12, 1119, 21], size: [120, 73, 51] },
  bladder: { kinds: [11], center: [-1, 889, -8], size: [66, 38, 71] },
  gut: { kinds: [14, 15, 16, 17], center: [-5, 995, 4], size: [244, 319, 185] },
  heart: { kinds: [0, 1, 2, 3, 4, 5], center: [18, 1329, 11], size: [123, 153, 131] },
  brain: { kinds: [6, 7, 8], center: [-1, 1626, -20], size: [141, 166, 180] },
  liver: { kinds: [9], center: [-11, 1184, 23], size: [208, 155, 159] },
};
for (const name of surfaces)
  test(name + " retains its parts, contact shadows and atlas registration", () => {
    const g = decodeSurface(asset(name)),
      { kinds, center, size } = expected[name];
    const kind = g.getAttribute("kind").array,
      index = g.getIndex()!.array;
    assert.deepEqual([...new Set(kind)].sort(), kinds);
    // A convex surface such as the bladder has little self-occlusion.
    assert.ok(new Set(g.getAttribute("contact").array).size >= (name === "bladder" ? 4 : 45));
    assert.equal(
      g.getAttribute("fat").array.some((x) => x > 0),
      name === "heart",
    );
    assert.ok(g.getAttribute("normal").array.every(Number.isFinite));
    for (let i = 0; i < index.length; i += 3) {
      assert.equal(kind[index[i]], kind[index[i + 1]]);
      assert.equal(kind[index[i]], kind[index[i + 2]]);
    }
    g.computeBoundingBox();
    const box = g.boundingBox!;
    for (let i = 0; i < 3; i++) {
      const min = box.min.getComponent(i),
        max = box.max.getComponent(i);
      assert.ok(Math.abs((min + max) / 2 - center[i]) < 4);
      assert.ok(Math.abs(max - min - size[i]) < 5);
    }
  });
test("rejects truncated, incompatible and out-of-bounds surface data", () => {
  const data = asset("liver");
  assert.throws(() => decodeSurface(data.slice(0, 6)), /Invalid display/);
  assert.throws(() => decodeSurface(data.slice(0, -1)), /Invalid display/);
  const v = new DataView(data);
  v.setUint16(12 + 9 * v.getUint32(4, true), 65535, true);
  assert.throws(() => decodeSurface(data), /Invalid surface index/);
  v.setUint8(0, 0);
  assert.throws(() => decodeSurface(data), /Invalid display/);
});
test("contact maps match the source vertex order for all five lobes and the body layers", () => {
  const buffer = asset("layers"),
    masks = decodeLayers(buffer);
  const manifest = (file: string): Atlas =>
    JSON.parse(readFileSync("public/models/" + file + ".json", "utf8"));
  const source = [
    ...manifest("lung-surfaces").parts,
    ...manifest("atlas").parts.filter(
      (p) => p.id === "FJ2810" || ["muscular", "skeletal", "connective"].includes(p.system),
    ),
  ];
  assert.equal(masks.size, source.length);
  for (const p of source) assert.equal(masks.get(p.id)?.length, p.vertexCount, p.id);
  assert.throws(() => decodeLayers(buffer.slice(0, -1)), /Invalid shading range/);
});

test("the assembled body retains every selectable range, group and connection", async (t) => {
  t.mock.method(globalThis, "fetch", async (url: string) => {
    assert.ok(url.startsWith("/models/"));
    return new Response(new Uint8Array(readFileSync("public" + url)));
  });
  const body = await loadBody(new AbortController().signal);
  for (const key of Object.keys(interior) as (keyof typeof interior)[]) {
    if (!key.startsWith("under")) assert.ok(body.get(key)?.geometry.index?.count, key);
  }
  assert.equal(
    sections.reduce((n, k) => n + body.get(k)!.geometry.index!.count, 0),
    body.get("gut")!.geometry.index!.count,
  );
  const airway = body.get("bronchi")!.geometry;
  const parts = detailsFor(airway);
  const options = groupBranches(parts);
  assert.equal(parts.length, 101);
  assert.equal(options.length, 23);
  for (const part of parts) {
    const branch = selectedPart(options, part.id)!;
    assert.equal(branch.name, part.name);
    assert.ok(branch.pieces!.includes(part));
    assert.ok(branch.bounds.containsBox(part.bounds));
    const hit = picked(airway, part.start / 3);
    assert.equal(hit?.id, part.id);
    assert.equal(selectedPart(options, hit!.id), branch);
  }
  for (const branch of options) {
    const copy = closeUp(airway, branch, false);
    assert.equal(
      copy.index!.count,
      branch.pieces!.reduce((s, p) => s + p.count, 0),
    );
    assert.deepEqual(Object.keys(copy.attributes).sort(), Object.keys(airway.attributes).sort());
    assert.ok(copy.getAttribute("normal").array.every(Number.isFinite));
    copy.dispose();
  }
  const ids = new Set<string>();
  for (const k of ["muscle", "bones", "vessels", "veins"] as const) {
    const g = body.get(k)!.geometry;
    let cursor = 0;
    for (const item of detailsFor(g)) {
      assert.ok(!ids.has(item.id), item.id);
      ids.add(item.id);
      assert.equal(item.start, cursor);
      assert.equal(picked(g, cursor / 3)?.id, item.id);
      cursor += item.count;
      assert.equal(picked(g, cursor / 3 - 1)?.id, item.id);
      assert.ok(!item.bounds.isEmpty());
      if (["FJ3259", "FJ1464", "FJ3411", "FJ3477"].includes(item.id)) {
        const detail = closeUp(g, item);
        assert.ok(detail.index!.count >= item.count * 4);
        assert.ok(detail.attributes.position.array.every(Number.isFinite));
        assert.ok(detail.attributes.normal.array.every(Number.isFinite));
        assert.ok(item.bounds.clone().expandByScalar(0.1).containsPoint(detail.boundingSphere!.center));
        detail.dispose();
      }
    }
    assert.equal(cursor, g.index!.count);
  }
  assert.equal(ids.size, 1761);
  // Digestive overlays use atlas vessel walls. Check the upstream/downstream
  // meshes overlap in height at their junction and respond to the tracer.
  const gutVeins = body.get("mesenteric")!,
    portal = body.get("portal")!;
  for (const mesh of [gutVeins, portal]) mesh.geometry.computeBoundingBox();
  assert.ok(gutVeins.geometry.boundingBox!.max.y > portal.geometry.boundingBox!.min.y);
  const rest = snapshot(createBody());
  paint(body, null, rest, rest, 0, 0, -1, "meal", true);
  assert.equal(portal.material.uniforms.transfer.value.y, 0);
  const loaded = { ...rest, taggedPortal: 50, absorption: 0.3, mealLiver: 1.5, release: 2.1 };
  paint(body, null, loaded, rest, 0, 0, -1, "meal", true);
  for (const key of ["mesenteric", "portal", "liver", "pancreas"] as const) {
    assert.ok(body.get(key)!.visible, key);
    assert.ok(body.get(key)!.material.uniforms.transfer.value.y > 0, key);
  }
  paint(body, null, { ...rest, urine: 4 }, rest, 0, 0, -1, "drink", true);
  assert.equal(portal.visible, false);
  assert.ok(body.get("ureters")!.material.uniforms.transfer.value.y > 0);
  paint(body, "liver", loaded, rest, 0, 0, -1, "meal", false, "Surface");
  assert.equal(body.get("liver")!.material.uniforms.transfer.value.y, 0);
  assert.equal(portal.visible, false);
  for (const mesh of body.values()) {
    mesh.geometry.dispose();
    mesh.material.dispose();
  }
});

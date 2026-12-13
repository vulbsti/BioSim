import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import assert from "node:assert/strict";
import test from "node:test";
import { decodeSurface, surfaces, type Surface } from "../../app/surfaces/data";

function asset(name: Surface) {
  const source = readFileSync("public/models/surfaces/" + name + ".bin.gz");
  return new Uint8Array(gunzipSync(source)).buffer;
}

const expected = {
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
    assert.ok(new Set(g.getAttribute("contact").array).size > 60);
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

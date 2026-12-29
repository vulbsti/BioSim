// Send the same indexed triangles the 3D picker uses to part_map.py.
// Run via the Python entry point. No server or GPU is needed.
import { readFile } from "node:fs/promises";
import { gunzipSync } from "node:zlib";
import { once } from "node:events";
import { loadBody } from "../../app/body/anatomy";
import { detailsFor, region } from "../../app/body/explore";

const layer = process.argv[2];
if (!["muscle", "bones", "vessels"].includes(layer)) throw Error("Unknown layer");
globalThis.fetch = async (input) => {
  const url = String(input);
  if (!url.startsWith("/models/") || url.includes("..")) throw Error(url);
  const data = await readFile("public" + url);
  return new Response(new Uint8Array(url.endsWith(".gz") ? gunzipSync(data) : data));
};
const body = await loadBody(new AbortController().signal);
const seen = new Set<string>();
for (const [key, mesh] of body) {
  if (region(key) !== layer) continue;
  const g = mesh.geometry,
    v = g.getAttribute("position"),
    idx = g.index!;
  for (const { id, name, start, count } of detailsFor(g)) {
    if (seen.has(id) || !count || count % 3 !== 0) throw Error("Invalid range " + id);
    seen.add(id);
    const data = Buffer.allocUnsafe(12 * count);
    for (let j = 0; j < count; j++) {
      const i = idx.getX(start + j);
      data.writeFloatLE(v.getX(i), 12 * j);
      data.writeFloatLE(v.getY(i), 12 * j + 4);
      data.writeFloatLE(v.getZ(i), 12 * j + 8);
    }
    process.stdout.write(JSON.stringify({ id, name, key, count }) + "\n");
    if (!process.stdout.write(data)) await once(process.stdout, "drain");
  }
}
if (!seen.size) throw Error("No selectable parts");

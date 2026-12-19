import { Box3, Vector3, type BufferGeometry } from "three";
import type { Detail, Piece } from "./explore";
import type { Site } from "./surfaceParts";

// Record runs in source order. An indexed display mesh can combine several
// areas with a single material. Keep its triangles and shared edges intact.
export function surfaceRanges(
  g: BufferGeometry,
  key: Piece,
  identify: (vertex: number) => string,
  sites: Record<string, Site>,
) {
  const index = g.index!,
    xyz = g.getAttribute("position"),
    p = new Vector3(),
    ranges: Detail[] = [];
  let last = "";
  for (let i = 0; i < index.count; i += 3) {
    const code = identify(index.getX(i));
    if (code !== last) {
      last = code;
      const site = sites[code];
      if (site)
        ranges.push({
          id: "surface~" + code,
          key,
          site,
          name: site.name,
          bounds: new Box3(),
          start: i,
          count: 0,
        });
    }
    if (!sites[code]) continue;
    const entry = ranges[ranges.length - 1];
    entry.count += 3;
    for (let j = i; j < i + 3; j++) entry.bounds.expandByPoint(p.fromBufferAttribute(xyz, index.getX(j)));
  }
  return ranges;
}
export function mergeSites(entries: Detail[]) {
  const byId = new Map<string, Detail>();
  for (const p of entries) {
    const match = byId.get(p.id);
    if (!match) byId.set(p.id, p);
    else {
      if (!match.pieces)
        byId.set(p.id, {
          ...match,
          bounds: match.bounds.clone().union(p.bounds),
          count: match.count + p.count,
          pieces: [match, p],
        });
      else {
        match.pieces.push(p);
        match.count += p.count;
        match.bounds.union(p.bounds);
      }
    }
  }
  return Array.from(byId.values());
}

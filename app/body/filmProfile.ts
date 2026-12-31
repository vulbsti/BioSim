import * as T from "three";
import { diorama, sheet, tissue, v3, pi } from "./tissue";
import { airwayRow, cellOnFilm } from "./airwayRow";
import { ciliatedWall } from "./ciliatedWall";
import { fleck, filmHeight, filmTravel, lining, type Inside, type Surface } from "./clearance";
import { airwayLining, airwayFilm } from "./airwayLining";
import { brush, columns, perCell, segments, sectionInset } from "./ciliaryStroke";

// Hold the wall at the midpoint of this fleck's journey. The section is
// cut out of the same folded tube and rotated so that mucus moves left.
export function filmProfile(point: Surface) {
  const s = diorama(),
    group = new T.Group();
  group.name = "film section";
  group.add(...s.group.children.slice(), s.group);
  let low = 0,
    high = 0,
    front = 0,
    lastId = 0,
    lastSelected = 0,
    lastNarrow = -1;
  const width = 0.244;
  const visible = (u: number, a: number) => u >= low && u <= high && a >= front && a <= front + width;
  const cells = ciliatedWall(s, point);
  // Resolve a hit on any segment of a shaft to its attached cell.
  const order: number[] = [];
  let row: ReturnType<typeof airwayRow>;
  const plane = () => front + sectionInset;
  const background = brush(
    s,
    point,
    (u, a) => {
      if (!visible(u, a)) return false;
      const i = Math.floor(u * columns);
      if (row.byColumn.get(i)?.theta !== a || i === lastSelected) return false;
      order.push(i);
      return true;
    },
    plane,
  );
  const clear = lining(s, point, visible, background);
  const shafts = background.mesh;
  const solo = brush(
    s,
    point,
    (u, a) => row.byColumn.get(lastSelected)?.u === u && row.byColumn.get(lastSelected)?.theta === a,
    plane,
    true,
  );
  solo.mat.color.setHex(0xffe58b);
  solo.mat.emissive.setHex(0xffbf36);
  solo.mat.emissiveIntensity = 0.33;
  const { mat } = airwayLining(),
    { film, slide } = airwayFilm(true);
  const roof = sheet(158, 15),
    gel = sheet(160, 18),
    rim = sheet(160, 9);
  s.add("lining", new T.Mesh(roof.g, mat));

  film.transparent = true;
  film.depthWrite = false;
  film.opacity = 0.61;
  film.color.setHex(0x54c6b4);
  const water = sheet(160, 8);
  const liquid = tissue(0x459eb8, "fluid", 0.42, 2.74, 0.016);
  liquid.emissive.setHex(0x195272);
  liquid.emissiveIntensity = 0.39;
  liquid.transparent = true;
  liquid.opacity = 0.26;
  liquid.depthWrite = false;
  const fluid = s.add("", new T.Mesh(water.g, liquid));
  fluid.renderOrder = 4;
  const lid = s.add("mucus", new T.Mesh(gel.g, film));
  const band = s.add("mucus", new T.Mesh(rim.g, film));
  lid.renderOrder = 5;
  band.renderOrder = 6;
  const p = v3();
  function sample(grid: typeof roof, pos: (u: number, t: number, k: number) => number) {
    const uv = grid.g.getAttribute("uv");
    for (let i = 0, k = 0; i <= grid.rows; i++) {
      const u = low + ((high - low) * i) / grid.rows;
      for (let j = 0; j <= grid.columns; j++, k++) {
        const a = pos(u, j / grid.columns, k);
        grid.points.setXYZ(k, p.x, p.y, p.z);
        // Share one material seam at the leading edge of the gel.
        const v =
          grid === rim ? (j / grid.columns - 1) / 32 : grid === gel ? j / grid.columns / 16 : a / (2 * pi);
        uv.setXY(k, u, 0.5 + v);
      }
    }
    uv.needsUpdate = true;
    grid.finish();
  }
  function profile(r: Inside) {
    sample(roof, (u, t) => {
      const a = front + width * t;
      point(u, a, r(u, a), p);
      return a;
    });
  }
  function update(
    id: number,
    beat: number,
    arc: number,
    radius: Inside,
    patch: string,
    chosen: number,
    narrow: number,
  ) {
    const anchor = fleck(id, 0.5, arc),
      a = anchor.a;
    // Keep the longitudinal fold on this meridian. Open out the
    // neighbouring ridges in depth so the film never hides its own cut.
    const r: Inside = (u) => radius(u, a);
    const seat = cellOnFilm(patch);
    const selected = seat?.id === id ? seat.site.column : 0;
    if (selected) patch = "cilia";
    if (lastId !== id || lastNarrow !== narrow || lastSelected !== selected) {
      row = airwayRow(id);
      const { mid } = row;
      ({ low, high, front } = row);
      s.group.rotation.x = -pi * 0.5 - a;
      point(mid, a, r(mid, a), p);
      s.group.position.copy(p.applyEuler(s.group.rotation)).negate();
      profile(r);
      cells.build(id, a, r, selected);
      lastSelected = selected;
      lastId = id;
      lastNarrow = narrow;
    }
    s.focus(patch);
    const under = !!patch && patch !== "lining";
    mat.opacity = selected ? 0.29 : under ? 0.68 : 1;
    mat.depthWrite = true;
    cells.focus(selected, under);
    order.length = 0;
    clear(beat, arc, r, patch, chosen, true);
    solo.mesh.visible = !!selected;
    if (selected) solo.move(beat, arc, r, true);
    // The selected bundle stays opaque while its neighbours recede.
    if (patch === "cilia") {
      const m = shafts.material;
      if (m.transparent !== !!selected) m.needsUpdate = true;
      m.transparent = !!selected;
      m.opacity = selected ? 0.24 : 1;
      m.depthWrite = !selected;
    }
    const travel = filmTravel(beat);
    slide(travel);
    liquid.opacity = patch === "lining" ? 0.14 : 0.29;
    film.opacity = patch === "cilia" || patch === "lining" ? 0.51 : chosen ? 0.59 : 0.76;
    sample(water, (u, t) => {
      point(u, front, r(u, front) - t * (filmHeight(u, front, travel) - 0.33), p);
      return front + 0.074 * t;
    });
    sample(gel, (u, t) => {
      const a = front + t * width;
      point(u, a, r(u, a) - filmHeight(u, a, travel) - 0.73, p);
      return a;
    });
    sample(rim, (u, t) => {
      const h = filmHeight(u, front, travel) - 0.33 + 1.06 * t;
      point(u, front, r(u, front) - h, p);
      return front - 0.125 * (1 - t);
    });
  }
  // The spaces between individual shafts can be narrower than a
  // pixel. Measure to the current segments, including on a rotated cut.
  function nearTuft(ray: T.Raycaster) {
    let best = 0.135 ** 2,
      column = 0;
    const m = new T.Matrix4(),
      a = v3(),
      b = v3();
    const line = ray.ray.clone().applyMatrix4(m.copy(s.group.matrixWorld).invert());
    for (const mesh of [shafts, solo.mesh]) {
      if (!mesh.visible) continue;
      for (let i = 0; i < mesh.count; i++) {
        mesh.getMatrixAt(i, m);
        a.set(0, -0.5, 0).applyMatrix4(m);
        b.set(0, 0.5, 0).applyMatrix4(m);
        const d = line.distanceSqToSegment(a, b);
        if (d >= best) continue;
        best = d;
        column = mesh === solo.mesh ? lastSelected : order[Math.floor(i / (perCell * segments))];
      }
    }
    return row.byColumn.get(column);
  }
  return {
    group,
    update,
    dispose: s.dispose,
    pick(ray: T.Raycaster) {
      // Dust embedded in the translucent gel takes precedence over its surface.
      const grain = ray.intersectObject(s.group.getObjectByName("mucus")!, false)[0];
      if (grain?.instanceId !== undefined) return "dust-" + (grain.instanceId + 1);
      const hits = s.hits(ray);
      const shaft = hits.find((h) => h.object.name === "cilia");
      if (shaft?.instanceId !== undefined) {
        const column =
          shaft.object === solo.mesh
            ? lastSelected
            : order[Math.floor(shaft.instanceId / (perCell * segments))];
        const tuft = row.byColumn.get(column);
        if (tuft) return row.cell(tuft);
      }
      const near = nearTuft(ray);
      if (near) return row.cell(near);
      const hit = hits[0];
      if (hit?.object.name === "lining") {
        const col = hit.object.userData.column;
        const tuft =
          col !== undefined
            ? row.byColumn.get(col)
            : cells.pick((s.group.worldToLocal(p.copy(hit.point)).x + 72) / 111);
        if (tuft) return row.cell(tuft);
      }
      return hit?.object.name;
    },
  };
}

import * as T from "three";
import { type Section } from "./cells";
import { gastricSurface, top } from "./foveolar";
import { gelLevel } from "./juiceFlow";
import { colorBufferSection } from "./mucusBarrier";
import { barrierAt, bins } from "../simulation/gastricBarrier";
import { sheet, tissue, sin, cos, noise } from "./tissue";

// Draw only the selected cell a second time with its original finish.
// The rest stay batched. Exact instance ownership also makes a granule
// or the nucleus pick the same cell as the membrane underneath it.
function cellHighlight(s: Section, cells: T.Group, surface: ReturnType<typeof gastricSurface>) {
  const { bodies, rows } = surface;
  const key = "picked-surface-cell";
  function finish<TMat extends T.Material>(m: TMat) {
    const copy = m.clone();
    copy.customProgramCacheKey = m.customProgramCacheKey;
    copy.onBeforeCompile = m.onBeforeCompile;
    return copy;
  }
  const cell = s.add(key, new T.Mesh(bodies[0].geometry, finish(bodies[0].material)), cells);
  cell.raycast = () => {};
  bodies.forEach((m, i) => {
    m.userData.surfaceCell = i + 1;
  });
  const parts = rows.map(([mesh, stride]) => {
    mesh.userData.cellStride = stride;
    const detail = s.add(
      key,
      new T.InstancedMesh(mesh.geometry, finish(mesh.material as T.Material), stride),
      cells,
    );
    detail.renderOrder = mesh.renderOrder;
    detail.raycast = () => {};
    return { mesh, stride, detail };
  });
  const matrix = new T.Matrix4(),
    color = new T.Color();
  return (number: number) => {
    const i = number - 1;
    cell.visible = !!bodies[i];
    if (cell.visible) cell.geometry = bodies[i].geometry;
    for (const { mesh, stride, detail } of parts) {
      detail.visible = cell.visible;
      if (!detail.visible) continue;
      for (let k = 0; k < stride; k++) {
        mesh.getMatrixAt(i * stride + k, matrix);
        detail.setMatrixAt(k, matrix);
        if (mesh.instanceColor) {
          mesh.getColorAt(i * stride + k, color);
          detail.setColorAt(k, color);
        }
      }
      detail.instanceMatrix.needsUpdate = true;
      if (detail.instanceColor) detail.instanceColor.needsUpdate = true;
    }
  };
}

export function surfaceHit(hit: T.Intersection) {
  const data = hit.object.userData;
  if (data.surfaceCell) return data.surfaceCell as number;
  if (data.cellStride && hit.instanceId !== undefined)
    return Math.floor(hit.instanceId / data.cellStride) + 1;
  return 0;
}

// The top edge of the cut runs along the very same moving surface as the
// two examples above. The bottom is fixed to the tops of the surface cells.
export function exposedLining(s: Section) {
  const slice = new T.Group(),
    cells = new T.Group();
  s.group.add(slice);
  slice.add(cells);
  const radius = 94;
  const scale = 0.67,
    seat = -32;
  cells.scale.set(1, scale, 0.75);
  cells.position.y = seat;
  const surface = gastricSurface(
    {
      ...s,
      group: cells,
      add: (id, m, parent = cells) => s.add(id === "blood" ? "blood" : "lining", m, parent),
    },
    radius,
  );
  // Continue the cut down through folded connective tissue behind the vessel.
  const base = sheet(58, 153);
  for (let i = 0, k = 0; i <= base.rows; i++)
    for (let j = 0; j <= base.columns; j++, k++) {
      const x = radius * ((2 * j) / base.columns - 1),
        u = i / base.rows;
      const a =
        cos(0.31 * x - 0.72 * i + sin(0.33 * i)) + 0.6 * sin(0.82 * x + 0.48 * i + cos(0.13 * x + 0.11 * i));
      base.points.setXYZ(k, x, -48.5 - 75 * u + 0.39 * a, -2.9 + 0.63 * a);
      const tone = (0.39 + 0.051 * a + 0.14 * noise(k)) * (0.17 + 0.83 * Math.exp(-7 * u));
      base.color.setXYZ(k, tone, 0.25 * tone, 0.21 * tone);
    }
  base.finish();
  s.add("lining", new T.Mesh(base.g, tissue(0xd17d79, "edge", 0.48, 2.7, 0.22)), slice);
  const front = sheet(bins - 1, 168);
  const boundary = s.add("gel", new T.Mesh(front.g, tissue(0xffffff, "edge", 0.22, 2.23, 0.061)), slice);

  const highlight = cellHighlight(s, cells, surface);
  let visible = true;
  const draw = (t: number, edge: number, show: boolean, limited = false, byGel = false, selected = 0) => {
    if (visible !== show) {
      visible = show;
      // Section.pick tests individual meshes even if an ancestor is hidden.
      slice.traverse((o) => {
        o.visible = show;
      });
    }
    if (!show) return;
    // Keep the comparison legible behind a selected passenger or cell.
    if (boundary.material.transparent) boundary.material.opacity = byGel ? 0.59 : 0.135;
    slice.position.z = edge;
    surface(t, limited);
    highlight(selected);
    colorBufferSection(
      front,
      barrierAt(t, limited),
      radius,
      (x, d) => (gelLevel(x, edge, t) + 1.42) * (1 - d) + (seat + scale * top(x)) * d,
    );
  };
  return Object.assign(draw, {
    releaseSite(cell: number, edge: number, out: T.Vector3) {
      const site = surface.pores[cell - 1];
      const x = site.x + 0.74 * cos(site.x);
      return out.set(x, seat + scale * top(x), edge + 2.14);
    },
    nearest(camera: T.PerspectiveCamera) {
      let score = Infinity,
        best: string | undefined;
      const p = new T.Vector3();
      for (const [i, cell] of surface.pores.entries()) {
        cells.localToWorld(p.set(cell.x, cell.y - 5, 1)).project(camera);
        if (Math.abs(p.x) > 0.96 || Math.abs(p.y) > 0.98 || Math.abs(p.z) > 1) continue;
        const distance = (p.x * camera.aspect) ** 2 + p.y * p.y;
        if (distance < score) {
          score = distance;
          best = "surface-cell-" + (i + 1);
        }
      }
      return best;
    },
  });
}

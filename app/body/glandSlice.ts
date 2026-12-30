import * as T from "three";
import type { Section } from "./cells";
import { v3, tissue } from "./tissue";

// A column, a mucus cup or a nucleus is a closed, nearly convex mesh.
// Keep the instanced surfaces behind the plane. Each triangle that
// crosses it contributes a short segment of the cell's exposed rim.
export type LayerCell = {
  cup?: number;
  matrix: T.Matrix4;
  color: T.Color;
  near: number;
  far: number;
};

export function sectionCells(
  d: Section,
  id: string,
  shape: T.BufferGeometry,
  batch: LayerCell[],
  color: number,
  depth: number,
) {
  const pos = shape.getAttribute("position"),
    faces = shape.index!;
  const paint = tissue(color, "vessel", 0.4, 2.15, 0.073);
  paint.vertexColors = true;
  const bind = paint.onBeforeCompile;
  const storage = shape.userData.mucin;
  paint.customProgramCacheKey = () => (storage ? "mucin-section" : "crypt-section");
  paint.onBeforeCompile = (shader, renderer) => {
    bind.call(paint, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      float edge=smoothstep(.908,.994,surfaceUV.x);
      float seam=smoothstep(.683,.944,surfaceUV.x)*(1.-edge);
      diffuseColor.rgb*=1.-.35*edge;
      diffuseColor.rgb+=vec3(.31,.116,.075)*seam;
      diffuseColor.rgb*=.79+.24*pores+.20*speck;
      float fleck=smoothstep(.69,.829,pores+.22*(speck-.5));
      diffuseColor.rgb+=vec3(.108,.082,.069)*fleck;
      ${
        storage
          ? `
        // Tiny stores are visible through the section at close range.
        // Fade the relief before a granule falls below a screen pixel.
        vec3 local=posLocal*1.56;
        float detail=1.-smoothstep(.3,.89,length(fwidth(local)));
        float granule=smoothstep(.24,.74,tissueField(local+vec3(.41*medium,.18*speck,.1)));
        float rounded=1.-abs(granule*2.-1.);
        diffuseColor.rgb=mix(diffuseColor.rgb, diffuseColor.rgb*(.61+.43*granule)+.28*vec3(.53,1.,.86)*pow(rounded,4.),detail);
        bumpHeight+=.97*detail*granule;
      `
          : ""
      }
      #include <roughnessmap_fragment>
    `,
    );
  };
  const cap = d.add(id, new T.Mesh(new T.BufferGeometry(), paint));
  cap.userData.section = "crypt";
  const ranges = new Map<number, { first: number; end: number }>();
  if (id === "goblet")
    cap.userData.cupAt = (hit: T.Intersection) => {
      const index = 3 * (hit.faceIndex ?? -1);
      for (const [cup, { first, end }] of ranges) if (index >= first && index < end) return cup;
    };
  const vertices = Array.from({ length: pos.count }, () => v3());
  const ends = Array.from({ length: faces.count }, () => v3());
  const centre = v3();
  const positions: number[] = [],
    colors: number[] = [],
    uv: number[] = [];
  const write = (p: T.Vector3, z: number, shade: number, r: number) => {
    positions.push(p.x, p.y, z);
    colors.push(shade, shade, shade);
    uv.push(r, 0);
  };
  const cut = (z: number, n: number) => {
    ranges.clear();
    positions.length = colors.length = uv.length = 0;
    for (let i = 0; i < n; i++) {
      const cell = batch[i];
      if (cell.near <= z) continue;
      for (let j = 0; j < pos.count; j++) vertices[j].fromBufferAttribute(pos, j).applyMatrix4(cell.matrix);
      let count = 0;
      centre.set(0, 0, 0);
      for (let j = 0; j < faces.count; j += 3) {
        const a = vertices[faces.getX(j)],
          b = vertices[faces.getX(j + 1)],
          c = vertices[faces.getX(j + 2)];
        if (a.z > z === b.z > z && b.z > z === c.z > z) continue;
        for (let k = 0; k < 3; k++) {
          const p = k === 0 ? a : k === 1 ? b : c,
            q = k === 0 ? b : k === 1 ? c : a;
          if (p.z > z === q.z > z) continue;
          centre.add(ends[count++].lerpVectors(p, q, (z - p.z) / (q.z - p.z)));
        }
      }
      if (count < 6) continue;
      centre.multiplyScalar(1 / count);
      const tint = cell.color.r,
        lip = z + 0.014 + depth;
      const first = positions.length / 3;
      for (let j = 0; j < count; j += 2) {
        const a = ends[j],
          b = ends[j + 1];
        const ccw = (a.x - centre.x) * (b.y - centre.y) > (a.y - centre.y) * (b.x - centre.x);
        write(centre, lip + 0.141, tint, 0);
        write(ccw ? a : b, lip, tint, 1);
        write(ccw ? b : a, lip, tint, 1);
      }
      if (cell.cup) ranges.set(cell.cup, { first, end: positions.length / 3 });
    }
    cap.visible = positions.length > 0;
    if (!cap.visible) return;
    const g = cap.geometry;
    const size = positions.length / 3;
    if (!g.hasAttribute("position") || g.getAttribute("position").count < size) {
      g.dispose();
      const capacity = Math.ceil(size * 1.28);
      for (const key of ["position", "color", "normal", "uv"]) {
        const dim = key === "uv" ? 2 : 3;
        const data = new T.BufferAttribute(new Float32Array(capacity * dim), dim).setUsage(
          T.DynamicDrawUsage,
        );
        if (key === "normal") for (let i = 0; i < capacity; i++) data.setZ(i, 1);
        g.setAttribute(key, data);
      }
    }
    const update = (name: string, src: number[]) => {
      const attribute = g.getAttribute(name) as T.BufferAttribute;
      attribute.set(src);
      attribute.needsUpdate = true;
    };
    update("position", positions);
    update("color", colors);
    update("uv", uv);
    g.setDrawRange(0, size);
    g.boundingSphere = null;
  };
  // The held face uses the exact triangles of this section, including
  // the cut through its own nucleus. It can be absent at a shallower cut.
  const held =
    id === "goblet" ? d.add("held-cup", new T.Mesh(new T.BufferGeometry(), cupPaint(paint))) : undefined;
  function hold(cup?: number) {
    if (!held) return;
    const span = cup && ranges.get(cup);
    held.visible = !!span;
    if (!span) return;
    const g = held.geometry;
    for (const name of ["position", "normal", "uv", "color"])
      g.setAttribute(name, cap.geometry.getAttribute(name));
    g.setDrawRange(span.first, span.end - span.first);
    g.boundingSphere = null;
  }
  return { cut, hold };
}

export function cupPaint(paint: T.MeshStandardMaterial) {
  const m = paint.clone();
  m.clippingPlanes = paint.clippingPlanes;
  m.onBeforeCompile = paint.onBeforeCompile;
  m.customProgramCacheKey = paint.customProgramCacheKey;
  m.emissive.copy(m.color).multiplyScalar(0.43);
  return m;
}

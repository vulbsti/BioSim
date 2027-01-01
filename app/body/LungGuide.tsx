import * as T from "three";
import type { RefObject } from "react";
import { branchFamily, lobeView } from "./surfaceParts";
import { branches, lobes } from "./bronchialRoutes";
import { protectSelection, type BodyMeshes } from "./anatomy";
import { closeUp, detailsFor, groupBranches, type Detail } from "./explore";
import { respiratoryPose, respiratoryHits } from "./breathing";
import { patchWindow, distalTissue, parenchyma, adjacentAirway } from "./branchTissue";

type Landmark = { id: string; title: string; side: number; level: number; hint: string };
const outer: Landmark[] = [
  ...lobes.map(([code, title, branches], i) => ({
    id: "surface~BP3D3-FMA" + code,
    title,
    side: i < 3 ? -1 : 1,
    level: [0, 1, 2, 0.55, 1.9][i],
    hint: branches.length + " named branches",
  })),
  { id: "surface~FJ2541", title: "Windpipe", side: 1, level: -0.65, hint: "Nose to lungs" },
];
const plain: Record<string, string> = {
  Apical: "Top",
  Anterior: "Front",
  Posterior: "Back",
  Lateral: "Outer",
  Medial: "Inner",
  Superior: "Top",
  "Medial basal": "Base · inner",
  "Anterior basal": "Base · front",
  "Lateral basal": "Base · side",
  "Posterior basal": "Base · back",
  "Superior lingular": "Upper lingula",
  "Inferior lingular": "Lower lingula",
};
export function branchCue(id: string) {
  const branch = branches.find((b) => b.id === id);
  if (branch) {
    const region = plain[branch.name] ?? branch.name;
    const lobe = branch.lobe.toLowerCase() + " lobe";
    const where = branch.name.includes("lingular")
      ? "the " + region.toLowerCase() + " in the left lung"
      : branch.name.endsWith("basal")
        ? "the " + region.split(" · ")[1] + " part of the " + lobe + " at its base"
        : "the " +
          region.toLowerCase() +
          (region === "Inner" || region === "Outer" ? " side" : "") +
          " of the " +
          lobe;
    return { name: branch.lobe, region, where };
  }
  const lobe = lobes.find(([code]) => id === "tree-" + code);
  if (lobe) return { name: lobe[1], region: lobe[2].length + " branches" };
}
const groups: Landmark[] = outer.map(({ id, ...item }) => ({
  ...item,
  id: id.startsWith("surface~BP") ? "tree-" + id.slice(-4) : "FJ2541",
}));
// A selected lobe and its magnified view share one drawing. Keep the
// far lung surface behind the branches and outline the near surface.
// The ordinary surface and branch ray tests stay in atlas space.
export function lobeWindow(meshes: BodyMeshes, key: string) {
  const lung = meshes.get("lungs"),
    airway = meshes.get("bronchi");
  if (!lung || !airway) return;
  const site = branches.find((b) => b.id === key);
  const family = site?.group ?? key;
  const shell = detailsFor(lung.geometry).find((p) => p.id === "surface~BP3D3-FMA" + family.slice(5));
  const options = groupBranches(detailsFor(airway.geometry));
  const tree = site ? options.find((p) => p.id === key) : branchFamily(options, key);
  if (!shell || !tree) return;
  const group = new T.Group();
  group.matrixAutoUpdate = false;
  const tissue = closeUp(lung.geometry, shell, false);
  const lumen = closeUp(airway.geometry, tree, false);
  function material(source: T.ShaderMaterial) {
    const m = source.clone();
    delete m.defines.CIRCULATION;
    m.blending = T.NormalBlending;
    m.stencilWrite = false;
    m.transparent = false;
    m.depthTest = m.depthWrite = true;
    m.uniforms.context.value = 0.06;
    m.uniforms.shell.value = -1;
    for (const param of ["signal", "workload", "ghost"]) m.uniforms[param].value = 0;
    return m;
  }
  const lining = material(lung.material),
    edge = material(lung.material),
    stream = material(airway.material);
  lining.side = T.BackSide;
  lining.uniforms.lungCut.value = 200;
  lining.uniforms.shell.value = 0.35;
  lining.transparent = true;
  lining.depthWrite = false;
  edge.side = T.FrontSide;
  edge.uniforms.lungCut.value = -240;
  edge.transparent = true;
  edge.depthWrite = false;
  const back = new T.Mesh(tissue, lining),
    front = new T.Mesh(tissue, edge),
    visibleTree = new T.Mesh(lumen, stream);
  visibleTree.name = "bronchi";
  front.renderOrder = 2;
  back.renderOrder = 1;
  for (const m of [back, visibleTree, front]) m.frustumCulled = false;
  group.add(back, visibleTree, front);
  if (!site) protectSelection(stream);
  const patches = site ? distalTissue(tree, stream.uniforms.breath) : undefined;
  let neighbours: T.Mesh<T.BufferGeometry, T.ShaderMaterial> | undefined;
  const windowAtTip = patches ? patchWindow(patches) : undefined;
  // The lens renders the whole segment, including the back of its lobe.
  // Only the terminal tissue belongs beside the uncovered airway in the
  // main scene. Reuse the same geometry, shader and fitted instances.
  const ends = patches?.clone();
  if (ends) {
    ends.matrixAutoUpdate = false;
    ends.visible = false;
  }
  if (site) {
    edge.defines.NEAR_EDGE = 1;
    edge.fragmentShader = lining.fragmentShader = parenchyma;
    lining.transparent = false;
    back.renderOrder = -1;
    if (patches) group.add(patches);
    const others = options.filter(
      (p) =>
        p.id === site.main || branches.some((b) => b.id === p.id && b.group === family && b.id !== site.id),
    );
    if (others.length) {
      const pieces = others.flatMap((p) => p.pieces ?? [p]);
      const shade = material(airway.material);
      shade.fragmentShader = adjacentAirway;
      shade.transparent = true;
      shade.depthWrite = false;
      shade.uniforms.breath = stream.uniforms.breath;
      neighbours = new T.Mesh(closeUp(airway.geometry, { ...tree, pieces }, false), shade);
      neighbours.frustumCulled = false;
      group.add(neighbours);
    }
  }
  return {
    group,
    segment: site,
    // closeUp packs triangles in the order of the selected parts.
    // Trace against the posed tree, never the shell in front of it.
    branchAt(ray: T.Raycaster, slop = 0) {
      if (site || !group.visible) return;
      const hit = respiratoryHits(ray, [visibleTree], slop)[0];
      if (hit?.faceIndex == null) return;
      let offset = hit.faceIndex * 3;
      for (const piece of tree.pieces ?? []) {
        if (offset < piece.count) return options.find((option) => option.pieces?.includes(piece));
        offset -= piece.count;
      }
    },
    patches,
    ends,
    windowAtTip,
    inspect(index: number, local: number, flow: number) {
      if (!patches) return;
      const m = patches.material;
      m.uniforms.inspect.value = true;
      m.uniforms.chosen.value = index;
      m.uniforms.local.value = local;
      m.uniforms.flow.value = flow;
      m.transparent = index >= 0;
      m.depthWrite = index < 0;
      // Keep the inactive tissue translucent around a clear inlet.
      patches.renderOrder = index < 0 ? 0 : 3;
      if (ends) ends.renderOrder = patches.renderOrder;
      if (neighbours) neighbours.visible = index < 0;
    },
    bounds: site ? tree.bounds : shell.bounds,
    update(matrix: T.Matrix4, strength: number, breath: number, flow: number) {
      if (ends) {
        ends.matrix.copy(matrix);
        ends.matrixWorldNeedsUpdate = true;
      }
      group.matrix.copy(matrix);
      group.matrixWorldNeedsUpdate = true;
      for (const m of [stream, edge, lining]) {
        m.uniforms.breath.value = strength;
        m.uniforms.air.value.set(2, breath, flow);
      }
    },
    dispose() {
      group.removeFromParent();
      tissue.dispose();
      lumen.dispose();
      neighbours?.geometry.dispose();
      neighbours?.material.dispose();
      ends?.removeFromParent();
      ends?.dispose();
      windowAtTip?.dispose();
      patches?.geometry.dispose();
      patches?.material.dispose();
      patches?.dispose();
      for (const m of [stream, edge, lining]) m.dispose();
    },
  };
}

function segments(family: string) {
  return branches
    .filter((b) => b.group === family)
    .map((b, i) => ({
      id: b.id,
      side: b.lobe.startsWith("Right") ? -1 : 1,
      level: i,
      title: plain[b.name] ?? b.name,
      hint: b.name,
    }));
}
export function LungGuide({
  inner = false,
  wall = false,
  host,
  selected,
  choose,
}: {
  inner?: boolean;
  wall?: boolean;
  host: RefObject<HTMLDivElement | null>;
  selected: string;
  choose: (view: string) => void;
}) {
  const family = inner && branches.find((b) => b.id === selected || b.group === selected);
  const landmarks = family
    ? segments(family.group)
    : wall
      ? groups.filter((g) => g.id.startsWith("tree-"))
      : inner
        ? groups
        : outer;
  return (
    <div
      ref={host}
      role="group"
      aria-label={
        family
          ? family.lobe + " branches"
          : wall
            ? "Branches by lobe"
            : inner
              ? "Airways on the body"
              : "Lobes on the body"
      }
      className="lungGuide"
      key={family ? family.group : inner ? "airways" : "surface"}
      data-family={family ? family.group : undefined}
      data-tree={inner || undefined}
      data-wall={wall || undefined}
    >
      {landmarks.map(({ id, title, side, level, hint }) => {
        const current = selected === id;
        return (
          <button
            type="button"
            key={id}
            data-lung={id}
            data-bank={side}
            data-level={level}
            aria-pressed={current}
            title={family ? family.lobe + " · " + hint : hint}
            aria-label={
              family
                ? family.lobe + " · " + hint
                : id.startsWith("surface~BP")
                  ? title + " lobe"
                  : id.startsWith("tree-")
                    ? title + " branches"
                    : title
            }
            hidden
            onClick={() => choose(current ? (family ? family.group : "") : id)}
          >
            <i aria-hidden="true" />
            <strong>{title}</strong>
            <small>{hint}</small>
          </button>
        );
      })}
    </div>
  );
}

// The lower lobes wrap around the back. The centre of a bounding
// box can be in another lobe. Attach the leader to an actual vertex.
function anchor(mesh: T.Mesh, part: Detail, side: number, rear: boolean, neighbours?: T.Vector3[]) {
  const g = mesh.geometry,
    pos = g.getAttribute("position"),
    index = g.index!;
  const c = part.bounds.getCenter(new T.Vector3()),
    d = part.bounds.getSize(new T.Vector3());
  let best = -Infinity,
    k = -1;
  const height =
    part.id === "FJ2454" || part.id === "FJ2444"
      ? 0.22
      : part.id.endsWith("7333") || part.id.endsWith("7370")
        ? 0.19
        : part.id.endsWith("7337") || part.id.endsWith("7371")
          ? -0.265
          : 0;
  for (const piece of part.pieces ?? [part])
    for (let j = piece.start; j < piece.start + piece.count; j++) {
      const i = index.getX(j);
      const x = (pos.getX(i) - c.x) / d.x,
        y = (pos.getY(i) - c.y) / d.y,
        z = (pos.getZ(i) - c.z) / d.z;
      let score = (rear ? -z : z) - 3 * (x - 0.115 * side) ** 2 - 6 * (y - height) ** 2;
      // Keep the leader attached to a real vertex. At chest scale two
      // otherwise good anchors can coincide, especially from behind.
      // Prefer 36 mm of spread in the frontal plane when available.
      if (neighbours)
        for (const other of neighbours) {
          const dx = pos.getX(i) - other.x;
          const dy = pos.getY(i) - other.y;
          score -= 2 * Math.max(0, 1 - (dx * dx + dy * dy) / (36 * 36));
        }
      if (score > best) {
        best = score;
        k = i;
      }
    }
  const point = new T.Vector3().fromBufferAttribute(pos, k);
  neighbours?.push(point);
  return {
    point,
    weight: 1 + 0.054 * (g.getAttribute("lobe")?.getX(k) ?? 0),
  };
}

export function lungGuide(host: HTMLDivElement, shell: T.Mesh, airway: T.Mesh, bronchi: T.Mesh) {
  const inner = !!host.dataset.tree,
    family = host.dataset.family,
    wall = !!host.dataset.wall;
  const tree = inner ? groupBranches(detailsFor(bronchi.geometry)) : [];
  const facing = new T.Vector3();
  const frontPins = family ? ([] as T.Vector3[]) : undefined;
  const backPins = family ? ([] as T.Vector3[]) : undefined;
  const points = Array.from(host.querySelectorAll<HTMLButtonElement>("button[data-lung]")).flatMap(
    (button) => {
      const id = button.dataset.lung,
        mesh = inner ? bronchi : id === "surface~FJ2541" ? airway : shell;
      const part = inner
        ? (branchFamily(tree, id!) ?? tree.find((p) => p.id === id))
        : detailsFor(mesh.geometry).find((p) => p.id === id);
      if (!part) return [];
      const side = Number(button.dataset.bank);
      return [
        {
          button,
          part,
          mesh,
          side,
          row: Number(button.dataset.level),
          front: anchor(mesh, part, side, false, frontPins),
          back: anchor(mesh, part, side, true, backPins),
          pixel: new T.Vector3(),
        },
      ];
    },
  );

  // Keep the order from the atlas stable throughout a breath. Order
  // the leaders by their anchors so neighbouring lines do not cross.
  const fromBack = family ? points.slice().sort((a, b) => b.back.point.y - a.back.point.y) : points;
  if (family) points.sort((a, b) => b.front.point.y - a.front.point.y);

  function align(camera: T.PerspectiveCamera, canvas: HTMLCanvasElement, chest: boolean) {
    camera.getWorldDirection(facing);
    const rear = facing.z > 0;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    const small = w < 645 || h < 370;
    // The cutaway is centred in its own canvas, sometimes only 177 px tall.
    // Reserve the middle for direct branch and tissue hits.
    const gap = wall
      ? Math.min(h / (family ? points.length : 3), Math.max(small ? 40 : 60, h * (family ? 0.15 : 0.245)))
      : family
        ? Math.min((h - 116) / Math.max(1, points.length - 1), Math.max(small ? 41 : 54, h * 0.114))
        : Math.max(small ? 40 : 54, h * (chest ? 0.15 : 0.117));
    const centre = wall ? 0.5 : chest ? 0.421 : 0.288;
    const indent = wall
      ? Math.min(w / 2 - (small ? 68 : 137), 0.466 * h)
      : Math.min(w / 2 - (small ? (family ? 67 : 66) : 141), h * (chest ? 0.34 : 0.235), 0.293 * w);
    host.dataset.size = small ? "small" : "normal";
    const start = wall
      ? (h - (points.length - 1) * gap) / 2
      : Math.max(
          family && small ? 20 : 24,
          Math.min(
            h - (family && small ? 96 : 78) - (points.length - 1) * gap,
            centre * h - ((points.length - 1) * gap) / 2,
          ),
        );
    let index = 0;
    for (const { button, part, mesh, side, row, front, back, pixel } of rear ? fromBack : points) {
      const { point, weight } = rear ? back : front;
      const breath = (mesh.material as T.ShaderMaterial).uniforms.breath.value;
      respiratoryPose(pixel.copy(point), weight * breath)
        .applyMatrix4(mesh.matrixWorld)
        .project(camera);
      const dir = side * (rear ? -1 : 1),
        x = w * (0.5 + 0.5 * pixel.x),
        y = h * (0.5 - 0.5 * pixel.y);
      const left = w * 0.5 + dir * indent,
        top = family
          ? start + index++ * gap
          : Math.max(wall ? 19 : 25, centre * h + (wall && row === 0.55 ? -0.63 : row - 1) * gap);
      button.hidden =
        Math.abs(facing.z) < 0.6 ||
        h < (wall ? 170 : 210) ||
        pixel.z > 1 ||
        x < 0 ||
        x > w ||
        y < 0 ||
        y > h ||
        (rear &&
          (part.id === "tree-7383" || part.id === "surface~BP3D3-FMA7383" || part.id === "surface~FJ2541")) ||
        dir * (left - x) < -4 ||
        Math.abs(top - y) > h * (family ? (wall ? 0.82 : 0.58) : wall ? 0.53 : 0.28);
      if (button.hidden) continue;
      button.dataset.side = dir < 0 ? "left" : "right";
      button.style.left = canvas.offsetLeft + left + "px";
      button.style.top = canvas.offsetTop + top + "px";
      const line = button.firstElementChild as HTMLElement;
      line.style.width = Math.hypot(x - left, y - top) + "px";
      line.style.transform = "rotate(" + Math.atan2(y - top, x - left) + "rad)";
      pixel.set(x, y, 0);
    }
  }
  function pick(x: number, y: number, radius: number) {
    if (!inner) return;
    let part: Detail | undefined;
    for (const site of points) {
      if (site.button.hidden) continue;
      const d = Math.hypot(site.pixel.x - x, site.pixel.y - y);
      if (d < radius) {
        radius = d;
        part = site.part;
      }
    }
    return part;
  }
  function label(part: Detail) {
    return points.find(
      (site) =>
        !site.button.hidden && (site.part.id === part.id || site.part.pieces?.some((p) => p.id === part.id)),
    )?.button;
  }
  return { host, shell, align, pick, label };
}

// The main-bronchus meshes each include the mouths of several distinct
// branches. Keep just the wall around the selected interior path lit.
// The trachea is common to every route. No guide creates a new tube or
// changes hit targets, the cut plane or the motion of the surface.
export function followAirway(g: T.BufferGeometry, id: string, paths: Record<string, number[][]> | undefined) {
  const wall = g.getAttribute("airPath") as T.BufferAttribute;
  const xyz = g.getAttribute("position"),
    index = g.index!;
  const selected = branches.filter((b) => b.id === id || b.group === id);
  const inlet = selected[0]?.main;
  const guides = selected.flatMap(({ id }) => paths?.[id.slice(2)] ?? []);
  for (const p of detailsFor(g)) {
    const stem = p.id === "FJ2541";
    if (!stem && p.id !== "FJ2450" && p.id !== "FJ2539") continue;
    // Each source has its own contiguous vertices. Walk it once, even
    // where adjoining faces refer to the same point.
    let lo = Infinity,
      hi = -1;
    for (let i = p.start; i < p.start + p.count; i++) {
      const j = index.getX(i);
      lo = Math.min(lo, j);
      hi = Math.max(hi, j);
    }
    const all = stem ? !!inlet || id === "FJ2450" || id === "FJ2539" : id === "FJ2541";
    const along = p.id === inlet;
    for (let j = lo; j <= hi; j++) {
      let light = all ? 1 : 0;
      if (along) {
        const x = xyz.getX(j),
          y = xyz.getY(j),
          z = xyz.getZ(j);
        let margin = Infinity;
        for (const station of guides) {
          const a = x - station[0],
            b = y - station[1],
            c = z - station[2];
          // The saved clearance is measured from air, inside the
          // smoothed cast. Allow for the wall and its capped joins.
          const r = station[3] + 1.35;
          margin = Math.min(margin, (a * a + b * b + c * c) / (r * r));
        }
        light = 1 - T.MathUtils.smoothstep(margin, 1.35, 2.95);
      }
      wall.setY(j, light);
    }
  }
  wall.needsUpdate = true;
}

// Use the exact same surface and lobe expansion weight as the cut.
// Each of these five source meshes lies entirely on one side.
export function suppliedLobe(g: T.BufferGeometry, selection: Detail | null) {
  const id = lobeView(selection);
  if (!id) return;
  const part = detailsFor(g).find((p) => p.id === id);
  if (!part) return;
  const i = g.index!.getX(part.start);
  const code = Math.sign(g.attributes.position.getX(i)) * (2 + g.attributes.lobe.getX(i));
  return { id, code };
}

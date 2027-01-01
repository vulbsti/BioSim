import { aminoSample } from "./aminoSample";
import { lymphStart } from "./villusEntry";
import { fatParcel } from "./fatParcel";
import * as T from "three";
import { sheet, tissue, v3, sat, smooth, noise, sin, cos, pi } from "./tissue";
import { scatter, spot, type Section } from "./cells";
import {
  type Crossing,
  type CrossingPart,
  fatRelease,
  leaveCell,
  joinVessel,
  atVesselEntry,
} from "./absorptionStudy";
import { glucose } from "./glucoseMolecule";
import { entryCell } from "./villusPatch";
import { columnFrame, exchangeLens } from "./absorbingCell";
import { type villusNetwork } from "./selectedVillus";
import type { IntestinalRow } from "./intestine";

type Sheet = ReturnType<typeof sheet>;

// Intersect the liquid surface, including its ripples and the different
// widths of consecutive rows. This is the same diagonal used for drawing.
export function liquidPoint(
  surface: Sheet,
  rows: IntestinalRow[],
  x: number,
  z: number,
  uv?: T.Vector2,
  point?: T.Vector3,
) {
  const u = (x - rows[0].x) / (rows[1].x - rows[0].x);
  if (u < 0 || u >= surface.rows) return;
  const i = Math.floor(u),
    s = u - i,
    cols = surface.columns,
    stride = cols + 1,
    start = i * stride;
  const p = surface.points;
  const left0 = p.getZ(start),
    left1 = p.getZ(start + stride);
  const pitch0 = (p.getZ(start + cols) - left0) / cols,
    pitch1 = (p.getZ(start + stride + cols) - left1) / cols;
  const offset = z - (left0 + s * (left1 - left0));
  const pitch = (1 - s) * pitch0 + s * pitch1;
  if (!(pitch > 0) || offset < 0 || offset >= cols * pitch) return;
  const j = Math.floor(offset / pitch),
    v = offset - pitch * j;
  const t = v <= s * pitch1 ? v / pitch1 : s + (v - s * pitch1) / pitch0;
  const base = start + j;
  const y =
    p.getY(base) * (1 - Math.max(s, t)) +
    p.getY(base + stride + 1) * Math.min(s, t) +
    p.getY(base + (s > t ? stride : 1)) * Math.abs(s - t);
  uv?.set(u / surface.rows, (j + t) / cols);
  return (point ?? v3()).set(x, y, z);
}
export const portalPoint = () => v3(0, 1, 0).applyMatrix4(entryCell().pose);

// Test the chosen cell and the current surface, before the local view
// moves the fold. Search on demand so wall inspection has no per-frame cost.
export function visibleWash(
  surface: Sheet,
  rows: IntestinalRow[],
  pile: T.InstancedMesh,
  wall: T.Mesh,
  liquid: T.Mesh,
  camera: T.PerspectiveCamera,
  projectedTip?: T.Vector2,
) {
  const m = new T.Matrix4(),
    p = v3(),
    touch = v3(),
    dest = portalPoint();
  const candidates: { i: number; score: number; x: number; y: number; distance: number }[] = [];
  const project = new T.Matrix4()
    .multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    .multiply(pile.matrixWorld);
  const eye = camera.position.clone().applyMatrix4(pile.matrixWorld.clone().invert());
  for (let i = 0; i < pile.count; i++) {
    pile.getMatrixAt(i, m);
    if (m.elements[4] === 0 && m.elements[5] === 0 && m.elements[6] === 0) continue;
    p.copy(dest).applyMatrix4(m);
    if (!liquidPoint(surface, rows, p.x, p.z, undefined, touch)) continue;
    const gap = touch.y - p.y;
    if (Math.abs(gap) > 0.32) continue;
    const distance = p.distanceTo(eye);
    p.applyMatrix4(project);
    if (Math.abs(p.x) > 0.83 || p.y > 0.45 || p.y < -0.65 || p.z >= 1 || p.z < 0) continue;
    const score =
      0.019 * distance +
      Math.abs(p.y + (projectedTip ? 0 : 0.4)) * 1.3 +
      Math.abs(p.x) * 0.38 +
      1.3 * Math.abs(gap) +
      gap * 0.75;
    candidates.push({ i, x: p.x, y: p.y, score, distance });
  }
  // Intervening crests and other villi can hide a wet site. Allow
  // for the thickness of the film and the selected cell itself.
  const aim = new T.Raycaster(),
    at = new T.Vector2();
  for (const c of candidates.sort((a, b) => a.score - b.score).slice(0, 60)) {
    aim.setFromCamera(at.set(c.x, c.y), camera);
    const hit = aim.intersectObject(liquid, false)[0];
    if (hit && hit.distance < c.distance - 1.55) continue;
    const first = aim.intersectObjects([pile, wall], false)[0];
    if (first && first.instanceId !== c.i && first.distance < c.distance - 0.8) continue;
    projectedTip?.copy(at);
    return c.i;
  }
}

export function closestWash(surface: Sheet, rows: IntestinalRow[], pile: T.InstancedMesh) {
  const root = new T.Matrix4(),
    touch = v3(),
    local = portalPoint();
  let best = Infinity,
    index: number | undefined;
  for (let i = 0; i < pile.count; i++) {
    pile.getMatrixAt(i, root);
    touch.copy(local).applyMatrix4(root);
    if (touch.y > 2 || touch.z > 0) continue;
    const h = liquidPoint(surface, rows, touch.x, touch.z);
    const first = liquidPoint(surface, rows, touch.x - 2.2, touch.z + 0.57);
    if (!h || !first) continue;
    const gap = Math.abs(h.y - touch.y);
    if (gap > 0.5) continue;
    const quality =
      gap * 7 +
      0.024 * Math.abs(touch.x + 34) +
      0.06 * Math.abs(touch.z + 19) +
      Math.abs(first.y - h.y) * 0.28 +
      0.4 * Math.abs(root.elements[4]);
    if (quality < best) {
      best = quality;
      index = i;
    }
  }
  return index;
}
// The short replay holds a sampled piece of the moving wall still.
// Arrival, epithelial transit, exit and pickup use the same clock as
// the enlarged cell view. Sizes differ deliberately between the views.
type Network = ReturnType<typeof villusNetwork>;
export const cellExit = () => v3(0, -1, 0).applyMatrix4(entryCell().pose);
export function onward(paths: Network, k: Crossing, t: number) {
  const fat = k === "fat",
    { blood } = paths;
  const entry = fat ? paths.lymph.getPointAt(lymphStart) : blood.point(blood.entry);
  const pickup = cellExit();
  const exit = fat ? fatRelease : leaveCell;
  if (t < exit) {
    // Keep the brush-to-middle leg common to all materials. From
    // the midpoint the package takes longer to reach the tissue face.
    const midpoint = (0.21 + leaveCell) / 2;
    const progress = fat ? t - (fatRelease - leaveCell) * smooth(midpoint, fatRelease, t) : t;
    return portalPoint().lerp(pickup, smooth(0.21, leaveCell, progress));
  }
  if (t < joinVessel) {
    const progress = smooth(exit, joinVessel, t);
    // The lymph opening lies four fifths of the way to the centreline.
    // After the later release, ease forward to meet the moving edges.
    return pickup.lerp(entry, fat ? progress * (1 + (1 - progress) / 3) : progress);
  }
  const u = sat((t - joinVessel) / (1 - joinVessel));
  if (fat) return paths.lymph.getPointAt(lymphStart + 0.71 * u);
  return blood.point(blood.distance(t));
}

export function tipContact(scene: Section, body: T.Group, paths: Network, tracer?: T.PointLight) {
  // The film and the enlarged cell use the scale of the long-passage
  // illustration. Transform both through this exact villus so the point
  // of exchange and the vessel path stay fixed even at a different tilt.
  const stream = new T.Group();
  stream.matrixAutoUpdate = false;
  body.add(stream);
  const x = v3(),
    y = v3(),
    z = v3(),
    units = new T.Matrix4();
  let contact: ReturnType<typeof washContact> | undefined;

  return {
    draw(
      m: T.Matrix4,
      material: Crossing | undefined,
      phase: number,
      follow: T.Vector3,
      part?: CrossingPart,
    ) {
      stream.visible = !!material;
      if (!material) return;
      // Keep free particles round even where a local projection is
      // unusually thin or sheared. Only tissue follows that deformation.
      m.extractBasis(x, y, z);
      const size = y.length() / 7.6;
      y.normalize();
      z.crossVectors(x, y).normalize();
      x.crossVectors(y, z);
      stream.matrix
        .makeBasis(x.multiplyScalar(size), y.multiplyScalar(size), z.multiplyScalar(size))
        .copyPosition(m);
      units.copy(stream.matrix).invert().multiply(m);
      stream.matrixWorldNeedsUpdate = true;
      contact ??= washContact(scene, stream, undefined, undefined, paths, tracer);
      contact.draw(units, material, phase, part);
      stream.localToWorld(follow.copy(contact.active.userData.position));
    },
    pick: (ray: T.Raycaster) => (stream.visible ? contact?.pick(ray) : undefined),
    touches: (ray: T.Raycaster) => stream.visible && contact?.touches(ray),
  };
}

export function washContact(
  scene: Section,
  body: T.Group,
  surface: Sheet | undefined,
  rows: IntestinalRow[] | undefined,
  paths: Network,
  tracer?: T.PointLight,
) {
  const active = new T.Group();
  body.add(active);
  active.visible = false;
  active.name = "lining-contact";
  const add = <M extends T.Mesh>(item: M) => {
    scene.add("selectedVillus", item, active);
    item.raycast = () => {};
    return item;
  };
  // The thin edge curves down into the fluid. At the scale of the
  // brush border the edge of a single flat sheet was visible in air.
  // The passage supplies its own pool. In the isolated view continue
  // the section down the flank of the villus and into the fold.
  const isolated = !surface;
  const topRows = isolated ? 108 : 62;
  const film = sheet(isolated ? 148 : 84, isolated ? 120 : 64);
  const amber = isolated
    ? tissue(0xffffff, "fluid", 0.218, 2.68, 0.017)
    : tissue(0xffffff, "chyme", 0.224, 6.2, 0.049);
  amber.vertexColors = true;
  amber.transparent = true;
  amber.forceSinglePass = true;
  amber.opacity = isolated ? 0.87 : 0.84;
  amber.depthWrite = false;
  const brushSpace = { value: new T.Matrix4() };
  const finish = amber.onBeforeCompile;
  const washPhase = { value: 0 };
  amber.customProgramCacheKey = () => (isolated ? "villus-meniscus" : "local-meniscus");
  amber.onBeforeCompile = function (shader, r) {
    finish.call(this, shader, r);
    shader.uniforms.brushSpace = brushSpace;
    shader.uniforms.washPhase = washPhase;
    shader.fragmentShader =
      "uniform mat4 brushSpace; uniform float washPhase;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      float x=surfaceUV.x;float v=surfaceUV.y;
      float ends=smoothstep(.025,.31,v)*(1.-smoothstep(.7,.99,v));
      float bank=1.-smoothstep(.65+.135*ends,.95+.05*ends,x);
      float wet=ends*smoothstep(.03,.34,x)*bank;
      ${
        isolated
          ? ""
          : `
      // Seen along the wall, the near return of the liquid used to
      // overlap its surface several times. Thin the viewed side of
      // the section and soften its rim with the same moving texture.
      float side=smoothstep(.51,.89,v+.028*(medium-.5));
      float lip=smoothstep(.65,.83,x);
      float thickness=1.-smoothstep(.714,.97,x);
      float facing=abs(dot(normalize(vViewPosition),normalize(vNormal)));
      float thin=smoothstep(.01,.43,facing);
      wet*=thickness*(1.-side*mix(.69,1.,lip))*mix(1.,thin,smoothstep(.57,.74,x));
      `
      }
      vec3 local=(brushSpace*vec4(posLocal,1.)).xyz;
      float window=length(vec2((local.y-.46)/1.55,local.z/(1.53+.94*max(local.x,0.))));
      diffuseColor.a*=wet*mix(1.,smoothstep(.82,1.58,window),smoothstep(-.85,.19,local.x));
      diffuseColor.rgb*=.71+.21*medium+.22*pores+.158*speck;
      #include <roughnessmap_fragment>
      roughnessFactor*=.87;
        ${
          isolated
            ? `
        vec3 flow=posLocal*vec3(4.6,6.5,6.)-vec3(2.45*washPhase,.0,.18*washPhase);
        float pulp=tissueField(flow+.57*tissueField(flow*1.62));
        float trace=tissueField(flow*2.5+.71*pulp);
        float foam=smoothstep(.57,.87,.71*trace+.29*pulp);
        diffuseColor.rgb*=.67+.58*pulp+.17*trace;
        bumpHeight=.17*medium+.19*pores+.07*speck+.41*pulp+.23*trace+.14*foam;
        `
            : `
        vec3 flow=vec3(2.1,4.4,3.2)*posLocal-vec3(4.5*washPhase,0.,.31*washPhase);
        float eddy=tissueField(.81*flow+medium*.56);
        float filaments=tissueField(2.48*flow+vec3(1.61*eddy,.91*medium,2.42*eddy));
        float beads=smoothstep(.69,.94,filaments*.77+speck*.23);
        diffuseColor.rgb*=.66+.39*eddy+.34*filaments+.16*beads;
        bumpHeight=.17*medium+.17*pores+.125*speck+.36*eddy+.27*filaments+.14*beads;
        `
        }
    `,
      );
    if (isolated)
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        // Warm reflection from the surrounding fold with short
        // highlights broken up by the moving film.
        vec3 sight=normalize(vViewPosition);
        vec3 ray=reflect(-sight,normal);
        float glaze=pow(1.-abs(dot(sight,normal)),2.);
        float strip=smoothstep(.58,.999,dot(ray,normalize(vec3(-.46,.68,-.79))));
        float glint=pow(max(0.,dot(ray,normalize(vec3(.23,.61,-.77)))),34.);
        outgoingLight+=vec3(.89,.64,.43)*(.22*glaze+.32*strip*strip+.68*glint+.16*foam)*(.43+.92*trace);
        diffuseColor.a*=.39+.61*smoothstep(.01,.24,abs(dot(sight,normal)));
        #include <opaque_fragment>
      `,
      );
  };
  const liquid = add(new T.Mesh(film.g, amber));
  liquid.renderOrder = 1;
  const light = tracer ?? new T.PointLight(0xffda98, 0.57, 1.17, 1.8);
  if (!tracer) active.add(light);
  const grains = scatter(
    scene,
    "selectedVillus",
    new T.IcosahedronGeometry(1, isolated ? 2 : 1),
    spot(0xe5b575, 0.13),
    56,
  );
  active.add(grains.mesh);
  grains.mesh.raycast = () => {};
  const trace = (color: number, strength: number) => {
    const paint = spot(color, strength);
    paint.transparent = true;
    paint.depthWrite = false;
    return paint;
  };
  // The free sugar has the same conformation as in liver and muscle.
  const gold = trace(0xffffff, 0.28);
  gold.vertexColors = true;
  gold.emissive.setHex(0xffaf19);
  gold.customProgramCacheKey = () => "wet-glucose";
  gold.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
   float contour=smoothstep(.07,.59,abs(dot(normal,normalize(vViewPosition))));
   outgoingLight=mix(vec3(.26,.057,.012),outgoingLight,.125+.875*contour);
   #include <opaque_fragment>
 `,
    );
  };
  const sugar = add(new T.Mesh(glucose(0.119), gold));
  const amino = aminoSample((g, c, i) => add(new T.Mesh(g, trace(c, i))));
  const coords = sugar.geometry.getAttribute("position");
  const radial = v3();
  let sugarRadius = 0;
  for (let i = 0; i < coords.count; i++)
    sugarRadius = Math.max(sugarRadius, radial.fromBufferAttribute(coords, i).length());
  const clusters = scatter(scene, "selectedVillus", new T.SphereGeometry(1, 14, 9), trace(0xffffff, 0.28), 8);
  const paint = clusters.mesh.material as T.MeshStandardMaterial;
  active.add(clusters.mesh);
  clusters.mesh.raycast = () => {};
  const lipid = new T.Group();
  active.add(lipid);
  const packet = fatParcel(scene, lipid, "selectedVillus"),
    release = v3();
  for (const obj of [sugar, clusters.mesh, ...amino.parts]) {
    obj.renderOrder = 5;
    // The near endothelium tints cargo once inside the loop. The far
    // wall must never be drawn over material on its way to the pore.
    (obj.material as T.Material).depthWrite = true;
  }
  const center = v3(),
    sample = v3(),
    cursor = v3(),
    entry = v3(),
    tint = new T.Color();
  let close: ReturnType<typeof exchangeLens> | undefined;
  function draw(m: T.Matrix4, k: Crossing, t: number, part?: CrossingPart) {
    active.visible = true;
    washPhase.value = t;
    const water = k === "water",
      fat = k === "fat";
    center.copy(portalPoint()).applyMatrix4(m);
    // A small illuminated patch on the actual meniscus. Fade towards
    // the surrounding pool and leave the open face of the villus clear.
    // The automatic route finds an actual meniscus. A visitor may
    // choose a projection above the pool instead. In that case
    // the replay illustrates a film touching it, on the same local axes.
    const point = (x: number, z: number) => (surface && rows ? liquidPoint(surface, rows, x, z) : center);
    const contact = point(center.x, center.z);
    if (!contact) {
      active.visible = false;
      return;
    }
    function stream(x: number, z: number) {
      const root = point(center.x + x, center.z + z);
      sample.set(center.x + x, root?.y ?? contact!.y, center.z + z);
      const eddy = 1.17 * cos(3 * x + 2 * z - 5 * t) + 0.58 * sin(3 * z + 8 * t);
      const wave =
        sin(7 * x + 2 * z - 9 * t + eddy) * cos(6 * z - 4 * t + 3 * x) +
        0.44 * sin(14 * x + 12 * z - 22 * t + eddy);
      const weight = smooth(0, 0.65, Math.hypot(x, z));
      sample.y += (center.y - contact!.y) * (1 - weight) + weight * 0.054 * wave;
      if (isolated) {
        const ripples = 0.004 + 0.054 * smooth(0.23, 2.07, -x);
        sample.y += weight * ((ripples - 0.054) * wave - 0.17 + 0.04 * x - 0.042 * z * z);
      }
      return wave;
    }
    const width = water ? 0.82 : 1;
    for (let i = 0; i <= film.rows; i++) {
      const u = Math.min(1, i / topRows);
      const depth = Math.max(0, i - topRows) / (film.rows - topRows);
      for (let j = 0; j <= film.columns; j++) {
        const v = j / film.columns;
        // Round the near edge into a translucent cross-section. The long
        // passage continues into its own liquid mesh instead.
        const front = isolated ? smooth(0.68, 0.997, v) : 0;
        // Keep a column on the entry point and gather the rows
        // around it. The camera can see between rows at this scale.
        const off = (j - Math.round(0.475 * film.columns)) / film.columns;
        const x = isolated ? -8.5 * (1 - u) * (1 - 0.54 * u) : -5.26 * (1 - u);
        const side = off > 0 ? 0.32 * Math.tanh(off / 0.32) : off;
        const z = isolated ? 9.6 * side * (0.59 + 0.98 * Math.abs(side)) * width : off * 5.73 * width;
        const wave = stream(x, z);
        const n = i * (film.columns + 1) + j;
        // The section rounds into the cell. Keep the film continuous
        // across the last crest on the way to the brush border.
        // Cut back from the brush in a rounded arc. Earlier, sharp
        // lateral waves folded this edge back across itself.
        const bank =
          (isolated ? Math.hypot(0.39, z) - 0.39 : Math.hypot(0.88, z) - 0.88) * smooth(0.59, 0.97, u);
        sample.x -=
          (isolated ? 0.48 + 0.046 * cos(2 * z + 3 * t) : 0.465 + 0.044 * cos(2 * z + 3 * t) + 0.017 * wave) *
          bank;
        sample.y -= 1.2 * (1 - smooth(0, 0.28, v));
        sample.y -= (isolated ? 6.74 : 2.95) * depth;
        sample.x -=
          depth *
            (0.16 +
              (isolated ? 0.083 : 0.14) * cos(5 * z - 4 * t + depth) +
              (isolated ? 0.031 : 0.092) * wave) +
          0.65 * depth * depth;
        if (!isolated) {
          // Round the lip where the film turns down. At the brush the
          // meniscus and incoming material must still meet exactly.
          const bend = 0.56 * smooth(0.04, 1.1, Math.abs(z));
          const edge = Math.max(0, 1 - (Math.abs(x) + depth * 2.95) / Math.max(bend, 0.001));
          sample.x -= 0.25 * bend * edge * edge;
          sample.y -= 0.25 * bend * edge * edge;
          sample.z += 0.048 * depth * sin(5 * z + wave);
        }
        if (isolated) {
          sample.x -= 0.29 * Math.sin(Math.PI * depth);
          sample.z += depth * 0.064 * sin(depth * 8 + 2 * z);
          sample.y -= (1 - depth) * 7.63 * front;
          sample.z += front * (0.048 + 0.026 * sin(3 * x - 6 * t));
          sample.x += 0.46 * front;
        }
        const w =
          (isolated ? 0.83 + 0.07 * wave - 0.37 * front : 0.86 + 0.17 * wave) +
          0.11 * cos(7 * z + 2 * x - 4 * t + 1.63 * cos(3 * z + 4 * x - 3 * t));
        tint.setHex(water ? 0x52caea : 0xde9a41).multiplyScalar(w * (1 - 0.49 * depth));
        film.color.setXYZ(n, tint.r, tint.g, tint.b);
        film.points.setXYZ(n, sample.x, sample.y, sample.z);
      }
    }
    film.finish();
    for (let i = 0; i < 55; i++) {
      const a = noise(14.2 * i + 3),
        u = (a + t * (0.24 + 0.26 * noise(i + 124))) % 1;
      const roll = 3 * u + 2 * pi * noise(i);
      stream(-3.22 + 2.76 * u, 2.8 * width * (noise(i + 32) - 0.47) + 0.07 * sin(roll));
      const r =
        (isolated ? 0.72 : 1) *
        (water ? 0.045 : 0.085) *
        (0.26 + 0.94 * noise(i + 38)) *
        smooth(0, 0.12, u) *
        smooth(1, 0.89, u);
      grains.put(sample.x, sample.y, sample.z, r * 1.24, r * 0.52, r, roll, i, u);
    }
    grains.end();
    (grains.mesh.material as T.MeshStandardMaterial).color.setHex(water ? 0x9de5f5 : 0xe4b478);
    if (t < 0.21) {
      const d = 1 - t / 0.21;
      stream(-1.71 * d, 0.42 * d);
      cursor.copy(sample);
      cursor.y += 0.156 * smooth(0, 0.42, d);
    } else cursor.copy(onward(paths, k, t)).applyMatrix4(m);
    close ??= exchangeLens(scene, active, entryCell().pose);
    close.draw(m, t, k, cursor, part);
    // Use this specimen's own path and scale, even on a sloping fold.
    // The open column has just updated the parent's world transform.
    scene.group.userData.entryAim = entry
      .copy(onward(paths, k, atVesselEntry(k)))
      .applyMatrix4(m)
      .applyMatrix4(body.matrixWorld);
    const faded = !!part && part !== "cargo" && part !== "entry" && part !== "packing";
    amber.opacity = (isolated ? 0.87 : 0.84) * (part ? 0.43 : 1);
    // The selected carrier and its cargo tell the same story. Keep
    // glucose distinct as it leaves the blue section for tissue fluid.
    sugar.material.opacity =
      !faded || part === "base" || part === "brush" ? 1 : part === "sodium" ? 0.7 : 0.22;
    paint.opacity = faded ? 0.22 : 1;
    columnFrame(brushSpace.value, m, entryCell().pose);
    const cellHeight = sample.setFromMatrixColumn(brushSpace.value, 1).length();
    brushSpace.value.invert();
    active.userData.material = k;
    active.userData.position = cursor;

    const wall = smooth(0.105, 0.213, t) * smooth(0.571, 0.434, t);
    // An individual villus uses a smaller section. Keep the
    // material recognizable as it passes through the cut-open cell.
    const size =
      (isolated ? 1.25 - 0.25 * smooth(0.12, 0.24, t) : 1) *
      (0.91 - 0.44 * smooth(0.235, 0.42, t)) *
      (1 - 0.695 * wall) *
      (surface
        ? 1 + (k === "glucose" ? 0.88 : 0.32) * (1 - smooth(0.075, 0.21, t))
        : (k === "glucose" ? 2.18 : fat ? 1.58 : 1.72) * (1 + 0.4 * wall));
    light.color.setHex(water ? 0x6de7ff : 0xffdd78);
    light.position.copy(cursor);
    if (tracer && tracer.parent !== body) light.position.applyMatrix4(body.matrix);
    // The travelling light can turn the yellow lumen almost white
    // against a wet film. Keep a dark edge around the gold ring.
    const glint = k === "glucose" ? 0.095 + 0.905 * smooth(0.155, 0.222, t) : 1;
    light.intensity = (0.23 - 0.195 * wall) * size * (surface ? 1 : 0.31) * glint;
    sugar.visible = k === "glucose" && size > 0.001;
    // The tracer shrinks as it reaches the hairline space between the
    // carriers. Keep the small ring distinct against the warm cut face.
    // The near wall of the loop adds a red tint as the sample enters.
    // Keep its gold edge visible without enlarging it through the pore.
    gold.emissiveIntensity = 0.45 + smooth(0.11, 0.187, t) * (0.91 - 0.53 * smooth(0.462, 0.57, t));
    sugar.position.copy(cursor);
    // Keep the enlarged ring inside the brush and away from the
    // nucleus. A contact can sit on differently scaled villi.
    const inCell = smooth(0.113, 0.199, t) * smooth(0.552, 0.466, t);
    const inSection = (cellHeight * 0.395 * (0.42 - 0.07 * smooth(0.21, 0.44, t))) / 0.119;
    // The same villus can be thin in one direction. Keep free
    // molecules round and inside the opening even on a leaning fold.
    const unit = Math.min(...[0, 1, 2].map((i) => radial.setFromMatrixColumn(m, i).length()));
    const crossing = smooth(0.515, 0.618, t);
    // The sample fits inside the narrow loop until it actually meets
    // the wider vein. Share the transition with its two red neighbours.
    const intoVein = paths.blood.inDrain(paths.blood.distance(t));
    const limit = unit * (0.012 + 0.008 * smooth(0.657, 0.739, t) + 0.015 * intoVein);
    const fit = (wanted: number, r: number) => wanted + crossing * (Math.min(wanted, limit / r) - wanted);
    sugar.scale.setScalar(fit(size + (inSection - size) * inCell, sugarRadius));
    sugar.rotation.set(0.28 * sin(17 * t), 0.25 * sin(9 * t) - 0.11, t * 4);
    if (fat) {
      const d = 1 - 0.165 / 0.21;
      stream(-1.71 * d, 0.42 * d);
      release.copy(sample);
      release.y += 0.156 * smooth(0, 0.42, d);
    }
    // The fold is enlarged until one villus fills the view. Compensate
    // for that scale so the three products stay legible at a taller site.
    // A chosen site has a separate magnification.
    const productScale = surface ? 1 / body.scale.x : Math.min(3.71, Math.max(1.62, 13.6 * cellHeight));
    const lipidRadius = (u: number) => {
      const wall = smooth(0.105, 0.213, u) * smooth(0.571, 0.434, u);
      const radius = (0.14 - 0.051 * smooth(0.16, 0.45, u)) * (1 - 0.376 * wall);
      // As the lens closes in, the products should fit the section
      // and the new particle should fit the lumen of the lacteal.
      const scale = 1 - 0.72 * smooth(0.09, 0.218, u) + 0.095 * smooth(0.44, 0.69, u);
      // The short broad projections in the first bend carry a much
      // larger column relative to the projection's length. Use its local
      // height as the pieces leave the carrier. Hold the carrier size
      // at its own release instant, even when scrubbing backward.
      const approach = surface ? productScale : 1.97;
      const packetScale = approach + (productScale - approach) * smooth(0.14, 0.259, u);
      // Keep the enlarged symbol inside its carrier until fusion.
      const size = radius * packetScale * scale;
      const carried = size + smooth(0.322, 0.368, u) * (Math.min(size, cellHeight * 0.099) - size);
      // Blend straight to the size in lymph. Returning to the scale
      // of the loose fragments would inflate the cargo during exit.
      const inLymph = Math.min(size, unit * 0.031, cellHeight * 0.205);
      return carried + smooth(fatRelease, 0.652, u) * (inLymph - carried);
    };
    // The replay stops inside the draining vessel. Keep the package
    // present at the last frame, where it can still be inspected.
    packet(fat ? t : undefined, cursor, release, lipidRadius(t), lipidRadius(0.165), faded);
    const aminoScale = fit(
      0.221 * size + ((0.218 + 0.084 * smooth(0.31, 0.369, t)) * cellHeight - 0.221 * size) * inCell,
      1.12,
    );
    amino.draw(
      t,
      cursor,
      k === "amino" ? aminoScale : 0,
      !faded || part === "brush" || part === "base" ? 1 : 0.22,
    );
    paint.color.setHex(0x62ddfb);
    paint.emissive.copy(paint.color);
    const count = water ? 6 : 0;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 2 * pi + t * 11;
      const w = fit(size, 0.206);
      const dy = 0.06 * cos(2.8 * angle) * w;
      const r = 0.063 * w;
      if (r > 0.001)
        clusters.put(
          cursor.x + 0.091 * w * cos(angle),
          cursor.y + dy,
          cursor.z + 0.094 * w * sin(angle),
          r,
          r,
          r * 0.92,
        );
    }
    clusters.end();
  }
  // The film stays outside the cut. Handle it after the vessels and
  // lining so a translucent edge never takes priority over tissue.
  function touches(ray: T.Raycaster) {
    const hits: T.Intersection[] = [];
    // Enlarged symbols are easier to acquire with a fingertip if
    // the empty centre of a ring also counts as a hit.
    const at = active.localToWorld(cursor.clone());
    if (ray.ray.distanceToPoint(at) < 0.141) return true;
    T.Mesh.prototype.raycast.call(liquid, ray, hits);
    return hits.some(({ uv }) => uv && uv.x > 0.06 && uv.x < 0.96 && uv.y > 0.13 && uv.y < 0.91);
  }
  function pick(ray: T.Raycaster): CrossingPart | undefined {
    if (!active.visible) return;
    const hits: T.Intersection[] = [];
    if (sugar.visible) {
      // Include the hole inside the ring. Derive the tolerance from
      // its current scale, since a whole-fold target would cover the cell.
      const q = sugar.getWorldPosition(v3());
      if (ray.ray.distanceToPoint(q) < sugar.getWorldScale(v3()).x * 0.093) return "cargo";
      T.Mesh.prototype.raycast.call(sugar, ray, hits);
    }
    for (const m of amino.parts)
      if (m.visible && m.material.opacity > 0.05) T.Mesh.prototype.raycast.call(m, ray, hits);
    if (clusters.mesh.count) T.InstancedMesh.prototype.raycast.call(clusters.mesh, ray, hits);
    lipid.traverseVisible((item) => {
      if (item instanceof T.Mesh && item.material.opacity > 0.05)
        T.Mesh.prototype.raycast.call(item, ray, hits);
    });
    return hits.length ? "cargo" : close?.pick(ray);
  }
  return { draw, active, touches, pick };
}

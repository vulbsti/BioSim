import * as T from "three";
import { sheet, pi, cos, sin, smooth, noise, tissue } from "./tissue";
import { column } from "./villusWall";
import { columnFrame } from "./absorbingCell";
import type { Section } from "./cells";
import { villusSurface } from "./selectedVillus";
import { passageGrid, type TipCell, epithelialBase, villusAngle } from "./villusSite";
import { instancedEnd } from "./intestine";

// Use the actual neighbours of this site. Reusing the full field at this
// magnification fills the lens with hundreds of overlapping faint silhouettes.
export function nearbyVilli(
  scene: Section,
  body: T.Group,
  source: T.InstancedMesh,
  geometry: T.BufferGeometry,
  material: T.MeshStandardMaterial,
) {
  const { across, along } = passageGrid;
  const span = 5;
  const detail = scene.add(
    "nearby-villi",
    new T.InstancedMesh(geometry, material, (2 * span + 1) ** 2 - 1),
    body,
  );
  detail.raycast = () => {};
  detail.visible = false;
  const local = new T.Matrix4(),
    color = new T.Color();
  return (index?: number) => {
    source.visible = index === undefined;
    detail.visible = index !== undefined;
    if (index === undefined) return;
    const x = index % across,
      y = Math.floor(index / across);
    let count = 0;
    for (let j = Math.max(0, y - span); j <= Math.min(along - 1, y + span); j++) {
      for (let k = -span; k <= span; k++) {
        const other = j * across + ((x + k + across) % across);
        if (other === index) continue;
        source.getMatrixAt(other, local);
        source.getColorAt(other, color);
        detail.setMatrixAt(count, local);
        detail.setColorAt(count++, color);
      }
    }
    instancedEnd(detail, count);
    detail.instanceColor!.needsUpdate = true;
  };
}

// A smooth, shallow skirt continues the epithelium into the fold. It
// travels with the sampled root and fades into the lower resolution wall.
function base(scene: Section, shell: T.Group) {
  const grid = sheet(29, 98);
  for (let i = 0; i <= grid.rows; i++) {
    const u = i / grid.rows;
    for (let j = 0; j <= grid.columns; j++) {
      const k = i * (grid.columns + 1) + j;
      const a = (2 * pi * j) / grid.columns;
      const r = 0.04 + u * (2.16 + 0.18 * cos(6 * a));
      const waves = 0.83 * cos(9 * a + 6 * r) + 0.16 * cos(17 * a - 10 * r) + 0.42 * sin(3 * a);
      const pit =
        Math.exp(-48 * (r - 1.15 - 0.14 * sin(a * 3)) ** 2) * Math.pow(0.5 + 0.5 * cos(8 * a + 1), 3);
      const y =
        0.06 * (1 - smooth(0.55, 0.94, r)) - 0.018 * u + 0.018 * smooth(0.23, 0.41, u) * waves - 0.126 * pit;
      const x = r * sin(a);
      grid.points.setXYZ(k, x, y, r * cos(a) * (0.775 + 0.1 * sin(5 * x)));
      const w = (0.64 + 0.146 * waves) * (1 - 0.6 * pit);
      grid.color.setXYZ(k, w, 0.74 * w, 0.78 * w);
    }
  }
  grid.finish();
  const mat = tissue(0xe07f6a, "mucosa", 0.3, 7, 0.013);
  mat.transparent = true;
  mat.depthWrite = true;
  const paint = mat.onBeforeCompile;
  const section = { value: 0 };
  mat.customProgramCacheKey = () => "villus-base";
  mat.onBeforeCompile = (shader, renderer) => {
    paint.call(mat, shader, renderer);
    shader.uniforms.showDrain = section;
    shader.fragmentShader =
      "uniform float showDrain;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      // Extend the cut through the near lip of the fold so the drain
        // can be followed as it descends below the root.
        float outlet=length(vec2((posLocal.x-.064)*2.2,(posLocal.z-.34)*1.06));
        diffuseColor.a*=(1.-smoothstep(.34,.99,surfaceUV.x))*mix(1.,smoothstep(1.12,1.78,outlet),showDrain);
        if(showDrain<.5&&diffuseColor.a<.09)discard;
      #include <roughnessmap_fragment>
    `,
      );
  };
  const base = scene.add("selectedVillus", new T.Mesh(grid.g, mat), shell);
  base.raycast = () => {};
  base.renderOrder = 1;
  return { section, lip: mat };
}
type CoatPoint = (u: number, a: number) => T.Vector3;
// Keep the cells anchored in wall coordinates. Each successive turn
// of the slider reveals the same cells, rather than redistributing
// them around the shrinking circumference of the cut.
function rowCells(surface: CoatPoint) {
  const marks = [];
  const rows = 39;
  const half = 0.5 / rows;
  const model = new T.Object3D();
  const matrix = new T.Matrix4();
  for (let i = 0; i < rows; i++) {
    const u = (i + 0.5) / rows;
    const radius = surface(u, pi / 2).distanceTo(surface(u, -pi / 2)) * 0.5;
    const n = Math.max(3, Math.round(radius * 115));
    for (let j = 0; j < n; j++) {
      const k = i * 120 + j;
      const a = (2 * pi * (j + 0.46 + 0.24 * sin(i * 4.2) + 0.29 * (noise(k) - 0.5))) / n;
      const site = u + (0.125 * sin(6 * a - 0.3 * i) + 0.074 * sin(19 * a + 0.47 * i)) / rows;
      const center = surface(site, a);
      const tangent = surface(site, a + pi / n).sub(surface(site, a - pi / n));
      const along = surface(site + half, a).sub(surface(site - half, a));
      const out = tangent.clone().cross(along).normalize();
      const x = tangent.clone().normalize();
      const z = x.clone().cross(out);
      model.quaternion.setFromRotationMatrix(matrix.makeBasis(x, out, z));
      const goblet = noise(13.51 + k) < 0.065;
      const height = 0.044 + 0.004 * noise(k + 0.1);
      model.position.copy(center).addScaledVector(out, -height + 0.011 + 0.0023 * noise(k + 173));
      model.scale.set(0.65 * tangent.length(), height, 0.638 * along.length());
      model.updateMatrix();
      const q = center.clone().addScaledVector(out, 0.011);
      marks.push({
        a: Math.min(a, 2 * pi - a),
        y: center.y,
        goblet,
        k,
        scale: pi / n,
        pose: model.matrix.clone(),
        cap: q,
        out,
        around: x,
        down: z,
      });
    }
  }
  return marks;
}

let layout: ReturnType<typeof rowCells> | undefined;
export function liningLayout() {
  return (layout ??= rowCells(villusSurface));
}
// The edge nearest the open face must be absorptive, at the surface of
// the villus and still present when the whole front is cut away.
let contactCell: ReturnType<typeof rowCells>[number] | undefined;
export function entryCell() {
  if (!contactCell) {
    const target = new T.Vector3(-0.36, 0.71, -0.065);
    const left = liningLayout().filter((m) => !m.goblet && m.cap.x < 0 && m.a + 0.3 * m.scale >= 1.73);
    contactCell = left.reduce((best, x) =>
      x.cap.distanceToSquared(target) < best.cap.distanceToSquared(target) ? x : best,
    );
  }
  return contactCell;
}
export function surfaceCells(s: Section, body: T.Object3D, capOnly = false, peel?: T.Uniform<number>) {
  const marks = liningLayout();
  const shell = new T.Group();
  shell.matrixAutoUpdate = false;
  shell.visible = false;
  shell.name = "epithelial layer";
  body.add(shell);
  const fold = capOnly ? undefined : base(s, shell);
  const section = fold?.section ?? { value: 0 };
  const cut = { value: new T.Matrix4() };
  const make = (g: T.BufferGeometry, m: T.MeshStandardMaterial, limit: number, id: string) => {
    const part = s.add("selectedVillus", new T.InstancedMesh(g, m, limit), shell);
    // The wall is curved. Trim any neighbour crossing the open column
    // in the same space as its shell, including nuclei and brush tips.
    const previous = m.onBeforeCompile;
    m.customProgramCacheKey = () => (peel ? "wall-cell-caps" : "lining-edge");
    m.onBeforeCompile = (shader, renderer) => {
      previous.call(m, shader, renderer);
      if (peel) shader.uniforms.peelLimit = peel;
      shader.uniforms.cutColumn = cut;
      shader.uniforms.showColumn = section;
      shader.vertexShader =
        "uniform mat4 cutColumn; varying vec3 inColumn;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        inColumn=(cutColumn*instanceMatrix*vec4(position,1.)).xyz;`,
        );
      shader.fragmentShader =
        (peel ? "uniform float peelLimit;\n" : "") +
        "uniform float showColumn; varying vec3 inColumn;\n" +
        shader.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
        ${peel ? "if(inColumn.y>peelLimit) discard;" : ""}
          if(showColumn>.5) {
          float edge = abs(inColumn.z)-(.86+.093*inColumn.y+.33*max(0.,inColumn.x)+.03*sin(11.*inColumn.y));
          if(inColumn.x>-.82 && abs(inColumn.y)<1.28 && edge<0.)discard;
          float lip=(1.-smoothstep(.02,.24,abs(edge)))*smoothstep(-1.,-.4,inColumn.x)*(1.-smoothstep(1.,1.28,abs(inColumn.y)));
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.87,.364,.187),.4*lip);
        }
        #include <roughnessmap_fragment>`,
        );
    };
    part.userData.lining = id;
    part.raycast = () => {};
    return part;
  };
  const cells = make(
    column(true, capOnly),
    tissue(0xf49781, "mucosa", 0.33, capOnly ? 0.52 : 9.4, capOnly ? 0.00023 : 0.019),
    marks.length,
    "epithelium",
  );
  const gobs = make(
    column(true, capOnly),
    tissue(0xc95a52, "mucosa", 0.3, capOnly ? 0.58 : 8.3, capOnly ? 0.00021 : 0.018),
    marks.length,
    "goblet",
  );
  const mucus = make(
    new T.IcosahedronGeometry(1, 1),
    tissue(0xffdaa4, "fluid", 0.14, 0.45, capOnly ? 0.00014 : 0.04),
    marks.length,
    "goblet",
  );
  const bulb = make(
    new T.SphereGeometry(1, 16, 12),
    tissue(0x883843, "vessel", 0.36, 4.2, 0.045),
    marks.length,
    "epithelium",
  );
  const color = new T.Color(),
    sample = new T.Object3D(),
    axis = new T.Vector3(0, 1, 0);
  let last = -1,
    exposed = false;
  function refresh(open: number, exchange: boolean) {
    if (open === last && exposed === exchange) return;
    last = open;
    exposed = exchange;
    const skip = exchange ? entryCell().k : -1;
    let count = 0,
      n = 0,
      drops = 0,
      bases = 0;
    for (const { pose, a, scale, goblet, k, y, cap, out, around, down } of marks) {
      const cut = villusAngle(open) * (exchange ? 1 : smooth(-0.02, 0.205, y));
      if (k === skip || y < epithelialBase || a + 0.3 * scale < cut) continue;
      const dest = goblet ? gobs : cells;
      const index = goblet ? n++ : count++;
      dest.setMatrixAt(index, pose);
      const tone = (0.8 + 0.19 * noise(k + 0.9)) * (0.69 + 0.4 * smooth(0.02, 0.77, y));
      dest.setColorAt(
        index,
        color.setRGB(tone, tone * (0.86 + 0.14 * noise(k + 96)), tone * (0.87 + 0.12 * noise(k - 5))),
      );
      sample.quaternion.setFromUnitVectors(axis, out);
      if (goblet) {
        for (let i = 0; i < 6; i++) {
          const phase = i * 2.4;
          const r = 0.008 + 0.005 * noise(k + 0.054 + i);
          sample.position
            .copy(cap)
            .addScaledVector(out, 0.007 * noise(k + i))
            .addScaledVector(around, 0.011 * cos(phase))
            .addScaledVector(down, 0.01 * sin(phase));
          sample.scale.set(r, r * 0.52, r);
          sample.updateMatrix();
          mucus.setMatrixAt(drops++, sample.matrix);
        }
      }
      if (cut > 0.1 && a - cut < 1.35 * scale) {
        sample.position
          .copy(cap)
          .addScaledVector(out, -0.054)
          .addScaledVector(around, (around.z > 0 ? 1 : -1) * (exchange ? 0.021 : 0.023));
        sample.scale.set(0.013, exchange ? 0.0105 : 0.009, 0.014);
        sample.updateMatrix();
        bulb.setMatrixAt(bases++, sample.matrix);
      }
    }
    instancedEnd(cells, count);
    instancedEnd(gobs, n);
    instancedEnd(mucus, drops);
    instancedEnd(bulb, bases);
    if (cells.instanceColor) cells.instanceColor.needsUpdate = true;
    if (gobs.instanceColor) gobs.instanceColor.needsUpdate = true;
  }
  // Only build the brush along the edge facing the pool. This is
  // the patch resolved by the tracking camera in the contact replay.
  let border: T.InstancedMesh | undefined;
  function brush() {
    const row = marks.filter(
      (p) =>
        p.cap.x < 0 &&
        !p.goblet &&
        p.y > 0.26 &&
        p.y < 0.91 &&
        p.a + 0.3 * p.scale >= 1.73 &&
        p.a - 2 * p.scale <= 1.73 &&
        p.k !== entryCell().k,
    );
    const tips = make(
      new T.CapsuleGeometry(0.041, 0.247, 2, 5),
      tissue(0xf9b689, "vessel", 0.28, 1.5, 0.008),
      row.length * 31,
      "epithelium",
    );
    const mat = new T.Matrix4();
    let n = 0;
    for (const cell of row) {
      for (let i = 0; i < 31; i++) {
        const k = i + cell.k,
          angle = 2.39996 * i,
          r = 0.14 * Math.sqrt(i);
        sample.position.set(r * cos(angle), 1.069 + 0.03 * noise(k), r * sin(angle));
        sample.rotation.set(0.18 * sin(k), 0.09, 0.185 * cos(1.4 * k));
        sample.scale.set(1, 0.77 + 0.48 * noise(k + 12), 1);
        sample.updateMatrix();
        tips.setMatrixAt(n++, mat.multiplyMatrices(cell.pose, sample.matrix));
      }
    }
    instancedEnd(tips, n);
    return tips;
  }
  const meshes = [cells, gobs, mucus, bulb];
  const tints = meshes.map((m) => m.material.color.clone());
  return {
    shell,
    meshes,
    draw(m: T.Matrix4, opening: number, cell?: TipCell, exchange = false) {
      for (const [i, part] of meshes.entries()) {
        const active = cell && cell === part.userData.lining;
        part.material.emissive.setHex(active ? (cell === "goblet" ? 0xffbe58 : 0xffaa78) : 0);
        part.material.emissiveIntensity = cell === "goblet" ? 0.59 : 0.19;
        part.material.color.setScalar(cell && !active ? 0.49 : 1).multiply(tints[i]);
      }
      if (exchange) {
        border ??= brush();
        columnFrame(cut.value, m, entryCell().pose).invert().multiply(m);
      }
      section.value = Number(exchange);
      // The lip of the opening fades into the deeper tissue. Its
      // translucent edge must not cut a hard hole in the draining vein.
      if (fold) {
        fold.lip.depthWrite = !exchange;
        fold.lip.roughness = exchange ? 0.59 : 0.3;
      }
      if (border) border.visible = exchange;
      shell.visible = true;
      shell.matrix.copy(m);
      shell.matrixWorldNeedsUpdate = true;
      refresh(opening, exchange);
    },
  };
}

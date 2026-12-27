import * as T from "three";
import type { CrossingPart } from "./absorptionStudy";
import { type Section, spot } from "./cells";
import { type Frame } from "./model";
import { v3, sin, cos, pi, sat, noise, sheet, smooth, tissue } from "./tissue";

// Coordinates are local to the selected projection. All branches bend and
// move with its own instance, including the lean and stretch of the fold.
// The illustration enlarges blood cells and lymph relative to the villus.
export function inVillus(x: number, y: number, z: number) {
  // The flared foot joins the fold. Use the same local coordinates
  // for the outer skin, the epithelial cells, blood and lymph.
  const foot = 1 - smooth(-0.09, 0.24, y);
  return v3(
    x * (1 + 0.39 * foot) + 0.155 * y * y - 0.044 * sin(4.5 * y),
    y,
    z * (1 + 0.22 * foot) * (0.78 + 0.13 * sin(5 * x + 3 * y)) + 0.04 * sin(5 * y),
  );
}
const contour = new T.CatmullRomCurve3(
  [
    [0.74, -0.24],
    [0.565, 0.105],
    [0.49, 0.27],
    [0.45, 0.52],
    [0.43, 0.7],
    [0.404, 0.825],
    [0.335, 0.923],
    [0.198, 0.98],
    [0.002, 1],
  ].map(([r, y]) => v3(r, y, 0)),
);
export function villusSurface(u: number, a: number) {
  const { x: r, y } = contour.getPointAt(sat(u));
  const w = r + 0.008 * smooth(-0.11, 0.125, y) * cos(9 * a + 8 * y) * sin(18 * y - 3 * a);
  return inVillus(w * sin(a), y, w * cos(a));
}

// One continuous surface around the outside, both cut edges and the
// epithelium on the far side. Keep a collar of intact tissue at the root.
export function villusSleeve() {
  const wall = 58,
    edge = 16,
    grid = sheet(79, 2 * (wall + edge));
  let old = -1,
    oldDrain = false;
  function cut(amount: number, drain = false) {
    if (amount === old && drain === oldDrain) return;
    old = amount;
    oldDrain = drain;
    const c = new T.Color();
    for (let i = 0; i <= grid.rows; i++) {
      const { x: r, y } = contour.getPointAt(i / grid.rows);
      const t = smooth(-0.11, 0.125, y);
      const slit = 1.73 * amount * (drain ? 1 : smooth(-0.02, 0.205, y));
      const flesh = smooth(-0.1, 0.64, y);
      for (let j = 0; j <= grid.columns; j++) {
        const k = i * (grid.columns + 1) + j;
        const back = j > wall + edge && j <= 2 * wall + edge;
        const lip = j > wall && !back;
        const v = back
          ? 1
          : lip
            ? j <= wall + edge
              ? (j - wall) / edge
              : 1 - (j - 2 * wall - edge) / edge
            : 0;
        const sweep = j <= wall ? j / wall : back ? 1 - (j - wall - edge) / wall : j <= wall + edge ? 1 : 0;
        const a = slit + (2 * pi - 2 * slit) * sweep;
        const lane = sin(pi * v);
        // In section the basal face must cover the whole depth of a
        // column, including on the compressed back of the projection.
        const layer = drain ? Math.min(r * 0.39, 0.099 + 0.042 * cos(a) ** 2) : r * 0.16;
        const width = r - layer * v + 0.008 * t * cos(9 * a + 8 * y) * sin(18 * y - 3 * a);
        const point = inVillus(width * sin(a), y - 0.051 * v * smooth(0.03, 1, y), width * cos(a));
        if (lip) {
          // Staggered rows of cells at the exposed face.
          const row = 55 * y + 0.93 * cos(8 * y) + 0.105 * v;
          const seam = Math.pow(0.5 + 0.5 * cos(2 * pi * row), 6);
          const nucleus = Math.exp(-((v - 0.72) ** 2) / 0.012) * (0.5 - 0.5 * cos(2 * pi * row));
          c.setRGB(
            1 - 0.19 * seam - 0.55 * nucleus,
            0.63 - 0.23 * seam - 0.51 * nucleus,
            0.395 - 0.12 * seam - 0.16 * nucleus,
          );
          point.z += lane * (0.012 - 0.01 * seam);
        } else if (back) {
          const mottling = 0.68 + 0.1 * cos(3 * a + 7 * y) + 0.08 * sin(9 * a + 17 * y);
          c.setRGB(0.71, 0.32, 0.34).multiplyScalar(drain ? mottling : 0.88);
        } else c.setRGB(0.51 + 0.51 * flesh, 0.34 + 0.64 * flesh, 0.28 + 0.58 * flesh);
        c.multiplyScalar(0.77 + 0.23 * t);
        grid.points.setXYZ(k, point.x, point.y, point.z);
        grid.color.setXYZ(k, c.r, c.g, c.b);
      }
    }
    grid.finish();
  }
  cut(0);
  return { geometry: grid.g, cut };
}

// -1 marks a pick in the passage. At high magnification (+1), restrict
// the ghosted context to neighbours.
// Otherwise dozens of translucent folds accumulate in front of the lens.
export function nearbyTissue(body: T.Group, anchor: T.Vector3) {
  const enabled = { value: 0 };
  const edge = { value: new T.Vector4() };
  const seen = new Set<T.Material>();
  for (const mesh of body.children) {
    if (!(mesh instanceof T.Mesh) || mesh.name === "selectedVillus") continue;
    const mat = mesh.material as T.Material;
    if (seen.has(mat)) continue;
    seen.add(mat);
    const start = mat.onBeforeCompile,
      tag = mat.customProgramCacheKey();
    const ground = mesh.name === "folds",
      neighbor = mesh.name === "nearby-villi";
    // Shade both sides of these translucent background surfaces together.
    mat.forceSinglePass = true;
    const treatment =
      ground || neighbor || mesh.name === "villi" || mesh.name === "contents" ? mesh.name : "wall";
    mat.customProgramCacheKey = () => tag + "-near-tip-" + treatment;
    mat.onBeforeCompile = function (shader, renderer) {
      start.call(this, shader, renderer);
      shader.uniforms.atTip = enabled;
      shader.uniforms.selectedFold = { value: anchor };
      shader.uniforms.wetEdgeSite = edge;
      shader.vertexShader =
        "varying vec3 nearPoint;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
        #include <project_vertex>
        nearPoint=mvPosition.xyz-viewMatrix[3].xyz;
      `,
        );
      shader.fragmentShader =
        "varying vec3 nearPoint;uniform float atTip;uniform vec3 selectedFold; uniform vec4 wetEdgeSite;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
        #include <color_fragment>
        if(atTip<-.5){
          // Looking down the tube puts dozens of translucent walls behind
          // each other. Let the nearest folds carry the context.
          float front=1.-smoothstep(20.,72.,length(nearPoint+viewMatrix[3].xyz));
          // Keep the neighbouring tissue in the same 3D patch as a
          // distant selection visible through the foreground crests.
          vec3 root=mat3(viewMatrix)*selectedFold;
          float extent=clamp(.23*length(root+viewMatrix[3].xyz),6.,21.);
          float foldNear=1.-smoothstep(.23*extent,extent,length(root-nearPoint));
          diffuseColor.a*=.27+front*front*.73;
          diffuseColor.a+=foldNear*.34;
          ${
            mesh.name === "contents"
              ? `
          if(wetEdgeSite.w>.5){
            float local=length(nearPoint-mat3(viewMatrix)*wetEdgeSite.xyz);
            float rim=1.-smoothstep(.97,3.1,local);
            diffuseColor.a = max(diffuseColor.a,.22+.73*(1.-smoothstep(5.,19.,local)));
            diffuseColor.rgb+=vec3(1.45,1.18,.82)*rim;
          }
          `
              : ""
          }
          ${
            mesh.name === "villi"
              ? `
            float light=.35+.62*max(0.,dot(normalize(vNormal),vec3(-.44,.54,.71)));
            diffuseColor.a+=foldNear*.17;
            gl_FragColor=vec4(sqrt(max(vec3(0.),diffuseColor.rgb))*vec3(.81,.89,.93)*light,diffuseColor.a);
            return;
          `
              : ""
          }
        }
        if(atTip>.5){
          float d=length(nearPoint);
          if(d>6.)discard;
          float behind=1.-smoothstep(.2,1.6,nearPoint.z);
          float clear=smoothstep(.64,1.31,length(nearPoint.xy));
          float fade=1.-smoothstep(3.,5.95,d);
          ${
            ground
              ? `
            // This is the same moving fold the selected root is embedded in.
            // Keep contact at the base, with room to see through a fold in front.
            float foot=1.-smoothstep(-1.23,-.61,nearPoint.y);
            float foreground=1.-smoothstep(.18,1.48,nearPoint.z);
            float centre=smoothstep(.63,1.44,abs(nearPoint.x));
            diffuseColor.a=fade*mix(.015,.83,max(foot,behind*.85)*foreground*mix(centre,1.,1.-smoothstep(-.6,.1,nearPoint.z)));
          `
              : neighbor
                ? `
            float distant=(1.-smoothstep(-1.35,.34,nearPoint.z));
            diffuseColor.a=fade*(.012+.63*distant+.145*clear*behind);
          `
                : `
            diffuseColor.a*=fade*max(.03,max(behind*.65,clear));
          `
          }
        }
      `,
        );
    };
  }
  return (mode: -1 | 0 | 1, site?: T.Vector3) => {
    enabled.value = mode;
    if (site) edge.value.set(site.x, site.y, site.z, 1);
    else edge.value.w = 0;
    // Alpha is one in the intact wall. Use the same program when its
    // opacity changes. Leave normal depth writes on for the intact wall.
    for (const mat of seen) mat.transparent = true;
  };
}

export function villusNetwork() {
  const supply = new T.CatmullRomCurve3([
    inVillus(-0.14, -0.19, 0.06),
    inVillus(-0.122, 0.21, 0.06),
    inVillus(-0.136, 0.53, 0.04),
    inVillus(-0.106, 0.73, 0.07),
    inVillus(-0.04, 0.827, 0.04),
  ]);
  const drain = new T.CatmullRomCurve3([
    inVillus(0.21, 0.696, 0.07),
    inVillus(0.245, 0.59, 0.07),
    inVillus(0.228, 0.435, 0.13),
    inVillus(0.26, 0.173, 0.11),
    inVillus(0.249, -0.19, 0.14),
  ]);
  const lymph = new T.CatmullRomCurve3([
    inVillus(0.025, 0.7, -0.02),
    inVillus(0.048, 0.487, 0.0),
    inVillus(0.052, 0.36, -0.012),
    inVillus(0.036, 0.214, -0.024),
    inVillus(0.054, -0.24, -0.005),
  ]);
  // A supply to the tip feeds a mesh near the epithelium. Collect
  // the returning flow along one side. The lacteal ends below the tip.
  const branches = Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.11) * pi) / 4;
    const d = drain.getPointAt(0.68 + 0.16 * noise(i + 3));
    const phase = i * 3;
    const arc = (y: number, rad: number, offset: number) =>
      inVillus(rad * cos(a + offset), y, rad * sin(a + offset));
    return new T.CatmullRomCurve3([
      supply.getPointAt(1),
      arc(0.889 + 0.016 * cos(phase), 0.145, 0.1 * sin(i)),
      arc(0.765 + 0.039 * sin(i), 0.27, 0.04 * cos(phase)),
      arc(0.61 + 0.076 * cos(i), 0.309, 0.117 * sin(phase)),
      arc(0.46 + 0.067 * sin(phase), 0.322, -0.19 * cos(phase)),
      arc(0.31 + 0.045 * sin(i), 0.336, -0.08 * cos(i)),
      arc(0.177 + 0.05 * cos(phase), 0.36, 0.15 * sin(i)),
      arc(0.096, 0.29, 0.22),
      d,
    ]);
  });
  return { supply, drain, lymph, branches };
}

export function villusCore(scene: Section, body: T.Group) {
  const core = new T.Group();
  core.matrixAutoUpdate = false;
  core.name = "villus-core";
  core.visible = false;
  body.add(core);
  const paths = villusNetwork();
  const { supply, drain, lymph, branches } = paths;
  const coat = (hex: number, opacity: number) => {
    const m = tissue(hex, "vessel", 0.27, 63, 0.00069);
    m.side = T.FrontSide;
    m.emissive.setHex(hex);
    m.emissiveIntensity = 0.085;
    m.transparent = true;
    m.opacity = opacity;
    m.depthWrite = false;
    // Separate the curved wall from its contents, even when the
    // camera is following material directly down one narrow branch.
    const compile = m.onBeforeCompile;
    m.customProgramCacheKey = () => "villus-vessel";
    m.onBeforeCompile = (shader, r) => {
      compile.call(m, shader, r);
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
        float grazing=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
        float edge=smoothstep(.2,.86,grazing);
        float line=1.-smoothstep(.025,.13,abs(tissueField(posLocal*vec3(36.,17.,38.)+.26*pores)-.5));
        diffuseColor.rgb*=.95+.22*medium-.27*line+.17*edge;
        diffuseColor.a*=.75+.52*edge+.12*line;
        bumpHeight+=.29*line;
        #include <roughnessmap_fragment>
      `,
      );
    };
    return m;
  };
  const vein = coat(0xa2395b, 0.58),
    artery = coat(0xfe3b2e, 0.57),
    cap = coat(0xc83146, 0.59),
    milk = coat(0x72dbb5, 0.56);
  function line(curve: T.CatmullRomCurve3, r: number, mat: T.MeshStandardMaterial, steps = 56) {
    const sides = mat === milk ? 28 : steps > 10 ? 18 : 10;
    const g = new T.TubeGeometry(curve, steps, r, sides, false);
    if (mat === milk) {
      const p = g.attributes.position,
        center = v3(),
        radial = v3();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        curve.getPointAt(u, center);
        for (let j = 0; j <= sides; j++) {
          const a = (2 * pi * j) / sides,
            index = i * (sides + 1) + j;
          const ripple =
            0.045 * sin(24 * u + 0.95 * cos(3 * a + 18 * u)) +
            0.029 * cos(3 * a - 6 * u) +
            0.018 * sin(7 * a + 14 * u);
          radial
            .fromBufferAttribute(p, index)
            .sub(center)
            .multiplyScalar(1 + smooth(0, 0.14, u) * ripple)
            .add(center);
          p.setXYZ(index, radial.x, radial.y, radial.z);
        }
      }
      g.computeVertexNormals();
    }
    const m = scene.add("selectedVillus", new T.Mesh(g, mat), core);
    m.raycast = () => {};
    m.renderOrder = 2;
    return m;
  }
  // Keep the widest point inside the old .083 envelope so the
  // capillaries visible from the cut in the wall stay accessible.
  const lymphRadius = 0.076;
  line(lymph, lymphRadius, milk);
  const crown = scene.add(
    "selectedVillus",
    new T.Mesh(new T.SphereGeometry(lymphRadius, 24, 16), milk),
    core,
  );
  crown.position.copy(lymph.getPoint(0));
  crown.raycast = () => {};
  crown.renderOrder = 2;
  line(supply, 0.051, artery);
  line(drain, 0.064, vein);
  for (const [i, branch] of branches.entries()) {
    line(branch, 0.0235, cap);
    for (const a of [0.206, 0.38, 0.545]) {
      const first = branch.getPoint(a + 0.054 * noise(i + a)),
        last = branches[(i + 1) % branches.length].getPoint(a + 0.05 * noise(i + 3 * a));
      const pivot = first.clone().lerp(last, 0.53);
      pivot.y += 0.052 * sin(i * 18 + 14 * a);
      line(new T.CatmullRomCurve3([first, pivot, last]), 0.012, cap, 10);
    }
  }
  // Keep the biconcave disc in its own frame as the villus leans.
  // Same normalized Evans and Fung profile as the splenic view.
  const disc = new T.SphereGeometry(1, 20, 16).rotateX(pi / 2);
  const points = disc.getAttribute("position");
  for (let i = 0; i < points.count; i++) {
    const z = points.getZ(i);
    const q = 1 - z * z;
    points.setZ(i, (z * (0.81 + q * (7.83 - 4.39 * q))) / 7.82);
  }
  disc.computeVertexNormals();
  const red = scene.add("selectedVillus", new T.InstancedMesh(disc, spot(0xed3623, 0.16), 96));
  red.renderOrder = 3;
  red.userData.form = "erythrocyte";
  const lipid = tissue(0xffda83, "vessel", 0.31, 8.2, 0.024);
  lipid.emissive.setHex(0xf8b137);
  lipid.emissiveIntensity = 0.19;
  const droplets = scene.add(
    "selectedVillus",
    new T.InstancedMesh(new T.SphereGeometry(1, 20, 14), lipid, 19),
  );
  droplets.renderOrder = 3;
  droplets.userData.form = "lipid";
  for (const mesh of [red, droplets]) {
    mesh.raycast = () => {};
    core.add(mesh);
  }
  const at = v3();
  const materials = [artery, cap, vein, milk, red.material, droplets.material] as T.Material[];
  const opacity = materials.map((m) => m.opacity);
  const conduits = core.children.filter(
    (m): m is T.Mesh => m instanceof T.Mesh && !(m instanceof T.InstancedMesh),
  );
  // Transparent neighbours are absent from local picking. The cut surface
  // still hides the vessels until the opening reaches them.
  function pick(ray: T.Raycaster, surface?: T.InstancedMesh, lining: T.InstancedMesh[] = []) {
    const hits: T.Intersection[] = [];
    if (surface) T.InstancedMesh.prototype.raycast.call(surface, ray, hits);
    for (const part of lining) T.InstancedMesh.prototype.raycast.call(part, ray, hits);
    for (const tube of conduits) T.Mesh.prototype.raycast.call(tube, ray, hits);
    const front = hits.sort((a, b) => a.distance - b.distance)[0]?.object as T.Mesh | undefined;
    if (!front) return;
    if (front === surface) return lining.length ? "epithelium" : undefined;
    if (front.userData.lining) return front.userData.lining as "epithelium" | "goblet";
    return front.material === milk ? "lymph" : "blood";
  }
  const stamp = new T.Object3D(),
    up = v3(0, 1, 0),
    tangent = v3(),
    basis = new T.Matrix4();
  let count = 0,
    unit = 1;
  const run = (path: T.CatmullRomCurve3, n: number, t: number, r: number) => {
    for (let i = 0; i < n; i++) {
      const u = (t + (i + 0.44 * noise(i + 2)) / n) % 1;
      path.getPointAt(u, at);
      path.getTangentAt(u, tangent).transformDirection(core.matrix);
      stamp.quaternion.setFromUnitVectors(up, tangent);
      stamp.rotateY(0.75 * sin(11 * u + 3 * i));
      stamp.rotateX(0.25 + 0.47 * cos(8 * u + i));
      stamp.scale.setScalar(unit * r);
      stamp.updateMatrix();
      stamp.matrix.premultiply(basis).setPosition(at);
      red.setMatrixAt(count++, stamp.matrix);
    }
  };
  function move(
    m: T.Matrix4,
    f: Frame,
    time: number,
    flow?: "blood" | "lymph",
    surfaceFocus = false,
    tracing = false,
    part?: CrossingPart,
  ) {
    // Keep the pale lymph channel distinct against the warm back
    // wall as it fills the frame while following a particle.
    if (part === "blood" || part === "lymph") flow = part;
    const inLymph = tracing && flow === "lymph";
    milk.color.setHex(inLymph ? 0x38e4c1 : 0x72dbb5);
    milk.emissiveIntensity = inLymph ? 0.295 : 0.085;
    materials.forEach((paint, i) => {
      const dim =
        surfaceFocus || (!!flow && (flow === "lymph") !== (paint === milk || paint === droplets.material));
      const moving = paint === red.material || paint === droplets.material;
      const fade = dim || tracing;
      paint.opacity =
        (inLymph && paint === milk ? 0.68 : opacity[i]) * (dim ? 0.115 : moving && tracing ? 0.73 : 1);
      if (part && part !== flow) paint.opacity *= 0.31;
      if (moving && paint.transparent !== fade) {
        paint.transparent = fade;
        paint.depthWrite = !fade;
        paint.needsUpdate = true;
      }
    });
    core.visible = true;
    core.matrix.copy(m);
    core.matrixWorldNeedsUpdate = true;
    count = 0;
    unit = Math.min(tangent.setFromMatrixColumn(m, 0).length(), tangent.setFromMatrixColumn(m, 2).length());
    basis.copy(m).invert().setPosition(0, 0, 0);
    run(supply, 11, time * 0.62, 0.046);
    for (const [i, b] of branches.entries()) run(b, 7, time * (0.28 + 0.06 * noise(i)) + 0.13 * i, 0.023);
    run(drain, 12, time * 0.59, 0.055);
    red.count = count;
    red.instanceMatrix.needsUpdate = true;
    red.boundingSphere = null;
    const n = f.fatUptake > 0 ? Math.ceil(15 * Math.sqrt(sat(f.fatUptake / 0.32))) : 0;
    for (let i = 0; i < n; i++) {
      const u = (time * 0.28 + (i + 0.36 * noise(i)) / n) % 1;
      lymph.getPointAt(u, at);
      const r = 0.024 + 0.014 * noise(i + 65);
      // Keep dispersed particles round even on long, narrow villi.
      at.x += 0.026 * sin(i * 3.3 + u * 7);
      at.z += 0.021 * cos(i * 2.3 + u * 4);
      stamp.quaternion.identity();
      stamp.scale.setScalar(unit * r);
      stamp.updateMatrix();
      stamp.matrix.premultiply(basis).setPosition(at);
      droplets.setMatrixAt(i, stamp.matrix);
    }
    droplets.count = n;
    droplets.instanceMatrix.needsUpdate = true;
    droplets.boundingSphere = null;
  }
  return { move, core, pick, paths };
}

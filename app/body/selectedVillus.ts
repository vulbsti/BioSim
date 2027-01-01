import * as T from "three";
import { villusAngle } from "./villusSite";
import { villusStroma } from "./villusStroma";
import { vesselEntry, milkRadius, loopRadius, lymphStart } from "./villusEntry";
import type { Crossing, CrossingPart } from "./absorptionStudy";
import { type Section, biconcaveDisc, spot } from "./cells";
import { type Frame } from "./model";
import { v3, sin, cos, pi, sat, noise, sheet, smooth, tissue } from "./tissue";

// Coordinates are local to the selected projection. All branches bend and
// move with its own instance, including the lean and stretch of the fold.
// The illustration enlarges blood cells and lymph relative to the villus.
export function inVillus(x: number, y: number, z: number) {
  // The flared foot joins the fold. Use the same local coordinates
  // for the outer skin, the epithelial cells, blood and lymph.
  const foot = 1 - smooth(-0.09, 0.24, y);
  // Carry the softer, leaning cap through the skin, cells and internal loops.
  // The entry cell sits on the straight flank below the turn.
  const lip = smooth(0.755, 1, y);
  return v3(
    x * (1 + 0.39 * foot - 0.255 * lip) + 0.155 * y * y - 0.044 * sin(4.5 * y) - (0.105 + 0.19 * z) * lip,
    y,
    z * (1 + 0.22 * foot) * (0.78 + 0.13 * sin(5 * x + 3 * y)) + 0.04 * sin(5 * y) + 0.09 * lip,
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
  // Let the fluting vanish before the cap closes. A fixed amplitude
  // can exceed the last ring's radius and turn the very tip inside out.
  const w =
    u >= 1
      ? 0
      : r + 0.008 * smooth(-0.11, 0.125, y) * smooth(0, 0.14, r) * cos(9 * a + 8 * y) * sin(18 * y - 3 * a);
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
      const slit = villusAngle(amount) * (drain ? 1 : smooth(-0.02, 0.205, y));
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
        float neighbourLight=1.;
        if(atTip<-.5){
          // Looking down the tube puts dozens of translucent walls behind
          // each other. Let the nearest folds carry the context.
          float front=1.-smoothstep(20.,72.,length(nearPoint+viewMatrix[3].xyz));
          // Keep the neighbouring tissue in the same 3D patch as a
          // distant selection visible through the foreground crests.
          vec3 root=mat3(viewMatrix)*selectedFold;
          float extent=clamp(.32*length(root+viewMatrix[3].xyz),9.,34.);
          float foldNear=1.-smoothstep(.23*extent,extent,length(root-nearPoint));
          // Dim the illuminated field as a whole. Keep enough opacity to
          // distinguish one fold from the next, especially across the stream.
          neighbourLight=.27+.18*foldNear+.08*front;
          diffuseColor.a*=.27+front*front*.73;
          diffuseColor.a+=foldNear*.47;
          ${
            mesh.name === "contents"
              ? `
          if(wetEdgeSite.w>.5){
            float local=length(nearPoint-mat3(viewMatrix)*wetEdgeSite.xyz);
            float rim=1.-smoothstep(.97,3.1,local);
            float bank=1.-smoothstep(2.,10.,local);
            neighbourLight+=.31*bank;
            diffuseColor.a=max(diffuseColor.a,.68+.24*bank);
            diffuseColor.rgb+=vec3(.44,.32,.16)*rim;
          }
          `
              : ""
          }
          ${
            mesh.name === "villi"
              ? `
            // Carry the real wet meniscus and tissue finish through
            // the fade, including the folds outside the selected patch.
            vec3 site=root+viewMatrix[3].xyz;
          vec3 point=nearPoint+viewMatrix[3].xyz;
          float portion=dot(point,site)/max(.0001,dot(site,site));
          float inFront=1.-smoothstep(.86,1.,portion);
          float cover=inFront*(1.-smoothstep(.48,2.4,length(point-portion*site)));
          diffuseColor.a=mix(.41+.25*front+.075*foldNear,.08,cover);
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
if(atTip>1.5) fade*=mix(.15,1.,smoothstep(-1.87,-.86,nearPoint.y));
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
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        "outgoingLight*=neighbourLight;\n#include <opaque_fragment>",
      );
    };
  }
  return (mode: -1 | 0 | 1 | 2, site?: T.Vector3) => {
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
  const join = (i: number) => 0.68 + 0.16 * noise(i + 3);
  const branches = Array.from({ length: 8 }, (_, i) => {
    const a = ((i + 0.11) * pi) / 4;
    const d = drain.getPointAt(join(i));
    const tangent = drain.getTangentAt(join(i));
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
      d.clone().addScaledVector(tangent, -0.094),
      d,
    ]);
  });
  // The receiving capillary and the downstream vein share one
  // distance coordinate. Knot spacing in the mesh is very uneven
  // across the foot of the villus. It must not set the replay speed.
  const index = 3,
    cap = branches[index];
  const dist = cap.getLengths(200),
    junction = dist[200],
    entry = dist[75]; // curve parameter 0.375
  const start = join(index),
    length = junction + drain.getLength() * (1 - start);
  const end = drain.getPointAt(1),
    exit = drain.getTangentAt(1);
  // Show a short continuation beneath the fold so the local replay
  // can end while its subject is still enclosed in a vessel.
  const below = new T.CatmullRomCurve3([
    end,
    end.clone().addScaledVector(exit, 0.12),
    end.clone().add(v3(0.085, -0.26, -0.03)),
    end.clone().add(v3(0.046, -0.56, -0.092)),
  ]);
  const blood = {
    index,
    entry,
    junction,
    length,
    start,
    below,
    // The small loop joins a wider drain. Express the change in
    // terms of the same distance as the traveller and neighbouring cells.
    inDrain: (s: number) => smooth(junction, junction + 0.085, s),
    distance: (phase: number) => entry + ((phase - 0.685) * (length - entry)) / 0.315,
    point: (s: number, out = v3()) =>
      s < junction
        ? cap.getPointAt(sat(s / junction), out)
        : s <= length
          ? drain.getPointAt(sat(start + (s - junction) / drain.getLength()), out)
          : below.getPointAt(sat((s - length) / below.getLength()), out),
  };
  return { supply, drain, lymph, branches, blood };
}

// The replay descends below the cut end of the epithelium. Continue the
// connective tissue into the fold in the same bent frame as the vessels.
function rootTissue() {
  const grid = sheet(36, 40);
  for (let i = 0; i <= grid.rows; i++) {
    const h = i / grid.rows,
      y = -0.86 + 1.32 * h;
    for (let j = 0; j <= grid.columns; j++) {
      const w = (j / grid.columns) * 2 - 1;
      const x = (0.46 + 1.2 * (1 - smooth(-0.49, 0.28, y))) * w;
      const z = -0.26 - 0.082 * h + 0.067 * w * w + 0.023 * sin(11 * x - 4 * y) + 0.012 * sin(18 * y + 7 * x);
      const p = inVillus(x, y, z);
      grid.points.setXYZ(i * (grid.columns + 1) + j, p.x, p.y, p.z);
    }
  }
  grid.finish();
  const paint = tissue(0x9a4642, "vessel", 0.58, 21, 0.003);
  paint.transparent = true;
  paint.depthWrite = false;
  paint.forceSinglePass = true;
  paint.side = T.DoubleSide;
  const compile = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "villus-root";
  paint.onBeforeCompile = (s, r) => {
    compile.call(paint, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
#include <roughnessmap_fragment>
vec2 border=1.-abs(surfaceUV*2.-1.);
float strands=1.-smoothstep(.016,.12,abs(tissueField(q*vec3(.14,.82,.57)+medium*.32)-.46));
diffuseColor.rgb*=.84+.17*medium+.12*strands;
diffuseColor.a*=smoothstep(0.,.29,border.y)*smoothstep(0.,.44,surfaceUV.x)*(1.-smoothstep(.37,1.,surfaceUV.x));
`,
    );
  };
  return new T.Mesh(grid.g, paint);
}

export function villusCore(scene: Section, body: T.Group, exit?: T.Vector3) {
  const atWall = !exit;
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
    // Seen across a fold the thin walls overlap several times. Let
    // the passing cells show through those layers at that scale.
    m.opacity = atWall ? opacity * 0.77 : opacity;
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
        diffuseColor.a*=(.75+.52*edge+.12*line)*smoothstep(-.61,-.32,posLocal.y);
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
    receiver = coat(0xc83146, 0.59),
    milk = coat(0x72dbb5, 0.56);
  function line(curve: T.CatmullRomCurve3, r: number, mat: T.MeshStandardMaterial, steps = 56) {
    const sides = mat === milk ? 28 : steps > 10 ? 18 : 10;
    const bridge = steps === 10;
    if (!bridge) steps = 104;
    const g = new T.TubeGeometry(curve, steps, r, sides, false);
    if (mat === cap || mat === receiver) {
      // Blend branch rims into the enclosing wall, including the
      // smaller connections that run between neighbouring loops.
      mat.vertexColors = true;
      const color = new T.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4);
      const length = curve.getLength();
      for (let i = 0; i <= steps; i++) {
        const s = (i / steps) * length;
        const alpha = smooth(0, bridge ? 0.026 : 0.061, s) * smooth(0, bridge ? 0.026 : 0.068, length - s);
        for (let j = 0; j <= sides; j++) color.setXYZW(i * (sides + 1) + j, 1, 1, 1, alpha);
      }
      g.setAttribute("color", color);
    }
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
  const shaft = line(lymph, milkRadius, milk);
  const crown = scene.add("selectedVillus", new T.Mesh(new T.SphereGeometry(milkRadius, 24, 16), milk), core);
  crown.position.copy(lymph.getPoint(0));
  crown.raycast = () => {};
  crown.renderOrder = 2;
  line(supply, 0.051, artery);
  line(drain, 0.064, vein);
  const tail = line(paths.blood.below, 0.064, vein);
  tail.visible = false;
  for (const [i, branch] of branches.entries()) {
    line(branch, loopRadius, i === paths.blood.index ? receiver : cap);
    for (const a of [0.206, 0.38, 0.545]) {
      const first = branch.getPoint(a + 0.054 * noise(i + a)),
        last = branches[(i + 1) % branches.length].getPoint(a + 0.05 * noise(i + 3 * a));
      const pivot = first.clone().lerp(last, 0.53);
      pivot.y += 0.052 * sin(i * 18 + 14 * a);
      line(new T.CatmullRomCurve3([first, pivot, last]), 0.012, cap, 10);
    }
  }
  // Keep the biconcave disc in its own frame as the villus leans.
  const disc = biconcaveDisc(20, 16).rotateX(pi / 2);
  const red = scene.add(
    "selectedVillus",
    new T.InstancedMesh(disc, atWall ? spot(0xff4826, 0.37) : spot(0xed3623, 0.16), atWall ? 96 : 232),
  );
  red.renderOrder = 3;
  red.userData.form = "erythrocyte";
  // The cells in the receiving branch are placed together at the end
  // of this same instance batch. Keep them distinct from neighbouring
  // loops seen through tissue as the sample approaches the opening.
  const receivingBranch = { value: new T.Vector2(0, 1) };
  red.userData.receivingBranch = receivingBranch.value;
  if (!atWall) {
    red.material.customProgramCacheKey = () => "villus-receiving-branch";
    red.material.onBeforeCompile = (shader) => {
      shader.uniforms.receivingBranch = receivingBranch;
      shader.vertexShader =
        "uniform vec2 receivingBranch; varying float branchAlpha;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
        #include <project_vertex>
        branchAlpha=float(gl_InstanceID)<receivingBranch.x?receivingBranch.y:1.;
      `,
        );
      shader.fragmentShader =
        "varying float branchAlpha;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        diffuseColor.a*=branchAlpha;
        #include <opaque_fragment>
      `,
        );
    };
  }
  const lipid = tissue(0xffda83, "vessel", 0.31, 8.2, 0.024);
  lipid.emissive.setHex(0xf8b137);
  lipid.emissiveIntensity = atWall ? 0.55 : 0.19;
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
  const redPaint = red.material.color.clone(),
    bloodCell = new T.Color(0xd51738);
  const materials = [artery, cap, vein, milk, red.material, droplets.material, receiver] as T.Material[];
  const opacity = materials.map((m) => m.opacity);
  const conduits = core.children.filter(
    (m): m is T.Mesh => m instanceof T.Mesh && !(m instanceof T.InstancedMesh),
  );
  const originalLoop = conduits.find((m) => m.material === receiver)!;
  let pore: ReturnType<typeof vesselEntry> | undefined;
  let flaps: ReturnType<typeof vesselEntry> | undefined;
  const bed = scene.add("selectedVillus", rootTissue(), core);
  bed.raycast = () => {};
  bed.renderOrder = 1;
  let support: ReturnType<typeof villusStroma> | undefined;
  // Transparent neighbours are absent from local picking. The cut surface
  // still hides the vessels until the opening reaches them.
  function pick(ray: T.Raycaster, surface?: T.InstancedMesh, lining: T.InstancedMesh[] = []) {
    const hits: T.Intersection[] = [];
    if (surface) T.InstancedMesh.prototype.raycast.call(surface, ray, hits);
    for (const part of lining) T.InstancedMesh.prototype.raycast.call(part, ray, hits);
    for (const tube of conduits) if (tube.visible) T.Mesh.prototype.raycast.call(tube, ray, hits);
    if (support?.bed.visible) support.bed.raycast(ray, hits);
    pore?.hits(ray, hits);
    flaps?.hits(ray, hits);
    // The lip is visible through both the near side of its own thin
    // wall and the faded branches in front of the opening. The film
    // already gave the moving particle first refusal.
    if (
      hits.some(
        (h) =>
          h.object.userData.entry &&
          (h.object.userData.poreContact ||
            (h.object as T.Mesh<T.BufferGeometry, T.Material>).material.opacity > 0.6),
      )
    )
      return "entry";
    const front = hits.sort((a, b) => a.distance - b.distance)[0]?.object as T.Mesh | undefined;
    if (!front) return;
    if (front === surface) return lining.length ? "epithelium" : undefined;
    if (front.userData.lining) return front.userData.lining as "epithelium" | "goblet";
    if (front.userData.entry) return "entry";
    if (front.userData.stroma) return "stroma";
    return front.material === milk || front.parent?.name === "lacteal-entry" ? "lymph" : "blood";
  }
  const stamp = new T.Object3D(),
    up = v3(0, 1, 0),
    tangent = v3(),
    basis = new T.Matrix4();
  let count = 0,
    unit = 1;
  const place = (u: number, i: number, r: number) => {
    stamp.quaternion.setFromUnitVectors(up, tangent);
    stamp.rotateY(0.75 * sin(11 * u + 3 * i));
    stamp.rotateX(0.25 + 0.47 * cos(8 * u + i));
    stamp.scale.setScalar(unit * r);
    stamp.updateMatrix();
    stamp.matrix.premultiply(basis).setPosition(at);
    red.setMatrixAt(count++, stamp.matrix);
  };
  const run = (path: T.CatmullRomCurve3, n: number, t: number, r: number, stop = 1) => {
    for (let i = 0; i < n; i++) {
      const u = (t + (i + 0.44 * noise(i + 2)) / n) % 1;
      if (u >= stop) continue;
      path.getPointAt(u, at);
      path.getTangentAt(u, tangent).transformDirection(core.matrix);
      place(u, i, r * (stop < 1 ? smooth(stop, stop - 0.13, u) : 1));
    }
  };
  // Share the entire bend with neighbouring red cells. The marker
  // represents plasma cargo, so it sits in the space between discs.
  // The local centre line stretches differently along and across each
  // villus. Measure the spacing along its rendered curve, in units of
  // the local disc size. Keep half an interval clear on either side of
  // the sample, including when it rounds the bend or time runs backwards.
  const route = paths.blood,
    end = route.length + 0.39;
  const steps = 320,
    step = end / steps;
  const segments = Array.from({ length: steps }, (_, i) =>
    route.point((i + 1) * step).sub(route.point(i * step)),
  );
  const along = new Float32Array(steps + 1),
    linear = new T.Matrix3(),
    delta = v3(),
    ahead = v3();
  function alongSample(phase: number) {
    linear.setFromMatrix4(core.matrix);
    for (let j = 0; j < steps; j++) {
      const length = delta.copy(segments[j]).applyMatrix3(linear).length();
      const pitch = unit * (0.105 + 0.122 * route.inDrain((j + 0.5) * step));
      along[j + 1] = along[j] + length / pitch;
    }
    const pos = route.distance(phase) / step,
      k = Math.max(0, Math.floor(pos));
    const centre = along[k] + (pos - k) * (along[k + 1] - along[k]);
    let j = 0;
    for (let i = Math.ceil(-centre - 0.5); count < red.instanceMatrix.count; i++) {
      const u = centre + i + 0.5;
      if (u >= along[steps]) break;
      while (along[j + 1] < u) j++;
      const s = (j + (u - along[j]) / (along[j + 1] - along[j])) * step;
      route.point(s, at);
      tangent
        .copy(route.point(s + 0.002, ahead))
        .sub(at)
        .transformDirection(core.matrix);
      const r = 0.022 + 0.026 * route.inDrain(s);
      place(s, i, r * smooth(0, 0.05, s) * smooth(end, end - 0.17, s));
    }
  }
  function move(
    m: T.Matrix4,
    f: Frame,
    time: number,
    flow?: "blood" | "lymph",
    surfaceFocus = false,
    tracing = false,
    part?: CrossingPart,
    phase?: number,
    section?: { opening: number; selected: boolean; intake?: Crossing; tracking?: boolean },
  ) {
    const exposed = !!section && section.opening > 0 && !tracing;
    if (exposed) support ??= villusStroma(scene, core, contour, inVillus);
    support?.draw(exposed, !!section?.selected, !section?.selected && (!!flow || surfaceFocus));
    // Keep the pale lymph channel distinct against the warm back
    // wall as it fills the frame while following a particle.
    // Replace only the receiving vessel. Keep the feed, the drain and
    // every other branch on this same moving villus. A pick can fade
    // the chosen route without changing which vessel receives material.
    const active = tracing && phase !== undefined && exit;
    const throughLymph = !!active && flow === "lymph";
    const throughBlood = !!active && flow === "blood";
    if (throughLymph) flaps ??= vesselEntry(scene, core, paths, exit!, true);
    if (throughBlood) pore ??= vesselEntry(scene, core, paths, exit!, false);
    originalLoop.visible = !throughBlood;
    crown.visible = shaft.visible = !throughLymph;
    flaps?.draw(throughLymph ? phase : undefined, part);
    pore?.draw(throughBlood ? phase : undefined, part);
    if (part === "blood" || part === "lymph") flow = part;
    const preview = section?.intake;
    const towardFat = preview === "fat";
    const towardBlood = !!preview && !towardFat;
    const inLymph = tracing && flow === "lymph";
    milk.color.setHex(inLymph ? 0x38e4c1 : 0x72dbb5);
    milk.emissiveIntensity = towardFat ? 0.43 : inLymph ? 0.295 : atWall ? 0.32 : 0.085;
    lipid.emissiveIntensity = atWall ? 0.55 : towardFat ? 0.42 : 0.19;
    const receiving = tracing && flow === "blood" && phase !== undefined ? smooth(0.49, 0.68, phase) : 0;
    // Let the receiving column show through vessels on this side
    // of the fold. Keep nearby branches faint until the sample has
    // cleared the tissue and entered the receiving loop.
    // Keep the neighbouring capillary loops behind the one in focus
    // while the lens follows the receiving column around the turn.
    const withBlood =
      section?.tracking && throughBlood && !part && phase !== undefined ? smooth(0.62, 0.723, phase) : 0;
    const acrossCell =
      throughBlood && phase !== undefined && !part
        ? smooth(0.09, 0.206, phase) * smooth(0.735, 0.638, phase)
        : 0;
    red.material.color.copy(redPaint).lerp(bloodCell, receiving);
    red.material.emissive.copy(red.material.color);
    receiver.color.setHex(0xc83146).lerp(artery.color, receiving * 0.58);
    receiver.emissiveIntensity = towardBlood ? 0.41 : 0.085 + 0.2 * receiving;
    vein.emissiveIntensity = 0.085 + 0.105 * receiving;
    materials.forEach((paint, i) => {
      const dim =
        surfaceFocus || (!!flow && (flow === "lymph") !== (paint === milk || paint === droplets.material));
      const moving = paint === red.material || paint === droplets.material;
      const behind = !!preview && towardFat !== (paint === milk || paint === droplets.material);
      const fade = dim || tracing || !!behind;
      paint.opacity =
        (inLymph && paint === milk ? 0.68 : opacity[i]) * (dim ? 0.115 : moving && tracing ? 0.73 : 1);
      if (behind) paint.opacity *= towardFat ? 0.42 : 0.72;
      if (towardFat && paint === milk) paint.opacity = 0.77;
      if (towardBlood && paint === receiver) paint.opacity = 0.79;
      if (paint === red.material && throughBlood && !dim) paint.opacity += 0.21 * receiving;
      if (paint === cap || paint === artery) paint.opacity *= (1 - 0.57 * receiving) * (1 - 0.54 * withBlood);
      if (paint === vein) paint.opacity += 0.1 * withBlood;
      // Red cells show which side of the capillary wall is blood.
      // Restore them as cargo approaches the pore. Other branches
      // remain faint so they don't hide the opening.
      const arrival =
        paint === red.material && throughBlood && phase !== undefined ? smooth(0.493, 0.601, phase) : 0;
      if (!dim) paint.opacity *= 1 - (moving ? 0.71 * (1 - arrival) : 0.63) * acrossCell;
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
    const bloodReplay = throughBlood && phase !== undefined;
    tail.visible = bloodReplay;
    bed.visible = tracing;
    bed.material.opacity = part ? 0.48 : 0.94;
    for (const [i, b] of branches.entries()) {
      if (bloodReplay && i === paths.blood.index) continue;
      run(b, 7, time * (0.28 + 0.06 * noise(i)) + 0.13 * i, 0.023);
    }
    run(drain, 12, time * 0.59, 0.055, bloodReplay ? paths.blood.start : 1);
    const isolate = bloodReplay && !part ? smooth(0.49, 0.598, phase) * smooth(0.76, 0.694, phase) : 0;
    receivingBranch.value.set(count, 1 - Math.max(0.94 * isolate, 0.9 * withBlood));
    if (bloodReplay) alongSample(phase);
    red.count = count;
    red.instanceMatrix.needsUpdate = true;
    red.boundingSphere = null;
    const n = f.fatUptake > 0 ? Math.ceil(15 * Math.sqrt(sat(f.fatUptake / 0.32))) : 0;
    // Leave a fluid interval around the teaching sample. Its neighbours
    // share the motion in lymph and do not pass through the gold shell.
    const spacing = Math.max(0.184, 1 / (n + 1));
    const advance = (phase ?? 0) - 0.685;
    const carried = lymphStart + (0.71 * (advance < 0 ? 0.115 * advance : advance)) / 0.315;
    let shown = 0;
    for (let i = throughLymph ? -n : 0; i < (throughLymph ? n + 1 : n); i++) {
      if (throughLymph && !i) continue;
      const u = throughLymph ? carried + i * spacing : (time * 0.28 + (i + 0.36 * noise(i)) / n) % 1;
      if (u < 0 || u > 1) continue;
      lymph.getPointAt(u, at);
      const r =
        (0.024 + 0.014 * noise(i + 65)) *
        (throughLymph ? 0.54 + 0.46 * smooth(0, 0.081, u) * smooth(1, 0.92, u) : 1);
      // Keep dispersed particles round even on long, narrow villi.
      at.x += 0.026 * sin(i * 3.3 + u * 7);
      at.z += 0.021 * cos(i * 2.3 + u * 4);
      stamp.quaternion.identity();
      stamp.scale.setScalar(unit * r);
      stamp.updateMatrix();
      stamp.matrix.premultiply(basis).setPosition(at);
      droplets.setMatrixAt(shown++, stamp.matrix);
    }
    droplets.count = shown;
    droplets.instanceMatrix.needsUpdate = true;
    droplets.boundingSphere = null;
  }
  return { move, core, pick, paths };
}

import { hepaticBed } from "./hepaticBed";
import * as T from "three";
import { diorama, tissue, sat, v3, type InteriorScene } from "./tissue";
import { type BodyMeshes } from "./anatomy";
import { hepaticFlow, portalEnds } from "./hepaticFlow";
import { regionOverlay } from "./liverSurface";
import { namedBranch, portalGroup } from "./hepaticBranches";
import { contour, section } from "./incision";

// A frontal dissection in atlas mm. Parenchyma is removed from the
// front while intact vessels and ducts remain in their original places.
function liverFace(stored: { value: number }, surface: ReturnType<typeof hepaticBed>, bed = false) {
  const m = tissue(0x752d2b, "vessel", 0.51, 1.12, 0.089);
  const base = m.onBeforeCompile;
  m.customProgramCacheKey = () => (bed ? "hepatic-bed" : "liver-section");
  if (bed) {
    m.transparent = true;
    m.opacity = 0.76;
    m.depthWrite = false;
  }
  m.onBeforeCompile = (shader, renderer) => {
    base.call(m, shader, renderer);
    shader.uniforms.stored = stored;
    Object.assign(shader.uniforms, surface.uniforms);
    if (bed) {
      shader.vertexShader =
        "varying float backFacing;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        backFacing=dot(normal,vec3(.3048,0.,-.9524));
     `,
        );
      shader.fragmentShader =
        "varying float backFacing;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
        #include <color_fragment>
        if(backFacing<-.048)discard;
        diffuseColor.a*=smoothstep(-.048,.24,backFacing)*.88;
      `,
        );
    }
    shader.fragmentShader =
      "uniform float stored,delivery,deliverTime;uniform vec3 bedMin,bedSize,deliverTint;uniform highp sampler3D bedField;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    #include <roughnessmap_fragment>
    vec2 loc=(posLocal.xy+posLocal.z*vec2(.24,.22))*.44+.26*medium;
    float d1=3.,d2=3.;
    for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 q=floor(loc)+vec2(i,j);
      vec2 off=vec2(hashPatch(vec3(q,2.)),hashPatch(vec3(3.,q)));
      float d=length(loc-q-.16-.68*off);
      if(d<d1){d2=d1;d1=d;}else d2=min(d,d2);
    }
    float edge=1.-smoothstep(.0,.095,d2-d1);
    float pit=1.-smoothstep(.011,.14,d1);
    float arc=1.-smoothstep(.018,.22,abs(sin(loc.x*.8+loc.y*.4+medium*1.6+sin(loc.y*.28))));
    float cords=smoothstep(.22,.51,d1)*smoothstep(.28,.7,pores);
    diffuseColor.rgb*=.83+.24*edge-.41*pit+.22*cords;
    diffuseColor.rgb*=.71+.52*marbling+.15*medium;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.023,.022),.25*arc);
    bumpHeight+=.23*edge-.6*pit+.21*cords;
    vec3 uvw=(posLocal-bedMin)/bedSize;
    vec3 lightStep=vec3(-.285,.19,1.)/bedSize;
    vec4 signal=texture(bedField,uvw);
    float contact=signal.r;
    contact=max(contact,.84*texture(bedField,uvw+lightStep*3.8).r);
    contact=max(contact,.67*texture(bedField,uvw+lightStep*7.6).r);
    contact=max(contact,.47*texture(bedField,uvw+lightStep*11.4).r);
    contact=max(contact,.36*texture(bedField,uvw+lightStep*15.2).r);
    diffuseColor.rgb*=1.-.81*contact;
    ${
      bed
        ? `
    float covered=signal.r;
    for(int j=1;j<=8;j++)covered=max(covered,texture(bedField,uvw-lightStep*(float(j)*4.)).r);
    diffuseColor.a*=1.-.59*smoothstep(.06,.72,covered);`
        : ""
    }
    float t=deliverTime*4.6;
    float pulse=max(0.,dot(2.*signal.ba-signal.gg,vec2(cos(t),sin(t))));
    diffuseColor.rgb+=deliverTint*(.20*signal.g+1.25*pulse*pulse)*delivery*(.42+.91*medium)*(.31+.69*pores);

    diffuseColor.rgb+=vec3(.168,.060,.014)*stored*(.21+.79*pores)*smoothstep(.06,.42,d1);
    `,
      );
  };
  return m;
}

export function liverSection(body?: BodyMeshes): InteriorScene {
  const d = diorama();
  const copy = body!.get("liver")!.geometry.clone();
  // Tilt the dissection slightly to keep a continuous cut face into
  // the thinner left lobe. The branch positions stay in atlas space.
  const tilt = Math.atan(0.32);
  const sectionFrame = copy.clone().rotateY(tilt);
  const plane = new T.Plane(v3(0.32, 0, -1).normalize(), 113);
  const outer = tissue(0x983d32, "vessel", 0.305, 0.84, 0.14);
  outer.clippingPlanes = [plane];
  const shell = d.add("capsule", new T.Mesh(copy, outer));
  // A faint outer contour preserves the extent of the tissue removed.
  const edge = new T.MeshStandardMaterial({
    color: 0x9c4a3d,
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    side: T.FrontSide,
  });
  const removed = plane.clone().negate();
  edge.clippingPlanes = [removed];
  edge.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
  diffuseColor.a*=.24+2.15*pow(1.-abs(dot(normalize(vViewPosition),normal)),2.);
  #include <opaque_fragment>
 `,
    );
  };
  const envelope = d.add("capsule", new T.Mesh(copy, edge));
  envelope.raycast = () => {};
  const stored = { value: 0 };
  const trees = hepaticFlow(d, body!);
  const surface = hepaticBed(trees, copy);
  const cap = d.add("tissue", new T.Mesh(new T.BufferGeometry(), liverFace(stored, surface)));
  // A plane can remove the entire depth of a thin lobe. Keep a
  // translucent impression of the atlas surface behind those vessels.
  // Only the part facing away from the direction of the cut is retained.
  const bed = d.add("tissue", new T.Mesh(copy, liverFace(stored, surface, true)));
  bed.material.clippingPlanes = [removed];
  bed.userData.bed = true;
  bed.renderOrder = -2;
  const mapped = regionOverlay(copy);
  d.group.add(mapped.shell);
  const materials = new Map<string, Set<T.Material>>();
  for (const { id, role, branch } of trees.routes) {
    if (!materials.has(role)) materials.set(role, new Set());
    materials.get(role)!.add(branch.material);
    branch.userData.identity = id;
  }
  let last = -1;
  function cut(t: number) {
    if (last === t) return;
    last = t;
    // Keep the far surface even at full reveal. A tiny non-grid offset
    // avoids the quantized vertex rows in the display mesh.
    const z = (114.407 - 83 * t) * Math.cos(tilt);
    plane.constant = z;
    removed.constant = -z;
    bed.visible = envelope.visible = t > 0;
    const loops = t ? contour(sectionFrame, "z", z) : [];
    cap.visible = loops.length !== 0;
    if (cap.visible) {
      cap.geometry.dispose();
      cap.geometry = section(loops).translate(0, 0, z).rotateY(-tilt);
    }
  }
  // Keep the body's locator on the actual wall, including curved
  // branches whose bounding-box center can sit in a different tree.
  function wallPoint(id: string) {
    const path = trees.routes.find((row) => row.id === id);
    if (!path) return;
    const { position, branch } = path;
    const g = branch.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const center = g.boundingBox!.getCenter(new T.Vector3());
    const p = new T.Vector3(),
      point = new T.Vector3();
    let nearest = Infinity;
    for (let i = 0; i < position.count; i++) {
      p.fromBufferAttribute(position, i);
      if (id === "FJ3079" && p.y < 1133) continue;
      const distance = p.distanceToSquared(center);
      if (distance < nearest) {
        point.copy(p);
        nearest = distance;
      }
    }
    return nearest === Infinity ? undefined : point;
  }
  let anchor: T.Vector3 | undefined;
  let picked = "";
  return {
    ...d,
    get follow() {
      return anchor;
    },
    connect(graph) {
      const valid = trees.connect(graph);
      const tips = surface.connect(graph, valid);
      bed.userData.tips = tips;
      d.group.userData.portalEnds = portalEnds(graph, valid, tips);
    },
    dispose() {
      mapped.dispose();
      trees.clear();
      surface.dispose();
      sectionFrame.dispose();
      d.dispose();
    },
    pick(ray) {
      const through = materials.has(picked) || !!namedBranch(picked);
      const hits = ray.intersectObjects(d.group.children, false);
      let under = false;
      const foreground = hits.find(({ object, point: p, face }) => {
        if (object === bed) {
          if (
            bed.visible &&
            !through &&
            face &&
            plane.distanceToPoint(p) < 0 &&
            face.normal.dot(plane.normal) > 0.06
          )
            under = true;
          return false;
        }
        if (!(object instanceof T.Mesh) || !object.visible) return false;
        if (object === shell) return !through && plane.distanceToPoint(p) >= 0;
        if (object === cap) return !through;
        return object.name !== "FJ3079" || p.y >= 1133;
      })?.object.name;
      return foreground ?? (under ? "tissue" : undefined);
    },
    update(frame, dt, _breath, target, opening, _elapsed, _late, study) {
      const protein = study?.parent === "protein-body";
      const changed = picked !== target;
      picked = target;
      cut(opening);
      trees.update(frame, dt, protein);
      stored.value = protein ? 0 : sat(frame.mealLiver / 15);
      d.focus(target, materials.get(target));
      if (changed) {
        anchor = wallPoint(target);
        mapped.show(target);
        trees.select(target);
        const nearby = portalGroup(target);
        const accent = { portal: 0x046767, supply: 0xb41f17, ducts: 0x83b000, hepatic: 0x2e478c };
        for (const { branch, id, role } of trees.routes) {
          const mat = branch.material;
          mat.emissive.set(id === target ? accent[role] : 0);
          if (mapped.shell.visible && id !== target) {
            mat.opacity = nearby?.entries.some((e) => e[0] === id)
              ? 0.156
              : role === "portal"
                ? 0.064
                : 0.022;
          }
        }
      }
    },
  };
}

import * as T from "three";
import { contour, section } from "./incision";
import { boneSection } from "./boneSection";
import { type Section } from "./cells";
import { tissue, v3 } from "./tissue";

// The seated example looks in from the patient's right. Stop in the
// medial compartment so the far side of the tibial plateau remains.
export function kneePlane(opening: number) {
  // Avoid coincident vertices as the slice passes the centre line.
  return opening > 0 ? 46.017 - 71 * opening : 1000;
}

// The tendon and pad are grids wrapped around their long axis. Join
// their duplicate seam and seal their ends only for contour tracing.
export function loopGrid(g: T.BufferGeometry, rows: number, cols: number) {
  const slice = new T.BufferGeometry().setAttribute("position", g.getAttribute("position"));
  const edges: number[] = [];
  const idx = g.index!.array;
  for (const i of idx) edges.push(i % (cols + 1) === cols ? i - cols : i);
  for (const start of [0, rows * (cols + 1)]) {
    for (let j = 1; j < cols - 1; j++) edges.push(start, start + j, start + j + 1);
  }
  return slice.setIndex(edges);
}

// Join a cartilage patch to its own bone surface along the boundary.
// This produces a narrow cut strip rather than a second solid condyle.
export function capLayer(coat: T.BufferGeometry, bone: T.BufferGeometry) {
  const outer = coat.getAttribute("position"),
    inner = bone.getAttribute("position");
  const n = outer.count;
  const p = new T.BufferAttribute(new Float32Array(6 * n), 3);
  for (let i = 0; i < n; i++) {
    p.setXYZ(i, outer.getX(i), outer.getY(i), outer.getZ(i));
    p.setXYZ(i + n, inner.getX(i), inner.getY(i), inner.getZ(i));
  }
  const border = new Set<number>(),
    triangles: number[] = [];
  const edge = (a: number, b: number) => {
    const k = Math.min(a, b) * n + Math.max(a, b);
    if (!border.delete(k)) border.add(k);
  };
  const idx = coat.index!.array;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i],
      b = idx[i + 1],
      c = idx[i + 2];
    triangles.push(a, b, c, c + n, b + n, a + n);
    edge(a, b);
    edge(b, c);
    edge(c, a);
  }
  for (const k of border) {
    const a = Math.floor(k / n),
      b = k % n;
    triangles.push(a, b, b + n, b + n, a + n, a);
  }
  return new T.BufferGeometry().setAttribute("position", p).setIndex(triangles);
}

// Far enough into the knee, a real plane misses part of the shafts.
// Keep the removed side as a light silhouette at its original location.
// It has no hit surface. Taps reach the actual cut beneath it.
function shellGhost(d: Section, source: T.Mesh, plane: T.Plane) {
  const shader = new T.ShaderMaterial({
    depthWrite: false,
    transparent: true,
    uniforms: { limit: { value: 0 }, strength: { value: 0 }, emphasis: { value: 0 } },
    vertexShader: `
      varying float facing;
      varying float z;
      void main(){
        vec4 p=modelViewMatrix*vec4(position,1.);
        vec3 n=normalize(normalMatrix*normal);
        facing=abs(dot(n,normalize(-p.xyz)));
        z=(modelMatrix*vec4(position,1.)).z;
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader: `
      uniform float strength,limit,emphasis;
      varying float facing,z;
      void main(){
        if(z<=limit)discard;
        float edge=pow(1.-clamp(facing,0.,1.),2.6);
        float amount=strength*(.037+.18*edge)+emphasis*(.24+.45*edge);
        gl_FragColor=vec4(mix(vec3(.45,.63,.68),vec3(1.,.75,.42),emphasis),amount);
        #include <colorspace_fragment>
      }`,
  });
  const ghost = d.add("", new T.Mesh(source.geometry, shader), source.parent!);
  ghost.visible = false;
  ghost.renderOrder = 2;
  return (amount: number, selected: string) => {
    ghost.visible = source.visible && !!amount;
    shader.uniforms.limit.value = plane.constant;
    shader.uniforms.strength.value = amount * (selected ? 0.38 : 1);
    shader.uniforms.emphasis.value = Number(selected === source.name);
  };
}

const fatPads = new Set(["prefemoral", "quad-pad", "hoffa"]);
export function padTissue(cut: boolean) {
  const paint = tissue(cut ? 0xe4b654 : 0xdca954, "vessel", cut ? 0.43 : 0.32, 0.81, 0.19);
  const compile = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => (cut ? "pad-cut" : "pad-lobules");
  paint.onBeforeCompile = (sh, r) => {
    compile.call(paint, sh, r);
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `#include <roughnessmap_fragment>
      vec3 fatPos=${cut ? "posLocal" : "vec3(surfaceUV.x*39.,7.*sin(surfaceUV.y*6.283185),13.*cos(surfaceUV.y*6.283185))"};
      float lobule=tissueField(fatPos*.43+.15*medium);
      float wall=1.-smoothstep(.014,.067,abs(lobule-.52));
      float roundness=smoothstep(.04,.21,abs(lobule-.52));
      diffuseColor.rgb*=.55+roundness*.28+.38*medium;
      diffuseColor.rgb+=vec3(.28,.19,.092)*wall;
      diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.38,.043,.016),.46*vein);
      bumpHeight+=.61*roundness-.14*wall;
      `,
    );
  };
  return paint;
}
const bones = new Set(["femur", "patella", "tibia", "fibula"]);
const quads = new Set(["outer", "inner", "deep", "rectus"]);
const bands = new Set(["ligament", "tendon", "medial", "side", "pcl", "acl"]);
// All knee hinges act in XY. A fixed lateral cut stays registered in
// each segment's frame as it turns. Only flexible tissue needs recutting
// when the angle changes.
export function kneeSection(d: Section) {
  const plane = new T.Plane(v3(0, 0, -1), kneePlane(0));
  const sources: T.Mesh[] = [];
  d.group.traverse((o) => {
    if (o instanceof T.Mesh) sources.push(o);
  });
  const ghosts: ReturnType<typeof shellGhost>[] = [];
  const clips = sources.map((source) => {
    const { name } = source;
    const bone = bones.has(name);
    const muscle = quads.has(name);
    const fat = fatPads.has(name);
    if (!(bone || muscle || fat || bands.has(name) || name === "meniscus" || name === "cartilage")) return;
    if (Array.isArray(source.material)) return;
    source.material.clippingPlanes = [plane];
    if (name !== "cartilage" && !muscle && !fat) ghosts.push(shellGhost(d, source, plane));
    const hit = source.raycast;
    source.raycast = (ray, result) => {
      const first = result.length;
      hit.call(source, ray, result);
      for (let n = result.length - 1; n >= first; n--)
        if (plane.distanceToPoint(result[n].point) < -1e-5) result.splice(n, 1);
    };
    const g = source.geometry;
    const solid: T.BufferGeometry = source.userData.sectionGeometry ?? g;
    const cross = bone ? boneSection(name) : undefined;
    const paint = fat
      ? padTissue(true)
      : (cross?.paint ??
        tissue(
          muscle
            ? 0xa4342a
            : name === "cartilage"
              ? 0xa5cfd1
              : name === "meniscus"
                ? source.userData.compartment === "lateral"
                  ? 0x609eb3
                  : 0xe2a578
                : 0xecd2b1,
          "vessel",
          0.39,
          0.84,
          0.087,
        ));
    if (muscle) {
      const compile = paint.onBeforeCompile;
      paint.customProgramCacheKey = () => "knee-fascicles";
      paint.onBeforeCompile = (sh, r) => {
        compile.call(paint, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
          #include <roughnessmap_fragment>
          float bundle=tissueField(posLocal*vec3(.087,.56,.26)+.27*medium);
          float longBand=1.-smoothstep(.012,.052,abs(bundle-.58));
          float fascia=1.-smoothstep(.008,.035,abs(medium-.44));
          float tendon=smoothstep(-120.,-60.,posLocal.x);
          diffuseColor.rgb*=.47+bundle*.71+.24*speck;
          diffuseColor.rgb+=vec3(.64,.38,.25)*(.34*longBand+.13*fascia+.65*tendon);
          bumpHeight+=.42*longBand;
        `,
        );
      };
    }
    const face = d.add(name, new T.Mesh(new T.BufferGeometry(), paint), source.parent!);
    face.userData.kneeFace = true;
    face.visible = false;
    let last = Infinity;
    return (z: number, moved: boolean) => {
      const at = z - source.parent!.position.z;
      if (last === at && !(moved && (bands.has(name) || muscle || fat || name === "meniscus"))) return;
      last = at;
      face.visible = false;
      if (z > 100) return;
      const loops = contour(solid, "z", at);
      if (!loops.length) return;
      const cap = section(loops);
      if (!cap.index?.count) {
        cap.dispose();
        return;
      }
      // Do not show an embedded ligament end on top of the cut bone.
      const depth = bone ? 0 : name === "cartilage" ? 0.035 : muscle ? 0.11 : 0.072;
      cap.translate(0, 0, at - depth);
      cross?.field(cap, loops);
      face.geometry.dispose();
      face.geometry = cap;
      face.visible = true;
    };
  });
  let prior = NaN,
    loaded = NaN;
  return (opening: number, bend: number, cuff: number, target: string) => {
    const z = kneePlane(opening);
    if (!opening && z === plane.constant) return;
    const moved = bend !== prior || cuff !== loaded;
    const fixed = z === plane.constant;
    plane.constant = z;
    const amount = opening ? 0.72 + 0.42 * T.MathUtils.smoothstep(opening, 0.45, 0.9) : 0;
    for (const adjust of ghosts) adjust(amount, target);
    if (fixed && !moved) return;
    for (const clip of clips) clip?.(z, moved);
    prior = bend;
    loaded = cuff;
  };
}

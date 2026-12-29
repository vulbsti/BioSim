import * as T from "three";
import { walkingReturn } from "./walkingReturn";
import type { BodyMeshes } from "./anatomy";
import { detailsFor, type Detail } from "./explore";
import { right, left, head, pelvis, trunk, strideRig, forearmLink } from "./strideRig";
import { signalMax, walkingSignal, smooth, type Signal, type Pace } from "./walking";
import { diorama, v3, type InteriorScene } from "./tissue";

type Limb = typeof right;
function segment(p: Detail, k: Limb) {
  const c = p.bounds.getCenter(v3()),
    w = Math.abs(c.x);
  if (/femur$/i.test(p.name)) return k.femur;
  if (/patella$/i.test(p.name)) return k.patella;
  if (/tibia$|fibula$/i.test(p.name)) return k.tibia;
  if (/humerus$/i.test(p.name)) return k.arm;
  if (/ulna$/i.test(p.name)) return k.forearm;
  if (/radius$/i.test(p.name)) return k.hand;
  if (p.key === "bones") {
    if (/hip bone|sacrum|coccyx/i.test(p.name)) return pelvis;
    if (c.y < 84 && p.bounds.max.y < 130) return c.z >= 94 ? k.toes : k.foot;
    if (w > 180 && c.y < 940) return k.hand;
  }
  if (c.y > 1470) return head;
  return -1;
}
export function strideWeights(g: T.BufferGeometry, refined?: Detail) {
  const index = g.index!,
    p = g.getAttribute("position");
  const joints = new Uint8Array(p.count * 4),
    weights = new Uint8Array(p.count * 4);
  const set = (i: number, a: number, b = a, u = 0) => {
    const j = 4 * i;
    joints[j] = a;
    joints[j + 1] = b;
    weights[j + 1] = Math.round(u * 255);
    weights[j] = 255 - weights[j + 1];
  };
  // A close-up has its own vertex indices, but the joint and side
  // still depend on the name and bounds of the selected atlas part.
  const link = new T.Vector3();
  const segments = refined ? [{ ...refined, start: 0, count: index.count }] : detailsFor(g);
  for (const part of segments) {
    const centre = part.bounds.getCenter(v3()),
      k = centre.x < 0 ? right : left;
    const fixed = segment(part, k);
    const upper =
      // At hip height a lateral muscle (tensor fasciae latae) is as
      // far from the midline as the upper arm. Only the wrist and
      // hand lie beyond the pelvis here.
      Math.abs(centre.x) > (centre.y < 990 ? 188 : 142) ||
      /teres |deltoid|triceps brachii|biceps brachii|subscapularis/i.test(part.name);
    const triceps = /triceps brachii/i.test(part.name);
    const onScapula = triceps && /long head/i.test(part.name);
    const biceps = /biceps brachii/i.test(part.name);
    const brachialis = /brachialis/i.test(part.name);
    const quad = /vastus/.test(part.name);
    const calf = /gastrocnemius/i.test(part.name);
    const soleus = /soleus/i.test(part.name);
    for (let j = part.start; j < part.start + part.count; j++) {
      const i = index.getX(j);
      if (weights[i * 4] + weights[i * 4 + 1]) continue;
      if (fixed >= 0) {
        set(i, fixed);
        continue;
      }
      const y = p.getY(i),
        x = Math.abs(p.getX(i)),
        z = p.getZ(i);
      if (upper && centre.y > 660) {
        // The long triceps head crosses the shoulder, the other two
        // start on the arm. Carry their lower ends with the ulna.
        // The biceps tendon ends on the rotating radius, while the
        // brachialis ends on the ulna. Keep the insertions distinct.
        if (biceps && y <= 1180) set(i, k.hand, k.arm, smooth(1087, 1150, y));
        else if (y < 1060) {
          forearmLink(k, y, link);
          set(i, link.x, link.y, link.z);
        } else if (triceps && y > 1220) set(i, k.arm, trunk, onScapula ? smooth(1290, 1365, y) : 0);
        else if (triceps) set(i, k.forearm, k.arm, smooth(1128, 1208, y));
        else if (brachialis && y <= 1180) set(i, k.forearm, k.arm, smooth(1092, 1158, y));
        else if (y > 1220) set(i, trunk, k.arm, Math.max(smooth(133, 172, x), 1 - smooth(1220, 1375, y)));
        else set(i, k.forearm, k.arm, smooth(1060, 1150, y));
      } else if (y > 950) set(i, pelvis, trunk, smooth(950, 1110, y));
      else if (y > 708) set(i, k.femur, pelvis, quad ? 0 : smooth(739, 902, y));
      else if (y > 231) {
        if (quad && y < 520) set(i, k.femur, k.patella, 1 - smooth(422, 515, y));
        // The soleus starts on the lower leg. Only the two heads
        // crossing the knee follow the back of the femur at this height.
        else if (soleus) set(i, k.tibia);
        else set(i, k.tibia, k.femur, calf ? smooth(352, 460, y) : smooth(377, 541, y));
      } else if (y > 80) set(i, k.foot, k.tibia, smooth(80, 155, y));
      else set(i, k.foot, k.toes, smooth(62, 107, z));
    }
  }
  return {
    skinIndex: new T.Uint8BufferAttribute(joints, 4),
    skinWeight: new T.Uint8BufferAttribute(weights, 4, true),
  };
}

function paint(muscle: boolean) {
  const m = new T.MeshStandardMaterial({
    color: muscle ? 0xa84437 : 0xe1c89c,
    roughness: muscle ? 0.51 : 0.68,
  });
  m.customProgramCacheKey = () => (muscle ? "stride-muscle" : "stride-bone");
  m.onBeforeCompile = (s) => {
    s.vertexShader =
      "attribute float contact;varying float vContact;" +
      (muscle ? "attribute vec3 axis;varying vec3 fibre;" : "") +
      "\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
   vContact=contact;
   ${muscle ? "fibre=position-dot(position,axis)*axis;" : ""}`,
      );
    s.fragmentShader =
      "varying float vContact;" +
      (muscle ? "varying vec3 fibre;" : "") +
      "\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
   diffuseColor.rgb*=1.-.69*vContact;
   ${
     muscle
       ? `
   vec3 c=fibre*.52;
   float broad=.5+.5*sin(.55*c.x+.32*c.y+sin(c.z*.65));
   float fine=.5+.5*cos(c.y*3.1+c.z*3.4+sin(c.x*3.63));
   diffuseColor.rgb*=.84+.23*broad+.12*fine;
   diffuseColor.rgb+=vec3(.15,.072,.042)*pow(broad*fine,3.);
   `
       : ""
   }`,
      );
  };
  return m;
}
// Shadow positions follow the posed atlas. The warm accent follows
// measured vertical loading for the whole foot. It is not a pressure map.
export function strideFloor() {
  const heel = [v3(), v3()],
    toe = [v3(), v3()],
    load = new T.Vector2();
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { heel: { value: heel }, toe: { value: toe }, load: { value: load } },
    vertexShader: `varying vec2 where;
 void main(){where=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 where;
 uniform vec3 heel[2],toe[2];
 uniform vec2 load;
 void main(){
 vec2 edge=where/vec2(486.,810.);
 float fade=1.-smoothstep(.46,1.,length(edge));
 float shade=0.,light=0.;
 for(int i=0;i<2;i++){
 vec3 a=heel[i], b=toe[i];
 vec2 d=b.xz-a.xz;
 float w=clamp(dot(where-a.xz,d)/max(dot(d,d),1.),0.,1.);
 vec3 q=mix(a,b,w);
 vec2 diff=q.xz-where;
 float r=dot(diff,diff)/(2740.+max(0.,q.y)*17.);
 float h=exp(-max(0.,q.y)*.028);
 shade+=h*exp(-r);
 light+=load[i]*h*exp(-.41*r);
 }
 float rail=1.-smoothstep(1.,7.,abs(abs(where.x)-228.));
 vec3 ink=mix(vec3(.16,.25,.34),vec3(.04,.07,.10),shade);
 ink+=vec3(.62,.34,.11)*light+.13*rail;
 gl_FragColor=vec4(ink,fade*min(.92,.32+.5*shade+.22*light+.22*rail));
 }`,
  });
  const belt = new T.Mesh(new T.PlaneGeometry(1000, 1650).rotateX(-Math.PI / 2), mat);
  belt.renderOrder = -2;
  function set(rig: T.Skeleton, k: Limb, i: number, force: number) {
    const side = i === 0 ? -1 : 1;
    heel[i].set(side * 71, 3, -58).applyMatrix4(rig.bones[k.foot].matrixWorld);
    toe[i].set(side * 117, 3, 118).applyMatrix4(rig.bones[k.toes].matrixWorld);
    load.setComponent(i, Math.min(force / 755, 1));
  }
  return { belt, set };
}
type Draw = T.SkinnedMesh<T.BufferGeometry, T.MeshStandardMaterial>;
export function walkingScene(parts?: BodyMeshes): InteriorScene {
  const d = diorama();
  const { rig, pose } = strideRig();
  const floor = strideFloor();
  let network: ReturnType<typeof walkingReturn> | undefined;
  let venous = false;
  d.group.matrixAutoUpdate = false;
  d.add("", floor.belt);
  const surfaces: Draw[] = [],
    highlights = new Map<Draw, { signal: Signal; mirror: boolean }>();
  // The same positions, fibre directions and shadow attributes as the
  // atlas. New index buffers and bind weights are local to this scene.
  for (const kind of ["muscle", "bones"] as const) {
    const geo = parts?.get(kind)?.geometry;
    if (!geo) continue;
    const attrs = strideWeights(geo),
      index = geo.index!.array as Uint32Array;
    function add(name: string, indices: Uint32Array) {
      const g = new T.BufferGeometry();
      for (const [id, a] of Object.entries(geo!.attributes)) g.setAttribute(id, a);
      for (const [id, a] of Object.entries(attrs)) g.setAttribute(id, a);
      g.setIndex(new T.BufferAttribute(indices, 1));
      const mesh = new T.SkinnedMesh(g, paint(kind === "muscle"));
      mesh.bindMode = T.DetachedBindMode;
      mesh.bind(rig, new T.Matrix4());
      mesh.frustumCulled = false;
      mesh.boundingSphere = new T.Sphere(v3(0, 849, 0), 1250);
      surfaces.push(mesh);
      d.add(name, mesh);
      return mesh;
    }
    const background = new Uint32Array(index.length);
    let cursor = 0;
    for (const p of detailsFor(geo)) {
      const signal = walkingSignal(p.id);
      const section = index.subarray(p.start, p.start + p.count);
      if (signal) {
        const m = add(signal, section);
        highlights.set(m, { signal, mirror: p.id.endsWith("M") });
      } else {
        background.set(section, cursor);
        cursor += p.count;
      }
    }
    add(kind, background.subarray(0, cursor));
  }
  return {
    group: d.group,
    pick(ray) {
      if (venous) return network?.pick(ray);
      const hits = ray.intersectObjects([...highlights.keys()], false);
      return hits[0]?.object.name;
    },
    update(f, _dt, _breath, target, _opening, elapsed = 0, _delayed, study) {
      const pace: Pace = study?.pace ?? 4;
      const active = f.exercise > 0;
      const frame = pose(pace, elapsed, active);
      venous = !!study?.veins;
      if (venous && !network) network = walkingReturn(d, parts, rig);
      network?.update(venous, target, elapsed, pace, active);
      const close = venous && !!study?.calfLens;
      if (close) d.group.matrix.copy(rig.bones[right.tibia].matrixWorld).invert();
      else d.group.matrix.identity();
      d.group.matrixWorldNeedsUpdate = true;
      floor.belt.visible = !close;
      floor.set(rig, right, 0, active ? frame.right.m.force : 0);
      floor.set(rig, left, 1, active ? frame.left.m.force : 0);
      for (const m of surfaces) {
        const h = highlights.get(m),
          selected = target === m.name,
          dim = venous || (!!target && !selected);
        const mat = m.material;
        if (mat.transparent !== dim) mat.needsUpdate = true;
        mat.transparent = dim;
        mat.depthWrite = !dim;
        mat.opacity = venous
          ? h?.signal === "calf" && !h.mirror
            ? 0.53
            : close
              ? 0.057
              : 0.125
          : dim
            ? 0.225
            : 1;
        if (venous) {
          const muscle = h?.signal === "calf" && !h.mirror;
          mat.color.set(muscle ? 0xc0523a : 0x7090a7);
          mat.emissive.set(0xff8e3a);
          mat.emissiveIntensity = muscle && active ? (0.6 * frame.right.m.calf) / signalMax.calf : 0;
          continue;
        }
        if (h) {
          const a = frame[h.mirror ? "left" : "right"].m[h.signal] / signalMax[h.signal];
          mat.color.set(dim ? 0x5b7184 : 0xb7513d);
          mat.emissive.set(0xff8f2a);
          mat.emissiveIntensity = dim || !active ? 0 : (selected ? 0.18 : 0.02) + a * 1.67;
        } else mat.color.set(dim ? 0x7793a9 : m.name === "bones" ? 0xe1c89c : 0x98372f);
      }
    },
    dispose() {
      d.dispose();
      rig.dispose();
    },
  };
}

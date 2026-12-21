import * as T from "three";
import { unzlibSync } from "three/examples/jsm/libs/fflate.module.js";
import atlas from "./ribosome.json" with { type: "json" };
import { refine } from "../pulse/refine";
import { packedSurface } from "./packedSurface";
import { scatter, spot, smallBall, type Section } from "./cells";
import { v3, smooth, cos, sin, noise, tissue, diorama, type InteriorScene } from "./tissue";

// Coordinates are in angstroms. The large subunit is the common
// reference. The small subunit and both tRNAs have four measured poses.
// The message, the ends beyond the resolved traces and the growing
// chain are an illustration, with the joining group enlarged for picking.
const poses = atlas.poses.map((p) => {
  const m = new T.Matrix4().set(
    ...([
      ...p.small.slice(0, 3),
      0,
      ...p.small.slice(3, 6),
      0,
      ...p.small.slice(6),
      0,
      0,
      0,
      0,
      1,
    ] as Parameters<T.Matrix4["set"]>),
  );
  return {
    ...p,
    motion: new T.Quaternion().setFromRotationMatrix(m).normalize(),
    offset: v3().fromArray(p.move),
  };
});
export const states = [0.03, 0.345, 0.719, 0.972];
const mixAt = (t: number) => (t < states[1] ? 0 : t < states[2] ? 1 : 2);
export function ribosomePose(t: number) {
  const i = mixAt(t),
    start = poses[i],
    end = poses[i + 1];
  // Hold the two carriers together at the A and P sites for the handoff.
  const u = smooth(i === 1 ? 0.54 : states[i], states[i + 1], t);
  return { start, end, u, move: smooth(0.72, 0.978, t), link: smooth(0.4, 0.51, t) };
}

// An elliptical window cuts into the viewer-facing side. Preserve the
// rear part of the envelope behind the carriers and reject hits through
// the aperture with the very same equation.
export function ribosomeDepth(x: number, y: number, open: number) {
  const q = (x / 92) ** 2 + (y / 131) ** 2;
  return 165 - 203 * open + 115 * q * q;
}
export function ribosomeEnvelope(key: "L" | "S", compact = false) {
  const part = atlas[key],
    initial = packedSurface(part.mesh, 0);
  const count = initial.attributes.position.count;
  // Each unique edge adds one vertex. Carry its material and local
  // occlusion across the same subdivision as the surface.
  const rgb = new Float32Array(3 * count + (compact ? 0 : 3 * initial.index!.count));
  const pigment = unzlibSync(Uint8Array.from(atob(part.pigment), (s) => s.charCodeAt(0)));
  const a = new T.Color(key === "L" ? 0x784660 : 0x31558b);
  const b = new T.Color(key === "L" ? 0xc57a75 : 0x43a2a5);
  const shade = new T.Color();
  for (let i = 0; i < pigment.length / 2; i++)
    shade
      .copy(a)
      .lerp(b, pigment[2 * i + 1] / 255)
      .multiplyScalar((pigment[2 * i] / 255) ** 1.3)
      .toArray(rgb, 3 * i);
  if (compact) {
    initial.setAttribute("color", new T.BufferAttribute(rgb, 3));
    return initial;
  }
  const geometry = refine(initial, 1, undefined, (i, a, b) => {
    for (let j = 0; j < 3; j++) rgb[3 * i + j] = 0.5 * (rgb[3 * a + j] + rgb[3 * b + j]);
  });
  initial.dispose();
  geometry.setAttribute(
    "color",
    new T.BufferAttribute(rgb.subarray(0, geometry.attributes.position.count * 3), 3),
  );
  return geometry;
}
function surface(scene: Section, key: "L" | "S", cut: { value: number }) {
  const geometry = ribosomeEnvelope(key);
  const paint = tissue(0xffffff, "edge", 0.51, 0.34, 0.1);
  const base = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "ribosome-window";
  paint.onBeforeCompile = (s, r) => {
    base(s, r);
    s.uniforms.openRibosome = cut;
    s.vertexShader =
      "varying vec3 rib;\n" +
      s.vertexShader.replace(
        "#include <project_vertex>",
        "#include <project_vertex>\n rib=(modelMatrix*vec4(transformed,1.)).xyz;",
      );
    s.fragmentShader =
      "varying vec3 rib;uniform float openRibosome;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `
      #include <color_fragment>
      vec2 rel=rib.xy/vec2(92.,131.);
      float qR=dot(rel,rel);
      float edgeR=165.-203.*openRibosome+115.*qR*qR-rib.z;
      if(edgeR<0.) discard;
      diffuseColor.rgb*=(gl_FrontFacing?1.:.51)*(.56+.44*smoothstep(-32.,28.,rib.z));
      diffuseColor.rgb+=vec3(.49,.28,.12)*(1.-smoothstep(0.,2.,edgeR));
    `,
      );
  };
  const shell = scene.add(key === "L" ? "large" : "small", new T.Mesh(geometry, paint));
  const hit = shell.raycast.bind(shell);
  shell.raycast = (ray, results) => {
    const hits: T.Intersection[] = [];
    hit(ray, hits);
    for (const h of hits) {
      const { x, y, z } = h.point;
      if (z <= ribosomeDepth(x, y, cut.value)) results.push(h);
    }
  };
  return shell;
}

// Ball and link instancing keeps changes local to a single frame. A
// connection has both a tangible surface and an independent hit target.
function links(scene: Section, key: string, color: number, count: number, radius: number) {
  const mesh = scene.add(
    key,
    new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 10), spot(color, 0.07), count),
  );
  const o = new T.Object3D(),
    axis = v3(0, 1, 0),
    d = v3();
  let i = 0;
  return {
    between(a: T.Vector3, b: T.Vector3, r = radius) {
      d.subVectors(b, a);
      if (d.lengthSq() < 0.0001 || r <= 0.004) return;
      o.position.lerpVectors(a, b, 0.5);
      o.scale.set(r, d.length(), r);
      o.quaternion.setFromUnitVectors(axis, d.normalize());
      o.updateMatrix();
      mesh.setMatrixAt(i++, o.matrix);
    },
    end() {
      mesh.count = i;
      mesh.instanceMatrix.needsUpdate = true;
      mesh.boundingSphere = null;
      i = 0;
    },
  };
}

function carrier(scene: Section, key: "carrier" | "donor") {
  const incoming = key === "carrier";
  const n = poses[0][key].length / 6;
  const backbone = links(scene, key, incoming ? 0x0c9f8a : 0x5876de, 2 * n, 1.35);
  const base = links(scene, key, incoming ? 0x7ce2ba : 0x9aabff, n, 1.09);
  const nodes = scatter(scene, key, smallBall(), spot(incoming ? 0x59f9d2 : 0x9cbeff, 0.14), n * 2);
  const p = v3(),
    sugar = v3(),
    old = v3(),
    tip = v3();
  return ({ start, end, u }: ReturnType<typeof ribosomePose>) => {
    const a = start[key],
      b = end[key];
    for (let j = 0; j < n; j++) {
      const at = (k: number) => 0.1 * (a[j * 6 + k] + (b[j * 6 + k] - a[j * 6 + k]) * u);
      p.set(at(0), at(1), at(2));
      sugar.set(at(3), at(4), at(5));
      if (j) backbone.between(old, p);
      nodes.put(p.x, p.y, p.z, 1.91);
      nodes.put(sugar.x, sugar.y, sugar.z, 1.44);
      base.between(p, sugar);
      old.copy(p);
    }
    // Missing terminal residues in the A-site models are bridged with
    // a smooth, visibly simplified end. It is not an atomic fit.
    tip.copy(sugar);
    if (incoming) {
      tip.x += 4;
      tip.y += 13.7;
      tip.z += 8;
    } else tip.add(v3(0, 1.9, 4));
    backbone.between(sugar, tip, 1.64);
    base.end();
    nodes.end();
    backbone.end();
    return tip;
  };
}

function message(scene: Section) {
  const backbone = links(scene, "message", 0xdc8178, 38, 1.45);
  const sugars = scatter(scene, "message", new T.SphereGeometry(1, 10, 7), spot(0xc26062, 0.12), 36);
  const bases = [0xf27f6a, 0xffcd7b, 0xa35270].map((c) =>
    scatter(scene, "message", smallBall(), spot(c, 0.13), 28),
  );
  const a = v3(),
    b = v3();
  return ({ move }: ReturnType<typeof ribosomePose>) => {
    for (let j = -15; j < 15; j++) {
      const x = 7.55 * j - 10 + 22.2 * move;
      b.set(x, -49.4 + 0.075 * x + 1.4 * sin(x * 0.072) - 0.00135 * x * x, 3 - 9 * sin(0.035 * x));
      b.y += 0.54 * sin(j * 2.25);
      sugars.put(b.x, b.y, b.z, 2.68, 2.3, 2.28, 0.37 * j);
      if (j > -15) backbone.between(a, b);
      const q = j >= -1 && j <= 1 ? 1 : j >= 2 && j <= 4 ? 2 : 0;
      bases[q].put(
        b.x,
        b.y + 3.91,
        b.z,
        2.18,
        4.17,
        1.21,
        -0.13 + 0.38 * sin(0.11 * x),
        0.17 + 0.63 * cos(1.75 * j),
      );
      a.copy(b);
    }
    sugars.end();
    backbone.end();
    bases.forEach((r) => r.end());
  };
}

function growingChain(scene: Section) {
  const residues = scatter(scene, "chain", new T.SphereGeometry(1, 19, 14), spot(0xf38666, 0.25), 33);
  const linksTo = links(scene, "chain", 0xffcc89, 42, 1.02);
  const groups = scatter(scene, "chain", smallBall(), spot(0xffac8e, 0.28), 60);
  const joining = links(scene, "amino", 0xffc055, 3, 1.6);
  const unit = scene.add("amino", new T.Mesh(new T.SphereGeometry(4.88, 32, 21), spot(0xffc038, 0.46)));
  const group = scene.add("amino", new T.Mesh(new T.SphereGeometry(2.66, 20, 12), spot(0xffe793, 0.38)));
  const joint = v3(),
    prev = v3(),
    p = v3();
  return ({ link }: ReturnType<typeof ribosomePose>, incoming: T.Vector3, leaving: T.Vector3) => {
    const end = unit.position.copy(incoming).add(v3(-0.2, 4, 4.15));
    group.position.copy(end).add(v3(-2.8, 2.15, 3.1));
    joining.between(incoming, end);
    joint.lerpVectors(leaving.clone().add(v3(0, 7.4, 3.6)), end.clone().add(v3(4.8, 9.6, 0)), link);
    joining.between(end, joint, 1.32 * smooth(0.18, 0.77, link));
    linksTo.between(leaving, joint, 1.54 * (1 - smooth(0.48, 0.88, link)));
    for (let j = 0; j < 15; j++) {
      const weight = smooth(0, 8, j);
      p.set(4 + 5 * sin(0.91 * j) + 0.32 * j, 55.1 + 5.37 * j, 8 + 5 * cos(0.91 * j));
      p.lerp(joint.clone().add(v3(4 * sin(j * 0.74), 5.39 * j, 2.5 * sin(0.94 * j))), 1 - weight);
      if (j) linksTo.between(prev, p);
      residues.put(p.x, p.y, p.z, 2.51);
      const side = 0.98 + 2.23 * j;
      const branch = p.clone().add(v3(3.87 * cos(side), 0.47 * sin(3 * j), 3.87 * sin(side)));
      linksTo.between(p, branch, 0.89);
      residues.put(branch.x, branch.y, branch.z, 1.68 + 0.61 * noise(j));
      groups.put(p.x - 2.02 * cos(side), p.y + 0.41, p.z - 1.9 * sin(side), 1.14);
      if (j % 3)
        groups.put(branch.x + cos(side + 0.84), branch.y + 1.7, branch.z + 1.73 * sin(side + 0.84), 1.25);
      prev.copy(p);
    }
    groups.end();
    residues.end();
    linksTo.end();
    joining.end();
    return end;
  };
}

export function ribosomeScene(): InteriorScene {
  const scene = diorama(),
    cut = { value: 1 };
  surface(scene, "L", cut);
  const small = surface(scene, "S", cut);
  const incoming = carrier(scene, "carrier"),
    leaving = carrier(scene, "donor");
  const code = message(scene),
    chain = growingChain(scene);
  const follow = v3();
  return {
    group: scene.group,
    pick: scene.pick,
    dispose: scene.dispose,
    follow,
    update(_f, _dt, _breath, target, opening, t = 0.38) {
      const pose = ribosomePose(t);
      cut.value = opening;
      small.position.lerpVectors(pose.start.offset, pose.end.offset, pose.u);
      small.quaternion.slerpQuaternions(pose.start.motion, pose.end.motion, pose.u);
      code(pose);
      follow.copy(chain(pose, incoming(pose), leaving(pose)));
      scene.focus(target);
    },
  };
}

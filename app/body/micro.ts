import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Frame } from "./model";

// Enlarged cutaway. Distances, cell spacing and particle counts are for
// legibility. The frame supplies ventilation, O2 transfer, flow and use.
const pi = Math.PI;
const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
function curve(points: T.Vector3[]) {
  return new T.CatmullRomCurve3(points, false, "centripetal");
}

// Irregular air pockets share a fine vascular web. The web and the exposed
// sheets sample the same surface so both move together through inspiration.
function pocket(t: number, a: number, r: number, seed: number) {
  const x = Math.cos(t) * Math.sin(a),
    y = Math.sin(t) * Math.sin(a),
    z = Math.cos(a);
  const bump =
    0.045 * Math.sin(6 * x - 1.4 * y + seed) * Math.cos(5 * z + y) +
    0.051 * Math.sin(3 * y + 4 * z + seed) +
    0.027 * Math.sin(8 * y + 1.3 * x) * Math.sin(7 * z + 0.6 * seed);
  const radius = r * (1 + bump);
  return point(x * radius * (1 + 0.03 * y), y * radius * (0.96 + 0.035 * z), z * radius);
}
export function pocketGeometry(r: number, seed: number, cut = 0) {
  const g = new T.SphereGeometry(r, 104, 68, 0, pi * 2, cut, pi - cut);
  const pos = g.getAttribute("position"),
    uv = g.getAttribute("uv");
  for (let j = 0; j < pos.count; j++) {
    const t = pi * 2 * uv.getX(j),
      a = pi - uv.getY(j) * (pi - cut);
    const p = pocket(t, a, r, seed);
    pos.setXYZ(j, p.x, p.y, p.z);
  }
  g.computeVertexNormals();
  return g;
}
export function web(r: number, seed: number, cut = 0) {
  const pieces: T.BufferGeometry[] = [];
  // Stagger junctions. Bias the web toward the exposed half.
  const count = seed === 0 ? 25 : 18;
  const rows = seed === 0 ? 10 : 9;
  const d = (2 * pi) / count;
  function path(i: number, j: number) {
    const t = d * (i + (j % 2) * 0.47 + 0.21 * Math.sin(i * d * 6 + j * 7 + seed));
    const a = cut + 0.06 + ((j + 0.28 * Math.cos(t * 7 + seed + j * 13)) * (2.53 - cut)) / rows;
    return [t, a];
  }
  function add(a: number[], b: number[], w: number) {
    const line = Array.from({ length: 7 }, (_, k) => {
      const u = k / 6;
      const wave = Math.sin(u * pi) * 0.032;
      return pocket(
        T.MathUtils.lerp(a[0], b[0], u) + wave * Math.cos(seed + 9 * b[0]),
        T.MathUtils.lerp(a[1], b[1], u) + wave * Math.sin(seed + 12 * a[1] + 3 * a[0]),
        r + w * 0.26,
        seed,
      );
    });
    pieces.push(new T.TubeGeometry(curve(line), 7, w, 5));
  }
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < count; i++) {
      const a = path(i, j),
        n = Math.sin(i * 22 + j * 78 + seed);
      const w = r * (0.011 + 0.003 * n);
      if (n < 0.9) add(a, path(i + 1, j), w);
      if (n > -0.8) add(a, path(i, j + 1), w * 0.96);
    }
  const result = mergeGeometries(pieces);
  pieces.forEach((g) => g.dispose());
  return result;
}
// A cell represents a moving sample of blood. Cyan pairs show its oxygen
// content on a common scale. The tint describes how full the carriers are.
// Cell number and cell shape do not follow a hemoglobin result.
export function bloodLoad(f: Frame, muscle: boolean, t: number) {
  const u = T.MathUtils.smoothstep(t, 0.22, 0.78);
  // Enter the capillary at the same current arterial sample as Exchange.
  // Deliver separately compares the volume-weighted interval samples.
  const content = muscle
    ? T.MathUtils.lerp(f.content, f.muscleOutlet, u)
    : T.MathUtils.lerp(f.venousContent, f.content, u);
  return {
    content,
    tint: T.MathUtils.clamp(content / f.capacity, 0, 1),
    pairs: Math.min(5, Math.round((4 * content) / 201)),
  };
}
export function cellGeometry() {
  const path: T.Vector2[] = [];
  for (let j = 0; j <= 40; j++) {
    const t = (pi * j) / 40,
      s = Math.sin(t);
    path.push(new T.Vector2(0.48 * s, 0.48 * Math.cos(t) * (0.24 + 0.72 * s * s)));
  }
  return new T.LatheGeometry(path, 48);
}

function tissue(color: number, rough: number, kind: number) {
  const m = new T.MeshStandardMaterial({ color, roughness: rough, side: T.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 local;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n local=position;");
    shader.fragmentShader =
      `varying vec3 local;
  float noisehash3(vec3 p){
    vec3 a=fract(p*.1031);
    a+=dot(a,a.yxz+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float fleck(vec3 x){
    vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(noisehash3(p),noisehash3(p+vec3(1,0,0)),f.x),mix(noisehash3(p+vec3(0,1,0)),noisehash3(p+vec3(1,1,0)),f.x),f.y),
    mix(mix(noisehash3(p+vec3(0,0,1)),noisehash3(p+vec3(1,0,1)),f.x),mix(noisehash3(p+vec3(0,1,1)),noisehash3(p+1.),f.x),f.y),f.z);
  }\n` +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
 #include <color_fragment>
 vec3 q=local;
 float grain=fract(sin(dot(floor(q*95.),vec3(45.213,35.771,8.91)))*4157.215);
 float mottle=sin(12.*q.y+cos(8.*q.z))*sin(q.x*19.+sin(7.*q.y));
 float bands=sin(q.x*36.+sin(4.*q.z)+.2*mottle);
 float fibres=sin(50.*q.y+28.*q.z+sin(q.x*2.));

    float seed=fleck(3.*q);
    float flecks=fleck(19.*q+seed);
    float pits=sin(27.*q.x+1.2*seed+sin(8.*q.y)+1.8*flecks)*sin(q.y*32.+q.z*21.+seed*4.);
    float veinMask=1.-smoothstep(.015,.084,abs(fleck(q*2.6+.26*flecks)-.49));
    diffuseColor.rgb*=.80+.15*grain+.14*mottle+.31*seed+.09*pits;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.32,.052,.037),.12*veinMask);
  ${kind === 1 ? "diffuseColor.rgb*=.94+.12*bands+.17*fibres;" : kind === 2 ? "diffuseColor.rgb*=mix(.48,1.23,smoothstep(-2.,1.2,q.z));" : ""}
 `,
      );
  };
  m.customProgramCacheKey = () => "tissue-" + kind;
  return m;
}
export function micro(muscle: boolean) {
  const group = new T.Group(),
    subject = new T.Group();
  group.add(subject);
  const key = new T.DirectionalLight(0xffe1cd, 2.55);
  key.position.set(-4, 7, 5);
  const rim = new T.DirectionalLight(0x9edfff, 3.3);
  rim.position.set(3, 4, -6);
  const fill = new T.DirectionalLight(0xff9180, 1.35);
  fill.position.set(4, -3, 3);
  group.add(key, rim, fill, new T.HemisphereLight(0xffeee1, 0x65253c, 1.3));
  let part = "tissue";
  function mesh(g: T.BufferGeometry, m: T.Material, parent = subject) {
    const obj = new T.Mesh(g, m);
    obj.name = part;
    parent.add(obj);
    return obj;
  }
  const membrane = tissue(0xbc6c64, 0.5, 0);
  const alveoli = new T.Group();
  if (!muscle) {
    subject.add(alveoli);
    // A cut-open air sac and the cluster behind it. The opening faces +Z.
    const cut = 0.98;
    const lining = tissue(0xc56a60, 0.41, 2);
    mesh(pocketGeometry(2.08, 0, cut), lining, alveoli);
    const lip = curve(Array.from({ length: 129 }, (_, i) => pocket((pi * 2 * i) / 128, cut, 2.08, 0)));
    mesh(new T.TubeGeometry(lip, 160, 0.068, 14, true), tissue(0xffbd99, 0.41, 0), alveoli);
    const network = tissue(0x992b3b, 0.37, 0);
    mesh(web(2.08, 0, cut), network, alveoli).name = "vessel";
    const sats = [
      [-1.99, 0.21, -1.5, 1.28],
      [-1.12, 1.67, -1.47, 1.27],
      [1.27, 1.57, -1.51, 1.18],
      [2.17, 0.33, -1.34, 1.31],
      [-2.44, -0.85, -2.45, 1.04],
      [0.26, 2.08, -2.56, 1.15],
      [2.77, -0.63, -2.13, 1.1],
      [-2.43, 1.43, -2.65, 0.92],
    ];
    sats.forEach(([x, y, z, r], i) => {
      const neighbor = new T.Group();
      neighbor.position.set(x * 1.02, y, z - 0.75);
      // Keep the neighboring capillary mesh outside this open air space.
      neighbor.position.setLength(Math.max(2.32 + r, neighbor.position.length()));
      neighbor.rotation.z = i * 0.58;
      alveoli.add(neighbor);
      mesh(pocketGeometry(r, i + 1), membrane, neighbor);
      mesh(web(r, i + 1), network, neighbor).name = "vessel";
    });
    alveoli.position.set(-0.08, 0.87, 0.09);
  } else {
    // Bundles and fine parallel fibres, with separated ends exposing the cross section.
    const strand = tissue(0xaf4039, 0.56, 1),
      section = tissue(0xf29371, 0.6, 1),
      seam = tissue(0xe79176, 0.52, 1);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        const y = -0.98 - j * 0.92 - i * 0.055,
          z = (i - 1.7) * 0.83;
        const line = curve([
          point(-4.6, y - 0.75, z - 0.68),
          point(-2, y - 0.28, z - 0.3),
          point(1.9, y + 0.24, z + 0.18),
          point(3.3 + 0.23 * Math.sin(j * 7 + i), y + 0.4, z + 0.48),
        ]);
        const r = 0.43;
        mesh(new T.TubeGeometry(line, 65, r, 30), strand);
        const end = line.getPoint(1),
          axis = line.getTangent(1);
        const cap = mesh(new T.CircleGeometry(r, 36), section);
        cap.position.copy(end);
        cap.quaternion.setFromUnitVectors(point(0, 0, 1), axis);
        for (let k = 0; k < 9; k++) {
          const a = (2 * pi * k) / 9;
          const filament = mesh(new T.TubeGeometry(line, 40, 0.018, 5), seam);
          filament.position.set(-0.1 * Math.cos(a), r * Math.cos(a), r * Math.sin(a));
        }
      }
  }
  part = "vessel";
  const height = muscle ? 0.83 : -1.77;
  const channel = curve([
    point(-4.65, height + 0.58, -0.75),
    point(-3, height + 0.12, -0.23),
    point(-1, height - 0.16, 0.33),
    point(1, height + 0.04, 0.44),
    point(3.2, height + 0.22, 0.02),
    point(4.65, height - 0.19, -0.68),
  ]);
  const shell = new T.TubeGeometry(channel, 126, 0.68, 52);
  // Cut the front wall away along the length so the cells stay in view.
  const g = shell.toNonIndexed(),
    pos = g.getAttribute("position"),
    normal = g.getAttribute("normal");
  const idx: number[] = [];
  for (let j = 0; j < pos.count; j += 3) if (normal.getZ(j) < 0.21) idx.push(j, j + 1, j + 2);
  g.setIndex(idx);
  shell.dispose();
  mesh(g, tissue(0x7e293b, 0.36, 0));
  const edge = tissue(0xf28f77, 0.38, 0);
  for (const side of [-1, 1]) {
    const lip = curve(
      Array.from({ length: 54 }, (_, i) => {
        const t = i / 53;
        const tangent = channel.getTangent(t),
          dir = point(-tangent.y, tangent.x, 0).normalize();
        return channel
          .getPoint(t)
          .addScaledVector(dir, 0.667 * side)
          .add(point(0, 0, 0.135));
      }),
    );
    mesh(new T.TubeGeometry(lip, 90, 0.06, 12), edge);
  }
  const glass = new T.MeshPhongMaterial({
    color: 0xf49186,
    transparent: true,
    opacity: 0.105,
    depthWrite: false,
    shininess: 48,
  });
  mesh(new T.TubeGeometry(channel, 104, 0.69, 44), glass).name = "";
  part = "cells";
  const cell = cellGeometry(),
    low = new T.Color(0x84102c),
    high = new T.Color(0xed3325);
  const cells = Array.from({ length: 9 }, () =>
    mesh(cell, new T.MeshStandardMaterial({ roughness: 0.34, side: T.DoubleSide })),
  );
  const globes = new T.SphereGeometry(0.066, 14, 10);
  const gas = new T.MeshBasicMaterial({ color: 0xa3ffff });
  const pairs = new T.InstancedMesh(globes, gas, 180);
  pairs.frustumCulled = false;
  pairs.name = "oxygen";
  const amber = new T.MeshBasicMaterial({ color: 0xffbb5c });
  const carbon = new T.InstancedMesh(globes, amber, 84);
  carbon.frustumCulled = false;
  carbon.count = 0;
  carbon.name = "carbon";
  subject.add(carbon);
  subject.add(pairs);
  const halo = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=24.;}`,
    fragmentShader: `void main(){float a=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(.08,.8,1.,a*a*.93);}`,
  });
  const centres = new T.BufferAttribute(new Float32Array(90 * 3), 3);
  const glow = new T.Points(new T.BufferGeometry().setAttribute("position", centres), halo);
  glow.frustumCulled = false;
  glow.name = "oxygen";
  subject.add(glow);
  const cursor = new T.Object3D();
  let n = 0,
    time = 0,
    travel = 0;
  function molecule(p: T.Vector3, index: number, k: number) {
    centres.setXYZ(n, p.x, p.y, p.z);
    for (const sign of [-1, 1]) {
      cursor.position
        .copy(p)
        .addScaledVector(
          point(Math.cos(index * 7 + time * 2), Math.sin(index * 7 + time * 2), 0),
          0.054 * sign * k,
        );
      cursor.scale.setScalar(k);
      cursor.updateMatrix();
      pairs.setMatrixAt(n * 2 + (sign + 1) / 2, cursor.matrix);
    }
    n++;
  }
  let previousTarget = "";
  const objects: T.Mesh[] = [];
  const materials = new Map<T.Material, { key: string; alpha: number }>();
  subject.traverse((obj) => {
    if (obj instanceof T.Mesh || obj instanceof T.Points) {
      if (obj instanceof T.Mesh && obj.name) objects.push(obj);
      materials.set(obj.material, { key: obj.name, alpha: obj.material.opacity });
    }
  });
  function pick(ray: T.Raycaster) {
    return ray.intersectObjects(objects, false)[0]?.object.name;
  }
  function update(f: Frame, dt: number, breath: number, target = "") {
    if (target !== previousTarget) {
      previousTarget = target;
      glow.visible = !target || target === "oxygen" || target === "cells";
      for (const [m, { key, alpha }] of materials) {
        const dim = !!target && key !== target && !(target === "cells" && key === "oxygen");
        m.opacity = alpha * (dim ? (key === "oxygen" || key === "carbon" ? 0.23 : 0.17) : 1);
        m.transparent = dim || alpha < 1 || m === halo;
        m.depthWrite = !m.transparent;
        m.needsUpdate = true;
      }
    }
    time += dt;
    n = 0;
    const use = muscle ? f.muscleUse : f.uptake;
    const rate = muscle ? f.muscleFlow : f.output;
    travel = (travel + dt * (0.061 + 0.055 * Math.sqrt(rate))) % 1;
    const active =
      target === "cells" || use === 0 ? 0 : Math.min(34, Math.round(1 + 0.68 * Math.sqrt(Math.abs(use))));
    const expansion = 1 + 0.08 * breath * Math.min(1.5, f.tidal / 650);
    alveoli.scale.setScalar(expansion);
    cells.forEach((c, i) => {
      const t = (travel + i / cells.length) % 1;
      c.position.copy(channel.getPointAt(t));
      c.scale.setScalar(Math.min(1, t * 19, (1 - t) * 19));
      c.position.y += 0.045 * Math.sin(i + time * 2);
      c.rotation.set(
        0.76 + Math.sin(time * 2 + i) * 0.3,
        0.4 * Math.cos(i + 0.8 * time),
        -0.33 + 0.11 * Math.sin(i * 1.6 + time),
      );
      const amount = bloodLoad(f, muscle, t).tint;
      (c.material as T.MeshStandardMaterial).color.copy(low).lerp(high, amount);
    });
    // Net transfers are signed. Marker counts are scaled for visibility.
    const count =
      muscle || f.clearance === 0 ? 0 : Math.min(28, Math.round(0.51 * Math.sqrt(Math.abs(f.clearance))));
    for (let i = 0; i < count; i++) {
      const t = (i * 0.75487766 + 0.42 * time) % 1;

      const a = time * 3 + 8 * i;
      const k = Math.min(1, 8 * t, 8 * (1 - t)) * (target === "carbon" ? 1.28 : 0.82);
      const x = 1.12 * Math.sin(3.564 * i + 0.84) + 0.13 * Math.sin(a + 5 * t);
      for (let j = -1; j <= 1; j++) {
        cursor.position.set(
          x + j * k * 0.105 * Math.cos(a),
          -1.72 + t * 2.93 + j * k * 0.105 * Math.sin(a),
          0.65 + 0.35 * t + 0.13 * Math.cos(i + t * 5),
        );
        cursor.scale.setScalar(k * (j === 0 ? 0.91 : 1));
        cursor.updateMatrix();
        carbon.setMatrixAt(i * 3 + j + 1, cursor.matrix);
      }
    }
    carbon.count = count * 3;
    carbon.instanceMatrix.needsUpdate = true;
    carbon.boundingSphere = null;
    for (let i = 0; i < active; i++) {
      const phase = (i * 0.618034 + time * 0.46) % 1;
      const t = use < 0 ? 1 - phase : phase;
      const x = Math.sin(i * 15.235) * 1.29;
      const y = muscle ? 1.05 - 2.9 * t : 1.28 - 3.22 * t;
      const p = point(x + 0.18 * Math.sin(i * 4 + 8 * t) + 0.15 * t, y, 0.78 + 0.3 * Math.cos(6 * t + i));
      molecule(p, i, Math.min(1, t * 9, (1 - t) * 9) * (target === "oxygen" ? 1.28 : 0.9));
    }
    // A fraction of the oxygen remains in the outgoing blood.
    cells.forEach((c, i) => {
      const t = (travel + i / cells.length) % 1;
      const count = bloodLoad(f, muscle, t).pairs;
      for (let j = 0; j < count; j++) {
        const a = i + j * ((2 * pi) / count) + time * 0.47;
        molecule(
          c.position.clone().add(point(0.255 * Math.cos(a), 0.173 * Math.sin(a), 0.32)),
          i + j,
          0.66 * c.scale.x,
        );
      }
    });
    pairs.count = 2 * n;
    pairs.instanceMatrix.needsUpdate = true;
    pairs.boundingSphere = null;
    centres.needsUpdate = true;
    glow.geometry.setDrawRange(0, n);
  }
  subject.rotation.set(0.055, muscle ? -0.24 : 0.12, muscle ? 0.04 : -0.08);
  return {
    group,
    pick,
    update,
    dispose() {
      pairs.dispose();
      carbon.dispose();
      group.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
    },
  };
}

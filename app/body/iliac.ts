import * as T from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { type InteriorScene, tissue, noise, v3, cos, sin, smooth, pi } from "./tissue";
import { cellGeometry } from "./micro";
import { iliacPaths } from "./iliacPath";

type Paths = ReturnType<typeof iliacPaths>;
const owners = ["stem", "left", "right", "ridge"];
function region(x: number, y: number) {
  return y > 3 ? 0 : Math.abs(x) < 3.35 && y > -15 && y < 2.2 ? 3 : x > -y * 0.045 ? 1 : 2;
}
const lerp = T.MathUtils.lerp;
// One smooth union gives the three channels an unbroken common lining.
// Only visit voxels close to the segments. Width here is an atlas fit,
// not an individual's measured lumen.
function lining(paths: Paths) {
  const n = 91,
    step = 1,
    half = n / 2,
    mat = new T.MeshBasicMaterial();
  const mc = new MarchingCubes(n, mat, false, false, 73000);
  const surface = mc.field;
  surface.fill(-10);
  const scratch = new Float32Array(surface.length);
  const cell = (v: number) => Math.max(0, Math.min(n - 1, Math.floor(v / step + half)));
  for (const row of paths.walls) {
    scratch.fill(-10);
    for (let i = 1; i < row.length; i++) {
      const a = row[i - 1],
        b = row[i],
        span = b.c.clone().sub(a.c),
        len = span.lengthSq();
      const width = Math.max(a.r, b.r) + 4;
      const lo = a.c.clone().min(b.c).addScalar(-width),
        hi = a.c.clone().max(b.c).addScalar(width);
      const x1 = cell(hi.x),
        y1 = cell(hi.y),
        z1 = cell(hi.z);
      for (let k = cell(lo.z); k <= z1; k++)
        for (let j = cell(lo.y); j <= y1; j++) {
          const y = (j - half) * step - a.c.y,
            z = (k - half) * step - a.c.z;
          const off = (k * n + j) * n;
          for (let l = cell(lo.x); l <= x1; l++) {
            const x = (l - half) * step - a.c.x;
            const t = Math.max(0, Math.min(1, (x * span.x + y * span.y + z * span.z) / len));
            const d = Math.sqrt((x - span.x * t) ** 2 + (y - span.y * t) ** 2 + (z - span.z * t) ** 2);
            scratch[off + l] = Math.max(scratch[off + l], lerp(a.r, b.r, t) - d);
          }
        }
    }
    for (let i = 0; i < scratch.length; i++) {
      const a = surface[i],
        b = scratch[i],
        s = 1.66;
      surface[i] = Math.max(a, b) + 0.25 * s * Math.max(0, 1 - Math.abs(a - b) / s) ** 2;
    }
  }
  for (let k = 0; k < surface.length; k++) {
    if (Math.abs(surface[k]) > 2) continue;
    const x = k % n,
      y = Math.floor(k / n) % n,
      z = Math.floor(k / (n * n));
    surface[k] +=
      0.085 * sin(0.52 * x + 0.4 * cos(y * 0.4) + 0.8 * z) + 0.057 * sin(0.43 * z + 0.5 * y + 0.8 * x);
  }
  mc.isolation = 0;
  mc.update();
  const geom = new T.BufferGeometry();
  const count = mc.geometry.drawRange.count;
  for (const key of ["position", "normal"]) {
    const values = mc.geometry.getAttribute(key).array.slice(0, 3 * count);
    geom.setAttribute(key, new T.BufferAttribute(values, 3));
  }
  mc.geometry.dispose();
  mat.dispose();
  geom.scale(step * half, step * half, step * half);
  geom.normalizeNormals();
  const pos = geom.getAttribute("position");
  const ink = new T.BufferAttribute(new Float32Array(count * 3), 3);
  const part = new T.BufferAttribute(new Float32Array(count), 1);
  const q = v3();
  for (let i = 0; i < count; i++) {
    q.fromBufferAttribute(pos, i);
    const { x, y, z } = q;
    const left = x > -y * 0.045;
    const turn = smooth(0, 12, -y);
    part.setX(i, region(x, y));
    const stripe = sin(
      2.14 * (x + turn * y * (left ? 0.52 : -0.69)) + z * 0.86 + 0.92 * sin(z * 0.23 + 0.31 * y),
    );
    const value =
      0.85 +
      0.073 * stripe +
      0.064 * cos(z * 3 + x + sin(0.31 * y)) +
      0.058 * sin(0.46 * y - 0.37 * x) +
      0.08 * (1 - smooth(0, 3, Math.abs(x)));
    ink.setXYZ(i, value, value * 0.89 + 0.068 * stripe, value * 0.89);
  }
  geom.setAttribute("color", ink);
  geom.setAttribute("sectionId", part);
  return geom;
}
// Small undulating sections through the liquid between the red cells.
// They follow the two cell paths and the same pulsatile displacement.
// Fade their edges into the blood, and only pick a visible part of a
// current. There is no separate tube or branch-specific concentration.
function plasmaCurrents(paths: Paths) {
  const geometry = new T.BufferGeometry();
  const material = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
  });
  material.forceSinglePass = true;
  const ribbons = new T.Mesh(geometry, material);
  ribbons.name = "plasma";
  ribbons.renderOrder = 2;
  const vertices: number[] = [],
    triangles: number[] = [];
  const rows = 176,
    across = 8;
  const lanes: { phase: number; speed: number; shift: number }[] = [];
  const section = paths.left.section(0);
  for (let k = 0; k < 8; k++) {
    const branch = k % 2 ? paths.left : paths.right;
    const start = pi * (Math.floor(k / 2) * 0.5 + (k % 2) * 0.22);
    const speed = 0.91 + 0.17 * noise(k + 180);
    for (let j = 0; j <= rows; j++) {
      const u = j / rows;
      const { center, up, across: axis, width } = branch.section(u, section);
      const a = start + 0.77 * sin(7.4 * u + start) + 0.64 * u;
      const height = width * (0.72 + 0.2 * sin(11 * u + k));
      lanes.push({ phase: 2 * pi * (8 * u + noise(k + 6)), speed, shift: k + u * 17 });
      for (let i = 0; i <= across; i++) {
        const v = (2 * i) / across - 1;
        const b = a + 1.19 * v;
        const r = height * (1 + 0.31 * v * sin(18 * u + k));
        const pos = center
          .clone()
          .addScaledVector(up, sin(b) * r)
          .addScaledVector(axis, cos(b) * r);
        const index = vertices.length / 3;
        vertices.push(pos.x, pos.y, pos.z);
        if (i && j) {
          const prev = index - across - 1;
          triangles.push(prev - 1, prev, index, prev - 1, index, index - 1);
        }
      }
    }
  }
  const ink = new T.BufferAttribute(new Float32Array((vertices.length / 3) * 4), 4).setUsage(
    T.DynamicDrawUsage,
  );
  geometry.setIndex(triangles);
  const position = new T.Float32BufferAttribute(vertices, 3);
  geometry.setAttribute("position", position);
  geometry.computeVertexNormals();
  const normals = geometry.getAttribute("normal");
  const toEye = v3(),
    normal = v3();
  geometry.setAttribute("color", ink);
  return {
    ribbons,
    update(eye: T.Vector3, offset: number, level: number, target: string) {
      const gain = 1 - Math.exp(-Math.max(0, level) / 3.6);
      material.opacity = Math.min(1, Math.pow(gain, 0.41) * (target === "plasma" ? 1.23 : target ? 0.19 : 1));
      let n = 0;
      for (const { phase, speed, shift } of lanes) {
        const flow = phase - 16 * pi * offset * speed;
        const bend = 0.33 * sin(flow + shift);
        for (let i = 0; i <= across; i++) {
          // Lose the silhouette at a glancing angle. Otherwise these
          // sampling surfaces look like another wall inside the vessel.
          toEye.fromBufferAttribute(position, n).sub(eye);
          const dist = toEye.length();
          const angle = Math.abs(toEye.normalize().dot(normal.fromBufferAttribute(normals, n)));
          const fade = smooth(0.015, 0.32, angle) * smooth(2, 5.8, dist) * (1 - 0.82 * smooth(13, 38, dist));
          const v = (2 * i) / across - 1,
            q = v + bend;
          const core = Math.max(0, 1 - q * q);
          const plume = 0.5 + 0.5 * cos(flow + v * (1.12 * sin(shift) + v * 1.4));
          const fringe = 0.5 + 0.5 * cos(3 * flow - 10 * q + shift);
          const alpha =
            fade * (1 - v * v) * core * Math.min(1, 0.117 + plume * plume * (0.64 + 0.57 * fringe));
          ink.setXYZW(n++, 0.003 + 0.09 * fringe * plume, 0.58 + 0.69 * gain, 0.61 + 0.29 * plume, alpha);
        }
      }
      ink.needsUpdate = true;
    },
    hit(ray: T.Raycaster, limit: number) {
      if (!ribbons.visible || material.opacity < 0.15) return false;
      return ray
        .intersectObject(ribbons, false)
        .some(
          ({ distance, face }) =>
            face &&
            distance < limit &&
            (ink.getW(face.a) + ink.getW(face.b) + ink.getW(face.c)) * material.opacity > 1.05,
        );
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
function sceneFor(returning: boolean) {
  const paths = iliacPaths(returning);
  const world = new T.Group();
  world.matrixAutoUpdate = false;
  const paint = tissue(returning ? 0x772338 : 0xa6362b, "vessel", 0.397, 1.92, 0.058);
  paint.vertexColors = true;
  paint.transparent = true;
  const focus = { value: -1 },
    work = { value: 0 };
  const bake = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "iliac";
  paint.onBeforeCompile = (shader, renderer) => {
    bake.call(paint, shader, renderer);
    shader.uniforms.marked = focus;
    shader.uniforms.expansion = work;
    shader.vertexShader =
      "attribute float sectionId; varying float site; uniform float marked; uniform float expansion;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `
    #include <begin_vertex>
    transformed+=normal*expansion;
    // Match before interpolation, so neighbouring IDs cannot light up a third site.
    site=1.-step(.5,abs(sectionId-marked));`,
      );
    shader.fragmentShader =
      "varying float site;uniform float marked;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    float matchHere=smoothstep(.04,.95,site);
    if(marked>-.5) {
      diffuseColor.rgb*=.81+.4*matchHere;
      diffuseColor.a=mix(.18,1.,matchHere);
      totalEmissiveRadiance+=vec3(.105,.022,.005)*matchHere;
    }
    #include <roughnessmap_fragment>`,
      );
  };
  const wall = new T.Mesh(lining(paths), paint);
  wall.name = "wall";
  wall.renderOrder = 0;
  world.add(wall);
  const face = tissue(returning ? 0x9f1521 : 0xd3231d, "vessel", 0.36, 2.2, 0.024);
  const blood = new T.InstancedMesh(cellGeometry(), face, 152);
  blood.name = "blood";
  blood.renderOrder = 1;
  blood.frustumCulled = false;
  blood.instanceMatrix.setUsage(T.DynamicDrawUsage);
  world.add(blood);
  const dot = new T.Object3D(),
    at = paths.left.section(0);
  const tint = new T.Color();
  const bank = Array.from({ length: blood.count }, (_, i) => {
    const sign = i % 2;
    const d = sign ? paths.left : paths.right;
    const theta = noise(i + 1) * pi * 2;
    const amount = 0.34 + 0.65 * Math.sqrt(noise(i + 150));
    const size = 0.88 + 0.63 * noise(i + 399);
    blood.setColorAt(
      i,
      tint.setRGB(0.78 + 0.21 * noise(i + 344), 0.69 + 0.32 * noise(i + 427), 0.75 + 0.2 * noise(i + 589)),
    );
    return {
      d,
      theta,
      amount,
      size,
      slot: ((i >> 1) + noise(11 * i + 29)) / (blood.count / 2),
      speed: 0.82 + 0.34 * noise(i + 31),
    };
  });
  let plasma: ReturnType<typeof plasmaCurrents> | undefined;
  function update(t: number, side: "left" | "right", target: string, drive: number, insulin?: number) {
    const { frame, eye } = paths[side].seat(t);
    world.matrix.copy(frame);
    world.matrixWorldNeedsUpdate = true;
    focus.value = target === "blood" || target === "plasma" ? 4 : owners.indexOf(target);
    const wave = 2 * pi * (returning ? 4 : 6) * t;
    work.value = (returning ? 0.06 : 0.21) * drive * (0.5 + 0.5 * sin(wave)) ** 3;
    const offset =
      (returning ? -1 : 1) * (1.04 + 0.61 * drive) * (t + sin(wave) * (returning ? 0.002 : 0.005));
    if (insulin !== undefined) {
      if (!plasma) {
        plasma = plasmaCurrents(paths);
        world.add(plasma.ribbons);
      }
      plasma.ribbons.visible = true;
      plasma.update(eye, offset, insulin, target);
    } else if (plasma) plasma.ribbons.visible = false;
    const faded = !!target && target !== "blood";
    face.transparent = faded;
    face.opacity = faded ? 0.19 : 1;
    face.depthWrite = !faded;
    for (const [i, item] of bank.entries()) {
      const { d, theta, amount, size, slot, speed } = item;
      const u = (slot + offset * speed + 2) % 1;
      const section = d.section(u, at);
      const phi = theta + 0.37 * sin(u * 3.32 + theta);
      const radius = section.width * amount;
      dot.position
        .copy(section.center)
        .addScaledVector(section.across, radius * cos(phi))
        .addScaledVector(section.up, radius * sin(phi));
      const a = smooth(1.8, 5.9, dot.position.distanceTo(eye));
      dot.rotation.set(0.96 * theta + 7 * u, phi - 0.72 * cos(14 * u + i), phi + u * 7);
      dot.scale.setScalar(size * Math.max(0.0001, a));
      dot.updateMatrix();
      blood.setMatrixAt(i, dot.matrix);
    }
    blood.instanceMatrix.needsUpdate = true;
  }
  function pick(ray: T.Raycaster) {
    const wallHit = ray.intersectObject(wall, false)[0];
    const cell = ray.intersectObject(blood, false)[0];
    if (plasma?.hit(ray, Math.min(wallHit?.distance ?? Infinity, cell?.distance ?? Infinity)))
      return "plasma";
    if (cell && (!wallHit || cell.distance < wallHit.distance)) return "blood";
    if (wallHit && wallHit.face) {
      const q = wall.worldToLocal(wallHit.point);
      return owners[region(q.x, q.y)];
    }
  }
  return {
    world,
    update,
    pick,
    dispose() {
      plasma?.dispose();
      wall.geometry.dispose();
      paint.dispose();
      blood.dispose();
      blood.geometry.dispose();
      face.dispose();
    },
  };
}
export function iliacScene(): InteriorScene {
  const group = new T.Group();
  const light = new T.PointLight(0xffd0aa, 81, 30, 1.53);
  light.position.set(-1, 1.25, 0);
  const far = new T.PointLight(0xff9d79, 48, 29, 1.55);
  far.position.set(2.3, 1.22, -14);
  const ambient = new T.HemisphereLight(0xffdad1, 0xaa3843, 0.82);
  const ink = new T.Mesh(
    new T.SphereGeometry(97, 24, 13),
    new T.MeshBasicMaterial({ color: 0x350811, side: T.BackSide }),
  );
  group.add(light, far, ambient, ink);
  const versions = new Map<boolean, ReturnType<typeof sceneFor>>();
  let scene: ReturnType<typeof sceneFor> | undefined;
  return {
    group,
    update(f, _, __, target, ___, t = 0, _held, d) {
      const view = d?.iliac;
      if (!view) return;
      const key = view.vein;
      if (scene) scene.world.visible = false;
      scene = versions.get(key);
      if (!scene) {
        scene = sceneFor(key);
        versions.set(key, scene);
        group.add(scene.world);
      }
      scene.world.visible = true;
      const drive = Math.min(1, Math.sqrt(Math.max(0, f.muscleFlow) / 12));
      scene.update(t, view.side, target, drive, view.insulin ? f.insulin : undefined);
    },
    pick: (ray) => scene?.pick(ray),
    dispose() {
      for (const item of versions.values()) item.dispose();
      ink.geometry.dispose();
      ink.material.dispose();
    },
  };
}

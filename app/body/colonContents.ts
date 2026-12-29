import * as T from "three";
import { type diorama, v3, sheet, noise, tissue, sat, smooth, sin, cos, pi } from "./tissue";
import { strandLimit } from "./colonStudy";
import type { colonWall } from "./colonWall";

type Wall = ReturnType<typeof colonWall>["passage"];
type Stage = ReturnType<typeof diorama>;
type Sheet = ReturnType<typeof sheet>;

// This is the wet surface of the tracked parcel. The simulation does
// not resolve its free and bound water separately. Its drawn depth
// follows the residual fraction of the original carrier.
export function poolDepth(water: number, arrived: number) {
  return 0.96 * Math.pow(sat(water / Math.max(0.002, arrived)), 0.76);
}

// Distance down from the centre in local wall radii. Both the free
// surface and the film on the lining sample this same travelling wave.
export function waterLine(s: number, h: number, depth: number, t: number) {
  if (h <= 0 || h >= 1 || depth <= 0.002) return 1.04;
  const swell = sin(s * 105 + 0.62 * sin(29 * h - t) - 1.14 * t);
  const taper = Math.pow(1 - Math.pow(2 * h - 1, 6), 0.68);
  return 1.04 - (depth + 0.066) * taper * (1 + 0.025 * swell + 0.023 * sin(24 * h - 1.4 * t));
}
// Small caps form directly on the moving wet surface. The activity
// comes from fibre use in the later assay. Sizes, sites, lifetimes
// and numbers are illustrative, not a volume or a gas measurement.
function surfaceBubbles(d: Stage, pool: Sheet) {
  const count = 106;
  const film = new T.MeshStandardMaterial({
    color: 0xe6aa56,
    transparent: true,
    depthWrite: false,
    roughness: 0.16,
  });
  film.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec3 E=normalize(vViewPosition);
      float rim=pow(1.-clamp(dot(E,normal),0.,1.),1.6);
      vec3 R=reflect(-E,normal);
      float glint=pow(max(0.,dot(R,normalize(vec3(-.4,.61,.43)))),13.);
      float crescent=pow(max(0.,1.-abs(R.y+.54)),16.);
      outgoingLight=.26*outgoingLight + vec3(.11,.047,.012) + vec3(1.,.85,.57)*(rim+.5*crescent+1.55*glint);
      diffuseColor.a*=min(1.,.19+.92*rim+.62*crescent+.97*glint);
      #include <opaque_fragment>
    `,
    );
  };
  const cap = new T.SphereGeometry(1, 18, 10, 0, 2 * pi, 0, 1.76);
  const mesh = d.add("gas", new T.InstancedMesh(cap, film, count));
  mesh.renderOrder = 4;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.visible = false;
  const tr = new T.Object3D(),
    normal = v3(),
    up = v3(0, 1, 0);
  function form(t: number, rate: number, selected: boolean) {
    const activity = sat(rate * 1.85);
    mesh.count = 0;
    mesh.visible = activity > 0;
    if (!mesh.visible) return;
    film.emissive.setHex(selected ? 0xc98931 : 0x070402);
    for (let i = 0; i < count * activity; i++) {
      const age = (noise(361 + i * 1.07) + t * (0.14 + 0.15 * noise(81 + i))) % 1;
      // Stay just above the surface. Many small caps gather at the
      // waterline, a few in the middle of the still-submerged folds.
      const row = Math.round(pool.rows * (0.072 + 0.865 * noise(217 + Math.floor(i / 3))) + 2 * cos(i * 4.4));
      const col = Math.round(pool.columns * (0.539 + (i % 7 < 5 ? 0.147 : 0.414) * noise(63 + i * 2.311)));
      const index = row * (pool.columns + 1) + col;
      tr.position.fromBufferAttribute(pool.points, index);
      normal.fromBufferAttribute(pool.points, row * (pool.columns + 1) + pool.columns - col);
      normal.subVectors(tr.position, normal).normalize();
      tr.quaternion.setFromUnitVectors(up, normal);
      const s =
        (0.22 + 0.83 * noise(i * 3.11 + 47)) *
        Math.sqrt(activity) *
        smooth(0.01, 0.56, age) *
        smooth(1, 0.863, age);
      if (s < 0.052) continue;
      tr.scale.set(s, (0.44 + 0.43 * age) * s, s);
      tr.position.addScaledVector(normal, -0.05 * s);
      tr.updateMatrix();
      mesh.setMatrixAt(mesh.count++, tr.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.boundingSphere = null;
  }
  return { mesh, form };
}

export function colonPool(d: Stage, wall: Wall, rows: number) {
  const cols = 72;
  const pool = sheet(rows, cols);
  const gas = surfaceBubbles(d, pool);
  // A thin reflective surface over the submerged fibres. The free surface
  // is the upper half of this swept volume. Let folds remain visible below.
  const gloss = tissue(0xb4894a, "fluid", 0.214, 1.54, 0.033);
  gloss.vertexColors = true;
  gloss.transparent = true;
  gloss.depthWrite = false;
  gloss.forceSinglePass = true;
  const drift = { value: 0 },
    depth = { value: 0 };
  const compile = gloss.onBeforeCompile;
  gloss.customProgramCacheKey = () => "bowel-pool";
  gloss.onBeforeCompile = (shader, renderer) => {
    compile.call(gloss, shader, renderer);
    shader.uniforms.drift = drift;
    shader.uniforms.poolDepth = depth;
    shader.fragmentShader =
      "uniform float drift,poolDepth;\n" +
      shader.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
        float along=surfaceUV.x;
        float across=cos(surfaceUV.y*6.283185);
        float top=smoothstep(.5,.535,surfaceUV.y);
        float curl=6.*across+along*49.+medium*3.-1.09*drift;
        float ripples=sin(194.*along+.86*cos(curl)-drift*2.1);
        float ring=sin(56.*across+3.*sin(curl)+1.22*drift);
        bumpHeight+=top*(.69*ripples+.29*ring);
        #include <roughnessmap_fragment>
      `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
        vec3 eye=normalize(vViewPosition);
        vec3 ray=reflect(-eye,normal);
        float graze=pow(1.-abs(dot(normal,eye)),2.4);
        float lights=pow(max(0.,dot(ray,normalize(vec3(.22,.46,-.72)))),38.);
        lights*=.48+.52*smoothstep(.31,.67,medium+.24*ripples+.09*ring);
        float broad=pow(max(0.,dot(ray,normalize(vec3(-.81,.41,.12)))),5.);
        float rim=smoothstep(.72,.997,abs(across));
        float nearEye=1.-smoothstep(14.,62.,length(vViewPosition));
        vec3 liquid=vec3(.053,.143,.112)*(.36+.36*graze+.19*broad)+vec3(.22,.108,.021)*medium;
        outgoingLight=mix(outgoingLight,liquid,.43*top+.14);
        outgoingLight+=top*nearEye*(.053*rim+.068*graze+.08*broad+1.17*lights)*vec3(1.,.96,.85);
        outgoingLight*=.29+.71*nearEye;
        outgoingLight/=1.+.45*outgoingLight;
        diffuseColor.a*=(.24+.76*smoothstep(.065,.705,poolDepth))*min(.9,.091+top*(.17+.098*graze+.45*nearEye*lights+.13*rim+.08*broad));
        #include <opaque_fragment>
      `,
        );
  };
  const mesh = d.add("fluid", new T.Mesh(pool.g, gloss));
  mesh.visible = false;
  mesh.renderOrder = 2;
  const p = v3();
  function fill(i: number, s: number, amount: number, nx: number, ny: number, t: number, inside: boolean) {
    // A shallow meniscus bows up the wall. Close the low surface against
    // the same local wall profile instead of placing a horizontal plane.
    drift.value = t;
    depth.value = amount;
    const h = i / rows;
    const roll = sin(s * 129 + 0.72 * sin(51 * h - t) - 1.14 * t);
    // Continue the edge just under the lining so the moving folds,
    // rather than an exposed side of the mesh, bound the pool. The cut
    // overview still needs the entire volume inside the outer specimen.
    const radius = inside ? 1.04 : 0.98;
    const level = Math.min(radius, waterLine(s, h, amount, t));
    const half = Math.sqrt(Math.max(0, radius * radius - level * level));
    for (let j = 0; j <= cols; j++) {
      const k = i * (cols + 1) + j,
        b = (j * 2 * pi) / cols,
        a = cos(b);
      const ripple =
        0.008 * sin(47 * h + 5 * a + cos(23 * h - 1.1 * t) + 1.15 * t) +
        0.006 * cos(10 * a + 11 * h + 1.2 * t);
      const cross = half * a;
      const low =
        j < cols / 2
          ? Math.sqrt(Math.max(0, radius * radius - cross * cross))
          : level + (radius - level) * (ripple - 0.032 * Math.pow(a, 8) - 0.015 * sin(35 * h + 0.77 * t) * a);
      wall.place(nx * low - ny * cross, ny * low + nx * cross, p);
      pool.points.setXYZ(k, p.x, p.y, p.z);
      const light = 0.79 + 0.15 * roll + 0.11 * cos(18 * h - 2 * a + sin(31 * h));
      pool.color.setXYZ(k, light, light * 0.92, light * 0.82);
    }
  }
  return {
    mesh,
    gas,
    fill,
    finish: () => {
      pool.finish();
      mesh.geometry.boundingSphere = null;
    },
  };
}

// Bent plant remnants follow the moving surface. Thin uneven edges and
// split fibres stay attached to the food as the fluid recedes. The number
// and length are visual cues for remaining fibre, not a count of organisms.
export function plantStrands(d: Stage, packet: Sheet) {
  const count = strandLimit,
    steps = 17,
    width = 4;
  const ribs = sheet(count * (steps + 1) - 1, width);
  const indices = ribs.g.index!;
  const ids: number[] = [];
  // Do not stitch one strip to the next.
  for (let i = 0; i < count; i++)
    for (let j = 0; j < steps * width * 6; j++) ids.push(indices.getX(i * (steps + 1) * width * 6 + j));
  ribs.g.setIndex(ids);
  const paint = tissue(0xf0be67, "chyme", 0.34, 2.41, 0.083);
  const mesh = d.add("fibre", new T.Mesh(ribs.g, paint));
  // A second draw range shares the actual animated strip vertices. This
  // lets the rest fade, and keeps all of them accessible to the raycaster.
  const patch = new T.BufferGeometry();
  for (const [key, attribute] of Object.entries(ribs.g.attributes)) patch.setAttribute(key, attribute);
  patch.setIndex(ribs.g.index);
  const clear = tissue(0xffcd69, "chyme", 0.26, 2.41, 0.097);
  clear.emissive.setHex(0xaa5106);
  const chosen = d.add("fibre", new T.Mesh(patch, clear), mesh);
  chosen.raycast = () => {};
  chosen.visible = false;
  const triangles = steps * width * 2;
  const address = (face: number) => "strand-" + (1 + Math.floor(face / triangles));
  function inspect(strip?: number) {
    chosen.visible = mesh.visible && strip !== undefined && strip * triangles * 3 < ribs.g.drawRange.count;
    if (chosen.visible && strip !== undefined) patch.setDrawRange(strip * triangles * 3, triangles * 3);
    return chosen.visible;
  }
  // Test a few points along each curved strip, nearest the middle first.
  // The same depth test as a manual click rules out hidden fragments.
  function find(camera: T.PerspectiveCamera, hit: (r: T.Raycaster) => string | undefined) {
    if (!mesh.visible) return;
    mesh.updateWorldMatrix(true, false);
    const pts: T.Vector3[] = [];
    const n = ribs.g.drawRange.count / (3 * triangles);
    for (let i = 0; i < n; i++)
      for (const j of [8, 4, 13]) {
        const k = (i * (steps + 1) + j) * (width + 1) + width / 2;
        const p = v3().fromBufferAttribute(ribs.points, k).applyMatrix4(mesh.matrixWorld).project(camera);
        if (Math.abs(p.x) < 0.83 && p.y > -0.45 && p.y < 0.67 && Math.abs(p.z) < 1) pts.push(p);
      }
    pts.sort((a, b) => a.x * a.x + a.y * a.y - b.x * b.x - b.y * b.y);
    const ray = new T.Raycaster();
    for (const p of pts.slice(0, 16)) {
      ray.setFromCamera(new T.Vector2(p.x, p.y), camera);
      const key = hit(ray);
      if (key?.startsWith("strand-")) return key;
    }
  }
  mesh.visible = false;
  const current = v3(),
    a = v3(),
    b = v3(),
    edge = v3(),
    p = v3();
  const { points, rows, columns } = packet;
  function at(x: number, y: number, out: T.Vector3) {
    const i = x * rows,
      j = y * columns,
      k = Math.floor(i) * (columns + 1) + Math.floor(j);
    const u = i % 1,
      v = j % 1;
    const high = k + columns + 1;
    out.fromBufferAttribute(points, k).multiplyScalar((1 - u) * (1 - v));
    out.addScaledVector(p.fromBufferAttribute(points, k + 1), (1 - u) * v);
    out.addScaledVector(p.fromBufferAttribute(points, high), u * (1 - v));
    out.addScaledVector(p.fromBufferAttribute(points, high + 1), u * v);
  }
  function lay(fraction: number, t: number) {
    const n = Math.min(count, Math.ceil(count * Math.sqrt(fraction)));
    mesh.visible = n > 0;
    if (!n) return;
    for (let i = 0; i < n; i++) {
      const length = (0.037 + noise(134 + i) * 0.133) * (0.44 + 0.56 * Math.sqrt(fraction));
      const start = 0.042 + (0.9 - length) * noise(428 + i);
      const angle = 0.23 + 0.52 * noise(i + 339);
      const spread = 0.0024 + 0.0055 * noise(6 * i + 31);
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        const x = start + length * u;
        const y =
          angle +
          0.057 * sin(i * 35.21 + 3.1 * u + sin(2 * u)) +
          u * 0.018 * sin(i + 9 * u) +
          0.006 * cos(0.61 * t + u * 7 + i);
        const widthAt =
          spread *
          (0.07 + 0.93 * Math.pow(Math.max(0, sin(pi * u)), 0.39)) *
          (0.81 + 0.175 * sin(j * 4 + i * 6));
        at(x, y, current);
        at(x, y - widthAt, a);
        at(x, y + widthAt, b);
        edge.copy(b).sub(a);
        for (let c = 0; c <= width; c++) {
          const k = (i * (steps + 1) + j) * (width + 1) + c;
          const l = c / width - 0.5;
          p.copy(current).addScaledVector(edge, l);
          // The packet sheet winds toward its axis. Lift the ridge of
          // each ribbon outward while keeping its edges in the mash.
          p.addScaledVector(
            a.fromBufferAttribute(
              packet.g.attributes.normal as T.BufferAttribute,
              Math.round(x * rows) * (columns + 1) + Math.round(y * columns),
            ),
            -0.094 + 0.32 * l * l,
          );
          ribs.points.setXYZ(k, p.x, p.y, p.z);
          const shade = (0.72 + 0.21 * noise(i * 17) + 0.23 * noise(77 + k)) * (c % 2 ? 0.79 : 1.04);
          ribs.color.setXYZ(k, shade, shade * (0.67 + 0.41 * noise(i * 73 + 31)), shade * 0.81);
        }
      }
    }
    ribs.g.setDrawRange(0, n * steps * width * 6);
    ribs.finish();
    ribs.g.boundingSphere = null;
  }
  return { mesh, lay, address, inspect, find };
}

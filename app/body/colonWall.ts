import * as T from "three";
import { diorama, sat, tissue, v3 } from "./tissue";
import { stretches, stretchAt } from "./colonStudy";

// From transverse rings on the supplied outer mesh. Values in display mm.
// The first point lies inside the cecum. The short blind appendix is
// preserved in the mesh and excluded from the path taken by the sample.
export const colonAxis = new T.CatmullRomCurve3([
  v3(-99, 962, 17),
  v3(-92, 977, 15),
  v3(-96, 999, 16),
  v3(-102, 1020, 13),
  v3(-97, 1042, 12),
  v3(-94, 1064, 12),
  v3(-91, 1089, 13),
  v3(-81, 1108, 27),
  v3(-66, 1110, 46),
  v3(-46, 1103, 62),
  v3(-25, 1097, 72),
  v3(-1, 1094, 78),
  v3(24, 1096, 76),
  v3(46, 1100, 66),
  v3(63, 1113, 45),
  v3(76, 1119, 24),
  v3(88, 1103, 14),
  v3(88, 1077, 14),
  v3(90, 1055, 10),
  v3(93, 1034, 8),
  v3(95, 1013, 7),
  v3(94, 989, 12),
  v3(86, 968, 15),
  v3(75, 949, 15),
  v3(53, 936, 11),
  v3(33, 930, -3),
  v3(19, 927, -22),
  v3(5, 922, -41),
  v3(1, 914, -61),
  v3(1, 895, -68),
  v3(-4, 873, -66),
  v3(-2, 852, -65),
]);
const stations = colonAxis.getSpacedPoints(170);
function along(point: T.Vector3) {
  let d = Infinity,
    j = 0;
  for (let i = 0; i < stations.length; i++) {
    const dd = point.distanceToSquared(stations[i]);
    if (dd < d) {
      d = dd;
      j = i;
    }
  }
  const last = stations.length - 1;
  const before = stations[Math.max(j - 1, 0)],
    after = stations[Math.min(j + 1, last)];
  const v = after.clone().sub(before);
  const offset = point.clone().sub(stations[j]).dot(v) / v.lengthSq();
  return sat((j + offset * (j > 0 && j < last ? 2 : 1)) / last);
}
type Stage = ReturnType<typeof diorama>;

// Cast short radial rays from points along the fitted path to the
// inset lining. Only test the adjacent ring of triangles. Cache once
// per specimen, then reuse the profile while the sample moves.
function passage(inner: number[], parts: number[][], station: number[]) {
  const rings = 164,
    slices = 42;
  const { normals, binormals } = colonAxis.computeFrenetFrames(rings, false);
  const profile = new Float32Array((rings + 1) * slices).fill(31);
  const axis = colonAxis.getSpacedPoints(rings);
  const nearby = Array.from({ length: rings + 1 }, () => [] as number[]);
  for (const tri of parts)
    for (let j = 0; j < tri.length; j += 3) {
      const a = tri[j],
        b = tri[j + 1],
        c = tri[j + 2];
      const start = Math.max(0, Math.floor(Math.min(station[a], station[b], station[c]) * rings) - 1);
      const end = Math.min(rings, Math.ceil(Math.max(station[a], station[b], station[c]) * rings) + 1);
      for (let i = start; i <= end; i++) nearby[i].push(a, b, c);
    }
  const ray = new T.Ray(),
    a = v3(),
    b = v3(),
    c = v3(),
    hit = v3();
  for (let i = 0; i <= rings; i++) {
    ray.origin.copy(axis[i]);
    const tri = nearby[i];
    for (let j = 0; j < slices; j++) {
      const theta = (j / slices) * Math.PI * 2;
      ray.direction
        .copy(normals[i])
        .multiplyScalar(Math.sin(theta))
        .addScaledVector(binormals[i], Math.cos(theta));
      let radius = 28;
      for (let k = 0; k < tri.length; k += 3) {
        if (
          ray.intersectTriangle(
            a.fromArray(inner, tri[k] * 3),
            b.fromArray(inner, tri[k + 1] * 3),
            c.fromArray(inner, tri[k + 2] * 3),
            false,
            hit,
          )
        )
          radius = Math.min(radius, hit.distanceTo(axis[i]));
      }
      profile[i * slices + j] = radius;
    }
  }
  const centre = v3(),
    u = v3(),
    v = v3();
  let row = 0,
    tween = 0;
  function frame(s: number) {
    row = Math.min(rings - 1, Math.floor(s * rings));
    tween = s * rings - row;
    colonAxis.getPointAt(s, centre);
    u.lerpVectors(normals[row], normals[row + 1], tween).normalize();
    v.lerpVectors(binormals[row], binormals[row + 1], tween).normalize();
  }
  function place(x: number, y: number, out: T.Vector3) {
    const col = (Math.atan2(x, y) / (Math.PI * 2) + 1) * slices;
    const j = Math.floor(col),
      j0 = j % slices,
      j1 = (j + 1) % slices;
    const i = row * slices;
    const near = T.MathUtils.lerp(profile[i + j0], profile[i + j1], col - j);
    const far = T.MathUtils.lerp(profile[i + slices + j0], profile[i + slices + j1], col - j);
    const r = Math.max(2, T.MathUtils.lerp(near, far, tween) - 0.8);
    out
      .copy(centre)
      .addScaledVector(u, x * r)
      .addScaledVector(v, y * r);
  }
  return { u, v, frame, place };
}

// Cut both surfaces at the same radial angle. The bridge between
// them is actual geometry and can also be picked. Inset, colour and
// movement are representative. The atlas only supplies the outer wall.
export function colonWall(d: Stage, source: T.BufferGeometry) {
  const index = source.index!,
    pos = source.getAttribute("position");
  const coating: number[] = [],
    depth: number[] = [],
    around: number[] = [],
    outer: number[] = [],
    inner: number[] = [];
  const local = new Map<number, number>();
  const byPart = stretches.map(() => [] as number[]);
  const centre = v3(),
    p = v3(),
    r = v3();
  function vertex(i: number) {
    const known = local.get(i);
    if (known !== undefined) return known;
    p.fromBufferAttribute(pos, i);
    const station = along(p);
    colonAxis.getPointAt(station, centre);
    r.copy(p).sub(centre);
    const radius = r.length();
    const outerOnly = station < 0.05 && p.x > -55;
    const phase = station * 106 + Math.sin(station * 22);
    const thickness = outerOnly ? 0.42 : Math.min(0.21 * radius, 2.5 + 0.39 * Math.cos(phase * 2));
    const slope = outerOnly ? -2 : r.z / Math.max(5, radius);
    const id = depth.length;
    local.set(i, id);
    around.push(station);
    depth.push(slope);
    outer.push(p.x, p.y, p.z);
    const innerPoint = p.addScaledVector(r, -thickness / Math.max(0.1, radius));
    inner.push(innerPoint.x, innerPoint.y, innerPoint.z);
    const grain = Math.min(1, radius / 23);
    coating.push(0.57 + 0.45 * grain);
    return id;
  }
  for (let i = 0; i < index.count; i += 3) {
    const a = vertex(index.getX(i)),
      b = vertex(index.getX(i + 1)),
      c = vertex(index.getX(i + 2));
    byPart[stretches.indexOf(stretchAt((around[a] + around[b] + around[c]) / 3))].push(a, b, c);
  }

  const n = depth.length,
    g = new T.BufferGeometry();
  const coords = new T.Float32BufferAttribute([...outer, ...inner], 3);
  const color = new T.BufferAttribute(new Float32Array(n * 6), 3);
  const uv = new T.BufferAttribute(new Float32Array(n * 4), 2);
  const radial = new T.BufferAttribute(new Float32Array(n * 6), 3);
  for (let i = 0; i < n; i++) {
    const k = coating[i];
    color.setXYZ(i, k, k, k);
    color.setXYZ(i + n, 1.03 * k, 0.69 * k, 0.71 * k);
    uv.setXY(i, depth[i], around[i]);
    uv.setXY(i + n, depth[i], around[i]);
    colonAxis.getPointAt(around[i], centre);
    r.fromBufferAttribute(coords, i).sub(centre).normalize();
    if (depth[i] < -1) r.setScalar(0);
    radial.setXYZ(i, r.x, r.y, r.z);
    radial.setXYZ(i + n, r.x, r.y, r.z);
  }
  const all = byPart.map((list) => {
    const both = list.slice();
    for (let i = 0; i < list.length; i += 3) both.push(list[i] + n, list[i + 2] + n, list[i + 1] + n);
    return both;
  });
  g.setAttribute("position", coords);
  g.setIndex(all.flat());
  g.computeVertexNormals();
  g.setAttribute("color", color);
  g.setAttribute("uv", uv);
  g.setAttribute("radial", radial);

  const cut = { value: 2 },
    time = { value: 0 },
    here = { value: -2 },
    uptake = { value: 0 };
  const wallMeshes: T.Mesh[] = [];
  function paint(edge: boolean) {
    const m = tissue(edge ? 0xfab182 : 0xd78378, edge ? "edge" : "muscle", edge ? 0.42 : 0.36, 0.83, 0.14);
    m.side = edge ? T.DoubleSide : T.FrontSide;
    const bind = m.onBeforeCompile;
    m.customProgramCacheKey = () => (edge ? "pouch-rim" : "pouch-wall");
    m.onBeforeCompile = (s, renderer) => {
      bind(s, renderer);
      s.uniforms.planeAt = cut;
      s.uniforms.waves = time;
      s.uniforms.sampleAt = here;
      s.uniforms.absorbing = uptake;
      s.vertexShader =
        "attribute vec3 radial;uniform float waves,sampleAt;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          `
       #include <begin_vertex>
       float t=uv.y,nearby=exp(-pow(abs(t-sampleAt)*8.,2.));
       float fold=.5+.5*cos(t*129.+.56*sin(t*54.));
       float amp=.5+.5*cos(2.68*waves-56.*t);
       transformed-=radial*fold*amp*(.39+1.08*nearby)*(1.-smoothstep(.82,.94,t));
       `,
        );
      if (!edge)
        s.fragmentShader =
          "uniform float planeAt,sampleAt,waves,absorbing;\n" +
          s.fragmentShader
            .replace(
              "#include <clipping_planes_fragment>",
              `
       #include <clipping_planes_fragment>
       if(surfaceUV.x>planeAt)discard;
     `,
            )
            .replace(
              "#include <roughnessmap_fragment>",
              `
       #include <roughnessmap_fragment>
       float film=exp(-pow(abs(surfaceUV.y-sampleAt)*10.,4.))*absorbing;
       film*=.55+.45*cos(waves*1.86-139.*surfaceUV.y+medium*2.);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.36,.10),.34*film);
       roughnessFactor*=1.-.49*film;
     `,
            );
    };
    return m;
  }
  const rims = stretches.map((s, i) => {
    const skin = new T.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) skin.setAttribute(name, a);
    skin.setIndex(all[i]);
    wallMeshes.push(d.add(s.id, new T.Mesh(skin, paint(false))));
    const edge = d.add(s.id, new T.Mesh(new T.BufferGeometry(), paint(true)));
    wallMeshes.push(edge);
    return edge;
  });
  function bridge(tri: number[], h: number) {
    const points: number[] = [],
      names: number[] = [],
      colors: number[] = [],
      vectors: number[] = [];
    const a = v3(),
      b = v3();
    function write(i: number, j: number, inside: boolean) {
      const w = (h - depth[i]) / (depth[j] - depth[i]);
      const l = inside ? i + n : i,
        m = inside ? j + n : j;
      a.fromBufferAttribute(coords, l).lerp(b.fromBufferAttribute(coords, m), w);
      points.push(a.x, a.y, a.z);
      a.fromBufferAttribute(radial, l).lerp(b.fromBufferAttribute(radial, m), w);
      vectors.push(a.x, a.y, a.z);
      names.push(h, T.MathUtils.lerp(around[i], around[j], w));
      colors.push(1, inside ? 0.53 : 1, inside ? 0.61 : 1);
    }
    if (h < 1)
      for (let i = 0; i < tri.length; i += 3) {
        const x = tri[i],
          y = tri[i + 1],
          z = tri[i + 2];
        const A = depth[x] > h,
          B = depth[y] > h,
          C = depth[z] > h;
        if (A === B && B === C) continue;
        const s = A === B ? z : B === C ? x : y;
        const j = s === x ? y : s === y ? z : x,
          k = s === x ? z : s === y ? x : y;
        write(s, j, false);
        write(s, k, false);
        write(s, k, true);
        write(s, k, true);
        write(s, j, true);
        write(s, j, false);
      }
    const geom = new T.BufferGeometry();
    geom.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    geom.setAttribute("uv", new T.Float32BufferAttribute(names, 2));
    geom.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    geom.setAttribute("radial", new T.Float32BufferAttribute(vectors, 3));
    geom.computeVertexNormals();
    return geom;
  }
  function update(open: number, t: number, station: number, rate: number) {
    uptake.value = sat(rate / 13);
    time.value = t;
    here.value = station;
    const h = 1.01 - 1.21 * open;
    if (h === cut.value) return;
    cut.value = h;
    rims.forEach((rim, i) => {
      rim.geometry.dispose();
      rim.geometry = bridge(byPart[i], h);
      rim.visible = rim.geometry.getAttribute("position").count > 0;
    });
  }
  return {
    passage: passage(inner, byPart, around),
    update,
    pick: (ray: T.Raycaster) =>
      ray
        .intersectObjects(
          wallMeshes.filter((m) => m.visible),
          false,
        )
        .find((hit) => hit.uv && hit.uv.x <= cut.value + 0.00001),
  };
}

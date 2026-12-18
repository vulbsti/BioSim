import * as T from "three";
import { contour, section } from "./incision";
import { noise, v3, tissue } from "./tissue";
import type { Section } from "./cells";

// A single continuous layer of closed cells. One cell for each vertex
// of a subdivided icosahedron, bounded by the centres of the neighboring
// triangles. Radius and thickness are illustrative micrometres.
export function follicleTiles() {
  const ico = new T.IcosahedronGeometry(1, 4);
  const src = ico.getAttribute("position");
  const tiles: { n: T.Vector3; corners: T.Vector3[] }[] = [];
  const seen = new Map<string, number>();
  const rotate = new T.Quaternion().setFromUnitVectors(
    v3().fromBufferAttribute(src, 0).normalize(),
    v3(0, -1, 0),
  );
  function tile(i: number) {
    const n = v3().fromBufferAttribute(src, i);
    const k = [n.x, n.y, n.z].map((a) => Math.round(a * 1e5)).join(",");
    if (!seen.has(k)) {
      const j = tiles.length;
      if (j) n.addScaledVector(v3(noise(j) - 0.5, noise(j * 11) - 0.5, noise(j * 12) - 0.5), 0.06);
      n.normalize().applyQuaternion(rotate);
      seen.set(k, j);
      tiles.push({ n, corners: [] });
    }
    return tiles[seen.get(k)!];
  }
  for (let i = 0; i < src.count; i += 3) {
    const cells = [tile(i), tile(i + 1), tile(i + 2)];
    const corner = cells.reduce((p, c) => p.add(c.n), v3()).normalize();
    for (const c of cells) c.corners.push(corner);
  }
  ico.dispose();
  for (const { n, corners } of tiles) {
    const x = corners[0].clone().projectOnPlane(n).normalize(),
      y = n.clone().cross(x);
    const angle = (p: T.Vector3) => Math.atan2(p.dot(y), p.dot(x));
    corners.sort((a, b) => angle(a) - angle(b));
  }
  return tiles;
}
type Tiles = ReturnType<typeof follicleTiles>;
function surfaces(tiles: Tiles) {
  const points: number[] = [],
    index: number[] = [],
    colors: number[] = [];
  function push(p: T.Vector3, brightness: number) {
    const id = points.length / 3;
    points.push(p.x, p.y, p.z);
    colors.push(brightness, 0.92 * brightness, 0.91 * brightness);
    return id;
  }
  for (const [i, { n, corners }] of tiles.entries()) {
    const ring = corners.flatMap((p, j) => [
      p.clone().lerp(corners[(j + corners.length - 1) % corners.length], 0.12),
      p.clone().lerp(corners[(j + 1) % corners.length], 0.12),
    ]);
    const width = ring.length;
    const shade = 0.79 + 0.21 * noise(i + 0.6),
      height = 0.8 * noise(i + 0.3);
    const a = push(n.clone().multiplyScalar(35.6), shade);
    const rows = [
      [0.58, 35.76],
      [0.86, 36.12],
      [0.96, 36.72],
      [0.988, 37.6],
      [0.997, 41.6],
      [0.983, 44.93],
      [0.935, 45.84 + height],
      [0.81, 46.32 + height],
      [0.53, 46.81 + height],
    ];
    for (let r = 0; r < rows.length; r++) {
      const [scale, radius] = rows[r];
      for (let k = 0; k < width; k++) {
        const p = n.clone().lerp(ring[k], scale).normalize().multiplyScalar(radius);
        const here = push(p, shade * (1 - 0.15 * scale ** 5));
        const next = here + (k === width - 1 ? 1 - width : 1);
        if (!r) index.push(a, next, here);
        else index.push(here - width, next - width, next, here - width, next, here);
      }
    }
    const end = push(n.clone().multiplyScalar(47.1 + height), shade);
    for (let j = 0; j < width; j++) index.push(end, end - width + j, end - width + ((j + 1) % width));
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

function cutFace(tiles: Tiles, g: T.BufferGeometry, height: number) {
  const polygons = contour(g, "z", height);
  if (!polygons.length) return;
  const face = section(polygons),
    p = face.getAttribute("position");
  const local = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  const centre = v3(),
    q = v3();
  let at = 0;
  for (const loop of polygons) {
    centre.set(0, 0, height);
    for (const c of loop) {
      centre.x += c.x / loop.length;
      centre.y += c.y / loop.length;
    }
    const which = tiles.reduce((a, b) => (a.n.dot(centre) > b.n.dot(centre) ? a : b));
    q.copy(which.n).multiplyScalar(42.28);
    for (let j = 0; j < loop.length; j++, at++)
      local.setXYZ(at, p.getX(at) - q.x, p.getY(at) - q.y, height - q.z);
  }
  face.setAttribute("localCell", local);
  return face;
}
function facePaint(signal: { value: number }, output: { value: number }) {
  const m = tissue(0xd37062, "vessel", 0.4, 2.8, 0.026);
  const prev = m.onBeforeCompile;
  m.customProgramCacheKey = () => "follicular-cell";
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.uniforms.pituitary = signal;
    s.uniforms.release = output;
    s.vertexShader =
      "attribute vec3 localCell;varying vec3 fromNucleus;\n" +
      s.vertexShader
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
    fromNucleus=localCell;`,
        )
        .replace("posLocal=position;", "posLocal=position+modelMatrix[3].xyz;");
    s.fragmentShader =
      "uniform float pituitary,release;varying vec3 fromNucleus;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    float dist=length(fromNucleus*vec3(1.,.98,1.04))+.26*(medium-.5);
    float core=1.-smoothstep(2.48,2.74,dist);
    float rim=1.-smoothstep(.06,.19,abs(dist-2.62));
    float membrane=length(posLocal);
    vec3 stain=mix(vec3(.103,.016,.058),vec3(.32,.076,.19),pores);
    diffuseColor.rgb=mix(diffuseColor.rgb,stain,core);
    diffuseColor.rgb*=1.-.63*rim;
    float organelle=tissueField(q*1.65+2.*medium);
    float vesicle=smoothstep(.69,.83,organelle);
    diffuseColor.rgb+=(1.-core)*vec3(.2,.12,.04)*vesicle;
    float chromatin=smoothstep(.62,.78,tissueField(.7*q+1.41*medium));
    diffuseColor.rgb*=1.-core*.59*chromatin;
    bumpHeight+=.32*core+.49*rim+.26*vesicle;
    float basal=smoothstep(43.3,45.9,membrane);
    float apical=1.-smoothstep(36.,38.65,membrane);
    totalEmissiveRadiance+=vec3(.16,.068,.41)*basal*clamp((pituitary-.5)*.53,0.,1.);
    totalEmissiveRadiance+=vec3(.45,.28,.02)*apical*release;
    #include <roughnessmap_fragment>
  `,
      );
  };
  return m;
}
export function thyroidLining(
  d: Section,
  cut: T.Plane,
  signal: { value: number },
  output: { value: number },
) {
  const all = follicleTiles();
  return [all.slice(0, 1), all.slice(1)].map((tiles, i) => {
    const id = i ? "lining" : "cell",
      g = surfaces(tiles);
    const skin = tissue(i ? 0xd58075 : 0xe4884e, "edge", 0.41, 2.81, 0.033);
    skin.clippingPlanes = [cut];
    const outside = d.add(id, new T.Mesh(g, skin));
    const face = d.add(id, new T.Mesh(new T.BufferGeometry(), facePaint(signal, output)));
    function open(z: number) {
      const part = cutFace(tiles, g, z);
      face.visible = !!part;
      if (!part) return;
      face.geometry.dispose();
      face.geometry = part;
      face.position.z = z;
    }
    return { open, outside, face, tiles };
  });
}

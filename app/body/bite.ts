import * as T from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { ConvexGeometry } from "three/examples/jsm/geometries/ConvexGeometry.js";
import { pivot, type Chewing } from "./jaw";
import { v3, smooth, sin, cos, pi, noise } from "./tissue";
import { crumbFinish, roundCrumb } from "./softCrumb";
import type { Section } from "./cells";

// A single volume partitioned by planes midway between irregular seeds.
// Every pair shares a fracture face before the first grinding stroke.
export function portions() {
  const seeds = Array.from({ length: 19 }, (_, i) =>
    v3(noise(i) - 0.5, noise(i + 0.33) - 0.5, noise(i + 0.62) - 0.5).multiplyScalar(1.98),
  );
  return seeds.map((p, i) => {
    const planes = [v3(1, 0, 0), v3(0, 1, 0), v3(0, 0, 1), v3(-1, 0, 0), v3(0, -1, 0), v3(0, 0, -1)].map(
      (n) => new T.Plane(n, -1),
    );
    seeds.forEach((b, j) => {
      if (i === j) return;
      const n = b.clone().sub(p).normalize();
      planes.push(new T.Plane(n, -0.5 * n.dot(b.clone().add(p))));
    });
    const hull: T.Vector3[] = [];
    for (let a = 0; a < planes.length; a++)
      for (let b = 0; b < a; b++)
        for (let c = 0; c < b; c++) {
          const x = planes[a],
            y = planes[b],
            z = planes[c];
          const v = y.normal.clone().cross(z.normal);
          const det = v.dot(x.normal);
          if (Math.abs(det) < 1e-7) continue;
          v.multiplyScalar(-x.constant)
            .addScaledVector(z.normal.clone().cross(x.normal), -y.constant)
            .addScaledVector(x.normal.clone().cross(y.normal), -z.constant)
            .divideScalar(det);
          if (planes.every((k) => k.distanceToPoint(v) < 1e-6)) hull.push(v);
        }
    const g = new ConvexGeometry(hull);
    const pos = g.getAttribute("position");
    const points: number[] = [];
    function emit(a: T.Vector3, b: T.Vector3, c: T.Vector3, depth: number) {
      if (depth > 0) {
        const ab = a.clone().lerp(b, 0.5),
          bc = b.clone().lerp(c, 0.5),
          ca = c.clone().lerp(a, 0.5);
        emit(a, ab, ca, depth - 1);
        emit(b, bc, ab, depth - 1);
        emit(c, ca, bc, depth - 1);
        emit(ab, bc, ca, depth - 1);
        return;
      }
      for (const u of [a, b, c]) {
        const { x, y, z } = u;
        const w = 1 + 0.028 * cos(13 * x + 8 * z) * sin(15 * y - 10 * x) + 0.033 * cos(9 * y + 8 * x);
        points.push(
          w * x * (1 - 0.19 * (y * y + z * z)),
          w * y * (1 - 0.19 * (x * x + z * z)),
          w * z * (1 - 0.19 * (x * x + y * y)),
        );
      }
    }
    for (let k = 0; k < pos.count; k += 3)
      emit(
        v3().fromBufferAttribute(pos, k),
        v3().fromBufferAttribute(pos, k + 1),
        v3().fromBufferAttribute(pos, k + 2),
        2,
      );
    g.dispose();
    const piece = new T.BufferGeometry();
    piece.setAttribute("position", new T.Float32BufferAttribute(points, 3));
    const geometry = mergeVertices(piece, 1e-6);
    piece.dispose();
    grainOnPiece(geometry, i);
    return { g: geometry, p };
  });
}
function grainOnPiece(g: T.BufferGeometry, i: number) {
  const pos = g.getAttribute("position");
  const fleck = new T.BufferAttribute(new Float32Array(pos.count), 1);
  const grain = pos.clone();
  const tint = new T.BufferAttribute(new Float32Array(3 * pos.count), 3);
  g.setAttribute("color", tint);
  for (let j = 0; j < pos.count; j++) {
    const x = pos.getX(j),
      y = pos.getY(j),
      z = pos.getZ(j);
    const curl = sin(13 * x + 7 * y) * cos(12 * z - 16 * y);
    const band = sin(9 * x - 6 * z + y * 19) * sin(y * 11 - x * 22 + z * 4);
    // A toasted upper side tears to reveal the lighter, porous interior.
    const crust = smooth(0.55, 0.916, 0.97 * y + 0.08 * z + 0.19 * curl + 0.08 * band);
    const brown = 0.11 * band + 0.09 * curl + 0.18 * noise(37 * i);
    const shade = 0.94 + 0.2 * noise(i * 4.13) + 0.1 * curl + 0.08 * band;
    tint.setXYZ(
      j,
      shade * (1 - 0.37 * crust),
      shade * (1 - 0.79 * crust - 0.43 * brown),
      shade * Math.max(0.052, 1 - 0.89 * crust - 0.53 * brown),
    );
    fleck.setX(j, 0.95 + 0.14 * curl + 0.094 * band);
    grain.setXYZ(j, x * 2.36, y * 2.36, z * 2.36);
  }
  g.setAttribute("grainSpace", grain);
  g.setAttribute("fleck", fleck);
}
export function gatheredFood(wetting?: { value: T.Vector4 }, carried = false) {
  const finish = crumbFinish();
  const crumb = finish.paint;
  // Keep pores on the same piece as its vertices move from teeth to
  // tongue to stomach. Sampling atlas coordinates makes the grain slide.
  const bake = crumb.onBeforeCompile;
  crumb.customProgramCacheKey = () =>
    wetting ? "chewed-film" : carried ? "swallowed-fragments" : "gathered-food";
  crumb.onBeforeCompile = function (sh, r) {
    bake.call(this, sh, r);
    sh.vertexShader =
      "attribute vec3 grainSpace;\n" + sh.vertexShader.replace("posLocal=position;", "posLocal=grainSpace;");
    // Retain the same crust colour through the cut from teeth to throat.
    if (wetting || carried)
      sh.fragmentShader = sh.fragmentShader.replace(
        "#include <opaque_fragment>",
        "outgoingLight*=vec3(.69,.55,.43);\n#include <opaque_fragment>",
      );
    if (wetting) {
      sh.uniforms.washAt = wetting;
      sh.vertexShader =
        "varying vec3 wetVertex;\n" +
        sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n wetVertex=position;");
      sh.fragmentShader =
        "varying vec3 wetVertex;uniform vec4 washAt;\n" +
        sh.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        float washDistance=length(wetVertex-washAt.xyz)+.35*(medium-.5)+.24*(pores-.4);
        float cover=1.-smoothstep(washAt.w-.45,washAt.w+.14,washDistance);
        float border=1.-smoothstep(0.,.33,abs(washDistance-washAt.w));
        vec3 wetN=normalize(mix(normal,normalize(vNormal)*faceDirection,.85));
        float shine=pow(1.-abs(dot(normalize(vViewPosition),wetN)),2.);
        outgoingLight=mix(outgoingLight,outgoingLight*vec3(.56,.63,.7)+vec3(.061,.148,.18)*(.51+shine)+vec3(.29,.53,.61)*shine,cover);
        outgoingLight+=vec3(.22,.38,.41)*border*(.23+.41*pores+shine);
        #include <opaque_fragment>
      `,
        );
    }
    // A moving highlight builds over the pores as the piece wets.
    // Use the broad surface for the film and the bumpy one for the food.
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec3 filmN=normalize(mix(normal,normalize(vNormal)*faceDirection,.74));
      vec3 filmView=normalize(vViewPosition);
      float filmAngle=1.-max(0.,dot(filmView,filmN));
      float salivary=smoothstep(.014,.19,soaked)*smoothstep(.16,.74,.39*pores+.41*medium+.2*crust);
      vec3 filmLight=reflect(-filmView,filmN);
      float wetGlint=smoothstep(.84,.988,dot(filmLight,normalize(vec3(-.52,.81,.81))));
      float coat=pow(filmAngle,3.)*.067+.11*wetGlint+.3*pow(wetGlint,7.);
    // Warm scatter from lamp light along the torn facets.
    outgoingLight+=vec3(.076,.04,.013)*smoothstep(.11,.19,soaked)*(.5+fibre-.28*voids);
      outgoingLight+=vec3(.97,.84,.72)*coat*salivary;
      #include <opaque_fragment>
    `,
    );
  };
  return finish;
}

type Gap = (x: number, z: number, q: Chewing) => { upper: number; lower: number };
export function bite(
  s: Section,
  group: T.Group,
  gap: Gap | undefined,
  tongueAt: (x: number, z: number) => number | undefined,
  label = "bite",
  wetting?: { value: T.Vector4 },
) {
  const { paint: crumb, age } = gatheredFood(wetting, label === "bolus");
  const light = new T.Color(0xffe6b8),
    wet = new T.Color(0xffdfac);
  const solids = portions().map(({ g, p }, i) => {
    const surface = s.add(label, new T.Mesh(g, crumb), group);
    const pos = surface.geometry.getAttribute("position");
    const rest = pos.clone();
    roundCrumb(g);
    const soft = pos.clone();
    return { surface, p, pos, rest, soft, i };
  });
  return (q: Chewing) => {
    const release = smooth(0.165, 0.277, q.t);
    const shear = smooth(0.328, 0.689, q.t);
    const gather = smooth(0.665, 0.742, q.t);
    crumb.color.copy(light).lerp(wet, q.wet);
    age.value = 0.18 * q.wet;
    crumb.roughness = 0.73 - 0.435 * q.wet;
    const press = release * (0.19 + 0.81 * q.wet);
    const point = v3(),
      target = v3();
    // Fragments are rearranged, never regenerated or added to the meal.
    for (const { p, pos, rest, soft, surface, i } of solids) {
      const roll = (noise(i + 0.8) - 0.5) * (release + 1.3 * shear);
      const shrink = 1 - 0.13 * release - 0.134 * shear + 0.095 * q.collect;
      const baseX = 22.98 + q.lateral + 0.37 * sin(q.t * 26) - 0.95 * shear;
      // Follow the supporting molars through the arc of the jaw, then
      // carry the softened pieces inward across the sloping crowns.
      const baseZ =
        pivot.z + (46.74 - pivot.z) * cos(q.opening) - 44 * sin(q.opening) + q.forward + 0.91 * sin(q.t * 21);
      const take = smooth(0.73, 0.932, q.t + (noise(i + 0.33) - 0.5) * 0.026);
      const c = cos(roll),
        w = sin(roll);
      for (let k = 0; k < pos.count; k++) {
        const {
          x: a,
          y: b,
          z: d,
        } = point.fromBufferAttribute(rest, k).lerp(target.fromBufferAttribute(soft, k), press).sub(p);
        // Round the corners and crumple the torn faces progressively
        // after the teeth separate the pieces.
        const round =
          1 +
          (0.33 -
            0.31 * Math.hypot(a, b, d) +
            0.154 * sin(13 * a + 9 * b) * cos(15 * d - 11 * a) +
            0.09 * cos(28 * b + 0.9 * i + 5 * d)) *
            q.wet *
            release;
        const px = (a * c - d * w) * shrink * round + p.x;
        const pz = (d * c + a * w) * shrink * round + p.z;
        const py = b * shrink * round + p.y;
        const x = baseX + (5.42 + 1.16 * q.pressure + 0.63 * shear) * px + p.x * 0.65 * release - 2.78 * pz;
        const z = baseZ + (7.21 + 1.31 * q.pressure + 0.62 * shear) * pz + p.z * 2.33 * release;
        // A fragment leaves a crown as the moving tongue reaches under
        // it. Sample both surfaces at the actual position of each vertex.
        const mx = x + (0.12 + 7.32 * px - x) * take,
          mz = z + (49.9 + 10.65 * pz - z) * take;
        const { lower, upper } = gap?.(mx, mz, q) ?? { lower: 1531, upper: 1537 };
        const tongue = gather > 0 ? tongueAt(mx, mz) : undefined;
        const crown = smooth(11.4, 18.7, mx);
        const floor =
          take === 1 && tongue !== undefined
            ? tongue
            : lower + gather * Math.max(0, (tongue ?? lower) - lower);
        const roof = upper + (1 - crown) * gather * (1559.2 - upper);
        const v = smooth(-1.09, 1.09, py);
        const thickness = Math.min(11.6 - 3.7 * shear + 6.58 * take, Math.max(1.02, roof - floor - 0.23));
        pos.setXYZ(k, mx, floor + 0.086 + v * thickness, mz);
      }
      pos.needsUpdate = true;
      surface.geometry.computeVertexNormals();
      surface.geometry.boundingSphere = null;
    }
    return solids;
  };
}

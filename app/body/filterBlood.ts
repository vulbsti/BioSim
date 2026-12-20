import * as T from "three";
import { disc, type Section } from "./cells";
import { v3, cos, sin, pi, smooth, tissue, sheet } from "./tissue";

// Sections of the HRA arterioles, in the same local units as glomerulusAtlas.
// At axial distances 13,15,... from the origin, intersect the original mesh
// with a plane normal to axis. Fit a circle to the inner of the two rings.
// Keep its centre and the nearest wall distance, since the end is flattened.
// Final columns are the limits along side at -13% and +15% of that
// clearance toward the window. They register the two liquid surfaces.
// These samples stop before the incomplete rings at each open end.
const channels = {
  inlet: {
    mouth: [
      3.33, 3.99, 4.01, 3.84, 3.59, 3.33, 3.08, 2.89, 2.76, 2.71, 2.74, 2.86, 3.1, 3.46, 3.9, 4.27, 4.05,
      2.98, 2.22, 1.87, 1.73, 1.75, 1.94, 2.39,
    ],
    axis: v3(0.5, 0.866, 0.02).normalize(),
    rings: [
      [3.71, 12.94, -3.13, 3.4, -3.37, 3.37, -3.36, 3.36],
      [4.74, 14.66, -3.13, 3.39, -3.37, 3.37, -3.36, 3.36],
      [5.84, 16.34, -3.08, 3.26, -3.35, 3.38, -3.32, 3.38],
      [6.97, 17.99, -3, 3.07, -3.31, 3.34, -3.25, 3.35],
      [8.1, 19.64, -2.9, 2.84, -3.24, 3.31, -3.15, 3.34],
      [9.17, 21.33, -2.73, 2.57, -3.13, 3.33, -3, 3.41],
      [10.19, 23.05, -2.59, 2.27, -3.05, 3.44, -2.9, 3.55],
      [11.05, 24.86, -2.56, 2.01, -3.07, 3.46, -2.92, 3.67],
      [11.95, 26.65, -2.45, 1.9, -3.04, 3.42, -2.87, 3.75],
      [12.82, 28.46, -2.45, 1.72, -3.17, 3.01, -2.99, 3.6],
    ],
  },
  exit: {
    mouth: [
      2.16, 1.43, 1.2, 1.09, 1.11, 1.22, 1.48, 2.13, 3.02, 3.3, 3.26, 3.09, 2.89, 2.66, 2.47, 2.33, 2.25,
      2.25, 2.33, 2.49, 2.75, 3.1, 3.45, 3.46,
    ],
    axis: v3(0.369, 0.66, 0.653).normalize(),
    rings: [
      [5.8, 14.49, 1.97, 2.69, -2.73, 2.74, -2.73, 2.68],
      [6.5, 15.64, 3.47, 2.48, -2.61, 2.6, -2.62, 2.49],
      [7.14, 16.82, 4.98, 2.27, -2.49, 2.5, -2.53, 2.34],
      [7.81, 18.02, 6.44, 2.13, -2.42, 2.5, -2.49, 2.29],
      [8.47, 19.29, 7.84, 1.98, -2.45, 2.62, -2.52, 2.32],
      [9.15, 20.64, 9.16, 1.71, -2.6, 2.73, -2.67, 2.29],
      [9.83, 22.03, 10.43, 1.44, -2.73, 2.88, -2.83, 2.28],
      [10.63, 23.37, 11.68, 1.08, -2.83, 2.47, -2.92, 1.79],
    ],
  },
};

export function filterBlood(
  scene: Section,
  root: T.Group,
  name: keyof typeof channels,
  wall: T.BufferGeometry,
  material: T.MeshStandardMaterial,
) {
  const { rings, axis } = channels[name];
  const front = v3(0.98, 0.23, 0.17).projectOnPlane(axis).normalize();
  const side = v3().crossVectors(axis, front).normalize();
  const p = v3(),
    h = v3(),
    norm = v3(),
    up = v3(0, 1, 0);
  const span = 2 * (rings.length - 1);
  function section(x: number) {
    const t = Math.max(0, Math.min(span, x)) / 2,
      i = Math.min(rings.length - 2, Math.floor(t)),
      u = t - i;
    p.fromArray(rings[i]).lerp(h.fromArray(rings[i + 1]), u);
    return rings[i][3] * (1 - u) + rings[i + 1][3] * u;
  }
  // Use the wall's own triangles for a moving window in each arteriole.
  const positions = wall.getAttribute("position"),
    profile = new T.BufferAttribute(new Float32Array(2 * positions.count), 2);
  const v = v3();
  for (let i = 0; i < positions.count; i++) {
    v.fromBufferAttribute(positions, i);
    const s = axis.dot(v) - 13;
    const clearance = section(s);
    profile.setXY(i, Math.min(s - 1.85, span - s), v.sub(p).dot(front) / clearance);
  }
  wall.setAttribute("uv", profile);
  const gap = { value: 0 };
  const shading = material.onBeforeCompile;
  material.customProgramCacheKey = () => "glomerular-window";
  material.onBeforeCompile = (s, r) => {
    shading(s, r);
    s.uniforms.gap = gap;
    s.fragmentShader =
      "uniform float gap;\n" +
      s.fragmentShader.replace(
        "#include <metalnessmap_fragment>",
        `
    #include <metalnessmap_fragment>
    float openSide=surfaceUV.y+gap-1.47;
    float uncovered=min(openSide,surfaceUV.x-.6);
    if(gap>.001 && uncovered>0.)discard;
    float lip=smoothstep(-.14,-.015,uncovered);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.95,.38,.1),lip*smoothstep(.01,.24,gap));
   `,
      );
  };
  // The near liquid film carries glints and the deeper surface occludes
  // cells behind it. Both stop under the intact ends of the window.
  const drift = { value: 0 };
  for (const near of [false, true]) {
    const film = sheet(rings.length - 1, 18);
    for (let i = 0; i < rings.length; i++) {
      const r = section(2 * i),
        idx = near ? 6 : 4;
      for (let j = 0; j <= film.columns; j++) {
        const q = j / film.columns;
        const x = (rings[i][idx] - 0.08) * (1 - q) + (rings[i][idx + 1] + 0.08) * q;
        v.copy(p)
          .addScaledVector(front, r * (near ? 0.15 : -0.13) + 0.035 * sin(q * pi))
          .addScaledVector(side, x);
        film.points.setXYZ(i * (film.columns + 1) + j, v.x, v.y, v.z);
      }
    }
    film.finish();
    const m = tissue(near ? 0xb01b0d : 0x6d0f1e, "fluid", 0.24, 0.8, 0.025);
    m.transparent = near;
    m.depthWrite = !near;
    m.opacity = near ? 0.29 : 1;
    const modify = m.onBeforeCompile;
    m.customProgramCacheKey = () => "plasma-layer";
    m.onBeforeCompile = (s, r) => {
      modify(s, r);
      s.uniforms.drift = drift;
      s.fragmentShader =
        "uniform float drift;\n" +
        s.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
      #include <roughnessmap_fragment>
      float x=surfaceUV.y;
      float t=surfaceUV.x-drift;
      float swirl=sin(9.*t+3.*x);
      float gleam=pow(.5+.5*cos(46.*x+2.*sin(20.*t+x*4.)+swirl),7.);
      diffuseColor.rgb+=vec3(.17,.049,.023)*gleam*(.7+.3*swirl);
      diffuseColor.rgb*=.76+.32*smoothstep(0.,.26,min(x,1.-x));
    `,
        );
    };
    scene.add(name, new T.Mesh(film.g, m), root);
  }
  // Cross-sections through the ends close the liquid below each cut rim.
  // mouth contains the last complete contour at 15 degree intervals.
  for (const end of [false, true]) {
    const cap = sheet(6, 24),
      clearance = section(end ? span : 0);
    for (let j = 0; j <= 24; j++) {
      const a = (2 * pi * j) / 24;
      const rad = (end ? channels[name].mouth[j % 24] : clearance) + 0.095;
      for (let i = 0; i <= cap.rows; i++) {
        const u = i / cap.rows,
          x = rad * u;
        v.copy(p)
          .addScaledVector(front, x * sin(a))
          .addScaledVector(side, x * cos(a))
          .addScaledVector(axis, (end ? 1 : -1) * 0.16 * (u * u - 1));
        cap.points.setXYZ(i * 25 + j, v.x, v.y, v.z);
      }
    }
    cap.finish();
    scene.add(name, new T.Mesh(cap.g, tissue(0x76101e, "fluid", 0.29, 2.1, 0.08)), root);
  }
  const paint = tissue(0xda1b24, "vessel", 0.28, 2.3, 0.058);
  paint.emissive.set(0x400410);
  const count = name === "inlet" ? 16 : 14;
  const red = scene.add(name, new T.InstancedMesh(disc(24), paint, count), root);
  const item = new T.Object3D();
  red.matrixAutoUpdate = false;
  red.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // Directions and relative size are illustrated. These two short paths do
  // not presume how one cell travels through the intervening capillary bed.
  return (beat: number, opening: number) => {
    gap.value = 1.31 * smooth(0.61, 1, opening);
    const phase = (beat - 0.056 * cos(2 * pi * beat)) * 0.41;
    drift.value = name === "inlet" ? -phase : phase;
    for (let i = 0; i < count; i++) {
      const t = (i / count + phase) % 1;
      const q = name === "inlet" ? 1 - t : t;
      const r = section(q * span);
      const angle = i * pi + 0.5 * sin(i * 1.32 + 5 * q);
      const size = Math.min(1.12, 0.58 * r) * (0.94 + 0.073 * cos(i * 3.2));
      const offset = Math.min(r * 0.37, 1.05);
      item.position
        .copy(p)
        .addScaledVector(side, offset * cos(angle))
        .addScaledVector(front, r * (0.11 + 0.18 * sin(angle)));
      norm
        .copy(front)
        .addScaledVector(axis, 1.08 * sin(i + 7 * q))
        .addScaledVector(side, 0.72 * cos(angle + q))
        .normalize();
      item.quaternion.setFromUnitVectors(up, norm);
      item.scale.setScalar(size);
      item.updateMatrix();
      red.setMatrixAt(i, item.matrix);
    }
    red.instanceMatrix.needsUpdate = true;
    red.boundingSphere = null;
  };
}

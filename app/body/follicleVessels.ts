import * as T from "three";
import { v3, sin, cos, pi, noise, tissue } from "./tissue";
import { type Section, disc, scatter, smallBall } from "./cells";

// Capillaries wind around the basal side. Two branches between the
// same inlet and outlet meet two smaller channels at shared junctions.
// These are illustrative paths, independent of measured perfusion.
const radius = 51.83;
function surface(a: number, z: number) {
  const r = Math.sqrt(radius ** 2 - z * z);
  return v3(r * sin(a), -r * cos(a), z);
}
function equator(a: number, upper: boolean) {
  const z = -7.4 + 1.3 * sin(3 * a) + 1.03 * sin(7 * a) * cos(2 * a);
  const p = surface(a, z);
  if (upper) p.y *= -1;
  return p;
}
export function capillaryPaths() {
  const trunk = (upper: boolean) => {
    const arc = Array.from({ length: 41 }, (_, i) => equator((pi * (i - 20)) / 40, upper));
    if (!upper) {
      arc.unshift(v3(-75, -5.47, -9), v3(-63, -3.5, -7), v3(-55.41, -1.41, arc[0].z));
      arc.push(v3(56.55, -1, arc[arc.length - 1].z), v3(64, -1.44, -7.3), v3(76, 3.32, -6.9));
    }
    return new T.CatmullRomCurve3(arc);
  };
  const behind = (a: number, front: boolean) => {
    const start = equator(a, false),
      end = equator(a, true);
    const arc = Array.from({ length: 19 }, (_, j) => {
      const u = j / 18,
        h = pi * u;
      const q = start.clone().lerp(end, u);
      q.z += (front ? 1 : -1) * sin(h) * 53;
      q.x += 5.2 * sin(h * 3);
      return q.setLength(radius);
    });
    return new T.CatmullRomCurve3(arc);
  };
  return [trunk(false), trunk(true), behind((-pi * 8) / 40, false), behind((pi * 8) / 40, true)];
}
export function follicleVessels(d: Section, cut: T.Plane, output: { value: number }) {
  const routes = capillaryPaths();
  const m = tissue(0xbf3943, "fluid", 0.36, 1.8, 0.016);
  m.transparent = true;
  m.opacity = 0.36;
  m.depthWrite = false;
  m.clippingPlanes = [cut];
  const prior = m.onBeforeCompile;
  m.customProgramCacheKey = () => "capillary-bathing-follicle";
  m.onBeforeCompile = (s, r) => {
    prior.call(m, s, r);
    s.uniforms.hormone = output;
    s.fragmentShader =
      "uniform float hormone;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      float nearWall=1.-smoothstep(48.,51.5,length(posLocal));
      float lit=hormone*nearWall;
      diffuseColor.rgb+=vec3(.36,.23,.06)*lit;
      totalEmissiveRadiance+=vec3(.42,.32,.075)*lit;
      diffuseColor.a*=1.+.54*nearWall;
      #include <roughnessmap_fragment>
    `,
      );
  };
  const red = tissue(0xcb2234, "vessel", 0.42, 4, 0.017);
  red.clippingPlanes = [cut];
  const cells = d.add("red", new T.InstancedMesh(disc(), red, 120));
  const lining = tissue(0x8f415b, "vessel", 0.4, 2, 0.017);
  lining.clippingPlanes = [cut];
  const nuclei = scatter(d, "vessel", smallBall(), lining, 142);
  const a = v3(),
    tangent = v3(),
    temp = new T.Object3D(),
    up = v3(0, 1, 0);
  for (const [j, path] of routes.entries()) {
    const r = j < 2 ? 4.29 : 3.64;
    d.add("vessel", new T.Mesh(new T.TubeGeometry(path, 126, r, 22), m)).renderOrder = 3;
    const n = j < 2 ? 33 : 21;
    const frames = path.computeFrenetFrames(n, false);
    for (let i = 0; i < n; i++) {
      const angle = noise(i * 2 + j * 5) * pi * 2;
      path.getPointAt(i / n, a);
      a.addScaledVector(frames.normals[i], 0.92 * r * cos(angle)).addScaledVector(
        frames.binormals[i],
        0.92 * r * sin(angle),
      );
      nuclei.put(a.x, a.y, a.z, 0.57, 1.42, 0.63, angle);
    }
  }
  nuclei.end();
  return (phase: number) => {
    let at = 0;
    for (const [j, path] of routes.entries()) {
      const count = j === 0 ? 23 : j === 1 ? 18 : 12;
      for (let i = 0; i < count; i++) {
        const h = noise(i * 3 + j) * 0.18;
        const u = ((i + h) / count + phase * (j < 2 ? 1.76 : 2.08)) % 1;
        // A small gap keeps the cells from overlapping the larger
        // channel where the branches meet.
        const s = j === 0 ? u : j === 1 ? 0.046 + 0.908 * u : 0.07 + 0.86 * (j === 3 ? 1 - u : u);
        path.getPointAt(s, temp.position);
        path.getTangentAt(s, tangent);
        temp.quaternion.setFromUnitVectors(up, tangent);
        temp.rotateX(0.23 * cos(i * 2.3 + j));
        temp.rotateZ(0.29 * sin(i * 4 + 12 * s));
        const size = (j < 2 ? 3.31 : 2.99) + 0.16 * sin(i + 5 * s);
        temp.scale.set(size, size * 1.13, size);
        temp.updateMatrix();
        cells.setMatrixAt(at++, temp.matrix);
      }
    }
    cells.count = at;
    cells.instanceMatrix.needsUpdate = true;
    cells.boundingSphere = null;
  };
}

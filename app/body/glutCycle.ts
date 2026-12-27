import * as T from "three";
import { smooth } from "./tissue";
import { protein } from "./muscleProteins";

// A teaching motion. The resting ribbon is the 7WSM chain A trace.
// Its first and second sets of six helices flank the pocket. Use two
// smoothly joined rotations, keeping the intracellular link continuous.
// These exaggerated poses are not experimental structures.
export function carrierRibbon() {
  const g = protein("glut");
  const p = g.getAttribute("position"),
    uv = g.getAttribute("uv");
  const color = new T.BufferAttribute(new Float32Array(3 * p.count), 3);
  const one = new T.Color(0xbe8dff),
    two = new T.Color(0x8761eb),
    shade = new T.Color();
  const outside = p.clone(),
    shut = p.clone(),
    inside = p.clone();
  for (let k = 0; k < p.count; k++) {
    // One continuous run. The connecting region lies between the two
    // transmembrane bundles, on the cytoplasmic side.
    const side = 1 - 2 * smooth(0.439, 0.558, uv.getX(k));
    const x = p.getX(k),
      y = p.getY(k),
      z = p.getZ(k);
    shade.copy(one).lerp(two, (1 - side) / 2);
    color.setXYZ(k, shade.r, shade.g, shade.b);
    const bias = (yaw: number, widen: number, shape: T.BufferAttribute | T.InterleavedBufferAttribute) => {
      const theta = yaw * side,
        s = Math.sin(theta),
        c = Math.cos(theta);
      const t = y + 0.24;
      const lip = (1 - smooth(1.2, 2.85, Math.abs(z))) * (1 - smooth(0.45, 2.6, Math.abs(y)));
      shape.setXYZ(k, x, t * c - z * s - 0.24, z * c + t * s + side * lip * widen);
    };
    bias(0.39, 0.435, outside);
    bias(0.123, 0.115, shut);
    bias(-0.16, 0.18, inside);
  }
  const shapes = [outside, shut, inside];
  g.setAttribute("color", color);
  g.morphAttributes.position = shapes;
  const normals = shapes.map((positions) => {
    const temp = new T.BufferGeometry().setIndex(g.index).setAttribute("position", positions);
    temp.computeVertexNormals();
    return temp.getAttribute("normal");
  });
  g.morphAttributes.normal = normals;
  return g;
}

// Both edges are closed for a short interval. Glucose waits at the
// shared pocket until the cytoplasmic side opens.
export function carrierStep(u: number) {
  const caught = smooth(0.005, 0.32, u);
  const sealed = smooth(0.32, 0.465, u);
  const inner = smooth(0.535, 0.72, u);
  const released = smooth(0.72, 1, u);
  return { caught, released, outside: 1 - sealed, shut: sealed - inner, inside: inner };
}

export function turnCarrier(m: T.Mesh, step: ReturnType<typeof carrierStep>, active: number) {
  const w = m.morphTargetInfluences!;
  w[0] = active * step.outside;
  w[1] = active * step.shut;
  w[2] = active * step.inside;
}

// The ring is enlarged in the fluid. Bring it closer to its relative
// scale as it sits inside the protein, then make it easy to follow again.
export function passRing(ring: T.Mesh, step: ReturnType<typeof carrierStep>, height: number, end: number) {
  const { caught, released } = step;
  ring.position.y = height * (1 - caught) + end * released - 0.17 * (caught - released);
  ring.scale.setScalar(1 - 0.445 * (caught - released));
}

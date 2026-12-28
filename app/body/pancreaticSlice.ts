import * as T from "three";
import { pancreaticBed } from "./pancreaticBed";
import { contour, section } from "./incision";
import { outerPaint } from "./biliary";
import type { Section } from "./cells";

// The tail of this atlas lies almost 40 mm behind the neck. Follow the
// bend of the duct through the display geometry in a curved reformat.
// This approximating surface is for revealing the duct, not a surgical plane.
export const depthAt = (x: number) =>
  38 - 37 / (1 + Math.exp((26 - x) / 10)) - 19 / (1 + Math.exp((x + 31) / 6));
export const levelAt = (amount: number) => 15.003 - 18.59 * amount;

function curled(loops: T.Vector2[][], z: number) {
  const base = section(loops),
    a = base.getAttribute("position"),
    index = base.index!;
  const points: number[] = [];
  const vertex = (j: number) => new T.Vector2(a.getX(j), a.getY(j));
  const emit = (p: T.Vector2) => points.push(p.x, p.y, z + depthAt(p.x));
  // Triangulation can span the entire gland. Subdivide in x so the
  // new face follows the organ even across long interior triangles.
  function bend(a: T.Vector2, b: T.Vector2, c: T.Vector2) {
    const ab = Math.abs(a.x - b.x),
      bc = Math.abs(b.x - c.x),
      ca = Math.abs(c.x - a.x);
    if (Math.max(ab, bc, ca) < 3.5) {
      emit(a);
      emit(b);
      emit(c);
      return;
    }
    if (bc >= ab && bc >= ca) [a, b, c] = [b, c, a];
    else if (ca >= ab) [a, b, c] = [c, a, b];
    const middle = a.clone().lerp(b, 0.5);
    bend(a, middle, c);
    bend(middle, b, c);
  }
  for (let j = 0; j < index.count; j += 3)
    bend(vertex(index.getX(j)), vertex(index.getX(j + 1)), vertex(index.getX(j + 2)));
  base.dispose();
  const face = new T.BufferGeometry();
  face.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  face.computeVertexNormals();
  return face;
}
export function pancreasWall(s: Section, source: T.BufferGeometry) {
  const g = source.clone();
  const chart = g.clone();
  const p = chart.getAttribute("position");
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) - depthAt(p.getX(i)));
  const cut = { value: levelAt(0) };
  const mat = outerPaint(true, 0xd78c5d);
  const prepare = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "pancreas-wall";
  mat.onBeforeCompile = (sh, r) => {
    prepare.call(mat, sh, r);
    sh.uniforms.sectionZ = cut;
    sh.fragmentShader =
      "uniform float sectionZ;\n" +
      sh.fragmentShader.replace(
        "#include <color_fragment>",
        `
     float centre=38.-37./(1.+exp((26.-posLocal.x)/10.))-19./(1.+exp((posLocal.x+31.)/6.));
     if(posLocal.z-centre>sectionZ)discard;
     #include <color_fragment>
    `,
      );
  };
  const skin = s.add("surface", new T.Mesh(g, mat));
  const bed = pancreaticBed(s.group);
  const m = bed.material;
  const face = s.add("tissue", new T.Mesh(new T.BufferGeometry(), m));
  let last = -1;
  return {
    skin,
    face,
    update(amount: number) {
      if (last === amount) return;
      last = amount;
      cut.value = levelAt(amount);
      const loops = amount ? contour(chart, "z", cut.value) : [];
      face.visible = loops.length > 0;
      if (face.visible) {
        face.geometry.dispose();
        face.geometry = curled(loops, cut.value);
      }
    },
    visible(p: T.Vector3) {
      return p.z - depthAt(p.x) <= cut.value;
    },
    dispose() {
      bed.dispose();
      chart.dispose();
    },
  };
}

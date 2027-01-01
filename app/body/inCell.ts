import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { assembly, occupiedChain } from "./hemoglobin";
import { globinGeometry } from "./globinSurface";
import { markerVertices } from "./micro";
import { diorama, smooth } from "./tissue";

type Cell = T.Mesh<T.BufferGeometry>;

// Cut just the facing membrane. The far face forms the base of the window
// even as the cup turns. The radius is in scene units at the moving cell.
export function cellAperture(m: T.MeshStandardMaterial) {
  const aperture = { value: 0 };
  const skin = m.onBeforeCompile;
  const base = m.customProgramCacheKey();
  m.customProgramCacheKey = () => base + "-travelling-cell";
  m.onBeforeCompile = (shader, renderer) => {
    skin(shader, renderer);
    shader.uniforms.aperture = aperture;
    shader.vertexShader =
      "varying vec3 centerLine;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
    centerLine=normalize(-(modelViewMatrix*vec4(0.,0.,0.,1.)).xyz);`,
      );
    shader.fragmentShader =
      "uniform float aperture;varying vec3 centerLine;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    if(aperture>0.){
      float r=length(cross(vViewPosition,centerLine));
      if(gl_FrontFacing){
        if(r<aperture) discard;
        outgoingLight+=vec3(.62,.20,.069)*(1.-smoothstep(.0,.013,r-aperture));
      }else{
        outgoingLight=outgoingLight*vec3(.57,.35,.42)+vec3(.041,.002,.004);
      }
    }
    #include <opaque_fragment>`,
      );
  };
  return (r: number) => {
    const side = r > 0 ? T.DoubleSide : T.FrontSide;
    if (m.side !== side) {
      m.side = side;
      m.needsUpdate = true;
    }
    aperture.value = r;
  };
}
export const inCellRadius = (cut: number) => 0.328 * smooth(0.02, 1, cut);

// These magnified tetramers are a sample. The opposite lathe vertices
// coincide in x and z through all morphs. Interpolating between them keeps
// the sample inside the changing thickness of the moving cell.
export function cellContents(
  d: ReturnType<typeof diorama>,
  parent: T.Group,
  shape: T.BufferGeometry,
  unitScale = 1,
) {
  const chains = assembly();
  const shells = chains.map((c, i) => globinGeometry(i, c.center)),
    protein = mergeGeometries(shells);
  for (const g of shells) g.dispose();
  const placements = [
    [0, 0.95, 0.51, 0.00485],
    [0.12, 0.777, 0.58, 0.00225],
    [0.23, 0.812, 0.66, 0.00241],
    [0.32, 0.762, 0.66, 0.0021],
    [0.427, 0.8, 0.66, 0.0025],
    [0.54, 0.768, 0.67, 0.0024],
    [0.632, 0.813, 0.58, 0.0026],
    [0.742, 0.765, 0.52, 0.0024],
    [0.864, 0.8, 0.55, 0.00225],
    [0.042, 0.794, 0.54, 0.00203],
    [0.49, 0.862, 0.52, 0.00241],
    [0.981, 0.708, 0.4, 0.00173],
    [0.063, 0.755, 0.19, 0.00181],
    [0.81, 0.854, 0.18, 0.00182],
  ];
  // Magnification can lift the near surface of a protein above the
  // membrane. Draw it only through the same moving aperture.
  const clip = { value: 0 },
    origin = { value: new T.Vector3() };
  function throughWindow(m: T.MeshStandardMaterial) {
    m.customProgramCacheKey = () => "through-cell";
    m.onBeforeCompile = (shader) => {
      shader.uniforms.lensOrigin = origin;
      shader.uniforms.lensRadius = clip;
      shader.fragmentShader =
        "uniform vec3 lensOrigin;uniform float lensRadius;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
       vec3 sightLine=normalize((viewMatrix*vec4(lensOrigin,1.)).xyz);
       if(length(cross(vViewPosition,sightLine))>lensRadius) discard;
       #include <opaque_fragment>`,
        );
    };
  }
  const points = placements.map(([u, v, ratio, scale], i) => {
    const [a, b] = markerVertices(shape, [
      [u, v],
      [u, 1 - v],
    ]);
    const m = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
    throughWindow(m);
    const shell = d.add("globin-" + (i + 1), new T.Mesh(protein, m), parent);
    shell.renderOrder = 2;
    return { a, b, ratio, scale, shell };
  });
  const blue = new T.MeshStandardMaterial({
    color: 0x96f6ff,
    emissive: 0x159aac,
    emissiveIntensity: 0.91,
    roughness: 0.28,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  throughWindow(blue);
  const atoms = d.add("bound", new T.InstancedMesh(new T.SphereGeometry(1, 12, 8), blue, 8), parent);
  atoms.renderOrder = 6;
  const pairs = chains.map(({ oxygen }) => {
    const center = oxygen[0].clone().lerp(oxygen[1], 0.5),
      axis = oxygen[1].clone().sub(oxygen[0]).setLength(3.7);
    return [center.clone().sub(axis), center.clone().add(axis)];
  });
  const at = new T.Vector3(),
    other = new T.Vector3(),
    spin = new T.Euler(),
    atom = new T.Object3D(),
    center = new T.Vector3();
  const hide = () => {
    for (const { shell } of points) shell.visible = false;
    atoms.visible = false;
  };
  hide();
  let radius = 0;
  return {
    hide,
    hit(ray: T.Raycaster) {
      return atoms.visible && ray.ray.distanceToPoint(center) < radius
        ? ray.intersectObjects(
            points.map((p) => p.shell),
            false,
          )[0]?.object.name
        : undefined;
    },
    show(
      cell: Cell,
      cut: number,
      chosen: number,
      sites: number,
      phase: number,
      aperture = inCellRadius(cut),
    ) {
      radius = aperture;
      cell.getWorldPosition(center);
      origin.value.copy(center);
      clip.value = radius;
      const focus = points[chosen - 1]?.shell ?? points[0].shell;
      for (let i = 0; i < points.length; i++) {
        const { a, b, ratio, scale, shell } = points[i];
        cell.getVertexPosition(a, at);
        cell.getVertexPosition(b, other);
        shell.position
          .copy(at.lerp(other, ratio))
          .multiply(cell.scale)
          .applyQuaternion(cell.quaternion)
          .add(cell.position);
        shell.quaternion
          .setFromEuler(
            i
              ? spin.set(1.51 * i, 0.39 + 2.5 * i + 0.14 * Math.sin(6.28 * phase + i), 0.31 + 3.19 * i)
              : spin.set(0.267, 1.122, 0.653),
          )
          .premultiply(cell.quaternion);
        shell.scale.setScalar(scale * unitScale * cell.scale.x * smooth(0.03, 0.59, cut));
        shell.visible = true;
        const dim = !!chosen && shell !== focus;
        const m = shell.material;
        if (m.transparent !== dim || m.depthWrite === dim) {
          m.depthWrite = !dim;
          m.transparent = dim;
          m.needsUpdate = true;
        }
        m.opacity = dim ? 0.18 : 1;
        m.color.setScalar(shell === focus ? 1.16 : 0.67);
      }
      blue.opacity = 1;
      atoms.visible = true;
      let n = 0;
      const size = focus.scale.x;
      for (let i = 0; i < 4; i++) {
        if (!occupiedChain(i, sites)) continue;
        for (const p of pairs[i]) {
          atom.position.copy(p).multiplyScalar(size).applyQuaternion(focus.quaternion).add(focus.position);
          atom.scale.setScalar(3.42 * size * smooth(0.3, 0.58, cut));
          atom.updateMatrix();
          atoms.setMatrixAt(n++, atom.matrix);
        }
      }
      atoms.count = n;
      atoms.instanceMatrix.needsUpdate = true;
    },
  };
}

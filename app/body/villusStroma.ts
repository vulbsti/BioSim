import * as T from "three";
import { type Section } from "./cells";
import { v3, noise, smooth, sin, cos, sheet, tissue } from "./tissue";

// The exposed bed behind the capillary loops. Its sides follow the
// inner profile and the centre hollows around the lacteal. All distances
// are local to this specific villus, including its curve and lean.
export function villusStroma(
  scene: Section,
  parent: T.Group,
  contour: T.CatmullRomCurve3,
  bend: (x: number, y: number, z: number) => T.Vector3,
) {
  const point = (u: number, v: number, lift = 0) => {
    const { x: r, y } = contour.getPointAt(0.14 + u * 0.71);
    const w = 2 * v - 1;
    const ripple = 0.035 * sin(16 * y + 7 * w) + 0.027 * sin(32 * w - 31 * y) + 0.027 * cos(53 * y - 18 * w);
    return bend(r * 0.8 * w, y, r * (-0.435 + 0.54 * w * w + ripple + lift));
  };
  const pad = sheet(87, 46);
  const tone = new T.Color();
  for (let i = 0; i <= pad.rows; i++) {
    const u = i / pad.rows;
    for (let j = 0; j <= pad.columns; j++) {
      const v = j / pad.columns;
      const k = i * (pad.columns + 1) + j,
        p = point(u, v);
      pad.points.setXYZ(k, p.x, p.y, p.z);
      const edge = smooth(0.25, 0.5, Math.abs(v - 0.5));
      const light = (0.72 + 0.23 * sin(Math.PI * u) + 0.06 * cos(12 * u + 15 * v)) * (1 - 0.41 * edge);
      tone.setRGB(light, light * (0.79 + 0.11 * sin(28 * u + 9 * v)), light * 0.89);
      pad.color.setXYZ(k, tone.r, tone.g, tone.b);
    }
  }
  pad.finish();
  const mat = tissue(0xe48975, "mucosa", 0.52, 19, 0.0016);
  mat.transparent = true;
  mat.forceSinglePass = true;
  const paint = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "villus-stroma";
  mat.onBeforeCompile = (s, r) => {
    paint.call(mat, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      float fibres=tissueField(posLocal*vec3(12.,47.,24.)+.41*medium);
      float strand=1.-smoothstep(.016,.109,abs(fibres-.47));
      float weave=tissueField(posLocal*vec3(52.,9.,21.)+.34*medium);
      diffuseColor.rgb*=.70+.42*weave+.22*strand;
      diffuseColor.a*=.85+.15*medium;
      bumpHeight+=.48*strand+.31*weave;
      #include <roughnessmap_fragment>
    `,
    );
  };
  const bed = scene.add("selectedVillus", new T.Mesh(pad.g, mat), parent);
  bed.userData.stroma = true;
  bed.renderOrder = 1;
  const count = 136;
  const cellPaint = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.58, transparent: true });
  const cells = scene.add(
    "selectedVillus",
    new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), cellPaint, count),
    parent,
  );
  cells.renderOrder = 1.1;
  const place = new T.Object3D();
  // Some slender fibres run toward the tip. Shorter oval profiles
  // between them give the loose connective tissue a visible depth.
  for (let i = 0; i < count; i++) {
    const fibre = i < 21;
    const u = fibre ? 0.06 + 0.76 * noise(i + 21) : 0.024 + 0.936 * noise(i + 0.81);
    const v = fibre ? 0.5 + (i % 2 ? 1 : -1) * (0.11 + 0.145 * noise(i + 39)) : 0.06 + 0.88 * noise(i + 421);
    const span = fibre ? 0.022 + 0.037 * noise(i) : 0.0035 + 0.0048 * noise(i + 0.135);
    const radius = 0.008 + 0.011 * noise(i + 32);
    const start = point(u - span, v, 0.035),
      end = point(u + span, v + 0.026 * sin(i * 2), 0.035);
    place.position.lerpVectors(start, end, 0.5);
    place.scale.set(radius, start.distanceTo(end) * 0.5, radius * 0.87);
    place.quaternion.setFromUnitVectors(v3(0, 1, 0), end.sub(start).normalize());
    place.updateMatrix();
    cells.setMatrixAt(i, place.matrix);
    cells.setColorAt(
      i,
      tone.setHex(fibre ? 0xeea18a : 0x983f5a).multiplyScalar(0.73 + 0.52 * noise(i + 171)),
    );
  }
  return {
    bed,
    draw(visible: boolean, selected: boolean, other: boolean) {
      bed.visible = cells.visible = visible;
      if (!visible) return;
      mat.opacity = selected ? 1 : other ? 0.14 : 0.86;
      mat.depthWrite = !other;
      cellPaint.opacity = selected ? 1 : other ? 0.16 : 0.71;
      cellPaint.depthWrite = !other;
      mat.emissive.setHex(selected ? 0x662c22 : 0x160707);
    },
  };
}

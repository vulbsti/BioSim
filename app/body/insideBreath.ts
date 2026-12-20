import * as T from "three";
import { passageEye } from "./insideBend";
import { inspiredPath, noseOffset } from "./airCurrent";
import { v3, smooth } from "./tissue";
import type { Section } from "./cells";
import type { Breath } from "./breathing";

// The same track in either direction. Position is independent of
// the breath. The viewer can stay at the folds while the air reverses.
const route = inspiredPath(false);
export function alongAirway(u: number) {
  const d = 17 + u * (route.getLength() - 38);
  const eye = route.getPointAt(d / route.getLength());
  const aim = route.getPointAt((d + 10) / route.getLength());
  // Align the last stretch with the centre between the main bronchi.
  for (const p of [eye, aim]) p.z -= 5.48 * (1 - smooth(1361, 1411, p.y));
  const back = eye.clone().sub(aim).normalize();
  // Keep left and right stable through the near-vertical descent.
  const up = back
    .clone()
    .cross(v3(1, 0, 0))
    .normalize();
  const right = up.clone().cross(back);
  const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
  return { eye, aim, frame: new T.Matrix4().makeBasis(right, up, back).setPosition(pivot).invert() };
}

export function insideBreath(s: Section, root: T.Group, upper: T.Group) {
  const state = { value: new T.Vector3() };
  const lights = s.group.children.filter((o): o is T.Light => o instanceof T.Light && o.visible);
  const intensity = lights.map((l) => l.intensity);
  const lamp = new T.PointLight(0xffd6b3, 17, 48, 1.48);
  const surround = s.add(
    "",
    new T.Mesh(
      new T.SphereGeometry(57, 24, 15),
      new T.MeshBasicMaterial({ side: T.BackSide, color: 0x2e070b, fog: false }),
    ),
  );
  s.group.add(lamp);
  lamp.visible = surround.visible = false;
  const clear: T.Mesh[] = [],
    streams: T.Mesh[] = [];
  root.traverse((m) => {
    if (!(m instanceof T.Mesh)) return;
    if (m.userData.current) streams.push(m);
    if (["FJ2440", "FJ2808", "FJ2775", "FJ2792", "FJ2772"].includes(m.userData.reference)) clear.push(m);
    if (
      !["passage", "throat", "smell", "left-main", "right-main", "flap", "vestibule"].includes(m.name) ||
      m.userData.septum
    )
      return;
    const paint = m.material as T.MeshStandardMaterial;
    const compile = paint.onBeforeCompile;
    const offset = m.parent === upper ? noseOffset : v3();
    paint.customProgramCacheKey = () => "airway-inside";
    paint.onBeforeCompile = (shader, renderer) => {
      compile.call(paint, shader, renderer);
      shader.uniforms.airPulse = state;
      shader.uniforms.upperShift = { value: offset };
      shader.fragmentShader =
        "uniform vec3 airPulse;\nuniform vec3 upperShift;\n" +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
        #include <color_fragment>
        if(airPulse.z>0.){
           vec3 q=posLocal+upperShift;
           float d=93.-max(-10.,q.z)+max(0.,1565.-q.y);
           float bend=.6*sin(q.x*.69+q.z*.24+q.y*.22);
           float band=pow(.5+.5*cos(.182*d-22.*airPulse.x+bend),7.);
           vec3 tone=mix(vec3(.13,.99,1.),vec3(1.,.7,.27),airPulse.y);
           diffuseColor.rgb=mix(diffuseColor.rgb,tone,airPulse.z*band*.54);
        }
      `,
        );
    };
  });
  let last = -1;
  return (inside: boolean, u: number, b: Breath, branch?: { frame: T.Matrix4; clearance: number }) => {
    lamp.visible = surround.visible = inside;
    lights.forEach((l, i) => (l.intensity = intensity[i] * (inside ? 0.345 : 1)));
    clear.forEach((m) => (m.visible = !inside));
    if (inside) {
      surround.material.opacity = 1;
      surround.material.transparent = false;
      surround.material.depthWrite = true;
      streams.forEach((m) => (m.visible = false));
      state.value.set(b.full, b.flow < 0 ? 1 : 0, smooth(0, 0.25, Math.abs(b.flow)));
      if (branch) {
        root.matrixAutoUpdate = false;
        root.matrix.copy(branch.frame);
        root.matrixWorldNeedsUpdate = true;
        lamp.position.set(-0.51, 0.44, -1.73);
        lamp.intensity = 41 * Math.pow(branch.clearance / 7.13, 1.48);
        last = -2;
        return;
      }
      if (u === last) return;
      const { frame, eye } = alongAirway(u);
      root.matrixAutoUpdate = false;
      root.matrix.copy(frame);
      root.matrixWorldNeedsUpdate = true;
      const slim = smooth(0, 18, eye.z);
      lamp.position.set(-0.51, 0.44, -1.73);
      const close = smooth(1474, 1492, eye.y) * (1 - smooth(1498, 1517, eye.y));
      lamp.intensity = 41 - 35 * slim - 21 * close;
      last = u;
    } else if (last !== -1) {
      state.value.setScalar(0);
      root.matrixAutoUpdate = true;
      root.updateMatrix();
      last = -1;
    }
  };
}

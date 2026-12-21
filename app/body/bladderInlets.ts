import * as T from "three";
import { pi, sin, cos, sat, smooth, tissue, v3, bump } from "./tissue";
import type { Section } from "./cells";
import { conduit } from "./ducts";

// One enlarged travelling pocket, followed by a closing ring. Each
// ureter has its own phase. Both respond to the single urine rate.
export function pocketAt(t: number, wave: number, side: number) {
  const phase = wave + (side > 0 ? 0.5 : 0);
  const offset = t - 1 - (phase - 0.25 - Math.round(phase - 0.25 - (t - 1) / 1.27)) * 1.27;
  const pocket = bump(offset / 0.135),
    ring = bump((offset + 0.165) / 0.083);
  return { pocket, ring };
}

// Shared by the moving ureter view and the enlarged bladder section.
// The collar and the plume follow the same arrival and volume gate.
export function inletMouth(scene: Section, side: number) {
  const id = side < 0 ? "right-inlet" : "left-inlet";
  // A translucent plume widens and mixes at its leading edge. Keep the
  // stream rooted at the opening and sample the same wave on every replay.
  const material = tissue(0xffe499, "fluid", 0.19, 0.17, 0.015);
  const base = material.onBeforeCompile;
  const jetPhase = { value: 0 };
  material.customProgramCacheKey = () => "ureter-jet";
  material.onBeforeCompile = function (shader, renderer) {
    base.call(this, shader, renderer);
    shader.uniforms.jetPhase = jetPhase;
    shader.fragmentShader =
      "uniform float jetPhase;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float u=surfaceUV.x;
      float az=6.283185*surfaceUV.y;
      float twist=6.283185*jetPhase;
      float streak=.5+.5*cos(az*5.+u*6.2+1.6*sin(9.*u+2.*az-twist));
      float wisps=.5+.5*sin(3.*az+12.*u-twist+1.42*sin(2.*az-7.*u+twist));
      float tint=pow(streak,2.1)*(.42+.58*wisps);
      float core=abs(dot(normal,normalize(vViewPosition)));
      float visible=(1.-smoothstep(.25+wisps*.33,1.,u))*(.44+.56*core);
      diffuseColor.a*=visible*(.44+.43*tint+.14*wisps);
      outgoingLight=vec3(.81,.46,.095)+vec3(1.02,1.24,1.16)*(tint+.68*wisps)+.18*outgoingLight;
      #include <opaque_fragment>`,
      );
  };
  material.transparent = true;
  material.opacity = 0.88;
  material.depthWrite = false;
  material.side = T.FrontSide;
  const stream = conduit(
    [
      [0, 0, 0],
      [-side * 1.8, 1.4, 3],
      [-side * 4, 3.5, 6.9],
      [-side * 8.7, 11.8, 13.8],
    ],
    (t) => 1.22 + 3.28 * t + 0.22 * sin(13 * t),
    46,
    23,
  );
  const jet = scene.add(id, new T.Mesh(stream, material));
  jet.renderOrder = 3;
  const mouthPaint = tissue(0xffb187, "vessel", 0.31, 1.2, 0.061);
  const capPaint = tissue(0x611c17, "vessel", 0.47, 0.84, 0.055);
  const mouth = scene.add(id, new T.Mesh(new T.TorusGeometry(2.15, 0.63, 13, 36), mouthPaint));
  const cap = scene.add(id, new T.Mesh(new T.SphereGeometry(1, 23, 14), capPaint));
  const lip = scene.add(id, new T.Mesh(new T.TorusGeometry(2.98, 0.53, 12, 45), mouthPaint));
  function join(x: number, y: number, z: number) {
    mouth.position.set(x, y, z);
    mouth.rotation.set(-0.31, -side * 0.55, side * 0.19);
    cap.position.set(x, y, z - 0.24);
    cap.rotation.copy(mouth.rotation);
    lip.position.copy(mouth.position);
    lip.position.z -= 0.285;
    lip.rotation.copy(mouth.rotation);
    jet.position.set(x, y, z + 0.51);
  }
  function update(wave: number, speed: number, amount: number, opening: number) {
    const arriving = pocketAt(1, wave, side).pocket;
    // The broad skirt of the illustrated pocket softens the wall, but
    // should not eject a jet while the crest is still upstream.
    const gate = smooth(0.55, 1, arriving) * sat(3 * speed);
    const h = 0.35 + 0.415 * gate;
    lip.scale.set(1.06, h + 0.076, 1);
    mouth.scale.set(1.11, h, 1);
    cap.scale.set(2.39, 2.07 * h, 0.54);
    jet.visible = amount > 6 && opening > 0.15 && gate > 0.032;
    jet.scale.set(0.46 + 0.94 * gate, 0.3 + 1.05 * gate, 0.24 + 1.11 * gate);
    jetPhase.value = wave * 8;
  }
  return { join, update, mouthPaint, capPaint, material, jet, mouth, lip, cap };
}

export function bladderInlet(scene: Section, side: number) {
  const id = side < 0 ? "right-inlet" : "left-inlet";
  const finish = tissue(0xcb7c57, "vessel", 0.39, 0.86, 0.082);
  finish.vertexColors = true;
  const duct = conduit(
    [
      [side * 42, 54, -24],
      [side * 44, 45, -27],
      [side * 44.12, 32, -26.5],
      [side * 46, 16, -30],
      [side * 43, 2, -32],
      [side * 35, -6.4, -29],
      [side * 24, -11.5, -23.45],
      [side * 13, -20, -10],
    ],
    (t) => 2.56 - 0.21 * t + 0.12 * sin(t * 14 + side),
    84,
    18,
  );
  const colors = new T.BufferAttribute(new Float32Array(duct.attributes.position.count * 3).fill(1), 3);
  duct.setAttribute("color", colors);
  const entry = inletMouth(scene, side);
  const { mouthPaint, capPaint, material } = entry;
  const top = duct.parameters.path.getPointAt(0);
  const rim = scene.add(id, new T.Mesh(new T.TorusGeometry(1.79, 0.67, 9, 23), mouthPaint));
  rim.position.copy(top);
  const axis = duct.parameters.path.getTangentAt(0);
  rim.quaternion.setFromUnitVectors(v3(0, 0, 1), axis);
  const lumen = scene.add(id, new T.Mesh(new T.CircleGeometry(1.79, 24), capPaint));
  lumen.position.copy(top).addScaledVector(axis, 0.43);
  lumen.quaternion.copy(rim.quaternion);
  scene.add(id, new T.Mesh(duct, finish));
  const paints = [finish, mouthPaint, capPaint, material];
  const centers = Array.from({ length: 85 }, (_, i) => duct.parameters.path.getPointAt(i / 84));
  const pos = duct.attributes.position;
  const offsets = Array.from({ length: pos.count }, (_, i) =>
    v3()
      .fromBufferAttribute(pos, i)
      .sub(centers[Math.floor(i / 19)]),
  );
  const toward = v3(),
    rest = v3(13 * side, -20, -10);
  let changed = true,
    prev = -1,
    last = -1;
  function join(x: number, y: number, z: number) {
    toward.set(x, y, z).sub(rest);
    entry.join(x, y, z);
    changed = true;
  }
  function update(_dt: number, wave: number, speed: number, amount: number, opening: number) {
    entry.update(wave, speed, amount, opening);
    if (!changed && prev === wave && last === speed) return;
    prev = wave;
    last = speed;
    changed = false;
    for (let i = 0; i <= 84; i++) {
      const t = i / 84,
        p = centers[i],
        d = smooth(0.23, 1, t);
      const q = pocketAt(t, wave, side);
      const active = sat(speed * 3);
      const rise = active * q.pocket,
        rest = active * q.ring;
      const scale =
        (1 + 0.034 * cos(t * 16) + smooth(0.01, 0.056, t) * (rise * 0.43 - rest * 0.27)) *
        (1 - 0.71 * smooth(0.954, 1, t));
      for (let j = 0; j <= 18; j++) {
        const k = i * 19 + j,
          offset = offsets[k];
        pos.setXYZ(
          k,
          p.x + toward.x * d + offset.x * scale,
          p.y + toward.y * d + offset.y * scale,
          // Approach from behind the fold. The terminal ring must not
          // project forward of the mouth as the reservoir flattens.
          p.z +
            toward.z * d +
            offset.z * scale -
            5.1 * smooth(0.69, 0.87, t) * (1 - smooth(0.91, 1, t)) -
            1.1 * d,
        );
        colors.setXYZ(
          k,
          1 + 0.71 * rise - 0.34 * rest,
          0.871 + 1.83 * rise - 0.36 * rest,
          0.79 + 0.46 * rise - 0.26 * rest,
        );
      }
    }
    pos.needsUpdate = colors.needsUpdate = true;
    duct.computeVertexNormals();
    duct.boundingSphere = null;
  }
  return { side, join, update, paints };
}

import * as T from "three";
import { cellGeometry } from "./micro";
import { noise, sin, cos, pi, sat, type InteriorScene } from "./tissue";

export const bloodWindows = [
  { kind: "before", key: "feed", point: [-55, 812, 36], scale: 2.66 },
  { kind: "after", key: "drain", point: [49, 749, 12], scale: 2.66 },
] as const;
// Two representative blood samples, always the same number and shapes of
// cells. Saturation affects optical color. The number below is content.
export function bloodSample(returning: boolean): InteriorScene {
  const group = new T.Group();
  const source = cellGeometry();
  const cellTone = new T.MeshStandardMaterial({ roughness: 0.29, metalness: 0.025, side: T.DoubleSide });
  const warm = new T.Color(0xee2f21),
    depleted = new T.Color(0x760b27);
  const plasma = new T.Mesh(
    new T.PlaneGeometry(4, 4),
    new T.ShaderMaterial({
      vertexShader: `varying vec2 tc;void main(){tc=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader: `varying vec2 tc;void main(){gl_FragColor=vec4(vec3(.28,.05,.04)*(.29+.64*abs(tc.x-.5)),1.);}`,
    }),
  );
  plasma.position.z = -1.2;
  group.add(plasma);
  const light = new T.DirectionalLight(0xffebcf, 2.04),
    rim = new T.DirectionalLight(0xff9075, 2.63);
  light.position.set(-2, 2, 3);
  rim.position.set(3, 0, -2);
  group.add(light, rim, new T.HemisphereLight(0xffebea, 0x792d39, 1.1));
  const cells = Array.from({ length: 35 }, (_, i) => {
    const m = new T.Mesh(source, cellTone);
    const row = i % 7,
      col = Math.floor(i / 7);
    const r = 0.735 + 0.162 * noise(i);
    m.scale.set(r, r * 0.9, r);
    group.add(m);
    const base = (row + noise(i) * 0.34 + (col % 2) * 0.45) / 7;
    return {
      m,
      col,
      base,
      x: [0.01, -0.82, 0.84, -0.41, 0.41][col],
      z: [0.48, 0.11, 0.04, -0.72, -0.76][col],
    };
  });
  let clock = 0;
  return {
    group,
    pick: () => undefined,
    dispose() {
      source.dispose();
      cellTone.dispose();
      plasma.geometry.dispose();
      plasma.material.dispose();
    },
    update(f, dt) {
      const full = (returning ? f.muscleSaturation : f.inletSaturation) / 100;
      cellTone.color.copy(depleted).lerp(warm, sat(full) ** 1.7);
      clock = (clock + dt * (0.31 + 0.57 * Math.sqrt(f.muscleFlow))) % 100;
      for (const { m, col, base, x, z } of cells) {
        const t = base + clock * (0.3 - 0.02 * col);
        const y = ((t % 1) - 0.5) * 5.84;
        const wave = 2 * pi * t;
        m.position.set(x + 0.048 * sin(wave), returning ? y : -y, z + 0.076 * cos(wave));
        m.rotation.set(
          1.04 + 0.36 * sin(wave + col) + 0.37 * sin(11 * base),
          2 * wave,
          (col - 2) * 0.27 + 0.4 * cos(wave + base * 14),
          "ZXY",
        );
      }
    },
  };
}

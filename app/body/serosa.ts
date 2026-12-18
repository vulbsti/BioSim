import * as T from "three";
import { noise, pi, sin, cos, sat, smooth, tissue } from "./tissue";

// An illustrative supply on the serosal surface. Paired trunks follow the
// lesser and greater curvatures. Side branches taper over the two faces.
// Draw once in wall coordinates, so squeezing and cutting displace both
// the tissue and its vessels. The anatomical trunks live in Connections.
export function serosaMap() {
  const n = 1280;
  const ink = new Uint8Array(n * n * 4).fill(255);
  let seed = 251;
  const rand = () => noise(seed++);
  function paint(x: number, y: number, radius: number, vein: boolean) {
    const extent = 1.9 * radius + 1;
    for (let i = Math.max(0, Math.floor(x - extent)); i <= Math.min(n - 1, x + extent); i++) {
      for (let j = Math.floor(y - extent); j <= y + extent; j++) {
        const d = Math.sqrt((x - i) ** 2 + (y - j) ** 2);
        if (d > extent) continue;
        const core = (1 - smooth(radius * 0.46, radius + 0.65, d)) * Math.min(0.88, radius * 0.93);
        const shade = 0.24 * (1 - smooth(radius * 0.5, extent, d));
        const a = Math.min(0.96, core + shade);
        const k = 4 * (i + n * ((j + n) % n));
        // A soft falloff at the margins, with a fine central reflection.
        const tint = Math.max(0, 1 - d / (radius * 0.41)) * 0.16;
        ink[k] = Math.min(ink[k], 255 * (1 - a * ((vein ? 0.91 : 0.53) - tint)));
        ink[k + 1] = Math.min(ink[k + 1], 255 * (1 - a * ((vein ? 0.73 : 0.94) - tint)));
        ink[k + 2] = Math.min(ink[k + 2], 255 * (1 - a * ((vein ? 0.36 : 0.87) - tint)));
      }
    }
  }
  function branch(
    x: number,
    y: number,
    angle: number,
    span: number,
    r: number,
    vein: boolean,
    order: number,
  ) {
    const a0 = angle,
      phase = 2 * pi * rand(),
      fork = 0.44 + 0.24 * rand(),
      sign = rand() < 0.5 ? 1 : -1;
    const steps = Math.ceil(span);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const radius = r * (1 - 0.89 * t);
      paint(x, y, radius, vein);
      if (order && i === Math.floor(fork * steps)) {
        branch(
          x,
          y,
          angle + sign * (0.46 + 0.73 * rand()),
          span * (0.35 + 0.27 * rand()),
          radius * 0.84,
          vein,
          order - 1,
        );
      }
      if (order && i === Math.floor(0.27 * steps)) {
        branch(x, y, angle - sign * (0.55 + 0.47 * rand()), span * 0.39, radius * 0.68, vein, order - 1);
      }
      angle += 0.19 * (rand() - 0.5) + 0.034 * sin(phase + 5 * pi * t) + 0.032 * (a0 - angle);
      x += cos(angle);
      y += sin(angle);
    }
  }
  for (const greater of [true, false]) {
    const origin = greater ? 0.227 : 0.778;
    const start = Math.round((n * (greater ? 4.09 : 2.5)) / 17),
      stop = Math.round((n * 13.98) / 17);
    const line = (x: number) => n * origin + 6 * sin(x * 0.046) + 2.4 * cos(x * 0.133) + 6 * sin(x * 0.019);
    for (const vein of [true, false]) {
      const at = (x: number) => line(x) + (vein ? 14 + 3.1 * sin(0.091 * x) : 0);
      for (let x = start; x <= stop; x++) {
        const end = smooth(start, start + 88, x) * (1 - smooth(stop - 53, stop, x));
        paint(x, at(x), end * ((greater ? 7.5 : 6.3) + (vein ? 0.47 : 0) + 0.75 * cos(x * 0.023)), vein);
      }
      for (const side of [-1, 1]) {
        for (let x = start + 35 + rand() * 20; x < stop - 18; x += 39 + 47 * rand()) {
          const a = side * (1.54 + (rand() - 0.5) * 1.02);
          const span = (greater ? 316 : 255) * (0.64 + 0.45 * rand());
          branch(x, at(x), a, span, (vein ? 3.15 : 4.6) * (0.8 + rand() * 0.54), vein, 3);
        }
      }
    }
  }
  const texture = new T.DataTexture(ink, n, n);
  texture.generateMipmaps = true;
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearMipmapLinearFilter;
  texture.wrapT = T.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}
export function serosa(texture: T.DataTexture) {
  const m = tissue(0xe58978, "muscle", 0.291, 0.76, 0.078);
  m.map = texture;
  const compile = m.onBeforeCompile;
  m.customProgramCacheKey = () => "stomach-serosa";
  m.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "float vein=1.-smoothstep",
      `vec3 vascular=texture2D(map,vMapUv).rgb;
        bumpHeight += (1.-vascular.g)*2.65;
        diffuseColor.rgb *= vec3(.95,1.,.92)+.21*marbling;
        float fat = smoothstep(.54,.86,medium*.64+.36*pores)*smoothstep(.79,.999,abs(sin(surfaceUV.y*6.2831853+.04)));
        float limits=smoothstep(.16,.32,surfaceUV.x)*(1.-smoothstep(.76,.85,surfaceUV.x));
        diffuseColor.rgb=mix(diffuseColor.rgb,vascular*vec3(.89,.48,.19),.67*fat*limits);
        bumpHeight+=1.6*fat*limits;
        float vein=.32-.32*smoothstep`,
    );
  };
  return m;
}

import * as T from "three";
import { tissue } from "./tissue";

// One map on the moving liquid surface. Its four channels mark local
// examples of glucose, amino acid, fat product and water uptake. They
// share the contacts of the magnified symbols. Mass is tracked upstream.
const width = 512,
  height = 128;
export function intestinalCurrent() {
  const pixels = new Uint8Array(width * height * 4);
  const wakes = new T.DataTexture(pixels, width, height, T.RGBAFormat);
  wakes.minFilter = wakes.magFilter = T.LinearFilter;
  wakes.needsUpdate = true;
  // Contact with tissue darkens the liquid and bends the highlights.
  // Keep this independent of nutrient transfer, including in a quiet lumen.
  const rim = new Uint8Array(width * height);
  const meniscus = new T.DataTexture(rim, width, height, T.RedFormat);
  meniscus.minFilter = meniscus.magFilter = T.LinearFilter;
  meniscus.needsUpdate = true;
  function touch(uv: T.Vector2, strength: number) {
    const x = uv.x * width - 0.5,
      y = uv.y * height - 0.5;
    for (let j = Math.max(0, Math.floor(y - 4)); j <= Math.min(height - 1, y + 4); j++) {
      for (let i = Math.max(0, Math.floor(x - 5)); i <= Math.min(width - 1, x + 5); i++) {
        const dx = (i - x) / 4.1,
          dz = (j - y) / 3.4;
        const edge = 1 - dx * dx - dz * dz;
        if (edge > 0) {
          const k = j * width + i;
          rim[k] = Math.max(rim[k], 255 * strength * edge * edge);
        }
      }
    }
  }
  const drift = { value: 0 };
  // Draw a short fading streak in surface coordinates. An outlying
  // sample at one bank must never wrap around to the opposite bank.
  function stroke(channel: number, from: T.Vector2, to: T.Vector2, strength: number) {
    const dx = (to.x - from.x) * width,
      dy = (to.y - from.y) * height;
    const count = Math.min(24, Math.max(1, Math.ceil(Math.hypot(dx, dy))));
    for (let i = 0; i <= count; i++) {
      const t = i / count,
        x = from.x * width - 0.5 + dx * t,
        y = from.y * height - 0.5 + dy * t;
      const r = 1.54 + t * 1.9,
        peak = 255 * strength * t * (2 - t);
      for (let b = Math.max(0, Math.ceil(y - r)); b <= Math.min(height - 1, y + r); b++) {
        for (let a = Math.max(0, Math.ceil(x - r)); a <= Math.min(width - 1, x + r); a++) {
          const k = (b * width + a) * 4 + channel;
          const glow = 1 - ((x - a) ** 2 + (y - b) ** 2) / (r * r);
          if (glow > 0) pixels[k] = Math.max(pixels[k], peak * glow * glow);
        }
      }
    }
  }
  function skin(water: boolean) {
    const m = tissue(
      water ? 0x69bcc7 : 0xcc8746,
      water ? "fluid" : "chyme",
      water ? 0.145 : 0.235,
      1,
      water ? 0.062 : 0.096,
    );
    const compile = m.onBeforeCompile;
    m.customProgramCacheKey = () => (water ? "intestinal-water" : "intestinal-meal");
    m.onBeforeCompile = (shader, renderer) => {
      compile.call(m, shader, renderer);
      shader.uniforms.travel = drift;
      shader.uniforms.waterline = { value: meniscus };
      shader.uniforms.wetting = { value: wakes };
      shader.fragmentShader =
        "uniform float travel;uniform sampler2D wetting,waterline;\n" +
        shader.fragmentShader
          .replace(
            "vec3 q=posLocal*surfaceScale;",
            `
         // Motion is longitudinal in the passage. Offset adjacent
         // streams and curl around disturbances in the surface.
         vec2 uvFlow=surfaceUV;
         float bank=pow(abs(2.*uvFlow.y-1.),3.);
         float along=uvFlow.x*205.;
         float across=uvFlow.y*45.;
         vec3 q=vec3(along-travel,across,1.);
         float curl=tissueField(q*vec3(.064,.16,.055));
         q.y+=1.52*(curl-.5)+.48*sin(.52*q.x+.27*q.y);
         q.x+=bank*2.4+sin(.37*q.y+curl*3.)*2.2;
         vec4 wet=texture2D(wetting,uvFlow);
         float contact=max(max(wet.r,wet.g),max(wet.b,wet.a));
      `,
          )
          .replace(
            "#include <roughnessmap_fragment>",
            `
         float wake=tissueField(q*vec3(.26,1.42,.54)+1.22*medium);
         float strand=smoothstep(.52,.86,wake);
         float wave=smoothstep(.29,.77,curl+.31*(wake-.5));
         ${
           water
             ? `
            diffuseColor.rgb*=.55+.54*wave+.19*strand;
            diffuseColor.rgb+=vec3(.36,.68,.66)*wet.a;
         `
             : `
            diffuseColor.rgb*=vec3(.68,.54,.5)+vec3(.52,.71,.73)*wave;
            diffuseColor.rgb+=vec3(.21,.135,.045)*strand*wave;
            diffuseColor.rgb+=vec3(.77,.48,.045)*wet.r+vec3(.70,.13,.11)*wet.g+vec3(.91,.74,.50)*wet.b;
         `
         }
         float seal=texture2D(waterline,uvFlow).r;
         float rim=smoothstep(.06,.29,seal)*(1.-smoothstep(.32,.75,seal));
         diffuseColor.rgb*=1.-.59*seal;
         diffuseColor.rgb+=vec3(.084,.067,.043)*rim;
         bumpHeight=.27*bumpHeight+.40*wake+.57*curl+.72*contact+1.31*seal+.4*rim;
         #include <roughnessmap_fragment>
         roughnessFactor=max(.125,roughnessFactor-.045*strand-.067*contact-.084*rim);
      `,
          );
    };
    return m;
  }
  return {
    meal: skin(false),
    water: skin(true),
    stroke,
    touch,
    start(time: number) {
      drift.value = time * 14.8;
      pixels.fill(0);
      rim.fill(0);
      meniscus.needsUpdate = true;
      wakes.needsUpdate = true;
    },
    at(uv: T.Vector2) {
      const u = Math.min(width - 1, Math.floor(uv.x * width));
      const v = Math.min(height - 1, Math.floor(uv.y * height));
      const i = 4 * (v * width + u);
      return Math.max(pixels[i], pixels[i + 1], pixels[i + 2], pixels[i + 3]) > 60;
    },
    dispose() {
      wakes.dispose();
      meniscus.dispose();
    },
  };
}

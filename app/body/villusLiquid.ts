import * as T from "three";
import type { Section } from "./cells";
import type { intestinalState } from "./intestine";
import { liningPoint } from "./villusWall";
import { pi, sin, cos, sheet, tissue } from "./tissue";

// The cut is a meridian through the middle of the projection.
// Both tracers and the current follow it up, over the tip and down.
export function surfaceStream(u: number, v: number) {
  const { p, n } = liningPoint(1 - Math.abs(2 * u - 1), u < 0.5 ? pi / 2 : -pi / 2);
  const d = 4.9 + v * (42 + 5 * sin(22 * u));
  p.addScaledVector(n, d);
  p.z = -2.9 + v * (2.78 * cos(36 * u + v * 6.4) + 1.9 * sin(69 * u + 10 * v)) + 0.25 * sin(96 * u);
  return p;
}
export function fluidDrift(time: number, source: number) {
  return time * (0.42 + 0.46 * source);
}

// A section through the liquid around the brush. The outer edge fades
// into the surrounding passage. It isn't a measured depth or a free surface.
export function villusLiquid(s: Section) {
  const layer = sheet(140, 20);
  const juice = tissue(0xc37b3e, "fluid", 0.28, 0.44, 0.18);
  juice.depthWrite = false;
  juice.transparent = true;
  juice.opacity = 0.72;
  juice.forceSinglePass = true;
  const clock = { value: 0 },
    load = { value: 0 };
  const base = juice.onBeforeCompile;
  juice.customProgramCacheKey = () => "villus-liquid";
  juice.onBeforeCompile = (shader, renderer) => {
    base.call(juice, shader, renderer);
    shader.uniforms.drift = clock;
    shader.uniforms.filling = load;
    shader.fragmentShader =
      "uniform float drift,filling;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      float distanceOut=surfaceUV.y;
      float along=surfaceUV.x * 220.;
      float rate=0.64+.45*smoothstep(.0,.4,distanceOut);
      vec3 stream=vec3(along*.105-drift*rate, distanceOut*6.3, 1.3+drift*.095);
      float wake=tissueField(stream*.77);
      float fold=tissueField(stream*vec3(1.52,1.8,2.)+wake*1.07);
      float filaments=tissueField(stream*vec3(3.5,6.,3.)+wake*1.2+fold*.94);
      float glitter=tissueField(stream*vec3(17.,23.,4.)+filaments);
      float silk=smoothstep(.52,.86,filaments)*smoothstep(.34,.91,fold);
      float glint=smoothstep(.71,.87,glitter)*(.45+silk);
      float rim=1.-smoothstep(.00,.06,distanceOut);
      float fade=(1.-smoothstep(.35,1.,distanceOut+.12*wake))*smoothstep(.00,.076,min(surfaceUV.x,1.-surfaceUV.x));
      float grain=smoothstep(.62,.86,tissueField(stream*vec3(4.1,3.2,1.)+fold*.72));
      diffuseColor.rgb*=.23+.54*wake+.46*fold+filaments*.14;
      diffuseColor.rgb+=vec3(1.,.88,.67)*(.095*silk+.41*glint+.07*rim+.062*grain);
      diffuseColor.a*=fade*filling*(.73+.34*fold+.26*silk);
      bumpHeight=1.53*wake+.72*fold+.17*filaments+.078*glitter;
      #include <roughnessmap_fragment>`,
      );
  };
  // Leave the brush tips exposed for picking, even looking from the side.
  for (let i = 0; i <= layer.rows; i++) {
    const u = i / layer.rows;
    for (let j = 0; j <= layer.columns; j++) {
      const v = j / layer.columns;
      const p = surfaceStream(u, v);
      layer.points.setXYZ(i * (layer.columns + 1) + j, p.x, p.y, p.z);
    }
  }
  layer.finish();
  const pool = s.add("contents", new T.Mesh(layer.g, juice));
  pool.renderOrder = -1;
  pool.userData.lumen = true;
  const cast = pool.raycast.bind(pool);
  pool.raycast = (ray, hits) => {
    if (!pool.visible) return;
    const contact: T.Intersection[] = [];
    cast(ray, contact);
    for (const h of contact)
      if (h.uv && h.uv.y < 0.72 && h.uv.y > 0.036 && h.uv.x > 0.032 && h.uv.x < 0.968) hits.push(h);
  };

  // Loose mucus remains at the brush even without a tracked meal.
  // Keep it transparent to taps on microvilli or secretory cells.
  const coat = sheet(70, 66);
  const mucus = tissue(0xeed7aa, "fluid", 0.16, 0.44, 0.14);
  mucus.transparent = true;
  mucus.opacity = 0.14;
  mucus.depthWrite = false;
  mucus.side = T.BackSide;
  const film = s.add("goblet", new T.Mesh(coat.g, mucus));
  film.userData.lumen = true;
  film.raycast = () => {};
  let last = -1;
  return (state: ReturnType<typeof intestinalState>, time: number, cut: number) => {
    clock.value = fluidDrift(time, state.source);
    load.value = Math.min(1, 1.41 * state.load);
    juice.color.set(state.water ? 0x3292b8 : 0xb37437);
    pool.visible = state.visible;
    if (last === cut) return;
    last = cut;
    for (let i = 0; i <= coat.rows; i++)
      for (let j = 0; j <= coat.columns; j++) {
        const u = i / coat.rows,
          a = 0.5 * pi * cut + (j / coat.columns) * pi * (2 - cut);
        const { p, n } = liningPoint(u, a);
        const r = 6.2 + 0.32 * sin(54 * u + 7 * a) + 0.17 * cos(98 * u - 17 * a);
        p.addScaledVector(n, r);
        coat.points.setXYZ(i * (coat.columns + 1) + j, p.x, p.y, p.z);
      }
    coat.finish();
  };
}

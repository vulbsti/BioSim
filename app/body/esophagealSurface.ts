import * as T from "three";
import { cos, sin, bump, sheet, smooth, diorama, tissue, type InteriorScene } from "./tissue";
import { junctionAt, esophagealInput } from "../simulation/reflux";
import { backWall, foldAt, mucosaAt } from "./esophagealFolds";
import { coating } from "./esophagealFilm";

// Illustrative finish for a stratified squamous lining. The facets
// are enlarged and remain attached to the same fold as it opens.
function surface() {
  const m = tissue(0xffffff, "mucosa", 0.33, 2.55, 0.058);
  const finish = m.onBeforeCompile.bind(m);
  m.customProgramCacheKey = () => "distal-squamous";
  m.onBeforeCompile = (shader, renderer) => {
    finish(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `
   vec2 cells=posLocal.xy*vec2(2.9,3.7)+.21*vec2(medium,marbling)+.09*vec2(pores,medium);
   vec2 baseCell=floor(cells);
   float nearest=4.,second=4.,tone=0.;
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
     vec2 a=baseCell+vec2(float(i),float(j));
     vec3 rand3=fract(vec3(a.xyx)*vec3(.1071,.1083,.0973));
     rand3+=dot(rand3,rand3.yzx+33.33);
     vec2 p=fract((rand3.xx+rand3.yz)*rand3.zy);
     vec2 d=cells-(a+.165+.67*p);
     float f=dot(d,d);
     if(f<nearest){second=nearest;nearest=f;tone=p.y;}else second=min(second,f);
   }
   float fade=1.-smoothstep(.15,.7,length(fwidth(cells)));
   float border=1.-smoothstep(.02,.115,second-nearest);
   float core=1.-smoothstep(.009,.055,nearest);
   diffuseColor.rgb*=1.+fade*(.072*(tone-.5)-.09*border-.064*core);
   bumpHeight+=fade*(.095*core-.135*border);
   #include <normal_fragment_maps>
   `,
    );
  };
  return m;
}

export function esophagealSurface(): InteriorScene {
  const room = diorama(),
    span = 36,
    height = 24,
    rows = 184,
    cols = 248;
  const skin = sheet(rows, cols);
  const lining = room.add("lining", new T.Mesh(skin.g, surface()));
  // Sharing all attributes avoids a gap at the irregular boundary.
  const edge = new T.BufferGeometry();
  for (const [key, attr] of Object.entries(skin.g.attributes)) edge.setAttribute(key, attr);
  const patch = room.add("break", new T.Mesh(edge, tissue(0xffffff, "mucosa", 0.32, 3.5, 0.056)));
  const cells = skin.g.index!;
  const tint = new T.Color(),
    pink = new T.Color(0xd98a85),
    blush = new T.Color(0xf4b3a0),
    red = new T.Color(0xa52327),
    pale = new T.Color(0xffd3ac);
  const liquid = coating(room, span, height);
  const data = Array.from({ length: (rows + 1) * (cols + 1) }, (_, k) => {
    const x = ((k % (cols + 1)) / cols - 0.5) * span,
      y = (Math.floor(k / (cols + 1)) / rows - 0.5) * height + 10;
    const angle = backWall - x / 7;
    const roll = foldAt(y, angle);
    const roughness =
      0.04 * sin(4 * x + 0.75 * cos(1.36 * y)) +
      0.013 * sin(12 * y + 0.84 * sin(14 * x)) +
      0.023 * sin(x * 2.15 + y * 0.58);
    const warmth =
      0.49 +
      0.18 * cos(y * 0.43 + x * 0.97) +
      0.18 * sin(0.52 * x - 0.82 * y) +
      0.14 * cos(2.17 * x + 0.39 * y);
    return { x, y, angle, roll, roughness, warmth, h: 0, w: 0, l: 0, face: false };
  });
  let active: ReturnType<typeof esophagealInput>["finding"];
  function setFinding(finding: typeof active) {
    if (
      active === finding ||
      (active?.extentMm === finding?.extentMm && active?.centerMm === finding?.centerMm)
    )
      return;
    active = finding;
    if (!finding) {
      skin.g.setIndex(cells);
      patch.visible = false;
    }
    const healthy: number[] = [],
      lesion: number[] = [];
    for (const v of data) {
      const q = mucosaAt(v.y, v.angle, finding);
      v.h = q?.depth ?? 0;
      v.w = q?.wound ?? 0;
      v.l = q?.lip ?? 0;
      v.face = !!q && q.d < 1.11;
    }
    if (!finding) return;
    for (let i = 0; i < cells.count; i += 3) {
      const a = cells.getX(i),
        b = cells.getX(i + 1),
        c = cells.getX(i + 2);
      (+data[a].face + +data[b].face + +data[c].face >= 2 ? lesion : healthy).push(a, b, c);
    }
    skin.g.setIndex(healthy);
    edge.setIndex(lesion);
  }
  function sample(x: number, y: number) {
    const col = Math.max(0, Math.min(cols, (x / span + 0.5) * cols)),
      row = Math.max(0, Math.min(rows, ((y - 10) / height + 0.5) * rows));
    const a = Math.min(cols - 1, Math.floor(col)),
      b = Math.min(rows - 1, Math.floor(row)),
      tx = col - a,
      ty = row - b;
    const k = b * (cols + 1) + a,
      i = k + cols + 1;
    return (
      (skin.points.getZ(k) * (1 - tx) + skin.points.getZ(k + 1) * tx) * (1 - ty) +
      (skin.points.getZ(i) * (1 - tx) + skin.points.getZ(i + 1) * tx) * ty
    );
  }
  patch.visible = false;
  const fallback = esophagealInput("probe");
  let visibleLiquid = true,
    hitThroughFilm = false;
  return {
    ...room,
    pick(ray) {
      if (hitThroughFilm && patch.visible && ray.intersectObject(patch, false).length) return "break";
      if (!visibleLiquid) {
        const hit = ray.intersectObjects(patch.visible ? [lining, patch] : [lining], false)[0];
        if (hit) return hit.object.name;
      }
      return room.pick(ray);
    },
    update(_f, _seconds, _breath, target, cut, t = 0.6, _late, d) {
      const input = d?.esophagus ?? fallback;
      const phase = junctionAt(input, t);
      setFinding(input.finding);
      patch.visible = !!input.finding;
      room.focus(target);
      let k = 0;
      for (let i = 0; i <= rows; i++) {
        const y = data[k].y;
        const wave = Math.max(
          phase.pushed ? bump((y - phase.squeeze - 2.4) / 6.5) : 0,
          phase.rinsing ? bump((y - phase.wash - 8.8) / 5.4) : 0,
        );
        const fill = smooth(-4, 4, phase.top - y);
        const rise = 2.1 - 1.32 * fill + 0.59 * wave;
        for (let j = 0; j <= cols; j++, k++) {
          const { x, roll, roughness, warmth, w, l, h } = data[k];
          const z = rise * (roll * roll - 0.45) + roughness + 0.96 * wave - 0.0048 * x * x - h;
          tint
            .copy(pink)
            .lerp(blush, warmth)
            .multiplyScalar(0.77 + 0.23 * roll)
            .lerp(red, w)
            .lerp(pale, l * 0.54 + w * smooth(0.42, 0.79, warmth) * 0.62);
          skin.points.setXYZ(k, x, y - 10, z);
          skin.color.setXYZ(k, tint.r, tint.g, tint.b);
        }
      }
      skin.finish();
      edge.boundingSphere = null;
      hitThroughFilm = phase.top < 4 && (!phase.rinsing || phase.wash > 22 || phase.wash < 0);
      visibleLiquid = cut < 0.69 || target === "juice" || target === "saliva";
      liquid(phase, cut, sample, target);
    },
  };
}

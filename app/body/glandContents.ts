import * as T from "three";
import type { Frame } from "./model";
import { foodLoad } from "./recipe";
import pepsin from "./pepsin.json" with { type: "json" };
import { type Section } from "./cells";
import { v3, sin, cos, pi, smooth, sheet, tissue } from "./tissue";

// At this scale the two lobes need to read in a few pixels. Draw an
// enlarged, low-detail outline from the same trace as One protein cut.
export function pepsinOutline() {
  const g = new T.IcosahedronGeometry(1, 2);
  const v = g.getAttribute("position");
  const trace = pepsin.enzyme.flatMap((chain) => chain.trace.map((x) => v3().fromArray(x)));
  const box = new T.Box3().setFromPoints(trace);
  const center = box.getCenter(v3());
  const span = box.getSize(v3()).length() / 3;
  for (const p of trace) p.sub(center).divideScalar(span);
  const n = v3();
  for (let i = 0; i < v.count; i++) {
    n.fromBufferAttribute(v, i);
    let r = 0.53;
    for (const p of trace) {
      const h = n.dot(p);
      r = Math.max(r, h + 0.22 - 1.63 * (p.lengthSq() - h * h));
    }
    v.setXYZ(i, n.x * r, n.y * r, n.z * r);
  }
  g.computeVertexNormals();
  return g;
}

// A cut through the liquid immediately above the mucus. Its upper
// edge is the extent of the sample, not a measured stomach waterline.
// Keep the folded wall and sample protein visible through the near face.
export function glandContents(s: Section, crown: (x: number) => number) {
  const slab = sheet(104, 40);
  // Sample the exposed near face, well to the side of the opening.
  const sample = Math.round(0.69 * slab.rows) * (slab.columns + 1);
  const juice = v3();
  s.group.userData.wetEdge = { juice };
  const paint = tissue(0xb5743b, "fluid", 0.21, 0.91, 0.017);
  paint.transparent = true;
  paint.depthWrite = false;
  paint.opacity = 0.88;
  const liquid = s.add("juice", new T.Mesh(slab.g, paint));
  liquid.renderOrder = 2;
  const clock = { value: 0 },
    food = { value: 0 };
  const finish = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "gastric-contents";
  paint.onBeforeCompile = (shader, renderer) => {
    finish.call(paint, shader, renderer);
    shader.uniforms.wave = clock;
    shader.uniforms.fed = food;
    shader.fragmentShader =
      "uniform float wave; uniform float fed;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      // The pale wake starts at the mouth, bends along the gel and
      // fades into the contents. The rear of the cut gives it depth.
      vec3 sight = normalize(vViewPosition);
      float rim = pow(1.-abs(dot(normal,sight)),2.);
      vec2 here = vec2(abs(posLocal.x-1.), posLocal.y-43.);
      float path = here.x + .76*here.y;
      float along = path*.095-wave;
      float wake = 4.+7.*(1.-exp(-.043*here.x));
      float turn = here.y - wake + 1.44*sin(.22*path-.7+1.5*medium);
      float crest = .5+.5*cos(along+.74*sin(.71*turn));
      float run = exp(-.032*here.x-.052*abs(turn)*abs(turn))*(.61+.39*crest);
      vec3 p = posLocal;
      p.x -= sign(posLocal.x-1.)*(5.*sin(wave)+3.*cos(.2*path+wave));
      p.y += 2.5*cos(.18*path+wave);
      float swirl = tissueField(p*vec3(.058,.21,.093)+.45*medium);
      float streak = smoothstep(.62,.85,swirl) * (.5+.5*medium);
      float crumbs = smoothstep(.70,.835,tissueField(p*.81+medium)) * smoothstep(.37,.66,swirl);
      float border = smoothstep(0.,.06, min(surfaceUV.x,1.-surfaceUV.x));
      float cover = gl_FrontFacing ? .065 : .67;
      float sheen = .14*streak+.6*rim+.41*run;
      diffuseColor.a *= border * (cover+sheen+.53*crumbs*fed);
      outgoingLight =  .40*outgoingLight + mix(vec3(.02,.12,.16),vec3(.31,.116,.033),fed)*(.54+.45*swirl+.22*medium)
                    + vec3(.89,.96,1.)*(.6*rim+.16*streak)
                    + vec3(1.,.90,.61)*(.69*run+.54*crumbs*fed);
      #include <opaque_fragment>
      `,
      );
  };
  const flatten = (x: number) => Math.sign(x) * Math.pow(Math.abs(x), 0.4);
  return (f: Frame, phase: number) => {
    const meal = foodLoad(f).stomach;
    const fed = meal > 0.02;
    const water = f.water > 0.2;
    const full = fed || water;
    const t = 2 * pi * phase;
    clock.value = t;
    food.value = fed ? Math.sqrt(Math.min(1, meal / 60)) : 0;
    paint.color.setHex(fed ? 0xba763e : water ? 0x438cab : 0x99b7b1);
    const depth = 9;
    // Wrap both sides of the open sample around the same mucus contour.
    for (let i = 0, k = 0; i <= slab.rows; i++) {
      const x = ((2 * i) / slab.rows - 1) * 98;
      const wall = crown(x) + 4.2 - 2.8 * Math.exp(-((x - 1) ** 2) / 96);
      const edge = smooth(78, 99, Math.abs(x));
      const lift = 1.7 * sin(0.19 * x - t) + 0.95 * cos(0.24 * x + t) + 0.47 * sin(0.56 * x - 2 * t);
      const ceiling = full ? 76 + lift : wall + depth + 0.51 * lift;
      for (let j = 0; j <= slab.columns; j++, k++) {
        const a = (2 * pi * j) / slab.columns;
        const side = flatten(cos(a)),
          high = 0.5 + 0.5 * flatten(sin(a));
        const z = 3.6 + (20.3 - 4.7 * edge + 0.45 * sin(0.28 * x + t + 3 * a)) * side;
        const y =
          T.MathUtils.lerp(wall, ceiling, high) - 0.9 * side * side + 0.37 * cos(5 * a + 0.47 * x + t);
        slab.points.setXYZ(k, x, y, z);
      }
    }
    juice.fromBufferAttribute(slab.points, sample);
    slab.finish();
    return full;
  };
}

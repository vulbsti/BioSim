import * as T from "three";
import { boluses } from "./bolus";
import { contour, section } from "./incision";
import { gastricState } from "./gastric";
import { receiving, batches } from "./receiving";
import { lastSwallowFrame, swallowAt } from "./swallow";
import { waterSurface } from "./swallowWater";
import { type diorama, v3, smooth, sin, cos } from "./tissue";
import type { Frame } from "./model";

// The first mouthful is already in the stomach. The other eleven share
// the arrival clock of the interior study. Compress the upper transport
// to leave time for the approach through the ring, fall and settlement.
export function fillingPass(frame: number, late: boolean) {
  const progress = frame / lastSwallowFrame;
  const batch = receiving(progress);
  const t = batch.through;
  const throat = late ? 0.17 : 0.225;
  const seconds =
    t < throat
      ? 1.37 + (5.58 * t) / throat
      : late && t < 0.255
        ? 6.95 + (2 * (t - 0.17)) / 0.085
        : (late ? 8.95 : 6.95) + (2 * (t - (late ? 0.255 : 0.225))) / 0.553;
  return { ...batch, progress, seconds, phase: swallowAt(seconds, late) };
}

type Pass = ReturnType<typeof fillingPass>;
type Scene = ReturnType<typeof diorama>;

// A side-on section shows the suspended contents between the
// fragments. Keep the surface reflection at the meniscus. Reflecting
// the light off every submerged fold makes a liquid look corrugated.
function suspension(level: { value: number }, time: { value: number }, water: boolean) {
  return new T.ShaderMaterial({
    uniforms: { level, time },
    side: T.FrontSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
     varying vec3 p;
     void main(){
      p=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
     }`,
    fragmentShader: `
    uniform float level,time;
    varying vec3 p;
    float hash(vec3 q){return fract(sin(dot(q,vec3(13.31,57.7,91.114)))*1237.21);}
    void main() {
      float depth=level-p.y;
      if (depth<0.)discard;
      float rim=1.-smoothstep(.0,1.65,depth);
      float below=smoothstep(.0,45.,depth);
      float ripple=sin(p.x*.28+1.2*sin(.36*p.y)+time*.38)*cos(.119*p.z+.133*p.y);
      vec3 q=p*.38+vec3(.13*ripple,-time*.19,0.);
      float phase=hash(floor(q));
      float flake=(1.-smoothstep(.013,.128,length(fract(q)-.5)-.12*phase))*step(.74,phase);
      ${
        water
          ? "vec3 color=mix(vec3(.32,.77,.91),vec3(.1,.48,.69),below); float alpha=.53;"
          : "vec3 color=mix(vec3(.76,.48,.20),vec3(.42,.203,.075),below); float alpha=.35;"
      }
      color+=ripple*.061+rim*vec3(.24,.26,.19)+flake*.39;
      gl_FragColor=vec4(color,alpha+.22*rim+.34*flake);
    }`,
  });
}

// Keep a stationary sleeve against the atlas folds. Only the upper
// contour is re-cut as liquid rises. The opening of the sac itself can
// be moved or closed independently without moving its contents.
export function bodyIntake(scene: Scene, cavity: T.BufferGeometry) {
  const root = new T.Group();
  scene.group.add(root);
  const wet = waterSurface(true);
  const broth = new T.MeshPhongMaterial({
    color: 0xb97732,
    side: T.DoubleSide,
    shininess: 49,
    specular: 0xffce83,
    transparent: true,
    opacity: 0.55,
  });
  const level = { value: 0 };
  const time = { value: 0 };
  const pools = [wet.material, broth].map((m, i) => {
    const sleeve = new T.Mesh(cavity, suspension(level, time, i === 0)),
      top = new T.Mesh(new T.BufferGeometry(), m);
    root.add(sleeve, top);
    return { sleeve, top };
  });
  let last = 0;
  const place = v3();
  const pieces = new T.Group();
  root.add(pieces);
  let food: ReturnType<typeof boluses> | undefined;
  function move(initial: Frame, path: Pass, front: T.Vector3, single?: number) {
    const load = gastricState(initial);
    const { batch, landed, through, progress } = path;
    const fraction = (Math.sqrt(landed + 1) - 1) / (Math.sqrt(batches) - 1);
    const base = load.water ? 1131 : 1121.7;
    // Match the atlas meal display, leaving space under the open inlet.
    const finish = Math.min(1198, 1120 + 91 * load.fill * (0.65 + 0.35 * load.fill));
    const h = base + Math.max(0, finish - base) * fraction;
    level.value = h;
    time.value = progress * batches;
    wet.time.value = 7.41 + through * 1.18;
    const selected = load.water ? 0 : 1;
    root.visible = load.amountVisible;
    for (const [i, pool] of pools.entries()) {
      pool.sleeve.visible = pool.top.visible = i === selected && (load.water || landed > 0);
    }
    const { top } = pools[selected];
    if (top.visible && (last !== h || top.userData.height !== h)) {
      const spans = contour(cavity, "y", h);
      for (const loop of spans) for (const p of loop) p.y = -p.y;
      top.geometry.dispose();
      top.geometry = section(spans)
        .rotateX(-Math.PI / 2)
        .translate(0, h, 0);
      top.userData.height = last = h;
    }
    pieces.visible = !load.water;
    if (!load.water) {
      if (!food) {
        const local = {
          ...scene,
          group: pieces,
          add: <M extends T.Mesh>(name: string, m: M) => scene.add(name, m, pieces),
        };
        food = boluses(local, false, (bite, _, out) => {
          out.set(bite.z, bite.u, bite.spin);
          return 1;
        });
      }
      // Keep each group of 19 fragments in the same order as the
      // section. The first rests low, then earlier bites move out of the
      // landing area. The atlas bends back away from the observer.
      food(load, 0, progress, (index, rank, pos, size) => {
        if (single !== undefined && rank !== 0) return 0;
        const travel = single ?? (rank === batch + 1 ? path.phase.place : undefined);
        if (travel !== undefined && travel < 268) return 0;
        const spread = smooth(0, 2.8, landed);
        const { x: along, y: lane } = pos;
        const height = 0.14 + 0.83 * ((rank * 0.618034 + 0.18) % 1);
        const width = Math.min(10.2, Math.max(6.9, size * 1.19));
        // The higher cross sections sit further right and posterior.
        // Low batches spread towards the outlet before the pile rises.
        const x = 6 + 0.68 * along + 4.4 * sin(2.7 * index);
        const fromMiddle = smooth(1135, 1172, h);
        const zLane = lane * (5 + 8 * fromMiddle);
        const low = 1131.2 + 0.0068 * (x - 28) ** 2;
        const y = low + Math.max(0, h - low - 1) * height;
        const upper = smooth(1142, 1166, y);
        const left = 9 + 38 * upper;
        const right = 53 + 24 * smooth(1134, 1155, y);
        const xIn = left + (right - left) * smooth(24, 91, x);
        const z = 71 - 0.3 * Math.max(0, xIn - 44) - 0.49 * Math.max(0, y - 1143) + zLane;
        pos.set(30, 1131.3, 70).lerp(place.set(xIn, y, z), spread);
        if (travel !== undefined) {
          const settle = smooth(284, 319, travel);
          pos.lerp(front, 1 - settle);
          pos.x += Math.max(0, 47 - pos.x) * smooth(1203, 1181, pos.y) * smooth(1145, 1168, pos.y);
        }
        const scale = 9.1 + (width - 9.1) * spread;
        return scale * (travel === undefined ? 1 : smooth(268, 281, travel));
      });
    }
    return h;
  }
  return {
    root,
    move,
    dispose() {
      for (const p of pools) {
        p.top.geometry.dispose();
        p.top.material.dispose();
        p.sleeve.material.dispose();
      }
    },
  };
}

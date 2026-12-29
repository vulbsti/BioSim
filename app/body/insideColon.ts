import * as T from "three";
import { waterLine } from "./colonContents";
import { passageEye } from "./insideBend";
import { colonAxis, type colonWall } from "./colonWall";
import { cos, sin, sat, sheet, tissue, v3, type diorama } from "./tissue";

type Wall = ReturnType<typeof colonWall>["passage"];
type Stage = ReturnType<typeof diorama>;
type Bounds = { from: number; to: number; station: number };

// The same low side for the fitted sample and its travelling camera.
// The small tilt keeps the section upright at both flexures and the
// final bend, where a vertical reference can be parallel to the axis.
export const lowSide = v3(0, 0.16, -1);

export function colonSeat(wall: Wall, bounds: Bounds, travel: number) {
  const s = T.MathUtils.clamp(T.MathUtils.lerp(bounds.from - 0.021, bounds.to - 0.007, travel), 0.008, 0.982);
  const { u, v, frame, place } = wall;
  frame(s);
  const x = -u.dot(lowSide),
    y = -v.dot(lowSide),
    size = Math.max(0.01, Math.hypot(x, y));
  const eye = v3();
  place((0.548 * x - 0.157 * y) / size, (0.548 * y + 0.157 * x) / size, eye);
  const up = u.clone().multiplyScalar(x).addScaledVector(v, y).normalize();
  // Look just over the next ridge. Moving the eye rather than cropping
  // keeps the nearer contents visible while the passage bends away.
  const aim = colonAxis.getPointAt(Math.min(0.999, s + 0.02));
  const back = eye.clone().sub(aim).normalize();
  const right = up.clone().cross(back).normalize();
  up.crossVectors(back, right);
  const pivot = eye.clone().addScaledVector(back, -passageEye.radius);
  return { s, eye, aim, frame: new T.Matrix4().makeBasis(right, up, back).setPosition(pivot).invert() };
}

// Local relief laid on the same radial profiles as the sample. The atlas
// gives the outer pouches. The irregular partial folds are illustrative.
function fold(s: number, a: number) {
  const p = 129 * s + 0.56 * sin(54 * s) + 0.45 * sin(3 * a + 31 * s) + 0.23 * cos(2 * a - 59 * s);
  const crescent = 0.08 + 0.92 * sat(0.66 + cos(a + 28 * s + 0.9 * cos(s * 19)));
  return Math.pow(0.5 + 0.5 * cos(p), 6) * crescent * (1 - T.MathUtils.smoothstep(s, 0.81, 0.919));
}

// A repeatable branching pigment under the wet surface. The twigs
// are representative and carry no regional flow or vessel identity.
function vesselTint() {
  const width = 2048,
    height = 512,
    base = new Uint8Array(width * height);
  let seed = 98342;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function dot(x: number, y: number, w: number, power: number) {
    const reach = Math.ceil(w * 1.85);
    for (let dx = -reach; dx <= reach; dx++)
      for (let dy = -reach; dy <= reach; dy++) {
        const ix = Math.floor(x) + dx,
          iy = Math.floor(y) + dy;
        const k = (ix & (width - 1)) + (iy & (height - 1)) * width;
        const r = ((ix - x) ** 2 + (iy - y) ** 2) / (w * w);
        const value = power * (0.76 * Math.exp(-r) + 0.24 * Math.exp(-0.38 * r));
        if (value > base[k]) base[k] = Math.min(255, value);
      }
  }
  function sprout(x: number, y: number, a: number, length: number, radius: number, order: number) {
    const turn = random() * 1.8 - 0.9;
    let angle = a;
    for (let j = 0; j < length; j++) {
      const f = j / length;
      angle += 0.26 * (random() - 0.5) + 0.32 * (a + f * turn - angle);
      x += Math.cos(angle);
      y += Math.sin(angle);
      dot(x, y, radius * (1 - 0.36 * f), Math.min(242, 103 + radius * 66) * (1 - 0.35 * f));
      if (order > 0 && (j === Math.round(length * 0.41) || j === Math.round(length * 0.86))) {
        sprout(
          x,
          y,
          angle + (random() > 0.5 ? -1 : 1) * (0.45 + 0.7 * random()),
          length * (0.34 + 0.31 * random()),
          radius * 0.66,
          order - 1,
        );
      }
    }
  }
  for (let i = 0; i < 89; i++) {
    const x = random() * width,
      y = random() * height,
      a = 2 * Math.PI * random();
    for (const side of [0, Math.PI]) sprout(x, y, a + side, 22 + 65 * random(), 1.1 + 1.35 * random(), 3);
  }
  const map = new T.DataTexture(base, width, height, T.RedFormat);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}

function innerWall(d: Stage, wall: Wall) {
  const rows = 784,
    cols = 82;
  const skin = sheet(rows, cols);
  const p = v3(),
    origin = v3();
  const level = new T.BufferAttribute(new Float32Array((rows + 1) * (cols + 1)), 1).setUsage(
    T.DynamicDrawUsage,
  );
  const slope = new T.BufferAttribute(new Float32Array((rows + 1) * (cols + 1) * 2), 2);
  const crest = new T.BufferAttribute(new Float32Array((rows + 1) * (cols + 1)), 1);
  const radial = new T.BufferAttribute(new Float32Array((rows + 1) * (cols + 1) * 3), 3);
  for (let i = 0; i <= rows; i++) {
    const s = i / rows;
    wall.frame(s);
    wall.place(0, 0, origin);
    const x = wall.u.dot(lowSide),
      y = wall.v.dot(lowSide),
      len = Math.max(0.01, Math.hypot(x, y));
    for (let j = 0; j <= cols; j++) {
      const a = (2 * Math.PI * j) / cols,
        k = i * (cols + 1) + j;
      const roll = fold(s, a);
      const crimp =
        0.013 * sin(9 * a + 277 * s + 0.71 * cos(14 * a - 456 * s)) + 0.006 * cos(17 * a - 502 * s);
      const r = (0.974 - 0.224 * roll + crimp) * T.MathUtils.smoothstep(Math.min(s, 1 - s), 0, 0.008);
      wall.place(sin(a) * r, cos(a) * r, p);
      skin.points.setXYZ(k, p.x, p.y, p.z);
      crest.setX(k, roll);
      // A fold may be dry while its recess is still submerged. Carry
      // the radial distance and its change per mm of contraction.
      const down = (r * (sin(a) * x + cos(a) * y)) / len;
      slope.setXY(k, down, down / Math.max(0.01, p.distanceTo(origin)));
      p.sub(origin).normalize();
      radial.setXYZ(k, p.x, p.y, p.z);
      const k0 = 0.91 + 0.11 * cos(3 * a + 30 * s) + 0.056 * cos(11 * a - 151 * s) + 0.13 * roll;
      skin.color.setXYZ(k, k0, k0 * (0.78 + 0.18 * roll), k0 * (0.81 + 0.12 * roll));
    }
  }
  skin.finish();
  skin.g.setAttribute("ridge", crest);
  skin.g.setAttribute("line", level);
  skin.g.setAttribute("slope", slope);
  skin.g.setAttribute("radial", radial);
  const coat = tissue(0xe58b80, "mucosa", 0.287, 1.5, 0.055);
  const network = vesselTint();
  coat.addEventListener("dispose", () => network.dispose());
  const phase = { value: 0 },
    here = { value: -1 },
    selected = { value: 0 },
    absorb = { value: 0 },
    watching = { value: 0 };
  const bind = coat.onBeforeCompile;
  coat.customProgramCacheKey = () => "colon-mucosa";
  coat.onBeforeCompile = (s, r) => {
    bind(s, r);
    Object.assign(s.uniforms, {
      peristalsis: phase,
      sampleAt: here,
      locate: selected,
      absorption: absorb,
      followWater: watching,
      stain: { value: network },
    });
    const shared = "uniform float peristalsis,sampleAt;varying float bulge,immersion;\n";
    s.vertexShader =
      shared +
      "attribute vec3 radial;attribute float ridge,line;attribute vec2 slope;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        `
      #include <begin_vertex>
      float s=uv.x;
      float surge=.5+.5*cos(2.68*peristalsis-56.*s);
      bulge=ridge;
      float vicinity=exp(-pow(abs(s-sampleAt)*8.,2.));
      float contraction=surge*(.17+ridge)*(.39+1.08*vicinity);
      transformed-=radial*contraction;
      immersion=slope.x-line-slope.y*contraction;
    `,
      );
    s.fragmentShader =
      shared +
      "uniform float locate,absorption,followWater;uniform sampler2D stain;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      #include <roughnessmap_fragment>
      vec2 atlas=surfaceUV*vec2(1.96,1.)+vec2(.0013,.0038)*(medium-.5);
      float vessel=texture2D(stain,atlas).r;
      diffuseColor.rgb*=1.-vec3(.37,.79,.64)*vessel;
      float around=surfaceUV.x;
      float wet=smoothstep(-.018,.016,immersion);
      float edge=1.-smoothstep(.002,.018,abs(immersion+.009*(medium-.53)));
      float film=.5+.5*cos(1.86*peristalsis-around*139.+medium*2.+smoothstep(.3,.6,pores));
      float glint=wet*absorption*film;
      // A pulse travels down the submerged slope then fades. This
      // contrast aid stops after transit, even where liquid remains.
      float pulse=pow(.5+.5*cos(25.*immersion-3.76*peristalsis+medium*3.+21.*around),4.);
      float uptake=followWater*wet*absorption*pulse*(1.-smoothstep(.11,.56,immersion));
      roughnessFactor*=1.-.26*wet-.18*edge-.19*glint;
      diffuseColor.rgb*=1.-wet*vec3(.32,.15,.13);
      totalEmissiveRadiance+=edge*vec3(.149,.128,.082)*(.25+.75*film)+glint*vec3(.009,.038,.04);
      totalEmissiveRadiance+=uptake*vec3(.027,.24,.22);
      float focus=locate>1.5?1.-smoothstep(.03,.65,bulge):smoothstep(.04,.45,bulge);
      if(locate>0.){
        diffuseColor.rgb*=.25+1.04*focus;
        totalEmissiveRadiance+=locate<1.5?vec3(.28,.096,.032)*focus:vec3(.05,.012,.006)*focus;
      }
    `,
      );
  };
  const mesh = d.add("lining", new T.Mesh(skin.g, coat));
  return {
    mesh,
    update(t: number, bounds: Bounds & { depth: number }, uptake: number, target: string) {
      const { station, from, to, depth } = bounds;
      for (let i = 0; i <= rows; i++) {
        const s = i / rows;
        level.array.fill(
          waterLine(s, (s - from) / (to - from), depth, t),
          i * (cols + 1),
          (i + 1) * (cols + 1),
        );
      }
      level.needsUpdate = true;
      phase.value = t;
      here.value = station;
      absorb.value = sat(uptake / 13);
      watching.value = target === "fluid" || target === "lining" ? 1 : 0;
      selected.value = target === "folds" ? 1 : target === "lining" ? 2 : 0;
      coat.opacity = 1;
      coat.transparent = false;
      coat.depthWrite = true;
    },
  };
}

export function insideColon(
  d: Stage,
  wall: Wall,
  packet: T.Mesh,
  strips: ReturnType<typeof import("./colonContents").plantStrands>,
  pool: T.Mesh,
  bubbles: T.InstancedMesh,
) {
  const strands = strips.mesh;
  const scene = d.group;
  const outside = scene.children.filter(
    (c) => c instanceof T.Mesh && c !== packet && c !== strands && c !== pool && c !== bubbles,
  );
  const lights = scene.children.filter((c) => c instanceof T.Light);
  const remembered = lights.map((l) => l.intensity);
  const tissue = innerWall(d, wall);
  const holder = new T.Group();
  holder.matrixAutoUpdate = false;
  const lamp = new T.PointLight(0xffe1bf, 67, 83, 1.41);
  lamp.position.set(-1, 2, 1.2);
  scene.add(holder, lamp);
  const parts = [tissue.mesh, packet, strands, pool, bubbles];
  let riding = false;
  return {
    pick(ray: T.Raycaster) {
      const hit = ray.intersectObjects(
        parts.filter((m) => m.visible),
        false,
      )[0];
      if (!hit) return;
      if (hit.object === bubbles) return "gas";
      if (hit.object === strands) return strips.address(hit.faceIndex ?? 0);
      if (hit.object === pool) return "fluid";
      if (hit.object === packet) return "sample";
      return hit.uv && fold(hit.uv.x, hit.uv.y * Math.PI * 2) > 0.1 ? "folds" : "lining";
    },
    pose(
      live: boolean,
      bounds: Bounds & { depth: number },
      opening: number,
      t: number,
      rate: number,
      target: string,
    ) {
      if (live !== riding) {
        lights.forEach((l, i) => (l.intensity = remembered[i] * (live ? 0.17 : 1)));
        if (live) {
          holder.add(...parts);
          outside.forEach((c) => (c.visible = false));
        } else {
          scene.add(...parts);
          outside.forEach((c) => (c.visible = true));
        }
        riding = live;
      }
      tissue.mesh.visible = lamp.visible = live;
      if (live) {
        const seat = colonSeat(wall, bounds, opening);
        holder.matrix.copy(seat.frame);
        holder.matrixWorldNeedsUpdate = true;
        tissue.update(t, bounds, rate, target);
        scene.userData.station = seat.s;
      }
    },
  };
}

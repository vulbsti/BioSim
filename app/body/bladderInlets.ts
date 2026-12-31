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

// Distance along the plume costs time. A segment keeps moving through
// stored liquid after the slit has closed. Scrubbing samples that same
// segment without integrating history or adding urine to the experiment.
function inletPulse(age: number, u: number) {
  const delay = 0.085 * u + 0.168 * u * u;
  const passage = (age - delay) / (1 + 0.62 * u);
  return smooth(0.55, 1, bump(passage * (1.27 / 0.135)));
}

function mixingStream(scene: Section, id: string, side: number) {
  const material = tissue(0xffdc87, "fluid", 0.24, 0.17, 0.015);
  const base = material.onBeforeCompile;
  const clock = { value: 0 };
  material.customProgramCacheKey = () => "ureter-plume";
  material.onBeforeCompile = function (shader, renderer) {
    base.call(this, shader, renderer);
    shader.uniforms.advect = clock;
    shader.uniforms.direction = { value: -side };
    shader.vertexShader =
      "attribute float dye;varying float density; varying vec3 localRay;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n density=dye;localRay=inverse(modelViewMatrix)[3].xyz-position;",
      );
    shader.fragmentShader =
      "uniform float advect; uniform float direction; varying float density; varying vec3 localRay;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
// Sample a short chord through the moving envelope. The interior
// remains amber while the entrained edge curls and becomes clear.
float u=surfaceUV.x;
float spread=smoothstep(.03,.45,u);
float lag=(.085+.168*u)*u-advect;
float face=abs(dot(normal,normalize(vViewPosition)));
float depthWeight=smoothstep(.057,.89,face);
vec3 ray=normalize(localRay);
vec3 axis=normalize(vec3(direction*.62,.50,.82));
float thickness=1.9*face*(1.+u*2.5)*sqrt(density);
float body=0.;
float curl=0.;
for(int i=0;i<5;++i){
  float f=(float(i)+.5)*.2;
  vec3 point=posLocal-ray*thickness*f;
  vec3 along=point-axis*dot(axis,point);
  vec3 q=along*(1.4-.58*u)+axis*(lag*84.-dot(ray*thickness*f,axis)*.72);
  float whirl=tissueField(.76*q+vec3(.7,2.,5.));
  vec3 loop=q+1.45*vec3(whirl, .57*sin(q.z+whirl*4.), -whirl);
  float swirls=tissueField(loop*1.72);
  float streak=tissueField(3.15*loop+.8*swirls);
  float tone=.46*whirl+.39*swirls+.15*streak;
  float trace=smoothstep(.26,.71,tone);
  body+=.2*trace;
  curl+=.2*(1.-smoothstep(.01,.16,abs(tone-.53)))*mix(.45,1.,streak);
}
float plume=mix(.55+.48*body,.01+1.44*body*body,spread);
float rim=1.-smoothstep(.18,.75,u);
float fade=1.-smoothstep(.25,.82,u);
float veil=1.-exp(-1.68*plume*pow(density,.79)*(.014+.986*depthWeight)*(1.-.32*spread+.23*curl));
diffuseColor.a*=veil*fade;
vec3 amber=mix(vec3(1.02,.485,.054),vec3(1.,.881,.56),.43*spread+.24*body+.09);
outgoingLight=amber*(.51+.6*body)+vec3(1.,1.,1.07)*pow(curl,3.)*(1.+.93*rim)+.015*outgoingLight;
#include <opaque_fragment>`,
      );
  };
  material.transparent = true;
  material.opacity = 0.93;
  material.depthWrite = false;
  material.side = T.FrontSide;
  material.forceSinglePass = true;
  const rows = 56,
    sides = 24;
  const g = conduit(
    [
      [0, 0, 0],
      [-side * 1.8, 1.4, 3],
      [-side * 5.2, 3.7, 7.1],
      [-side * 11.4, 8.1, 12.4],
      [-side * 14.6, 13.8, 17.8],
    ],
    1,
    rows,
    sides,
  );
  const p = g.attributes.position;
  const dye = new T.BufferAttribute(new Float32Array(p.count), 1);
  g.setAttribute("dye", dye);
  const centers = Array.from({ length: rows + 1 }, (_, i) => g.parameters.path.getPointAt(i / rows));
  const offsets = Array.from({ length: p.count }, (_, i) =>
    v3()
      .fromBufferAttribute(p, i)
      .sub(centers[Math.floor(i / (sides + 1))]),
  );
  const jet = scene.add(id, new T.Mesh(g, material));
  jet.renderOrder = 3;
  let previous = -1;
  function advect(age: number, strength: number, amount: number, opening: number) {
    jet.visible = amount > 6 && opening > 0.15 && strength > 0 && age > -0.082 && age < 0.36;
    if (!jet.visible) return;
    jet.scale.set(0.64 + 0.76 * strength, 0.47 + 0.88 * strength, 0.53 + 0.82 * strength);
    jet.scale.multiplyScalar(0.67 + 0.33 * smooth(6, 138, amount));
    if (previous === age) return;
    clock.value = previous = age;
    // The deformed envelope is also the hit surface. Omit the spent
    // portion so a click through clear liquid reaches the wall behind it.
    let first = rows,
      last = 0;
    for (let i = 0; i <= rows; i++) {
      const u = i / rows;
      const through = inletPulse(age, u);
      if (through > 0.04 && u < 0.82) {
        first = Math.min(first, i);
        last = i;
      }
      const radius = (1.07 + 1.64 * u + 2.03 * u * u) * Math.pow(through, 0.37) * smooth(0, 0.055, u);
      const center = centers[i];
      const shift = -side * u * (3.7 * u * sin(14 * u - age * 46) - 0.71 * u + 0.38 * sin(19 * u - age * 57));
      const turn = u * (0.91 + 3.1 * u) * cos(17 * u - age * 57);
      for (let j = 0; j <= sides; j++) {
        const k = i * (sides + 1) + j;
        const v = offsets[k];
        const a = (2 * pi * j) / sides;
        const r =
          radius *
          (1 +
            u *
              (0.24 * sin(4 * a + 14 * u - 43 * age) +
                0.13 * cos(3 * a - 9 * u + 35 * age) +
                0.12 * sin(7 * a - 11 * u - 6 * age)));
        p.setXYZ(k, center.x + shift + v.x * r, center.y + turn + v.y * r, center.z + v.z * r);
        dye.setX(k, through);
      }
    }
    if (first > last) {
      jet.visible = false;
      previous = -1;
      return;
    }
    first = Math.max(0, first - 1);
    g.setDrawRange(first * sides * 6, (Math.min(rows, last + 1) - first) * sides * 6);
    p.needsUpdate = dye.needsUpdate = true;
    g.computeVertexNormals();
    g.boundingSphere = null;
  }
  return { material, jet, advect };
}

// Shared by the moving ureter view and the enlarged bladder section.
// The collar and the plume follow the same arrival and volume gate.
export function inletMouth(scene: Section, side: number) {
  const id = side < 0 ? "right-inlet" : "left-inlet";
  const { material, jet, advect } = mixingStream(scene, id, side);
  const mouthPaint = tissue(0xe47d69, "vessel", 0.33, 1.62, 0.087);
  // Continue the irregular lip into the wet wall. Fade at the edge
  // where the two surfaces overlap, including when they are oblique.
  const skirt = tissue(0xd66e5c, "vessel", 0.31, 1.55, 0.082);
  const finish = skirt.onBeforeCompile;
  skirt.transparent = true;
  skirt.depthWrite = false;
  skirt.forceSinglePass = true;
  skirt.customProgramCacheKey = () => "inlet-margin";
  skirt.onBeforeCompile = function (shader, renderer) {
    finish.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float reach=length(posLocal.xy*vec2(.82,1.));
    float edge=1.-smoothstep(2.,3.65,reach+medium*.37);
    diffuseColor.a*=edge*(.83+.17*pores);
    #include <opaque_fragment>`,
    );
  };
  const capPaint = tissue(0x421013, "vessel", 0.42, 0.84, 0.055);
  // Unequal edges flatten toward the corners of each slit. The
  // spreading apron merges into the lining below the orifice.
  function rim(radius: number, thickness: number, apron = false) {
    const g = new T.TorusGeometry(radius, thickness, 16, 52);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const x = p.getX(k),
        y = p.getY(k),
        z = p.getZ(k);
      const a = Math.atan2(y, x),
        edge = cos(a),
        v = sin(a);
      const pad = 0.5 - 0.5 * v;
      const blend = (apron ? 1.35 + 0.44 * pad : 1) * (1 + 0.054 * sin(5 * a + side) + 0.023 * cos(8 * a));
      p.setXYZ(
        k,
        x * blend,
        (y * (1 - 0.38 * edge * edge) + 0.43 * edge * edge + 0.097 * sin(4 * a)) * blend,
        z +
          0.2 * pad +
          0.094 * sin(3 * a) +
          0.046 * cos(7 * a) +
          (apron ? -0.16 * pad - 0.14 * edge * edge : 0),
      );
    }
    g.computeVertexNormals();
    return g;
  }
  const mouth = scene.add(id, new T.Mesh(rim(2.02, 0.49), mouthPaint));
  const cap = scene.add(id, new T.Mesh(new T.SphereGeometry(1, 23, 14), capPaint));
  const lip = scene.add(id, new T.Mesh(rim(2.03, 0.94, true), skirt));
  function join(x: number, y: number, z: number) {
    mouth.position.set(x, y, z);
    mouth.rotation.set(-0.31, -side * 0.55, side * 0.19);
    cap.position.set(x, y, z - 0.24);
    cap.rotation.copy(mouth.rotation);
    lip.position.copy(mouth.position);
    lip.position.z -= 0.325;
    lip.rotation.copy(mouth.rotation);
    jet.position.set(x + side * 0.42, y - 0.44, z - 0.96);
  }
  function update(wave: number, speed: number, amount: number, opening: number) {
    const arriving = pocketAt(1, wave, side).pocket;
    // The broad skirt of the illustrated pocket softens the wall, but
    // should not eject a jet while the crest is still upstream.
    const gate = smooth(0.55, 1, arriving) * sat(3 * speed);
    const h = 0.26 + 0.505 * gate;
    lip.scale.set(1.06, h + 0.076, 1);
    mouth.scale.set(1.11, h, 1);
    cap.scale.set(2.39, 2.07 * h, 0.54);
    const age = wave - (side < 0 ? 0.25 : 0.75);
    advect(age - Math.round(age), sat(3 * speed), amount, opening);
    jet.userData.dispersed = gate < 0.032;
    return jet.visible ? gate : 0;
  }
  return { join, update, mouthPaint, capPaint, material, jet, mouth, lip, cap, skirt };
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
  const tube = scene.add(id, new T.Mesh(duct, finish));
  const paints = [finish, mouthPaint, capPaint, material, entry.skirt];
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
    // With little stored volume the folds stand well into the lumen.
    // Leave room under the lining for the narrowing intramural segment.
    const clearance = 1.48 + 2.6 * (1 - smooth(0, 0.34, Math.cbrt(amount / 780)));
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
        (1 - 0.81 * smooth(0.918, 1, t));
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
            5.1 * smooth(0.69, 0.87, t) * (1 - smooth(0.952, 1, t)) -
            d * (1.1 + clearance * smooth(0.88, 0.966, t)),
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
  return {
    side,
    join,
    update,
    paints,
    outside: [tube, rim, lumen],
    mouth: entry.mouth.position,
    openingPaints: [mouthPaint, capPaint, material, entry.skirt],
  };
}

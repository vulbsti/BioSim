import * as T from "three";
import { VALVES, type Chamber, type HeartCycle, type Valve } from "../simulation/heart";
import { motion } from "../surfaces/light";
import { valveOrigin, valveNormal, seamOffset } from "../pulse/valveSeat";
import {
  retainedBlood,
  retainedCount,
  ventricularCurrent,
  currentCapacity,
  type Ventricle,
} from "./ventricularBlood";
import { chamberPartId, partId, pickGLSL, sectionMotion } from "../pulse/section";
import { swing, across } from "../pulse/valveTiming";
import { archCell, archFraction, archLength, station } from "./archPath";
import { outflowAt } from "./arterialCycle";
import { followHeartCell } from "./ventricularPassage";
import { transport } from "./beat";
import { disc } from "./cells";
import { noise } from "./tissue";
import { pulmonaryCells, branchSamples, perBeat } from "./pulmonaryCells";
import { lungFlowAt } from "./pulmonaryFlow";

// A sample of enlarged cells at each opening. The integrated volume advances
// the pattern. Only the aperture sets its width. The number of visible cells
// is a drawing choice, not a measurement of hematocrit or jet velocity.
export function valveSample(c: HeartCycle, k: Valve, phase: number) {
  const flow = transport(c, k, phase),
    opening = swing(c, k, phase);
  return { ...flow, opening, show: flow.flux > 0 && opening > 0.06 };
}
const smooth = T.MathUtils.smoothstep;
const inlet = (k: Valve) => k === "mitral" || k === "tricuspid";
function route(k: Valve) {
  const seam = seamOffset(k);
  const from = valveOrigin(k),
    z = valveNormal(k),
    x = new T.Vector3(0, 1, 0).cross(z).normalize(),
    y = z.clone().cross(x);
  const fill = inlet(k);
  const a = fill ? -30 : -35,
    b = fill ? 28 : 21;
  const width = fill ? 5.6 : 4.7;
  return function at(point: T.Vector3, u: number, x0: number, y0: number, opening: number) {
    const d = T.MathUtils.lerp(a, b, u);
    const widen = 1 + (fill ? 0.53 : 0.38) * smooth(Math.abs(d), 6, 21);
    // Keep the enlarged discs within the free edges as the seam
    // separates. Outside the throat the original spread is unchanged.
    const throat = 1 - smooth(Math.abs(d), 10, 22);
    const margin = 1 - 0.32 * throat * (1 - smooth(opening, 0.38, 1));
    const r = width * widen * opening * margin;
    const turn = fill ? smooth(d, 5, 30) : 0;
    return point
      .copy(from)
      .addScaledVector(seam, throat * (1 - opening))
      .addScaledVector(z, d)
      .addScaledVector(x, x0 * r + 3.8 * turn)
      .addScaledVector(y, y0 * r - 4.2 * turn);
  };
}

function cellPaint(shared: Record<string, T.IUniform>, k: Valve | Ventricle) {
  return new T.ShaderMaterial({
    defines: k === "lv" || k === "rv" ? { RETAINED: 1 } : {},
    uniforms: {
      ...shared,
      keyId: { value: partId(k) },
      left: { value: +(k === "mitral" || k === "aortic" || k === "lv") },
    },
    vertexShader: `
    ${motion}
    ${sectionMotion}
    uniform float squeeze,atrium,onRide;
    uniform vec3 nearCell;
    varying vec3 E,N;
    varying float edge;
    void main() {
      vec3 centre=instanceMatrix[3].xyz;
      vec3 n=mat3(instanceMatrix)*normal;
      vec3 delta=mat3(instanceMatrix)*position;
      deform(centre,n,squeeze,atrium);
      vec4 eye=modelViewMatrix*vec4(centre,1.);
      #ifdef RETAINED
      float weight=smoothstep(2.6,7.4,length(eye.xyz));
      #else
      float weight=smoothstep(4.,10.,length(eye.xyz));
      #endif
      #ifdef LEAD_CELL
      weight=1.;
      #else
      if (onRide>.5) {
        weight*=smoothstep(1.6,3.,length(instanceMatrix[3].xyz-nearCell));
        weight*=smoothstep(1.2,2.5,length(eye.xy)+max(0.,-eye.z-6.));
      }
      #endif
      vec4 p=eye+modelViewMatrix*vec4(delta*weight,0.);
      E=-p.xyz;
      N=normalMatrix*n;
      edge=length(position.xz);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    ${pickGLSL}
    uniform vec2 oxygenShade;
    uniform float keyId,left;
    varying vec3 E,N;
    varying float edge;
    void main(){
      if(picking>.5){gl_FragColor=idColor(keyId);return;}
      vec3 n=normalize(N),v=normalize(E),sun=normalize(vec3(-.42,.67,.72));
      // The lathe profile is drawn from pole to pole. Face the normal
      // toward the eye before lighting either side of the dimple.
      n=faceforward(n,-v,n);
      float soft=.36+.43*max(0.,dot(n,sun))+.18*max(0.,dot(n,v));
      float grazing=pow(1.-abs(dot(n,v)),2.);
      float glint=pow(max(0.,dot(normalize(sun+v),n)),13.);
      float oxygen=mix(oxygenShade.x,oxygenShade.y,left);
      vec3 c=mix(vec3(.84,.077,.16),vec3(1.08,.213,.134),oxygen);
      c*=soft*(.60+.4*smoothstep(.04,.66,edge));
      c+=vec3(.76,.29,.14)*grazing*.26+vec3(1.,.79,.6)*glint*.34;
      c+=vec3(.92,.53,.45)*pow(max(0.,dot(normalize(v+vec3(.53,.2,.76)),n)),29.)*.305;
      #ifdef RETAINED
      c=mix(c,vec3(.31,.022,.029),.45*smoothstep(8.,25.,length(E)));
      #else
      c=mix(c,vec3(.23,.017,.027),.66*smoothstep(20.,65.,length(E)));
      #endif
      #ifdef LEAD_CELL
      float wrap=pow(1.-abs(dot(n,v)),.7);
      float rim=smoothstep(.85,1.,edge);
      c=mix(vec3(.26,.024,.028),c,.84);
      c+=vec3(.23,.077,.017)*wrap+.36*vec3(.91,.5,.19)*rim;
      c+=vec3(1.,.92,.78)*pow(glint,3.)*.36;
      #endif
      gl_FragColor=vec4(c,1.);
    }`,
    side: T.DoubleSide,
  });
}
// The cell we travel beside is seen much closer than the surrounding
// sample. Give its folded edge a smooth profile and a slight bend.
function closeDisc() {
  const profile = Array.from({ length: 41 }, (_, i) => {
    const t = (i * Math.PI) / 40,
      r = Math.sin(t),
      r2 = r * r;
    return new T.Vector2(r, Math.cos(t) * (0.105 + 0.8 * r2 - 0.28 * r2 * r2));
  });
  const g = new T.LatheGeometry(profile, 48);
  const a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const x = a.getX(i),
      z = a.getZ(i),
      y = a.getY(i);
    a.setXYZ(
      i,
      x * 1.04,
      y + 0.076 * (x * x - z * z) + 0.018 * Math.sin(4 * x + 1.5 * z),
      z * (0.95 + 0.055 * x),
    );
  }
  g.computeVertexNormals();
  return g;
}
function alongArch(mesh: T.InstancedMesh, c: HeartCycle, t: number, scratch: T.Object3D) {
  const f = outflowAt(c, t);
  let n = 0;
  for (let lane = 1; lane <= 62; lane++) {
    const l = noise(lane * 19.7) * 1.58 - 0.79;
    for (let j = -1; j < 3; j++) {
      const x = archFraction(lane, j, f.valve.progress, f.beds.progress);
      const d = archLength * x;
      if (d <= 25 || d >= 118) continue;
      const loc = station(d),
        radius = loc.r + loc.spread * f.stretch;
      archCell(scratch.position, loc, lane, radius, l + 0.078 * Math.sin(x * 27 + lane));
      const size = (0.44 + 0.53 * noise(lane * 4.9)) * smooth(d, 25, 34) * (1 - smooth(d, 94, 118));
      scratch.scale.set(size, 0.84 * size, size);
      scratch.rotation.set(lane * 3.3 + x * 11, x * 7.24, lane + x * 5.62);
      scratch.updateMatrix();
      mesh.setMatrixAt(n++, scratch.matrix);
    }
  }
  mesh.count = n;
  mesh.instanceMatrix.needsUpdate = true;
}
export function valveBlood(shared: Record<string, T.IUniform>) {
  const onRide = { value: 0 },
    nearCell = { value: new T.Vector3() };
  shared = { ...shared, onRide, nearCell };
  const group = new T.Group();
  group.name = "Flow through the valves";
  const cells = disc(18),
    scratch = new T.Object3D();
  const layers = VALVES.map((k) => {
    const turns = k === "pulmonary" ? pulmonaryCells() : null;
    const count = turns ? 2 * branchSamples : inlet(k) ? 94 : 78;
    const at = route(k);
    const paint = cellPaint(shared, k);
    const mesh = new T.InstancedMesh(cells, paint, count);
    mesh.name = "Passing " + k;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    const seeds = Array.from({ length: turns ? 0 : count }, (_, i) => ({
      phase: (i + noise(i + 458)) / count,
      spin: noise(i + 34) * Math.PI * 2,
      radius: Math.sqrt(noise(i + 51)),
      pitch: noise(i + 552) * Math.PI,
      size: 0.43 + 0.305 * noise(i + 85),
    }));
    function update(c: HeartCycle, t: number, room: Chamber, focus: string, bloodId?: number) {
      const [source, to] = across[k];
      const sample = valveSample(c, k, t);
      mesh.visible =
        (sample.show || !!(turns && onRide.value)) &&
        (room === source || room === to) &&
        (!focus || focus === k || focus === room);
      if (!mesh.visible) return;
      paint.uniforms.keyId.value = bloodId ?? partId(k);
      const { opening, progress } = sample;
      if (turns) {
        const flow = lungFlowAt(c, t);
        for (let i = 0; i < count; i++) {
          const branch = Math.floor(i / branchSamples);
          const r = turns(flow, opening, branch, i % branchSamples, scratch.position);
          const spin = 131 * branch + (i % perBeat) + progress;
          scratch.rotation.set(spin * 4, spin * 0.89, spin * 0.41);
          scratch.scale.set(r, r * 0.84, r);
          scratch.updateMatrix();
          mesh.setMatrixAt(i, scratch.matrix);
        }
        mesh.instanceMatrix.needsUpdate = true;
        return;
      }
      for (let i = 0; i < count; i++) {
        const s = seeds[i],
          u = (s.phase + progress * 2) % 1;
        const angle = s.spin + u * 0.89;
        at(scratch.position, u, Math.cos(angle) * s.radius, Math.sin(angle) * s.radius, opening);
        const size = s.size * smooth(opening, 0.06, 0.52) * smooth(u, 0, 0.17) * smooth(1 - u, 0, 0.16);
        scratch.rotation.set(s.pitch + 3 * u, s.spin + 0.78 * u, angle + 1.62 * u);
        scratch.scale.set(size, size * 0.84, size * 0.93);
        scratch.updateMatrix();
        mesh.setMatrixAt(i, scratch.matrix);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
    return { mesh, paint, update };
  });
  const sample = cellPaint(shared, "lv");
  const pool = new T.InstancedMesh(cells, sample, retainedCount);
  pool.name = "Blood near the ventricular tip";
  pool.frustumCulled = false;
  pool.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const current = new T.InstancedMesh(cells, sample, currentCapacity);
  current.name = "Ventricular current";
  current.frustumCulled = false;
  current.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const lead = cellPaint(shared, "lv");
  lead.defines.LEAD_CELL = 1;
  const ahead = new T.InstancedMesh(cells, sample, 62 * 4);
  ahead.name = "Flow into the arch";
  ahead.frustumCulled = false;
  ahead.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const tracked = new T.InstancedMesh(closeDisc(), lead, 1);
  tracked.name = "One passing cell";
  tracked.frustumCulled = false;
  tracked.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(pool, current, tracked, ahead);
  return {
    group,
    update(c: HeartCycle, t: number, room: Chamber | undefined, focus: string, tip = false, ride?: T.Group) {
      pool.visible = current.visible = false;
      const inside = room === "lv" || room === "rv";
      const bloodId = inside ? chamberPartId(`${room}-blood`) : undefined;
      if (inside && focus === room + "-blood") focus = "";
      onRide.value = +(inside && !!ride);
      tracked.visible = inside && !!ride && (!focus || focus === room || focus === room + "-cell");
      ahead.visible = tracked.visible && room === "lv" && focus !== "lv-cell";
      if (ahead.visible) alongArch(ahead, c, t, scratch);
      if (inside && ride) {
        const s = followHeartCell(ride, nearCell.value, c, room, t);
        lead.uniforms.left.value = +(room === "lv");
        lead.uniforms.keyId.value = chamberPartId(`${room}-cell`);
        scratch.position.copy(nearCell.value);
        // Keep the dimple visible at the default angle as the cell tilts.
        scratch.rotation.set(
          1.21 + 0.57 * Math.cos(0.15 * s),
          0.61 * Math.sin(0.13 * s),
          0.84 * Math.sin(0.136 * s) + 0.23,
        );
        scratch.quaternion.premultiply(ride.quaternion.clone().invert());
        scratch.scale.set(0.98, 0.86, 0.94);
        scratch.updateMatrix();
        tracked.setMatrixAt(0, scratch.matrix);
        tracked.instanceMatrix.needsUpdate = true;
      }
      if (inside && (!focus || focus === room)) {
        pool.visible = tip;
        current.visible = true;
        sample.uniforms.left.value = +(room === "lv");
        sample.uniforms.keyId.value = bloodId;
        ventricularCurrent(current, c, room, t, scratch);
        if (tip) retainedBlood(pool, c, room, t, scratch);
      }
      group.visible = !!room;
      if (room) for (const layer of layers) layer.update(c, t, room, focus, bloodId);
    },
    dispose() {
      for (const { mesh, paint } of layers) {
        mesh.dispose();
        paint.dispose();
      }
      ahead.dispose();
      tracked.dispose();
      tracked.geometry.dispose();
      lead.dispose();
      current.dispose();
      pool.dispose();
      sample.dispose();
      cells.dispose();
    },
  };
}

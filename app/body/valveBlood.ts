import * as T from "three";
import { VALVES, type Chamber, type HeartCycle, type Valve } from "../simulation/heart";
import { motion } from "../surfaces/light";
import { atrialCurrent, atrialCount } from "./atrialBlood";
import { atrialReturn } from "./atrialReturn";
import { retainedLight, turningBlood } from "./turningBlood";
import { valveRoute } from "../pulse/streams";
import { isHead, heads } from "../pulse/supports";
import {
  retainedBlood,
  retainedCount,
  ventricularCurrent,
  currentCapacity,
  type Ventricle,
} from "./ventricularBlood";
import { chamberPartId, partId, cutGLSL, pickGLSL, sectionMotion, throughBlood } from "../pulse/section";
import { swing, across } from "../pulse/valveTiming";
import { archCell, archFraction, archLength, station } from "./archPath";
import { outletBlood } from "./outletBlood";
import { outflowAt } from "./arterialCycle";
import { followHeartCell, heartCellAt, traceSide } from "./ventricularPassage";
import { transport } from "./beat";
import { bloodLight } from "./bloodLight";
import { cellMagnification, heartCargo, type HeartWindow } from "./heartCargo";
import { closeDisc } from "./bloodSpace";
import { noise } from "./tissue";
import { pulmonaryCells, branchSamples, streamSpin } from "./pulmonaryCells";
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
function cellPaint(shared: Record<string, T.IUniform>, k: Valve | Ventricle) {
  return new T.ShaderMaterial({
    defines: k === "lv" || k === "rv" ? { RETAINED: 1 } : {},
    uniforms: {
      ...shared,
      keyId: { value: partId(k) },
      cellAlpha: { value: 1 },
      left: { value: +(k === "mitral" || k === "aortic" || k === "lv") },
    },
    vertexShader: `
    ${motion}
    ${sectionMotion}
    uniform float squeeze,atrium,onRide,sectionCells;
    varying vec3 local;
    uniform vec3 nearCell;
    #ifdef LEAD_CELL
      varying vec3 sight,discPoint;
    #endif
    varying vec3 E,N;
    varying float edge;
    void main() {
      vec3 centre=instanceMatrix[3].xyz;
      mat3 shape=mat3(instanceMatrix);
      // The instances tilt and flex. Correct the normal for the
      // non-uniform axes before reflecting light from either face.
      vec3 lengths=vec3(dot(shape[0],shape[0]),dot(shape[1],shape[1]),dot(shape[2],shape[2]));
      vec3 bent=position,axis=normal;
      #ifndef LEAD_CELL
      // Vary the flex as the disc turns. Shear about the mid-plane
      // leaves its centre and volume fixed. Warp the normal with it.
      float bend=.19*shape[1].z*inversesqrt(max(lengths.y,.000001))*(1.-sectionCells);
      bent.y+=bend*position.x*position.z;
      axis.xz-=bend*position.zx*normal.y;
      #endif
      vec3 n=shape*(axis/max(lengths,vec3(.000001)));
      vec3 delta=shape*bent;
      deform(centre,n,squeeze,atrium);
      vec4 eye=modelViewMatrix*vec4(centre,1.);
      #ifdef RETAINED
      float weight=smoothstep(2.6,7.4,length(eye.xyz));
      #else
      float weight=smoothstep(4.,10.,length(eye.xyz));
      #endif
      #ifdef LEAD_CELL
      sight=normalize(-eye.xyz);
      discPoint=position;
      weight=1.;
      #else
      if (onRide>.5) {
        weight*=smoothstep(1.6,3.,length(instanceMatrix[3].xyz-nearCell));
        weight*=smoothstep(1.2,2.5,length(eye.xy)+max(0.,-eye.z-6.));
      }
      #endif
      // From outside the exposed blood, let the current remain
      // continuous between discs. A held cell keeps its own scale.
      #ifdef LEAD_CELL
      delta*=weight*(1.+sectionCells*.49);
      #else
      // Leave room for the moving cross-section around the cells.
      #ifdef ATRIUM
        delta*=weight*mix(.78,1.41,sectionCells);
      #else
        delta*=weight*mix(.78,1.69,sectionCells);
      #endif
      #endif
      local=centre+delta;
      vec4 p=eye+modelViewMatrix*vec4(delta,0.);
      E=-p.xyz;
      N=normalMatrix*n;
      edge=length(position.xz);
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    ${pickGLSL}
    ${cutGLSL}
    varying vec3 local;
    uniform float sectionCells,onRide;
    #ifdef LEAD_CELL
    uniform float guide,aperture;
    varying vec3 sight,discPoint;
    #endif
    ${throughBlood}
    uniform float keyId,left,cellAlpha;
    varying vec3 E,N;
    varying float edge;
    #ifdef LEAD_CELL
    float fleckAt(vec3 p){
      p=fract(p*.1031);
      p+=dot(p,p.yzx+33.33);
      return fract((p.x+p.y)*p.z);
    }
    float film(vec3 p){
      vec3 i=floor(p),q=fract(p);
      q=q*q*(3.-2.*q);
      vec3 x=vec3(1,0,0),y=x.yxz,z=x.yzx;
      return mix(mix(mix(fleckAt(i),fleckAt(i+x),q.x),mix(fleckAt(i+y),fleckAt(i+x+y),q.x),q.y),
        mix(mix(fleckAt(i+z),fleckAt(i+x+z),q.x),mix(fleckAt(i+y+z),fleckAt(i+1.),q.x),q.y),q.z);
    }
    #endif
    void main(){
      // In section the cells move in the same clipped volume as the
      // leaflets. Leave the selectable tissue behind them accessible.
      #ifndef LEAD_CELL
        if(sectionCells>.5 && (picking>.5||acrossCut(local)>0.)) discard;
        #endif
      #ifdef ATRIUM
      if(picking>.5&&onRide>.5)discard;
      #endif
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
      #ifndef LEAD_CELL
      if(sectionCells<.5) {
        // Transmitted light softens the shallow centre. The curved
        // rim catches a narrow reflection against the darker fluid.
        float through=(1.-smoothstep(.07,.73,edge))*max(0.,dot(v,n));
        float back=pow(max(0.,dot(n,normalize(vec3(.58,.57,-.29)))),3.);
        float gloss=pow(max(0.,dot(n,normalize(v+vec3(.65,.57,-.34)))),46.);
        vec3 pigment=mix(vec3(.51,.021,.082),vec3(.855,.097,.067),oxygen);
        c=pigment*(.16+.89*soft+.24*back);
        c+=vec3(.48,.136,.083)*through+vec3(.4,.116,.057)*(grazing+.45*back);
        c+=vec3(1.,.57,.43)*(.21*glint+.3*glint*glint*glint)+vec3(.88,.73,.63)*.42*gloss;
        // Hold the nearest reflections in focus. Further into the
        // chamber the sample recedes into its own blood colour.
        float distanceInBlood=max(length(E)-4.,0.);
        vec3 medium=mix(vec3(.245,.009,.045),vec3(.412,.026,.018),oxygen);
        c=mix(medium,c,exp(-distanceInBlood*.019));
      }
      #ifdef ATRIUM
      if(sectionCells>.5)c=mix(c,vec3(.24,.016,.027),.32);
      #endif
      #endif
      if(sectionCells<.5)c=inBlood(c,E,mix(5.,3.,left));
      if(sectionCells>.5) {
              // The front sample stays readable against the moving section.
        // Further discs take the colour of the surrounding blood.
        float nearCut=1.-smoothstep(3.,24.,-acrossCut(local));
        vec3 edgeLight=mix(vec3(.96,.246,.345),vec3(1.,.34,.183),oxygen);
        vec3 medium=mix(vec3(.11,.003,.036),vec3(.226,.013,.013),oxygen);
        float lit=.29+.62*nearCut;
        c=mix(medium,c*(1.07+.30*nearCut),lit);
        c+=edgeLight*(.23*grazing+.26*glint+.29*glint*glint+.14*soft)*lit;
        // In a shallow cut the larger arteries can be very close to
        // the plane. Keep the dimple and the red pigment in the highlights.
        float centre=1.-smoothstep(.14,.79,edge);
        c*=vec3(.98,.86,.91)*(1.-.15*centre);
        c/=1.+.38*max(c.r-1.,0.);
      }
      #ifdef LEAD_CELL
      float wrap=pow(max(0.,1.-abs(dot(n,v))),.85);
      // The thinner middle transmits more light. The folded rim
      // catches a broad, warm reflection and a narrow cool one.
      float thin=1.-smoothstep(.08,.68,edge);
      float fold=smoothstep(.68,1.,edge);
      float reflection=pow(max(0.,dot(n,normalize(v+vec3(.48,.61,-.41)))),43.);
      float scatter=.36+.64*max(0.,dot(n,normalize(vec3(-.54,-.35,.71))));
      c=c*vec3(.80,.84,.91)+vec3(.039,.007,.012);
      c+=vec3(.187,.035,.013)*thin*scatter+vec3(.169,.054,.024)*wrap;
      c+=vec3(.401,.243,.101)*fold*(.47+.53*glint);
      c+=vec3(1.,.96,.87)*pow(glint,3.)*.43+vec3(.68,.53,.67)*reflection*.43;
      #endif
      #ifdef LEAD_CELL
      if(aperture>.0){
        // Subtle variations follow the membrane as it moves. Keep
        // returning blood dark red even in this enlarged view.
        float field=film(discPoint*10.);
        float grain=film(discPoint*54.+field*1.6);
        float sheen=film(discPoint*21.+field);
        c*=mix(vec3(.78,.55,.81),vec3(1.,.95,.92),oxygen)
           *(.84+.12*sheen+.14*grain+.09*field);
        c+=vec3(.23,.115,.107)*smoothstep(.69,.91,grain)*(.24+.76*reflection);
        float gap=length(cross(E,sight))-aperture;
        // closeDisc is drawn from the upper pole. The near face
        // winds clockwise. The far side lines the bottom of the cut.
        if(!gl_FrontFacing){
          if(gap<0.) discard;
          c+=vec3(.57,.24,.10)*(1.-smoothstep(0.,.037,gap));
          c+=vec3(.24,.088,.042)*(1.-smoothstep(0.,.128,gap));
        }else {
          float inner=1.-smoothstep(0.,.43,abs(gap));
          c=c*vec3(.22,.145,.19)+vec3(.065,.005,.011);
          c+=vec3(.25,.053,.033)*inner*(.66+.34*scatter);
          c+=vec3(.16,.035,.018)*grazing;
          c+=vec3(.073,.013,.029)*(.61*grain*grain+field*sheen);
        }
      }
      gl_FragColor=vec4(c,guide);
      #else
      // In a transparent disc the shallow edge stays easier to follow
// than the dimple. Preserve the reflection as the face turns.
float rim=cellAlpha<.9 ? (.34*grazing+.13*glint) : 0.;
gl_FragColor=vec4(c+rim*vec3(.64,.24,.08),cellAlpha+rim);
      #endif
    }`,
    side: T.DoubleSide,
  });
}
function alongArch(mesh: T.InstancedMesh, c: HeartCycle, t: number, scratch: T.Object3D, height: number) {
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
      // Keep the limb behind the arch hidden until the bend is in the section.
      const connected = 1 - (1 - smooth(height, 32, 40)) * smooth(d, 69, 90);
      const size =
        connected * (0.44 + 0.53 * noise(lane * 4.9)) * smooth(d, 25, 34) * (1 - smooth(d, 94, 118));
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
  const sectionCells = { value: 0 },
    onRide = { value: 0 },
    nearCell = { value: new T.Vector3() };
  shared = { ...shared, onRide, nearCell, sectionCells };
  const group = new T.Group();
  group.name = "Flow through the valves";
  const fluid = { lv: turningBlood(shared, "lv"), rv: turningBlood(shared, "rv") };
  const held = retainedLight(shared);
  group.add(fluid.lv.group, fluid.rv.group, held.mesh);
  const outlet = outletBlood(shared);
  group.add(outlet.group);
  // Use the ride profile at a lower tessellation for the surrounding sample.
  const cells = closeDisc(14, 20),
    scratch = new T.Object3D();
  const veins = atrialReturn(cells, (left) => cellPaint(shared, left ? "mitral" : "tricuspid"));
  group.add(veins.group);
  const layers = VALVES.map((k) => {
    const turns = k === "pulmonary" ? pulmonaryCells() : null;
    const count = turns ? 2 * branchSamples : inlet(k) ? 94 : 78;
    const at = valveRoute(k);
    const paint = cellPaint(shared, k);
    const mesh = new T.InstancedMesh(cells, paint, count);
    mesh.name = "Passing " + k;
    mesh.frustumCulled = false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(mesh);
    const seeds = Array.from({ length: count }, (_, i) => ({
      phase: (i + noise(i + 458)) / count,
      spin: noise(i + 34) * Math.PI * 2,
      radius: Math.sqrt(noise(i + 51)),
      pitch: noise(i + 552) * Math.PI,
      size: 0.43 + 0.305 * noise(i + 85),
    }));
    function update(
      c: HeartCycle,
      t: number,
      room: Chamber | undefined,
      focus: string,
      sectionHeight: number,
      bloodId?: number,
    ) {
      const [source, to] = across[k];
      const sample = valveSample(c, k, t);
      // Looking along a cord must not empty the valve it supports.
      // Only fade an existing crossing. A closed inlet stays closed.
      const supporting = isHead(focus) && heads[focus].valve === k;
      paint.transparent = supporting;
      paint.depthWrite = !supporting;
      paint.uniforms.cellAlpha.value = supporting ? 0.51 : 1;
      mesh.visible =
        (sample.show || !!(turns && (onRide.value || (sectionCells.value && sectionHeight > 17)))) &&
        (!!sectionCells.value || room === source || room === to) &&
        (!focus ||
          focus === k ||
          supporting ||
          focus === room ||
          (!!sectionCells.value && (focus === source || focus === to)));
      if (!mesh.visible) return;
      paint.uniforms.keyId.value = bloodId ?? partId(k);
      const { opening, progress } = sample;
      if (turns) {
        const flow = lungFlowAt(c, t);
        for (let i = 0; i < count; i++) {
          const branch = Math.floor(i / branchSamples);
          const r = turns(flow, opening, branch, i % branchSamples, scratch.position, sectionHeight);
          const spin = streamSpin(branch, i, scratch.position);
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
  const returnPaint = cellPaint(shared, "rv");
  // Both ventricular tips can be exposed by a single cut. The left
  // sample is also used for the isolated tip of either ventricle.
  const rightPool = new T.InstancedMesh(cells, returnPaint, retainedCount);
  rightPool.name = "Blood near the right ventricular tip in section";
  rightPool.frustumCulled = false;
  rightPool.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(rightPool);
  const returning = new T.InstancedMesh(cells, returnPaint, currentCapacity);
  returning.name = "Right ventricular current in section";
  returning.frustumCulled = false;
  returning.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const atrialPaint = cellPaint(shared, "mitral");
  atrialPaint.defines.ATRIUM = 1;
  const atrial = new T.InstancedMesh(cells, atrialPaint, atrialCount);
  atrial.name = "Atrial current";
  atrial.frustumCulled = false;
  atrial.instanceMatrix.setUsage(T.DynamicDrawUsage);
  // The close view needs only one atrial sample. In section both sides
  // may be exposed at once, with independent currents and oxygen shades.
  const rightPaint = cellPaint(shared, "tricuspid");
  rightPaint.defines.ATRIUM = 1;
  const rightAtrial = new T.InstancedMesh(cells, rightPaint, atrialCount);
  rightAtrial.name = "Right atrial current in section";
  rightAtrial.frustumCulled = false;
  rightAtrial.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const lead = cellPaint(shared, "lv");
  lead.defines.LEAD_CELL = 1;
  lead.uniforms.guide = { value: 1 };
  const aperture = (lead.uniforms.aperture = { value: 0 });
  let cargo: ReturnType<typeof heartCargo> | undefined;
  const ahead = new T.InstancedMesh(cells, sample, 62 * 4);
  ahead.name = "Flow into the arch";
  ahead.frustumCulled = false;
  ahead.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const faceOn = new T.Quaternion().setFromEuler(new T.Euler(Math.PI / 2, 0, 0));
  const tracked = new T.InstancedMesh(closeDisc(), lead, 1);
  tracked.name = "One passing cell";
  tracked.frustumCulled = false;
  tracked.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(pool, current, returning, atrial, rightAtrial, tracked, ahead);
  const pools = [pool, current, atrial, ahead];
  const scattering = [...pools, ...layers.map((l) => l.mesh)].map(bloodLight);
  return {
    group,
    pickProtein(camera: T.PerspectiveCamera, x: number, y: number) {
      return aperture.value > 0 ? cargo?.hit(camera, x, y) : undefined;
    },
    picking(active: boolean) {
      veins.picking(active);
      if (cargo) cargo.group.visible = !active && aperture.value > 0;
    },
    update(
      c: HeartCycle,
      t: number,
      room: Chamber | undefined,
      focus: string,
      tip = false,
      ride?: T.Group,
      inSection = false,
      cutHeight = 0,
      view?: HeartWindow,
    ) {
      if (cargo) cargo.group.visible = false;
      aperture.value = 0;
      sectionCells.value = +(inSection && !room);
      const trace = sectionCells.value ? traceSide(focus) : undefined;
      if (trace) focus = trace;
      const height = sectionCells.value ? cutHeight : 100;
      held.mesh.visible = pool.visible = rightPool.visible = current.visible = returning.visible = false;
      fluid.lv.group.visible = fluid.rv.group.visible = false;
      if (sectionCells.value) {
        current.visible = !focus || focus === "lv" || focus === "lv-blood";
        returning.visible = !focus || focus === "rv" || focus === "rv-blood";
        if (current.visible) {
          sample.uniforms.left.value = 1;
          fluid.lv.show(ventricularCurrent(current, c, "lv", t, scratch));
        }
        if (returning.visible) fluid.rv.show(ventricularCurrent(returning, c, "rv", t, scratch));
        pool.visible = current.visible;
        rightPool.visible = returning.visible;
        if (pool.visible) retainedBlood(pool, c, "lv", t, scratch);
        if (rightPool.visible) retainedBlood(rightPool, c, "rv", t, scratch);
      }
      const inside = room === "lv" || room === "rv";
      const bloodId = room ? chamberPartId(`${room}-blood`) : undefined;
      if (room && focus === room + "-blood") focus = "";
      onRide.value = +(inside && !!ride);
      veins.update(c, t, room, focus);
      rightAtrial.visible = !!sectionCells.value && (!focus || focus === "ra" || focus === "ra-blood");
      if (rightAtrial.visible) atrialCurrent(rightAtrial, c, "ra", t, scratch);
      atrial.visible = sectionCells.value
        ? !focus || focus === "la" || focus === "la-blood"
        : !!room && (!!onRide.value || room === "la" || room === "ra") && (!focus || focus === room);
      if (atrial.visible) {
        const id = sectionCells.value || room?.startsWith("l") ? "la" : "ra";
        atrialPaint.uniforms.left.value = +(id === "la");
        atrialPaint.uniforms.keyId.value = chamberPartId(`${id}-blood`);
        atrialCurrent(atrial, c, id, t, scratch);
      }
      const showWall = focus === "aorta-lining" || focus === "trunk-lining";
      tracked.visible =
        !!trace || (inside && !!ride && (!focus || showWall || focus === room || focus === room + "-cell"));
      lead.uniforms.guide.value = showWall ? 0.285 : 1;
      // A traced disc is shown through the translucent tissue even when
      // the held cutting plane would hide this point on its route.
      tracked.renderOrder = trace ? 100 : showWall ? 4 : 0;
      lead.transparent = showWall || !!trace;
      lead.depthWrite = !showWall;
      lead.depthTest = !trace;
      ahead.visible = sectionCells.value
        ? height > -6 && (!focus || focus === "lv" || focus === "aortic" || focus === "lv-blood")
        : tracked.visible && !showWall && room === "lv" && focus !== "lv-cell";
      outlet.update(
        c,
        t,
        !!sectionCells.value && ahead.visible,
        !!sectionCells.value &&
          height > 8 &&
          (!focus || focus === "rv" || focus === "pulmonary" || focus === "rv-blood"),
      );
      if (ahead.visible) {
        sample.uniforms.left.value = 1;
        alongArch(ahead, c, t, scratch, height);
      }
      const side = trace ?? (inside && ride ? room : undefined);
      if (side) {
        const s = ride
          ? followHeartCell(ride, nearCell.value, c, side, t)
          : heartCellAt(nearCell.value, c, side, t).s;
        lead.uniforms.left.value = +(side === "lv");
        lead.uniforms.keyId.value = chamberPartId(`${side}-cell`);
        scratch.position.copy(nearCell.value);
        // Keep the dimple visible at the default angle as the cell tilts.
        scratch.rotation.set(
          1.21 + 0.57 * Math.cos(0.15 * s),
          0.61 * Math.sin(0.13 * s),
          0.84 * Math.sin(0.136 * s) + 0.23,
        );
        const window = ride && focus === side + "-cell" ? view : undefined;
        const zoom = cellMagnification(window?.cut ?? 0);
        if (zoom) scratch.quaternion.slerp(faceOn, zoom * 0.81);
        if (ride) scratch.quaternion.premultiply(ride.quaternion.clone().invert());
        else scratch.rotation.x += 1.07;
        // A subtle reversible flex follows the same two flow pulses as
        // the ride. Keep the cell centre and volume fixed.
        const delivery = transport(c, side === "lv" ? "aortic" : "pulmonary", t).flux;
        const filling = transport(c, side === "lv" ? "mitral" : "tricuspid", t).flux;
        const flex = 1 + 0.093 * smooth(delivery + filling, 0, 800);
        scratch.scale.set(0.98 * flex, 0.86, 0.94 / flex);
        if (trace) scratch.scale.multiplyScalar(2.27);
        if (window && zoom) {
          scratch.scale.multiplyScalar(1 + 1.64 * zoom);
          cargo ??= heartCargo(group, tracked);
          aperture.value = cargo.show(scratch, c, t, window);
        }
        scratch.updateMatrix();
        tracked.setMatrixAt(0, scratch.matrix);
        tracked.instanceMatrix.needsUpdate = true;
      }
      // Cells over the myocardium should keep their place and motion. Fade
      // both sides of each disc together and keep the same picking pass.
      // A cell ride, a valve study and a section have their own visibility.
      const behind =
        inside &&
        !ride &&
        (focus === "wall" ||
          focus === "ridges" ||
          focus === "supports" ||
          (isHead(focus) && heads[focus].room === room));
      sample.transparent = behind;
      sample.depthWrite = !behind;
      sample.uniforms.cellAlpha.value = behind ? 0.215 : 1;
      if (inside && (!focus || focus === room || behind)) {
        pool.visible = tip;
        current.visible = true;
        sample.uniforms.left.value = +(room === "lv");
        sample.uniforms.keyId.value = bloodId;
        const flow = ventricularCurrent(current, c, room, t, scratch);
        if (!behind) fluid[room].show(flow);
        if (tip) {
          const sample = retainedBlood(pool, c, room, t, scratch);
          if (!behind && !ride) held.show(sample);
        }
      }
      group.visible = !!room || !!sectionCells.value;
      if (group.visible) for (const layer of layers) layer.update(c, t, room, focus, height, bloodId);
      scattering.forEach((light, i) => {
        const crossing = !!sectionCells.value && i >= pools.length;
        light.update(crossing || (!!room && (!focus || focus === room)));
      });
    },
    dispose() {
      for (const { mesh, paint } of layers) {
        mesh.dispose();
        paint.dispose();
      }
      for (const light of scattering) light.dispose();
      outlet.dispose();
      veins.dispose();
      held.dispose();
      fluid.lv.dispose();
      fluid.rv.dispose();
      ahead.dispose();
      cargo?.dispose();
      tracked.dispose();
      tracked.geometry.dispose();
      lead.dispose();
      rightPaint.dispose();
      rightAtrial.dispose();
      atrialPaint.dispose();
      atrial.dispose();
      returnPaint.dispose();
      returning.dispose();
      current.dispose();
      rightPool.dispose();
      pool.dispose();
      sample.dispose();
      cells.dispose();
    },
  };
}

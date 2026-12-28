import * as T from "three";
import { refine } from "../pulse/refine";
import { sat, smooth } from "./tissue";

export type UreterSide = "left" | "right";
// At 1061 mm the right plane still meets a lateral calyx. Measure the
// tube one slice lower so the path begins in one continuous passage.
const start = { left: 1074, right: 1058 };
const bottom = { left: 897, right: 890 };
export const channelSide = (x: number): UreterSide => (x > 0 ? "left" : "right");
export const urinaryTube = (piece: string) =>
  piece === "ureters" || piece === "drainage" || piece === "inflow";

// Intersect the actual wall triangles in transverse planes. Use only
// the unbranched section, downstream of the renal collecting system.
export function tubeAxis(source: T.BufferGeometry, side: UreterSide) {
  const index = source.index!,
    p = source.getAttribute("position");
  const centers: T.Vector3[] = [];
  const ring = new T.Box3(),
    a = new T.Vector3(),
    b = new T.Vector3();
  for (let y = start[side]; y >= bottom[side]; y -= 3) {
    ring.makeEmpty();
    for (let k = 0; k < index.count; k += 3) {
      for (let j = 0; j < 3; j++) {
        const i = index.getX(k + j),
          h = index.getX(k + ((j + 1) % 3));
        if (p.getY(i) <= y === p.getY(h) <= y) continue;
        a.fromBufferAttribute(p, i);
        b.fromBufferAttribute(p, h);
        ring.expandByPoint(a.lerp(b, (y - a.y) / (b.y - a.y)));
      }
    }
    if (!ring.isEmpty()) centers.push(ring.getCenter(new T.Vector3()));
  }
  return new T.CatmullRomCurve3(centers);
}

// Map each wall vertex once to a distance from the kidney and a
// local radius. Deform in that cross-section, never about a global axis.
export function ureterSurface(source: T.BufferGeometry, side: UreterSide) {
  const path = tubeAxis(source, side);
  const line = path.getSpacedPoints(96);
  const length = path.getLength();
  const tangents = line.map((_, j) =>
    new T.Vector3().subVectors(line[Math.min(96, j + 1)], line[Math.max(0, j - 1)]).normalize(),
  );
  const g = refine(source, 3);
  const p = g.getAttribute("position"),
    radial = new T.BufferAttribute(new Float32Array(p.count * 4), 4);
  const course = new T.BufferAttribute(new Float32Array(p.count * 4), 4);
  const q = new T.Vector3(),
    d = new T.Vector3(),
    v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i);
    if (q.y > start[side]) {
      radial.setXYZW(i, 0, 0, 0, -1);
      continue;
    }
    let at = 0,
      distance = Infinity;
    for (let j = 0; j < line.length - 1; j++) {
      d.subVectors(line[j + 1], line[j]);
      const t = sat(v.subVectors(q, line[j]).dot(d) / d.lengthSq());
      const err = v.addScaledVector(d, -t).lengthSq();
      if (err < distance) {
        at = (j + t) / (line.length - 1);
        distance = err;
        radial.setXYZW(i, v.x, v.y, v.z, at);
      }
    }
    const j = Math.min(95, Math.floor(at * 96));
    d.lerpVectors(tangents[j], tangents[j + 1], at * 96 - j).normalize();
    course.setXYZW(i, d.x, d.y, d.z, length);
  }
  g.setAttribute("course", course);
  g.userData.axis = path;
  g.userData.side = side;
  g.setAttribute("ring", radial);
  return g;
}

export const transitSeconds = 7.6;
export function waveCenter(seconds: number, side: UreterSide) {
  const phase = seconds / transitSeconds + (side === "left" ? 0.31 : 0.81);
  return 1.34 * (phase - Math.floor(phase)) - 0.17;
}
export function timeForWave(position: number, side: UreterSide) {
  return transitSeconds * ((sat(position) + 0.17) / 1.34 - (side === "left" ? 0.31 : 0.81));
}
// At the terminal ring the right pocket peaks at 1/4 turn and the
// left pocket at 3/4. Both local openings use the same clock as the
// registered ureters, even through pause, scrubbing and camera changes.
export function inletPhase(seconds: number) {
  const t = (seconds - timeForWave(1, "right")) / transitSeconds + 0.25;
  return t - Math.floor(t);
}
export function inletTime(phase: number) {
  return timeForWave(1, "right") + (phase - 0.25) * transitSeconds;
}
export function setTransit(v: T.Vector4, rate: number, travel: number) {
  v.set(7, sat(rate / 12), waveCenter(travel, "left"), waveCenter(travel, "right"));
}

// The reference ureters end at different distances from the bladder.
// Keep both ends just inside its moving base at every filling level.
// Coefficients follow the bladder deformation in anatomy.ts.
export function bladderJoin(side: UreterSide, fill: number) {
  const x = side === "left" ? 1 : -1;
  const r = 1 + (fill - 1) * smooth(868, 901, 889) * 0.63;
  const reference = side === "left" ? [25, 897, -24] : [-11, 890, -25];
  return new T.Vector3(x * 12.5 * r, 868 + 21 * (1 + (fill - 1) * 1.45), -7 - 13 * r).sub(
    new T.Vector3(...reference),
  );
}

// Sample the same section for the raycast wall and its opened lining.
export function tubeBand(along: number, position: number, rate: number) {
  const amount = Math.sqrt(rate);
  const width = 0.041 + 0.053 * amount,
    gap = along - position;
  const activity = amount < 0.000001 ? 0 : smooth(0, 0.047, along) * (1 - smooth(0.94, 1, along));
  const pocket = activity * (1 - smooth(0.11, 1, Math.abs(gap / width)));
  const press = activity * (1 - smooth(0.13, 1, Math.abs((gap + width + 0.019) / 0.038)));
  const extra =
    smooth(0, 0.036, along) *
    (1 - smooth(0.89, 1, along)) *
    (0.11 + (0.58 + 0.87 * amount) * pocket - 0.44 * press);
  return { pocket, press, extra };
}

// The urine pocket changes the visible width by more than a tube
// radius. Pick the same surface as pulseWall, including the moving inlet.
export function attachTubeMotion(mesh: T.Mesh<T.BufferGeometry, T.ShaderMaterial>) {
  const rest = mesh.getVertexPosition.bind(mesh);
  const { transfer, leftJoin, rightJoin } = mesh.material.uniforms;
  const ring = mesh.geometry.getAttribute("ring");
  const radial = new T.Vector3();
  mesh.getVertexPosition = (i, p) => {
    rest(i, p);
    const along = ring.getW(i);
    if (along < 0) return p;
    const left = p.x > 0;
    const { y: rate, z, w } = transfer.value as T.Vector4;
    const { extra } = tubeBand(along, left ? z : w, rate);
    p.addScaledVector(radial.fromBufferAttribute(ring, i), extra);
    return p.addScaledVector((left ? leftJoin : rightJoin).value, smooth(0.84, 1, along));
  };
}

export function rideFromInletPhase(phase: number, side: UreterSide) {
  const at = waveCenter(inletTime(phase), side);
  // In the interval between pockets the next ride starts at the kidney.
  return at > 1.000001 ? 0 : sat(at);
}

export const tubeVertex = `
#ifdef URINARY_TUBE
 attribute vec4 ring,course;
 uniform vec4 transfer;
 uniform vec3 leftJoin,rightJoin;
 varying vec3 surge,radial;
 vec3 pulseAt(float along,float position,float amount){
   float width=.041+.053*amount;
   float gap=along-position;
   float pocket=1.-smoothstep(.11,1.,abs(gap/width));
   float press=1.-smoothstep(.13,1.,abs((gap+width+.019)/.038));
   float activity=step(.000001,amount)*smoothstep(0.,.047,along)*(1.-smoothstep(.94,1.,along));
   vec2 pair=vec2(pocket,press)*activity;
   float extra=smoothstep(.0,.036,along)*(1.-smoothstep(.89,1.,along))*(.11+(.58+.87*amount)*pair.x-.44*pair.y);
   return vec3(pair,extra);
 }
 void pulseWall(inout vec3 p,inout vec3 n){
   float along=ring.w;
   float position=p.x>0.?transfer.z:transfer.w;
   float amount=sqrt(max(0.,transfer.y));
   vec3 delta=p.x>0.?leftJoin:rightJoin;
   vec3 here=pulseAt(along,position,amount);
   surge=vec3(here.xy,along);
   p+=ring.xyz*here.z+delta*smoothstep(.84,1.,along);
   radial=ring.xyz;
   if(along<0.||length(ring.xyz)<.001||course.w<=0.)return;
   // Tilt the normal along the slope of this same bolus. At the
   // bladder take the moving terminal attachment into account too.
   float h=.002;
   float rise=pulseAt(along+h,position,amount).z-pulseAt(along-h,position,amount).z;
   float pull=smoothstep(.84,1.,along+h)-smoothstep(.84,1.,along-h);
   vec3 path=course.xyz*(2.*h*course.w)+delta*pull;
   vec3 axis=normalize(path),across=normalize(cross(axis,vec3(1.,0.,0.)));
   vec3 wall=normalize(mix(n,normalize(ring.xyz),.33+.46*surge.x));
   vec3 facing=wall-axis*dot(wall,axis);
   vec3 pulse=facing-axis*(length(ring.xyz)*rise/max(length(path),.001));
   n=normalize(mix(n,pulse,smoothstep(.006,.048,along)));
   // A transverse frame keeps fine surface vessels from winding
   // around the tube when the course turns towards the bladder.
   radial=vec3(dot(ring.xyz,cross(across,axis)),0.,dot(ring.xyz,across));
 }
#endif
`;

import * as T from "three";
import { refine } from "../pulse/refine";
import { sat, smooth } from "./tissue";

export type UreterSide = "left" | "right";
const start = { left: 1074, right: 1061 };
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
  const g = refine(source, 3);
  const p = g.getAttribute("position"),
    radial = new T.BufferAttribute(new Float32Array(p.count * 4), 4);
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
  }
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
    const amount = Math.sqrt(rate);
    const width = 0.041 + 0.053 * amount,
      gap = along - (left ? z : w);
    const activity = amount < 0.000001 ? 0 : smooth(0, 0.047, along) * (1 - smooth(0.94, 1, along));
    const pocket = activity * (1 - smooth(0.11, 1, Math.abs(gap / width)));
    const press = activity * (1 - smooth(0.13, 1, Math.abs((gap + width + 0.019) / 0.038)));
    p.addScaledVector(
      radial.fromBufferAttribute(ring, i),
      smooth(0, 0.036, along) *
        (1 - smooth(0.89, 1, along)) *
        (0.11 + (0.58 + 0.87 * amount) * pocket - 0.44 * press),
    );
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
 attribute vec4 ring;
 uniform vec4 transfer;
 uniform vec3 leftJoin,rightJoin;
 varying vec3 surge,radial;
 void pulseWall(inout vec3 p){
   radial=ring.xyz;
   float along=ring.w;
   float position=p.x>0.?transfer.z:transfer.w;
   float amount=sqrt(transfer.y);
   float width=.041+.053*amount;
   float gap=along-position;
   float pocket=1.-smoothstep(.11,1.,abs(gap/width));
   float press=1.-smoothstep(.13,1.,abs((gap+width+.019)/.038));
   float activity=step(.000001,amount)*smoothstep(0.,.047,along)*(1.-smoothstep(.94,1.,along));
   surge=vec3(pocket*activity,press*activity,along);
   p+=ring.xyz*smoothstep(.0,.036,along)*(1.-smoothstep(.89,1.,along))*(.11+(.58+.87*amount)*surge.x-.44*surge.y);
   p+=(p.x>0.?leftJoin:rightJoin)*smoothstep(.84,1.,along);
 }
#endif
`;

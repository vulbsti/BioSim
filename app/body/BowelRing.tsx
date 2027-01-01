import * as T from "three";
import { atlasField } from "./atlasField";
import { bowelField } from "./bowelInterior";
import { Maximize2, Minimize2, X } from "lucide-react";
import { ringRange } from "./gutWaves";
import { squeezeSeconds } from "./gastricTiming";

export function inTurn(section: string, at: number | undefined) {
  const limits = ringRange(section);
  if (!limits || !at || !Number.isInteger(at) || at < limits.start || at > limits.end) return;
  // Stop short of the atlas end caps.
  return Math.min(limits.end - 2, Math.max(limits.start + 2, at));
}

type Spot = { p: T.Vector3; n: T.Vector3; wave: number; weight: number; shift: number };
const circle = 2 * Math.PI;

// Match alongGut at the actual vertices of the selected cross section.
// Only the jejunum and ileum use the later (mixing) term throughout.
function inward(point: Spot, time: number, strength: number) {
  const t = (circle * time) / squeezeSeconds;
  const forward = (0.5 + 0.5 * Math.cos(t - point.wave - 4.33 - 0.89)) ** 3;
  const grip = (0.5 + 0.5 * Math.cos(2 * point.wave) * Math.sin(2 * t + point.shift)) ** 2;
  return 2.34 * point.weight * strength * (0.72 * grip + 0.28 * forward);
}
export function inspectTurn(g: T.BufferGeometry, id: number) {
  const arc = g.getAttribute("bowelArc");
  if (!arc || arc.itemSize < 4) return;
  const points: Spot[] = [];
  const center = new T.Vector3(),
    next = new T.Vector3();
  let forward = 0;
  for (let i = 0; i < arc.count; i++) {
    if (arc.getW(i) === id + 1) {
      next.add(new T.Vector3().fromBufferAttribute(g.getAttribute("position"), i));
      forward++;
    }
    if (arc.getW(i) !== id) continue;
    const p = new T.Vector3().fromBufferAttribute(g.getAttribute("position"), i);
    center.add(p);
    const n = new T.Vector3().fromBufferAttribute(g.getAttribute("normal"), i);
    const a = arc.getX(i),
      b = arc.getY(i);
    points.push({
      p,
      n,
      wave: Math.atan2(b, a),
      weight: Math.min(1, Math.hypot(a, b)),
      shift: 0.019 * p.x - 0.013 * p.y + 0.01 * p.z,
    });
  }
  if (points.length !== 34) return;
  center.divideScalar(points.length);
  for (const q of points) q.p.sub(center);

  // Flatten the plane of this contour. Keep the outline and direction
  // of every wall normal instead of fitting a circle to the average.
  const x = points[0].p.clone().normalize();
  const y = new T.Vector3();
  for (const { p } of points) {
    const v = p.clone().addScaledVector(x, -x.dot(p));
    if (v.lengthSq() > y.lengthSq()) y.copy(v);
  }
  y.normalize();
  const plane = new T.Vector3().crossVectors(x, y).normalize();
  const down = new T.Vector3(0, -1, 0).addScaledVector(plane, plane.y);
  if (down.lengthSq() > 0.01) {
    y.copy(down.normalize());
    x.crossVectors(y, plane).normalize();
  }
  const bearing = ({ p }: Spot) => Math.atan2(p.dot(y), p.dot(x));
  points.sort((a, b) => bearing(a) - bearing(b));
  const outline = (time: number, amount: number, shape?: T.BufferAttribute) => {
    let index = 1;
    const strength = Math.sqrt(amount);
    let d = "",
      shift = 0,
      slope = 0;
    for (const point of points) {
      const move = inward(point, time, strength);
      shift += move;
      slope += inward(point, time + 0.065, strength) - inward(point, time - 0.065, strength);
      const { p, n } = point;
      const a = x.dot(p) - x.dot(n) * move,
        b = y.dot(p) - y.dot(n) * move;
      shape?.setXYZ(index++, a, b, 0);
      d += (d ? "L" : "M") + a.toFixed(2) + " " + b.toFixed(2);
    }
    const mean = shift / points.length;
    const state =
      amount <= 0
        ? "At rest"
        : Math.abs(slope) < 0.36
          ? mean > 0.65
            ? "Narrow"
            : "Open"
          : slope > 0
            ? "Tightening"
            : "Releasing";
    return { d: d + "Z", state, mean };
  };
  const rest = outline(0, 0).d;
  if (forward && next.divideScalar(forward).sub(center).dot(plane) < 0) plane.negate();
  return { id, center, outline, rest, points, plane };
}

// A 34-sided fan maps the material coordinates from this same turn
// into the little section. No readback or extra volume for this view.
type Ring = NonNullable<ReturnType<typeof inspectTurn>>;
export function ringWindow() {
  const count = 34;
  const g = new T.BufferGeometry();
  const shape = new T.BufferAttribute(new Float32Array(3 * (count + 1)), 3);
  const from = new T.BufferAttribute(new Float32Array(3 * (count + 1)), 3);
  g.setAttribute("position", shape);
  g.setAttribute("atlas", from);
  g.setIndex(Array.from({ length: count }, (_, i) => [0, i + 1, 1 + ((i + 1) % count)]).flat());
  const rect = new T.Vector4();
  const material = new T.ShaderMaterial({
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: T.DoubleSide,
    forceSinglePass: true,
    uniforms: {
      rect: { value: rect },
      station: { value: new T.Vector3() },
      ahead: { value: new T.Vector3() },
    } as T.ShaderMaterial["uniforms"],
    vertexShader: `
 attribute vec3 atlas;
 uniform vec4 rect;
 varying vec3 samplePoint;
 varying vec3 section;
 void main(){
   samplePoint=atlas;
   section=vec3(position.xy,step(.01,dot(position.xy,position.xy)));
   gl_Position=vec4(rect.xy+rect.zw*position.xy,0.,1.);
 }`,
    fragmentShader: `
 varying vec3 samplePoint;
 uniform vec4 stomachWave,transfer;
 uniform float travel,ringAt;
 ${atlasField}
 ${bowelField}
// Keep the rim tied to the muscular wall as the section changes shape.
// The dashed contour in the overlay stays on its resting boundary.
varying vec3 section;
uniform vec3 station,ahead;
// Look a short way into the same 3D cavity as the outside cutaway.
// Stop on the first lining. Never sample a second coil behind it.
vec3 beyondRing(vec3 q){
 vec3 ray=normalize(ahead+.031*(q-station));
 float s=0.;
 for(int i=0;i<29;i++){
   s+=1.35;
   if(loopAt(q+s*ray).r<.772) break;
 }
 float a=s-1.35,b=s;
 for(int i=0;i<4;i++){
   float mid=.5*(a+b);
   if(loopAt(q+mid*ray).r<.772)b=mid;
   else a=mid;
 }
 return mucosaIn(q+a*ray,-ray,a)*(1.-.75*smoothstep(5.,39.,a));
}
vec3 cutWall(vec3 q,float inside){
 vec2 p=section.xy;
 float phi=atan(p.y,p.x+.0001);
 float r=section.z;
 float fleck=field(1.4*q);
 float fibre=sin(143.*r+2.8*sin(5.*phi)+3.*field(.55*q));
 float seam=smoothstep(.58,.98,.5+.5*fibre);
 float fold=.5+.5*cos(17.*phi+4.*field(.38*q)-8.*r);
 float crease=pow(fold,3.);
 float key=clamp(dot(normalize(vec2(-.55,-1.)),p/(.08+length(p))),-1.,1.);
 // The paler connective layer runs between the folded lining and
 // the circular muscle. Fine cut fibre bundles follow the contour.
 vec3 muscle=mix(vec3(.53,.091,.078),vec3(.873,.303,.212),.52*fleck+.48*seam);
 float edge=r+.019*(fleck-.5);
 float ridge=1.-smoothstep(.02,.058,abs(edge-.843));
 vec3 flesh=mix(muscle,vec3(.99,.675,.485),.83*ridge);
 flesh*=.85+.22*key+.15*fibre;
 float inner=smoothstep(.76,.90,r+.042*crease);
 vec3 lining=mix(vec3(.49,.062,.066),vec3(.96,.449,.286),.29*fleck+.71*crease);
 lining*=.89-.38*key;
 lining+=vec3(1.,.79,.63)*.31*pow(crease,4.)*smoothstep(.41,.64,fleck);
 vec3 wall=mix(lining,flesh,inner);
 if(inside>.08) wall=mix(wall,beyondRing(q),smoothstep(.08,.98,inside));
 return wall;
}
void main(){
 vec3 q=samplePoint;
 vec4 m=loopAt(q);
 float t=6.2831853*travel/${squeezeSeconds.toFixed(2)};
 float u=loopPhase(m);
 float line=levelIn(q,m,t,u,loadInTurn(ringAt));
 float inside=smoothstep(.83,.99,m.r);
 float wet=(1.-smoothstep(-.48,.4,line))*inside*pocket.w;
 float roll=sin(2.*u)*sin(2.*t+.019*q.x-.013*q.y+.01*q.z);
 float crest=sin(4.*u-t+.93*roll);
 float soft,pulp,fleck;
 vec3 body=chymeAt(q,m,alongPocket(q,m),t,roll,crest,soft,pulp,fleck);
 float grain=field(.73*q+.27*crest+fleck*.36);
 vec3 flakes=body*(.59+.52*grain+.24*field(1.58*q+roll))+vec3(.15,.09,.024)*pocket.z*pulp;
 flakes*=.71+.29*smoothstep(.7,1.,m.r);
 float caustic=pow(max(0.,1.-abs(.7+.3*sin(q.x+roll)+grain-.99)),6.);
 vec3 water=mix(vec3(.028,.24,.419),vec3(.32,.765,.885),.44*fleck+.56*caustic);
 vec3 liquid=transfer.w>.5 ? water : flakes;
 float shine=smoothstep(.64,.87,grain+.06*soft);
 liquid+=vec3(.32,.28,.22)*shine;
 float meniscus=(1.-smoothstep(.09,.42,abs(line)))*(.58+.38*grain);
 vec3 cut=wet>.999?liquid:mix(cutWall(q,inside),liquid,wet);
 gl_FragColor=vec4(cut+vec3(1.,.92,.81)*meniscus*inside*pocket.w,1.);
}`,
  });
  const mesh = new T.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000;
  let last: Ring | undefined;
  function show(site: Ring, svg: DOMRect, viewport: DOMRect, uniforms: T.ShaderMaterial["uniforms"]) {
    if (last !== site) {
      const { x, y, z } = site.center;
      material.uniforms.station.value.copy(site.center);
      material.uniforms.ahead.value.copy(site.plane);
      from.setXYZ(0, x, y, z);
      site.points.forEach(({ p }, i) => from.setXYZ(i + 1, p.x + x, p.y + y, p.z + z));
      from.needsUpdate = true;
      last = site;
    }
    shape.needsUpdate = true;
    for (const name of [
      "bowelMap",
      "tissueCells",
      "pocket",
      "passage",
      "ringAt",
      "transfer",
      "stomachWave",
      "travel",
    ])
      material.uniforms[name] = uniforms[name];
    const { width: w, height: h } = viewport;
    mesh.visible = svg.width > 0 && w > 0 && h > 0;
    if (mesh.visible)
      rect.set(
        (2 * (svg.x - viewport.x) + svg.width) / w - 1,
        1 - (2 * (svg.y - viewport.y) + svg.height) / h,
        svg.width / (17 * w),
        -svg.height / (17 * h),
      );
  }
  return {
    mesh,
    shape,
    show,
    dispose() {
      material.dispose();
      g.dispose();
    },
  };
}

export function drawRing(
  el: HTMLDivElement,
  site: Ring,
  time: number,
  amount: number,
  camera: T.Camera,
  cut: ReturnType<typeof ringWindow>,
  canvas: HTMLCanvasElement,
  u: T.ShaderMaterial["uniforms"],
) {
  const here = site.center.clone().project(camera);
  const side = here.x > 0 ? "left" : "right";
  const row = here.y > 0 ? "bottom" : "top";
  if (el.dataset.side !== side) el.dataset.side = side;
  if (el.dataset.row !== row) el.dataset.row = row;
  const limit = canvas.clientHeight + "px";
  if (el.style.getPropertyValue("--canvas-h") !== limit) el.style.setProperty("--canvas-h", limit);
  const svg = el.querySelector("svg.bendShape")!;
  const paths = svg.querySelectorAll("path");
  const { d, state } = site.outline(time, amount, cut.shape);
  cut.show(site, svg.getBoundingClientRect(), canvas.getBoundingClientRect(), u);
  if (paths[0].getAttribute("d") !== site.rest) paths[0].setAttribute("d", site.rest);
  paths[1].setAttribute("d", d);
  const label = el.querySelector("strong")!;
  if (label.textContent !== state) label.textContent = state;
}
export function BowelRing({
  card,
  clear,
  drink,
  large,
  resize,
}: {
  card: React.RefObject<HTMLDivElement | null>;
  clear: () => void;
  drink: boolean;
  large: boolean;
  resize: () => void;
}) {
  return (
    <div
      className="bendRead"
      ref={card}
      role="group"
      aria-label="Selected stretch of circular muscle"
      data-large={large ? "" : undefined}
    >
      <button
        className="bendLens"
        type="button"
        aria-label={large ? "Reduce cross section" : "Enlarge cross section"}
        onClick={resize}
      >
        <svg
          className="bendShape"
          viewBox="-17 -17 34 34"
          aria-label="Selected wall in cross section"
          role="img"
        >
          <path fill="none" stroke="#cfe7e7" strokeWidth={large ? 0.27 : 0.7} strokeDasharray="1.2 1.4" />
          <path fill="none" stroke="#ffa282" strokeWidth={large ? 0.16 : 0.82} />
        </svg>
        <i aria-hidden="true">{large ? <Minimize2 size={14} /> : <Maximize2 size={14} />}</i>
      </button>
      <span>Circular muscle</span>
      <strong />
      <small>Rings squeeze {drink ? "water" : "food"} both ways. The pockets show one possible path.</small>
      <button type="button" onClick={clear} aria-label="Clear muscle ring">
        <X size={15} />
      </button>
    </div>
  );
}

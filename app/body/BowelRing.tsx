import * as T from "three";
import { atlasField } from "./atlasField";
import { bowelField } from "./bowelInterior";
import { X } from "lucide-react";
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
  const center = new T.Vector3();
  for (let i = 0; i < arc.count; i++) {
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
  return { id, center, outline, rest, points };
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
    uniforms: { rect: { value: rect } },
    vertexShader: `
 attribute vec3 atlas;
 uniform vec4 rect;
 varying vec3 samplePoint;
 void main(){
   samplePoint=atlas;
   gl_Position=vec4(rect.xy+rect.zw*position.xy,0.,1.);
 }`,
    fragmentShader: `
 varying vec3 samplePoint;
 uniform vec4 stomachWave,transfer;
 uniform float travel,ringAt;
 ${atlasField}
 ${bowelField}
 void main(){
   vec3 q=samplePoint;
   vec4 m=loopAt(q);
   float t=6.2831853*travel/${squeezeSeconds.toFixed(2)};
   float turn=loopPhase(m);
   float line=levelIn(q,m,t,turn,loadInTurn(ringAt));
   float inside=smoothstep(.83,.99,m.r);
   float wet=(1.-smoothstep(-1.06,.86,line))*inside*pocket.w;
   vec3 wall=mix(vec3(.69,.21,.14),vec3(.20,.054,.047),inside);
   wall+=vec3(.21,.088,.061)*ridgeAt(q,m);
   float swirl=field(.49*q+.46*cos(t-2.*turn));
   vec3 liquid=transfer.w>.5?mix(vec3(.094,.50,.67),vec3(.40,.89,.90),swirl):
          mix(vec3(.74,.32,.108),vec3(1.,.86,.41),swirl);
   float rim=1.-smoothstep(.14,.83,abs(line));
   gl_FragColor=vec4(mix(wall,liquid,wet)+.45*rim*inside*pocket.w,1.);
 }`,
  });
  const mesh = new T.Mesh(g, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1000;
  let last: Ring | undefined;
  function show(site: Ring, svg: DOMRect, viewport: DOMRect, uniforms: T.ShaderMaterial["uniforms"]) {
    if (last !== site) {
      const { x, y, z } = site.center;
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
}: {
  card: React.RefObject<HTMLDivElement | null>;
  clear: () => void;
  drink: boolean;
}) {
  return (
    <div className="bendRead" ref={card} role="group" aria-label="Selected stretch of circular muscle">
      <svg
        className="bendShape"
        viewBox="-17 -17 34 34"
        aria-label="Selected wall in cross section"
        role="img"
      >
        <path fill="none" stroke="#cfe7e7" strokeWidth=".7" strokeDasharray="1.2 1.4" />
        <path fill="none" stroke="#ffa282" strokeWidth=".98" />
      </svg>
      <span>Circular muscle</span>
      <strong />
      <small>Rings squeeze {drink ? "water" : "food"} both ways. The pockets show one possible path.</small>
      <button type="button" onClick={clear} aria-label="Clear muscle ring">
        <X size={15} />
      </button>
    </div>
  );
}

import * as T from "three";
import { diorama, tissue, sheet, sin, cos, noise, pi, type InteriorScene } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import {
  collectorAt,
  upstreamCell,
  downstreamCell,
  inletX,
  outletX,
  bore,
  lymphPosition,
  upstream,
  displacement,
  type Stroke,
} from "../simulation/collector";
import { vesselWall, valves } from "./collectorWall";

function contents(d: Section) {
  // A translucent longitudinal section through the fluid. Texture follows
  // the material label, so it moves with the wall instead of through it.
  const s = sheet(174, 28);
  const fluid = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { alpha: { value: 1 } },
    vertexShader: `
    attribute vec3 color;
    varying vec2 path;
    void main(){
     path=color.xy;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader: `
    uniform float alpha;
    varying vec2 path;
    void main(){
     float q=path.x,y=path.y;
     float w=sin(q*1.14+sin(3.5*y+cos(q*.45)))+.38*sin(q*.91+8.*y);
     float fine=sin(34.*y+w*.67+1.8*sin(q*.65+5.*y));
     float gloss=pow(max(0.,cos(y*18.+.43*w+.92*cos(y*6.))),6.)*(.13+.87*pow(.5+.5*cos(2.8*q+.55*sin(5.*y)),1.8));
     float film=smoothstep(.83,1.,abs(y));
     vec3 col=vec3(.021,.24,.23)*(1.+.11*fine+.14*w)+vec3(.32,.97,.82)*(gloss+film);
     gl_FragColor=vec4(col,(.29+.58*gloss+.53*film)*alpha);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`,
  });
  const section = d.add("flow", new T.Mesh(s.g, fluid));
  section.onBeforeRender = () => {
    fluid.uniforms.alpha.value = fluid.opacity;
  };
  function marker(tint: number, core: number, seed: number) {
    const g = new T.SphereGeometry(0.49, 44, 28);
    const p = g.getAttribute("position");
    for (let j = 0; j < p.count; j++) {
      const f = 1 + 0.044 * sin(26 * p.getX(j) + seed) * cos(24 * p.getY(j)) + 0.015 * sin(p.getZ(j) * 29);
      p.setXYZ(j, f * p.getX(j), f * p.getY(j), f * p.getZ(j));
    }
    g.computeVertexNormals();
    const membrane = tissue(tint, "vessel", 0.35, 12, 0.084);
    membrane.emissive.setHex(tint).multiplyScalar(0.28);
    const body = d.add("flow", new T.Mesh(g, membrane));
    const m = tissue(core, "vessel", 0.34, 6, 0.05);
    const nucleus = d.add("flow", new T.Mesh(new T.SphereGeometry(0.324, 32, 20), m), body);
    nucleus.position.set(-0.041, 0.014, 0.261);
    const rim = scatter(d, "flow", smallBall(), membrane, 92);
    body.add(rim.mesh);
    for (let j = 0; j < 92; j++) {
      const a = noise(j + seed) * 2 * pi,
        h = noise(j * 2 + seed) * 2 - 1,
        l = Math.sqrt(1 - h * h);
      rim.put(0.478 * l * cos(a), 0.478 * h, 0.478 * l * sin(a), 0.034 + noise(j * 3) * 0.017);
    }
    rim.end();
    return body;
  }
  const green = marker(0x52ffb2, 0x245e73, 70);
  const amber = marker(0xffaf44, 0x93394b, 96);
  green.userData.anchor = "green";
  amber.userData.anchor = "amber";
  return (state: Stroke) => {
    for (let i = 0; i <= s.rows; i++) {
      const x = -17.5 + (35 * i) / s.rows,
        r = bore(x, state);
      const coordinate = upstream(x, state.contraction) - displacement * (state.filled - state.returning);
      for (let j = 0; j <= s.columns; j++) {
        const k = i * (s.columns + 1) + j;
        const v = (j / s.columns) * 2 - 1;
        s.points.setXYZ(k, x, v * r * 0.995, r * 0.13 * (1 - v * v));
        s.color.setXYZ(k, coordinate, v, 0);
      }
    }
    s.color.needsUpdate = true;
    s.finish();
    green.position.x = lymphPosition(upstreamCell, state);
    amber.position.x = lymphPosition(downstreamCell, state);
    green.userData.route =
      green.position.x < inletX
        ? state.returning > 0
          ? "Returned"
          : "Before inlet"
        : state.inletDirection === -1
          ? "Moving back"
          : "Inside";
    amber.userData.route =
      amber.position.x > outletX ? "Beyond outlet" : state.outletDirection ? "Moving out" : "Inside";
    green.rotation.z = -green.position.x * 0.47;
    amber.rotation.z = -amber.position.x * 0.37;
  };
}
export function collectorScene(): InteriorScene {
  const d = diorama();
  const wall = vesselWall(d),
    leaflets = valves(d),
    lymph = contents(d);
  const parts = d.group.children.filter((o): o is T.Mesh => o instanceof T.Mesh);
  let last = -1,
    lastOpen = -1,
    lastLeak = false;
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      // The fluid film is a section through the contents. Let the user
      // select the valve behind it, while respecting the uncut wall.
      const hits = ray.intersectObjects<T.Mesh>(parts, false);
      const first = hits.find((h) => !(h.object.material instanceof T.ShaderMaterial));
      if (first?.object.name === "lining" && hits[0].uv && Math.abs(hits[0].uv.y - 0.5) < 0.29)
        return hits[0].object.name;
      return first?.object.name ?? hits[0]?.object.name;
    },
    update(_f, _dt, _b, target, opening, t = 0.714, _i, study) {
      const leak = !!study?.leak;
      d.focus(target);
      if (t === last && opening === lastOpen && lastLeak === leak) return;
      const cycle = collectorAt(t, leak);
      wall(cycle, opening);
      leaflets(cycle);
      lymph(cycle);
      last = t;
      lastOpen = opening;
      lastLeak = leak;
    },
  };
}

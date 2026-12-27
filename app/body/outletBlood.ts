import * as T from "three";
import { type HeartCycle } from "../simulation/heart";
import { lighting, motion } from "../surfaces/light";
import { cutGLSL, pickGLSL, sectionMotion } from "../pulse/section";
import { pulmonaryPath } from "../pulse/pulmonaryPath";
import { station, archLength } from "./archPath";
import { lungFlowAt } from "./pulmonaryFlow";
import { outflowAt } from "./arterialCycle";

// Sample the thickness of a moving column on three intersecting planes.
// The section clips each layer against the same wall as the red cells.
// The fork shares its first stretch. Fade in the second layer at the split.
function column(key: "arch" | "first" | "second", shared: Record<string, T.IUniform>) {
  const arch = key === "arch",
    branch = key === "second" ? 1 : 0;
  const path = pulmonaryPath(),
    p = new T.Vector3();
  const coords: number[] = [],
    uv: number[] = [],
    indices: number[] = [],
    visibility: number[] = [];
  const segments = 64;
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const d = 18 + 100 * u;
    const t = arch ? d / archLength : 0.19 + 0.8 * u;
    const loc = arch ? station(d) : null;
    const join = T.MathUtils.smoothstep(t, 0.426, 0.63);
    const gain = arch ? 1 : branch ? join : 0.55 + 0.45 * join;
    for (let j = 0; j < 3; j++) {
      const angle = (Math.PI * j) / 3 + t * 1.41;
      for (const sign of [-1, 1]) {
        const width = sign * (loc ? loc.r * 0.91 : 8.15);
        const x = width * Math.cos(angle),
          y = width * Math.sin(angle);
        if (loc) p.copy(loc.c).addScaledVector(loc.front, x).addScaledVector(loc.out, y);
        else path(p, t, branch, 1, x, y);
        const a = coords.length / 3;
        coords.push(p.x, p.y, p.z);
        uv.push(t, sign);
        visibility.push(gain);
        if (sign < 0 && i > 0) indices.push(a - 6, a - 5, a, a, a - 5, a + 1);
      }
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geometry.setAttribute("gain", new T.Float32BufferAttribute(visibility, 1));
  geometry.setIndex(indices);
  const displacement = new T.Vector2();
  const material = new T.ShaderMaterial({
    uniforms: { ...shared, displacement: { value: displacement } },
    depthWrite: false,
    transparent: true,
    side: T.DoubleSide,
    vertexShader: `
      ${motion}
      ${sectionMotion}
      uniform float squeeze,atrium;
      attribute float gain;
      varying vec3 local;
      varying vec3 band;
      void main(){
        vec3 p=position,n=vec3(0.,1.,0.);
        deform(p,n,squeeze,atrium);
        local=p;
        band=vec3(uv,gain);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader: `
      ${lighting}
      ${cutGLSL}
      ${pickGLSL}
      uniform vec2 oxygenShade, displacement;
      varying vec3 local,band;
      void main(){
        if(picking>.5||acrossCut(local)>0.)discard;
        float t=band.x, edge=abs(band.y);
        // Invert the same spacing rule as archFraction / trunkFraction.
        // Wrapping at one stroke volume leaves the pattern continuous.
        ${
          arch
            ? `
        float d=t*${archLength.toFixed(5)};
        float offset=4.*t-mix(displacement.x,displacement.y,smoothstep(.14,.91,t));
        float keep=1.-(1.-smoothstep(32.,40.,plane))*smoothstep(69.,90.,d);
        float strength=smoothstep(18.,31.,d)*(1.-smoothstep(91.,118.,d));
        float dye=oxygenShade.y;`
            : `
        float offset=(t-1./6.)*1.2*(1.+displacement.x-displacement.y)-displacement.x;
        float keep=1.-(1.-smoothstep(17.,24.,plane))*smoothstep(.22,.34,t);
        float strength=smoothstep(.19,.28,t)*(1.-smoothstep(.78,.99,t));
        float dye=oxygenShade.x;`
        }
        float angle=6.283185*offset;
        vec3 wave=vec3(cos(angle),sin(angle),band.y);
        float grain=field(wave*vec3(2.5,2.5,8.));
        float fine=field(wave*vec3(5.,5.,18.)+.51*grain);
        float ripple=smoothstep(.38,.84,mix(grain,fine,.43));
        vec3 c=mix(vec3(.35,.013,.062),vec3(.71,.034,.021),dye);
        c*=.63+.7*grain;
        c+=vec3(.32,.086,.047)*ripple;
        float fade=1.-smoothstep(.43,1.,edge);
        gl_FragColor=vec4(c,keep*fade*strength*band.z*(.32+.36*ripple));
      }`,
  });
  const mesh = new T.Mesh(geometry, material);
  mesh.renderOrder = 2;
  return { mesh, displacement };
}

export function outletBlood(shared: Record<string, T.IUniform>) {
  const group = new T.Group();
  group.name = "Blood beyond the outlet valves";
  const arch = column("arch", shared),
    first = column("first", shared),
    second = column("second", shared);
  const layers = [arch, first, second];
  for (const { mesh } of layers) group.add(mesh);
  return {
    group,
    update(c: HeartCycle, t: number, showArch: boolean, showTrunk: boolean) {
      group.visible = showArch || showTrunk;
      arch.mesh.visible = showArch;
      first.mesh.visible = second.mesh.visible = showTrunk;
      if (showArch) {
        const { valve, beds } = outflowAt(c, t);
        arch.displacement.set(valve.progress, beds.progress);
      }
      if (showTrunk) {
        const { valve, lungs } = lungFlowAt(c, t);
        first.displacement.set(valve.progress, lungs.progress);
        second.displacement.copy(first.displacement);
      }
    },
    dispose() {
      for (const { mesh } of layers) {
        mesh.geometry.dispose();
        mesh.material.dispose();
      }
    },
  };
}

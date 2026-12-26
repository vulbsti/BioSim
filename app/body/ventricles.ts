import * as T from "three";
import { refine } from "../pulse/refine";
import { lighting } from "../surfaces/light";
import { brainInteriorParts, fluidSite, isPlexus } from "./brainSection";
import type { Detail } from "./explore";

// One illustrative excursion in a fixed reference space. Its timing
// follows heart rate, without a claim about cardiac phase or net flow.
// Positive displacement runs from the third ventricle toward the fourth.
export function fluidBeat(phase: number) {
  const t = Math.PI * 2 * phase - 0.6,
    velocity = Math.cos(t);
  return {
    arc: Math.sin(t),
    velocity,
    direction: Math.abs(velocity) < 0.09 ? "Reversing" : velocity > 0 ? "Toward fourth" : "Toward third",
  };
}

// This combined reading is descriptive. Blood flow still belongs to the
// whole brain. No measured CSF flux is assigned to an individual space.
export function fluidOverview(surfaces: Detail[], id: string): Detail | null {
  const pieces = surfaces.filter((site) => fluidSite(site.id));
  if (!pieces.length) return null;
  const name = "Brain fluid spaces";
  return {
    id,
    name,
    key: "brain",
    start: 0,
    count: 0,
    bounds: pieces.reduce((box, part) => box.union(part.bounds), new T.Box3()),
    site: {
      name,
      scope: "Whole brain and circulation",
      text: "Blue marks cerebrospinal fluid. The red fringe makes much of it. Select the narrow channel to watch a pulse reverse between the third and fourth ventricles. Motion is exaggerated.",
    },
  };
}
function fluidMaterial(id: string) {
  const fringe = isPlexus(id);
  const canal = id === "surface~FJ1738";
  const lateral = id === "surface~FJ1767" || id === "surface~FJ1814";
  const common = id === "surface~FJ1730" || id === "surface~FJ1752";
  return new T.ShaderMaterial({
    defines: fringe
      ? { PLEXUS: 1 }
      : canal
        ? { CANAL: 1 }
        : lateral
          ? { LATERAL: 1 }
          : common
            ? { CENTRAL: 1 }
            : {},
    transparent: true,
    side: fringe ? T.DoubleSide : T.FrontSide,
    depthWrite: fringe,
    uniforms: { swing: { value: 0 }, alpha: { value: 1 }, focus: { value: 0 } },
    vertexShader: `
      varying vec3 pos,eye,N;
      void main(){
        pos=position-vec3(-.66,1627.,-17.);
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=-p.xyz;N=normalMatrix*normal;
        gl_Position=projectionMatrix*p;
      }
    `,
    fragmentShader: `
      ${lighting}
      varying vec3 pos,eye,N;
      uniform float swing,alpha,focus;
      void main(){
        vec3 n=normalize(N),v=normalize(eye);
        float edge=pow(1.-clamp(abs(dot(n,v)),0.,1.),2.);
        #ifdef PLEXUS
          float fold=field(pos*2.8);
          float border=field(vec3(pos.x*.81,pos.y*2.1,pos.z*.33)+1.2*fold);
          float ridge=smoothstep(.31,.64,border);
          vec3 color=mix(vec3(.45,.073,.059),vec3(1.,.545,.33),ridge);
          vec3 lit=illuminate(pos,eye,n,color,1.,.06,.8,7.);
          gl_FragColor=vec4(lit*(1.07+.09*swing)+.18*edge+.08*fold,alpha);
        #else
          // Move a reflected pattern with the local fluid. Travel is
          // exaggerated to make the reversal legible on a small screen.
          vec3 drift=normalize(vec3(0.,-1.,-.26));
          float span=3.6;
          #ifdef LATERAL
            drift=normalize(vec3(-.36*sign(pos.x),-.48,-tanh(pos.z*.13)));
            span=2.4;
          #endif
          #ifdef CENTRAL
            drift=normalize(vec3(0.,-.5,-1.));
          #endif
          #ifdef CANAL
            span=3.1;
          #endif
          vec3 q=pos-drift*(span*swing);
          float along=dot(q,drift);
          vec3 radial=q-along*drift;
          float wave=field(.39*radial+.127*q);
          float detail=field(1.25*radial+.39*q+wave*.89);
          float ridge=1.-smoothstep(.014,.119,abs(wave+.2*detail-.6));
          float bright=ridge*(.20+.49*detail);
          vec3 c=mix(vec3(.034,.29,.42),vec3(.18,.74,.89),.25+.61*wave);
          #ifdef CANAL
            float crest=pow(.5+.5*cos(1.8*along+1.2*wave),4.);
            c+=crest*vec3(.37,.46,.34);
          #endif
          c+=bright*vec3(.39,.46,.38)+edge*vec3(.21,.35,.32);
          c*=.76+.36*max(0.,dot(n,normalize(vec3(-.43,.79,.46))));
          c+=pow(max(0.,dot(n,normalize(v+vec3(-.65,.54,.69)))),43.)*vec3(.84,.91,.94);
          gl_FragColor=vec4(c+.072*focus,alpha*min(1.,.52+.49*edge+.27*bright+.15*focus));
        #endif
      }
    `,
  });
}

export function ventricularCast(structures: Map<string, T.BufferGeometry>) {
  const group = new T.Group();
  const sites = brainInteriorParts(structures).filter((p) => fluidSite(p.id));
  const shapes = sites.map((site) => {
    const g = structures.get(site.id.split("~")[1])!;
    const m = new T.Mesh(refine(g, 2), fluidMaterial(site.id));
    m.name = site.name;
    m.userData.site = site;
    group.add(m);
    return m;
  });
  function update(phase: number, selected: Detail | null | undefined, all: boolean, near: boolean) {
    const beat = fluidBeat(phase);
    const active = selected?.id;
    for (const m of shapes) {
      const { id } = m.userData.site as Detail;
      const fringe = isPlexus(id);
      const chosen = id === active;
      m.visible = all || chosen;
      if (!m.visible) continue;
      const u = m.material.uniforms;
      u.swing.value = beat.arc;
      u.alpha.value = chosen ? 1 : active ? (near ? 0.1 : fringe ? 0.36 : 0.3) : fringe ? 1 : 0.89;
      u.focus.value = chosen ? 1 : 0;
      m.material.depthWrite = fringe && (!active || chosen);
      m.renderOrder = fringe ? 2 : chosen ? 5 : 4;
    }
    return beat;
  }
  function hit(ray: T.Raycaster) {
    const hits = ray.intersectObjects(
      shapes.filter((m) => m.visible),
      false,
    );
    // Prefer the red plexus where it lies just beneath the blue volume.
    if (!hits.length) return;
    const first = hits[0];
    const fringe = hits.find((h) => h.distance - first.distance < 8 && isPlexus(h.object.userData.site.id));
    return (fringe ?? first).object.userData.site as Detail;
  }
  return {
    group,
    sites,
    hit,
    update,
    dispose() {
      for (const m of shapes) {
        m.geometry.dispose();
        m.material.dispose();
      }
    },
  };
}

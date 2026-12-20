import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { respiratoryHits } from "./breathing";
import type { swallowingBreath } from "./swallow";

type Motion = Pick<ReturnType<typeof swallowingBreath>, "flow" | "fill">;
// The same atlas geometry and breathing deformation as the whole body.
// These materials borrow the buffers. Only dispose the materials here.
export function swallowingChest(root: T.Group, meshes?: BodyMeshes) {
  const layers: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  let bifurcation: T.BufferGeometry | undefined;
  for (const name of ["bronchi", "lungs", "diaphragm"] as const) {
    let geometry = meshes?.get(name)?.geometry;
    if (!geometry) continue;
    const branch = name === "bronchi",
      floor = name === "diaphragm",
      lung = name === "lungs";
    if (branch) {
      // The larynx section already carries the trachea down to the fork.
      // Exclude that atlas part alone. Both upper lobes rise above it.
      const source = geometry;
      const stem = source.userData.details?.find((d: { id: string }) => d.id === "FJ2541");
      if (stem && source.index) {
        const ids = source.index.array;
        bifurcation = new T.BufferGeometry();
        for (const key of ["position", "normal", "lobe", "airPath"])
          bifurcation.setAttribute(key, source.getAttribute(key));
        const index = new Uint32Array(ids.length - stem.count);
        index.set(ids.subarray(0, stem.start));
        index.set(ids.subarray(stem.start + stem.count), stem.start);
        bifurcation.setIndex(new T.BufferAttribute(index, 1));
        geometry = bifurcation;
      }
    }
    const material = new T.ShaderMaterial({
      defines: {
        ...(branch ? { TREE: 1 } : {}),
        ...(floor ? { FLOOR: 1 } : {}),
        ...(lung ? { LUNG: 1 } : {}),
      },
      uniforms: {
        breath: { value: 0 },
        signal: { value: new T.Vector2() },
        alpha: { value: 0 },
        lit: { value: 0 },
      },
      transparent: true,
      depthWrite: false,
      side: floor ? T.DoubleSide : T.FrontSide,
      vertexShader: `
     attribute float lobe;
     #ifdef TREE
      attribute float airPath;
     #endif
     #ifdef LUNG
      attribute float contact;
     #endif
     uniform float breath;
     varying vec3 N,V,P;
     varying float travel,shade;
     void main(){
       vec3 p=position;P=p;
       #ifdef FLOOR
        float w=smoothstep(1070.,1235.,p.y);
       #else
        float w=1.-smoothstep(1200.,1430.,p.y);
       #endif
       float expansion=breath*(1.+lobe*.054);
       p.xz*=1.+(.014+.032*w)*expansion*(1.-smoothstep(1370.,1450.,p.y));
       p.y-=w*expansion*16.;
       shade=1.;travel=0.;
       #ifdef TREE
        travel=airPath;
       #endif
       #ifdef LUNG
        shade=1.-.64*contact;
       #endif
       vec4 mv=modelViewMatrix*vec4(p,1.);
       gl_Position=projectionMatrix*mv;
       N=normalMatrix*normal;V=-mv.xyz;
     }`,
      fragmentShader: `
       varying vec3 N,V,P;
       varying float travel,shade;
       uniform vec2 signal;
       uniform float alpha,lit;
       void main(){
        vec3 n=normalize(N);
        float edge=pow(1.-abs(dot(n,normalize(V))),2.);
        float light=.37+.63*max(0.,dot(n,normalize(vec3(.53,.81,.70))));
        float opacity=alpha;
        vec3 color;
        #ifdef TREE
          float wave=pow(.5+.5*cos(travel*.147-22.*signal.x),4.);
          float current=clamp(1.5*abs(signal.y),0.,1.);
          vec3 hue=signal.y<0.?vec3(1.,.55,.16):vec3(.32,1.,.88);
          color=mix(vec3(.47,.43,.42),hue*.69,current)*(.65+.56*light);
          color+=hue*wave*current*.86+edge*.14;
          opacity*=.81+.19*wave;
        #else
          float band=.5+.5*sin(.55*P.y+.95*P.x+sin(P.z*.63));
          #ifdef LUNG
           color=(vec3(.73,.31,.29)+.085*band)*light*shade;
           color+=vec3(.64,.32,.31)*edge;
           opacity*=.42+.55*edge+.28*(1.-shade);
          #else
           float angle=atan(P.z,P.x);
           float fibre=.16*cos(136.*angle+sin(.18*P.y))+band*.13;
           color=vec3(.75,.25,.15)*(.46+.76*light+fibre)+vec3(.6,.38,.23)*edge;
           opacity*=.66+.33*edge;
          #endif
        #endif
        gl_FragColor=vec4(color*(1.+lit*.17),opacity);
       }`,
    });
    const layer = new T.Mesh(geometry, material);
    layer.name = name;
    layer.visible = false;
    layer.frustumCulled = false;
    layer.renderOrder = floor ? 1 : lung ? 2 : 3;
    root.add(layer);
    layers.push(layer);
  }
  function update(m: Motion, view: string, target: string, open: number) {
    const chest = view === "chest";
    for (const layer of layers) {
      const name = layer.name,
        chosen = name === target;
      layer.visible = chest || view === "route";
      const u = layer.material.uniforms;
      u.lit.value = chosen ? 1 : 0;
      u.breath.value = m.fill;
      u.signal.value.set(m.fill, m.flow);
      const normal =
        name === "lungs"
          ? chest
            ? 0.64
            : 0.39
          : name === "bronchi"
            ? chest
              ? 0.88
              : 0.48
            : chest
              ? 0.26
              : 0.13;
      u.alpha.value = chosen ? 1 : target ? normal * 0.19 : normal * (1 - 0.11 * open);
    }
  }
  function intersect(ray: T.Raycaster) {
    const candidates = layers.filter((l) => l.visible);
    const hits = respiratoryHits(ray, candidates);
    const hit =
      hits.find((h) => h.object.name === "bronchi") ?? hits.find((h) => h.object.name !== "bronchi");
    return hit;
  }
  return {
    update,
    intersect,
    pick: (ray: T.Raycaster) => intersect(ray)?.object.name,
    dispose() {
      bifurcation?.dispose();
      for (const l of layers) l.material.dispose();
    },
  };
}

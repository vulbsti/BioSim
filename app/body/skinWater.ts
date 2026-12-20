import * as T from "three";
import type { exteriorSkin } from "./skinSurface";

type Surface = ReturnType<typeof exteriorSkin>;
const capacity = 780;
const steps = 11;

// A visual key for the whole-body heat balance. Each sample represents
// the same amount of sweat. Mist is a magnification of invisible vapor.
// Keep the same sites, clock and sizes when comparing evaporation fractions.
export function skinWater(outer: Surface) {
  const group = new T.Group();
  const drops = new T.InstancedMesh(
    new T.SphereGeometry(1, 10, 8),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      varying vec3 N;
      void main(){
        N=normalize(normalMatrix * mat3(instanceMatrix)*normal);
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }
    `,
      fragmentShader: `
      varying vec3 N;
      void main(){
        vec3 n=normalize(N);
        vec3 water=mix(vec3(.026,.362,.886),vec3(.583,.971,1.),.5-.5*n.y);
        float glint=smoothstep(.63,.96,dot(n,normalize(vec3(-.52,.47,.68))));
        gl_FragColor=vec4(water+.53*glint+.27*pow(1.-abs(n.z),2.),.92);
      }
    `,
    }),
    capacity,
  );
  const trails = new T.InstancedMesh(
    new T.SphereGeometry(1, 6, 4),
    new T.MeshBasicMaterial({ color: 0x37beff, transparent: true, depthWrite: false, opacity: 0.9 }),
    capacity * steps,
  );
  // Each strip starts at its skin triangle. Move out along the normal,
  // curl up and broaden as it drifts away. Store the normal, phase and
  // seed in instance columns so no geometry changes during playback.
  const vapor = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1, 1, 16),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.NormalBlending,
      vertexShader: `
      varying vec2 V;
      varying float strength;
      varying float seed;
      void main(){
        vec3 N=instanceMatrix[0].xyz;
        float t=instanceMatrix[1].x;
        seed=instanceMatrix[1].y;
        float age=smoothstep(.09,1.,t);
        float u=uv.y;
        float dist=age*(.05+.95*u);
        float a=seed*6.283185;
        vec3 pos=instanceMatrix[3].xyz+N*(3.+dist*(94.+84.*seed));
        pos.y+=dist*dist*(105.+54.*cos(a));
        vec4 eye=modelViewMatrix*vec4(pos,1.);
        vec3 n=normalize(normalMatrix*N);
        vec2 d=vec2(n.x,n.y+dist*.76);
        vec2 side=normalize(vec2(d.y+.0001,-d.x));
        float curl=sin(a+7.*dist-t*2.)+sin(a*.65+12.*dist);
        float width=6.+dist*(41.+39.*seed);
        eye.xy+=side*(position.x*2.*width+curl*dist*12.);
        strength=instanceMatrix[1].z*smoothstep(-.6,.23,n.z)*smoothstep(.12,.4,t)*(1.-smoothstep(.6,1.,t));
        V=vec2(uv.x*2.-1.,u);
        gl_Position=projectionMatrix*eye;
      }
    `,
      fragmentShader: `
      varying vec2 V;
      varying float strength;
      varying float seed;
      void main(){
        float u=V.y;
        float x=V.x;
        float soft=exp(-5.*x*x);
        float fold=x+.22*sin(seed*17.+u*9.);
        float light=.18*exp(-2.4*x*x)+.41*soft+.55*exp(-26.*fold*fold);
        float haze=light*smoothstep(0.,.20,u)*(1.-smoothstep(.21,1.,u));
        gl_FragColor=vec4(mix(vec3(.44,1.,.973),vec3(.21,.92,.997),u),min(1.,strength*haze*1.21));
      }
    `,
    }),
    capacity,
  );
  vapor.material.forceSinglePass = true;
  for (const [i, o] of [trails, drops, vapor].entries()) {
    o.frustumCulled = false;
    o.renderOrder = i + 6;
    o.instanceMatrix.setUsage(T.DynamicDrawUsage);
    group.add(o);
  }
  const sites = Array.from({ length: capacity }, (_, i) => outer.drop(i));
  const paths: ReturnType<Surface["downhill"]>[] = [];
  const m = new T.Object3D(),
    lift = new T.Vector3(0, 1, 0);
  const here = new T.Vector3(),
    next = new T.Vector3(),
    dir = new T.Vector3();
  function update(elapsed: number, sweat: number, efficiency: number, selected?: T.Vector3, only?: string) {
    drops.count = trails.count = vapor.count = 0;
    const total = Math.min(capacity, Math.round(91 * sweat));
    for (let i = 0; i < total; i++) {
      const evaporates = (i * 0.754877666) % 1 < efficiency;
      if (only === "runoff" ? evaporates : (only === "vapor" || only === "cooling") && !evaporates) continue;
      const t = (elapsed + i * 0.3917) % 1;
      const site = sites[i],
        { point, normal } = site;
      const weight = selected && point.distanceToSquared(selected) > 65 ** 2 ? 0.23 : 1;
      const radius = weight * 5.2 * Math.sin((Math.min(1, t * 3.2) * Math.PI) / 2);
      m.quaternion.identity();
      if (evaporates) {
        const seed = (i * 0.56984029) % 1;
        m.matrix.set(
          normal.x,
          t,
          0,
          point.x,
          normal.y,
          seed,
          0,
          point.y,
          normal.z,
          weight,
          0,
          point.z,
          0,
          0,
          0,
          1,
        );
        vapor.setMatrixAt(vapor.count++, m.matrix);
        const r = radius * (1 - T.MathUtils.smoothstep(t, 0.24, 0.83));
        m.position.copy(point).addScaledVector(normal, r * 0.54);
        m.scale.setScalar(r);
      } else {
        const path = (paths[i] ??= outer.downhill(site, steps));
        const u = steps * T.MathUtils.smoothstep(t, 0.125, 0.97);
        const fade = 1 - T.MathUtils.smoothstep(t, 0.81, 1);
        here.copy(point).addScaledVector(normal, 2.1);
        for (let j = 1; j <= Math.ceil(u); j++) {
          const s = path[j];
          next.copy(s.point).addScaledVector(s.normal, 2.1);
          if (j > u) next.lerp(here, j - u);
          dir.subVectors(next, here);
          const len = dir.length();
          const w = weight * fade * (1.02 + 2.6 * Math.max(0, 1 - (u - j) / steps));
          if (len > 0.15) {
            m.position.lerpVectors(here, next, 0.5);
            m.quaternion.setFromUnitVectors(lift, dir.normalize());
            m.scale.set(w, len * 0.69 + w * 0.53, w);
            m.updateMatrix();
            trails.setMatrixAt(trails.count++, m.matrix);
          }
          here.copy(next);
        }
        const r = radius * fade * 1.26;
        m.position.copy(here);
        m.scale.set(r, r * (1 + 0.58 * Math.sin(t * Math.PI)), r);
      }
      m.updateMatrix();
      drops.setMatrixAt(drops.count++, m.matrix);
    }
    for (const o of [drops, trails, vapor]) {
      o.instanceMatrix.needsUpdate = true;
    }
  }
  return { group, update, drops, trails, vapor };
}

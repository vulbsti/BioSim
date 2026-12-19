import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { returnAt } from "../simulation/return";
import { diorama, v3, tissue, type InteriorScene } from "./tissue";
import { drainageContext, thoracic } from "./lymph";
import { legBundle, pelvic, returnPosition, venous, groin } from "./lymphMap";
import { nodeSurface } from "./nodeSinus";

function collector(curve: T.CatmullRomCurve3, width: number, spacing = 29, sac = false) {
  const length = curve.getLength();
  const count = Math.max(16, Math.round(length / spacing) * 12);
  const tube = new T.TubeGeometry(curve, count, width, 10);
  const p = tube.getAttribute("position");
  for (let i = 0; i <= count; i++) {
    const center = curve.getPointAt(i / count);
    const radius =
      1 +
      0.31 * Math.pow(0.5 + 0.5 * Math.cos((i * Math.PI) / 6), 5) +
      (sac ? 1.16 * Math.exp(-(((center.y - 1117) / 14) ** 2)) : 0);
    for (let j = 0; j < 11; j++) {
      const k = i * 11 + j;
      const q = v3().fromBufferAttribute(p, k).sub(center).multiplyScalar(radius).add(center);
      p.setXYZ(k, q.x, q.y, q.z);
    }
  }
  tube.computeVertexNormals();
  return tube;
}

export function lymphReturnScene(meshes?: BodyMeshes): InteriorScene {
  const d = diorama();
  const background = drainageContext(d.group, meshes, true);
  const marker = new T.Object3D();
  marker.name = "route";
  d.group.add(marker);
  const point = { value: marker.position },
    clock = { value: 0 };
  const liveLymph = { value: 1 },
    liveVein = { value: 0 },
    liveAngle = { value: 0 };
  function surface(site: string, geo: T.BufferGeometry, vein = false, returning = false, active = true) {
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        opacity: { value: 1 },
        point,
        clock,
        flow: !active ? { value: 0 } : returning ? liveAngle : vein ? liveVein : liveLymph,
        tint: { value: vein ? v3(0.12, 0.38, 0.88) : v3(0.19, 0.87, 0.51) },
        blood: { value: +vein },
      },
      vertexShader: `
     varying vec3 n,v,p;
     void main(){
       vec4 c=modelViewMatrix*vec4(position,1.);
       n=normalMatrix*normal;
       v=-c.xyz;
       p=position;
       gl_Position=projectionMatrix*c;
     }`,
      fragmentShader: `
     varying vec3 n,v,p;
     uniform float opacity,clock,blood,flow;
     uniform vec3 tint,point;
     void main(){
      vec3 normal=normalize(n),eye=normalize(v);
      float facing=max(dot(normal,eye),0.);
      float key=max(0.,dot(normal,normalize(vec3(-.35,.52,.83))));
      float front=length(p-point);
      float section=flow*(1.-smoothstep(8.,56.,front));
      float fine=sin(p.y*.58+p.z*.2+p.x*.42-clock*151.);
      float band=smoothstep(.12,.95,facing);
      vec3 lit=tint*((.22+.46*key+.19*band+fine*.041)*(.34+.66*flow));
      lit+=pow(key,23.)*vec3(.17,.3,.31)+pow(1.-facing,2.)*.076;
      lit+=section*(mix(vec3(.96,.78,.28),vec3(.34,.66,1.),blood)+.34*band+.12*fine);
      float strength=mix(.77,.5,blood)+.43*flow+section*.31;
      gl_FragColor=vec4(lit,min(1.,strength)*opacity);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
     }`,
    });
    const mesh = d.add(site, new T.Mesh(geo, mat));
    mesh.renderOrder = vein ? 1 : 3;
    mesh.onBeforeRender = () => {
      mat.uniforms.opacity.value = mat.opacity;
    };
  }
  for (const id of [2103, 2102, 3484, 3465, 3659, 3441, 3485, 3486, 3482, 3645, 3583, 3587]) {
    const upper = [3485, 3486, 3482, 3645, 3583, 3587].includes(id);
    const geo = meshes?.structures.get("FJ" + id);
    if (geo) surface(upper ? "angle" : "vein", geo.clone(), true, upper, ![2103, 3583, 3587].includes(id));
  }
  // Drainage from one example inguinal node to the femoral vein.
  surface("vein", collector(new T.CatmullRomCurve3(venous.points.slice(0, 3)), 2.1), true);
  for (let i = -2; i <= 2; i++) {
    const line = legBundle(i);
    surface("leg", collector(line, 1.39), false, false, false);
    for (const side of [-1, 1]) {
      const p = line.points[0];
      const terminal = new T.CatmullRomCurve3([
        p.clone().add(v3(side * 5, -29, 82)),
        p.clone().add(v3(side * 1.4, -14, 36)),
        p,
      ]);
      surface("leg", collector(terminal, 0.78), false, false, false);
    }
  }
  surface("pelvis", collector(pelvic, 3.23, 30, true));
  for (const [i, j] of [
    [-1, 6],
    [1, 8],
  ]) {
    const first = i < 0 ? v3(17, 859, 49) : v3(49, 850, 56);
    const branches = [
      first,
      ...pelvic.points.slice(1, j).map((p, k) => p.clone().add(v3(i * (7 + Math.cos(k * 2) * 2), -2, 4))),
      pelvic.points[j],
    ];
    surface("pelvis", collector(new T.CatmullRomCurve3(branches), 1.53), false, false, false);
  }
  surface("duct", collector(thoracic, 3.61, 27));
  const shape = nodeSurface(0.24);
  const nodes = [
    [17, 859, 49, 0.56, 0.31],
    [49, 850, 56, 0.67, 1.13],
    [31, 838, 51, 0.42, 0.46],
    [27, 876, 57, 0.59, 0.89],
    [47, 885, 57, 0.5, 1.27],
    [59, 914, 8, 0.63, 1.2],
    [44, 957, -12, 0.59, -0.82],
    [26, 984, -3, 0.62, -0.52],
    [8, 1007, 10, 0.48, 0.83],
    [...groin.toArray(), 0.88, -0.21],
  ].map(([x, y, z, size, rz]) => {
    const mat = tissue(0xdb8758, "vessel", 0.42, 1.76, 0.023);
    const node = d.add(y < 880 ? "node" : "pelvis", new T.Mesh(shape, mat));
    node.position.set(x, y, z);
    node.rotation.set(0.4, -0.35, rz);
    node.scale.setScalar(size);
    return node;
  });
  return {
    group: d.group,
    pick: d.pick,
    dispose() {
      d.dispose();
      for (const mat of background) mat.dispose();
    },
    update(_frame, _dt, _breath, target, _open, t = 0.63, _delayed, study) {
      const s = returnAt(t, study?.patrol);
      marker.position.copy(returnPosition(s));
      marker.userData.site = s.segment;
      marker.userData.route =
        s.segment === "vein"
          ? marker.position.y > 1036
            ? "Vena cava"
            : marker.position.y > 880
              ? "Iliac vein"
              : "Femoral vein"
          : s.segment === "angle"
            ? s.angle < 0.65
              ? "Neck vein"
              : "Vena cava"
            : s.segment === "pelvis"
              ? marker.position.y > 1005
                ? "Lumbar trunk"
                : "Pelvic lymph"
              : s.segment === "duct"
                ? "Thoracic duct"
                : "Groin node";
      clock.value = s.t;
      liveLymph.value = +!s.venous;
      liveVein.value = +s.venous;
      liveAngle.value = +(!s.venous && s.backInBlood);
      for (const node of nodes)
        node.material.emissive
          .setRGB(1, 0.65, 0.15)
          .multiplyScalar(Math.max(0, 1 - node.position.distanceTo(marker.position) / 28) * liveLymph.value);
      d.focus(target);
    },
  };
}

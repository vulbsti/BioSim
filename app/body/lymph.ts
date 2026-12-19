import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { diorama, v3, noise, type InteriorScene } from "./tissue";
import { fatState } from "./lipids";

// Approximate route, in BodyParts3D millimetres. The duct is not in the atlas.
// Follow the space between FJ3416 and FJ3427, then pass behind the esophagus
// toward the junction of FJ3485 and FJ3486. Widths are exaggerated for reading.
const through = (points: number[][]) => new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x, y, z)));
export const thoracic = through([
  [-6, 1136, 13],
  [-5, 1160, 6],
  [-4, 1190, -2],
  [-4, 1220, -11],
  [-5, 1255, -20],
  [-6, 1282, -29],
  [1, 1310, -34],
  [7, 1340, -35],
  [10, 1355, -31],
  [12, 1385, -22],
  [12, 1405, -16],
  [14, 1422, -10],
  [19, 1437, -5],
  [28, 1440, 0],
  [33, 1435, 7],
  [31, 1426, 13],
  [24, 1421, 16],
]);
export const joined = through([
  [24, 1421, 16],
  [18, 1413, 19],
  [9, 1406, 21],
  [-8, 1398, 22],
  [-17, 1384, 16],
  [-16, 1363, 15],
]);
const reservoir = through([
  [-7, 1097, 20],
  [-7, 1115, 19],
  [-6, 1136, 13],
]);
export function drainageContext(group: T.Group, meshes?: BodyMeshes, leg = false) {
  const background: T.Material[] = [];
  for (const [name, opacity] of [
    ["skin", 0.24],
    ["bones", 0.063],
    ["lungs", 0.108],
    ["gut", 0.26],
    ["heart", 0.21],
    ["stomach", 0.17],
  ] as const) {
    if (leg && ["gut", "stomach"].includes(name)) continue;
    const geo = meshes?.get(name)?.geometry;
    if (!geo) continue;
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        tint: {
          value:
            name === "gut" || name === "heart" || name === "stomach"
              ? v3(0.93, 0.46, 0.33)
              : v3(0.39, 0.68, 0.9),
        },
        alpha: { value: opacity * (leg ? (name === "heart" ? 2.4 : 1.16) : 1) },
        lower: { value: leg ? -160 : 864 },
      },
      vertexShader:
        "varying vec3 N,V;varying float y;void main(){vec4 c=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-c.xyz;y=position.y;gl_Position=projectionMatrix*c;}",
      fragmentShader:
        "varying vec3 N,V;varying float y;uniform vec3 tint;uniform float alpha,lower;void main(){float n=max(dot(normalize(N),normalize(V)),0.);float rim=pow(1.-n,2.);gl_FragColor=vec4(tint,alpha*(.16+rim*1.8)*smoothstep(lower,lower+96.,y)*(1.-smoothstep(1455.,lower<0.?1820.:1510.,y)));}",
    });
    background.push(mat);
    group.add(new T.Mesh(geo, mat));
  }
  return background;
}
export function lymphScene(meshes?: BodyMeshes, onBody = false): InteriorScene {
  const { add, group, focus, pick, dispose } = diorama();
  const background = onBody ? [] : drainageContext(group, meshes);
  for (const id of ["2217", "2269", "3585", "3482", "3485", "3486", "3583", "3587", "3645", "3416", "3427"]) {
    if (onBody && !["3485", "3486", "3482"].includes(id)) continue;
    const geo = meshes?.structures.get("FJ" + id);
    if (!geo) continue;
    const neighbor = id === "3416" || id === "3427";
    const mat = new T.MeshStandardMaterial({
      color: id === "3427" ? 0xda5154 : 0x4d8fd6,
      roughness: 0.32,
      transparent: true,
      depthWrite: false,
      opacity: neighbor ? 0.18 : id === "3587" || id === "3583" ? 0.4 : 0.58,
    });
    if (neighbor) {
      background.push(mat);
      group.add(new T.Mesh(geo, mat));
    } else add("vein", new T.Mesh(geo.clone(), mat));
  }

  const time = { value: 0 },
    inFlow = { value: 0 },
    outFlow = { value: 0 },
    load = { value: 0 };
  function channel(
    name: string,
    curve: T.CatmullRomCurve3,
    width: number,
    amount: { value: number },
    steps = 48,
  ) {
    const wall = new T.ShaderMaterial({
      uniforms: {
        clock: time,
        load: amount,
        distanceAlong: { value: curve.getLength() },
        opacity: { value: 1 },
      },
      vertexShader:
        "varying vec2 st; varying vec3 N,V; void main(){vec4 p=modelViewMatrix*vec4(position,1.);N=normalMatrix*normal;V=-p.xyz;st=uv;gl_Position=projectionMatrix*p;}",
      fragmentShader: `varying vec2 st; varying vec3 N,V; uniform float clock,load,distanceAlong,opacity;
      void main(){float u=st.x*distanceAlong,angle=st.y*6.28318;
      float base=clamp(dot(normalize(N),normalize(V)),0.,1.);
      float w=u*.185-clock*(1.5+load*4.5);
      float milk=sin(w+.45*sin(3.*angle+w*.51))*.5+.5;
      float strand=.5+.5*cos(angle*12.+u*.13+sin(w));
      vec3 wall=mix(vec3(.025,.19,.125),vec3(.135,.53,.387),base);
      vec3 cream=mix(vec3(.65,.99,.68),vec3(1.,.95,.58),milk);
      vec3 body=mix(wall,cream,clamp(load*(.72+.45*milk+.21*strand)*(.42+.9*base),0.,1.));
      float key=max(0.,dot(normalize(N),normalize(vec3(-.35,.6,.61))));
      gl_FragColor=vec4(body*(.48+.53*key)+vec3(.51,.69,.64)*pow(key,20.)+.035*strand,opacity);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
    });

    const tube = new T.TubeGeometry(curve, steps, width * (onBody ? 1.74 : 1), 18);
    // A fuller sac and slight valve sinuses along the duct.
    const points = tube.getAttribute("position");
    for (let i = 0; i <= steps; i++) {
      const p = curve.getPointAt(i / steps);
      const swell =
        name === "sac"
          ? 1 + 1.55 * Math.sin((Math.PI * i) / steps)
          : name === "duct"
            ? 1 + 0.18 * Math.pow(Math.cos((16 * Math.PI * i) / steps), 10)
            : 1;
      for (let j = 0; j < 19; j++) {
        const k = 19 * i + j,
          pos = v3().fromBufferAttribute(points, k).sub(p).multiplyScalar(swell).add(p);
        points.setXYZ(k, pos.x, pos.y, pos.z);
      }
    }
    tube.computeVertexNormals();
    const vessel = add(name, new T.Mesh(tube, wall));
    vessel.onBeforeRender = () => {
      wall.uniforms.opacity.value = wall.opacity;
    };
    return vessel;
  }
  channel("sac", reservoir, 2.6, load);
  channel("duct", thoracic, 2.6, load, 220);
  for (let i = 0; i < 6; i++) {
    const start = -69 + i * 27;
    const middle = [start * 0.79, 1040 + 17 * Math.cos(i * 0.99), 73 + 9 * Math.sin(i * 0.9)];
    channel(
      "intestinal",
      through([middle, [start * 0.38 + 3, 1065 + noise(i) * 18, 48 + 15 * noise(i * 8)], [-7, 1098, 20]]),
      1.57,
      inFlow,
    );
    for (let j = -1; j <= 1; j++) {
      const s = 10 * i + j;
      const end = [start + j * 10, 996 + 39 * noise(s), 73 + 16 * noise(2 * s)];
      channel(
        "intestinal",
        through([end, [start * 0.93 + j * 6, 1027 + 9 * noise(s), 75 + noise(s + 2) * 7], middle]),
        1.02,
        inFlow,
      );
      for (const side of [-1, 1]) {
        channel(
          "intestinal",
          through([
            [end[0] + side * 10, end[1] - 10 - 13 * noise(s + side), end[2] + 5],
            [end[0] + side * (6 + 5 * noise(s)), end[1] - 4, end[2] + 9],
            end,
          ]),
          0.54,
          inFlow,
          12,
        );
      }
    }
  }
  const angle = add(
    "angle",
    new T.Mesh(
      new T.TorusGeometry(4.2, 1.18, 14, 44),
      new T.MeshStandardMaterial({ color: 0x74f6da, emissive: 0x167455 }),
    ),
  );
  angle.position.copy(thoracic.getPointAt(0.985));
  angle.quaternion.setFromUnitVectors(v3(0, 0, 1), thoracic.getTangentAt(0.985));
  const plume = channel("angle", joined, 2.15, outFlow);
  if (onBody)
    group.traverse((o) => {
      if (!(o instanceof T.Mesh)) return;
      o.renderOrder = o.name === "vein" ? 6 : 8;
      o.material.transparent = true;
      o.material.depthWrite = false;
      o.material.depthTest = false;
    });
  return {
    group,
    pick,
    dispose() {
      dispose();
      for (const mat of background) mat.dispose();
    },
    update(f, dt, _breath, target) {
      const state = fatState(f);
      if (!onBody) focus(target);
      time.value += dt;
      inFlow.value = state.intoLymph;
      load.value = state.chyle;
      outFlow.value = state.intoBlood;
      plume.visible = state.intoBlood > 0.00001;
    },
  };
}

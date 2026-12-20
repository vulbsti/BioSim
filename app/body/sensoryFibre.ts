import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { noise, smooth, tissue, v3 } from "./tissue";
import { type NerveKit, axonCentre, path, sleeve, sleeveMaterial } from "./nerveWall";
import { type axonAt, nodePositions } from "./axonSignal";

type Signal = ReturnType<typeof axonAt>;
function membrane(kit: NerveKit) {
  const material = tissue(0x9f634d, "fluid", 0.42, 96, 0.0021);
  const compile = material.onBeforeCompile;
  const crest = { value: 0 },
    lost = { value: 0 };
  material.customProgramCacheKey = () => "myelinated-axon";
  material.onBeforeCompile = (shader, renderer) => {
    compile.call(material, shader, renderer);
    shader.uniforms.crest = crest;
    shader.uniforms.lost = lost;
    shader.fragmentShader =
      "uniform float crest,lost;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
   #include <emissivemap_fragment>
   float d=posLocal.x-crest;
   float fire=exp(-abs(d)*3.17)*(1.-lost);
   float trail=smoothstep(.05,.21,-d)*(1.-smoothstep(.22,1.49,-d))*(1.-lost);
   float stop=lost*(1.-smoothstep(.04,.166,abs(posLocal.x)));
   vec3 state=mix(vec3(.015,.272,.38),vec3(.031,.61,.486),fire);
   diffuseColor.rgb=mix(diffuseColor.rgb,state,clamp(fire+trail*.69,0.,1.));
   totalEmissiveRadiance+=state*(fire*.34+trail*.065)+vec3(.46,.022,.006)*stop;
  `,
      );
  };
  const axon = kit.add("axon", new T.Mesh(path(axonCentre, -4, 4, 0.049, 247, 42), material));
  const endcaps = new T.MeshStandardMaterial({ color: 0xeeb176, side: T.DoubleSide });
  for (const sign of [-1, 1]) {
    const g = new T.CircleGeometry(0.049, 32);
    g.rotateY(Math.PI / 2);
    kit.add("axon", new T.Mesh(g, endcaps)).position.copy(axonCentre(4 * sign));
  }
  return (u: Signal) => {
    crest.value = u.crest;
    lost.value = u.lost;
    axon.renderOrder = 2;
  };
}

// Each channel has four moving domains surrounding a central pore.
// Their number, size and opening motion are illustrative.
function channelRing(kit: NerveKit, x: number, index: number) {
  const ny = 11,
    groups = 2 * ny;
  const base = new T.IcosahedronGeometry(1, 1);
  const coords = base.getAttribute("position");
  for (let i = 0; i < coords.count; i++) {
    const p = v3().fromBufferAttribute(coords, i);
    p.multiplyScalar(1 + 0.127 * Math.sin(4 * p.x + 2 * p.z) * Math.cos(5 * p.y - 0.2));
    coords.setXYZ(i, p.x, p.y, p.z);
  }
  base.computeVertexNormals();
  const transporter = new T.MeshStandardMaterial({ color: 0xc4a8ff, roughness: 0.47 });
  const channels = kit.add("gates", new T.InstancedMesh(base, transporter, groups * 4));
  const salt = new T.MeshStandardMaterial({
    color: 0xffe591,
    emissive: 0xf89931,
    emissiveIntensity: 0.57,
    roughness: 0.25,
  });
  const ions = kit.add("gates", new T.InstancedMesh(new T.SphereGeometry(0.0031, 12, 9), salt, groups));
  const where = Array.from({ length: groups }, (_, i) => {
    const angle = (i * Math.PI * 2) / ny + (i >= ny ? 0.258 : 0) + 0.141 * (noise(i * 23 + 4) - 0.5),
      h = x + (i >= ny ? 0.03 : -0.03) + 0.032 * noise(i * 0.67) - 0.016;
    const normal = v3(0, Math.sin(angle), Math.cos(angle));
    const point = axonCentre(h);
    return {
      normal,
      point,
      tangent: v3(1, 0, 0),
      other: v3()
        .crossVectors(normal, v3(1, 0, 0))
        .normalize(),
      facing: new T.Quaternion().setFromUnitVectors(v3(0, 1, 0), normal),
    };
  });
  const m = new T.Matrix4(),
    p = v3(),
    scale = v3(),
    baseQ = new T.Quaternion();
  return (u: Signal) => {
    const n = u.nodes[index];
    const open = n.gate;
    transporter.color.setHex(index === 1 && u.lost > 0.03 ? 0x97303a : 0x9278c5);
    transporter.emissive.setRGB(open * 0.036 + n.reset * 0.025, open * 0.052, open * 0.22 + n.reset * 0.082);
    const progress = (u.crest - x) / 0.699;
    for (const [i, spot] of where.entries()) {
      for (let j = 0; j < 4; j++) {
        const a = j * Math.PI * 0.5 + 0.72;
        const radius = 0.0041 + open * 0.0024;
        p.copy(spot.point)
          .addScaledVector(spot.normal, 0.0515 + 0.0019 * Math.cos(i + j))
          .addScaledVector(spot.tangent, radius * Math.cos(a))
          .addScaledVector(spot.other, radius * Math.sin(a));
        channels.setMatrixAt(
          i * 4 + j,
          m.compose(p, spot.facing, scale.set(0.00365, 0.0094 - 0.0012 * open, 0.00365)),
        );
      }
      const crossing = open > 0.04;
      const q = Math.min(1, Math.max(0, (progress - 0.25 * noise(i)) * 1.93 + 0.078));
      p.copy(spot.point).addScaledVector(spot.normal, 0.089 - 0.055 * q);
      ions.setMatrixAt(
        i,
        m.compose(
          p,
          baseQ,
          scale.setScalar(
            crossing ? Math.min(1, open * 3) * smooth(0, 0.055, q) * (1 - smooth(0.71, 0.95, q)) : 0,
          ),
        ),
      );
    }
    channels.instanceMatrix.needsUpdate = true;
    ions.instanceMatrix.needsUpdate = true;
  };
}

export function sensoryFibre(kit: NerveKit) {
  const update = membrane(kit);
  const changes: ((n: number) => void)[] = [];
  const skins = [0xc7833e, 0xe7c681, 0xf3ddb2].map((c) => sleeveMaterial(c, 95, 0.32));
  const nuclei = tissue(0xa26c72, "vessel", 0.34, 145, 0.0012);
  for (let section = 0; section < 4; section++) {
    const low = -4 + 2 * section,
      high = low + 2;
    for (let layer = 0; layer < 3; layer++) {
      const edge = 0.078 + 0.026 * layer;
      const wall = sleeve(
        kit,
        "myelin",
        axonCentre,
        0.065 + 0.012 * layer,
        0.05 + 0.012 * layer,
        low === -4 ? low : low + edge,
        high === 4 ? high : high - edge,
        skins[layer],
        58,
        40,
      );
      changes.push((q) => wall.change(smooth(layer === 0 ? 0.625 : layer === 1 ? 0.51 : 0.39, 1, q)));
    }
    const a = section % 2 ? 2.03 : -2.05;
    const site = axonCentre(low + 0.8).add(v3(0, 0.086 * Math.sin(a), 0.086 * Math.cos(a)));
    const nucleus = kit.add("myelin", new T.Mesh(new T.SphereGeometry(1, 24, 14), nuclei));
    nucleus.scale.set(0.117, 0.018, 0.026);
    nucleus.position.copy(site);
    nucleus.rotation.x = 0.49;
  }
  const rings = nodePositions.map((x, i) => {
    const patches: T.BufferGeometry[] = [];
    for (let j = 0; j < 48; j++) {
      const a = (j * Math.PI) / 24;
      const pos = axonCentre(x + 0.11 * (noise(j) - 0.5));
      const r = 0.0491;
      const site = pos.add(v3(0, r * Math.sin(a), r * Math.cos(a)));
      patches.push(
        new T.SphereGeometry(1, 9, 6).scale(0.006, 0.0016, 0.0016).translate(site.x, site.y, site.z),
      );
    }
    const skin = tissue(0xab664a, "fluid", 0.46, 125, 0.0015);
    kit.add("node", new T.Mesh(mergeGeometries(patches), skin));
    patches.forEach((p) => p.dispose());
    const channels = channelRing(kit, x, i);
    return (u: Signal) => {
      const n = u.nodes[i];
      skin.emissive.setRGB(
        0.33 * n.reset + (i === 1 ? 0.29 * u.lost : 0),
        0.32 * n.fired,
        0.21 * n.fired + 0.046 * n.reset,
      );
      channels(u);
    };
  });
  return (u: Signal, amount: number) => {
    update(u);
    changes.forEach((move) => move(amount));
    rings.forEach((f) => f(u));
  };
}

import * as T from "three";
import { diorama, smooth, v3, noise, sin, type InteriorScene } from "./tissue";
import { dock, membraneProfile } from "./recruitment";
import { lipidPatch } from "./lipidPatch";
import { protein, strands } from "./muscleProteins";
import { scatter, spot, type Section } from "./cells";
import { coat } from "./endocyticCoat";

// A representative inward bud. Its labelled lipid patch goes from flat to
// spherical, holding area constant. The receptor never swaps leaflets.
export function captureAt(t: number) {
  const membrane = membraneProfile(
    { advance: 1 - smooth(0.66, 0.93, t), opened: t < 0.66, spread: 1 - smooth(0.225, 0.66, t) },
    19,
  );
  return {
    membrane,
    y: membrane.cap(0).y,
    binding: smooth(0.008, 0.176, t),
    signal: smooth(0.115, 0.24, t),
    coverage: smooth(0.147, 0.54, t) * (1 - smooth(0.77, 0.948, t)),
  };
}
// A cut through the crowded cell interior. Leave the whole space
// swept by the bud free, including its coat and the cytosolic tails.
// The complexes are illustrative shapes, not identified structures.
function cytoplasm(scene: Section) {
  const hull = new T.IcosahedronGeometry(1, 2);
  const p = hull.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const a = 1 + 0.13 * sin(2.8 * x + 4.3 * y + 1.2 * z) + 0.1 * sin(4.1 * z - 3 * x);
    p.setXYZ(i, x * a + 0.22 * y * y, y * a, z * a);
  }
  const material = new T.MeshStandardMaterial({ roughness: 0.53 });
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float rim=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);
    outgoingLight=mix(outgoingLight,vec3(.061,.039,.084),.23)+.042*vec3(.75,.62,.97)*rim*rim;
    #include <opaque_fragment>
    `,
    );
  };
  const depth = new T.MeshBasicMaterial({ transparent: true, depthWrite: false, color: 0x523955 });
  depth.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec2 depthUv;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n depthUv=uv;");
    shader.fragmentShader =
      "varying vec2 depthUv;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
    float edge=abs(2.*depthUv.x-1.);
    diffuseColor.a*=.51*(1.-smoothstep(.59,.98,edge))*smoothstep(.06,.37,depthUv.y)*smoothstep(0.,.06,1.-depthUv.y);
    #include <opaque_fragment>
    `,
      );
  };
  const volume = scene.add("cytoplasm", new T.Mesh(new T.PlaneGeometry(230, 112), depth));
  volume.position.set(dock, -58, -64);
  volume.raycast = () => {};
  volume.renderOrder = -5;
  const color = new T.Color();
  const groups = Array.from({ length: 1230 }, (_, i) => {
    const u = noise(i * 5.43 + 8);
    const size = 0.39 + 1.68 * u * u;
    const x = dock + 184 * (noise(i * 9.61 + 1) - 0.5);
    const y = -5 - 77 * noise(i * 7.71 + 9);
    const z = -9 - 50 * noise(i * 41.31);
    const rad = Math.hypot(x - dock, z);
    if (rad < 40 + 4 * size && z > -39) return;
    if (noise(i * 4.6 + 1) < smooth(59, 95, Math.abs(x - dock)) || noise(i * 6.51 + 2) < smooth(55, 86, -y))
      return;
    const count = 2 + Math.floor(5 * noise(i * 3.2));
    // Keep peripheral complexes visible from the coat side as well.
    const peripheral = Math.abs(x - dock) > 29 && z > -36;
    return { x, y, z, size, count, i, peripheral };
  })
    .filter((g) => !!g)
    .sort((a, b) => Number(b.peripheral) - Number(a.peripheral));
  const capacity = groups.reduce((n, g) => n + g.count, 0);
  const cut = groups.reduce((n, g) => n + (g.peripheral ? g.count : 0), 0);
  const field = scatter(scene, "cytoplasm", hull, material, capacity);
  let k = 0;
  for (const { z, i, count } of groups) {
    const paint = [0x6b5184, 0x474b74, 0x5c5171, 0x8a646c, 0x426481][i % 5];
    for (let j = 0; j < count; j++) {
      color.setHex(paint).multiplyScalar((0.38 + 0.59 * noise(2 * i + 0.24 * j)) * (0.23 + 0.012 * (59 + z)));
      field.mesh.setColorAt(k++, color);
    }
  }
  // Looking back at the coat is a cut from inside. Remove the near
  // material between that viewpoint and the membrane.
  field.mesh.onBeforeRender = (_r, _s, camera) => {
    field.mesh.count = camera.matrixWorld.elements[10] > 0.35 ? capacity : cut;
  };
  return (t: number) => {
    for (const { x, y, z, size, count, i } of groups) {
      const turn = 4.71 * i + sin(7 * t + i) * 0.35;
      const cx = x + 0.61 * sin(i + 6 * t),
        cy = y + 0.52 * sin(11 * t + 4 * i);
      for (let j = 0; j < count; j++) {
        const angle = turn + j * 2.4;
        const d = 0.75 * size * Math.sqrt(j);
        const s = size * (0.69 + 0.27 * noise(7 * i + 2 * j));
        field.put(
          cx + d * sin(angle),
          cy + d * Math.cos(angle),
          z + d * sin(2 * j),
          s * 1.27,
          s,
          s * 0.83,
          angle,
          i + j,
          turn,
        );
      }
    }
    field.end();
  };
}
export function captureScene(): InteriorScene {
  const scene = diorama(),
    receptor = new T.Group(),
    follow = v3();
  scene.group.add(receptor);
  const inside = cytoplasm(scene);
  const bind = strands(scene, receptor, 0, 0),
    patch = lipidPatch(scene),
    assemble = coat(scene);
  // Muted unbound copies in extracellular fluid show relative availability.
  // The four occupied sites in the foreground come from the reference pose.
  const tracer = protein("D", true),
    paint = spot(0x129484, 0.19);
  paint.side = T.DoubleSide;
  const free = Array.from({ length: 16 }, (_, i) => {
    const hormone = scene.add("insulin", new T.Mesh(tracer, paint));
    return {
      hormone,
      side: i % 2 ? 1 : -1,
      x: 15 + 33 * noise(i * 13 + 9),
      y: 6 + 22 * noise(i * 11 + 8),
      z: -5 - 22 * noise(19 * i + 2),
    };
  });
  tracer.computeBoundingBox();
  const origin = tracer.boundingBox!.getCenter(v3());
  const moved = v3();
  let previous = -1;
  return {
    ...scene,
    follow,
    update(f, _seconds, _breath, target, _opening, t = 0) {
      const state = captureAt(t);
      receptor.position.set(dock, state.y, -0.33);
      follow.copy(receptor.position);
      follow.y += 5;
      bind(state.binding, state.signal, true);
      for (const [i, { hormone, side, x, y, z }] of free.entries()) {
        hormone.visible = i < Math.min(16, Math.round(1 + f.liverIn * 1.15));
        if (!hormone.visible) continue;
        hormone.rotation.set(i + 1.8 * t, 3 * t + i, -2 * i + t);
        hormone.position
          .set(dock + side * x + 3.7 * sin(5 * t + i), y + 1.5 * sin(i * 2 + 4 * t), z)
          .sub(moved.copy(origin).applyQuaternion(hormone.quaternion));
      }
      if (t !== previous) {
        inside(t);
        patch(state.membrane, [receptor.position]);
        assemble(state.membrane, state.coverage);
        previous = t;
      }
      scene.focus(target);
    },
  };
}

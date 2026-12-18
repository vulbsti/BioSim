import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { globe, eyeCentre } from "./eyes";
import { earMesh } from "./ear";
import { refine } from "../pulse/refine";
import { turnAt } from "../simulation/headTurn";
import { pupilAt } from "../simulation/lightResponse";
import { v3, pi, cos, sin, tissue, smooth, diorama, type InteriorScene } from "./tissue";

// Look down through a faded cranial vault. Bone, pons, eyeballs and muscle
// attachments use atlas millimetres. The inner ears are enlarged, mirrored
// OpenEar specimens placed as landmarks. The connecting fibres are diagrams.
export function balanceScene(meshes?: BodyMeshes): InteriorScene {
  const d = diorama(),
    pivot = new T.Group(),
    head = new T.Group();
  d.group.add(pivot);
  pivot.add(head);
  head.position.set(0.65, -1593, 21);
  const skull = tissue(0xc9b79c, "vessel", 0.55, 0.76, 0.07);
  skull.transparent = true;
  skull.depthWrite = false;
  const boneShader = skull.onBeforeCompile;
  skull.customProgramCacheKey = () => "turn-skull";
  skull.onBeforeCompile = (s, r) => {
    boneShader.call(skull, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
   float inside=smoothstep(1552.,1578.,posLocal.y)*(1.-smoothstep(1608.,1643.,posLocal.y));
   float face=smoothstep(22.,66.,posLocal.z);
   diffuseColor.a*=inside*(.122+.38*face)+.042*smoothstep(1558.,1612.,posLocal.y)*(1.-smoothstep(1648.,1684.,posLocal.y));
   if(diffuseColor.a<.02)discard;
   #include <opaque_fragment>`,
    );
  };
  const pons = tissue(0xb97760, "vessel", 0.56, 1.43, 0.06);
  pons.transparent = true;
  pons.opacity = 0.61;
  pons.depthWrite = false;
  for (const n of [
    3199, 3200, 3265, 3269, 3272, 3287, 3371, 3375, 3378, 3392, 3394, 3274, 3380, 3281, 3386, 3309, 1775,
    1822,
  ]) {
    const g = meshes?.structures.get("FJ" + n);
    if (g) {
      const isPons = n === 1775 || n === 1822;
      const part = d.add(isPons ? "relay" : "skull", new T.Mesh(refine(g, 1), isPons ? pons : skull), head);
      part.renderOrder = isPons ? 0 : -1;
    }
  }
  const ears = [-1, 1].map((s) => {
    const fluid = tissue(0x63d6c4, "fluid", 0.27, 4.2, 0.014);
    const cast = d.add(s < 0 ? "right" : "left", new T.Mesh(earMesh("vestibuli"), fluid), head);
    cast.geometry.translate(-1.8, -1.7, 4.62);
    cast.rotation.y = -pi / 2;
    cast.scale.set(2.02, 2.02, -s * 2.02);
    cast.position.set(s * 48, 1587, -24);
    return { s, fluid };
  });
  const eyes = (["right", "left"] as const).map((side) => {
    const mount = new T.Group();
    head.add(mount);
    const light = globe(d, side, false, mount);
    light(pupilAt(0, "right", "none"));
    return mount;
  });
  const muscles: Array<{
    m: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>;
    p: T.BufferAttribute | T.InterleavedBufferAttribute;
    ref: T.BufferAttribute | T.InterleavedBufferAttribute;
    centre: T.Vector3;
    whenLeft: boolean;
  }> = [];
  for (const id of [1304, 1308, 1355, 1359]) {
    const g = meshes?.structures.get("FJ" + id);
    if (!g) continue;
    const side = id >= 1355 ? "right" : "left";
    const mat = tissue(0xb64036, "muscle", 0.48, 4.6, 0.02);
    mat.vertexColors = false;
    const m = d.add("rectus", new T.Mesh(refine(g, 2), mat), head);
    const src = m.geometry.getAttribute("position");
    muscles.push({
      m,
      p: src,
      ref: src.clone(),
      centre: eyeCentre(side),
      whenLeft: id === 1355 || id === 1308,
    });
  }
  const paths: Array<{ s: number; m: T.MeshStandardMaterial; input: boolean }> = [];
  // A leftward head turn increases drive to right lateral and left medial
  // rectus. The interneuron to the opposite third nerve crosses back.
  for (const s of [-1, 1]) {
    const nerve = (points: number[][], input = false) => {
      const p = new T.CatmullRomCurve3(points.map(([x, y, z]) => v3(x * s, y, z)));
      const m = tissue(input ? 0x90c7a7 : 0xe8b475, "fluid", 0.43, 2, 0.008);
      d.add("relay", new T.Mesh(new T.TubeGeometry(p, 45, input ? 1.35 : 0.89, 8), m), head);
      paths.push({ s, m, input });
    };
    nerve(
      [
        [48, 1587, -24],
        [39, 1588, -20],
        [25, 1590, -18],
        [15, 1593, -24],
        [9, 1594, -30],
      ],
      true,
    );
    nerve([
      [9, 1594, -30],
      [3, 1596, -30],
      [-5, 1597, -29],
      [-15, 1582, -8],
      [-19, 1596, 18],
      [-21, 1600, 24],
    ]);
    nerve([
      [-5, 1597, -29],
      [0.4, 1603, -24],
      [5, 1612, -21],
      [7, 1607, -4],
      [13, 1605, 12],
      [14, 1605, 25],
    ]);
  }
  const gold = new T.Color(0xffae42),
    green = new T.Color(0x60ffc8);
  const pickable: T.Mesh[] = [];
  head.traverse((obj) => {
    if (obj instanceof T.Mesh) pickable.push(obj);
  });
  function pick(ray: T.Raycaster) {
    const hits = ray.intersectObjects(pickable, false);
    return (
      hits.find((h) => h.object.name !== "skull") ?? hits.find((h) => ray.ray.at(h.distance, v3()).y > -38)
    )?.object.name;
  }
  return {
    group: d.group,
    pick,
    dispose: d.dispose,
    update(_f, _dt, _breath, target, _opening, t, _, study) {
      d.focus(target);
      const v = turnAt(t ?? 0.38, study?.turn);
      pivot.rotation.y = (v.head * pi) / 180;
      const angle = (v.eye * pi) / 180;
      for (const m of eyes) m.rotation.y = angle;
      for (const { s, fluid } of ears) {
        const drive = s > 0 ? v.left : v.right;
        fluid.color.setRGB(0.05 + 0.15 * drive, 0.18 + 0.59 * drive, 0.26 + 0.54 * drive);
        fluid.emissive.copy(green).multiplyScalar(drive ** 3);
      }
      for (const { s, m, input } of paths) {
        const drive = Math.max(0, v.stimulus * s);
        m.emissive.copy(input ? green : gold).multiplyScalar(drive * (input ? 1 : v.gain));
      }
      for (const { m, p, ref, centre, whenLeft } of muscles) {
        // Interpolate the pull from a fixed orbital origin to the rotating
        // insertion. The globe and the anterior end share the same angle.
        m.material.emissive.copy(gold).multiplyScalar(1.28 * Math.max(((whenLeft ? -1 : 1) * v.eye) / 18, 0));
        for (let i = 0; i < p.count; i++) {
          const x = ref.getX(i) - centre.x,
            z = ref.getZ(i) - centre.z;
          const a = angle * smooth(22, 52, ref.getZ(i));
          p.setXYZ(i, centre.x + x * cos(a) + z * sin(a), ref.getY(i), centre.z - x * sin(a) + z * cos(a));
        }
        p.needsUpdate = true;
        m.geometry.computeVertexNormals();
        m.geometry.boundingSphere = null;
      }
    },
  };
}

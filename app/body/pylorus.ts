import * as T from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { crumbFinish, softEdge } from "./softCrumb";
import { crossSection, passing, pylorusAt, type Inlet, type Ring } from "./inlet";
import { followingAllowed, portionRing } from "./outletPortion";
import { squeezeSeconds } from "./gastric";
import { sin, cos, smooth, pi, type diorama } from "./tissue";

// Both examples ride the same moving section. Sizes, colors and paths are
// illustrations of fed-state sieving. There is no particle-size estimator.
const length = crossSection(1).s;
export function sortingAt(a: Inlet) {
  const phase = a.motion.phase;
  const approach = smooth(0.11, 0.75, phase) * (1 - smooth(0.76, 0.996, phase));
  const rebound = sin(pi * smooth(0.75, 1, phase));
  const turn = a.continued ? a.elapsed / squeezeSeconds : phase;
  return {
    visible: !a.water && followingAllowed(a),
    approach,
    rebound,
    turn,
    coarse: crossSection((pylorusAt - 22 + 13 * approach) / length),
    flake: portionRing(turn),
  };
}

// Keep the porous pale fracture face and the folded brown crust distinct
// even as the larger fragment rolls over in the returning current.
export function morsel(scene: ReturnType<typeof diorama>, name: "coarse" | "flake") {
  const large = name === "coarse";
  const raw = new T.IcosahedronGeometry(1, large ? 23 : 14);
  raw.deleteAttribute("uv");
  raw.deleteAttribute("normal");
  const g = mergeVertices(raw, 0.00001);
  raw.dispose();
  const p = g.getAttribute("position");
  const tints = new T.BufferAttribute(new Float32Array(3 * p.count), 3);
  const c = new T.Color(),
    crust = new T.Color(large ? 0x913212 : 0xd67e24);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const split =
      sin(5 * x + 2 * z) * cos(4 * y - 2 * x) + 0.62 * sin(9 * y - 6 * z + 2 * x) * cos(4 * x + 5 * z);
    const mass = 1 + 0.104 * split + 0.15 * y - 0.24 * smooth(0.62, 0.94, x);
    p.setXYZ(i, (x + 0.17 * y * y) * mass, y * mass, (z + 0.18 * x * y) * mass);
    c.setHex(large ? 0xffdb95 : 0xfff5d1)
      .lerp(crust, smooth(-0.15, 0.4, -y - 0.4 * z + 0.23 * split))
      .multiplyScalar(0.91 + 0.16 * split);
    tints.setXYZ(i, c.r, c.g, c.b);
  }
  g.setAttribute("color", tints);
  softEdge(g, large ? 11 : 43);
  const { paint, age } = crumbFinish();
  paint.vertexColors = true;
  age.value = large ? 0.62 : 0.19;
  if (!large) paint.emissive.setHex(0x6d4d23);
  return scene.add(name, new T.Mesh(g, paint));
}

// A single flake is visible from the pool, at the gate and from
// inside the first bend. Each view fits it to its own cross-section.
export function flakeAcross(turn: number) {
  return 0.43 + 0.12 * cos(8 * turn);
}
export function rollFlake(flake: T.Mesh, turn: number, size: number) {
  flake.visible = size > 0.015;
  flake.rotation.set(0.3 + turn * 3.4, 0.22 + turn * 6.8, turn * 4.1);
  flake.scale.set(1.29 * size, 0.85 * size, 0.78 * size);
}

export function pylorusPieces(scene: ReturnType<typeof diorama>, liquid: T.MeshStandardMaterial) {
  const coarse = morsel(scene, "coarse"),
    flake = morsel(scene, "flake");
  // Contact darkens the local pool. Use world distances in the same
  // coordinates as the other points on the cut, before camera travel.
  const radii = new T.Vector2(),
    base = liquid.onBeforeCompile;
  liquid.customProgramCacheKey = () => "floating-fragments";
  liquid.onBeforeCompile = function (sh, r) {
    base.call(this, sh, r);
    sh.uniforms.largeEdge = { value: coarse.position };
    sh.uniforms.smallEdge = { value: flake.position };
    sh.uniforms.morselSize = { value: radii };
    sh.fragmentShader =
      "uniform vec3 largeEdge,smallEdge;uniform vec2 morselSize;\n" +
      sh.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
     vec2 dist=vec2(length(posLocal-largeEdge),length(posLocal-smallEdge));
     vec2 wet=vec2(1.)-smoothstep(morselSize*.62,morselSize*1.65+.01,dist);
     float contact=max(wet.x,wet.y);
     diffuseColor.rgb*=1.-vec3(.52,.71,.83)*contact;
     bumpHeight+=.29*contact;
     #include <roughnessmap_fragment>
    `,
      );
  };
  return (
    a: Inlet,
    aboard: boolean,
    meniscus: (h: ReturnType<typeof passing>, x: number) => readonly [number, number],
  ) => {
    const path = sortingAt(a);
    coarse.visible = flake.visible = path.visible;
    radii.set(0, 0);
    if (!path.visible) return;
    const { turn, approach, rebound } = path;
    function put(piece: T.Mesh, r: Ring, w: number, radius: number) {
      const h = passing(r, a);
      const [side, front] = aboard
        ? meniscus(h, w)
        : [h.fluid * (w - 0.08), h.depth + h.fluid * (0.88 * Math.sqrt(1 - w * w) - 0.054)];
      piece.position.copy(r.p).addScaledVector(r.side, side).addScaledVector(r.front, front);
      return Math.min(radius, h.inside * (aboard && piece === coarse ? 0.247 : 0.41));
    }
    // The passage camera trails the flake just above the surface.
    // Keep the returning piece on the far bank as it passes the eye.
    const big = put(
      coarse,
      path.coarse,
      aboard ? -0.63 + 0.1 * rebound : -0.27 + 0.67 * rebound,
      3.98 - 0.76 * a.load.broken,
    );
    coarse.rotation.set(
      -0.76 + 0.9 * approach + 1.55 * rebound,
      0.1 + 0.8 * approach,
      0.48 + 0.75 * approach - 1.42 * rebound,
    );
    coarse.scale.set(big * (1.29 - 0.22 * approach), big * (0.95 + 0.12 * approach), big * 0.81);
    // The short wave resets at the end. Do not shrink the piece at
    // either limit or change its scale when entering the longer replay.
    const size = put(flake, path.flake, flakeAcross(turn), 1.78);
    radii.set(big, size);
    rollFlake(flake, turn, size);
  };
}

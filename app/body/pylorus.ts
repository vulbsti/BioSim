import * as T from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { crumbFinish } from "./softCrumb";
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
  const fleck = new T.BufferAttribute(new Float32Array(p.count), 1);
  const c = new T.Color(),
    crust = new T.Color(large ? 0x913212 : 0xd67e24);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    // A coarse wedge with part of the crust attached, and a thin
    // torn shard. Most pores belong to the material, not to the
    // silhouette. Preserve the uneven fracture when the flake rolls.
    const ridge = sin(5 * x - 3 * y + 2 * z) * cos(3 * y + 5 * z);
    const grain = sin(15 * x + 2 * z) * cos(18 * y + 4 * x) * sin(17 * z - 5 * y);
    const split = 0.092 * ridge + 0.044 * sin(10 * z + 4 * x) * cos(9 * x - 7 * y) + 0.025 * grain;
    const corner = Math.pow(x ** 4 + y ** 4 + z ** 4, -0.2);
    const r = (0.86 + split) * corner;
    const edge = 0.79 - 0.25 * x + 0.18 * y + split;
    const cut = Math.min(r * z, edge);
    const lip = smooth(0.35, 0.8, -y + 0.18 * x + 0.1 * ridge);
    if (large) {
      p.setXYZ(
        i,
        r * x * (1 - 0.14 * y) + 0.13 * z,
        r * y * (0.81 + 0.12 * x) + 0.084 * z,
        cut * (1 - 0.18 * x),
      );
    } else {
      p.setXYZ(
        i,
        r * x * (0.94 - 0.18 * z) + 0.11 * y,
        r * y * 0.48 + 0.21 * x * x - 0.12 * z + 0.35 * split,
        cut * (0.78 - 0.31 * x),
      );
    }
    const band = large ? smooth(0.03, 0.79, lip) : 0.49 * smooth(0.52, 1, lip);
    c.setHex(large ? 0xffcb83 : 0xfff4c7)
      .lerp(crust, band)
      .multiplyScalar(0.96 + 0.08 * grain + 0.13 * ridge);
    fleck.setX(i, 0.98 + 0.16 * grain + 0.065 * ridge);
    tints.setXYZ(i, c.r, c.g, c.b);
  }
  g.setAttribute("color", tints);
  g.setAttribute("fleck", fleck);
  g.computeVertexNormals();
  const { paint, age } = crumbFinish();
  paint.vertexColors = true;
  age.value = large ? 0.62 : 0.19;
  if (!large) paint.emissive.setHex(0x916532);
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
  const move = (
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
  return Object.assign(move, { pair: new Set<T.Material>([coarse.material, flake.material]) });
}

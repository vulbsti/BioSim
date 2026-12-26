import * as T from "three";
import { morsel, rollCoarse, flakeAcross, rollFlake, returningAt } from "./outletFragments";
import { crossSection, passing, pylorusAt, type Inlet, type Ring } from "./inlet";
import { followingAllowed, portionRing } from "./outletPortion";
import { squeezeSeconds } from "./gastric";
import type { diorama } from "./tissue";

// Both examples ride the same moving section. Sizes, colors and paths are
// illustrations of fed-state sieving. There is no particle-size estimator.
const length = crossSection(1).s;
export function sortingAt(a: Inlet) {
  const phase = a.motion.phase;
  const motion = returningAt(phase);
  const turn = a.continued ? a.elapsed / squeezeSeconds : phase;
  return {
    visible: !a.water && followingAllowed(a),
    ...motion,
    turn,
    coarse: crossSection((pylorusAt + motion.distance) / length),
    flake: portionRing(turn),
  };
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
    const { turn, rebound } = path;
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
    rollCoarse(coarse, path, big);
    // The short wave resets at the end. Do not shrink the piece at
    // either limit or change its scale when entering the longer replay.
    const size = put(flake, path.flake, flakeAcross(turn), 1.78);
    radii.set(big, size);
    rollFlake(flake, turn, size);
  };
  return Object.assign(move, { pair: new Set<T.Material>([coarse.material, flake.material]) });
}

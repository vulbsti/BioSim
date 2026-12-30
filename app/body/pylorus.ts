import * as T from "three";
import { morsel, rollCoarse, flakeAcross, rollFlake, returningAt } from "./outletFragments";
import { crossSection, passing, pylorusAt, type Inlet, type Ring } from "./inlet";
import { softFlake } from "./flakeWash";
import { endPhase, followingAllowed, portionRing } from "./outletPortion";
import { squeezeSeconds } from "./gastric";
import type { diorama } from "./tissue";

export function meniscus(h: ReturnType<typeof passing>, x: number) {
  const base = -0.81 * h.inside + 1.07 * h.fluid;
  const height = base + 0.072 * h.fluid * x * x;
  const width = Math.sqrt(Math.max(0, h.inside * h.inside - base * base)) * 1.07 + 0.45;
  return [width * x, height] as const;
}

// The stream and the two pieces need the same moving surface. A fixed
// fraction of the average depth can put the flake entirely under a crest.
export function streamRidge(phase: number, a: number) {
  return (
    Math.sin(phase + Math.sin(4 * a + phase * 0.37) + Math.cos(7 * a - phase * 0.32)) +
    0.33 * Math.cos(phase * 2.7 + 9 * a)
  );
}
export function streamRadius(wide: number, phase: number, a: number, ridge: number) {
  return wide * (1 + 0.091 * ridge + 0.053 * Math.cos(5 * a + phase));
}
export function surfaceAt(s: number, time: number, h: ReturnType<typeof passing>, w: number, radius: number) {
  const phase = s * 0.26 - time * 4.9,
    a = Math.asin(w);
  const y = streamRadius(h.fluid, phase, a, streamRidge(phase, a));
  return [
    w * y * 1.1 - 0.09 * h.fluid + 0.1 * h.fluid * Math.sin(phase),
    h.depth + Math.cos(a) * y * 0.89 - 0.06 * h.fluid + 0.39 * radius,
  ] as const;
}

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
    { flake, pieces, wash } = softFlake(scene);
  const finish = portionRing(endPhase).s;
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
     vec2 wet=vec2(1.)-smoothstep(morselSize*.74,morselSize*1.79+.01,dist);
     float contact=max(wet.x,wet.y);
     diffuseColor.rgb*=1.-vec3(.52,.71,.83)*contact;
     bumpHeight+=.29*contact;
     #include <roughnessmap_fragment>
    `,
      );
  };
  const move = (a: Inlet, aboard: boolean, upstream: Inlet) => {
    const path = sortingAt(a);
    coarse.visible = flake.visible = path.visible;
    radii.set(0, 0);
    if (!path.visible) {
      pieces.visible = false;
      pieces.count = 0;
      return;
    }
    const { turn, rebound } = path;
    const distance = path.flake.s - pylorusAt;
    coarse.userData.passage =
      path.turn >= 0.76 ? "Turns back" : path.approach > 0.77 ? "Held back" : "In stomach";
    flake.userData.passage =
      distance < -5
        ? "In stomach"
        : distance < 5
          ? "Crossing"
          : path.turn >= endPhase - 0.008
            ? "At the folds"
            : "In intestine";
    function put(piece: T.Mesh, r: Ring, w: number, radius: number) {
      const h = passing(r, r.s < pylorusAt ? upstream : a);
      const size = Math.min(radius, h.inside * (aboard && piece === coarse ? 0.247 : 0.41));
      const [side, front] = aboard ? meniscus(h, w) : surfaceAt(r.s, a.elapsed, h, w, size);
      piece.position.copy(r.p).addScaledVector(r.side, side).addScaledVector(r.front, front);
      return size;
    }
    // The passage camera trails the flake just above the surface.
    // Keep the returning piece on the far bank as it passes the eye.
    const big = put(
      coarse,
      path.coarse,
      aboard ? -0.63 + 0.1 * rebound : -0.16 + 0.56 * rebound,
      3.98 - 0.76 * a.load.broken,
    );
    rollCoarse(coarse, path, big);
    // Both replays use the same original size and the same wear for
    // any shared position. Loose material travels on this same stream.
    const size = put(flake, path.flake, flakeAcross(turn), 1.78);
    radii.set(big, size);
    rollFlake(flake, turn, size);
    const progress = Math.max(0, (path.flake.s - pylorusAt) / (finish - pylorusAt));
    wash(progress, size, flakeAcross(turn), (offset, w, out) => {
      const r = crossSection((path.flake.s + offset) / length);
      const h = passing(r, a);
      const [x, y] = aboard ? meniscus(h, w) : surfaceAt(r.s, a.elapsed, h, w, 0.32);
      out
        .copy(r.p)
        .addScaledVector(r.side, x)
        .addScaledVector(r.front, y + 0.12);
    });
  };
  return Object.assign(move, {
    coarse,
    flake,
    pair: new Set<T.Material>([coarse.material, flake.material, pieces.material]),
  });
}

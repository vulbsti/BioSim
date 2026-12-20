import { v3, diorama, type InteriorScene } from "./tissue";
import { betaNumber, betaPerBank } from "./isletSites";
import { betaFusion } from "./betaFusion";
import { isletCapillary } from "./isletCapillary";

export function betaReleaseScene(): InteriorScene {
  const scene = diorama(),
    fuse = betaFusion(scene),
    carry = isletCapillary(scene),
    follow = v3();
  return {
    ...scene,
    follow,
    update(_f, _dt, _breath, target, _open, t = 0.47, _delay, d) {
      const held = !!d?.blocked;
      // Preserve which side of the capillary was selected and the
      // left-to-right current, including on direct links.
      const n = betaNumber(d?.parent.split("~")[2] ?? "");
      scene.group.scale.y = n > betaPerBank ? -1 : 1;
      fuse(t, held);
      follow.copy(carry(t, held));
      follow.y *= scene.group.scale.y;
      scene.focus(target);
    },
  };
}

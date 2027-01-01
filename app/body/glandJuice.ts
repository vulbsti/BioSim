import * as T from "three";
import { cos, sin, pi, bump, v3, smooth, sheet, tissue, type diorama } from "./tissue";
import { glandCenter, type GlandCell } from "./glandCells";
import { releaseAt, pitSites } from "./gastricPits";
import { squeezeSeconds } from "./gastricTiming";

// Sample a single opening on the moving section. The whole-stomach
// comparison uses Pit 1 with its unshifted contraction clock. Filling
// uses the actual phase and tip of the same pit the visitor can face.
export function releaseWindow(group: T.Group, pit?: number) {
  const filling = pit !== undefined;
  pit ??= 1;
  const mouths = group.children.find((o) => o.userData.mouth && !o.userData.meniscus);
  const wall = group.getObjectByName("lining");
  const stream = group.children.find((o) => o.userData.stream === pit);
  if (!(stream instanceof T.Mesh) || !stream.visible) return;
  if (!(mouths instanceof T.InstancedMesh) || pit < 1 || pit > mouths.count || !(wall instanceof T.Mesh))
    return;
  const pose = new T.Matrix4();
  mouths.getMatrixAt(pit - 1, pose);
  pose.premultiply(mouths.matrixWorld);
  const origin = v3().setFromMatrixPosition(pose);
  const axis = v3(0, 0, 1).transformDirection(pose);
  const down = v3(0, -1, 0).projectOnPlane(axis).normalize();
  // Keep the pointer on the opening. The small camera follows the
  // moving tip, lifting above the surface as the film spreads out.
  const points = stream.geometry.getAttribute("position");
  const phase = stream.geometry.getAttribute("flow").getY(0);
  const arrive = smooth(0.39, 0.665, phase);
  const up = v3(0, 1, 0).transformDirection(stream.matrixWorld);
  const center = origin.clone();
  let scale = 7.8;
  if (filling) {
    // The visitor can turn freely inside. Aim into the cavity in tissue
    // coordinates so the lip cannot pass between the lens and the film.
    // Once the trace disperses, show the opening again.
    if (phase > 0.78) {
      center.copy(origin).addScaledVector(up, -1.12);
    } else {
      scale += 3.55 * arrive;
      const head = v3().fromBufferAttribute(points, stream.userData.frontIndex);
      const inward = v3((20 - head.x) * 0.78, 0, Math.max(16, -head.z)).normalize();
      inward.y = 0.12 + 1.06 * smooth(0.365, 0.7, phase);
      axis.lerp(inward.transformDirection(stream.matrixWorld), smooth(0.06, 0.235, phase)).normalize();
      center
        .copy(origin)
        .addScaledVector(up, -1.02)
        .lerp(head.applyMatrix4(stream.matrixWorld), smooth(0.045, 0.138, phase));
    }
  } else {
    const end = v3()
      .fromBufferAttribute(points, points.count - 7)
      .applyMatrix4(stream.matrixWorld);
    center.addScaledVector(down, 1.24).lerp(end, smooth(0.07, 0.16, phase));
    center.addScaledVector(down, -0.54 * smooth(0.13, 0.25, phase) * (1 - arrive));
    axis.lerp(v3(0.07, 0.84, 0.57), arrive).normalize();
    scale += 4.1 * arrive;
  }
  const lining = wall.material as T.Material;
  const food = group.children.find((o) => o.visible && o.userData.mealSurface);
  const surface = food instanceof T.Mesh ? (food.material as T.Material) : undefined;
  return {
    key: "release",
    kind: "cutaway",
    point: origin.toArray(),
    axis,
    center,
    up: filling ? up : undefined,
    scale,
    fov: 46,
    context(draw: () => void) {
      const { opacity, depthWrite } = lining;
      const mealOpacity = surface?.opacity,
        mealDepth = surface?.depthWrite;
      // The overview fades the tissue to reveal all ten openings.
      // Here the far wall has to occlude everything behind the fold.
      try {
        lining.opacity = 1;
        lining.depthWrite = true;
        if (surface) {
          surface.opacity = 1;
          surface.depthWrite = true;
        }
        draw();
      } finally {
        lining.opacity = opacity;
        lining.depthWrite = depthWrite;
        if (surface) {
          surface.opacity = mealOpacity!;
          surface.depthWrite = mealDepth!;
        }
      }
    },
  } as const;
}

// The curved stomach uses instances and the straightened fold uses
// individually deformed rims. Read the mouth from the displayed tissue
// after each squeeze, including the surface behind the selected film.
export function glandWindow(group: T.Group, pit: number) {
  const mouths = group.children.find((o) => o.userData.mouth) as T.InstancedMesh | undefined;
  const top = v3();
  if (mouths && pit <= mouths.count) {
    const pose = new T.Matrix4();
    mouths.getMatrixAt(pit - 1, pose);
    top.setFromMatrixPosition(pose).applyMatrix4(mouths.matrixWorld);
  } else {
    const mouth = group.children.find((o) => o.userData.pit === pit - 1) as T.Mesh | undefined;
    if (!mouth) return;
    top.fromBufferAttribute(mouth.geometry.getAttribute("position"), 0).applyMatrix4(mouth.matrixWorld);
  }
  return {
    key: "gland",
    kind: "gland",
    point: top.toArray(),
    scale: 131,
    offset: [1, 5, 5],
    posed: true,
  } as const;
}

// Use one real opening as a landmark during the descent. Don't move
// the cue to whichever secretion happens to be furthest along. This
// section of the rail faces the same bank for meals of different sizes.
export const foldPit = 8;
// In the first section, mark the same opening as the descent through
// the folds. Retire the cue as the wall closes or turns away.
export function cutJuiceSource(group: T.Group, camera: T.PerspectiveCamera, cut: number) {
  // The near rim occludes the source well before the outer surface
  // faces the eye. Limit this hint to a front view of a wide section.
  if (cut < 88) return;
  const mouth = glandWindow(group, foldPit);
  if (!mouth) return;
  const point = v3().fromArray(mouth.point);
  const facing = v3(0, 0, 1).transformDirection(group.matrixWorld);
  if (camera.position.clone().sub(point).normalize().dot(facing) < 0.973) return;
  const p = point.project(camera);
  if (Math.abs(p.x) < 0.77 && p.y > -0.34 && p.y < 0.76 && Math.abs(p.z) <= 1) return p;
}
export function juiceSource(group: T.Group, camera: T.PerspectiveCamera, travel: number) {
  if (travel < 43 || travel > 64) return;
  const mouth = glandWindow(group, foldPit);
  if (!mouth) return;
  const p = v3().fromArray(mouth.point).project(camera);
  if (Math.abs(p.x) < 0.83 && p.y > -0.13 && p.y < 0.59 && Math.abs(p.z) <= 1) return p;
}

// The same source seen up on the folds can be identified where its
// stream mixes into the pool. Keep its identity through the squeeze,
// even if another stream is closer to the centre of the screen.
// Leave room for the return and anatomy controls above the wall on a
// short phone. Keep the offset fixed while picking or moving along the rail.
export const stomachLift = (height: number) => Math.min(104, Math.max(12, 0.36 * height - 130));
export const atPool = (travel: number) => travel >= 84;
export function juiceContact(group: T.Group, camera: T.PerspectiveCamera, travel: number) {
  if (!atPool(travel)) return;
  const stream = group.children.find((o) => o.userData.stream === foldPit);
  if (!(stream instanceof T.Mesh) || !stream.visible || stream.userData.contactRow === undefined) return;
  const p = v3()
    .fromBufferAttribute(stream.geometry.getAttribute("position"), stream.userData.contactRow)
    .applyMatrix4(stream.matrixWorld)
    .project(camera);
  if (Math.abs(p.x) < 0.79 && p.y > -0.17 && p.y < 0.715 && Math.abs(p.z) <= 1) return p;
}

// A moving scope on the same rim and pool as the parent view.
// Both landmarks move with the current squeeze. Keep the near wall
// behind the eye including at the mouths on the opposite side.
export function pitWindow(group: T.Group, pit: number, source: T.Group) {
  const mouth = group.children.find((o) => o.userData.pit === pit - 1) as T.Mesh;
  const top = v3().fromBufferAttribute(mouth.geometry.getAttribute("position"), 0);
  const foot: T.Vector3 = mouth.userData.landing;
  const center = top.clone().lerp(foot, 0.5);
  const side = pitSites[pit - 1][3] ?? 1;
  const axis = v3(-side, 0.17, 0.2).normalize();
  // A drink can sit far below the same mouth. Widen the lens instead
  // of backing through the opposite wall to see both ends of the film.
  const span = foot.clone().sub(top);
  const along = Math.abs(span.dot(axis));
  const scale = Math.max(15, 1.48 * Math.sqrt(Math.max(0, span.lengthSq() - along * along)) + 0.35 * along);
  const fov = Math.max(57, (360 / pi) * Math.atan(scale / 94));
  return [
    {
      key: "pit",
      kind: "antrum",
      // Keep the return window below the protein samples and the pit lip.
      atPits: true,
      fov,
      center,
      axis,
      scale,
      point: v3(1, 41, 4).applyMatrix4(source.matrixWorld).toArray(),
    },
  ] as const;
}

// The clear component is a continuous wet surface. Show the same
// illustrative crest arrive at the opening as the film in the cavity.
function current(u: number, side: number, phase: number) {
  const crest = 0.78 + 1.55 * phase;
  const t = Math.min(u / 0.785, 1);
  const pulse = bump((u - crest) / 0.16) + bump((u - crest + 1.55) / 0.16);
  const out = Math.max(0, (u - 0.785) / 0.215);
  const y = -43 + 85 * t + 4.3 * smooth(0, 0.5, out) - 1.1 * out;
  const a = smooth(1, 18, y);
  const x = (1 - a) * glandCenter(y, side) + a * (1 + side * (2.15 + 26 * out ** 1.51));
  const turn = smooth(0.74, 0.85, u);
  const z = 4 + 2.2 * a + 0.47 * cos(14 * t + 2 * pi * phase);
  return { t, pulse, x: x + 0.46 * sin(17 * u - 2 * pi * phase + side), y, z, a, turn };
}

// A selected source colours a narrow fold of the existing liquid. The
// bright crest rides the same wave all the way out over the mucus.
export function traceSecretion(s: ReturnType<typeof diorama>) {
  const g = sheet(88, 12);
  const mat = tissue(0xffffff, "fluid", 0.14, 0.42);
  mat.vertexColors = true;
  const trail = s.add("one-cell", new T.Mesh(g.g, mat));
  trail.raycast = () => {};
  const tint = new T.Color();
  return (seat: GlandCell | undefined, phase: number) => {
    trail.visible = !!seat;
    if (!seat) return;
    tint.setHex(seat.kind === "chief" ? 0xbb87ff : 0xffa52d);
    mat.emissive.copy(tint).multiplyScalar(0.32);
    const start = (0.785 * (seat.y + 43)) / 85;
    for (let i = 0, k = 0; i <= g.rows; i++) {
      const q = i / g.rows,
        u = start + (1 - start) * q;
      const { x, y, z, turn, pulse } = current(u, seat.side, phase);
      const join = smooth(0, 0.082, u - start);
      const ripples = sin(32 * u - 6 * pi * phase);
      const cx = seat.x + (x - seat.x + 0.66 * ripples) * join;
      const cz = seat.z + (z - seat.z + 0.74 * cos(32 * u - 6 * pi * phase)) * join;
      const width = (1.03 + 1.18 * pulse + 0.21 * ripples) * (1 - smooth(0.79, 1, q));
      for (let j = 0; j <= g.columns; j++, k++) {
        const theta = (2 * pi * j) / g.columns;
        const r = width * (1 + 0.13 * sin(3 * theta + 44 * u - 4 * pi * phase));
        const across = r * cos(theta);
        g.points.setXYZ(k, cx + (1 - turn) * across, y + turn * across * 0.48, cz + r * sin(theta));
        const shine = 0.31 + 1.55 * pulse + 0.19 * ripples;
        g.color.setXYZ(k, shine * tint.r, shine * tint.g, shine * tint.b);
      }
    }
    g.finish();
  };
}

// Colored secretion cues are drawn separately and can still be picked.
export function glandJuice(s: ReturnType<typeof diorama>) {
  const fluid = tissue(0xffebc1, "fluid", 0.1, 0.42, 0.048);
  fluid.transparent = true;
  fluid.depthWrite = false;
  fluid.opacity = 0.55;
  const shade = fluid.onBeforeCompile;
  fluid.customProgramCacheKey = () => "gastric-lip";
  fluid.onBeforeCompile = (shader, renderer) => {
    shade.call(fluid, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
    float rim=1.-abs(dot(normal,normalize(vViewPosition)));
    float glare=pow(max(0.,dot(normal,normalize(vec3(-.24,.55,.84)))),24.);
    float flow=smoothstep(.03,.22,surfaceUV.x)*(1.-smoothstep(.92,1.,surfaceUV.x));
    diffuseColor.a*=flow*(.24+.5*rim+.32*glare);
    outgoingLight=outgoingLight*.6+vec3(1.,.91,.67)*(.16+.58*rim+glare+smoothstep(.51,.96,medium)*.31);
    #include <opaque_fragment>
  `,
    );
  };
  const limbs = [-1, 1].map((side) => {
    const g = sheet(72, 16);
    const film = s.add("pit", new T.Mesh(g.g, fluid));
    film.raycast = () => {};
    film.renderOrder = 1;
    film.userData.confluence = true;
    return { g, side, film };
  });
  return (time: number, pit: number) => {
    const phase = releaseAt(pit, time / squeezeSeconds);
    for (const { g, side, film } of limbs) {
      film.userData.release = phase;
      for (let i = 0; i <= g.rows; i++) {
        const u = i / g.rows;
        const { t, pulse, x, y, z, a, turn } = current(u, side, phase);
        for (let j = 0; j <= g.columns; j++) {
          const k = i * (g.columns + 1) + j;
          const angle = (2 * pi * j) / g.columns;
          const swirl =
            sin(9 * y * 0.09 + 3 * angle - 4 * pi * phase) + 0.36 * sin(7 * angle + 11 * t + 6 * pi * phase);
          const r = (2.52 + 0.68 * a + 1.65 * pulse) * (1 + 0.089 * swirl);
          const across = r * Math.cos(angle);

          g.points.setXYZ(k, x + (1 - turn) * across, y + turn * across * 0.48, z + 1.04 * r * sin(angle));
          const b = 0.39 + 0.14 * swirl + 1.32 * pulse;
          g.color.setXYZ(k, b, b, b);
        }
      }
      g.finish();
      g.color.needsUpdate = true;
    }
  };
}

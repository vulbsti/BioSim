import * as T from "three";
import { cos, sin, pi, bump, v3, smooth, sheet, tissue, type diorama } from "./tissue";
import { releaseAt, pitSites } from "./gastricPits";
import { squeezeSeconds } from "./gastricTiming";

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
// Colored secretion cues are drawn separately and can still be picked.
export function glandJuice(s: ReturnType<typeof diorama>, center: (y: number, side: number) => number) {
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
    const crest = 0.78 + 1.55 * phase;
    for (const { g, side, film } of limbs) {
      film.userData.release = phase;
      for (let i = 0; i <= g.rows; i++) {
        const u = i / g.rows;
        const t = Math.min(u / 0.785, 1);
        const pulse = bump((u - crest) / 0.16) + bump((u - crest + 1.55) / 0.16);
        const out = Math.max(0, (u - 0.785) / 0.215);
        const y = -43 + 85 * t + 4.3 * smooth(0, 0.5, out) - 1.1 * out;
        const a = smooth(1, 18, y);
        const x = (1 - a) * center(y, side) + a * (1 + side * (2.15 + 26 * out ** 1.51));
        for (let j = 0; j <= g.columns; j++) {
          const k = i * (g.columns + 1) + j;
          const angle = (2 * pi * j) / g.columns;
          const swirl =
            sin(9 * y * 0.09 + 3 * angle - 4 * pi * phase) + 0.36 * sin(7 * angle + 11 * t + 6 * pi * phase);
          const r = (2.52 + 0.68 * a + 1.65 * pulse) * (1 + 0.089 * swirl);
          const across = r * Math.cos(angle);
          const turn = smooth(0.74, 0.85, u);
          const z = 4 + 2.2 * a + 1.04 * r * sin(angle) + 0.47 * cos(14 * t + 2 * pi * phase);
          g.points.setXYZ(
            k,
            x + (1 - turn) * across + 0.46 * sin(17 * u - 2 * pi * phase + side),
            y + turn * across * 0.48,
            z,
          );
          const b = 0.39 + 0.14 * swirl + 1.32 * pulse;
          g.color.setXYZ(k, b, b, b);
        }
      }
      g.finish();
      g.color.needsUpdate = true;
    }
  };
}

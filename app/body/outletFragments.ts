import * as T from "three";
import { mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { crumbFinish } from "./softCrumb";
import { sin, cos, smooth, noise, pi, type diorama } from "./tissue";

// Use one pair of fragments in the cut face and at the bend. Only their
// local fit to the illustrated wall differs between these two views.
export function returningAt(phase: number) {
  const approach = smooth(0.11, 0.75, phase) * (1 - smooth(0.76, 0.996, phase));
  const rebound = sin(pi * smooth(0.75, 1, phase));
  return { approach, rebound, distance: -22 + 13 * approach };
}
export function rollCoarse(
  coarse: T.Mesh,
  { approach, rebound }: ReturnType<typeof returningAt>,
  size: number,
) {
  coarse.rotation.set(
    -0.76 + 0.9 * approach + 1.55 * rebound,
    0.1 + 0.8 * approach,
    0.48 + 0.75 * approach - 1.42 * rebound,
  );
  coarse.scale.set(size * (1.29 - 0.22 * approach), size * (0.95 + 0.12 * approach), size * 0.81);
}
// Keep the porous pale fracture face and the folded brown crust distinct
// even as the larger fragment rolls over in the returning current.
export function morsel(scene: ReturnType<typeof diorama>, name: "coarse" | "flake") {
  const { g, paint } = morselShape(name === "coarse");
  return scene.add(name, new T.Mesh(g, paint));
}

// The largest open pockets change the silhouette and shadow the pale
// interior. Smaller broken cell walls stay attached in material space.
function tornSurface(g: T.BufferGeometry, paint: T.MeshStandardMaterial, large: boolean) {
  const p = g.getAttribute("position"),
    colors = g.getAttribute("color");
  const shell = new T.BufferAttribute(new Float32Array(p.count * 2), 2);
  const flesh = new T.Color(large ? 0xffdfae : 0xffedc8),
    crust = new T.Color(0x7f280a);
  const c = new T.Color();
  const pockets = Array.from({ length: large ? 115 : 78 }, (_, i) => {
    const v = Math.floor(noise(i + 32) * p.count);
    return {
      x: p.getX(v),
      y: p.getY(v),
      z: p.getZ(v),
      r: (0.042 + 0.103 * noise(302 + i) ** 2) * (large ? 1 : 0.78),
    };
  });
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const warp = sin(9 * x - 7 * z) * cos(12 * y + 8 * x) + 0.36 * cos(24 * z + 6 * y);
    // The flake is on the back, upper side of the rolling piece when
    // joined. As the piece turns, the paler torn face comes into view.
    const cut = large
      ? smooth(-0.16, 0.54, 0.84 * y - 0.34 * z - 0.26 * x + 0.126 * warp)
      : 0.49 + 0.51 * smooth(-0.08, 0.33, y + 0.48 * z + 0.116 * warp);
    const toasted = large
      ? smooth(0.18, 0.57, -y + 0.21 * x + 0.064 * warp)
      : 0.61 * smooth(0.27, 0.47, -y - 0.083 * x);
    let pocket = 0;
    for (const a of pockets) {
      const d = ((a.x - x) ** 2 + 1.46 * (a.y - y) ** 2 + (a.z - z) ** 2) / (a.r * a.r);
      if (d < 1) pocket = Math.max(pocket, (1 - d) ** 1.2);
    }
    const cell = sin(18 * x - 7 * y + 1.4 * sin(8 * z)) * cos(19 * y - 12 * z + 1.2 * warp);
    const dent = (0.133 * pocket + 0.033 * cell + 0.025 * warp) * (0.36 + 0.64 * cut);
    p.setXYZ(i, x * (1 - dent), y * (1 - 1.2 * dent), z * (1 - dent));
    c.setHex(large ? 0xc47232 : 0xffcf82)
      .lerp(crust, toasted)
      .lerp(flesh, cut);
    c.multiplyScalar((0.99 + 0.132 * cell + 0.088 * warp) * (1 - 0.47 * pocket));
    colors.setXYZ(i, c.r, c.g, c.b);
    shell.setXY(i, cut, pocket);
  }
  g.setAttribute("crustFace", shell);
  const finish = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "torn-food";
  paint.onBeforeCompile = function (sh, r) {
    finish.call(paint, sh, r);
    sh.vertexShader =
      "attribute vec2 crustFace; varying vec2 torn;\n" +
      sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n torn=crustFace;");
    sh.fragmentShader =
      "varying vec2 torn;\n" +
      sh.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
     // Fold the cellular pattern with the grain. Broken pore rims catch
     // light above a darker, wet base as the piece tumbles.
     vec3 flour=q*vec3(2.86,3.61,2.93);
     vec3 grainAt=flour+vec3(.55*fissure,.66*pores,.5*fleck);
     float cell=tissueField(grainAt+.23*medium);
     float granule=tissueField(grainAt*2.13+.41*cell);
     float pore=.57*cell+.28*granule+.15*speck+.095*torn.y;
     float pit=smoothstep(.597,.739,pore);
     float lip=smoothstep(.49,.579,pore)*(1.-smoothstep(.58,.655,pore));
     float roughBread=.60+.40*torn.x;
     float cavity=max(pit,.74*torn.y);
     vec3 crumb=diffuseColor.rgb;
     crumb=mix(crumb,crumb*vec3(1.25,1.53,1.97)+vec3(.19,.157,.087),.93*torn.x);
     diffuseColor.rgb=crumb*(.765+.338*granule+.28*lip*roughBread)*(1.-.68*cavity);
     bumpHeight=.27*bumpHeight+roughBread*(.16*lip-.52*pit+.21*granule+.09*speck);
     #include <roughnessmap_fragment>
     roughnessFactor=mix(.462,.735,.73*torn.x+.27*pit);
   `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
     outgoingLight=(outgoingLight+vec3(.09,.058,.021)*torn.x)*(1.-.24*cavity);
outgoingLight/=1.+.65*max(0.,max(outgoingLight.r,outgoingLight.g)-.66);
     #include <opaque_fragment>
   `,
        );
  };
}

export function morselShape(large: boolean, detail = large ? 39 : 28) {
  const raw = new T.IcosahedronGeometry(1, detail);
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
  const { paint, age } = crumbFinish();
  if (detail > 3) tornSurface(g, paint, large);
  g.computeVertexNormals();
  paint.vertexColors = true;
  age.value = large ? 0.62 : 0.19;
  // Retain the dark crust on the rolling piece even when the wet face
  // points into the light. The thinnest side of the flake stays pale.
  if (large) paint.color.setHex(0xd39460);
  else paint.emissive.setHex(0xaf7b32);
  return { g, paint, age };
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

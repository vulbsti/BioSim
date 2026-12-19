import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { eveningAt } from "../simulation/evening";
import { contains } from "./neurohypophysis";
import { scatter, smallBall, disc, type Section } from "./cells";
import { noise, sin, cos, v3, sat, pi, tissue, sheet } from "./tissue";

// The capillary follows the long axis of the atlas cut. The lobules,
// branching nerve, cells, vascular septa and red cells are illustrated,
// enlarged independently. They do not imply a cell or vessel count.
export const channelY = (x: number) => 0.39 + x * 0.43 + 0.21 * sin(x * 2.44 + 0.22) + 0.13 * cos(x * 1.16);
export function pinealBed(d: Section, loop: T.Vector2[], plane: T.Plane) {
  const parts: T.Mesh[] = [];
  function cut<TM extends T.Mesh>(mesh: TM) {
    (mesh.material as T.Material).clippingPlanes = [plane];
    parts.push(mesh);
    return mesh;
  }
  function bundle(id: string, mat: T.Material, gs: T.BufferGeometry[]) {
    const g = mergeGeometries(gs);
    gs.forEach((g) => g.dispose());
    return cut(d.add(id, new T.Mesh(g, mat)));
  }
  const field = (i: number) => noise(i * 37.1 + 184);
  const tube = (nodes: T.Vector3[], r: number, steps = 32) =>
    new T.TubeGeometry(new T.CatmullRomCurve3(nodes), steps, r, 9);
  const tissueColour = tissue(0xb95f56, "fluid", 0.45, 2.4, 0.0013);
  const dark = tissue(0x8c4252, "vessel", 0.48, 2.5, 0.0015);
  const body = new T.SphereGeometry(1, 14, 11);
  const pos = body.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i),
      r = 1 + 0.11 * sin(3 * x + 2 * y) + 0.075 * sin(-x + 4 * y + 1.3 * z);
    pos.setXYZ(i, x * r, y * r, z * (0.93 + 0.06 * cos(8 * x + 2 * y)));
  }
  body.computeVertexNormals();
  const soma = scatter(d, "cells", body, tissueColour, 1260);
  const nucleus = scatter(d, "cells", smallBall(), dark, 1260);
  const astrocytes = scatter(d, "stroma", smallBall(), tissue(0x562640, "fluid", 0.39, 2.6, 0.0014), 220);
  const terminal = tissue(0xe4ad70, "fluid", 0.34, 2.8, 0.002);
  const tips = scatter(d, "ending", smallBall(), terminal, 140);
  const endothelium = scatter(d, "vessel", smallBall(), tissue(0x8e2a43, "vessel", 0.38, 3.8, 0.002), 80);
  const glia = tissue(0xe2a287, "vessel", 0.44, 13.9, 0.004);
  const nerve = tissue(0xbf8f54, "vessel", 0.34, 23, 0.0024);

  const vessel = tissue(0xa5313d, "vessel", 0.34, 19.1, 0.0024);
  const septa: T.BufferGeometry[] = [],
    fibres: T.BufferGeometry[] = [],
    loops: T.BufferGeometry[] = [],
    extensions: T.BufferGeometry[] = [];
  const sleeve = (x: number, y: number, r: number) =>
    contains(loop, x, y - r) &&
    contains(loop, x, y + r) &&
    contains(loop, x + r, y) &&
    contains(loop, x - r, y);
  const divider = (j: number, y: number) => 1.57 * j - 0.87 + 0.123 * sin(4 * y + 1.15 * j) - 0.267 * y;
  // Branching connective partitions, winding vessels, and a sympathetic
  // axon with beaded endings alongside the cells in each lobule.
  for (let j = -4; j <= 4; j++) {
    const strand: T.Vector3[] = [];
    for (let q = 0; q <= 115; q++) {
      const y = -3.8 + q * 0.067,
        x = divider(j, y);
      if (sleeve(x, y, 0.09))
        strand.push(v3(x, y, 0.032 - 0.168 * (1 - sat((Math.abs(y - channelY(x)) - 0.255) * 5))));
    }
    if (strand.length < 4) continue;
    septa.push(tube(strand, 0.082, 74));
    loops.push(
      tube(
        strand.map(({ x, y, z }) => v3(x + 0.032 * sin(8 * y), y, z + 0.045)),
        0.028,
        74,
      ),
    );
    for (const side of [-1, 1]) {
      const p = strand.filter((v) => side * (v.y - channelY(v.x)) > 0.35);
      if (p.length < 6) continue;
      if (side < 0) p.reverse();
      const arc = p.map(({ x, y }) => v3(x + 0.045 * sin(5 * y + j), y, 0.144));
      fibres.push(tube(arc, 0.033));
      for (let k = 2; k < arc.length; k += 8) {
        const src = arc[k],
          s = k % 16 === 2 ? 1 : -1,
          a = src.x,
          b = src.y;
        const end = v3(a + s * (0.43 + 0.28 * field(k + j * 49)), b + side * 0.17, 0.19);
        if (!sleeve(end.x, end.y, 0.15) || Math.abs(end.y - channelY(end.x)) < 0.37) continue;
        const branch = [
          src,
          v3(a + s * 0.142, b + side * 0.04, 0.207),
          v3(a + s * 0.254, b + side * 0.19, 0.217),
          end,
        ];
        fibres.push(tube(branch, 0.021, 18));
        tips.put(end.x, end.y, 0.203, 0.093, 0.06, 0.051, 0.24 * s * side);
        if (k + 5 < p.length) tips.put(src.x, src.y, 0.145, 0.055, 0.1, 0.056, 0.23);
      }
    }
  }
  const arc = loop.map((p) => v3(p.x, p.y, 0.017));
  septa.push(new T.TubeGeometry(new T.CatmullRomCurve3(arc, true), 256, 0.041, 10, true));
  bundle("stroma", glia, septa);
  bundle("vessel", vessel, loops);
  bundle("ending", nerve, fibres);
  let n = 0;
  for (let j = -19; j <= 19; j++) {
    for (let k = -26; k <= 26; k++) {
      const i = (j + 19) * 53 + k + 26;
      const x = 0.239 * k + 0.12 * (j & 1) + 0.068 * (field(i) - 0.5),
        y = 0.214 * j + 0.07 * (field(5513 + i) - 0.5);
      const gap = Math.abs(y - channelY(x));
      if (!sleeve(x, y, 0.14) || gap < 0.318) continue;
      const l = Math.round((x + 0.87 + 0.267 * y) / 1.57);
      if (Math.abs(x - divider(l, y)) < 0.151) continue;
      const r = 0.122 + 0.047 * field(i + 82),
        a = pi * field(i + 234),
        z = 0.042 + 0.067 * field(i + 4021);
      if (field(i + 224) > 0.934) {
        astrocytes.put(x, y, z, r * 0.65, r * 0.99, r * 0.74, a);
        continue;
      }
      soma.put(x, y, z, r * 1.04, r * (0.78 + 0.27 * field(i + 235)), r * 0.735, a);
      nucleus.put(
        x + 0.043 * cos(a * 4),
        y + 0.035 * sin(a * 4),
        z + r * (0.51 + 0.19 * field(i + 373)),
        r * 0.535,
        r * 0.424,
        r * 0.297,
        a,
      );
      if (gap < 0.615 && n++ % 2 === 0) {
        const s = Math.sign(y - channelY(x)),
          ex = x + 0.087 * s,
          ey = channelY(ex) + 0.242 * s;
        extensions.push(
          tube([v3(x, y, z), v3(x + 0.042 * s, (y + ey) * 0.5, 0.137), v3(ex, ey, 0.141)], 0.034, 10),
        );
      }
    }
  }
  bundle("cells", tissueColour, extensions);
  for (const set of [soma, nucleus, astrocytes, tips]) {
    set.end();
    cut(set.mesh);
  }
  // Open blood space. The halo on the two wet edges is a concentration
  // cue for rapid diffusion. Melatonin is not packed in secretory granules.
  const plasma = tissue(0x760e29, "fluid", 0.28, 14, 0.001);
  const channel = sheet(148, 26);
  const rim: T.BufferGeometry[] = [];
  const line = (u: number) => -5.33 + 10.56 * u;
  const width = (x: number) => 0.201 + 0.015 * cos(7 * x) + 0.007 * cos(12 * x);
  const delivery = { value: 0 },
    level = { value: 0 },
    time = { value: 0 };
  const original = plasma.onBeforeCompile;
  plasma.customProgramCacheKey = () => "pineal-capillary";
  plasma.onBeforeCompile = (shader, renderer) => {
    original.call(plasma, shader, renderer);
    Object.assign(shader.uniforms, { delivery, level, time });
    shader.fragmentShader =
      "uniform float delivery,level,time;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
     float edge=abs(surfaceUV.y-.5)*2.;
     float local=.73+.27*sin(surfaceUV.x*84.-time*74.);
     vec3 violet=vec3(.245,.065,.78);
     float rim=smoothstep(.42,.97,edge);
     outgoingLight+=level*violet*(.37+.4*medium)*(.8+.2*local);
     outgoingLight+=mix(violet,vec3(1.,.5,.08),rim)*delivery*rim*local*1.9;
     #include <opaque_fragment>`,
      );
  };
  for (let i = 0; i <= channel.rows; i++) {
    const x = line(i / channel.rows);
    for (let j = 0; j <= channel.columns; j++) {
      const f = (2 * j) / channel.columns - 1;
      channel.points.setXYZ(
        i * (channel.columns + 1) + j,
        x,
        channelY(x) + width(x) * f,
        0.049 + 0.099 * f * f,
      );
    }
  }
  channel.finish();
  cut(d.add("vessel", new T.Mesh(channel.g, plasma)));
  for (const side of [-1, 1]) {
    const points = Array.from({ length: 112 }, (_, i) => {
      const x = line(i / 111);
      return v3(x, channelY(x) + width(x) * side, 0.145);
    });
    rim.push(tube(points, 0.041, 144));
    for (let j = 1; j <= 29; j++) {
      const x = line((j - 0.34 * field(j * side)) / 30);
      const a = Math.atan((channelY(x + 0.01) - channelY(x)) / 0.01);
      endothelium.put(x, channelY(x) + width(x) * side, 0.161, 0.116, 0.029, 0.026, a);
    }
  }
  endothelium.end();
  cut(endothelium.mesh);
  bundle("vessel", vessel, rim);
  const count = 46;
  const red = scatter(d, "vessel", disc(), tissue(0xc91c29, "fluid", 0.32, 1.7, 0.00032), count);
  cut(red.mesh);
  return {
    parts,
    update(v: ReturnType<typeof eveningAt>, t: number, visible: boolean) {
      for (const obj of parts) obj.visible = visible;
      if (!visible) return;
      nerve.emissive.setRGB(0.87, 0.44, 0.057).multiplyScalar(v.relay);
      terminal.emissive.setRGB(1, 0.61, 0.165).multiplyScalar(v.relay * 1.43);
      tissueColour.emissive.setRGB(0.44, 0.169, 0.007).multiplyScalar(v.release * 0.7);
      dark.emissive.setRGB(0.092, 0.006, 0.011).multiplyScalar(v.release);
      vessel.emissive.setRGB(0.121, 0.018, 0.485).multiplyScalar(v.blood);
      delivery.value = v.release;
      level.value = v.blood;
      time.value = t;
      for (let i = 0; i < count; i++) {
        const u = (1 + t * 3.13 + (i + 0.28 * field(i + 971)) / count) % 1;
        const x = line(1 - u),
          y = channelY(x) + 0.048 * sin(6 * x + i * 3.12),
          a = Math.atan((channelY(x + 0.01) - channelY(x)) / 0.01);
        const r = 0.101 * sat(110 * Math.min(u, 1 - u)) * (0.88 + 0.22 * field(i + 251));
        red.put(
          x,
          y,
          0.153 + 0.023 * cos(i + 5 * u),
          r,
          r,
          r * 0.95,
          a,
          pi / 2 + 1.17 * sin(i + 11 * u),
          0.29 * cos(i - 14 * u),
        );
      }
      red.end();
    },
  };
}

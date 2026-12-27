import * as T from "three";
import { type Section, scatter, smallBall, spot } from "./cells";
import { arch, inside, half, cellX, face, floor } from "./ductWall";
import { noise, sheet, tissue, v3, pi, sin, cos, smooth } from "./tissue";
import { aqp2Sites, type waterState } from "./water";

type Water = ReturnType<typeof waterState>;
// Keep a fluid column in the duct. Vary the speed and width of the
// highlighted core using the same outflow as the nephron.
export function lumen(scene: Section, plane: T.Plane) {
  const section = sheet(149, 57);
  for (let i = 0; i <= section.rows; i++)
    for (let j = 0; j <= section.columns; j++) {
      const u = i / section.rows,
        t = (2 * j) / section.columns - 1;
      const x = half * (2 * u - 1);
      const k = i * (section.columns + 1) + j;
      section.points.setXYZ(k, x, arch(x) + t * inside(x), 0.026 - 0.6 * (1 - t * t));
    }
  section.finish();
  const water = tissue(0xf2ae42, "fluid", 0.19, 1.4, 0.05);
  water.clippingPlanes = [plane];
  const base = water.onBeforeCompile;
  const clock = { value: 0 },
    rate = { value: 0 };
  water.customProgramCacheKey = () => "collecting-lumen";
  water.onBeforeCompile = function (shader, renderer) {
    base.call(this, shader, renderer);
    Object.assign(shader.uniforms, { streamTime: clock, drain: rate });
    shader.fragmentShader =
      "uniform float streamTime,drain;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
    #include <emissivemap_fragment>
    float u=surfaceUV.x,r=surfaceUV.y*2.-1.;
    float warp=.044*sin(26.*u+8.*r-1.7*streamTime)+.028*cos(17.*r+9.*u);
    float v=r+warp;
    float width=(.21+.74*drain)*(1.08-u*.16*(1.-drain));
    float core=1.-smoothstep(width-.08,width+.1,abs(v));
    float x=29.*u-streamTime+1.48*sin(6.*r+.4*streamTime)+1.31*cos(9.*v+12.*u-.7*streamTime)+2.3*v*v;
    float w=.5+.5*sin(x+3.*sin(7.*r+.6*x)+.52*cos(68.*r+2.3*x));
    float line=.5+.5*sin(85.*r+11.*warp+x+.95*cos(x+30.*r));
    float glint=pow(w,6.)*pow(line,2.);
    diffuseColor.rgb=mix(vec3(.119,.039,.016),diffuseColor.rgb,.06+core*(.48+.37*w));
    totalEmissiveRadiance+=vec3(1.,.765,.32)*core*(.13+.46*glint);
    totalEmissiveRadiance+=.027*vec3(1.,.85,.69)*line*(1.-core);
  `,
      );
  };
  const mesh = scene.add("lumen", new T.Mesh(section.g, water));
  return {
    mesh,
    update(dt: number, s: Water, elapsed?: number) {
      clock.value =
        ((elapsed === undefined ? clock.value : 0) + (elapsed ?? dt) * (1.45 + 12 * s.outflow)) % 16000;
      rate.value = s.outflow;
    },
  };
}

export const gateSites = aqp2Sites.map(({ id, i, cell, across, threshold }) => {
  const x = cellX(cell) + 1.37 * (across - 1.5) + 0.17 * cos(i * 4.1);
  const out = x + 0.62 * sin(i * 2.1);
  const offset = across < 2 ? -1 : 1;
  const side = cellX(cell) + offset * (1.71 + 0.23 * (i % 3));
  const here = face(x, -1, 0),
    exit = face(out, -1, 1);
  const path = new T.CatmullRomCurve3([
    v3(x - 0.57, here + 1.58, 0.52),
    v3(x, here, 0.68),
    v3(x + 0.24 * sin(i), here - 1.18, 0.9),
    v3(side, face(side, -1, 0.49), 1.02),
    v3(side + 0.2 * cos(i), face(side, -1, 0.73), 1.12),
    v3(out, exit, 1.04),
    v3(out + 0.42, exit - 0.98, 0.78),
    v3(out + 0.73, floor(out + 0.73) + 0.53, 0.41),
  ]);
  return { id, x, here, out, exit, path, threshold };
});
// Visualize diffuse movement through the cell with a soft wash.
// The width flares on either side of the small membrane crossings.
function wash(path: T.CatmullRomCurve3, seed: number) {
  const g = new T.TubeGeometry(path, 52, 1, 13);
  const p = g.getAttribute("position"),
    uv = g.getAttribute("uv");
  for (let i = 0; i < p.count; i++) {
    const v = uv.getX(i);
    const focus = (u: number) => Math.exp(-(((v - u) * 14) ** 2));
    const w = 0.51 + 0.103 * sin(27 * v + seed) - 0.265 * (focus(0.12) + focus(0.755));
    const a = path.getPointAt(v);
    const q = v3().fromBufferAttribute(p, i).sub(a).multiplyScalar(w).add(a);
    p.setXYZ(i, q.x, q.y, q.z + 0.16);
    uv.setY(i, uv.getY(i) + 2 * noise(seed));
  }
  return g;
}
function flux() {
  const t = { value: 0 };
  const paint = new T.MeshBasicMaterial({ color: 0x61e2ff, transparent: true, depthWrite: false });
  paint.customProgramCacheKey = () => "fluid-wash";
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.waterTime = t;
    shader.vertexShader =
      "varying vec2 loc; varying vec3 viewNormal;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n loc=uv; viewNormal=normalMatrix*normal;",
      );
    shader.fragmentShader =
      "varying vec2 loc; varying vec3 viewNormal; uniform float waterTime;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
    float u=loc.x,v=loc.y;
    float a=6.2831853*(u*1.67-waterTime+floor(.5*v)*.71);
    float k=.5+.5*cos(a+.48*sin(56.*v+1.5*a)+.39*cos(41.*v-a));
    float ridge=pow(.5+.5*sin(38.*v+sin(a)+2.1*a),3.);
    float w=abs(normalize(viewNormal).z);
    float mask=smoothstep(0.,.115,u)*smoothstep(0.,.184,1.-u);
    diffuseColor.rgb=mix(vec3(.003,.28,.48),vec3(.36,.93,1.),k*ridge);
    diffuseColor.a*=mask*pow(w,2.3)*(.1+.87*k*k)*(.64+.36*ridge);
  `,
      );
  };
  return { paint, t };
}
export function uptakePaths(scene: Section, plane: T.Plane) {
  const parts: T.Mesh[] = [];
  function crop(m: T.MeshStandardMaterial) {
    m.clippingPlanes = [plane];
    return m;
  }
  const n = gateSites.length;
  const apical = scatter(
    scene,
    "gate",
    new T.TorusGeometry(0.35, 0.119, 7, 17),
    crop(spot(0x4cd8f1, 0.41)),
    n,
  );
  const apicalCore = scatter(
    scene,
    "gate",
    new T.TorusGeometry(0.197, 0.07, 7, 14),
    crop(spot(0x137683, 0.1)),
    n,
  );
  const reserve = scatter(
    scene,
    "gate",
    new T.SphereGeometry(1, 16, 10),
    crop(tissue(0x6b929b, "fluid", 0.17, 3)),
    n,
  );
  const exit = scatter(scene, "exit", new T.TorusGeometry(0.26, 0.113, 7, 14), crop(spot(0x49b5b0, 0.16)), n);
  const stream = flux();
  stream.paint.clippingPlanes = [plane];
  const channels = gateSites.map(({ path, out, exit: y }, i) => {
    exit.put(out, y, 1.06, 1, 0.72, 0.73, 0, -0.48);
    return scene.add("return", new T.Mesh(wash(path, i), stream.paint));
  });
  exit.end();
  // Instancing compresses the inactive and surface sets separately. Keep
  // a per-frame map to the same anatomical site as membership changes.
  const surface: number[] = [],
    internal: number[] = [];
  const selected = flux();
  selected.paint.clippingPlanes = [plane];
  const current = scene.add("marked", new T.Mesh(channels[0].geometry, selected.paint));
  const rim = scene.add(
    "marked",
    new T.Mesh(new T.TorusGeometry(0.436, 0.094, 12, 34), crop(spot(0x71efff, 0.9))),
  );
  const store = scene.add(
    "marked",
    new T.Mesh(new T.SphereGeometry(0.65, 29, 18), crop(tissue(0x3872a4, "fluid", 0.24, 7, 0.028))),
  );
  const ports = scatter(
    scene,
    "marked",
    new T.TorusGeometry(0.098, 0.04, 9, 13),
    crop(spot(0xb3f7ff, 0.62)),
    4,
  );
  const leaving = scene.add(
    "marked",
    new T.Mesh(new T.TorusGeometry(0.323, 0.097, 10, 26), crop(spot(0x54ead9, 0.68))),
  );
  const markers = [current, rim, store, ports.mesh, leaving];
  parts.push(apical.mesh, apicalCore.mesh, reserve.mesh, exit.mesh, ...channels, ...markers);
  let time = 0,
    chosen = -1;
  return {
    parts,
    markers,
    leaving,
    pick(o: T.Object3D, instance = 0) {
      if (markers.some((m) => m === o)) return gateSites[chosen]?.id;
      const index =
        o === reserve.mesh
          ? internal[instance]
          : o === apical.mesh || o === apicalCore.mesh
            ? surface[instance]
            : channels.findIndex((c) => c === o);
      return gateSites[index]?.id;
    },
    update(dt: number, s: Water, selectedIndex = -1, elapsed?: number) {
      time = (elapsed === undefined ? time : 0) + (elapsed ?? dt) * (0.49 + 0.43 * s.surface);
      stream.t.value = selected.t.value = time;
      chosen = selectedIndex;
      surface.length = internal.length = 0;
      for (const m of markers) m.visible = false;
      for (const [i, gate] of gateSites.entries()) {
        const { x, here, threshold } = gate;
        const active = threshold < s.surface;
        // The reserve sac approaches the wall before this opening appears.
        const offset = active
          ? 0
          : (0.72 + 0.73 * noise(i * 3) + 0.084 * cos(3.5 * time + i)) *
            (1 - 0.73 * smooth(threshold - 0.105, threshold, s.surface));
        channels[i].visible = active;
        if (active) {
          surface.push(i);
          apical.put(x, here, 0.83, 1, 0.78, 0.8, 0.09 * cos(i), 0.57);
          apicalCore.put(x, here, 0.836, 1, 0.78, 0.8, 0.09 * cos(i), 0.57);
        } else {
          internal.push(i);
          reserve.put(x, here - offset, 0.934, 0.29, 0.255, 0.27);
        }
        if (i !== chosen) continue;
        store.visible = !active;
        store.position.set(x, here - offset, 1.07);
        rim.visible = ports.mesh.visible = true;
        rim.position.set(x, here - offset, active ? 1.06 : 1.68);
        rim.scale.setScalar(active ? 1 : 0.78);
        rim.rotation.set(active ? 0.57 : 0.14, 0, 0.09 * cos(i));
        for (let j = 0; j < 4; j++) {
          const a = ((j + 0.5) * pi) / 2;
          ports.put(
            x + 0.225 * cos(a),
            here - offset + 0.19 * sin(a),
            active ? 1.11 + 0.1 * sin(a) : 1.76,
            1,
            0.93,
            1,
            0,
            active ? 0.57 : 0.14,
          );
        }
        current.geometry = channels[i].geometry;
        current.visible = leaving.visible = active;
        leaving.position.set(gate.out, gate.exit, 1.19);
        leaving.rotation.x = -0.48;
      }
      for (const group of [apical, apicalCore, reserve, ports]) group.end();
    },
  };
}

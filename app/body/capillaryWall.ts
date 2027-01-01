import * as T from "three";
import { joinFeeders } from "./villusJunctions";
import { joinVenule, widen, type Tributary } from "./villusDrain";
import type { Section } from "./cells";
import { v3, bump, sin, cos, pi, sheet, tissue } from "./tissue";

// Fenestrae are small windows in flattened endothelium. Show one
// enlarged, open pore facing the absorbing cell. This is a fixed piece
// of the wall, independent of the sample or the direction of playback.
export function capillaryWall(
  scene: Section,
  tube: T.Mesh<T.TubeGeometry>,
  entry: { u: number; p: T.Vector3; vessel: T.Vector3 },
  feeders: T.TubeGeometry[],
) {
  const patch = capillarySleeve(scene, { ...tube.geometry.parameters, feeders }, entry);
  return {
    ...patch,
    show(active: boolean) {
      tube.visible = !active;
      patch.show(active);
    },
  };
}

export function capillarySleeve(
  scene: Section,
  { path, radius, feeders }: { path: T.Curve<T.Vector3>; radius: number; feeders?: T.TubeGeometry[] },
  entry: { u: number; p: T.Vector3; vessel: T.Vector3 },
  parent?: T.Group,
) {
  const collect = !!feeders;
  const axis = path.getTangentAt(entry.u);
  const radial = entry.p.clone().sub(entry.vessel);
  const along = path.getLength(),
    at = entry.u * along + radial.dot(axis);
  const face = radial.projectOnPlane(axis).normalize();
  const side = v3().crossVectors(face, axis);
  const rotation = new T.Quaternion(),
    n = v3(),
    p = v3();
  let tributary: Tributary | undefined;
  const outer = 2.08;
  function surface(x: number, y: number, r = 0) {
    const u = T.MathUtils.clamp((at + y) / along, 0, 1);
    rotation.setFromUnitVectors(axis, path.getTangentAt(u));
    n.copy(face)
      .multiplyScalar(cos(x / radius))
      .addScaledVector(side, sin(x / radius))
      .applyQuaternion(rotation);
    return path.getPointAt(u, p).addScaledVector(n, radius * (collect ? widen(u) : 1) + r);
  }
  const wall = tissue(0x9c364e, "vessel", 0.37, parent ? 1.23 : 1.7, parent ? 0.022 : 0.09);
  wall.vertexColors = true;
  wall.opacity = 0.287;
  wall.transparent = true;
  wall.depthWrite = false;
  const edge = tissue(0xfe9c7d, "vessel", 0.26, parent ? 1.2 : 2.4, parent ? 0.015 : 0.06);
  edge.vertexColors = true;
  edge.transparent = true;
  edge.depthWrite = false;
  edge.opacity = 0.93;

  // The highlighted opening faces the absorbing cell. The thinner
  // membrane on either side carries smaller, screened openings. Bend
  // the cut edges and the protein strands on the very same cylinder.
  const frames: number[] = [],
    tones: number[] = [],
    cells: number[] = [];
  const col = (j: number) => {
    const k = (j - 64) / 32;
    return Math.abs(k) <= 1
      ? outer * sin((k * pi) / 2)
      : Math.sign(k) * (outer + (Math.abs(k) - 1) * (pi * radius - outer));
  };
  const windows = [
    [34, 50],
    [57, 66],
    [72, 84],
  ].map(([first, last]) => ({
    first,
    last,
    x: (col(first) + col(last)) / 2,
    r: (col(last) - col(first)) / 2,
  }));
  const span = (x: number, sign: number) => 3.5 + 0.35 * sin(1.75 * x + sign) + 0.19 * sin(x - sign);
  const slots: { center: T.Vector3; plane: T.Plane; extent: number }[] = [];
  function screen(cx: number, size: number, sign: number) {
    const center = surface(cx, sign * span(cx, sign)).clone();
    slots.push({
      center,
      plane: new T.Plane().setFromNormalAndCoplanarPoint(n, center),
      extent: 1.18 * size,
    });
    const put = (u: number, v: number, h: number, tone: number) => {
      const x = cx + u * size,
        y = sign * (span(x, sign) + v * size);
      surface(x, y, h);
      frames.push(p.x, p.y, p.z);
      tones.push(tone, tone * 0.59, tone * 0.69, 0.64 + 0.17 * sin(4 * u + 3 * v + cx));
    };
    const strip = (len: number, pair: (t: number) => void) => {
      for (let i = 0; i <= len; i++) {
        const j = frames.length / 3;
        pair(i / len);
        if (i) cells.push(j - 2, j - 1, j, j, j - 1, j + 1);
      }
    };
    strip(32, (t) => {
      const a = t * 2 * pi;
      put(1.06 * cos(a), 1.06 * sin(a), 0.02, 0.22);
      put(0.83 * cos(a), 0.83 * sin(a), 0.057, 0.67 + 0.16 * sin(a * 5 + cx));
    });
    // Radial fibrils meet at a tiny central mesh. The gaps stay
    // empty. The main opening on the sample's path has no diaphragm.
    for (let j = 0; j < 8; j++) {
      const a = (j * pi) / 4 + 0.12 * sin(7 * cx);
      strip(7, (t) => {
        const width = 0.03 + 0.07 * t ** 5 + 0.034 * (1 - t) ** 4;
        const r = (0.94 + 0.025 * sin(j * 2.34)) * (1 - t),
          h = 0.05 - 0.095 * t;
        for (const d of [-width, width])
          put(r * cos(a) - d * sin(a), r * sin(a) + d * cos(a), h, 0.58 - 0.12 * t);
      });
    }
  }
  // Strengthen the tissue under the selected window without
  // obscuring plasma and red cells in the rest of the returning loop.
  const base = wall.onBeforeCompile;
  wall.customProgramCacheKey = () => "fenestrated-wall";
  wall.onBeforeCompile = function (sh, renderer) {
    base.call(this, sh, renderer);
    sh.vertexShader =
      "attribute float membrane; varying float tissueDepth;\n" +
      sh.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n tissueDepth=membrane;");
    sh.fragmentShader =
      "varying float tissueDepth;\n" +
      sh.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `#include <roughnessmap_fragment>\n// Use unwrapped membrane coordinates. Hold the larger pore in a
      // flattened patch, with borders and nuclear bulges to either side.
      vec2 sheet=surfaceUV;
      float x=sheet.x+.13*medium+.027*pores;
      float y=sheet.y+.21*marbling+.043*speck;
      float margin=abs(x+.32*sin(y*1.27)+.24*sin(y*.4)-.32*sin(.59*y+.46*x));
      float rimDistance=abs(margin-3.03)+.031*(pores-.5);
      float jointLine=1.-smoothstep(.022,.107,rimDistance);
      float ridgeLine=1.-smoothstep(.018,.106,abs(rimDistance-.167));
      vec2 local1=vec2(x+.89-.18*(y+6.31),y+6.31)/vec2(1.02,1.97);
      vec2 local2=vec2(x-1.78+.21*(y-7.),y-7.)/vec2(.94,2.23);
      float dist=min(length(local1),length(local2))+.14*(pores-.5);
      // Carry the lining past the entry window. Stagger the thin nuclear
// profiles on opposite faces along the curved axis of this vessel.
float row=floor((abs(y)-15.)/18.);
float flank=sign(y)*cos(3.14159265*row);
float dy=abs(y)-(24.+18.*row+1.76*sin(row*6.79+sign(y)));
float dx=x-3.18*flank+.55*sin(.31*y)+dy*.18*flank;
float outerNucleus=length(vec2(dx/1.05,dy/2.55))+.125*(pores-.5);
if(row>=0.) dist=min(dist,outerNucleus);
float nucleus=1.-smoothstep(.79,1.12,dist);
      float fringe=(1.-smoothstep(.87,1.27,dist))*(1.-nucleus);
      float micro=tissueField(posLocal*4.54+.41*pores);
      float filaments=tissueField(vec3(x*4.,y*.66,.74*micro)+.37*medium);
      vec3 skin=vec3(1.27,1.45,1.39)*(.52+.36*micro+.39*filaments+.33*medium);
      diffuseColor.rgb*=skin*(1.-.66*jointLine+.39*ridgeLine+.33*fringe);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.017,.058)*(.49+1.15*micro),.92*nucleus);
      diffuseColor.a*=1.+tissueDepth*2.52+.82*jointLine+.8*ridgeLine+3.5*nucleus+.97*fringe;
      bumpHeight+=.54*ridgeLine-.39*jointLine+.34*micro+.23*filaments+.73*nucleus;`,
      );
  };

  // Run two sheets from the actual rim to either end of the vessel.
  // Outside the pore their end rows meet. No transparent disc spans it.
  function sleeve(sign: number) {
    const length = sign === 1 ? along - at : at;
    const screened = length > 5.8;
    const band = sheet(32 + Math.ceil(length / 1.75), 128);
    const mesh = scene.add("blood", new T.Mesh(band.g, wall), parent);
    mesh.renderOrder = 6;
    const membrane = new T.BufferAttribute(new Float32Array(band.points.count), 1);
    band.g.setAttribute("membrane", membrane);
    const row = 13;
    if (screened) {
      // Remove the faces between the two semicircles of each window.
      const idx = band.g.index!.array;
      band.g.setIndex(
        Array.from(idx).filter((_, i) => {
          const cell = Math.floor(i / 6);
          const j = cell % band.columns;
          return Math.floor(cell / band.columns) !== row || !windows.some((w) => j >= w.first && j < w.last);
        }),
      );
      for (const w of windows) screen(w.x, w.r, sign);
    }
    for (let j = 0; j <= band.columns; j++) {
      const x = col(j),
        k = (j - 64) / 32;
      const end = Math.abs(k) < 1 ? outer * cos((k * pi) / 2) : 0;
      const near = windows.find((w) => j >= w.first && j <= w.last);
      const gap = near
        ? Math.sqrt(Math.max(0, near.r ** 2 - (x - near.x) ** 2))
        : 0.125 * T.MathUtils.smoothstep(Math.abs(x), 3.6, 5.12);
      const mid = span(x, sign);
      for (let i = 0; i <= band.rows; i++) {
        const upper = i > row;
        const t = screened ? (upper ? (i - row - 1) / (band.rows - row - 1) : i / row) : i / band.rows;
        const start = screened && upper ? mid + gap : end;
        const finish = screened && !upper ? mid - gap : length;
        const y = sign * (start + (finish - start) * (screened && !upper ? t : t * (0.32 + 0.68 * t)));
        const idx = i * (band.columns + 1) + j;
        const flat = screened ? bump((Math.abs(y) - mid) / 1.23) * bump(x / 3.55) : 0;
        const skin = bump(x / 3.78) * bump(y / 6.66);
        band.g.getAttribute("uv").setXY(idx, x, y);
        membrane.setX(idx, skin);
        // A shallow ridge where elongated cells abut. Thin near the opening.
        const seam = bump((2.75 * sin((x / radius) * 1.5 + 0.23 * sin(y * 0.58) + 0.11 * y) + 0.22) * 4.3);
        const swell =
          bump((x + 0.98) / 1.35) * bump((y + 6.3) / 2.38) + bump((x - 1.78) / 1.4) * bump((y - 7) / 2.8);
        const ridge = (0.086 * seam + 0.39 * swell) * (1 - flat);
        surface(x, y, ridge * Math.min(1, Math.max(0, Math.hypot(x, y) - outer)));
        band.points.setXYZ(idx, p.x, p.y, p.z);
        const light = 1.04 + 0.51 * seam - 0.48 * swell + 0.17 * flat;
        band.color.setXYZ(idx, light, light - 0.2 * swell, light + 0.59 * swell);
      }
    }
    if (collect && sign === 1) {
      mesh.userData.collector = true;
      tributary = joinVenule(scene, path, band);
    }
    band.finish();
    return mesh;
  }
  const before = sleeve(-1),
    after = sleeve(1);
  if (feeders) joinFeeders(feeders, [before.geometry, after.geometry], 128);
  const lip = sheet(10, 64);
  const rim = scene.add("pore", new T.Mesh(lip.g, edge), parent);
  rim.renderOrder = 7;
  rim.userData.poreFace = face;
  for (let j = 0; j <= lip.columns; j++) {
    const a = (j * 2 * pi) / lip.columns;
    for (let i = 0; i <= lip.rows; i++) {
      const v = i / lip.rows;
      const r = outer - (0.583 + 0.04 * sin(5 * a) + 0.024 * cos(11 * a)) * sin(v * pi * 0.63);
      surface(r * cos(a), r * sin(a), 0.158 * sin(v * pi * 1.4));
      const idx = i * (lip.columns + 1) + j;
      lip.points.setXYZ(idx, p.x, p.y, p.z);
      const ridge = 0.45 + 0.54 * sin(pi * v) + 0.12 * cos(a * 17 + v);
      lip.color.setXYZ(idx, ridge, ridge * (0.5 + 0.51 * v), ridge * (0.56 + 0.59 * v));
    }
  }
  lip.finish();
  const lattice = new T.BufferGeometry();
  lattice.setAttribute("position", new T.Float32BufferAttribute(frames, 3));
  lattice.setAttribute("color", new T.Float32BufferAttribute(tones, 4));
  lattice.setIndex(cells);
  lattice.computeVertexNormals();
  const screens = scene.add("pore", new T.Mesh(lattice, edge), parent);
  screens.renderOrder = 7;
  // A visitor can point between strands. Test that opening in the
  // unscaled vessel coordinates without adding a face over the gap.
  const inverse = new T.Matrix4(),
    probe = new T.Ray();
  const screenHit = (ray: T.Raycaster) => {
    if (!screens.visible) return;
    inverse.copy(screens.matrixWorld).invert();
    probe.copy(ray.ray).applyMatrix4(inverse);
    for (const slot of slots) {
      const point = probe.intersectPlane(slot.plane, p);
      if (!point || point.distanceToSquared(slot.center) > slot.extent ** 2) continue;
      const world = point.clone().applyMatrix4(screens.matrixWorld);
      const distance = world.distanceTo(ray.ray.origin);
      if (distance >= ray.near && distance <= ray.far) return { point: world, distance, object: screens };
    }
  };

  return {
    rim,
    wall,
    screenHit,
    tributary,
    show(active: boolean) {
      if (tributary) tributary.mesh.visible = active;
      before.visible = after.visible = rim.visible = screens.visible = active;
    },
  };
}

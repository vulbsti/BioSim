import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { disc, scatter, smallBall, type Section } from "./cells";
import { dermalBed, height } from "./dermalLoops";
import { smooth, sheet, noise, tissue, v3 } from "./tissue";

// One connected path per papilla. The transparent wall, nuclei, moving
// red cells and picking all use the same arc length and loop indices.
export function skinCapillaries(scene: Section) {
  const bed = dermalBed();
  const rings = 56,
    sides = 12,
    count = 16,
    lining = 9;
  let micro: ReturnType<typeof papillae> | undefined;
  const liningCells = scatter(
    scene,
    "vessel",
    smallBall(),
    tissue(0xa44855, "vessel", 0.37, 3),
    lining * bed.length,
  );
  const warmth = new T.Color(0xe97c65),
    returnColour = new T.Color(0xac6891);
  const tint = new T.Color();
  const pieces = bed.map(({ curve, start, finish }, i) => {
    const g = new T.TubeGeometry(curve, rings, 1, sides, false);
    const position = g.attributes.position;
    const colours = new T.BufferAttribute(new Float32Array(position.count * 3), 3);
    for (let j = 0; j <= rings; j++) {
      const u = j / rings,
        radius = 0.62 + 0.153 * smooth(start, finish, u);
      const p = curve.getPointAt(u);
      tint.copy(warmth).lerp(returnColour, smooth(start, finish, u));
      for (let k = 0; k <= sides; k++) {
        const id = j * (sides + 1) + k;
        const point = v3().fromBufferAttribute(position, id).sub(p).multiplyScalar(radius).add(p);
        position.setXYZ(id, point.x, point.y, point.z);
        colours.setXYZ(id, tint.r, tint.g, tint.b);
      }
    }
    g.setAttribute("color", colours);
    for (let j = 0; j < lining; j++) {
      const u = (0.38 + j) / lining,
        p = curve.getPointAt(u),
        t = curve.getTangentAt(u);
      const a = j * 2.354 + i * 0.711,
        r = 0.6 + 0.146 * smooth(start, finish, u);
      p.x += r * t.y * Math.cos(a);
      p.y -= r * t.x * Math.cos(a);
      p.z += r * Math.sin(a);
      liningCells.put(p.x, p.y, p.z, 0.134, 0.46, 0.109, -Math.atan2(t.x, t.y), t.z);
    }
    return g;
  });
  liningCells.end();
  const paint = tissue(0xffffff, "vessel", 0.24, 3, 0.12);
  paint.vertexColors = true;
  paint.transparent = true;
  paint.depthWrite = false;
  paint.opacity = 0.51;
  paint.side = T.DoubleSide;
  paint.forceSinglePass = true;
  const walls = scene.add("vessel", new T.Mesh(mergeGeometries(pieces), paint));
  for (const g of pieces) g.dispose();
  const red = tissue(0xe81c0e, "vessel", 0.29, 0.4, 0.007);
  red.emissive.setHex(0x721406);
  const cells = scatter(scene, "vessel", disc(14), red, count * bed.length);
  const rim = scene.add(
    "vessel",
    new T.Mesh(new T.TorusGeometry(0.79, 0.057, 9, 46), new T.MeshBasicMaterial({ color: 0xffdd9d })),
  );
  const tag = scene.add("vessel", new T.Mesh(disc(28), tissue(0xff5c31, "vessel", 0.24, 5, 0.025)));
  tag.material.emissive.setHex(0xa62b0a);
  tag.scale.set(0.52, 0.53, 0.53);
  rim.visible = tag.visible = false;
  rim.renderOrder = 5;
  rim.material.transparent = true;
  tag.material.emissiveIntensity = 0.34;
  tag.material.transparent = true;
  tag.renderOrder = 4;
  let previous = -1,
    previousIndex = -1;
  const p = v3(),
    t = v3();
  function advance(at: number, flow: number, pick = -1, near = false, open = 1) {
    if (near) micro ??= papillae(scene);
    micro?.show(near);
    // In a fully opened loop, show the tracked cell through the wall of
    // the supplying and draining vessels. Closing the skin occludes it.
    tag.material.depthTest = !(near && open >= 0.95 && (at < 0.14 || at > 0.83));
    rim.material.depthTest = open < 0.95;
    red.emissiveIntensity = 0.12 + 0.31 * flow;
    rim.scale.setScalar(near ? 1.14 : 3.13);
    if (previous === at && previousIndex === pick) return;
    previous = at;
    previousIndex = pick;
    rim.visible = tag.visible = pick >= 0;
    for (let i = 0; i < bed.length; i++) {
      const { curve, along } = bed[i];
      const offset = i === pick ? along(at) : (at + 0.3083 * i) % 1;
      for (let j = 0; j < count; j++) {
        const u =
          j === 0
            ? offset
            : (offset + (j + 0.255 * Math.sin(j * 2.44 + i) * Math.sin((j * 3.14159) / count)) / count) % 1;
        curve.getPointAt(u, p);
        curve.getTangentAt(u, t);
        const rot = -Math.atan2(t.x, t.y),
          tilt = 1.1 + 0.35 * Math.sin(6.28 * u + i * 0.82) + 0.37 * Math.sin(i * 7.7 + j * 4.53 + u * 17.3);
        if (i === pick && j === 0) {
          tag.position.copy(p);
          tag.rotation.set(tilt, 0, rot, "ZYX");
          rim.position.copy(p);
          rim.position.z += 0.28;
          // Keep the instance id of all other cells stable across taps.
          cells.put(p.x, p.y, p.z, 0);
        } else cells.put(p.x, p.y, p.z, 0.541, 0.57, 0.624, rot, tilt, Math.sin(u * 9.7 + i) * 0.32);
      }
    }
    cells.end();
  }
  function hit(h: T.Intersection) {
    const i =
      h.object === walls
        ? Math.floor((h.faceIndex ?? -1) / (rings * sides * 2))
        : h.object === cells.mesh
          ? Math.floor((h.instanceId ?? -1) / count)
          : h.object === liningCells.mesh
            ? Math.floor((h.instanceId ?? -1) / lining)
            : h.object === tag || h.object === rim
              ? previousIndex
              : -1;
    if (i >= 0 && i < bed.length) return "loop-" + (i + 1);
  }
  return {
    advance,
    hit,
    get included() {
      return micro?.included;
    },
  };
}

// Reveal the cellular border of the epidermis only at the loop scale.
// Each fold is shaped round a real crown in this cut, so the vessel
// stays on its dermal side. The individual cells are illustrative.
function papillae(scene: Section) {
  const bed = dermalBed();
  const boundary = (x: number) => {
    let y = height(x, 0) - 16.9;
    for (const { crown } of bed) {
      const dx = x - crown.x;
      if (Math.abs(dx) < 6.4) y = Math.max(y, crown.y + 2.49 - 0.319 * dx * dx);
    }
    return y + 0.144 * Math.cos(x * 2);
  };
  const fibres = tissue(0x6c3a40, "vessel", 0.61, 1.06, 0.065);
  const compile = fibres.onBeforeCompile;
  fibres.customProgramCacheKey = () => "papillary-dermis";
  fibres.onBeforeCompile = function (shader, renderer) {
    compile.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `#include <roughnessmap_fragment>
   vec3 w=posLocal;
   vec3 bundle=w*.45;
   float lobe=tissueField(bundle*.64+.8);
   float a=tissueField(vec3(.31*bundle.x,4.*bundle.y+lobe*7.+1.08*sin(w.x*.55+w.y*.81),1.33));
   float b=tissueField(vec3(.56*bundle.y,3.8*bundle.x-2.*bundle.y+lobe*6.,6.1));
   float strand=tissueField(vec3(.16*w.x,9.61*w.y+5.18*lobe+.74*w.x+3.82*a,2.1));
   float web=.41*a+.34*b+.25*strand;
   diffuseColor.rgb*=.39+.92*web;
   diffuseColor.rgb+=vec3(.054,.025,.019)*smoothstep(.48,.82,web)*(.51+strand);
   bumpHeight=.53*medium+.33*web+.14*strand;`,
    );
  };
  const base = sheet(316, 48);
  for (let i = 0; i <= base.rows; i++) {
    const x = -90 + (180 * i) / base.rows;
    for (let j = 0; j <= base.columns; j++) {
      const k = i * (base.columns + 1) + j;
      const y = boundary(x) - 37 + (39 * j) / base.columns;
      base.points.setXYZ(k, x, y, -6.89 + 0.52 * Math.sin(0.79 * x + 0.4 * y) + 0.33 * noise(k));
    }
  }
  base.finish();
  const field = scene.add("skin", new T.Mesh(base.g, fibres));
  const basal = tissue(0xc86553, "vessel", 0.56, 2.99, 0.035);
  const pigment = tissue(0x733845, "vessel", 0.4, 1.36, 0.084);
  const row = scatter(scene, "skin", new T.SphereGeometry(1, 10, 7), basal, 2500);
  const cores = scatter(scene, "skin", smallBall(), pigment, 2500);
  let i = 0;
  for (let layer = 0; layer < 12; layer++) {
    const squash = 1 - Math.min(0.88, layer * 0.092);
    for (let col = 0; col < 204; col++) {
      const x = -89.5 + col * 0.876 + (layer % 2) * 0.433 + 0.16 * (noise(i) - 0.5);
      const shift = layer * 1.12 + Math.min(1, layer) * 0.3;
      const y =
        boundary(x) * squash +
        (height(x, -4) - 14) * (1 - squash) +
        shift +
        0.66 +
        0.36 * (noise(i + 17) - 0.5);
      if (y > height(x, -4) - 1) continue;
      const z = -4.67 + noise(i + 37) * 0.55;
      const tip =
        layer === 0
          ? -0.51 * Math.atan2(boundary(x + 0.47) - boundary(x - 0.47), 0.94)
          : 0.17 * Math.cos(i * 7);
      row.put(
        x,
        y,
        z,
        0.57 + noise(i + 7) * 0.19,
        layer === 0 ? 1.07 : 0.83 + 0.21 * noise(i + 98),
        0.63 + 0.24 * noise(i + 119),
        tip,
        0.23 * noise(i),
      );
      cores.put(
        x + 0.17 * (noise(i + 19) - 0.5),
        y + 0.09,
        z + 0.66,
        0.168 + noise(11 + i) * 0.098,
        layer === 0 ? 0.39 : 0.216,
        0.18,
        tip,
      );
      i++;
    }
  }
  row.end();
  cores.end();
  return {
    included: new Set<T.Material>([fibres, basal, pigment]),
    show: (near: boolean) => {
      field.visible = row.mesh.visible = cores.mesh.visible = near;
    },
  };
}

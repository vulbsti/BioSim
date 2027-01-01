import * as T from "three";
import { sin, cos, pi, v3, noise, smooth, sheet, tissue } from "./tissue";
import type { Section } from "./cells";
import type { gastricState } from "./gastric";
import { gelLevel } from "./juiceFlow";
import { wetCrumb } from "./wetCrumb";

// A soft, porous example. The peel and the core meet on a shared, ragged
// surface. Breaking this piece changes neither the stomach inventory nor
// the proportion of protein cleaved. Those come from the meal calculation.
const wide = 12.8,
  split = 0.235,
  rows = 84,
  cap = 45,
  sides = 126;

function tornPiece(side: number, surface: boolean) {
  const shell = sheet(rows + cap, sides);
  const midpoint = (side + split) * 0.5 * wide;
  for (let i = 0, k = 0; i <= shell.rows; i++) {
    const u = Math.min(1, i / rows),
      cut = Math.max(0, (i - rows) / cap);
    const axis = side * (1 - u) + split * u;
    const r = (1 - cut) * Math.max(0, 1 - axis * axis) ** 0.41;
    for (let j = 0; j <= sides; j++, k++) {
      const a = (2 * pi * j) / sides;
      const h = 6.83 * r * sin(a),
        w = 5.33 * r * cos(a);
      const tear =
        1.19 * sin(0.83 * h + 0.56 * w) +
        0.58 * cos(1.46 * w - 0.72 * h) +
        0.15 * sin(3.46 * h - 2.23 * w) +
        0.14 * h;
      let x = axis * wide + tear * u ** 3;
      let y =
        h * (1 + 0.15 * cos(0.56 * x + 0.6 * w) + 0.085 * sin(0.27 * x - 2 * w)) +
        0.79 * cos(0.44 * x) +
        0.6 * sin(0.54 * w);
      let z = w * (1 + 0.17 * cos(0.32 * x + 0.72 * h)) + 0.47 * sin(0.49 * x - 0.88 * h);
      const pit =
        sin(2.3 * x + 1.72 * z) * cos(1.8 * y - 1.33 * z) +
        0.34 * sin(4.32 * y + 4.98 * x) * cos(4.52 * z - 0.33 * y);
      const rind = smooth(0.59, 1.2, pit);
      const rough =
        0.21 * sin(4.02 * h + 1.67 * x) * cos(3.91 * z - 0.66 * x) + 0.24 * cos(2 * h - 0.8 * w + 0.41 * x);
      const core = smooth(0, 0.16, cut);
      const dent = (rough - 0.62 * rind) * (1 - core);
      x += axis * dent + (0.54 * rough + 0.58 * rind) * core;
      y += (h * dent) / 6;
      z += (w * dent) / 5;
      shell.points.setXYZ(k, x - midpoint, y, z);
      const shade = (0.9 + 0.13 * sin(0.71 * y + 0.56 * x + w) + 0.21 * rough) * (1 - 0.64 * rind);
      shell.color.setXYZ(
        k,
        shade * (0.81 + 0.15 * core),
        shade * (0.45 + 0.33 * core),
        shade * (0.18 + 0.29 * core),
      );
    }
  }
  shell.finish();
  // Derivative-based relief must shrink with the piece in the organ.
  const skin = tissue(0xfff9ea, "chyme", 0.41, 1.45, surface ? 0.017 : 0.085);
  const wet = { value: new T.Vector2() };
  const compile = skin.onBeforeCompile;
  skin.customProgramCacheKey = () => "porous-food";
  skin.onBeforeCompile = (sh, renderer) => {
    compile.call(skin, sh, renderer);
    sh.vertexShader =
      "attribute vec3 dryPoint; attribute float absorbed; varying float wetSkin;\n" +
      sh.vertexShader.replace("posLocal=position;", "posLocal=dryPoint;wetSkin=absorbed;");
    sh.uniforms.filmAndGap = wet;
    sh.fragmentShader = "uniform vec2 filmAndGap; varying float wetSkin;\n" + sh.fragmentShader;
    sh.fragmentShader = sh.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
    vec3 grain=vec3(q.x*.78,q.yz)+.36*medium;
    float pocket=tissueField(grain*1.17);
    float voids=smoothstep(.48,.69,.56*pocket+.29*pores+.15*speck);
    vec3 f=grain*1.17+vec3(.45*speck,.65*medium,.53*pores);
    vec3 d=fract(f)-.5;
    float rim=length(d*vec3(1.,.85,1.05));
    float lumen=1.-smoothstep(.16,.36,rim+.35*(pocket-.42));
    float network=smoothstep(.31,.45,rim)*(1.-smoothstep(.43,.56,rim));
    diffuseColor.rgb*=1.+.21*network-.7*lumen;
    bumpHeight+=.24*network-1.3*lumen;
    float lip=smoothstep(.33,.56,voids)*(1.-smoothstep(.56,.79,voids));
    diffuseColor.rgb*=(.88+.34*speck+.18*lip)*(1.-.71*voids);
    bumpHeight+=.49*lip-1.04*voids;
// The fresh face is in shadow while the gap is narrow. As liquid
// passes it the same rippled light travels from the crust across it.
float crevice=smoothstep(.59,.70,surfaceUV.x);
float contact=1.-smoothstep(0.,.33,filmAndGap.y);
diffuseColor.rgb*=1.-.73*crevice*contact;
vec3 poolLight=posLocal*vec3(.13,.29,.24)+vec3(-2.4*filmAndGap.x,.54*filmAndGap.x,.34*filmAndGap.x);
float caustic=1.-smoothstep(.017,.113,abs(tissueField(poolLight+.093*medium)-.53));
diffuseColor.rgb*=(.68+.46*caustic);
// Use the same field for the swollen outline and the reflective
// outer film. The darker liquid wicks along irregular pore margins.
float seam=surfaceUV.x-${(rows / (rows + cap)).toFixed(7)};
float inner=smoothstep(.0,.19,seam);
float wetted=smoothstep(.04,.94,wetSkin+.22*(pores-.5));
float leading=1.-smoothstep(.08,.4,abs(.58-wetSkin+.11*(medium-.5)));
diffuseColor.rgb*=mix(vec3(1.),vec3(.56,.395,.28),wetted);
diffuseColor.rgb+=vec3(.29,.232,.165)*inner*(1.-.86*contact)*(1.-.47*wetted);
diffuseColor.rgb+=vec3(.37,.261,.13)*leading*(.32+caustic);
float gloss=tissueField(q*.19+vec3(.26*medium,0.,-.37*filmAndGap.x));
float film=smoothstep(.18,.58,gloss)*wetted;
bumpHeight=bumpHeight*(1.-.67*film)+.38*gloss+.09*leading;
#include <roughnessmap_fragment>
roughnessFactor=mix(roughnessFactor,.124,.95*film);
   `,
    );
  };
  return { shape: new T.Mesh(shell.g, skin), midpoint, wet, soften: wetCrumb(shell, midpoint, rows) };
}
export function chipMesh(detail = 2) {
  const g = new T.IcosahedronGeometry(1, detail),
    p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const h = 1 + 0.26 * sin(7 * x + 3 * z) * cos(y * 6) + 0.14 * cos(5 * z + 2 * x) * sin(y * 12);
    p.setXYZ(i, h * x, h * (y + 0.28 * x * x), z * h);
  }
  g.computeVertexNormals();
  return g;
}

// Show the rest of the meal behind the magnified example. Their paths
// stay in this slice of liquid as the visitor exposes the wall below it.
// Finer pieces travel with the current. Near the gel the drift is slower.
function suspendedFood(s: Section) {
  const fleck = tissue(0xe1ac62, "morsel", 0.39, 2.86, 0.046);
  const compile = fleck.onBeforeCompile;
  fleck.customProgramCacheKey = () => "juice-suspension";
  fleck.onBeforeCompile = (shader, renderer) => {
    compile.call(fleck, shader, renderer);
    shader.vertexShader =
      "varying vec3 carried;\n" +
      shader.vertexShader.replace(
        "#include <project_vertex>",
        "carried=(instanceMatrix*vec4(transformed,1.)).xyz;\n#include <project_vertex>",
      );
    shader.fragmentShader =
      "varying vec3 carried;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      float behind=smoothstep(14.,75.,-carried.z);
      vec3 veil=vec3(.18,.064,.019)*(.78+.31*tissueField(.17*carried));
      outgoingLight=mix(outgoingLight,veil,.09+.77*behind);
      #include <opaque_fragment>`,
      );
  };
  const grains = s.add("crumb", new T.InstancedMesh(chipMesh(1), fleck, 732));
  grains.userData.suspended = true;
  const m = new T.Object3D();
  const starts = Array.from({ length: grains.count }, (_, i) => {
    const k = Math.floor(i / 4);
    const level = noise(k + 3.414) ** 1.41;
    const depth = 0.85 * noise(k + 8.78) + 0.15 * noise(i + 31);
    const z = -14.2 - 47.8 * depth;
    const x = 204 * (noise(k + 14.45) - 0.62) + 13 * (noise(i + 1.06) - 0.5);
    const spread = noise(i + 14.77);
    const r = 0.14 + 0.39 * spread + 1.93 * spread ** 8 * (i % 4 === 0 ? 1.1 : 0.72);
    const shade = (0.31 + 0.59 * noise(i + 7.08)) * (1 - 0.53 * depth);
    grains.setColorAt(
      i,
      new T.Color(shade, (0.62 + 0.62 * noise(i + 21)) * shade, (0.39 + 0.59 * noise(i + 54)) * shade),
    );
    return { x, z, level, r };
  });
  return (state: ReturnType<typeof gastricState>, t: number) => {
    grains.count =
      state.water || !state.amountVisible ? 0 : Math.round(grains.instanceMatrix.count * state.fill);
    grains.visible = grains.count > 0;
    if (!grains.visible) return;
    const size = 1.13 - 0.54 * state.broken;
    for (let i = 0; i < grains.count; i++) {
      const { x, z, level, r } = starts[i];
      const flow = t * (16 + 52 * smooth(0.03, 0.58, level));
      const u = x * 0.094 + z * 0.038 + 6 * t;
      const px = x + flow + 2.1 * sin(u + 0.16 * z);
      const pz = z + 1.9 * cos(i + 5 * t);
      const py = gelLevel(px, pz, t) + 6.2 + level * 68 + 2.04 * sin(u) + 2.54 * (noise(i + 3.2) - 0.5);
      m.position.set(px, py, pz);
      m.rotation.set(0.97 * i + 2.48 * t, i + 5.5 * t, u * 0.53 + 0.51 * i);
      m.scale.set(1.17 + 0.67 * noise(i + 3), 0.52 + 0.33 * cos(i * 3), 0.78).multiplyScalar(size * r);
      m.updateMatrix();
      grains.setMatrixAt(i, m.matrix);
    }
    grains.instanceMatrix.needsUpdate = true;
    grains.boundingSphere = null;
  };
}

export function fragment(s: Section, surface?: T.Group) {
  const crumbs = s.add(
    surface ? "wet-piece" : "crumb",
    new T.InstancedMesh(chipMesh(), tissue(0xeeb76c, "morsel", 0.29, 1.86, 0.054), surface ? 84 : 146),
    surface,
  );
  const flakes = surface ? undefined : suspendedFood(s);
  const core = tornPiece(-1, !!surface),
    flake = tornPiece(1, !!surface);
  s.add(surface ? "wet-piece" : "crumb", core.shape, surface);
  s.add(surface ? "wet-piece" : "flake", flake.shape, surface);
  const m = new T.Object3D(),
    origin = new T.Object3D();
  const chips = Array.from({ length: crumbs.count }, (_, i) => {
    const face = !surface && i >= 84;
    const parent = noise(i + 3.5) > 0.66 ? flake.shape : core.shape;
    const ring = face
      ? rows + Math.floor((0.05 + 0.78 * noise(i + 21.46)) * cap)
      : Math.floor((0.13 + 0.85 * noise(i + 15.13)) * rows);
    const j = ring * (sides + 1) + Math.floor(noise(i + 2.93) * sides);
    const point = v3();
    const r = face ? 0.14 + 0.39 * noise(i + 1.17) ** 2 : 0.18 + 0.73 * noise(i + 6.4) ** 2;
    const c = 0.59 + 0.57 * noise(i + 4.17);
    crumbs.setColorAt(i, new T.Color(c, c * (0.8 + 0.49 * noise(i + 0.38)), c));
    return { parent, point, j, r, face };
  });
  const delta = v3();
  function draw(state: ReturnType<typeof gastricState>, t: number, enabled = true) {
    flakes?.(state, t);
    const show = enabled && !state.water && state.amountVisible;
    crumbs.visible = core.shape.visible = flake.shape.visible = show;
    if (!show) return;
    const size = (0.41 + 0.59 * Math.sqrt(state.fill)) * (1 - 0.16 * state.broken);
    const stage = t + 0.39 * (state.broken - 0.74);
    const tear = smooth(0.26, 0.79, stage);
    origin.position.set(2 + 30 * t, -5.1 + 4.7 * sin(7 * t + 0.36), -6.8 + 3.22 * cos(t * 6));
    origin.rotation.set(0.32 * sin(t * 6), 0.58 * t, 0.42 - 1.37 * t);
    origin.scale.set(size, size * (1 - 0.13 * sin(3.6 * t)), size);
    origin.updateMatrix();
    for (const p of [core, flake]) {
      p.wet.value.set(t, tear);
      const o = p.shape;
      o.position.set(p.midpoint, 0, 0).applyMatrix4(origin.matrix);
      o.quaternion.copy(origin.quaternion);
      o.scale.copy(origin.scale);
      o.material.roughness = surface ? 0.31 - 0.16 * t : 0.41 - 0.159 * state.broken;
      if (p === flake) {
        delta.set(9 * tear, 1.5 * tear, 0).applyQuaternion(origin.quaternion);
        o.position.add(delta);
        o.position.x += 10 * tear ** 2;
        o.position.y += tear ** 2 * (8 + 5 * sin(t * 6.35));
        o.position.z += tear * 6;
        o.rotateY(tear * 1.56);
        o.rotateX(tear * 0.87);
        o.rotateZ(-tear * 1.28);
      } else {
        o.position.x -= tear * 4;
        o.rotateY(-tear * 0.68);
      }
      o.position.y = Math.max(o.position.y, gelLevel(o.position.x, o.position.z, t) + 9.8 * size + 1);
      o.updateMatrix();
    }
    core.soften(t, state.broken, tear, core.shape, flake.shape, flake.midpoint);
    flake.soften(t, state.broken, tear, flake.shape, core.shape, core.midpoint);
    for (let i = 0; i < chips.length; i++) {
      const { parent, point, j, r, face } = chips[i];
      point.fromBufferAttribute(parent.geometry.attributes.position, j);
      const start = face ? 0.307 + 0.135 * noise(i + 5.17) : 0.035 + 0.76 * noise(i + 9.24);
      const drift = smooth(start, start + 0.33 + 0.35 * noise(i + 2.3), stage);
      m.position.copy(point).applyMatrix4(parent.matrix);
      if (face) {
        // The fresh face sheds small chips as it turns. They lag the
        // fast half, leaving a short wake inside the opening seam.
        const pull = parent === flake.shape ? core.shape : flake.shape;
        const amount = smooth(0.12, 0.53, tear);
        m.position.lerp(
          delta.fromBufferAttribute(pull.geometry.attributes.position, j).applyMatrix4(pull.matrix),
          amount * (0.07 + 0.69 * noise(i + 9.3)),
        );
        m.position.x += 4.7 * drift * (0.21 + 0.88 * noise(i + 4.6));
      } else m.position.x += drift * (6 + 28 * noise(i + 4.6));
      m.position.y += drift * (10 + 9 * cos(i + t * 4)) * sin(i + 3 * t);
      m.position.z += drift * 8 * sin(3.2 * i + t);
      m.position.y = Math.max(m.position.y, gelLevel(m.position.x, m.position.z, t) + r + 1.53);
      m.scale
        .set(r * (1.15 + 0.78 * noise(i + 4)), r * 0.66, r * (0.43 + 0.49 * noise(i + 6)))
        .multiplyScalar(size * (face ? Math.max(0.001, smooth(0.042, 0.13, tear)) : 1));
      m.rotation.set(2.39996 * i + 0.46 * t, 1.6 * t + i, origin.rotation.z + drift * 2.18);
      m.updateMatrix();
      crumbs.setMatrixAt(i, m.matrix);
    }
    crumbs.instanceMatrix.needsUpdate = true;
    crumbs.boundingSphere = null;
    return flake.shape.position;
  }
  // The pool shades the contact line using the same nineteen samples
  // it uses for a bite. Move both halves with the tear before projecting.
  function contact(wake: T.Vector4, spots: T.Vector4[]) {
    if (!surface || wake.w > 0) return;
    surface.updateMatrix();
    const scale = surface.scale.x * core.shape.scale.x;
    for (let j = 0; j < spots.length; j++) {
      const axis = (2 * (j + 0.5)) / spots.length - 1;
      const piece = axis < split ? core : flake;
      delta
        .set(axis * wide - piece.midpoint, 0, 0)
        .applyMatrix4(piece.shape.matrix)
        .applyMatrix4(surface.matrix);
      const extent = 6.75 * scale * (1 - axis * axis) ** 0.41;
      spots[j].set(delta.x, delta.y, delta.z, extent);
      if (j === Math.floor(spots.length / 2)) wake.set(delta.x, delta.y, delta.z, scale * wide);
    }
  }
  return Object.assign(draw, { contact, core: core.shape });
}

import * as T from "three";
import { diorama, v3, smooth, sin, cos, noise, sheet, tissue, type InteriorScene } from "./tissue";
import { scatter, smallBall, spot, type Section } from "./cells";
import { combined, sphereAt, strut } from "./starch";
import { traceProtein } from "./ferroportin";
import { lipidPatch, place } from "./lipidPatch";
import { membraneProfile } from "./recruitment";
import { waterCourses } from "./aquaporin";
import data from "./v2receptor.json" with { type: "json" };
import channels from "./aquaporin.json" with { type: "json" };

export function deliveryAt(t: number, off: boolean) {
  const bind = off ? 0 : smooth(0.022, 0.19, t);
  const response = off ? 0 : smooth(0.175, 0.315, t);
  const advance = off ? 0 : smooth(0.312, 0.52, t);
  const opened = !off && t >= 0.52;
  const spread = opened ? smooth(0.52, 0.81, t) : 0;
  return { bind, response, advance, opened, spread, flow: !off && t > 0.81 };
}
const x0 = -19,
  y0 = -50,
  zoom = 1.95;
const up = v3(0, 1, 0);

export function vasopressinShape() {
  const atoms = data.peptide.map(([element, x, y, z]) => ({
    element,
    p: v3(+x, +y, +z).multiplyScalar(0.01),
  }));
  const shapes: T.BufferGeometry[] = [];
  for (const [i, { element, p }] of atoms.entries()) {
    shapes.push(sphereAt(p, element === "S" ? 0.159 : 0.122));
    for (const { p: q, element: b } of atoms.slice(0, i)) {
      if (
        p.distanceTo(q) < (element === "S" && b === "S" ? 0.218 : element === "S" || b === "S" ? 0.194 : 0.17)
      )
        shapes.push(strut(p, q, 0.058));
    }
  }
  return combined(shapes);
}

function bloodSide(s: Section) {
  // A cross section through the basolateral lipids with a receptor pocket.
  const heads = scatter(s, "membrane", new T.IcosahedronGeometry(1, 1), spot(0xd77876, 0.08), 3500);
  const tails = scatter(s, "membrane", new T.CylinderGeometry(0.94, 1, 1, 5), spot(0x99485e, 0.06), 7000);
  for (let j = -10; j <= 0; j++)
    for (let i = -58; i <= 91; i++) {
      const x = i * 1.17 + x0;
      const n = 1900 + j * 397 + i;
      const z = j * 1.18 - 0.32;
      if (Math.hypot(x - x0, z) < 4.91) continue;
      const off = 0.28 * sin(x * 0.33 + 0.2 * z) + 0.09 * cos(x * 0.6 - z);
      for (const side of [-1, 1]) {
        const y = y0 + off + side * (3.29 + 0.29 * noise(n + side));
        const r = 0.5 + 0.118 * noise(n + 14);
        heads.put(x, y, z, r);
        for (const dir of [1, -1]) {
          tails.put(x + 0.2 * dir, y - 1.96 * side, z, 0.19, 3, 0.19, dir * 0.049, 0.091 * noise(n + 511));
        }
      }
    }
  heads.end();
  tails.end();
  const clip = new T.Plane(v3(0, 0, -1), 1.24);
  const base = (name: string, runs: typeof data.receptor, color: number) => {
    const m = spot(color, 0.087);
    m.side = T.DoubleSide;
    const mesh = s.add(name, new T.Mesh(traceProtein(runs, 1.67), m));
    mesh.position.set(x0, y0, 0);
    mesh.scale.setScalar(zoom);
    return mesh;
  };
  const receptor = base("receptor", data.receptor, 0x149a83);
  receptor.material.clippingPlanes = [clip];
  const relay = base("relay", data.alpha, 0xcb623d);
  const peptide = s.add("adh", new T.Mesh(vasopressinShape(), spot(0xffb729, 0.68)));
  peptide.scale.setScalar(zoom);
  return {
    receptor,
    clip,
    update(t: number, off: boolean, state: ReturnType<typeof deliveryAt>) {
      const left = 1 - state.bind,
        miss = off ? smooth(0.01, 0.39, t) : 0;
      peptide.position.set(
        x0 + left * (-6.2 + 19 * miss),
        y0 + left * (-13 + 8 * sin(miss * 3.14159)),
        left * (1 + 1.4 * cos(8 * t)),
      );
      peptide.rotation.set(0.13 * left, 0.34 * left, 0.52 * left);
      receptor.material.emissiveIntensity = 0.07 + 0.37 * smooth(0.07, 0.19, t) * state.bind;
      relay.material.emissiveIntensity = 0.048 + state.response * (0.36 + 0.23 * cos(23 * t));
    },
  };
}

function cytosol(s: Section) {
  // Keep a far surface behind the section. Its color is an orientation
  // cue for the narrow, compressed cell interior. Leave the reverse open.
  const film = sheet(108, 38);
  for (let i = 0; i <= film.rows; i++)
    for (let j = 0; j <= film.columns; j++) {
      const u = i / film.rows,
        v = j / film.columns;
      const x = (u - 0.5) * 174,
        y = y0 + v * 50,
        z = -11 - 12 * sin(Math.PI * v) + 0.72 * cos(0.33 * x + 0.32 * y) + 1.03 * sin(x * 0.17 - 0.29 * y);
      const n = i * (film.columns + 1) + j;
      film.points.setXYZ(n, x, y, z);
      const q = 0.17 + 0.41 * sin(Math.PI * v) ** 0.72;
      film.color.setXYZ(n, q * 0.9, q * 0.84, q);
    }
  film.finish();
  const paint = tissue(0x442940, "edge", 0.84, 1.3, 0.086);
  paint.side = T.FrontSide;
  s.add("", new T.Mesh(film.g, paint));
}
function relayGlow(s: Section) {
  // A diffuse field marks signaling, separate from the ligand and water.
  const mat = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
    uniforms: { phase: { value: 0 }, activity: { value: 0 } },
    vertexShader: `varying vec2 at;
 void main(){at=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 at; uniform float phase,activity;
 void main(){
 float u=length(at*vec2(1.,1.07)+vec2(1.68*sin(.38*at.y),2.*sin(.57*at.x)));
 float ring=(1.-smoothstep(0.,14.,abs(u-phase*65.)));
 float low=smoothstep(-.65,3.,at.y)*(1.-smoothstep(36.,42.,at.y));
 float a=.31*activity*low*(1.-smoothstep(27.,52.,u))*(.27+.83*ring);
 gl_FragColor=vec4(.99,.285,.06,a);
 #include <colorspace_fragment>
 }`,
  });
  const o = s.add("", new T.Mesh(new T.PlaneGeometry(111, 105), mat));
  o.position.set(x0, y0 + 8, -8);
  return (t: number, activity: number) => {
    mat.uniforms.phase.value = smooth(0.175, 0.448, t);
    mat.uniforms.activity.value = activity * (1 - smooth(0.41, 0.745, t));
  };
}

export function vasopressinScene(): InteriorScene {
  const s = diorama(),
    side = bloodSide(s),
    glow = relayGlow(s);
  cytosol(s);
  const surface = lipidPatch(s);
  const protein = combined(channels.map((c) => traceProtein(c.body, 1.52, true)));
  const paint = spot(0x53bfff, 0.2);
  paint.side = T.DoubleSide;
  const cargo = [
    [-1, 0.205],
    [1, 0.205],
    [-1, 0.645],
    [1, 0.645],
  ].map(([dir, u], i) => {
    const object = s.add("carrier", new T.Mesh(protein, paint));
    return { object, u, angle: (dir * Math.PI) / 2, n: v3(), i };
  });
  const drops = scatter(s, "water", smallBall(), spot(0x8ee4ff, 0.39), 144);
  const p = v3();
  let last = -1;
  return {
    group: s.group,
    dispose: s.dispose,
    pick(ray) {
      const available = s.group.children.filter((o) => o.name && o.visible && o instanceof T.Mesh);
      return ray
        .intersectObjects(available, false)
        .find((x) => x.object !== side.receptor || side.clip.distanceToPoint(x.point) >= 0)?.object.name;
    },
    update(_f, _dt, _breath, target, _u, t = 0, _delayed, d) {
      const off = !!d?.blocked;
      const state = deliveryAt(t, off),
        m = membraneProfile(state);
      side.update(t, off, state);
      glow(t, state.response);
      for (const { object, u, angle, n, i } of cargo) {
        place(m.cap(u), angle, 0, object.position, n);
        object.quaternion.setFromUnitVectors(up, n);
        object.rotateY(0.83 * i);
        if (state.flow)
          for (const [j, course] of waterCourses.entries()) {
            for (let k = 0; k < 8; k++) {
              const phase = (t - 0.81) * 1.62 - 0.051 * k + noise(i + j * 4) * 0.035;
              if (phase < 0 || phase > 0.19) continue;
              const along = phase / 0.19;
              course.course.getPointAt(smooth(0.245, 0.698, along), p);
              p.applyQuaternion(object.quaternion).add(object.position);
              p.y += Math.max(0, 0.245 - along) * 32 - Math.max(0, along - 0.698) * 28;
              const r = 0.302 * smooth(0, 0.069, along) * smooth(1, 0.92, along);
              drops.put(p.x, p.y, p.z, r);
            }
          }
      }
      drops.end();
      const version = state.advance + Number(state.opened) + state.spread;
      if (version !== last) {
        surface(
          m,
          cargo.map((c) => c.object.position),
        );
        last = version;
      }
      paint.emissiveIntensity = 0.1 + 0.13 * state.response + 0.23 * state.spread;
      s.focus(target);
    },
  };
}

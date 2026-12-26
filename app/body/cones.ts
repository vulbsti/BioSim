import * as T from "three";
import { cells, coneAt, illumination } from "../simulation/coneLight";
import { focusAt } from "../simulation/focus";
import { diorama, type InteriorScene, smooth } from "./tissue";

// A patch of central cone segments, in micrometres. Positive local y faces
// the incident light. The narrow outer segment faces the pigment epithelium.
function profile() {
  const stations = [
    [0, -32.5],
    [0.23, -32.45],
    [0.5, -32.2],
    [0.6, -31.8],
    [0.63, -27],
    [0.67, -9],
    [0.7, 9.2],
    [0.68, 10.5],
    [0.5, 10.95],
    [0.21, 11.12],
    [0.17, 11.34],
    [0.31, 11.56],
    [0.72, 11.82],
    [0.83, 12.4],
    [0.91, 15],
    [1.006, 19],
    [1, 23],
    [0.96, 26],
    [0.94, 28],
    [0.98, 29.7],
    [1, 30.9],
    [0.95, 31.2],
    [0.81, 31.48],
    [0.62, 31.7],
    [0.4, 31.85],
    [0.19, 31.96],
    [0, 32],
  ];
  return new T.LatheGeometry(
    stations.map(([r, y]) => new T.Vector2(r, y)),
    16,
  );
}
function membrane(turn: { value: number }) {
  const m = new T.MeshStandardMaterial({ roughness: 0.39, metalness: 0.04 });
  m.onBeforeCompile = (s) => {
    s.uniforms.turn = turn;
    s.vertexShader =
      "varying vec3 cellLocal; varying vec3 exposure;\n" +
      s.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\ncellLocal=position; exposure=instanceColor;",
      );
    s.fragmentShader =
      "uniform float turn; varying vec3 cellLocal; varying vec3 exposure;\n" +
      s.fragmentShader
        .replace(
          "#include <color_fragment>",
          `
      float h=cellLocal.y;
      float r=length(cellLocal.xz);
      float a=atan(cellLocal.z,cellLocal.x+.00001);
      float v=fract(exposure.g);
      float I=exposure.r;
      float ridge=sin(14.*a + .54*sin(h*.7)+v*3.);
      float grain=sin(27.*h+4.*ridge)*sin(a*32.+3.*h+v);
      float end=smoothstep(30.3,31.85,h);
      float disc=sin(h*16.)*(1.-smoothstep(.12,.54,fwidth(h)));
      vec3 wall=mix(vec3(.117,.044,.067),vec3(.235,.095,.088),v);
      vec3 inside=mix(vec3(.145,.064,.081),vec3(.28,.119,.115),v);
      inside*=.96+.1*ridge+.05*grain+.06*sin(2.21*h+v*13.);
      inside+=vec3(.09,.042,.032)*exp(-.18*(h-17.)*(h-17.));
      vec3 outer=mix(vec3(.064,.032,.054),vec3(.135,.079,.109),v);
      outer*=.97+.17*disc+.07*ridge+.11*sin(h*.23+v);
      vec3 core=mix(outer,inside,smoothstep(10.95,12.,h));
      // A rim to distinguish individual waveguides even in shadow.
      float ring=exp(-260.*(r-.746)*(r-.746));
      vec3 face=mix(wall,vec3(.045,.023,.042),r*r);
      face+=vec3(.27,.134,.073)*ring;
      face*=1.+.05*grain+.14*ridge*r+.06*sin(r*27.+2.*v);
      core=mix(core,face,smoothstep(30.9,31.5,h));
      diffuseColor.rgb=core;
      diffuseColor.a*=exposure.b;
    `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      vec3 lit=mix(vec3(1.,.345,.038),vec3(1.,.87,.32),pow(I,.8));
      float spread=sqrt(I);
      float centre=1.-smoothstep(.23,.88,r);
      float fres=1.-abs(dot(normal,normalize(vViewPosition)));
      outgoingLight*=.74+.15*end;
      outgoingLight+=vec3(.067,.061,.095)*fres*fres;
      outgoingLight=mix(outgoingLight,outgoingLight*.42+lit*.5,spread);
      outgoingLight+=lit*spread*(.1+(.13+.53*centre)*end+.15*exp(-.07*(h-15.)*(h-15.)));
      float rimView=.42+.57*smoothstep(27.,31.85,h);
      outgoingLight*=mix(.026+.91*pow(rimView,5.),1.,smoothstep(.02,.49,turn));
      outgoingLight*=1.-.31*ring*end;
      outgoingLight+=spread*vec3(.1,.045,.032)*(.5+.5*ridge)*end;

      if(exposure.g>=1.)outgoingLight+=vec3(.072,.28,.24)*pow(fres,1.64);
      #include <opaque_fragment>
    `,
        );
  };
  return m;
}
function batch(
  d: ReturnType<typeof diorama>,
  root: T.Group,
  geometry: T.BufferGeometry,
  name: string,
  opacity: number,
  turn: { value: number },
) {
  const m = membrane(turn);
  m.transparent = opacity < 1;
  m.opacity = opacity;
  m.depthWrite = !m.transparent;
  const mesh = d.add(name, new T.InstancedMesh(geometry, m, cells.length), root);
  const data = new T.Color(),
    matrix = new T.Matrix4();
  const ids: number[] = [];
  mesh.count = 0;
  return {
    mesh,
    ids,
    add(c: (typeof cells)[number], light: number, fade: number, highlight: boolean) {
      const j = mesh.count++;
      matrix.makeScale(c.radius, 1, c.radius);
      matrix.setPosition(c.x, c.shift, c.z);
      mesh.setMatrixAt(j, matrix);
      mesh.setColorAt(j, data.setRGB(light, c.shade + (highlight ? 1 : 0), fade));
      ids[j] = c.i;
    },
    finish() {
      mesh.visible = mesh.count > 0;
      mesh.boundingSphere = null;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    },
  };
}
export function coneScene(): InteriorScene {
  const d = diorama(),
    root = new T.Group();
  d.group.add(root);
  const geometry = profile(),
    turn = { value: 0 };
  const solid = batch(d, root, geometry, "mosaic", 1, turn);
  const ghost = batch(d, root, geometry, "neighbours", 0.99, turn);
  const ring = d.add(
    "",
    new T.Mesh(new T.TorusGeometry(1.22, 0.081, 6, 40), new T.MeshBasicMaterial({ color: 0x82ffee })),
    root,
  );
  ring.rotation.x = -Math.PI / 2;
  const defaultLens = focusAt(true, 0, 5.4);
  let last = "";
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const first = (b: typeof solid) => {
        if (!b.mesh.count) return;
        const hit = ray.intersectObject(b.mesh, false)[0];
        if (hit?.instanceId !== undefined) return cells[b.ids[hit.instanceId]].id;
      };
      return first(solid) ?? first(ghost);
    },
    update(_, dt, b, name, cut, t, det, study) {
      const lens = study?.optics ?? defaultLens;
      const state = name + "." + cut + "." + lens.blur;
      if (last === state) return;
      last = state;
      const tilt = cut * (Math.PI / 2 - 0.1);
      turn.value = cut;
      const scale = 1 - 0.37 * smooth(0.03, 0.7, cut);
      root.rotation.x = Math.PI / 2 - tilt;
      root.scale.setScalar(scale);
      const dy = -32 * Math.sin(tilt) * scale * (1 - smooth(0.08, 0.45, cut));
      root.position.set(0, dy, 0);
      const current = coneAt(name);
      ring.visible = !!current;
      if (current) ring.position.set(current.x, 31.7 + current.shift, current.z);
      solid.mesh.count = ghost.mesh.count = 0;
      for (const c of cells) {
        const active = current?.i === c.i;
        const visible =
          active || c.row === 0 ? 1 : 1 - smooth(0.072, 0.52, cut + 0.024 * Math.abs(c.row) - 0.2);
        if (visible <= 0.012) continue;
        const alpha = current && !active ? (0.24 - 0.14 * Math.sin(Math.PI * cut)) * visible : visible;
        const light = illumination(c, lens);
        (alpha >= 0.999 ? solid : ghost).add(c, light, alpha, active);
      }
      solid.finish();
      ghost.finish();
    },
  };
}

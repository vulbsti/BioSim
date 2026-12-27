import * as T from "three";
import { noise, cos, sin, sheet, smooth, tissue } from "./tissue";
import { scatter, type Section } from "./cells";
import { lumen, origin } from "./glomerularLining";

// A peripheral loop by the parietal side of Bowman's capsule.
// The slit, plasma and capsular space are enlarged independently.
function floor(x: number, z: number) {
  return (
    origin(x) -
    lumen(x) -
    13.45 +
    0.015 * z * z +
    0.28 * sin(0.27 * x + 0.53 * z) +
    0.14 * cos(0.46 * x - 0.13 * z)
  );
}
function cells(scene: Section) {
  const nuclei = scatter(
    scene,
    "capsule",
    new T.SphereGeometry(1, 26, 13),
    tissue(0x754661, "vessel", 0.36, 3.3, 0.06),
    64,
  );
  const seeds = [];
  for (let row = 0; row < 4; row++) {
    for (let i = -6; i <= 6; i++) {
      const n = 2200 + row * 125 + i,
        x = i * 8.2 + 3.3 * (row % 2) + 2.89 * (noise(n) - 0.5),
        z = 1.15 - row * 6.3 + 2 * (noise(n + 92) - 0.5);
      seeds.push({ x, z, v: noise(n - 51) });
      if (Math.abs(x) > 40.1 || z > 1.6) continue;
      const incline = Math.atan((floor(x + 1, z) - floor(x - 1, z)) * 0.5);
      nuclei.put(
        x,
        floor(x, z) + 0.16,
        z,
        1.21 + 0.4 * noise(n - 11),
        0.34,
        0.92,
        incline,
        -0.03 * z,
        (noise(n + 11) - 0.5) * 0.61,
      );
    }
  }
  nuclei.end();
  const film = sheet(276, 81);
  for (let i = 0; i <= film.rows; i++) {
    const x = 84 * (i / film.rows - 0.5);
    for (let j = 0; j <= film.columns; j++) {
      const z = -19 + 22.5 * Math.min(j / 78, 1);
      let a = 1e5,
        b = 1e5,
        pigment = 0;
      for (const cell of seeds) {
        const d = (x - cell.x) ** 2 + 0.99 * (z - cell.z) ** 2;
        if (d < a) {
          b = a;
          a = d;
          pigment = cell.v;
        } else if (d < b) b = d;
      }
      const rim = 1 - smooth(0.01, 0.45, Math.sqrt(b) - Math.sqrt(a));
      const bulge = 0.29 * Math.exp(-0.22 * a);
      const front = smooth(78, 81, j),
        k = i * (film.columns + 1) + j;
      film.points.setXYZ(
        k,
        x,
        floor(x, z) + bulge - 0.14 * rim - 1.42 * front,
        z + 0.15 * sin(front * Math.PI),
      );
      const shade = (0.97 + 0.18 * pigment - 0.39 * rim) * (1 - 0.48 * front);
      film.color.setXYZ(k, shade, shade * (0.87 + 0.21 * pigment), shade * 0.92);
    }
  }
  film.finish();
  scene.add("capsule", new T.Mesh(film.g, tissue(0xc68979, "edge", 0.31, 2.8, 0.079)));
}

// A short volume from the processes to the curved outer wall of the cup.
// Shade successive sections of the same fluid. The fine markings below
// the slits drift together as the new filtrate joins the existing fluid.
export function capsularSpace(scene: Section) {
  cells(scene);
  const clock = { value: 0 },
    flow = { value: 1 };
  for (let k = 0; k < 3; k++) {
    const pane = sheet(104, 18);
    const z = [-16, -8.6, -1.49][k];
    for (let i = 0; i <= pane.rows; i++) {
      const x = 84 * (i / pane.rows - 0.5);
      const base = floor(x, z);
      for (let j = 0; j <= pane.columns; j++) {
        const v = j / pane.columns;
        const y = base + (origin(x) - Math.sqrt((lumen(x) + 4.58) ** 2 - z * z) - base) * v;
        pane.points.setXYZ(i * (pane.columns + 1) + j, x, y, z + 0.21 * sin(x * 0.34 + 2 * v));
      }
    }
    pane.finish();
    const m = new T.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      opacity: [0.822, 0.54, 0.35][k],
    });
    m.forceSinglePass = true;
    m.customProgramCacheKey = () => "filtrate-velocity";
    m.onBeforeCompile = (shader) => {
      shader.uniforms.sweepTime = clock;
      shader.uniforms.outflow = flow;
      shader.vertexShader =
        "varying vec3 site; varying vec2 level;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n site=position; level=uv;",
        );
      shader.fragmentShader =
        `
      varying vec3 site;
      varying vec2 level;
      uniform float sweepTime;
      uniform float outflow;
      float salt(vec2 p){
        vec3 q=fract(p.xyx*vec3(.1711,.1177,.1493));
        q+=dot(q,q.yzx+31.75);
        return fract((q.x+q.y)*q.z);
      }
      float grained(vec2 p){
        vec2 a=floor(p),f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(salt(a),salt(a+vec2(1.,0.)),f.x),mix(salt(a+vec2(0.,1.)),salt(a+1.),f.x),f.y);
      }
      ` +
        shader.fragmentShader.replace(
          "#include <color_fragment>",
          `
        #include <color_fragment>
        float h=level.y;
        float leg=site.x/4.;
        float w=site.z+site.x*.093;
        float enter=sin(leg*6.283+site.z*.073);
        vec2 uvw=vec2(site.x*.58,7.*h);
        float bend=enter*h*h;
        float v=sweepTime*6.283185;
        uvw.y+=bend*.4+.18*sin(w*1.45-v);
        uvw.x+=.18*sin(uvw.y+w+v);
        float curl=grained(uvw*vec2(.86,.95)+vec2(-2.*sin(v),.46*cos(v)));
        vec2 grain=vec2(uvw.x+sweepTime*11.*(h*h-.92),uvw.y+sweepTime*5.2*h*h+curl*.71);
        float plume=grained(vec2(.78*grain.x,grain.y*1.5)+site.z*.39);
        float streak=grained(grain*vec2(2.05,3.8));
        float glint=smoothstep(.81,.984,grained(grain*vec2(4.77,9.15)));
        vec3 tone=mix(vec3(.04,.084,.108),vec3(.106,.245,.252),.35+.22*curl+.28*plume);
        float light=(1.-.58*h*h)*(.62+.38*plume+.19*streak);
        diffuseColor.rgb=tone*light+outflow*vec3(.25,.59,.58)*(glint*.45+smoothstep(.74,.99,streak)*.19);
        diffuseColor.a*=smoothstep(0.,.032,min(level.x,1.-level.x))*smoothstep(0.,.34,h)*(.77+streak*.26)*mix(1.,1.-smoothstep(.77,1.,h),step(-3.,site.z));
      `,
        );
    };
    const layer = scene.add("water", new T.Mesh(pane.g, m));
    layer.userData.medium = true;
    layer.renderOrder = k;
  }
  return (t: number, width: number) => {
    clock.value = t;
    flow.value = width;
  };
}

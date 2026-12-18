import * as T from "three";
import { earMesh } from "./ear";
import { canals, specimens, partition, cupPosition, ductRadius, direction, type Canal } from "./canalPaths";
import { v3, sin, cos, pi, diorama, tissue, sheet, type InteriorScene } from "./tissue";
import { turnAt } from "../simulation/headTurn";

function cast(paint: number, cut: { value: number }) {
  const wall = tissue(paint, "vessel", 0.35, 13, 0.025);
  const prev = wall.onBeforeCompile;
  wall.customProgramCacheKey = () => "canal-wall";
  wall.onBeforeCompile = (s, r) => {
    prev.call(wall, s, r);
    s.uniforms.cut = cut;
    s.vertexShader =
      "attribute float slice; varying float opened;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nopened=slice;");
    s.fragmentShader =
      "uniform float cut; varying float opened;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
    if(opened>cut)discard;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.99,.69,.32),1.-smoothstep(.022,.085,cut-opened));
    if(!gl_FrontFacing) diffuseColor.rgb*=vec3(.54,.52,.66);
  `,
      );
  };
  return wall;
}

// Enlarged membranous ducts. A small texture displacement makes
// endolymph motion visible. It cannot run through the cupula.
function duct(id: Canal, shift: { value: number }) {
  const path = canals[id],
    n = 128;
  const g = new T.TubeGeometry(path, n, 1, 28);
  const p = g.getAttribute("position"),
    uv = g.getAttribute("uv"),
    normal = g.getAttribute("normal");
  const slice = new T.BufferAttribute(new Float32Array(p.count), 1);
  const a = v3(),
    b = v3(),
    windowAxis = v3(0.098, 0.11, 1).normalize();
  for (let i = 0; i < p.count; i++) {
    const t = uv.getX(i);
    path.getPointAt(t, a);
    b.fromBufferAttribute(normal, i);
    a.addScaledVector(b, ductRadius(id, t));
    p.setXYZ(i, a.x, a.y, a.z);
    slice.setX(i, id === "lateral" && Math.abs(t - cupPosition) < 0.08 ? b.dot(windowAxis) : -0.6);
  }
  g.setAttribute("slice", slice);
  g.computeVertexNormals();
  const m = tissue(id === "lateral" ? 0x32b3b0 : 0x619bb2, "fluid", 0.22, 13, 0.012);
  const prev = m.onBeforeCompile;
  m.customProgramCacheKey = () => "fluid-lines";
  m.onBeforeCompile = (s, r) => {
    prev.call(m, s, r);
    s.uniforms.stroke = shift;
    s.vertexShader =
      "attribute float slice; varying float reveal;\n" +
      s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nreveal=slice;");
    s.fragmentShader =
      "uniform float stroke; varying float reveal;\n" +
      s.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
    if (reveal>-.12)discard;
    float t=surfaceUV.x;
    float drag=smoothstep(0.,.15,abs(t-.112))*(1.-smoothstep(.82,1.,t));
    float arc=surfaceUV.y*6.283185;
    vec3 bands=vec3(cos(arc),sin(arc),t+stroke*.058*drag);
    float vein2=tissueField(bands*vec3(9.,9.,27.)+tissueField(bands*4.)*.7);
    float streak=pow(smoothstep(.18,.91,vein2),2.);
    diffuseColor.rgb*=.55+.5*vein2;
    diffuseColor.rgb+=streak*vec3(.25,.49,.40);
    diffuseColor.rgb*=1.+.39*stroke;
  `,
      );
  };
  return new T.Mesh(g, m);
}
export function canalScene(): InteriorScene {
  const d = diorama(),
    cut = { value: 1 },
    shift = { value: 0 };
  const pieces: T.Mesh[] = [];
  const body = partition();
  for (const [key, part] of body) {
    const base =
      key === "cochlea" ? 0x8d7282 : key === "vestibule" ? 0xc1a482 : key === "lateral" ? 0xe1b076 : 0xd19579;
    const m = cast(base, cut);
    if (key === "cochlea") {
      m.transparent = true;
      m.depthWrite = false;
      m.opacity = 0.27;
    }
    pieces.push(d.add(key, new T.Mesh(part, m)));
  }
  const coil = tissue(0x866476, "vessel", 0.45, 10, 0.04);
  coil.transparent = true;
  coil.depthWrite = false;
  coil.opacity = 0.24;
  pieces.push(d.add("cochlea", new T.Mesh(earMesh("tympani"), coil)));
  for (const k of specimens) pieces.push(d.add(k, duct(k, k === "lateral" ? shift : { value: 0 })));

  // A representative utricle joins the four duct entrances and
  // the separate posterior opening deep in the vestibule.
  const core = new T.SphereGeometry(1, 42, 36);
  const p = core.getAttribute("position");
  const axis = new T.CatmullRomCurve3([
    v3(2.09, 3.83, -2.15),
    v3(2.12, 3.32, -2.67),
    v3(2.41, 2.62, -3.93),
    v3(2.7, 1.83, -5.1),
    v3(2.69, 0.87, -5.52),
    v3(2.57, -0.18, -5.98),
  ]);
  const edge = v3(),
    height = v3(),
    centre = v3(),
    tangent = v3();
  for (let i = 0; i < p.count; i++) {
    const t = (1 - p.getY(i)) / 2;
    axis.getPointAt(t, centre);
    axis.getTangentAt(t, tangent);
    edge.crossVectors(tangent, v3(0, 1, 0)).normalize();
    height.crossVectors(tangent, edge);
    const r = 0.798 - 0.08 * t;
    centre.addScaledVector(edge, r * p.getX(i)).addScaledVector(height, r * p.getZ(i));
    p.setXYZ(i, centre.x, centre.y, centre.z);
  }
  core.computeVertexNormals();
  pieces.push(d.add("vestibule", new T.Mesh(core, tissue(0x47a6a2, "fluid", 0.28, 11, 0.013))));
  const loop = canals.lateral,
    pos = loop.getPointAt(cupPosition),
    along = loop.getTangentAt(cupPosition);
  const z = along
      .clone()
      .cross(v3(0, 1, 0))
      .normalize(),
    up = z.clone().cross(along);
  const gel = sheet(25, 72),
    gold = tissue(0xf8d578, "fluid", 0.31, 11, 0.005);
  const compile = gold.onBeforeCompile;
  gold.customProgramCacheKey = () => "cupula";
  gold.onBeforeCompile = (s, r) => {
    compile.call(gold, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      float ray=.5+.5*cos(surfaceUV.y*188.49556+2.*tissueField(posLocal*8.)+2.*surfaceUV.x);
      diffuseColor.rgb*=vec3(.62,.48,.28)+smoothstep(.08,.94,surfaceUV.x)*vec3(.22,.33,.28);
      diffuseColor.rgb*=.84+.18*ray;
   `,
    );
  };
  const sensor = d.add("cupula", new T.Mesh(gel.g, gold));
  pieces.push(sensor);
  const ridge = tissue(0xe15d38, "vessel", 0.38, 38, 0.014);
  const arc: T.Vector3[] = [];
  for (let i = -12; i <= 12; i++) {
    const a = (1.18 * i) / 12;
    arc.push(
      pos
        .clone()
        .addScaledVector(up, -0.572 * cos(a))
        .addScaledVector(z, 0.572 * sin(a)),
    );
  }
  pieces.push(
    d.add("cupula", new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(arc), 46, 0.108, 16), ridge)),
  );
  const offset = v3();
  function bow(amount: number) {
    for (let i = 0, k = 0; i <= gel.rows; i++) {
      const r = i / gel.rows;
      for (let j = 0; j <= gel.columns; j++, k++) {
        const a = (j * 2 * pi) / gel.columns;
        offset
          .copy(pos)
          .addScaledVector(up, r * 0.664 * cos(a))
          .addScaledVector(z, r * 0.664 * sin(a))
          .addScaledVector(along, -0.48 * amount * (1 - r * r));
        gel.points.setXYZ(k, offset.x, offset.y, offset.z);
      }
    }
    gel.finish();
  }
  bow(0);
  const a = v3(),
    b = v3(),
    c = v3(),
    q = v3(),
    w = v3();
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      for (const hit of ray.intersectObjects(pieces, false)) {
        const m = hit.object as T.Mesh,
          g = m.geometry;
        const slice = g.getAttribute("slice");
        if (slice && hit.face) {
          const p = g.getAttribute("position"),
            f = hit.face;
          q.copy(hit.point);
          m.worldToLocal(q);
          T.Triangle.getBarycoord(
            q,
            a.fromBufferAttribute(p, f.a),
            b.fromBufferAttribute(p, f.b),
            c.fromBufferAttribute(p, f.c),
            w,
          );
          const dist = slice.getX(f.a) * w.x + slice.getX(f.b) * w.y + slice.getX(f.c) * w.z;
          if (dist > (body.get(m.name) === g ? cut.value : -0.12)) continue;
        }
        return m.name;
      }
    },
    update(_f, _dt, _b, target, opening, t = 0.36, _delayed, study) {
      d.focus(target);
      const response = turnAt(t, study?.turn);
      const amount = response.stimulus * (study?.earLeft === false ? -1 : 1);
      cut.value = 1.11 - 1.22 * opening;
      shift.value = amount;
      gold.emissive.setRGB(0.14, 0.054, 0.012).multiplyScalar(0.8 + 0.72 * amount);
      bow(amount);
    },
  };
}

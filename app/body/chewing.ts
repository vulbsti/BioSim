import { chewHit, jawMuscles, salivaPath } from "./cheek";
import { oralVestibule } from "./oralVestibule";
import { indicator } from "../simulation/parotid";
import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { chewingAt, jaws, type Chewing } from "./jaw";
import { bite } from "./bite";
import { diorama, tissue, noise, sheet, pi, sin, cos, smooth, bump, v3, type InteriorScene } from "./tissue";
import type { Section } from "./cells";
// Local oral vestibule. Keep the ring of the reference duct fixed.
// The curved cheek continues into the side of the mouth. Its surface
// and the smaller cut edge are illustrations aligned to that outlet.
function papilla(s: Section, parent: T.Group, outlet: T.Vector3) {
  const form = (close: boolean) => {
    const face = sheet(126, 58);
    for (let i = 0; i <= face.rows; i++) {
      const a = (2 * pi * i) / face.rows;
      const range = close ? 38 : 4.9 + 1.72 * sin(a) + 1.24 * cos(3 * a);
      for (let j = 0; j <= face.columns; j++) {
        const u = j / face.columns,
          k = i * (face.columns + 1) + j;
        const r = 0.73 + (range - 0.73) * u ** 1.7;
        const z = 1.08 * r * cos(a),
          y = 1.15 * r * sin(a);
        const lip = 0.55 * bump((r - 1.46 - 0.087 * cos(a * 2)) / 0.65);
        const fold = 0.16 * sin(a * 14 + 0.4 * cos(r)) * bump((r - 2.61) / 2.34) + 0.074 * cos(r * 7 + a * 7);
        const neck = 0.167 * bump((r - 0.73) / 0.21);
        const wall = 2.46 * smooth(1.9, 6.78, r) + 0.41 * cos(0.73 * y + 0.18 * z) * smooth(3, 11, r);
        const arch = (0.91 * z - 0.39 * y) * (1 - smooth(1.46, 4.44, r));
        const wrap = close ? 19.88 * smooth(5, 14, -z) : 0;
        const p =
          outlet.x + 0.105 + wall + neck - lip + fold + 0.16 * sin(y * 0.68) * sin(0.61 * z) + arch - wrap;
        face.points.setXYZ(k, p, outlet.y + y, outlet.z + z);
        const band = 0.018 * sin(14 * r + 8 * a) + 0.034 * sin(y * 9 + 2.4 * z) + 0.069 * noise(i * 51 + j);
        const light = 0.69 + 0.37 * lip + band - 0.9 * neck - 0.12 * cos(2 * a) * bump((r - 3.2) / 2.29);
        face.color.setXYZ(k, light, light * (0.79 + 0.15 * lip), light * (0.86 + 0.17 * lip));
      }
    }
    face.finish();
    const m = s.add(
      close ? "papilla" : "saliva",
      new T.Mesh(face.g, tissue(0xe89086, "mucosa", 0.259, 1.54, 0.088)),
      parent,
    );
    m.userData.reference = close ? "parotid-papilla" : "papilla-section";
    return m;
  };
  const close = form(true),
    cut = form(false);
  const lumen = s.add(
    "papilla",
    new T.Mesh(new T.CircleGeometry(0.94, 40), tissue(0x631d20, "vessel", 0.49, 1.26, 0.074)),
    parent,
  );
  lumen.position.copy(outlet);
  lumen.position.x += 0.46;
  lumen.quaternion.setFromUnitVectors(v3(0, 0, 1), v3(-1, -0.39, 0.91).normalize());
  lumen.scale.x = 1.32;
  return (inside: boolean, cheek: boolean) => {
    close.visible = inside;
    cut.visible = !inside && !cheek;
    lumen.visible = inside;
  };
}

type Food = ReturnType<ReturnType<typeof bite>>;
// Pick a vertex once in the grain coordinates of the exposed piece.
// Use that identical vertex after each crush and during reversal.
function contactPiece(solids: Food) {
  const piece = solids[12];
  const p = piece.rest;
  let best = -Infinity,
    k = 0;
  for (let j = 0; j < p.count; j++) {
    const score = p.getX(j) + 0.81 * p.getY(j) + 0.29 * p.getZ(j);
    if (score > best) {
      best = score;
      k = j;
    }
  }
  return { piece, index: k };
}

// Keep the outlet at one point on the cheek and in the cutaway. The
// colored wave reads from gland to mouth. The lumen is enlarged to see it.
function fluid(s: Section, g: T.Group, wash: { value: T.Vector4 }, meshes?: BodyMeshes) {
  const curve = salivaPath(meshes);
  const duct = tissue(0xffffff, "vessel", 0.32, 2.6, 0.038);
  duct.vertexColors = true;
  const pipe = new T.TubeGeometry(curve, 84, 1.25, 17);
  const positions = pipe.getAttribute("position") as T.BufferAttribute;
  const bind = positions.clone();
  const light = new T.BufferAttribute(new Float32Array(3 * pipe.attributes.position.count), 3);
  pipe.setAttribute("color", light);
  const vessel = s.add("saliva", new T.Mesh(pipe, duct), g);
  vessel.userData.reference = "left-parotid-duct";

  const start = curve.getPoint(1);
  const port = papilla(s, g, start);
  const cheekLining = oralVestibule(s, g, start);
  const paint = tissue(0xaddbda, "fluid", 0.105, 1.68, 0.026);
  paint.transparent = true;
  paint.opacity = 0.67;
  paint.depthWrite = false;
  paint.vertexColors = true;
  const prepare = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "saliva";
  paint.onBeforeCompile = (s, r) => {
    prepare.call(paint, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec3 direction=normalize(vViewPosition);
      vec3 glossy=normalize(mix(normal,normalize(vNormal)*faceDirection,.78));
      vec3 light=reflect(-direction,glossy);
      float rim=pow(clamp(1.-abs(dot(glossy,direction)),0.,1.),1.7);
      float edge=pow(1.-abs(light.y-.23)*.48,21.);
      float glint=pow(max(0.,dot(light,normalize(vec3(-.42,.64,.61)))),10.);
      float sparkle=pow(max(0.,dot(light,normalize(vec3(.73,.37,.57)))),64.);
      outgoingLight=outgoingLight*.47+vec3(.089,.197,.226)+vec3(.58,.93,1.)*(rim+.51*edge)+vec3(1.,.98,.86)*(glint+3.2*sparkle);
      diffuseColor.a*=.49+.88*rim+.6*edge+glint+sparkle;
      #include <opaque_fragment>
    `,
    );
  };
  const stream = sheet(62, 24);
  const water = s.add("saliva", new T.Mesh(stream.g, paint), g);
  water.userData.reference = "saliva-film";
  let landing: ReturnType<typeof contactPiece> | undefined;
  return (q: Chewing, solids: Food, inside: boolean, cheek: boolean, width: number, lining: boolean) => {
    port(inside, cheek);
    cheekLining(q, !inside && !cheek, lining);
    vessel.visible = cheek;
    if (!landing) {
      landing = contactPiece(solids);
      water.userData.piece = landing.piece.i;
      water.userData.index = landing.index;
    }
    for (let i = 0; i <= 84; i++) {
      const u = i / 84;
      const flow =
        width * Math.pow(0.5 + 0.5 * cos((u - q.t * 5.4) * 2 * pi), 5) * (1 - smooth(0.71, 0.86, q.t));
      // The duct lies on the moving cheek. Both ends stay fixed at
      // their gland and outlet, with room for the contracting muscle.
      const arc = smooth(0, 0.27, u) * (1 - smooth(0.66, 0.97, u));
      for (let j = i * 18; j < i * 18 + 18; j++) {
        positions.setX(j, bind.getX(j) + arc * (0.96 + 4.18 * q.pressure + 0.44 * q.lateral));
        light.setXYZ(j, 0.137 + 0.243 * flow, 0.47 + 0.53 * flow, 0.454 + 0.603 * flow);
      }
    }
    light.needsUpdate = true;
    positions.needsUpdate = true;
    pipe.computeBoundingSphere();
    pipe.computeVertexNormals();

    const end = v3().fromBufferAttribute(landing.piece.pos, landing.index);
    const wet = width * (1 - smooth(0.676, 0.774, q.t));
    wash.value.set(end.x, end.y, end.z, width * (0.43 + 3.8 * q.wet));
    water.visible = wet > 0.01;
    if (!water.visible) return;
    const distance = end.distanceTo(start);
    const direction = v3().subVectors(end, start).normalize();
    const across = v3()
      .crossVectors(direction, v3(0, 0, 1))
      .normalize();
    const normal = v3().crossVectors(across, direction).normalize();
    const bulge = cos(2 * pi * (q.t * 5.4 - 1));
    for (let i = 0; i <= stream.rows; i++) {
      const u = i / stream.rows;
      const axis = v3().lerpVectors(start, end, u);
      const fall = sin(pi * u);
      axis.y -= fall * (0.12 + distance * 0.047) + 0.25 * sin(2 * pi * u) * fall;
      axis.x -= fall * (0.88 + 0.12 * sin(q.t * 16));
      axis.z += fall * 0.28 * sin(4 * u - q.t * 11) + fall * 0.14 * sin(8.7 * u - q.t * 18);
      const crest = 0.5 + 0.5 * cos((u + 1 - q.t * 5.4) * 2 * pi);
      const drop = 1.02 * bump((1 - u) / 0.105) * (0.65 + 0.34 * q.wet);
      const droplet = bump((u + 0.41 - q.t * 5.4 + Math.round(q.t * 5.4 - 0.41 - u)) / 0.079);
      const separation = smooth(5.9, 16, distance);
      const r =
        wet *
        ((0.157 + 0.092 * crest + 0.032 * sin(u * 13 - q.t * 57)) * (1 - 0.39 * separation) +
          (0.23 + 0.12 * separation) * droplet +
          (0.48 + 0.105 * bulge) * bump(u / 0.078) +
          0.889 * drop);
      for (let j = 0; j <= stream.columns; j++) {
        const k = i * (stream.columns + 1) + j,
          a = (2 * pi * j) / stream.columns;
        const x = r * cos(a),
          y = (r + wet * 0.18 * drop) * sin(a);
        stream.points.setXYZ(
          k,
          axis.x + across.x * x + normal.x * y,
          axis.y + across.y * x + normal.y * y,
          axis.z + across.z * x + normal.z * y,
        );
        const light = 0.52 + 0.31 * crest + 0.86 * bump((sin(a - u + 3 * q.t) - 0.31) / 0.2) + 0.18 * drop;
        stream.color.setXYZ(k, light * 0.81, light, light * 1.09);
      }
    }
    stream.finish();
    stream.g.boundingSphere = null;
  };
}

export function chewingScene(meshes?: BodyMeshes): InteriorScene {
  const s = diorama(),
    group = new T.Group();
  s.group.add(group);
  group.position.set(-16, -1535, -43);
  const wash = { value: new T.Vector4() };
  const mouth = jaws(s, group, meshes),
    fragments = bite(s, group, mouth.gap, mouth.tongueAt, "bite", wash),
    wet = fluid(s, group, wash, meshes),
    muscles = jawMuscles(s, group, meshes);
  let old = -1,
    oldMode = "";
  return {
    group: s.group,
    pick: (ray) => chewHit(ray, group),
    dispose: s.dispose,
    update(_f, _dt, _phase, target, _opening, at = 0.09, _beat, study) {
      const q = chewingAt(at);
      muscles(q, !!study?.cheek);
      const sample = study?.collection ?? "example";
      const mode =
        (study?.papilla ? "mouth" : study?.cheek ? "cheek" : "teeth") +
        sample +
        (target === "buccal" ? "-lining" : "");
      if (at !== old || mode !== oldMode) {
        mouth.update(q);
        wet(q, fragments(q), !!study?.papilla, !!study?.cheek, indicator(sample).width, target === "buccal");
        oldMode = mode;
        old = at;
      }
      s.focus(target);
      mouth.reveal(study?.cheek ? 0 : at, target, study?.lumen);
    },
  };
}

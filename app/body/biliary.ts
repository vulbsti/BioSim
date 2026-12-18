import * as T from "three";
import { refine } from "../pulse/refine";
import type { BodyMeshes } from "./anatomy";
import { diorama, tissue, v3, smooth, sat, type InteriorScene } from "./tissue";
import { conduit, current, type Point } from "./ducts";
import type { Frame } from "./model";

// Atlas millimetres. FJ3079 spans the duct above AND below the cystic
// junction. Do not identify the entire mesh as the common hepatic duct.
// These knots approximate the centre of the duodenum (FJ2573).
const bend: Point[] = [
  [-28, 1140, 43],
  [-41, 1140, 31],
  [-49, 1135, 19],
  [-54, 1124, 15],
  [-54, 1111, 15],
  [-53, 1098, 16],
  [-49, 1085, 22],
  [-41, 1075, 25],
  [-29, 1075, 30],
  [-15, 1077, 37],
  [-4, 1080, 38],
  [4, 1087, 40],
  [14, 1097, 40],
];
const junction: Point = [-42, 1100, 20];
export function ductState(f: Frame) {
  const amount = f.gut + f.gutFat + f.gutProtein;
  return {
    pouch: Math.cbrt(0.18 + (0.82 * f.bileStore) / 100),
    bile: sat(f.bileRelease / 1.45),
    enzyme: sat(f.lipase / 1.6),
    food: sat(amount / 13),
    flow: sat((f.emptying + f.proteinOutflow + f.fatOutflow) / 1.6),
  };
}
export function biliaryScene(meshes?: BodyMeshes): InteriorScene {
  const scene = diorama();
  const { group, add } = scene;
  const { structures } = meshes ?? {};
  const shells: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[] = [];
  const clock = { value: 0 },
    bile = { value: 0 },
    juice = { value: 0 };
  function anatomy(
    key: string,
    source: T.BufferGeometry | undefined,
    color: number,
    opacity: number,
    levels = 0,
  ) {
    if (!source) return;
    const paint = tissue(color, "muscle", 0.34, 1.2, 0.24);
    paint.vertexColors = false;
    // A lobulated exocrine surface on the existing pancreatic outline.
    if (key === "pancreas") {
      const base = paint.onBeforeCompile;
      paint.customProgramCacheKey = () => "exocrine-lobules";
      paint.onBeforeCompile = function (shader, r) {
        base.call(this, shader, r);
        shader.fragmentShader = shader.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
        vec3 at=posLocal*.23+marbling;
        float first=12.,second=12.;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
          vec3 id=vec3(i,j,k), pt=floor(at)+id;
          vec3 feature=id-fract(at)+.1+.8*vec3(hashPatch(pt),hashPatch(pt+.31),hashPatch(pt+4.22));
          float dist=dot(feature,feature);
          second=min(second,max(first,dist)); first=min(first,dist);
        }
        float seams=1.-smoothstep(.01,.09,second-first+.035*(pores-.5));
        float lobule=1.-smoothstep(.08,.8,first);
        bumpHeight+=lobule*1.8-seams*.84;
        diffuseColor.rgb*=.77+.29*lobule-.22*seams;
        diffuseColor.rgb+=vec3(.11,.074,.038)*pow(seams,3.);
        #include <roughnessmap_fragment>
        `,
        );
      };
    }
    paint.side = T.FrontSide;
    paint.depthWrite = false;
    paint.transparent = true;
    paint.opacity = opacity;
    const mesh = add(key, new T.Mesh(levels ? refine(source, levels) : source.clone(), paint));
    mesh.renderOrder = key === "hepatic" ? 1 : 2;
    shells.push(mesh);
    return mesh;
  }
  anatomy("hepatic", meshes?.get("liver")?.geometry, 0x984435, 0.14);
  anatomy("pancreas", meshes?.get("pancreas")?.geometry, 0xec9b63, 0.4);
  const bowel = anatomy("outlet", structures?.get("FJ2573"), 0xe78d75, 0.48, 2);
  // A short rippling highlight follows the orientation of each duct in
  // the source model. Neither the speed nor the width is a flow reading.
  function tree(key: string, geo: T.BufferGeometry, kind: "branches" | "neck" | "main" | "pancreatic") {
    const pancreas = kind === "pancreatic";
    const paint = tissue(
      pancreas ? 0x24c4b0 : kind === "branches" ? 0x98a542 : 0xc7c446,
      "vessel",
      0.29,
      0.9,
    );
    const base = paint.onBeforeCompile;
    paint.customProgramCacheKey = () => "biliary-" + kind;
    const path =
      kind === "branches"
        ? "-posLocal.y-.4*abs(posLocal.x+24.)"
        : pancreas
          ? "-posLocal.x-.32*(posLocal.y-1112.)"
          : kind === "neck"
            ? "posLocal.x-posLocal.y"
            : "-posLocal.y";
    paint.onBeforeCompile = function (s, r) {
      base.call(this, s, r);
      Object.assign(s.uniforms, {
        ductTime: clock,
        level: pancreas ? juice : bile,
        light: { value: new T.Color(pancreas ? 0xadfff9 : 0xfaff6a) },
      });
      s.fragmentShader =
        "uniform float ductTime,level;uniform vec3 light;\n" +
        s.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `
       #include <emissivemap_fragment>
       float path=${path};
       float glint=pow(max(0.,.5+.5*cos(path*.36-ductTime*4.4+.2*medium)),3.5);
       totalEmissiveRadiance+=light*level*(.08+.94*glint);
       diffuseColor.rgb*=.64+.39*level;
     `,
        );
    };
    const g = refine(geo, pancreas ? 2 : 1);
    const points = g.getAttribute("position"),
      normals = g.getAttribute("normal");
    // Widen the tree just enough to keep the smallest branches legible.
    const r = pancreas ? 0.4 : kind === "branches" ? 0.16 : 0.32;
    for (let i = 0; i < points.count; i++)
      points.setXYZ(
        i,
        points.getX(i) + normals.getX(i) * r,
        points.getY(i) + normals.getY(i) * r,
        points.getZ(i) + normals.getZ(i) * r,
      );
    g.boundingSphere = null;
    add(key, new T.Mesh(g, paint));
  }
  for (const [id, g] of structures ?? []) {
    if (id === "FJ1896") tree("juice", g, "pancreatic");
    else if (id === "FJ3079") tree("bile", g, "main");
    else if (id === "FJ3080") tree("bile", g, "neck");
    else if (/^FJ(307[12]|308[89]|3090|3096|310[34589]|3110|3123)$/.test(id)) tree("hepatic", g, "branches");
  }
  const pouchG = structures?.get("FJ2817");
  const pouch = pouchG
    ? add("reservoir", new T.Mesh(refine(pouchG, 2), tissue(0x8aaf43, "vessel", 0.25, 0.83, 0.13)))
    : undefined;
  const pivot = v3(-29, 1168, 37);
  if (pouch) pouch.geometry.translate(-pivot.x, -pivot.y, -pivot.z);
  const chyme = current(0xa75f27, 0xf6b85a, 4.5, 0.4);
  const meal = add(
    "outlet",
    new T.Mesh(
      conduit(bend, (t) => 6.2 * smooth(0, 0.12, t) * smooth(1, 0.91, t) + 0.4, 72, 24),
      chyme.paint,
    ),
  );
  const conduitTemplate = meal.geometry.getAttribute("position").clone();
  const line = new T.CatmullRomCurve3(bend.map((p) => v3(...p)));
  const centers = Array.from({ length: 73 }, (_, i) => line.getPointAt(i / 72));
  // The meshes do not describe a continuous shared opening. The last
  // few millimetres to the medial wall are an illustrated join.
  const outlet = current(0xb9d956, 0xf7ffa6, 1.2);
  add(
    "bile",
    new T.Mesh(
      conduit([junction, [-45, 1099, 19], [-48, 1097, 18], [-50, 1094, 17]], 1.64, 20),
      outlet.paint,
    ),
  );
  const meeting = current(0x7bd9bd, 0xbbfff0, 1.3);
  add("juice", new T.Mesh(conduit([[-37, 1106, 23], [-39, 1104, 21], junction], 1.12, 20), meeting.paint));
  const pickables = group.children.filter(
    (p): p is T.Mesh => p instanceof T.Mesh && !shells.includes(p as (typeof shells)[number]),
  );
  return {
    group,
    dispose: scene.dispose,
    pick(ray) {
      const front = ray.intersectObjects(
        pickables.filter((m) => m.visible),
        false,
      )[0];
      const cover = ray.intersectObjects(shells, false)[0];
      if (
        front &&
        (!cover ||
          cover.distance > front.distance ||
          (cover.object as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material.opacity < 0.66)
      )
        return front.object.name;
      return cover?.object.name;
    },
    update(f, dt, _breath, target, opening, elapsed) {
      const s = ductState(f);
      scene.focus(target);
      clock.value = elapsed ?? clock.value + dt;
      bile.value = s.bile;
      juice.value = s.enzyme * (0.15 + 0.85 * s.food);
      for (const mesh of shells) {
        const normal = mesh === bowel ? 0.4 : mesh.name === "hepatic" ? 0.18 : 0.33;
        mesh.material.opacity = target
          ? mesh.name === target
            ? 0.8
            : 0.04
          : 0.95 + opening * (normal - 0.95);
      }
      if (pouch) {
        pouch.position.copy(pivot);
        const wave = 1 + 0.018 * s.bile * Math.sin(clock.value * 1.3);
        pouch.scale.set(s.pouch * wave, s.pouch, s.pouch / wave);
      }
      outlet.update(dt, s.bile, 1.3);
      meeting.update(dt, juice.value, 1.3);
      meal.visible = s.food > 0.001;
      if (meal.visible) {
        chyme.update(dt, s.flow, 0.7);
        const p = meal.geometry.getAttribute("position");
        for (let i = 0; i <= 72; i++) {
          const c = centers[i],
            scale = Math.sqrt(s.food) * (0.89 + 0.13 * Math.cos(0.51 * i - clock.value * 2.3));
          for (let j = i * 25; j < i * 25 + 25; j++)
            p.setXYZ(
              j,
              c.x + (conduitTemplate.getX(j) - c.x) * scale,
              c.y + (conduitTemplate.getY(j) - c.y) * scale,
              c.z + (conduitTemplate.getZ(j) - c.z) * scale,
            );
        }
        p.needsUpdate = true;
        meal.geometry.boundingSphere = null;
      }
    },
  };
}

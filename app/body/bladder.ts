import * as T from "three";
import { diorama, sheet, pi, sin, cos, sat, smooth, tissue, type InteriorScene } from "./tissue";
import { conduit, current, type Point } from "./ducts";
import { waterState } from "./water";

// Keep the base and outlet in place as the dome expands. This is a
// representative sagittal depth and frontal opening. Display dimensions
// saturate for long runs, while the amount stored remains uncapped.
export function fullness(amount: number) {
  const v = sat(amount / 780);
  const distension = Math.cbrt(v);
  return {
    radius: 23 + 26 * distension,
    height: 27 + 65 * distension,
    wall: 6.4 - 3.85 * distension,
    fold: 1.9 - 1.68 * distension,
    fluid: Math.min(1, Math.sqrt(amount / 55)),
  };
}

export function bladderScene(neck?: { radius: number; squeeze: number }): InteriorScene {
  const scene = diorama();
  const dome = sheet(70, 130),
    lining = sheet(70, 130),
    lips = [sheet(70, 8), sheet(70, 8)];
  const section = sheet(70, 95);
  const outer = tissue(0xa64843, "muscle", 0.35, 0.73);
  const inner = tissue(0xdc856d, "mucosa", 0.34, 0.9);
  const edge = tissue(0xef9f74, "edge", 0.38, 0.6);
  const liquid = tissue(0xe6aa39, "fluid", 0.24, 0.48);
  const gloss = liquid.onBeforeCompile;
  const surface = { value: new T.Vector4() },
    volume = { value: 0 };
  liquid.customProgramCacheKey = () => "bladder-fluid";
  liquid.onBeforeCompile = function (shader, renderer) {
    gloss.call(this, shader, renderer);
    shader.uniforms.inlets = surface;
    shader.uniforms.volume = volume;
    shader.fragmentShader =
      "uniform vec4 inlets;uniform float volume;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
       vec2 samplePos=posLocal.xy;
       vec2 origin=vec2(sign(samplePos.x)*inlets.x,inlets.y);
       float dist=distance(samplePos,origin);
       float side=step(0.,samplePos.x);
       float sweep=6.283185*inlets.z;
       float arrival=.5+.5*sin(sweep+side*3.14159-.24*dist);
       float flow=sin(.81*dist-5.*sweep+1.8*medium);
       float wake=(1.-smoothstep(1.,28.,dist))*pow(arrival,2.)*inlets.w;
       float gloss=pow(.5+.5*flow,4.)*wake;
       float edge=pow(abs(2.*surfaceUV.y-1.),5.);
       float contours=.5+.5*sin(10.*surfaceUV.y+4.*surfaceUV.x+sin(samplePos.y*.2+sweep)*1.35);
       outgoingLight=outgoingLight*(.76+.22*contours)+vec3(.79,.62,.26)*(gloss+.34*edge+.085*contours);
       diffuseColor.a*=min(1.,.22+.64*volume+.45*edge+.26*wake);
       #include <opaque_fragment>`,
      );
  };
  liquid.transparent = true;
  liquid.opacity = 0.54;
  liquid.depthWrite = false;
  const base = -35;
  const water = scene.add("urine", new T.Mesh(section.g, liquid));
  water.renderOrder = 2;
  scene.add("wall", new T.Mesh(dome.g, outer));
  scene.add("lining", new T.Mesh(lining.g, inner));
  const seams = lips.map((lip) => scene.add("wall", new T.Mesh(lip.g, edge)));
  const output = current(0x8a442c, 0xffc454, 1.6);
  const urethra: Point[] = [
    [0, -34.4, 1],
    [0, -39, 2],
    [0, -46, 5],
    [0, -58, 6],
  ];
  const stem = scene.add(
    "outlet",
    new T.Mesh(
      conduit(urethra, (t) => 4.4 - 1.74 * t),
      output.paint,
    ),
  );
  stem.visible = !neck;
  for (let j = 0; j < 4; j++) {
    const ring = scene.add(
      "outlet",
      new T.Mesh(new T.TorusGeometry(5.4, 0.87, 8, 24), tissue(0xb55144, "vessel", 0.39, 0.74)),
    );
    ring.position.set(0, -35 - j * 1.07, 2);
    ring.rotation.x = pi / 2;
    ring.visible = !neck;
  }
  const incoming = current(0xc47a4d, 0xffdb76, 2.6);
  const inlet = [-1, 1].map((side) => {
    const duct = conduit(
      [
        [side * 44, 54, -26],
        [side * 46, 30, -29],
        [side * 43, 3, -32],
        [side * 29, -10, -27],
        [side * 13, -20, -10],
      ],
      (t) => 2.43 + 0.37 * cos(t * 14),
      68,
    );
    const points = duct.attributes.position.array.slice();
    scene.add("ureters", new T.Mesh(duct, incoming.paint));
    const mouth = scene.add(
      "ureters",
      new T.Mesh(new T.TorusGeometry(2.74, 0.72, 9, 26), tissue(0xe89970, "vessel", 0.24, 0.76)),
    );
    const cap = scene.add(
      "ureters",
      new T.Mesh(new T.SphereGeometry(2.53, 16, 13), tissue(0x6a2718, "vessel", 0.33, 0.7)),
    );
    return { side, duct, points, mouth, cap };
  });

  const feed = inlet.map(({ side }) => {
    const geo = conduit(
      [
        [0, 0, 0],
        [-side * 1.8, 1.4, 3],
        [-side * 4, 3.5, 6.9],
        [-side * 5, 8.4, 10.8],
      ],
      (t) => 1.27 * (1 - t) + 0.63 * sin(t * pi),
    );
    const mat = current(0xe69f46, 0xffdf87, 1.45);
    mat.paint.transparent = true;
    mat.paint.opacity = 0.85;
    mat.paint.depthWrite = false;
    const jet = scene.add("ureters", new T.Mesh(geo, mat.paint));
    return { jet, mat };
  });
  function shape(amount: number, opening: number) {
    const { radius, height, wall, fold, fluid } = fullness(amount);
    const a = opening * pi * 0.5;
    volume.value = fluid;
    const insideHeight = height - wall * 1.67;
    water.visible = amount > 0.01 && opening > 0.006;
    for (const seam of seams) seam.visible = opening > 0.001;
    for (let i = 0; i <= dome.rows; i++) {
      const theta = (pi * i) / dome.rows,
        t = 0.5 - 0.5 * cos(theta);
      const width = sin(theta) * (0.84 + 0.23 * t);
      const collar = neck ? 1 - smooth(0.0001, 0.031, t) : 0;
      const body = Math.hypot(radius * width, 6.2 * collar),
        inside = Math.hypot((radius - wall) * width, (neck?.radius ?? 0) * collar);
      const cap = base + t * height,
        bed = base + wall * 0.78 * (1 - collar) + insideHeight * t;
      for (let j = 0; j <= dome.columns; j++) {
        const v = j / dome.columns,
          angle = a + (pi * 2 - 2 * a) * v,
          k = i * (dome.columns + 1) + j;
        const sx = sin(angle),
          sz = cos(angle);
        const rippling =
          sin(18 * angle + 1.7 * sin(3.1 * theta + 4 * angle)) +
          0.71 * cos(13 * theta + 3 * angle) +
          0.4 * sin(26 * theta - 7 * angle);
        // Keep the smooth triangle at the base free of deep folds.
        const creases = width * fold * rippling * smooth(0.03, 0.35, t + 0.16 * (1 + sz));
        const r = body + 0.14 * creases,
          innerRadius = inside - creases;
        dome.points.setXYZ(k, r * sx, cap, 0.89 * r * sz);
        const band =
          1 +
          (0.074 + 0.24 * (neck?.squeeze ?? 0)) * cos(67 * t + 0.71 * rippling + 2 * angle) +
          0.041 * sin(30 * angle + 14 * theta);
        dome.color.setXYZ(k, band, 0.94 * band, 0.88 * band);
        lining.points.setXYZ(k, innerRadius * sx, bed, 0.89 * innerRadius * sz);
        const c = 0.95 - 0.12 * rippling;
        lining.color.setXYZ(k, c, c * 0.96, 0.88 * c);
      }
      for (let n = 0; n < 2; n++) {
        const lip = lips[n],
          index = i * (dome.columns + 1) + n * dome.columns;
        for (let j = 0; j <= lip.columns; j++) {
          const k = i * (lip.columns + 1) + j,
            s = j / lip.columns;
          const wave = sin(s * pi * 9 + 0.4 * sin(4 * theta));
          lip.points.setXYZ(
            k,
            dome.points.getX(index) * (1 - s) + lining.points.getX(index) * s,
            cap * (1 - s) + bed * s,
            dome.points.getZ(index) * (1 - s) + lining.points.getZ(index) * s + 0.19 * sin(s * pi),
          );
          lip.color.setXYZ(
            k,
            0.89 + 0.09 * wave,
            s > 0.7 ? 0.92 : 0.64 + 0.21 * wave,
            s > 0.7 ? 0.94 : 0.67 + 0.14 * wave,
          );
        }
      }
      for (let j = 0; j <= section.columns; j++) {
        const s = (2 * j) / section.columns - 1,
          k = i * (section.columns + 1) + j;
        // The body collapses around its contents. Keep the cut film
        // attached to the folded wall, even at a low stored volume.
        const lo = i * (dome.columns + 1),
          hi = lo + dome.columns;
        const u = 0.5 - 0.5 * s;
        section.points.setXYZ(
          k,
          lining.points.getX(lo) * (1 - u) + lining.points.getX(hi) * u,
          bed,
          lining.points.getZ(lo) * (1 - u) + lining.points.getZ(hi) * u + 2.12 * width * (1 - s * s),
        );
      }
    }
    for (const g of [dome, lining, ...lips, section]) g.finish();
    inlet.forEach(({ side, duct, points, mouth, cap }, i) => {
      const t = 0.2;
      const y = base + wall * 0.78 + insideHeight * t;
      const width = (radius - wall) * 0.8 * (0.84 + 0.23 * t);
      const x = side * width * 0.56,
        z = -0.89 * width * 0.82 + 1.2;
      mouth.position.set(x, y, z);
      mouth.rotation.set(-0.31, -side * 0.55, 0);
      cap.position.set(x, y, z - 0.5);
      cap.scale.set(1, 0.72, 0.48);
      feed[i].jet.position.set(x, y, z + 0.75);
      surface.value.x = Math.abs(x);
      surface.value.y = y;
      const p = duct.attributes.position;
      for (let j = 0; j <= 68; j++) {
        const t = smooth(0.26, 1, j / 68);
        for (let k = 0; k <= 12; k++) {
          const idx = j * 13 + k;
          p.setXYZ(
            idx,
            points[idx * 3] + t * (x - side * 13),
            points[idx * 3 + 1] + t * (y + 20),
            points[idx * 3 + 2] + t * (z + 10),
          );
        }
      }
      p.needsUpdate = true;
      duct.boundingSphere = null;
    });
  }
  let last = -1,
    cut = -1,
    wave = 0,
    at = -1,
    emptyTime = 0,
    preEmpty = 0;
  return {
    group: scene.group,
    dispose: scene.dispose,
    pick(ray) {
      const hits = ray.intersectObjects(
        scene.group.children.filter((m) => m.visible && m.name),
        false,
      );
      const first = hits[0];
      if (first?.object === water) {
        const back = hits.find((h) => h.object !== water);
        if (back?.object.name === "ureters" || back?.object.name === "outlet") return back.object.name;
        // Thin edges of the amber film lie over the exposed folds.
        const uv = first.uv;
        if (uv && Math.abs(uv.y - 0.5) > 0.29 && back?.object.name === "lining") return "lining";
      }
      return first?.object.name;
    },
    update(f, dt, _, selection, opening) {
      scene.focus(selection);
      const state = waterState(f);
      // Animate only the one-off change to empty at the current instant.
      // Scrubbing to any other frame samples its exact stored amount.
      if (at !== f.time || dt === 0 || state.stored > 0) emptyTime = 0;
      else if (last > 0 && emptyTime === 0 && f.voided > 0) {
        preEmpty = last;
        emptyTime = 1;
      }
      at = f.time;
      emptyTime = Math.max(0, emptyTime - dt * 0.92);
      const amount = emptyTime ? preEmpty * smooth(0, 1, emptyTime) : state.stored;
      if (neck) {
        outer.emissive.setRGB(0.14, 0.028, 0.013).multiplyScalar(neck.squeeze);
        edge.emissive.setRGB(0.28, 0.04, 0.012).multiplyScalar(neck.squeeze);
      }
      if (neck || last !== amount || opening !== cut) {
        shape(amount, opening);
        last = amount;
        cut = opening;
      }
      output.update(dt, emptyTime > 0 ? 1 : 0, 4);
      const speed = state.outflow;
      incoming.update(dt, 0.21 + 0.79 * speed, speed * 2.4);
      wave += dt * speed * 0.82;
      surface.value.z = wave;
      surface.value.w = speed;
      for (const [i, { jet, mat }] of feed.entries()) {
        const strength = Math.pow(0.5 + 0.5 * sin(wave * 2 * pi + pi * i), 3);
        jet.visible = strength > 0.04 && opening > 0.52 && state.leaving > 0 && amount > 9;
        jet.scale.setScalar(0.33 + strength * (0.51 + speed * 0.85));
        mat.update(dt, strength, 1.9);
      }
    },
  };
}

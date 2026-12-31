import * as T from "three";
import { diorama, sheet, tissue, sin, cos, pi, noise, v3, type InteriorScene } from "./tissue";
import { scatter, smallBall, type Section } from "./cells";
import { capillarySection } from "./loopReturn";

type WaterInk = ReturnType<typeof waterInk>;

// Render two independent signed balances on the surfaces. A single advancing
// tracer from gut to cell would be wrong even qualitatively: the two net
// transfers can have opposite signs. The speed of the wash is illustrative.
function waterInk() {
  const uniforms = {
    waterTime: { value: 0 },
    toTissue: { value: 0 },
    selectedShift: { value: 0 },
    toCells: { value: 0 },
  };
  function paint(m: T.MeshStandardMaterial, face: "plasma" | "tissue" | "cell" | "wall") {
    const base = m.onBeforeCompile;
    m.customProgramCacheKey = () => "mixed-water-" + face;
    m.onBeforeCompile = (s, r) => {
      base(s, r);
      Object.assign(s.uniforms, uniforms);
      s.fragmentShader =
        `uniform float waterTime, toTissue, toCells, selectedShift;
      float fluxBand(float amount, float d, float n, float v){
        float rate = min(1., sqrt(abs(amount)));
        float phase=fract(d*.086*sign(amount)-6.*waterTime+n);
        float a=smoothstep(.04,.53,phase)*(1.-smoothstep(.53,.68,phase));
        return rate*a*(.42+.68*v);
      }\n` +
        s.fragmentShader.replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
      vec3 p=posLocal;
      float d=p.x+5.6-1.28*sin(.113*p.y-.48)-.38*cos(.27*p.y);
      float c=p.x-1.1-.039*p.y*p.y;
      float scallop=.105*marbling+.063*medium+.017*pores+.063*sin(p.y*.78)+.041*sin(1.82*p.y)+.046*cos(p.y*.35);
      float a=fluxBand(toTissue, d, scallop,medium)*(1.-smoothstep(3.,9.,abs(d+1.6)));
      // Return includes lymph. Show the net decrease in the tissue and
      // gain in the plasma without portraying a reverse jet through a pore.
      if (toTissue<0.) a*=smoothstep(.43,2.8,abs(d-.48));
      float b=fluxBand(toCells,c, scallop+.39,medium)*(1.-smoothstep(3.5,9.,abs(c-1.)));
      b*=1.-smoothstep(9.,16.,abs(p.y));
      ${face === "plasma" || face === "wall" ? "b=0.;" : face === "cell" ? "a=0.;" : ""}
      if(selectedShift>0.5){
      if(selectedShift<1.5)b=0.;else a=0.;
    }
    float intensity=min(1.,max(a,b)*(selectedShift>.5?1.69:1.21));
      vec3 tint=vec3(.024,.57,.84);
      diffuseColor.rgb=mix(diffuseColor.rgb,tint,intensity*.86);
      totalEmissiveRadiance+=intensity*vec3(.022,.27,.43)+pow(intensity,5.)*vec3(.16,.35,.36);
      roughnessFactor=clamp(roughnessFactor-.17*intensity,.11,.65);
      ${
        face === "plasma"
          ? `
        float slip=fract(4.*waterTime);
        vec3 band=vec3(.95*p.x,.15*p.y,.87*p.z)+medium*.29;
        float stream=mix(tissueField(band-vec3(0.,4.8*slip,0.)),
          tissueField(band+vec3(0.,4.8*(1.-slip),0.)),smoothstep(.0,1.,slip));
        float trail=1.-smoothstep(.018,.069,abs(stream-.59));
        diffuseColor.rgb*=.68+.72*stream+.14*trail;
        diffuseColor.a=opacity*(.62+.32*intensity+.15*medium);
        totalEmissiveRadiance+=vec3(.052,.083,.099)*trail;
      `
          : face === "tissue"
            ? `
        float film=tissueField(vec3(.27*p.x,.53*p.y, .21*p.z+.25*sin(6.283185*waterTime))+.55*medium);
        float glint=1.-smoothstep(.007,.058,abs(film-.53));
        diffuseColor.rgb*=.65+.56*film;
        diffuseColor.a=opacity*(.58+.38*intensity+.16*medium);
        totalEmissiveRadiance+=glint*vec3(.026,.071,.067);
      `
            : ""
      }
      `,
        );
    };
    return m;
  }
  return { paint, uniforms };
}

// A representative cell abuts a film of interstitial fluid. The cap bows
// backwards as the cut opens. Its rim, liquid face and pick geometry share
// the same outline, including the small indents around its neighbours.
function livingCell(scene: Section, ink: WaterInk, x: number, y: number, scale: number, index: number) {
  const main = index === 0;
  const coat = ink.paint(tissue(main ? 0xdf9370 : 0xac6956, "mucosa", 0.36, 2.4, 0.163), "cell");
  const cytosol = ink.paint(tissue(main ? 0xba744c : 0x7b413c, "edge", 0.32, 3.28, 0.134), "cell");
  const edge = ink.paint(tissue(main ? 0xffce8d : 0xdc9672, "edge", 0.3, 4.7, 0.112), "cell");
  const label = "interior";
  const n = main ? 108 : 64;
  const add = (rows: number, m: T.Material) => {
    const g = sheet(rows, n);
    const mesh = scene.add(label, new T.Mesh(g.g, m));
    return { ...g, mesh };
  };
  const skin = add(main ? 53 : 26, coat),
    lip = add(7, edge),
    slice = add(main ? 41 : 16, cytosol);
  const seed = 3.21 * index;
  const z = main ? 0 : -2.1;
  const side = scale * (main ? 11.82 : 12.25),
    up = scale * 13.29;
  let previous = -1;
  return (cut: number) => {
    if (cut === previous) return;
    previous = cut;
    const start = 1.51 * cut;
    const radius = sin(start),
      height = cos(start) * 9.64;
    slice.mesh.visible = lip.mesh.visible = cut > 0.001;
    for (let j = 0; j <= n; j++) {
      const angle = (2 * pi * j) / n;
      const irregular =
        1 +
        0.032 * cos(6 * angle + seed) +
        0.034 * cos(3 * angle + seed + 0.8) +
        0.015 * sin(9 * angle - seed) +
        0.012 * cos(15 * angle + 2 * seed);
      const u = side * irregular * cos(angle),
        v = up * irregular * sin(angle);
      const fold = 0.26 * sin(8 * angle + seed) + 0.12 * sin(5 * angle + seed) + 0.061 * cos(21 * angle - 1);
      for (let i = 0; i <= skin.rows; i++) {
        const t = start + ((pi - start) * i) / skin.rows;
        const r = sin(t);
        const a =
          r * (1 + 0.024 * sin(6 * t) * cos(5 * angle + seed) + 0.012 * sin(14 * t) * sin(13 * angle)) * 1.01;
        const k = i * (n + 1) + j;
        skin.points.setXYZ(k, x + u * a, y + v * a, z + scale * (9.64 * cos(t) + fold * r));
        const lum = (main ? 0.94 : 0.77) + 0.091 * sin(7 * t + 3 * angle + seed);
        skin.color.setXYZ(k, lum, lum, lum);
      }
      const w =
        radius *
        (0.024 * sin(6 * start) * cos(5 * angle + seed) + 0.012 * sin(14 * start) * sin(13 * angle) + 1) *
        1.01;
      const h = height + fold * radius;
      for (let i = 0; i <= lip.rows; i++) {
        const t = i / lip.rows,
          k = i * (n + 1) + j,
          a = w * (1 - 0.052 * t);
        lip.points.setXYZ(k, x + u * a, y + v * a, z + scale * (h + 0.19 * sin(pi * t) - 0.08 * t));
        const lum = 0.62 + 0.51 * sin(pi * t) + 0.1 * sin(89 * angle + seed);
        lip.color.setXYZ(k, lum, lum, lum);
      }
      for (let i = 0; i <= slice.rows; i++) {
        const t = i / slice.rows,
          k = i * (n + 1) + j,
          a = w * 0.948 * t;
        const texture =
          0.31 * cos(3 * angle + 7 * t) + 0.13 * sin(6 * angle + 17 * t) + 0.072 * cos(13 * angle - 23 * t);
        slice.points.setXYZ(
          k,
          x + u * a,
          y + v * a,
          z + scale * (height + fold * radius * t - 0.08 + (texture * t - 1.22) * (1 - t * t)),
        );
        const lum = 0.76 + 0.25 * sin(pi * t) + 0.11 * texture;
        slice.color.setXYZ(k, lum, lum, lum);
      }
    }
    for (const g of [skin, lip, slice]) g.finish();
  };
}

// Keep the nucleus and smaller organelles behind the same physical cut.
// They carry no model quantities of their own.
function contents(scene: Section) {
  const label = "interior";
  const dense = tissue(0x642746, "vessel", 0.36, 5.3, 0.23);
  const shell = new T.SphereGeometry(1, 54, 36);
  const position = shell.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i),
      y = position.getY(i),
      z = position.getZ(i);
    const irregular =
      1 +
      0.048 * sin(3 * x + 4 * y + 1.2 * z) +
      0.034 * cos(8 * x + 2 * z) * sin(2 * y + 3 * z) +
      0.012 * sin(19 * y - 3 * x);
    position.setXYZ(i, x * irregular, y * irregular, z * irregular);
  }
  shell.computeVertexNormals();
  const nuclei = scatter(scene, label, shell, dense, 6);
  nuclei.put(14.65, 1.87, 0.27, 4.41, 5.05, 2.16, -0.79);
  nuclei.put(11.2, 26, -2, 4.71, 3.4, 2.51, 0.16);
  nuclei.put(14.5, -25, -1.91, 5.3, 4.16, 2.26, -0.61);
  nuclei.put(36.4, 9, -2, 3.87, 4.22, 2.54, 0.27);
  nuclei.put(33.47, -15, -2, 4.96, 3.97, 2.24, -0.93);
  nuclei.end();
  const inner = scatter(
    scene,
    label,
    new T.SphereGeometry(1, 24, 14),
    tissue(0x411832, "vessel", 0.36, 3.81),
    2,
  );
  inner.put(13.85, 2.44, 2.19, 1.42, 1.25, 0.41, 0.77);
  inner.put(16.5, 0.95, 2.07, 0.83, 0.66, 0.26, -0.53);
  inner.end();
  const cistern = tissue(0xb35753, "vessel", 0.31, 5.34, 0.16);
  const globules = scatter(scene, label, smallBall(), tissue(0xe8996b, "vessel", 0.32, 5.87), 1720);
  // Layered curved membranes around the nucleus.
  for (let i = 0; i < 10; i++) {
    const curl: T.Vector3[] = [];
    const turn = 0.17 * sin(i * 2.63);
    for (let j = 0; j < 35; j++) {
      const a = (i < 5 ? 1.72 : 3.76) + j * (0.038 + 0.016 * noise(5 * i)) + turn;
      const radius =
        5.22 +
        0.5 * (i % 5) +
        0.14 * sin(8 * a + i * 0.43) -
        0.3 * cos(a * 3.2) +
        0.081 * sin(a * 18 + 0.51 * i);
      const x = 14.65 + radius * cos(a),
        y = 1.87 + radius * sin(a);
      const z = 0.47 + 0.18 * cos(a * 7) + 0.13 * (i % 2);
      curl.push(v3(x, y, z));
      if (j % 3 === 1) globules.put(x, y, z + 0.17, 0.086 + 0.048 * noise(i * j + 1));
    }
    scene.add(label, new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(curl), 35, 0.2, 7), cistern));
  }
  const mito = tissue(0x9f3a25, "vessel", 0.27, 6.9, 0.19);
  const crista = scatter(
    scene,
    label,
    new T.SphereGeometry(1, 11, 6),
    tissue(0xf29144, "vessel", 0.32, 5.7),
    170,
  );
  for (let i = 0; i < 17; i++) {
    const a = (2 * pi * (i + 0.29 * sin(7.3 * i))) / 17;
    const r = (i % 3 === 0 ? 0.59 : 0.82) + 0.04 * noise(31 * i);
    const x = 12.3 + 10.81 * r * cos(a),
      y = 12.5 * r * sin(a);
    if (x > 8 && Math.hypot(x - 14.65, y - 1.87) < 7.8) continue;
    const curve: T.Vector3[] = [];
    const rot = a + pi * 0.5 + 0.71 * (noise(i) - 0.5);
    const extent = 1.61 + 1.89 * noise(i * 41);
    for (let j = 0; j < 23; j++) {
      const u = (j / 22 - 0.5) * extent,
        offset = 0.21 * cos(u * 2.2 + i * 0.9);
      const px = x + cos(rot) * u - sin(rot) * offset,
        py = y + sin(rot) * u + cos(rot) * offset;
      curve.push(v3(px, py, 0.71));
      if (j % 3 === 2)
        crista.put(
          px,
          py,
          0.71 + 0.53 * sin((pi * j) / 22) ** 0.35,
          0.084,
          0.38 * sin((pi * j) / 22) ** 0.4,
          0.12,
          rot + 0.08 * sin(j),
        );
    }
    scene.add(label, new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(curve), 29, 0.53, 11), mito));
  }
  crista.end();
  for (let i = 0; i < 345; i++) {
    const r = Math.sqrt(noise(i + 3)) * 0.89;
    const a = 2 * pi * noise(i * 7.42);
    const x = 12.25 + 11.72 * r * cos(a),
      y = 13.39 * r * sin(a);
    if (Math.hypot(x - 14.65, y - 1.87) > 4.72)
      globules.put(x, y, 0.11 + noise(i * 8.8) * 0.39, 0.084 + 0.174 * noise(i * 17) ** 6);
  }
  // Adjacent cells have their own organelles at a lower level of detail.
  const granules = scatter(
    scene,
    label,
    new T.SphereGeometry(1, 14, 8),
    tissue(0x984224, "vessel", 0.31, 5.5, 0.12),
    98,
  );
  const tint = scatter(
    scene,
    label,
    new T.SphereGeometry(1, 15, 10),
    tissue(0x481c37, "vessel", 0.33, 5.5, 0.12),
    12,
  );
  const ribbons = scatter(scene, label, new T.TorusGeometry(1, 0.041, 5, 36, 1.88), cistern, 40);
  for (const [index, [x, y]] of [
    [11.2, 26],
    [14.5, -25],
    [36.4, 9],
    [33.47, -15],
  ].entries()) {
    const seed = 23.61 * index;
    tint.put(x + 0.6, y - 0.83, 0.24, 1.17, 1.06, 0.31);
    tint.put(x - 1.6, y + 0.54, 0.11, 0.64, 0.71, 0.16);
    for (let j = 0; j < 8; j++) {
      const w = 5.63 + (j % 4) * 0.5;
      ribbons.put(
        x,
        y,
        -1.5 + 0.086 * j,
        w * 0.91,
        w + 0.63,
        w,
        seed + (j < 4 ? 0 : pi) + 0.086 * sin(2.71 * j),
      );
    }
    for (let i = 0; i < 19; i++) {
      const a = ((i + 0.31 * noise(seed + 3.1 * i)) * 2 * pi) / 19;
      const r = 7 + 2.16 * noise(i + seed);
      granules.put(
        x + r * cos(a),
        y + 1.13 * r * sin(a),
        -1.41,
        0.29 + 0.23 * noise(seed + i * 2.81),
        1.43 + 0.51 * sin(seed + 1.62 * i),
        0.41,
        a + 0.58 * cos(seed + 1.9 * i),
      );
    }
    for (let i = 0; i < 228; i++) {
      const a = 2 * pi * noise(seed + i + 83),
        r = 4.8 + 5.18 * noise(8 * i + seed);
      globules.put(
        x + r * cos(a),
        y + 1.12 * r * sin(a),
        -1.87 + 0.36 * noise(i),
        0.064 + 0.25 * noise(i * 9.28) ** 7,
      );
    }
  }
  tint.end();
  granules.end();
  ribbons.end();
  globules.end();
}

function interstitium(scene: Section, ink: WaterInk) {
  const bed = sheet(86, 88);
  for (let i = 0; i <= bed.rows; i++)
    for (let j = 0; j <= bed.columns; j++) {
      const x = 104 * (j / bed.columns - 0.5),
        y = 85 * (i / bed.rows - 0.5);
      const k = i * (bed.columns + 1) + j;
      bed.points.setXYZ(
        k,
        x,
        y,
        -12.53 +
          1.12 * sin(0.51 * x + 0.32 * y) +
          1.26 * cos(0.13 * x - 0.26 * y) +
          0.32 * cos(0.85 * y - 0.31 * x),
      );
      const light = 0.72 + 0.18 * sin(0.14 * x - 0.11 * y);
      bed.color.setXYZ(k, light, light, light);
    }
  bed.finish();
  scene.add("", new T.Mesh(bed.g, tissue(0x5a2431, "mucosa", 0.53, 2.9, 0.24)));
  const strands = tissue(0xc47a62, "vessel", 0.36, 4.5, 0.12);
  for (let i = 0; i < 42; i++) {
    const track: T.Vector3[] = [];
    const startX = 48 * (noise(i + 43) - 0.5);
    const incline = (noise(i + 871) - 0.5) * 2.5;
    for (let j = 0; j <= 48; j++) {
      const y = 78 * (j / 48 - 0.5);
      track.push(
        v3(
          startX + incline * y + 1.6 * sin(i + 0.41 * y) + 0.52 * cos(y * 0.83 + i),
          y,
          -6.53 + 2.13 * cos(4 * i + 0.23 * y),
        ),
      );
    }
    scene.add(
      "tissue",
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(track), 63, 0.061 + 0.172 * noise(3 * i + 1), 6),
        strands,
      ),
    );
  }
  // Fluid between the endothelial face and the neighbouring membrane.
  const film = ink.paint(tissue(0x4d938f, "fluid", 0.205, 2.37, 0.088), "tissue");
  film.transparent = true;
  film.depthWrite = false;
  film.opacity = 0.85;
  // A ray through the centre of an even-height viewport lies precisely
  // along y=0. Keep that scan line inside the fluid triangles. On a
  // shared edge both perspective intersection tests can round away.
  const layer = sheet(185, 79);
  for (let i = 0; i <= layer.rows; i++)
    for (let j = 0; j <= layer.columns; j++) {
      const y = 84 * (i / layer.rows - 0.5),
        u = j / layer.columns;
      const x = -5.1 + 1.32 * sin(0.113 * y - 0.48) + 0.44 * cos(0.27 * y) + u * 35;
      const wave =
        0.28 * sin(2.8 * x - 0.54 * y) + 0.24 * cos(0.92 * y - 0.99 * x) + 0.18 * cos(0.44 * y - 2.31 * x);
      const h = 1.17 + 0.62 * sin(0.32 + 0.15 * y) - 2.2 * u - wave * 0.55 - 0.046 * (x + 3) ** 2;
      layer.points.setXYZ(i * (layer.columns + 1) + j, x, y, Math.max(-7.2, h));
    }
  layer.finish();
  scene.add("tissue", new T.Mesh(layer.g, film));
}

export function bodyWaterScene(): InteriorScene {
  const scene = diorama(0.237);
  const ink = waterInk();
  const { vessel, cells } = capillarySection(scene, (m, k) =>
    ink.paint(m, k === "plasma" ? "plasma" : "wall"),
  );
  interstitium(scene, ink);
  const walls = [
    livingCell(scene, ink, 12.25, 0, 1, 0),
    livingCell(scene, ink, 11.5, 26.7, 0.95, 1),
    livingCell(scene, ink, 14.31, -26.15, 0.96, 2),
    livingCell(scene, ink, 35.42, 10.61, 1.05, 3),
    livingCell(scene, ink, 34.61, -16.57, 0.96, 4),
  ];
  contents(scene);
  // Keep both sides of an inspected boundary in place. The other
  // exchange can have the opposite sign and must not bleed into it.
  function boundary(id: string) {
    const pair = new Set<T.Material>();
    scene.group.traverse((m) => {
      if (m instanceof T.Mesh && (m.name === "tissue" || m.name === id)) pair.add(m.material);
    });
    return pair;
  }
  const blood = boundary("vessel"),
    cell = boundary("interior");
  return {
    ...scene,
    update(f, _dt, _breath, target, opening, phase = 0) {
      const shift = target === "plasma-shift" ? 1 : target === "cell-shift" ? 2 : 0;
      scene.focus(target, shift === 1 ? blood : shift === 2 ? cell : undefined);
      ink.uniforms.selectedShift.value = shift;
      ink.uniforms.waterTime.value = phase;
      ink.uniforms.toTissue.value = f.tissueShift / 9.5;
      ink.uniforms.toCells.value = f.cellShift / 3.2;
      vessel(opening);
      cells(phase);
      for (const wall of walls) wall(opening);
    },
  };
}

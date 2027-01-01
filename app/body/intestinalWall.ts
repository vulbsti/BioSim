import { foldSurface, rootMap, wetSurface, clearanceShader } from "./intervillus";
import { columnFrame } from "./absorbingCell";
import { nearbyVilli, surfaceCells, entryCell } from "./villusPatch";
import type { intestinalCurrent } from "./intestinalCurrent";
import {
  cellExit,
  washContact,
  tipContact,
  closestWash,
  liquidPoint,
  visibleWash,
  portalPoint,
} from "./villusContact";
import { inTransit, type Crossing, type CrossingPart } from "./absorptionStudy";
import type { Study } from "./depth";
import { inVillus, villusCore, villusSleeve, nearbyTissue } from "./selectedVillus";
import { passageGrid } from "./villusSite";
import * as T from "three";
import { scatter, spot, type Section } from "./cells";
import type { Frame } from "./model";
import type { IntestinalRow, intestinalState } from "./intestine";
import { cos, sin, pi, noise, sat, smooth, sqrt, min, max, tissue, type sheet } from "./tissue";

function projections(close = false) {
  // Wider at the root, thin towards the edges. A light rounded tip turns
  // into a darker cleft between neighbours at the foot of each projection.
  const g = new T.LatheGeometry(
    [
      [0.002, -0.35],
      [0.74, -0.24],
      [0.565, 0.105],
      [0.49, 0.27],
      [0.45, 0.52],
      [0.43, 0.7],
      [0.404, 0.825],
      [0.335, 0.923],
      [0.198, 0.98],
      [0, 1],
    ].map(([r, y]) => new T.Vector2(r, y)),
    close ? 36 : 14,
  );
  const n = g.getAttribute("normal"),
    p = g.getAttribute("position"),
    c = new T.BufferAttribute(new Float32Array(p.count * 3), 3);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i),
      tip = smooth(-0.2, 1, y);
    const pt = inVillus(x, y, z);
    p.setXYZ(i, pt.x, pt.y, pt.z);
    // The flattened, curved shape no longer has the normals of a solid
    // of revolution. Match the normal to both distorted tangents.
    const ring = new T.Vector3(n.getZ(i), 0, -n.getX(i));
    const length = new T.Vector3().crossVectors(new T.Vector3().fromBufferAttribute(n, i), ring);
    const tangent = (d: T.Vector3) => inVillus(x + 0.001 * d.x, y + 0.001 * d.y, z + 0.001 * d.z).sub(pt);
    const normal = new T.Vector3().crossVectors(tangent(ring), tangent(length)).normalize();
    if (y > 0.99) normal.set(0, 1, 0);
    n.setXYZ(i, normal.x, normal.y, normal.z);
    c.setXYZ(i, 0.54 + 0.46 * tip, 0.32 + 0.61 * tip, 0.31 + 0.52 * tip);
  }
  g.setAttribute("color", c);
  g.normalizeNormals();
  return g;
}

export function wallMaterial(detail = false, liquidEdge = false) {
  const m = tissue(0xf7a489, "mucosa", detail ? 0.29 : 0.315, 9.65, detail ? 0.004 : 0.013);
  m.side = detail ? T.DoubleSide : T.FrontSide;
  const compile = m.onBeforeCompile;
  m.userData.exchange = { value: 0 };
  m.userData.waterInGut = { value: 0 };
  m.userData.cutCell = { value: new T.Matrix4() };
  m.customProgramCacheKey = () =>
    detail ? "local-epithelium" : liquidEdge ? "wet-epithelium" : "intestinal-epithelium";
  m.onBeforeCompile = (shader, renderer) => {
    compile.call(m, shader, renderer);
    // Sample a different part of the texture for each root, independent
    // of shortening and of whether this projection is isolated.
    shader.fragmentShader = "varying float villusPhase;\n" + shader.fragmentShader;
    shader.vertexShader =
      "varying float villusPhase;\n" +
      shader.vertexShader.replace(
        "posLocal=position;",
        "posLocal=position;villusPhase=fract(13.71*instanceMatrix[3].x);posLocal.z+=villusPhase*7.;",
      );
    if (liquidEdge) {
      if (!detail) {
        shader.vertexShader =
          "attribute vec3 transfer;varying vec3 delivery;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\ndelivery=transfer;",
          );
        shader.fragmentShader = "varying vec3 delivery;\n" + shader.fragmentShader;
      }
      shader.uniforms.waterInGut = m.userData.waterInGut;
      shader.uniforms.level = m.userData.level;
      shader.uniforms.rowStep = m.userData.rowStep;
      shader.vertexShader =
        "attribute vec3 immersion; varying float nearWash; varying vec3 foldPoint;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
      #include <begin_vertex>
      nearWash=min(immersion.x,min(immersion.y,immersion.z));
      foldPoint=(instanceMatrix*vec4(position,1.)).xyz;`,
        );
      shader.fragmentShader =
        clearanceShader +
        "uniform float waterInGut; varying float nearWash;\n" +
        shader.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
       #include <roughnessmap_fragment>
       float wetEdge=nearWash<2.6?gapToLiquid(foldPoint):3.;
       float film=1.-smoothstep(.045,.49,wetEdge+.095*(pores-.5));
       vec3 liquidColor=mix(vec3(.35,.129,.021),vec3(.028,.265,.36),waterInGut);
       float meniscus=1.-smoothstep(.016,.117,abs(wetEdge-.108+.033*(pores-.5)));
       diffuseColor.rgb=mix(diffuseColor.rgb,liquidColor,film*.83);
       diffuseColor.rgb+=mix(vec3(.366,.183,.072),vec3(.171,.369,.383),waterInGut)*meniscus;
       bumpHeight+=.59*meniscus+.43*film;
       roughnessFactor=max(.12,roughnessFactor-.155*film);
       ${
         detail
           ? `if(opacity<.96)totalEmissiveRadiance+=mix(vec3(.7,.38,.061),vec3(.1,.57,.67),waterInGut)*meniscus;`
           : `
// A narrow response at the contact follows the same parcel down
// the projection. Keep adjacent tissue and unoccupied roots quiet.
if (delivery.z>0.) {
  float front=abs(posLocal.y-delivery.y);
  float glow=delivery.z*(1.-smoothstep(.055,.31+fwidth(posLocal.y),front));
  vec3 color=delivery.x<.5 ? vec3(1.,.55,.048) : delivery.x<1.5 ? vec3(1.,.238,.143)
    : delivery.x<2.5 ? vec3(1.,.79,.48) : vec3(.097,.61,.88);
  diffuseColor.rgb+=color*glow*.97;
  totalEmissiveRadiance+=color*glow*.34;
}`
       }`,
        );
    }
    if (detail) {
      shader.uniforms.exchange = m.userData.exchange;
      shader.uniforms.cutCell = m.userData.cutCell;
      shader.vertexShader =
        "varying vec3 surfaceVillus;\n" +
        shader.vertexShader.replace("posLocal=position;", "posLocal=position;surfaceVillus=position;");
      shader.fragmentShader =
        "varying vec3 surfaceVillus;uniform float exchange;uniform mat4 cutCell;\n" +
        shader.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
       if(opacity>.96){
          if(surfaceVillus.y<-.195)discard;
          if(exchange>.5)diffuseColor.a*=smoothstep(-.195,.069,surfaceVillus.y);
          else if(surfaceVillus.y<.02)discard;
       }
                if(opacity<.96){
          if(surfaceVillus.y<-.04 || surfaceUV.y>.392)discard;
          float edge=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));
          float facing=pow(clamp(edge,0.,1.),3.7);
          totalEmissiveRadiance+=vec3(.18,.84,.67)*facing;
        }
       if(exchange>.5){
         vec3 cellSpace=(cutCell*vec4(surfaceVillus,1.)).xyz;
         if(cellSpace.x>-.92 && abs(cellSpace.y)<1.07 && abs(cellSpace.z)<.93+.085*cellSpace.y+.42*max(0.,cellSpace.x)) discard;
       }
       vec3 locus=surfaceVillus*vec3(27.,43.,32.);
       float band=tissueField(locus+pores*.54);
       float cell=1.-smoothstep(.04,.23,abs(band-.41));
       diffuseColor.rgb*=.92+.14*band-.21*cell;

       bumpHeight+=.17*band-.42*cell;
       #include <roughnessmap_fragment>
      `,
        );
    }
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `

    // Faint loops visible through the wet surface. Their paths are
    // illustrative. The vessels inside a selected villus have geometry.
    float phi=6.283185*(surfaceUV.x+villusPhase);
    float winding=phi*2.+.94*sin(posLocal.y*6.+marbling+villusPhase*6.283185)+.76*medium;
    float loop=abs(cos(winding-.68))*.065+.81+.11*(marbling-.44);
    float field=sin(winding)*.168+.31*smoothstep(loop-.11,loop+.05,posLocal.y)+.036*pores;
    float haze=1.-smoothstep(.014,.091,abs(field));
    float branch=(1.-smoothstep(.008,.024,abs(field)))*(1.-smoothstep(.09,.18,fwidth(field)));
    diffuseColor.rgb*=vec3(.98+.09*haze,1.-.24*haze-.27*branch,1.-.17*haze-.19*branch);
    float crown=smoothstep(.48,1.,posLocal.y);
    // Neighbouring projections shade the flank. Exposed crowns scatter
// the warm light, and show the smaller return loops through the surface.
float body=smoothstep(.12,.89,posLocal.y+.11*(medium-.5));
float shoal=smoothstep(.42,.85,marbling*.75+medium*.35);
diffuseColor.rgb*=mix(vec3(.51,.35,.29),vec3(1.16,1.18,1.06),body);
float blush=sin(4.*phi+.86*sin(posLocal.y*11.+medium)+1.6*marbling);
float arcade=abs(blush*.3+.56*smoothstep(.77+.07*marbling,.973,posLocal.y)+.085*(pores-.5));
float lace=(1.-smoothstep(.014,.083,arcade))*(1.-smoothstep(.05,.35,fwidth(arcade)));
diffuseColor.rgb*=vec3(1.,1.-.31*lace,1.-.22*lace);
diffuseColor.rgb*=mix(vec3(.96,.84,.9), vec3(1.,1.12,1.08),shoal);
    diffuseColor.rgb+=vec3(.041,.027,.014)*crown;
    float cap=1.-smoothstep(.02,.085,abs(tissueField(posLocal*vec3(25.,56.,29.)+.43*pores)-.46));
    float cells=cap*(1.-smoothstep(.013,.051,fwidth(posLocal.y)));
    diffuseColor.rgb*=1.-.205*cells;
    bumpHeight-=.21*cells;
    bumpHeight+=.13*haze;
    float folds=sin(14.*phi+sin(32.*posLocal.y)*.66+medium*2.3);
    bumpHeight+=.055*folds*(1.-smoothstep(.62,.92,posLocal.y));
    #include <roughnessmap_fragment>
    roughnessFactor+=.04*medium-.093*crown;`,
    );
  };
  return m;
}

// Area and time are illustrative. The number of villi and number of
// crossings in this sample are not measurements of a patch of intestine.
export function intestinalWall(
  scene: Section,
  body: T.Group,
  inner: ReturnType<typeof sheet>,
  contour: IntestinalRow[],
  inside: boolean,
  surface: ReturnType<typeof sheet>,
  current: ReturnType<typeof intestinalCurrent>,
  fold: T.MeshStandardMaterial,
) {
  const { across, along } = passageGrid;
  const pile = scene.add(
    "villi",
    new T.InstancedMesh(projections(), wallMaterial(false, true), across * along),
    body,
  );
  const level = wetSurface(surface, pile.material);
  const sleeve = villusSleeve();
  const selected = scene.add(
    "selectedVillus",
    new T.InstancedMesh(sleeve.geometry, wallMaterial(true, true), 1),
    body,
  );
  const core = inside ? villusCore(scene, body, cellExit()) : undefined;
  {
    selected.material.emissive.setHex(0x642413);
    // Same wet boundary as the surrounding field. The opened view
    // has a separate film for replaying a crossing at this site.
    for (const field of ["waterInGut", "level", "rowStep"])
      selected.material.userData[field] = pile.material.userData[field];
    selected.geometry.setAttribute(
      "immersion",
      new T.InstancedBufferAttribute(new Float32Array(3).fill(3), 3),
    );
    selected.renderOrder = 3;
    selected.material.forceSinglePass = true;
    selected.visible = false;
    selected.raycast = () => {};
  }
  pile.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const immersion = new T.InstancedBufferAttribute(new Float32Array(pile.count * 3), 3).setUsage(
    T.DynamicDrawUsage,
  );
  pile.geometry.setAttribute("immersion", immersion);
  // Material, height and intensity of a parcel at this wet projection.
  const transfer = new T.InstancedBufferAttribute(new Float32Array(pile.count * 3), 3).setUsage(
    T.DynamicDrawUsage,
  );
  pile.geometry.setAttribute("transfer", transfer);
  // Distances at the root, middle and tip use the moving liquid, including ripples.
  const sampleHeights = [0, 0.5, 1].map((t) => inVillus(0, t, 0)),
    qAt = new T.Vector3(),
    uvAt = new T.Vector2(),
    prevUV = new T.Vector2(),
    crossing = new T.Vector2();
  function wetEdge(i: number, matrix: T.Matrix4) {
    const e = matrix.elements;
    const lateral = Math.sqrt(e[1] * e[1] + e[9] * e[9]);
    let previous: number | undefined;
    let edgeHeight: number | undefined;
    for (let j = 0; j < 3; j++) {
      qAt.copy(sampleHeights[j]).applyMatrix4(matrix);
      const w = liquidPoint(surface, contour, qAt.x, qAt.z, uvAt, scratch);
      const level = w ? qAt.y - w.y : 3;
      // Center the shadow on the surface intersection, not a pair of
      // dark spots where sampled points happen to flank the liquid.
      if (w) {
        const extent = 0.19 + lateral * (j === 0 ? 0.72 : j === 1 ? 0.49 : 0.22);
        if (Math.abs(level) < extent) current.touch(uvAt, 0.85 * smooth(extent, 0, Math.abs(level)));
        if (previous !== undefined && previous * level < 0) {
          const k = previous / (previous - level);
          edgeHeight = (j - 1 + k) * 0.5;
          crossing.lerpVectors(prevUV, uvAt, k);
          current.touch(crossing, 1);
        }
        prevUV.copy(uvAt);
      }
      previous = w ? level : undefined;
      immersion.array[3 * i + j] = level;
    }
    return edgeHeight;
  }
  const sugar = scatter(scene, "uptake", new T.TorusGeometry(0.74, 0.22, 5, 6), spot(0xffda52, 0.63), 1024);
  const amino = scatter(scene, "uptake", new T.OctahedronGeometry(1, 0), spot(0xff9274, 0.55), 1024);
  const lipid = scatter(scene, "uptake", new T.SphereGeometry(1, 7, 5), spot(0xffefbc, 0.41), 1024);
  const water = scatter(scene, "uptake", new T.SphereGeometry(1, 7, 5), spot(0x84eafa, 0.42), 1024);
  for (const [shape, set] of Object.entries({ sugar, amino, lipid, water })) {
    set.mesh.userData.form = shape;
    body.add(set.mesh);
  }
  const markers = [sugar, amino, lipid, water];
  let showing = false;
  const explain = (value: boolean) => {
    showing = value;
    for (const set of markers) set.mesh.visible = value && set.mesh.count > 0;
    if (value) {
      // Keep the receiving surface visible. Fully fading it would make
      // the illustrative markers appear to travel across empty space.
      pile.material.opacity = 0.78;
      pile.material.depthWrite = true;
    }
  };
  const crown = inVillus(-0.19, 0.91, 0.02);
  const terminal = new T.Vector3(),
    puddle = new T.Vector3(),
    scratch = new T.Vector3();
  const head = new T.Vector2(),
    tail = new T.Vector2();
  const m = new T.Matrix4(),
    tint = new T.Color();
  const sites = Array.from({ length: pile.count }, (_, i) => {
    const u = (Math.floor(i / across) + 0.04 + 0.92 * noise(i + 671.4)) / along;
    const a = ((i % across) + 0.09 + 0.82 * noise(i + 19.1)) / across;
    const row = Math.floor(u * inner.rows),
      column = Math.floor(a * inner.columns);
    // Match the diagonal of the indexed sheet. A root doesn't slide over
    // the top or float away from a steep fold as its radius changes.
    const x = u * inner.rows - row,
      y = a * inner.columns - column;
    const base = row * (inner.columns + 1) + column;
    const flat = 0.5 + 0.3 * sin(35 * u + 13 * a) + 0.2 * cos(74 * a - 31 * u);
    const swing = 0.61 * sin(43 * u + 17 * a) + 0.35 * (noise(i + 912) - 0.5);
    return {
      u,
      a,
      row,
      cosine: cos(swing),
      sine: sin(swing),
      base,
      other: base + (x > y ? inner.columns + 1 : 1),
      corner: base + inner.columns + 2,
      l: 1 - max(x, y),
      q: Math.abs(x - y),
      r: min(x, y),
      // Each site keeps its original position on the same indexed sheet.
      // A patch shares the lean of its fold, with individual differences in
      // thickness and an irregular transition from blades to narrow fingers.
      height: 2.72 + 1.24 * noise(i + 9.4) + 0.55 * sin(43 * u + 19 * a),
      width: 0.72 + 0.44 * noise(2 * i + 52.3) + 0.19 * (1 - flat),
      depth: 0.98 + 0.48 * noise(i + 44.3) + 0.72 * flat + 0.16 * cos(25 * u + 52 * a),
      lean: (noise(i + 51) - 0.5) * 0.244,
      skew: 0.274 * (noise(i + 57) - 0.5) + 0.087 * cos(55 * u + 32 * a),
      light: 0.67 + 0.33 * noise(i + 61),
      phase: noise(i + 113.3),
      select: noise(i + 3.27),
      kind: noise(i * 3 + 23),
      sa: sin(-pi / 2 + 2 * pi * a),
      ca: cos(-pi / 2 + 2 * pi * a),
    };
  });
  const chart = rootMap(sites, along, across, inside);
  foldSurface(fold, chart);
  let hasLiquid = false;
  const hidden = new T.Matrix4().makeScale(0, 0, 0);
  const points = inner.points.array,
    stride = (inner.columns + 1) * 3;
  const update = (f: Frame, state: ReturnType<typeof intestinalState>, time: number, open: number) => {
    const sugarRate = sqrt(sat(f.absorption / 0.83)),
      aminoRate = sqrt(sat(f.proteinUptake / 0.36)),
      fatRate = sqrt(sat(f.fatUptake / 0.31));
    const signal = state.water ? state.flux : sugarRate + aminoRate + fatRate;
    pile.material.userData.waterInGut.value = Number(state.water);
    immersion.array.fill(3);
    transfer.array.fill(0);
    hasLiquid = state.visible;
    if (state.visible) level();
    const cut = (pi / 2 - open) / (2 * pi);
    for (let i = 0; i < sites.length; i++) {
      const site = sites[i];
      if (site.a < cut || site.a > 1 - cut) {
        pile.setMatrixAt(i, hidden);
        continue;
      }
      const { l, q, r, ca, sa, width, depth } = site;
      const b = 3 * site.base,
        o = 3 * site.other,
        c = 3 * site.corner;
      const x = l * points[b] + q * points[o] + r * points[c];
      const y = l * points[b + 1] + q * points[o + 1] + r * points[c + 1];
      const z = l * points[b + 2] + q * points[o + 2] + r * points[c + 2];
      // The taller folds change direction over a few triangles. Tilt the
      // root with both local tangents so the projections fan out around
      // the crest instead of running in parallel straight through it.
      // On a steep fold the local crease may be much narrower than a
      // villus. Its root follows the exact triangle. Its tip shares a
      // direction with the surrounding crest, instead of pointing through
      // a neighbor or swelling to fill the gap.
      const delta = site.row > 1 && site.row < inner.rows - 2 ? 2 : 0;
      const from = delta ? b - stride * delta : b,
        to = delta ? b + stride * delta : b + stride;
      const axial =
        (ca * (points[to + 1] - points[from + 1]) - sa * (points[to + 2] - points[from + 2])) /
        (delta ? 2 * delta : 1);
      const around = ca * (points[b + 4] - points[b + 1]) - sa * (points[b + 5] - points[b + 2]);
      const stroke = sin(38 * site.u + site.phase * 0.64 + 16 * site.a - 3.17 * time);
      const tilt = site.lean + (0.34 * axial) / sqrt(1 + 0.29 * axial * axial) + 0.067 * stroke;
      const skew = site.skew - (0.126 * around) / sqrt(1 + 0.3 * around * around);
      const height = site.height * (1 + 0.036 * stroke);
      const w = width * (1 + (0.24 * axial * axial) / (1 + axial * axial)),
        d = depth * (1 + (0.09 * around * around) / (1 + around * around));
      m.set(
        w,
        tilt * height,
        0,
        x,
        tilt * ca * w * 0.54,
        (-ca + skew * sa) * height,
        (-sa - skew * ca) * d,
        y,
        -tilt * sa * w * 0.54,
        (sa + skew * ca) * height,
        (-ca + skew * sa) * d,
        z,
        0,
        0,
        0,
        1,
      );
      // Rotate the cross section relative to the axis. Use the same
      // transform for the shell, the entry cells and the capillaries.
      const e = m.elements;
      for (let k = 0; k < 3; k++) {
        const p = e[k] / w,
          q = e[k + 8] / d;
        e[k] = w * (p * site.cosine + q * site.sine);
        e[k + 8] = d * (q * site.cosine - p * site.sine);
      }
      pile.setMatrixAt(i, m);
      const s = contour[site.row];
      const ridge = s.r - 3.15 - (ca * (y - s.y) - sa * (z - s.z));
      const light = site.light * max(0.22, 0.29 + 0.157 * ridge - 0.06 * ca);
      tint.setRGB(light, light * (0.78 + 0.22 * site.phase), light * (0.74 + 0.16 * site.kind));
      const edgeHeight =
        state.visible && ca < 0.15 && Math.abs(y - (s.y - s.r + 3.27 + s.pool)) < 8.5
          ? wetEdge(i, m)
          : undefined;
      if (state.visible && signal && ca < 0.15 && site.select < 0.32 * signal) {
        // Use the same local intersection as the liquid rim when a
        // villus straddles it. A submerged tip still uses its crown.
        if (edgeHeight === undefined) terminal.copy(crown);
        else {
          const start = edgeHeight < 0.5 ? 0 : 1;
          terminal.lerpVectors(sampleHeights[start], sampleHeights[start + 1], 2 * edgeHeight - start);
        }
        terminal.applyMatrix4(m);
        const { x: tx, y: ty, z: tz } = terminal;
        // Sample the same moving triangle as the meal. Exclude dry sites
        // and those far below the surface from this particular illustration.
        const h = s.y - s.r + 3.27 + s.pool;
        const at =
          Math.abs(h - ty) < 5 ? liquidPoint(surface, contour, tx, tz, undefined, scratch) : undefined;
        const wet = !at
          ? 0
          : edgeHeight === undefined
            ? smooth(-0.62, 0.31, at.y - ty) * smooth(3.5, 0.95, at.y - ty)
            : smooth(0.42, 0.08, Math.abs(at.y - ty));
        if (wet > 0) {
          const phase = (site.phase + time * 0.59) % 1;
          const meet = smooth(0.03, 0.77, phase),
            enter = smooth(0.74, 1, phase);
          const kind = site.kind * signal;
          const channel = state.water ? 3 : kind < sugarRate ? 0 : kind < sugarRate + aminoRate ? 1 : 2;
          const parcel = markers[channel];
          const fade = wet * smooth(0, 0.19, phase) * (1 - enter);
          const dx = 3.3 + 2.7 * site.phase,
            dz = (4.6 + 1.4 * site.phase) * sa;
          const sample = (t: number, uv: T.Vector2, p: T.Vector3) =>
            liquidPoint(
              surface,
              contour,
              tx - (1 - t) * dx,
              tz + (1 - t) * (dz + 0.32 * sin(5 * t + site.phase)),
              uv,
              p,
            );
          const tip = sample(meet, head, puddle);
          if (tip) {
            if (sample(max(0, meet - 0.46), tail, scratch)) current.stroke(channel, tail, head, fade);
            // Only the explicit Uptake view shows symbols. They stay on
            // the stream until it touches this projection, then fade into it.
            tip.y += 0.15;
            tip.lerp(terminal, smooth(0.56, 0.79, phase));
            tip.lerp(scratch.set(x, y, z), enter);
            const { x: px, y: py, z: pz } = tip;
            const w = fade * 0.49;
            parcel.put(
              px,
              py,
              pz,
              w,
              w * (parcel === lipid ? 0.59 : 1),
              w,
              site.phase * 5 + 2 * phase,
              0.4 * cos(phase * 4),
              0.62 + phase * 0.81,
            );
            const pulse = smooth(0.55, 0.75, phase) * smooth(1, 0.89, phase) * wet;
            if (pulse > 0) transfer.setXYZ(i, channel, (edgeHeight ?? crown.y) * (1 - enter), pulse);
          }
        }
      }
      pile.setColorAt(i, tint);
    }
    pile.instanceMatrix.needsUpdate = true;
    pile.instanceColor!.needsUpdate = true;
    immersion.needsUpdate = true;
    transfer.needsUpdate = true;
    pile.boundingSphere = null;
    for (const set of markers) set.end();
    explain(showing);
  };
  let layer: ReturnType<typeof surfaceCells> | undefined;
  const next = inside ? nearbyVilli(scene, body, pile, projections(true), wallMaterial()) : undefined;
  const fill = new T.PointLight(0xffe1cd, 3.8, 6, 1.6);
  fill.position.set(-1, 1.52, 2.15);
  let glow: number | undefined;
  if (inside) scene.group.add(fill);
  const entry = portalPoint();
  function touchesPool(matrix: T.Matrix4) {
    if (!hasLiquid) return false;
    terminal.copy(entry).applyMatrix4(matrix);
    const hit = liquidPoint(surface, contour, terminal.x, terminal.z, undefined, scratch);
    return !!hit && Math.abs(hit.y - terminal.y) < 0.5;
  }
  const follow = new T.Vector3();
  const nearby = inside ? nearbyTissue(body, follow) : undefined;
  // The pool and the film never play together. The same small light
  // travels with the material on either route.
  const tracer = new T.PointLight(0xffda98, 0, 1.17, 1.8);
  tracer.name = "uptake-light";
  if (inside) body.add(tracer);
  const contact = core ? washContact(scene, body, surface, contour, core.paths, tracer) : undefined;
  const film = core ? tipContact(scene, body, core.paths, tracer) : undefined;
  function showSite(
    index: number,
    close: boolean,
    atEdge: boolean,
    material?: Crossing,
    part?: CrossingPart,
  ) {
    // Keep depth for the intact villus. During a crossing, draw the
    // opened shell first and let the vessels show through the cut edge.
    selected.renderOrder = material ? 0 : 3;
    selected.material.transparent = true;
    selected.material.depthWrite = close && !material;
    selected.material.opacity = close ? 1 : 0.91;
    const edge = selected.geometry.getAttribute("immersion");
    if (!close) {
      if (atEdge) follow.copy(scratch);
      else body.localToWorld(follow.set(0.03, 0.6, 0).applyMatrix4(m));
      edge.setXYZ(0, immersion.getX(index), immersion.getY(index), immersion.getZ(index));
    } else edge.setXYZ(0, 3, 3, 3);
    edge.needsUpdate = true;
    selected.material.depthTest = close;
    selected.material.emissiveIntensity = part ? 0.18 : close ? 1 : 1.73;
    selected.material.color.setHex(part ? 0x995c55 : 0xf7a489);
    pile.material.opacity = close ? 0.265 : 0.18;
    pile.material.depthWrite = !close;
  }
  function select(
    index: number | undefined,
    f: Frame,
    time: number,
    close: boolean,
    opening: number,
    study?: Study,
    material?: Crossing,
    phase = 0,
    anchored = false,
    atPool = false,
  ) {
    const flow = study?.tipFlow,
      cell = study?.tipCell,
      part = material ? study?.crossingPart : undefined;
    if (!core) {
      scene.group.userData.visibleContact = false;
      scene.group.userData.siteVisible = selected.visible = false;
      if (index === undefined) return;
      pile.getMatrixAt(index, m);
      // A projection on the removed side has no point to mark. It
      // comes back with the wall on the return stroke of the slider.
      if (m.elements[15] === 0 || Math.hypot(m.elements[4], m.elements[5], m.elements[6]) < 1e-7) return;
      scene.group.userData.siteVisible = selected.visible = true;
      const touching = touchesPool(m);
      scene.group.userData.visibleContact = touching;
      if (touching) body.localToWorld(scratch);
      showSite(index, false, touching);
      mount(index);
      return;
    }
    contact!.active.visible = false;
    if (layer) layer.shell.visible = false;
    next!(close ? index : undefined);
    // Changing the light count relinks the whole passage. Capture the
    // intensity after the passage adjusts the studio lighting.
    glow ??= fill.intensity;
    fill.intensity = close && index !== undefined ? glow : 0;
    nearby!(close ? (material ? 2 : 1) : index === undefined ? 0 : -1);
    tracer.intensity = 0;
    selected.visible = index !== undefined;
    core.core.visible = selected.visible;
    body.position.set(0, 0, 0);
    body.scale.setScalar(1);
    body.rotation.set(0, pi / 2, 0);
    if (index !== undefined) pile.getMatrixAt(index, m);
    const atEdge = atPool && index !== undefined && touchesPool(m);
    scene.group.userData.visibleContact = atEdge;
    if (atEdge) {
      anchored = false;
      if (!close) nearby!(-1, body.localToWorld(scratch));
    }
    if (index === undefined || !anchored) film!.draw(m, undefined, 0, follow);
    if (index === undefined) return;
    if (material) opening = 1;
    selected.material.userData.exchange.value = Number(!!material);
    if (material)
      columnFrame(selected.material.userData.cutCell.value, m, entryCell().pose).invert().multiply(m);
    sleeve.cut(close ? opening : 0, !!material);
    showSite(index, close, atEdge, material, part);
    const route = material ? (material === "fat" ? "lymph" : "blood") : flow;
    // Preview the receiving vessel on an open villus. A deliberate part
    // selection takes precedence. A quiet meal has no highlighted route.
    const sample = study?.mealSample;
    const intake =
      close && !material && !flow && !cell && opening > 0 && sample && inTransit(f, sample)
        ? sample
        : undefined;
    core.move(
      m,
      f,
      material ? 3.2 * phase : time,
      route,
      !!cell,
      !!material,
      part,
      phase,
      close ? { opening, selected: cell === "stroma", intake, tracking: study?.trackingContact } : undefined,
    );
    if (close) {
      layer ??= surfaceCells(scene, body);
      layer.draw(m, opening, cell, !!material);
      // Turn this one patch towards the lens. Rotate its neighbours
      // with it so the root remains embedded in the same moving fold.
      const e = m.elements;
      const h = Math.hypot(e[5], e[6]);
      const mag = (material ? 2.82 : 2.54) / Math.hypot(h, e[4]);
      body.rotation.set(Math.atan2(-e[6], e[5]), 0, 0.86 * Math.atan2(e[4], h), "ZXY");
      // Face the gap between the blood loops so the central lacteal
      // remains available to a tap in the narrow sections.
      if (!material) body.rotateOnWorldAxis(new T.Vector3(0, 1, 0), 0.12);
      body.scale.setScalar(mag);
      body.position
        .set(material ? -0.44 : 0.04, material ? 0.52 : 0.41, 0.01)
        .applyMatrix4(m)
        .applyQuaternion(body.quaternion)
        .multiplyScalar(-mag);
    }
    // Place the enlarged products after orienting this particular fold.
    if (anchored) film!.draw(m, material, phase, follow, part);
    else if (material) {
      contact!.draw(m, material, phase, part);
      if (close && contact?.active.visible) body.localToWorld(follow.copy(contact.active.userData.position));
    }
    mount(index);
  }
  function mount(index: number) {
    selected.setMatrixAt(0, m);
    selected.instanceMatrix.needsUpdate = true;
    selected.boundingSphere = null;
    selected.userData.site = index;
  }
  return {
    update,
    select,
    follow,
    explain,
    nearestWash: () => closestWash(surface, contour, pile),
    visibleWash: (wall: T.Mesh, liquid: T.Mesh, camera: T.PerspectiveCamera, tip?: T.Vector2) =>
      visibleWash(surface, contour, pile, wall, liquid, camera, tip),
    pick: (ray: T.Raycaster) =>
      core
        ? (contact?.pick(ray) ??
          film?.pick(ray) ??
          core.pick(ray, selected, layer?.shell.visible ? layer.meshes : undefined))
        : undefined,
  };
}

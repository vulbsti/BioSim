import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { scatter, type Section } from "./cells";
import { noise, sin, smooth, tissue, v3, sheet } from "./tissue";
import { type Flow } from "./lobularPaths";

// Distances in an enlarged slice. The release site is on the main
// canaliculus. Measure the detour along each of its smaller neighbours
// from the actual joint so a stain spreads across the shared opening.
export function bileDistances(paths: Flow[]) {
  const channels = paths.filter((p) => p.role === "bile");
  const knots = new Map<number, number[]>();
  for (const { curve, canal, feederAt } of channels) {
    if (canal === undefined || feederAt !== undefined) continue;
    const n = curve.points.length - 1;
    const lengths = curve.getLengths(n * 32);
    const start = lengths[6 * 32];
    knots.set(
      canal,
      curve.points.map((_, i) => lengths[i * 32] - start),
    );
  }
  return channels.map((p) => {
    const { canal, feederAt } = p;
    const k = canal !== undefined ? knots.get(canal)! : undefined;
    const length = p.curve.getLength();
    const reach = k?.at(-1) ?? length;
    const distance = (u: number) =>
      !k
        ? u
        : feederAt === undefined
          ? (k[0] + (reach - k[0]) * u) / reach
          : (k[feederAt] - (1 - u) * length) / reach;
    return { p, distance, reach };
  });
}

// Retain the cells around the release site and the lining of its own
// duct as the rest of the lobule recedes. These are the same cells as
// in the intact view, including their insulin and glycogen shading.
function lightNeighbours(
  s: Section,
  selected: { value: T.Vector3 },
  source: { value: T.Vector3 },
  outlet: { value: T.Vector3 },
) {
  const done = new Set<T.Material>();
  for (const part of s.group.children) {
    if (
      !(part instanceof T.Mesh) ||
      (part.name !== "bile" &&
        !(
          part.name === "tissue" &&
          (part instanceof T.InstancedMesh || part.geometry.hasAttribute("contactAt"))
        ))
    )
      continue;
    const m = part.material as T.MeshStandardMaterial;
    if (done.has(m)) continue;
    done.add(m);
    const make = m.onBeforeCompile,
      key = m.customProgramCacheKey();
    const weight = part.name === "bile" ? "duct" : "release";
    m.customProgramCacheKey = () => key + "-beside-" + weight;
    m.onBeforeCompile = (shader, gl) => {
      make.call(m, shader, gl);
      shader.uniforms.bileSample = selected;
      shader.uniforms.releaseAt = source;
      shader.uniforms.outletAt = outlet;
      shader.vertexShader =
        "varying vec3 onSlice;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          `
        #include <begin_vertex>
        #ifdef USE_INSTANCING
          onSlice=(instanceMatrix*vec4(position,1.)).xyz;
        #else
          onSlice=position;
        #endif
      `,
        );
      shader.fragmentShader =
        "uniform vec3 releaseAt,outletAt,bileSample;varying vec3 onSlice;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        if(bileSample.x>=0.){
          float d=length(onSlice.xy-releaseAt.xy);
          float at=length(onSlice.xy-outletAt.xy);
          float release=.34*(1.-smoothstep(1.6,6.1,d));
          float duct=1.-smoothstep(6.64,8.61,at);
          diffuseColor.a=mix(diffuseColor.a,1.,${weight});
          float flash=exp(-.45*d*d)*(1.-smoothstep(.18,.46,bileSample.z));
          float collecting=(1.-smoothstep(1.1,1.96,at))*smoothstep(.73,.94,bileSample.z);
          outgoingLight+=vec3(.49,.83,.04)*(.18*flash+collecting);
        }
        #include <opaque_fragment>
      `,
        );
    };
  }
}

// At this magnification the canals would be too fine to resolve.
// On inspection expose the opposing lips of the cell plate around
// the exact branch. One fitted pair of surfaces is reused per choice.
function exposedPlate(s: Section) {
  const coat = tissue(0xc07352, "edge", 0.4, 3.1, 0.06);
  const plum = tissue(0x783855, "vessel", 0.37, 2.65);
  const dark = tissue(0x53293f, "vessel", 0.35, 4);
  const paint = new Set<T.Material>([coat, plum, dark]);
  const centres = scatter(s, "tissue", new T.SphereGeometry(1, 19, 14), plum, 44);
  const spots = scatter(s, "tissue", new T.SphereGeometry(1, 12, 8), dark, 88);
  const sides = [-1, 1].map((sign) => {
    const lip = sheet(364, 18);
    const view = s.add("tissue", new T.Mesh(lip.g, coat));
    function fit(path: Flow) {
      const { curve } = path;
      const n = Math.round(curve.getLength() / 3.12),
        seed = path.canal! * 3.7;
      const centre = v3(),
        a = v3(),
        b = v3();
      // Keep the inner edge coupled to the lumen even on tight bends.
      for (let j = 0; j <= lip.rows; j++) {
        const u = j / lip.rows;
        curve.getPointAt(u, centre);
        curve.getPointAt(Math.max(0, u - 0.039), a);
        curve.getPointAt(Math.min(1, u + 0.039), b);
        b.sub(a).setZ(0).normalize();
        const end = smooth(0, 0.051, u) * smooth(1, 0.924, u);
        const side = (sign < 0 ? 0.34 : 0) + u * n + 0.11 * sin(39 * u + seed + sign) + 0.045 * sin(57 * u);
        for (let k = 0; k <= lip.columns; k++) {
          const v = k / lip.columns;
          const i = j * (lip.columns + 1) + k;
          const t = side + v * (0.14 * sin(side * 3 + seed) + 0.21 * sign) + 0.024 * sin(v * 19 + side * 5);
          const seam = Math.exp(-34 * sin(t * Math.PI) ** 2);
          const thickness = (2.1 + 0.18 * sin(31 * u + sign) + 0.34 * sin(57 * u + seed)) * end;
          const r = sign * (0.104 + thickness * v);
          const rise = smooth(0, 0.22, v),
            edge = smooth(0.72, 1, v);
          const h =
            -0.09 +
            (0.338 * rise -
              0.78 * edge -
              0.172 * seam +
              0.061 * sin(5 * v + 21 * u) +
              0.058 * sin(55 * u + v * 11)) *
              end;
          const color =
            (0.66 + 0.31 * rise - 0.28 * edge - 0.21 * seam + 0.11 * sin(t * 3)) * (0.73 + 0.27 * end);
          lip.points.setXYZ(i, centre.x - b.y * r, centre.y + b.x * r, centre.z + h);
          lip.color.setXYZ(i, color + 0.14 * seam, color * (0.97 + 0.12 * seam), color * 0.94);
        }
      }
      lip.finish();
      lip.g.computeBoundingSphere();
      for (let j = 0; j < n; j++) {
        const u = (j + 0.55 - (sign < 0 ? 0.34 : 0)) / n;
        if (u < 0.044 || u > 0.92) continue;
        curve.getPointAt(u, centre);
        const t = curve.getTangentAt(u);
        const r = sign * (1.02 + 0.28 * noise(j + seed));
        const x = centre.x - r * t.y,
          y = centre.y + r * t.x;
        const z = centre.z + 0.25,
          angle = Math.atan2(t.y, t.x);
        const size = 0.36 + 0.16 * noise(7 * j + seed);
        centres.put(x, y, z, size, 0.87 * size, size * 0.57, angle);
        spots.put(x + 0.1, y - 0.061, z + size * 0.52, 0.083, 0.071, 0.047);
        if (noise(93 * j + seed) > 0.57) spots.put(x - 0.162, y + 0.06, z + size * 0.45, 0.052);
      }
    }
    return { view, fit };
  });
  let active: number | undefined;
  return {
    paint,
    show(path?: Flow) {
      for (const { view, fit } of sides) {
        view.visible = !!path;
        if (path && active !== path.canal) fit(path);
      }
      centres.mesh.visible = spots.mesh.visible = !!path;
      if (path && active !== path.canal) {
        centres.end();
        spots.end();
      }
      active = path?.canal;
    },
  };
}

export function bileNetwork(s: Section, paths: Flow[]) {
  const selected = { value: new T.Vector3(-1, 0, 0) };
  const walls = scatter(s, "bile", new T.SphereGeometry(1, 15, 11), tissue(0xd8975b, "vessel", 0.38, 2), 128);
  const nuclei = scatter(s, "bile", new T.SphereGeometry(1, 12, 9), tissue(0x89442e, "vessel", 0.41, 2), 128);
  const parts = bileDistances(paths).map(({ p, distance }) => {
    const { curve, canal, width } = p;
    const duct = canal === undefined;
    const g = new T.TubeGeometry(curve, Math.max(12, Math.ceil(curve.getLength() * 3.6)), width, 12);
    const uv = g.getAttribute("uv"),
      pos = g.getAttribute("position");
    const id = new T.BufferAttribute(new Float32Array(pos.count), 1);
    const point = v3(),
      center = v3();
    // Give the common ductule a widening lumen and a cuff of its own
    // cuboidal cells. Its lumen turns down into the duct at the edge.
    for (let i = 0; i < pos.count; i++) {
      const u = uv.getX(i);
      if (i % 13 === 0) curve.getPointAt(u, center);
      const r =
        (duct ? 0.48 + 0.65 * smooth(0, 0.47, u) : 0.85 + 0.22 * smooth(0.77, 0.95, u)) *
        (1 + 0.066 * sin(22 * u + p.source!));
      point.fromBufferAttribute(pos, i).sub(center).multiplyScalar(r).add(center);
      pos.setXYZ(i, point.x, point.y, point.z + 0.069);
      uv.setX(i, distance(u));
      id.setX(i, canal ?? 24 + p.source!);
    }
    g.setAttribute("branchId", id);
    if (duct)
      for (let j = 0; j <= 7; j++) {
        const u = (j + 0.3) / 13,
          c = curve.getPointAt(u),
          t = curve.getTangentAt(u);
        for (const sign of [-1, 1]) {
          const r = sign * (0.46 + 0.37 * smooth(0, 0.47, u));
          const x = c.x - r * t.y,
            y = c.y + r * t.x,
            z = c.z - 0.08 + 0.071 * sin(52 * j + p.source!);
          const angle = Math.atan2(t.y, t.x);
          walls.put(x, y, z, 0.41, 0.32 + 0.09 * noise(17 * j), 0.46, angle);
          nuclei.put(x - 0.045 * sign * t.y, y + 0.045 * sign * t.x, z + 0.39, 0.115, 0.127, 0.095, angle);
        }
      }
    return g;
  });
  walls.end();
  nuclei.end();
  const source = { value: v3() },
    outlet = { value: v3() };
  const sites = paths.filter((p) => p.role === "bile" && p.canal !== undefined && p.feederAt === undefined);
  const ducts = paths.filter((p) => p.role === "bile" && p.canal === undefined);
  lightNeighbours(s, selected, source, outlet);
  const plate = exposedPlate(s);
  const material = tissue(0x859835, "fluid", 0.29, 2.45, 0.028);
  const prepare = material.onBeforeCompile;
  material.customProgramCacheKey = () => "canalicular-spread";
  material.onBeforeCompile = (shader, gl) => {
    prepare.call(material, shader, gl);
    shader.uniforms.bileSample = selected;
    shader.vertexShader =
      "attribute float branchId; varying float branchNumber;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n branchNumber=branchId;",
      );
    shader.fragmentShader =
      "uniform vec3 bileSample;varying float branchNumber;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      #include <roughnessmap_fragment>
      float branch=floor(branchNumber+.5);
      float duct=step(23.5,branch);
      float u=surfaceUV.x;
      float age=bileSample.y;
      float t=bileSample.z;
      float tracked=mix(bileSample.x,floor(bileSample.x/4.)+24.,duct);
      float chosen=1.-step(.5,abs(tracked-branch));
      float edge=smoothstep(.12,.41,abs(surfaceUV.y-.5));
      // Distributed local release and spread on the cell surfaces.
      // Reserve a directional wave for the larger collecting ductule.
      float seed=branch*3.71;
      float local=sin(seed+u*4.6)*.54+sin(7.6*u-age*2.1+seed)*.26+cos(6.9*u+age*2.35)*.37;
      float sheen=mix(.46+.35*local,.45+.36*cos(6.3*u-age*3.3),duct);
      float spread=.072+1.21*smoothstep(.045,.68,t);
      float stain=exp(-pow(abs(u)/spread,2.)*1.13)*(1.-.76*smoothstep(.64,1.,t));
      float drain=smoothstep(.39+.32*u,.64+.32*u,t)*(1.-.6*smoothstep(.81+.14*u,1.,t));
      float signal=chosen*mix(stain,drain,duct);
      diffuseColor.rgb*=.74+.29*sheen+.24*edge;
      totalEmissiveRadiance+=vec3(.115,.19,.008)*sheen;
      if(bileSample.x>=0.){
        diffuseColor.a=mix(diffuseColor.a*.48,.92,chosen);
        diffuseColor.rgb*=.6+.53*chosen;
        totalEmissiveRadiance+=chosen*vec3(.067,.14,.005)+signal*vec3(1.39,2.3,.32);
      }
    `,
      );
  };
  const mesh = s.add("bile", new T.Mesh(mergeGeometries(parts), material));
  parts.forEach((g) => g.dispose());
  return {
    paint: plate.paint,
    contact(hit: T.Intersection) {
      if (hit.object !== mesh || !hit.face) return;
      const id = mesh.geometry.getAttribute("branchId").getX(hit.face.a);
      return "canal-" + (id >= 24 ? (id - 24) * 4 + 2 : id);
    },
    draw(seconds: number, phase: number, branch: number | undefined, riding: boolean) {
      mesh.visible = !riding;
      walls.mesh.visible = nuclei.mesh.visible = !riding;
      if (branch !== undefined && selected.value.x !== branch) {
        source.value.copy(sites[branch].curve.points[6]);
        outlet.value.copy(ducts[Math.floor(branch / 4)].curve.points.at(-1)!);
      }
      plate.show(branch === undefined ? undefined : sites[branch]);
      mesh.renderOrder = branch === undefined ? 0 : 2;
      selected.value.set(branch ?? -1, seconds, phase);
    },
  };
}

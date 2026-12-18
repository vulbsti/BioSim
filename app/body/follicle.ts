import * as T from "three";
import { diorama, v3, tissue, noise, type InteriorScene } from "./tissue";
import { smallBall, scatter } from "./cells";
import { follicleVessels } from "./follicleVessels";
import { thyroidLining } from "./thyroidLining";
import { thyroidAt } from "../simulation/thyroid";

// A representative follicle ~95 micrometres in diameter. Slow motion
// samples show a functioning surface within the much longer model day.
export function follicleScene(): InteriorScene {
  const d = diorama(),
    cut = new T.Plane(v3(0, 0, -1), 60);
  const output = { value: 1 },
    signal = { value: 1 };
  const lining = thyroidLining(d, cut, signal, output);
  const flow = follicleVessels(d, cut, output);
  const gel = tissue(0xe99232, "fluid", 0.22, 0.72, 0.031);
  gel.clippingPlanes = [cut];
  const radius = 35.78;
  d.add("colloid", new T.Mesh(new T.SphereGeometry(radius, 96, 72), gel));
  const face = tissue(0xe29335, "fluid", 0.285, 0.94, 0.032);
  face.transparent = true;
  face.opacity = 0.955;
  face.depthWrite = false;
  const prev = face.onBeforeCompile;
  face.customProgramCacheKey = () => "thyroglobulin-pool";
  face.onBeforeCompile = (s, r) => {
    prev.call(face, s, r);
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
    float nearWall=smoothstep(.68,1.,length(surfaceUV*2.-1.));
    float depth=1.-nearWall;
    vec3 field=vec3(surfaceUV*6.,.27);
    float cluster=tissueField(field*1.26+1.25*pores);
    float haze=tissueField(field*2.41+2.1*cluster);
    diffuseColor.rgb*=.51+.23*pores+.27*haze+.16*cluster+.16*nearWall;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.37,.065,.016),depth*.72);
    diffuseColor.rgb+=vec3(.26,.08,.01)*smoothstep(.67,.85,haze);
    diffuseColor.a*=1.-.91*smoothstep(.904,.992,length(surfaceUV*2.-1.));
    float mottled=tissueField(field*8.7+1.84*medium);
    float granule=smoothstep(.675,.82,mottled)*(.4+.6*cluster);
    diffuseColor.rgb+=vec3(.57,.25,.08)*granule;
    bumpHeight+=.44*granule;
    #include <roughnessmap_fragment>
  `,
    );
  };
  const surface = d.add("colloid", new T.Mesh(new T.CircleGeometry(1, 158), face));
  surface.renderOrder = 1;
  const apical = tissue(0xfcbc5d, "fluid", 0.28, 2.66, 0.021);
  apical.clippingPlanes = [cut];
  const border = scatter(d, "apical", smallBall(), apical, 6600);
  // Microvilli stay at the luminal surface as the section moves.
  let index = 0;
  for (const layer of lining)
    for (const { n, corners } of layer.tiles) {
      for (let k = 0; k < 26; k++, index++) {
        const a = corners[k % corners.length],
          q = n
            .clone()
            .lerp(a, 0.84 * noise(index + 14))
            .normalize();
        const u = 35.12 + 0.46 * noise(index + 2);
        border.put(
          q.x * u,
          q.y * u,
          q.z * u,
          0.185,
          0.81 + 0.55 * noise(index + 81),
          0.204,
          -Math.atan2(q.x, q.y),
          Math.asin(q.z),
        );
      }
    }
  border.end();
  const membrane = tissue(0xcf5b48, "fluid", 0.38, 1.8, 0.012);
  membrane.transparent = true;
  membrane.opacity = 0.23;
  membrane.depthWrite = false;
  membrane.clippingPlanes = [cut];
  const envelope = d.add("basal", new T.Mesh(new T.SphereGeometry(47.2, 96, 56), membrane));
  envelope.renderOrder = 2;
  const level = { value: 60 },
    selected = { value: 0 };
  const prevBasal = membrane.onBeforeCompile;
  membrane.customProgramCacheKey = () => "basal-surface";
  membrane.onBeforeCompile = (s, r) => {
    prevBasal.call(membrane, s, r);
    s.uniforms.zAt = level;
    s.uniforms.isEdge = selected;
    s.fragmentShader =
      "uniform float zAt,isEdge;\n" +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
     float band=1.-smoothstep(2.,10.,abs(zAt-posLocal.z));
     diffuseColor.a*=mix(1.,.19+band*.81,isEdge);
     totalEmissiveRadiance+=vec3(.49,.35,.6)*band*isEdge;
     #include <roughnessmap_fragment>
   `,
      );
  };

  let last = -1;
  return {
    group: d.group,
    dispose: d.dispose,
    pick(ray) {
      const hits = ray.intersectObject(d.group, true).filter(({ object, point }) => {
        if (!object.visible || !object.name) return false;
        const paint = (object as T.Mesh).material as T.Material;
        return !paint.clippingPlanes || point.z <= cut.constant + 0.00005;
      });
      const solid = hits.find((h) => h.object.name !== "basal" && h.object.name !== "vessel");
      const front = hits[0]?.object.name;
      if (front === "vessel" && solid?.object.name !== "red") return front;
      // Pick the stained bands on the cut cells themselves.
      if (
        solid &&
        (solid.object.name === "lining" || solid.object.name === "cell") &&
        Math.abs(solid.point.z - cut.constant) < 0.001
      ) {
        const r = solid.point.length();
        if (r > 45) return "basal";
        if (r < 37.25) return "apical";
      }
      if (
        solid?.object === surface &&
        hits.some((h) => h.object.name === "apical" && h.distance < solid.distance + 3)
      )
        return "apical";
      return solid?.object.name ?? front;
    },
    update(_f, _dt, _b, target, opening, t = 0.375, _delayed, study) {
      const v = thyroidAt(t, study?.thyroid);
      output.value = v.output;
      signal.value = v.tsh;
      if (last !== opening) {
        last = opening;
        cut.constant = 57.11 - 57.11 * opening;
        for (const layer of lining) layer.open(cut.constant);
        const rad = Math.sqrt(Math.max(0, radius ** 2 - cut.constant ** 2));
        surface.visible = rad > 0;
        surface.position.z = cut.constant;
        surface.scale.setScalar(rad);
      }
      level.value = cut.constant;
      selected.value = target === "basal" ? 1 : 0;
      d.focus(target);
      // Selecting the entire lining includes its individually named cell.
      if (target === "lining") {
        for (const mesh of [lining[0].outside, lining[0].face]) {
          const m = mesh.material;
          if (m.transparent) {
            m.opacity = 1;
            m.depthWrite = true;
            m.transparent = false;
            m.needsUpdate = true;
          }
        }
      }
      flow(t);
      membrane.emissive.setRGB(0.2, 0.08, 0.54).multiplyScalar(v.tsh * 0.42);
      membrane.opacity = target === "basal" ? 0.74 : target ? 0.026 : 0.2;
      apical.emissive.setRGB(0.39, 0.17, 0.019).multiplyScalar(v.output);
    },
  };
}

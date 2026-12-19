import * as T from "three";
import { stations, wallsOn } from "./vascular";
import { hepaticBranches } from "./hepaticBranches";
import { territoryMesh } from "./mesentery";
import { regionsOfBowel, type Territory } from "./mealRoute";
import { lymphScene } from "./lymph";
import type { BodyMeshes } from "./anatomy";
import type { VesselGraph } from "../physical/vessel-flow";
import type { Intake } from "./mealRoute";
import type { Frame } from "./model";

// Color travels along centerlines on named atlas veins. The marks are
// whole-compartment rates or concentrations. Flow speed and emphasis are illustrative.
// Use the same enlarged lymph collectors as the view inside the route.
export function absorptionField(body: BodyMeshes) {
  const group = new T.Group();
  const lumen = new T.ShaderMaterial({
    uniforms: {
      clock: { value: 0 },
      intake: { value: 0 },
      amount: { value: 0 },
      amino: { value: 0 },
      water: { value: 0 },
      wide: { value: 0 },
      emphasis: { value: 0 },
      tintStrength: { value: 1 },
      fine: { value: 0 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
    attribute float station;
    uniform float wide,emphasis,fine;
    varying float mm;
    varying vec3 N,E;
    void main(){
      mm=station;
      vec4 p=modelViewMatrix*vec4(position+normal*mix(.46+.93*wide+.46*emphasis,.072+.42*wide+.09*emphasis,fine),1.);
      N=normalMatrix*normal;
      E=-p.xyz;
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    varying float mm;
    varying vec3 N,E;
    uniform float clock,intake,amount,amino,water,emphasis,tintStrength;
    void main(){
      float front=pow(.5+.5*cos(.149*mm-clock*4.3),2.);
      float h=clamp(dot(normalize(N),normalize(vec3(-.51,.62,.73))),0.,1.);
      float center=max(0.,dot(normalize(N),normalize(E)));
      vec3 color=mix(vec3(1.,.712,.117),vec3(1.,.41,.366),amino);
      color=mix(color, vec3(.19,1.,.73),water);
      vec3 base=vec3(.141,.356,.4);
      float radiance=sqrt(amount);
      vec3 dyed=mix(base,color,smoothstep(0.,.19,radiance));
      vec3 tint=(.29+.24*h+.41*radiance+.36*front*intake)*dyed;
      tint+=vec3(1.,.919,.71)*(.36*pow(h,19.)+.42*front*front*intake);
      float a=(.18+.29*emphasis+.54*radiance+.16*center);
      gl_FragColor=vec4(tint,clamp(a*tintStrength,0.,1.));
    }`,
  });
  const branches: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  let portal: T.Mesh | undefined;
  let lymph: ReturnType<typeof lymphScene> | undefined;
  group.visible = false;
  function connect(graph: VesselGraph) {
    if (portal) return;
    const paths = stations(graph);
    const ids = [
      "FJ3438",
      "FJ3647",
      "FJ3415",
      "FJ3440",
      ...hepaticBranches.filter((e) => e[1] === "portal").map((e) => e[0]),
    ];
    const walls = wallsOn(paths, body.structures, ids);
    if (!walls) return;
    portal = new T.Mesh(walls, lumen);
    portal.renderOrder = 7;
    group.add(portal);
    const bowel = body.get("gut")?.geometry;
    if (!bowel) return;
    for (const key of regionsOfBowel) {
      const geometry = territoryMesh(bowel, key, paths);
      if (!geometry) continue;
      const wall = lumen.clone();
      wall.uniforms = { ...lumen.uniforms, fine: { value: 1 }, tintStrength: { value: 1 } };
      const twigs = new T.Mesh(geometry, wall);
      twigs.renderOrder = 6;
      branches.push(twigs);
      group.add(twigs);
    }
  }
  function update(
    f: Frame,
    portion: Intake | undefined,
    emphasis: boolean,
    wide: boolean,
    time: number,
    dt: number,
    region?: Territory,
  ) {
    group.visible = !!portion;
    if (!portion) return;
    const fat = portion === "Fat";
    if (fat && !lymph) {
      lymph = lymphScene(body, true);
      group.add(lymph.group);
    }
    if (lymph) {
      lymph.group.visible = fat;
      if (fat) {
        lymph.update(f, dt, 0, "", 0);
        for (const o of lymph.group.children) {
          if (o instanceof T.Mesh && o.name === "intestinal")
            o.material.opacity = strength(o.geometry.userData.territory);
        }
      }
    }
    function strength(key: Territory) {
      if (!emphasis) return wide ? 0.21 : portion === "Water" ? 0.54 : 0.41;
      return region ? (key === region ? 1 : 0.086) : 0.78;
    }
    for (const m of branches) {
      m.visible = !fat;
      m.material.uniforms.tintStrength.value = strength(m.geometry.userData.territory);
    }
    if (portal) portal.visible = !fat;
    lumen.uniforms.tintStrength.value = portion === "Water" && !emphasis ? 0.83 : 1;
    const u = lumen.uniforms;
    const protein = portion === "Protein";
    const water = portion === "Water";
    u.water.value = +water;
    u.amino.value = Number(protein);
    u.clock.value = time;
    // For Water the green current shows ongoing uptake, never a
    // concentration of a tracked drink in portal blood.
    u.amount.value = Math.min(
      1,
      water ? f.waterUptake / 20 : protein ? f.proteinPortal / 69 : f.taggedPortal / 130,
    );
    u.intake.value = Math.sqrt(
      Math.min(1, water ? u.amount.value : protein ? f.proteinUptake / 0.28 : f.absorption / 0.81),
    );
    u.wide.value = +wide;
    u.emphasis.value = +emphasis;
  }
  return {
    group,
    connect,
    update,
    pick(ray: T.Raycaster): false | true | Territory {
      if (!group.visible) return false;
      const fat = lymph?.group.visible;
      if (!fat && portal?.visible && ray.intersectObject(portal, false)[0]) return true;
      const network = fat ? lymph!.group.children.filter((o) => o.name === "intestinal") : branches;
      const hit = ray.intersectObjects(network, false)[0]?.object;
      if (hit instanceof T.Mesh) return hit.geometry.userData.territory;
      return !!(fat && lymph!.pick(ray));
    },
    dispose() {
      portal?.geometry.dispose();
      lumen.dispose();
      for (const m of branches) {
        m.geometry.dispose();
        m.material.dispose();
      }
      lymph?.dispose();
    },
  };
}

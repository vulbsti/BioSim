import * as T from "three";
import { stations, wallsOn } from "./vascular";
import { hepaticBranches } from "./hepaticBranches";
import { lymphScene } from "./lymph";
import type { BodyMeshes } from "./anatomy";
import type { VesselGraph } from "../physical/vessel-flow";
import type { Portion } from "./balance";
import type { Frame } from "./model";

// Color travels along centerlines on named atlas veins. The marks are
// whole-compartment concentrations. Flow speed and emphasis are illustrative.
// Use the same enlarged lymph collectors as the view inside the route.
export function absorptionField(body: BodyMeshes) {
  const group = new T.Group();
  const lumen = new T.ShaderMaterial({
    uniforms: {
      clock: { value: 0 },
      intake: { value: 0 },
      amount: { value: 0 },
      amino: { value: 0 },
      wide: { value: 0 },
      emphasis: { value: 0 },
    },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    vertexShader: `
    attribute float station;
    uniform float wide,emphasis;
    varying float mm;
    varying vec3 N,E;
    void main(){
      mm=station;
      vec4 p=modelViewMatrix*vec4(position+normal*(.46+.93*wide+.46*emphasis),1.);
      N=normalMatrix*normal;
      E=-p.xyz;
      gl_Position=projectionMatrix*p;
    }`,
    fragmentShader: `
    varying float mm;
    varying vec3 N,E;
    uniform float clock,intake,amount,amino,emphasis;
    void main(){
      float front=pow(.5+.5*cos(.149*mm-clock*4.3),2.);
      float h=clamp(dot(normalize(N),normalize(vec3(-.51,.62,.73))),0.,1.);
      float center=max(0.,dot(normalize(N),normalize(E)));
      vec3 color=mix(vec3(1.,.712,.117),vec3(1.,.41,.366),amino);
      vec3 base=vec3(.141,.356,.4);
      float radiance=sqrt(amount);
      vec3 dyed=mix(base,color,smoothstep(0.,.19,radiance));
      vec3 tint=(.29+.24*h+.41*radiance+.36*front*intake)*dyed;
      tint+=vec3(1.,.919,.71)*(.36*pow(h,19.)+.42*front*front*intake);
      float a=(.18+.29*emphasis+.54*radiance+.16*center);
      gl_FragColor=vec4(tint,clamp(a,0.,1.));
    }`,
  });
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
  }
  function update(
    f: Frame,
    portion: Portion | undefined,
    emphasis: boolean,
    wide: boolean,
    time: number,
    dt: number,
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
      if (fat) lymph.update(f, dt, 0, "", 0);
    }
    if (portal) portal.visible = !fat;
    const u = lumen.uniforms;
    const protein = portion === "Protein";
    u.amino.value = Number(protein);
    u.clock.value = time;
    u.amount.value = Math.min(1, protein ? f.proteinPortal / 69 : f.taggedPortal / 130);
    u.intake.value = Math.sqrt(Math.min(1, protein ? f.proteinUptake / 0.28 : f.absorption / 0.81));
    u.wide.value = +wide;
    u.emphasis.value = +emphasis;
  }
  return {
    group,
    connect,
    update,
    pick(ray: T.Raycaster) {
      if (!group.visible) return false;
      if (lymph?.group.visible) return !!lymph.pick(ray);
      return !!(portal?.visible && ray.intersectObject(portal, false)[0]);
    },
    dispose() {
      portal?.geometry.dispose();
      lumen.dispose();
      lymph?.dispose();
    },
  };
}

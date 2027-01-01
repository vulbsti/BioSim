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

// Use the same station coordinates as the beginning of the trip to
// muscle. Start on the illustrated tributaries and hold the fan of
// branches in the liver while blood is still visible there.
export function portalStation(t: number, region?: Territory) {
  const start = region === "jejunum" ? 0.076 : 0.032;
  return t <= 0.5
    ? start + (0.135 - start) * t * 2
    : t <= 0.77
      ? 0.135 + ((0.19 - 0.135) * (t - 0.5)) / 0.27
      : 0.19 + ((0.241 - 0.19) * (t - 0.77)) / 0.23;
}
export function portalRegion(t: number) {
  return t < 0 ? undefined : t < 0.5 ? "gut" : t < 0.77 ? "vessels" : t >= 1 ? "arrived" : "liver";
}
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
      passage: { value: -1 },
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
    uniform float clock,intake,passage,amount,amino,water,emphasis,tintStrength,fine,wide;
    void main(){
      // The broad wake and the leading edge use the same distance along
        // the actual vessel. Preserve a quiet interval between arrivals.
        float phase=fract(.0116*mm-clock*.36);
        float front=smoothstep(.21,.83,phase)*(1.-smoothstep(.83,1.,phase));
        float crest=pow(.5+.5*cos(6.283185*(phase-.825)),16.);
      float h=clamp(dot(normalize(N),normalize(vec3(-.51,.62,.73))),0.,1.);
      float center=max(0.,dot(normalize(N),normalize(E)));
      vec3 color=mix(vec3(1.,.712,.117),vec3(1.,.41,.366),amino);
      color=mix(color, vec3(.19,1.,.73),water);
      float load=sqrt(amount);
        // Keep a shaded wall between pulses. The amber, coral or green
        // highlight marks intake into blood, separate from luminal food.
        vec3 base=mix(vec3(.162,.045,.149),vec3(.286,.34,.594),.18+.55*h);
        vec3 wall=base*(.54+.42*h+.21*center)+.096*pow(h,19.);
        vec3 core=mix(wall,color*(.44+.38*h+.16*center),load*(.249+.34*emphasis+.16*wide));
        vec3 tint=mix(core,color*(.65+.41*h+.31*center),intake*(.58*front+.26*crest));
        tint+=vec3(1.,.946,.83)*(.58*intake*crest*center+.09*pow(h,23.));
        float a=.33+.27*emphasis+.38*load+.11*center+.19*intake*front;
        a*=mix(1.,.61+.36*front*intake+.32*emphasis,fine);
        if(passage>=0.){
          // Signed mm are continuous into the mesenteric trunk. Distances
          // start at the farthest illustrated fold and end in the liver.
          float station=mm<0.?mix(.0,.161,clamp(1.+mm/350.,0.,1.)):mix(.161,.244,clamp(mm/180.,0.,1.));
          float age=passage*.85-station;
          float rim=1.-smoothstep(.0,.018,abs(age));
          float wake=smoothstep(-.018,0.,age)*(1.-smoothstep(.014,.078,age));
          float strength=1.-exp(-amount*7.);
          float here=(1.-smoothstep(.03,.162,abs(age)))*strength;
          vec3 blood=vec3(.107,.423,.632)*(.56+.43*h+.24*center)+.18*pow(h,19.);
          vec3 dye=color*(.34+.62*h+.14*center)+vec3(.51,.45,.39)*rim*(.63+.37*h)+.11*pow(h,23.);
          tint=mix(blood,dye,clamp(strength*(wake+.56*rim),0.,1.));
          a=mix(.4,.126,fine)+here*.48+strength*(.67*wake+.53*rim);
        }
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
    quiet = false,
    passage = -1,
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
          if (o instanceof T.Mesh && o.name && o.name !== "vein")
            o.material.opacity =
              o.name === "intestinal" ? strength(o.geometry.userData.territory) : quiet ? 0.105 : 1;
        }
      }
    }
    function strength(key: Territory) {
      if (quiet) return 0.066;
      if (!emphasis) return wide ? 0.21 : portion === "Water" ? 0.54 : 0.41;
      return region ? (key === region ? 1 : 0.086) : 0.78;
    }
    for (const m of branches) {
      m.visible = !fat;
      m.material.uniforms.tintStrength.value = strength(m.geometry.userData.territory);
    }
    if (portal) portal.visible = !fat;
    lumen.uniforms.tintStrength.value = quiet ? 0.095 : portion === "Water" && !emphasis ? 0.83 : 1;
    const u = lumen.uniforms;
    const protein = portion === "Protein";
    const water = portion === "Water";
    u.water.value = +water;
    u.amino.value = Number(protein);
    u.clock.value = time;
    u.passage.value = passage;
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
    pick(ray: T.Raycaster, front = Infinity, tolerance = 0): false | true | Territory {
      if (!group.visible) return false;
      const fat = lymph?.group.visible;
      if (!fat && portal?.visible && ray.intersectObject(portal, false)[0]) return true;
      const network = fat ? lymph!.group.children.filter((o) => o.name === "intestinal") : branches;
      const hit = ray.intersectObjects(network, false)[0];
      if (hit?.object instanceof T.Mesh) {
        // The small collecting branches are drawn through the wall for
        // context. Only a highlighted route should take a tap through
        // the organ in front. The main trunk stays a direct target.
        if (!lumen.uniforms.emphasis.value && hit.distance > front) return false;
        return hit.object.geometry.userData.territory;
      }
      if (fat && lymph!.pick(ray)) return true;
      if (!tolerance || !lumen.uniforms.emphasis.value) return false;
      // Most collecting vessels are only a pixel wide. In a selected
      // route a near miss can land on a gap between adjacent branches.
      // Compare the projected distances after checking for direct hits.
      let best = tolerance * tolerance,
        near: Territory | false = false;
      const point = new T.Vector3();
      for (const wall of network) {
        if (!(wall instanceof T.Mesh) || !wall.visible) continue;
        const positions = wall.geometry.getAttribute("position");
        for (let i = 0; i < positions.count; i++) {
          point.fromBufferAttribute(positions, i).applyMatrix4(wall.matrixWorld);
          const distance = ray.ray.distanceSqToPoint(point) / point.distanceToSquared(ray.ray.origin);
          if (distance < best) {
            near = wall.geometry.userData.territory;
            best = distance;
          }
        }
      }
      return near;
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

import * as T from "three";
import { boluses, type TravellingBite } from "./bolus";
import { contour, section } from "./incision";
import { gastricState } from "./gastric";
import { biteId, receiving, batches, fillingInlet } from "./receiving";
import { lastSwallowFrame } from "./swallow";
import { atlasField } from "./atlasField";
import { type diorama, type sheet, v3, smooth, sin, tissuePigment } from "./tissue";
import type { Frame } from "./model";

// The first mouthful is already in the stomach. The other eleven share
// the arrival clock of the interior study. Compress the upper transport
// to leave time for the approach through the ring, fall and settlement.
export function fillingPass(frame: number, late: boolean) {
  const progress = frame / lastSwallowFrame;
  const batch = receiving(progress);
  return { ...batch, progress, ...fillingInlet(batch.through, late) };
}

// The ring ends at 268. Keep the trailing pieces in the flexible
// passage until the group clears the lip of the atlas stomach.
// The menu and the geometry switch on the same frame.
export const releaseAtInlet = 276;
export function visibleBites(frame: number, late: boolean) {
  const path = fillingPass(frame, late);
  const present = path.batch + 1 + (path.phase.place >= releaseAtInlet ? 1 : 0);
  return { present, settled: Math.floor(path.landed) + 1 };
}
type Pass = ReturnType<typeof fillingPass>;
type Scene = ReturnType<typeof diorama>;

// Use the same atlas space for the fluid behind the opening and its
// upper surface. Keep bubbles, patches of broth and falling crumbs
// anchored in the stomach when the viewer changes the angle.
function suspension(
  level: { value: number },
  time: { value: number },
  pulse: { value: T.Vector4 },
  bites: { value: T.Vector4[] },
  water: boolean,
  surface: boolean,
) {
  const material = new T.ShaderMaterial({
    uniforms: { level, time, pulse, bites, veil: { value: 1 } },
    defines: { ...(water ? { WATER: 1 } : {}), ...(surface ? { SURFACE: 1 } : {}) },
    side: surface ? T.DoubleSide : T.FrontSide,
    transparent: true,
    depthWrite: false,
    vertexShader: `
      varying vec3 p, eye;
      void main(){
        p=position;
        vec4 q=modelViewMatrix*vec4(position,1.);
        eye=-q.xyz*mat3(modelViewMatrix);
        gl_Position=projectionMatrix*q;
      }`,
    fragmentShader: `
      ${atlasField}
      uniform float level,time,veil;
      uniform vec4 pulse;
      #ifndef WATER
        uniform vec4 bites[${batches}];
        // How much liquid separates this face and the nearest bite?
        // Leave the actual fragments visible through a short column.
        float throughBroth(vec3 at, vec3 direction){
          float nearest=0.;
          for(int i=0;i<${batches};i++){
            vec4 bite=bites[i];
            if(bite.w<.4) continue;
            vec3 from=at-bite.xyz;
            float deep=dot(from,direction);
            if(deep< -bite.w*1.4) continue;
            vec3 local=(from-direction*deep)/bite.w;
            float r=dot(local,local);
            float cover=1.-smoothstep(.73,1.98,r);
            nearest=max(nearest,cover*(1.-.74*smoothstep(15.,56.,deep)));
          }
          return nearest;
        }
      #endif
      varying vec3 p,eye;
      float swell(vec2 v){
        float r=distance(v,pulse.xy);
        float d=(r-pulse.z)*.23;
        float dip=d+1.03;
        return pulse.w*(exp(-d*d)-.83*exp(-dip*dip)-.64*exp(-r*r*.026));
      }
      void main(){
        float depth=level-p.y;
        vec2 location=p.xz;
        #ifndef SURFACE
          // At the open face the liner turns away from the actual
          // section. Project the crest onto this end of the pool.
          location.y=mix(location.y,pulse.y,.62);
        #endif
        float swellHere=swell(location);
        float ripple=sin(p.x*.26+.68*sin(p.z*.21)+time*2.37)*sin(.143*p.z-time*2.93);
        float h=swellHere+.62*ripple;
        #ifndef SURFACE
          if(depth+h<0.)discard;
        #endif
        vec3 v=normalize(eye);
        float submerged=smoothstep(0.,52.,depth);
        float skin=1.-smoothstep(.0,5.2,depth+h);
        vec3 q=p+vec3(.63*ripple,h,.48*ripple)-vec3(0.,1120.,0.);
        q.xz+=vec2(-.54,.36)*time;
        float cloud=field(.083*q+.54*field(.17*q));
        float bits=field(q*vec3(.24,.32,.26)+cloud*.77);
        float pores=field(.55*q+.4*bits);
        vec3 a=q*.31;
        float cell=field(floor(a)*2.75);
        float bubble=length(fract(a)-.5);
        float bead=step(.66,cell)*(1.-smoothstep(.06,.185,abs(bubble-.24*cell)));
        float glint=(.48+.57*pores)*(1.-smoothstep(.0,1.48,abs(depth+h)));
        #ifdef SURFACE
          float dx=swell(location+vec2(1.,0.))-swellHere+.14*cos(.28*q.x+2.4*time);
          float dz=swell(location+vec2(0.,1.))-swellHere+.18*sin(.34*q.z+.88*ripple+time);
          vec3 n=normalize(vec3(-dx+.35*(bits-.5),1.,-dz+.48*(pores-.5)));
          vec3 key=normalize(vec3(-.34,.76,-.53));
          float light=max(0.,dot(n,normalize(key+v)));
          glint=.064+.85*pow(light,47.)+.32*pow(1.-abs(dot(n,v)),4.);
          skin=1.;
        #endif
        #ifdef WATER
          vec3 color=mix(vec3(.235,.711,.81),vec3(.055,.286,.49),submerged);
          color+=.123*ripple+.124*(bits-.5)+.08*cloud;
          float alpha=.49+.19*submerged;
        #else
          vec3 color=mix(vec3(.72,.36,.093),vec3(.354,.126,.044),submerged);
          float crumb=smoothstep(.595,.84,.56*bits+.33*cloud+.24*pores);
          color*=.79+.58*cloud+.24*(bits-.5);
          color=mix(color,vec3(.96,.674,.317)*(.67+.44*pores),crumb*.68);
          color+=.133*(pores-.46);
          float seen=throughBroth(p,v);
          float alpha=mix(.685+.11*submerged+.131*crumb,.146+.1*cloud,seen);
          color*=1.-.25*seen;
          #ifdef SURFACE
            float lit=max(0.,dot(n,key));
            color*=.46+.63*lit;
            // Darker wet patches form at the edge of a partly immersed bite.
            color*=1.-.34*throughBroth(p,-key);
          #endif
        #endif
        color+=vec3(1.,.97,.82)*(.62*glint+.58*bead*(.28+.6*skin)+.077*skin);
        #ifdef SURFACE
          alpha*=.73;
        #endif
        gl_FragColor=vec4(color,veil*min(.965,alpha+.25*glint+.18*bead));
      }`,
  });
  material.onBeforeCompile = (shader, renderer) => {
    shader.uniforms.tissueCells = { value: tissuePigment(renderer) };
  };
  return material;
}

// Keep a stationary sleeve against the atlas folds. Only the upper
// contour is re-cut as liquid rises. The opening of the sac itself can
// be moved or closed independently without moving its contents.

// The chewed surfaces and their grain continue into the pool. Fit one
// extra copy to the moving cross sections of the esophagus, then release
// it onto the unmodified positions used by the filling view. Draw a piece
// in one place only. Earlier arrivals stay in the pool while this runs.
function travellingBite(scene: Scene, parent: T.Group) {
  const shapes = new T.Group();
  parent.add(shapes);
  shapes.visible = false;
  const pieces: { source: T.InstancedMesh; mesh: T.InstancedMesh; matrix: T.Matrix4 }[] = [];
  const site = v3(),
    p = v3(),
    a = v3(),
    b = v3(),
    c = v3(),
    d = v3(),
    at = v3();
  let scale = 1,
    posed = false;
  const slot: TravellingBite = {
    rank: 0,
    carry(index, source, pose, point, size, colour) {
      let part = pieces[index];
      if (!part) {
        const mesh = scene.add(
          "bolus",
          new T.InstancedMesh(source.geometry.clone(), source.material, 1),
          shapes,
        );
        // A clone still in the esophagus must not inherit a settled
        // piece's waterline from the first instance in the pool.
        mesh.geometry.getAttribute("poolPlane").setXYZW(0, 0, 1, 0, 1000);
        mesh.geometry.getAttribute("crumbCore").setXYZW(0, 0, 0, 0, 0);
        mesh.userData.fragment = index;
        mesh.setMatrixAt(0, new T.Matrix4());
        part = pieces[index] = { source, mesh, matrix: new T.Matrix4() };
      }
      site.copy(point);
      scale = size;
      part.matrix.copy(pose);
      part.mesh.setColorAt(0, colour);
      part.mesh.instanceColor!.needsUpdate = true;
      posed = true;
    },
  };
  return {
    start(rank: number) {
      shapes.visible = false;
      posed = false;
      slot.rank = rank;
      return slot;
    },
    bend(body: ReturnType<typeof sheet>, spine: T.Vector3[], s: number) {
      if (!posed) return;
      shapes.visible = true;
      const { rows, columns, points } = body,
        stride = columns + 1;
      const release = smooth(249, releaseAtInlet, s);
      for (const { source, mesh, matrix } of pieces) {
        const input = source.geometry.getAttribute("position");
        const out = mesh.geometry.getAttribute("position");
        for (let j = 0; j < input.count; j++) {
          p.fromBufferAttribute(input, j).applyMatrix4(matrix);
          at.copy(p).sub(site).divideScalar(scale);
          const length = -at.y * 1.14;
          const t =
            Math.abs(length) < 0.85
              ? length
              : Math.sign(length) * (0.85 + 0.145 * Math.tanh((Math.abs(length) - 0.85) / 0.145));
          const row = (rows * Math.acos(-t)) / Math.PI;
          const column = columns * ((Math.atan2(at.x, at.z) / (2 * Math.PI) + 1) % 1);
          const i = Math.floor(row),
            x = Math.floor(column),
            k = i * stride + x;
          const u = row - i,
            v = column - x;
          const dist = (1.18 * Math.hypot(at.x, at.z)) / Math.sqrt(1 - t * t);
          const r = dist < 0.86 ? dist : 0.86 + 0.13 * Math.tanh((dist - 0.86) / 0.13);
          a.fromBufferAttribute(points, k).lerp(b.fromBufferAttribute(points, k + 1), v);
          c.fromBufferAttribute(points, k + stride).lerp(d.fromBufferAttribute(points, k + stride + 1), v);
          at.copy(spine[i])
            .lerp(spine[i + 1], u)
            .lerp(a.lerp(c, u), r)
            .lerp(p, release);
          out.setXYZ(j, at.x, at.y, at.z);
        }
        out.needsUpdate = true;
        mesh.geometry.computeVertexNormals();
        mesh.geometry.boundingSphere = mesh.boundingSphere = null;
      }
    },
  };
}

export function bodyIntake(scene: Scene, cavity: T.BufferGeometry) {
  const root = new T.Group();
  scene.group.add(root);
  const level = { value: 0 },
    time = { value: 0 },
    pulse = { value: new T.Vector4() };
  const bites = { value: Array.from({ length: batches }, () => new T.Vector4(0, 0, 0, 0)) };
  const pools = [true, false].map((water) => {
    const sleeve = new T.Mesh(cavity, suspension(level, time, pulse, bites, water, false)),
      top = new T.Mesh(new T.BufferGeometry(), suspension(level, time, pulse, bites, water, true));
    root.add(sleeve, top);
    return { sleeve, top };
  });
  // Sample the ripple and the spreading crest on the liquid above the
  // clump. Match the SURFACE branch of suspension, in atlas coordinates.
  function brothHeight({ x, z }: T.Vector3) {
    const p = pulse.value,
      t = time.value;
    const r = Math.hypot(x - p.x, z - p.y);
    const d = (r - p.z) * 0.23,
      dip = d + 1.03;
    const crest = p.w * (Math.exp(-d * d) - 0.83 * Math.exp(-dip * dip) - 0.64 * Math.exp(-r * r * 0.026));
    const ripple = sin(x * 0.26 + 0.68 * sin(z * 0.21) + t * 2.37) * sin(0.143 * z - t * 2.93);
    return level.value + crest + 0.62 * ripple;
  }
  let last = 0;
  const place = v3();
  const landingAngle = new T.Euler();
  const slope = (p: T.Vector3, x: number, z: number) =>
    (brothHeight(place.set(p.x + x, p.y, p.z + z)) - brothHeight(place.set(p.x - x, p.y, p.z - z))) /
    (2 * (x + z));
  const throughTube = travellingBite(scene, root);
  const pieces = new T.Group();
  root.add(pieces);
  let food: ReturnType<typeof boluses> | undefined;
  function move(initial: Frame, path: Pass, front: T.Vector3, single?: number) {
    const load = gastricState(initial);
    const { batch, landed, through, progress } = path;
    const travelSlot = throughTube.start(single === undefined ? batch + 1 : 0);
    const carrying = (single ?? path.phase.place) < releaseAtInlet;
    const fraction = (Math.sqrt(landed + 1) - 1) / (Math.sqrt(batches) - 1);
    const base = single !== undefined ? 1121.7 + 9.3 * smooth(295, 319, single) : 1131;
    // Match the atlas meal display, leaving space under the open inlet.
    const finish = Math.min(1198, 1120 + 91 * load.fill * (0.65 + 0.35 * load.fill));
    const h = base + Math.max(0, finish - base) * fraction;
    level.value = h;
    time.value = progress * batches;
    // The landing moves back as the surface rises toward the inlet.
    // Hold its position after contact and let the crest reach the wall.
    const rise = smooth(1132, 1198, h);
    const impact = smooth(0.62 - 0.16 * rise, 1, through);
    pulse.value.set(
      25 + 27 * rise,
      71 - 29 * rise,
      3 + 32 * impact,
      impact >= 1 ? 0 : 5.6 * sin(Math.PI * impact),
    );
    const selected = load.water ? 0 : 1;
    root.visible = load.amountVisible;
    for (const [i, pool] of pools.entries()) {
      pool.sleeve.visible = pool.top.visible = i === selected && h > 1122;
    }
    const { top } = pools[selected];
    if (top.visible && (last !== h || top.userData.height !== h)) {
      const spans = contour(cavity, "y", h);
      for (const loop of spans) for (const p of loop) p.y = -p.y;
      top.geometry.dispose();
      top.geometry = section(spans)
        .rotateX(-Math.PI / 2)
        .translate(0, h, 0);
      top.userData.height = last = h;
    }
    pieces.visible = !load.water;
    if (!load.water) {
      if (!food) {
        const local = {
          ...scene,
          group: pieces,
          add: <M extends T.Mesh>(name: string, m: M) => scene.add(name, m, pieces),
        };
        food = boluses(
          local,
          false,
          (bite, _, out) => {
            out.set(bite.z, bite.u, bite.spin);
            return 1;
          },
          { height: brothHeight },
        );
      }
      // Keep each group of 19 fragments in the same order as the
      // section. The first rests low, then earlier bites move out of the
      // landing area. The atlas bends back away from the observer.
      for (const spot of bites.value) spot.w = 0;
      food(
        load,
        0,
        progress,
        (index, rank, pos, size, attitude) => {
          if (single !== undefined && rank !== 0) return 0;
          const travel = single ?? (rank === batch + 1 ? path.phase.place : undefined);
          const spread = smooth(0, 2.8, landed);
          const { x: along, y: lane } = pos;
          const height = 0.14 + 0.83 * ((rank * 0.618034 + 0.18) % 1);
          const width = Math.min(10.2, Math.max(6.9, size * 1.19));
          // The higher cross sections sit further right and posterior.
          // Low batches spread towards the outlet before the pile rises.
          const x = 6 + 0.68 * along + 4.4 * sin(2.7 * index);
          const fromMiddle = smooth(1135, 1172, h);
          const zLane = lane * (5 + 8 * fromMiddle);
          const low = 1131.2 + 0.0068 * (x - 28) ** 2;
          const y = low + Math.max(0, h - low - 1) * height;
          const upper = smooth(1142, 1166, y);
          const left = 9 + 38 * upper;
          const right = 53 + 24 * smooth(1134, 1155, y);
          const xIn = left + (right - left) * smooth(24, 91, x);
          const z = 71 - 0.3 * Math.max(0, xIn - 44) - 0.49 * Math.max(0, y - 1143) + zLane;
          pos.set(30, 1131.3, 70).lerp(place.set(xIn, y, z), spread);
          if (travel !== undefined) {
            const settle = smooth(284, 319, travel);
            pos.lerp(front, 1 - settle);
            pos.x += Math.max(0, 47 - pos.x) * smooth(1203, 1181, pos.y) * smooth(1145, 1168, pos.y);
          }
          const scale = 9.1 + (width - 9.1) * spread;
          // Unwind at the inlet. Then let the two sides of a floating
          // mouthful follow the slope of the same crest as the liquid.
          const unwind =
            travel === undefined ? 0 : smooth(releaseAtInlet, 287, travel) * (1 - smooth(287, 318, travel));
          const rock = 0.67 * (1 - smooth(0.25, 1.45, Math.abs(h - pos.y) / scale));
          const half = 0.62 * scale;
          attitude.setFromEuler(
            landingAngle.set(
              0.34 * unwind - rock * Math.atan(slope(pos, 0, half)),
              0.29 * unwind * sin(2.5 * index + 0.7),
              -0.23 * unwind + rock * Math.atan(slope(pos, half, 0)),
            ),
          );
          if (travel === undefined || !carrying) bites.value[rank].set(pos.x, pos.y, pos.z, scale);
          return scale;
        },
        carrying ? travelSlot : undefined,
      );
    }
    return h;
  }
  return {
    root,
    move,
    bend: throughTube.bend,
    pick(ray: T.Raycaster) {
      if (!root.visible) return;
      const hit = pieces.visible && food ? food.pick(ray) : scene.pick(ray);
      if (hit && biteId(hit)) return hit;
      if (hit === "stomach" || hit === "folds" || hit === "bolus") return "stomach";
    },
    focus(target: string) {
      const id = biteId(target);
      const spot = bites.value[id - 1];
      const see = root.visible && pieces.visible && spot?.w > 0.17;
      food?.focus(see ? target : "");
      if (see) food?.wetSelected(brothHeight);
      for (const { sleeve, top } of pools)
        sleeve.material.uniforms.veil.value = top.material.uniforms.veil.value = see ? 0.15 : 1;
      // Reuse the location already used to shade the liquid around this
      // fragment cluster. Its centre changes as later bites displace it.
      return see ? spot : undefined;
    },
    dispose() {
      for (const p of pools) {
        p.top.geometry.dispose();
        p.top.material.dispose();
        p.sleeve.material.dispose();
      }
    },
  };
}

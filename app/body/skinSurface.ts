import * as T from "three";
import { noise, smooth } from "./tissue";
import { surfaceSamples } from "./skinSite";

// FJ2810 contains distinct outer and inward-facing shells. The highest
// vertex belongs to the outer shell. A point of emission must be on the
// same connected surface. Weight by area, not by the number of vertices.
export function exteriorSkin(g: T.BufferGeometry) {
  const idx = g.getIndex()!,
    p = g.getAttribute("position");
  const parent = Int32Array.from({ length: p.count }, (_, i) => i);
  let top = 0;
  for (let i = 1; i < p.count; i++) if (p.getY(i) > p.getY(top)) top = i;
  function root(i: number) {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  }
  for (let i = 0; i < idx.count; i += 3) {
    const a = root(idx.getX(i));
    parent[root(idx.getX(i + 1))] = a;
    parent[root(idx.getX(i + 2))] = a;
  }
  const group = root(top),
    faces: number[] = [],
    areas: number[] = [];
  const tri = new T.Triangle();
  function triangle(i: number, out = tri) {
    return out.setFromAttributeAndIndices(p, idx.getX(i), idx.getX(i + 1), idx.getX(i + 2));
  }
  let area = 0;
  for (let i = 0; i < idx.count; i += 3) {
    if (root(idx.getX(i)) !== group) continue;
    const a = triangle(i).getArea();
    if (a < 1e-6) continue;
    area += a;
    areas.push(area);
    faces.push(i);
  }
  const q = new T.Vector3(),
    test = new T.Vector3();
  function nearest(point: T.Vector3) {
    let best = Infinity,
      id = faces[0];
    for (const i of faces) {
      triangle(i).closestPointToPoint(point, test);
      const d = test.distanceToSquared(point);
      if (d >= best) continue;
      best = d;
      id = i;
      q.copy(test);
    }
    return { point: q.clone(), normal: triangle(id).getNormal(new T.Vector3()) };
  }
  function drop(i: number) {
    let lo = 0,
      hi = faces.length - 1;
    const w = area * ((0.3721 + i * 0.618033989) % 1);
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (areas[mid] < w) lo = mid + 1;
      else hi = mid;
    }
    const v = triangle(faces[lo]);
    const u = Math.sqrt(noise(i + 2.612)),
      t = noise(i * 0.517 + 43);
    const point = v.a
      .clone()
      .multiplyScalar(1 - u)
      .addScaledVector(v.b, u * (1 - t))
      .addScaledVector(v.c, u * t);
    const normal = v.getNormal(new T.Vector3());
    return { point, normal, face: faces[lo] };
  }
  // Project each downhill step only on faces adjoining the current one.
  // A global nearest point would let a trickle jump to the opposite knee.
  const fan = new Map<number, number[]>();
  function downhill(start: ReturnType<typeof drop>, steps: number) {
    if (!fan.size) {
      for (const i of faces)
        for (let k = 0; k < 3; k++) {
          const j = idx.getX(i + k);
          if (!fan.has(j)) fan.set(j, []);
          fan.get(j)!.push(i);
        }
    }
    const path = [start];
    const step = new T.Vector3();
    for (let j = 0; j < steps; j++) {
      const cur = path[j];
      const target = step.set(0, -8, 0).projectOnPlane(cur.normal).add(cur.point);
      let err = target.distanceToSquared(cur.point),
        face = cur.face;
      q.copy(cur.point);
      for (let k = 0; k < 3; k++) {
        for (const i of fan.get(idx.getX(cur.face + k))!) {
          triangle(i).closestPointToPoint(target, test);
          const d = test.distanceToSquared(target);
          if (test.y <= cur.point.y && d < err) {
            face = i;
            err = d;
            q.copy(test);
          }
        }
      }
      path.push({ point: q.clone(), normal: triangle(face).getNormal(new T.Vector3()), face });
    }
    return path;
  }
  // Sample a disc in the tangent plane and reproject onto the surface.
  // A runoff trail follows downhill along neighboring triangles.
  function field(center: T.Vector3) {
    const spot = nearest(center);
    const right = new T.Vector3(0, 1, 0).cross(spot.normal);
    if (right.lengthSq() < 0.01) right.set(1, 0, 0).cross(spot.normal);
    right.normalize();
    const up = spot.normal.clone().cross(right);
    const nearby: T.Triangle[] = [];
    for (const i of faces) {
      const t = triangle(i);
      if (
        t.closestPointToPoint(spot.point, test).distanceToSquared(spot.point) < 65 * 65 &&
        t.getNormal(test).dot(spot.normal) > -0.1
      )
        nearby.push(t.clone());
    }
    function project(point: T.Vector3) {
      let best = Infinity,
        hit = nearby[0];
      for (const t of nearby) {
        const d = t.closestPointToPoint(point, test).distanceToSquared(point);
        if (d < best) {
          best = d;
          hit = t;
          q.copy(test);
        }
      }
      return { point: q.clone(), normal: hit.getNormal(new T.Vector3()) };
    }
    return Array.from({ length: 66 }, (_, i) => {
      const a = 2.39996 * i,
        // The example pore is at the point the visitor entered.
        r = i ? Math.sqrt(0.018 + 0.982 * noise(i + 0.3347)) * 34 : 0;
      const point = spot.point
        .clone()
        .addScaledVector(right, r * Math.cos(a))
        .addScaledVector(up, r * Math.sin(a));
      const path = [project(point)];
      // Vary the length and direction of each downhill run a little.
      // This stands in for irregular wetting along the fine creases.
      const step = 1.53 + 1.83 * noise(i * 1.53 + 1.26);
      const sideways = new T.Vector3();
      for (let j = 1; j <= 9; j++) {
        const last = path[j - 1];
        const tangent = new T.Vector3(0, -step, 0).projectOnPlane(last.normal);
        sideways.crossVectors(last.normal, tangent);
        const turn = 0.21 * Math.sin(a + j * 0.83) + 0.22 * (noise(j * 1.7 + i * 17) - 0.5);
        tangent.addScaledVector(sideways, turn);
        const next = project(last.point.clone().add(tangent));
        path.push(
          next.point.y <= last.point.y && next.point.distanceToSquared(last.point) < 24 ? next : last,
        );
      }
      return path;
    });
  }
  return { area, faces, nearest, drop, downhill, field };
}

type Skin = ReturnType<typeof exteriorSkin>;
// The cap opens against the skin, with its local +Y uphill. Broader
// caps and narrow wet streaks share a moving reflection. The tint and
// vapor are visual aids. Dimensions are exaggerated at this scale.
function wetSkin(count: number, trail = false) {
  const cap = trail
    ? new T.PlaneGeometry(2, 2)
    : new T.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, 1.76).rotateX(Math.PI / 2);
  const paint = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { film: { value: +trail } },
    vertexShader: `
      attribute float emphasis;
      varying float alpha;
      varying vec3 N,E;
      varying vec2 local;
      uniform float film;
      void main(){
        alpha=emphasis;
        mat3 basis=mat3(instanceMatrix);
        vec3 stretch=vec3(dot(basis[0],basis[0]),dot(basis[1],basis[1]),dot(basis[2],basis[2]));
        vec3 p=position;
        // A running bead has a broader head and a drawn-out tail.
        float pull=(1.-film)*smoothstep(1.,2.45,stretch.y/max(.00001,stretch.x));
        p.x*=1.-.235*pull*p.y;
        p.z*=1.-.32*pull*p.y;
        local=position.xy;
        N=normalMatrix*(basis*(normal/max(stretch,vec3(.0000001))));
        vec4 eye=modelViewMatrix*instanceMatrix*vec4(p,1.);
        E=-eye.xyz;
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying float alpha;
      varying vec3 N,E;
      varying vec2 local;
      uniform float film;
      void main(){
        vec3 n=normalize(N),v=normalize(E);
        float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
        if(film>.5){
          // A thin wet trail keeps the skin tone visible underneath.
          float x=local.x;
          float gleam=exp(-18.*(x+.32)*(x+.32));
          vec3 streak=mix(vec3(.17,.115,.11),vec3(.695,.913,.967),gleam);
          gl_FragColor=vec4(streak,alpha*(.287+.157*gleam)*(1.-smoothstep(.4,1.,abs(x))));
          return;
        }
        vec3 env=reflect(-v,n);
        float sky=smoothstep(-.55,.53,env.y);
        float softbox=pow(max(0.,dot(env,normalize(vec3(-.52,.74,.62)))),5.);
        float key=pow(max(0.,dot(env,normalize(vec3(-.53,.59,.68)))),54.);
        float slit=pow(max(0.,dot(env,normalize(vec3(.657,.311,.586)))),39.);
        float arc=smoothstep(.33,.89,local.x*.38-local.y*.95)*(1.-smoothstep(.83,1.,length(local)));
        vec3 tint=mix(vec3(.33,.75,.91),vec3(.045,.305,.43),sky);
        vec3 water=tint+vec3(.39,.16,.08)*(1.-sky)+vec3(.51,.89,1.)*arc;
        water+=vec3(.62,.78,.97)*(.37*softbox+.49*rim)+vec3(1.,.99,.92)*(1.32*key+.71*slit);
        float strength=(.36+.19*sky+.45*rim+.66*arc+.47*softbox+.73*slit+.48*key);
        gl_FragColor=vec4(water,alpha*min(.98,strength));
      }`,
  });
  return new T.InstancedMesh(cap, paint, count);
}

function risingMist() {
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    vertexShader: `
      attribute float emphasis;
      varying vec2 st;
      varying float intensity;
      void main(){
        vec3 d=instanceMatrix[0].xyz;
        float t=instanceMatrix[1].x;
        float seed=instanceMatrix[1].y;
        float amount=instanceMatrix[1].z;
        vec3 n=normalize(normalMatrix*d);
        vec3 start=instanceMatrix[3].xyz;
        float age=uv.y*t;
        vec3 pt=start+d*(.46+age*(7.+5.*seed));
        pt.y+=age*age*18.;
        vec4 eye=modelViewMatrix*vec4(pt,1.);
        vec2 dir=normalize(vec2(n.x+.095,n.y+.385+age));
        vec2 across=vec2(dir.y,-dir.x);
        float curl=sin(seed*42.+age*7.-2.*t)+.5*sin(age*16.+4.*seed);
        eye.xy+=across*((.95+age*8.4)*position.x+1.37*age*curl);
        st=vec2(uv.x*2.-1.,uv.y);
        intensity=emphasis*amount*smoothstep(.01,.39,t)*(1.-smoothstep(.62,1.,t))*smoothstep(-.28,.45,n.z);
        gl_Position=projectionMatrix*eye;
      }`,
    fragmentShader: `
      varying vec2 st;
      varying float intensity;
      void main(){
        float profile=exp(-5.*st.x*st.x)*smoothstep(0.,.16,st.y)*(1.-smoothstep(.23,1.,st.y));
        gl_FragColor=vec4(.36,.962,1.,min(.87,.97*profile*intensity));
      }`,
  });
  material.forceSinglePass = true;
  return new T.InstancedMesh(new T.PlaneGeometry(1, 1, 1, 12), material, 66);
}
export function beadCount(sweat: number) {
  return Math.min(66, Math.round(sweat * 9.4));
}

// Keep each pore's phase and evaporation threshold stable between runs.
// These are samples illustrating a fraction, never measured local outcomes.

// The wide field staggers 780 sites. Its period differs from the local
// droplet pattern. Offset by only a fraction to avoid wrapping birth to 1.
export function surfaceAge(source: number, clock: number) {
  return (clock + ((source * 0.3917) % 1)) % 1;
}
export function surfaceClock(source: number, age: number) {
  const start = (source * 0.3917) % 1;
  const t = Math.min(age, 0.99999) - start;
  return t < 0 ? t + 1 : t;
}
export function emissionCount(sweat: number) {
  return Math.min(surfaceSamples, Math.round(sweat * 91));
}
// Droplet zero is the pore at the chosen site. A tracked emission
// keeps its own threshold and availability across all three scales.
export function beadPresent(i: number, sweat: number, source?: number) {
  return i === 0 && source !== undefined ? source < emissionCount(sweat) : i < beadCount(sweat);
}
export function evaporates(i: number, fraction: number, source?: number) {
  if (i === 0 && source !== undefined) return (source * 0.754877666) % 1 < fraction;
  return (i * 0.754877666 + 0.521) % 1 < fraction;
}
export function beadAge(i: number, clock: number) {
  return (clock + i * 0.696817) % 1;
}
export function skinClock(i: number, age: number) {
  // A held end of a cycle belongs to this bead, just before the next appears.
  return (Math.min(age, 0.99999) + 1 - ((i * 0.696817) % 1)) % 1;
}
// Use the same growth and departure on both sides of the magnification step.
export function beadProfile(u: number, vapor: boolean) {
  const phase = smooth(0.38, 0.97, u);
  const span = smooth(0, 0.372, u) * (vapor ? 1 - phase : smooth(1, 0.809, u));
  const stretch = vapor ? 1 : 1 + 0.77 * Math.sin(Math.PI * phase);
  return { span, stretch, downhill: vapor ? 0 : phase };
}
export function beadStage(age: number, vapor: boolean) {
  if (age < 0.038) return "At the pore";
  if (age < 0.38) return "Bead grows";
  if (vapor) return age < 0.96 ? "Evaporating" : "Evaporated";
  return age < 0.95 ? "Running down" : "Leaving patch";
}
export function magnifiedDrops(skin: Skin) {
  const group = new T.Group();
  const water = wetSkin(66),
    film = wetSkin(66 * 9, true),
    mist = risingMist();
  const shade = new T.InstancedMesh(
    new T.PlaneGeometry(2, 2),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader: `
      attribute float emphasis;
      varying float alpha;
      varying vec2 st;
      void main(){
        alpha=emphasis;
        st=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
      fragmentShader: `
      varying float alpha;
      varying vec2 st;
      void main(){
        float d=length(st);
        gl_FragColor=vec4(.091,.021,.011,alpha*(.5*smoothstep(.48,.68,d)+.2)*(1.-smoothstep(.64,.93,d))*.48);
      }`,
    }),
    66,
  );
  for (const [i, mesh] of [shade, film, water, mist].entries()) {
    mesh.geometry.setAttribute(
      "emphasis",
      new T.InstancedBufferAttribute(new Float32Array(mesh.count), 1).setUsage(T.DynamicDrawUsage),
    );
    group.add(mesh);
    mesh.frustumCulled = false;
    mesh.renderOrder = 6 + i;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  let spots: ReturnType<Skin["field"]> = [],
    last = new T.Vector3(-900, -900, -900);
  const matrix = new T.Matrix4(),
    pos = new T.Vector3(),
    normal = new T.Vector3(),
    up = new T.Vector3(),
    across = new T.Vector3(),
    z = new T.Vector3(),
    to = new T.Vector3(),
    dir = new T.Vector3();
  const positions = Array.from({ length: 66 }, () => new T.Vector3());
  const radii = new Float32Array(66);
  const marker = new T.Vector3(),
    outward = new T.Vector3();
  let emphasis = 1;
  // Use the surface hit to reject beads behind the limb. Allow a little
  // extra room around the contact line for a finger or a grazing view.
  function pick(hit: T.Vector3, pad: number) {
    if (!group.visible) return;
    let found: number | undefined;
    let best = Infinity;
    for (let i = 0; i < water.count; i++) {
      const d = positions[i].distanceToSquared(hit);
      if (radii[i] > 0.14 && d < best && d < (pad + radii[i]) ** 2) {
        found = i;
        best = d;
      }
    }
    return found;
  }
  function put(mesh: T.InstancedMesh, w: number, h: number, rise: number, height: number) {
    matrix.makeBasis(across, up, normal);
    matrix.scale(z.set(w, h, rise));
    matrix.setPosition(z.copy(pos).addScaledVector(normal, height));
    mesh.geometry.getAttribute("emphasis").setX(mesh.count, emphasis);
    mesh.setMatrixAt(mesh.count++, matrix);
  }
  function tangent() {
    up.set(0, 1, 0).projectOnPlane(normal);
    if (up.lengthSq() < 1e-5) up.set(0, 0, 1).projectOnPlane(normal);
    up.normalize();
    across.crossVectors(up, normal).normalize();
  }
  function update(
    center: T.Vector3 | undefined,
    t: number,
    sweat: number,
    evaporating: number,
    selected?: number,
    source?: number,
    isolate = false,
  ) {
    group.visible = !!center;
    if (!center) return;
    if (!center.equals(last)) {
      spots = skin.field(center);
      last.copy(center);
    }
    water.count = shade.count = film.count = mist.count = 0;
    const total = isolate ? Math.min(1, beadCount(sweat)) : beadCount(sweat);
    const absent = !beadPresent(0, sweat, source);
    if (selected !== undefined && selected >= total) selected = undefined;
    for (let i = 0; i < total; i++) {
      emphasis = selected === undefined || selected === i ? 1 : 0.21;
      const path = spots[i],
        vapor = evaporates(i, evaporating, source);
      const u = beadAge(i, t),
        { span, stretch, downhill } = beadProfile(u, vapor),
        p = downhill * 9;
      const index = Math.min(8, Math.floor(p));
      const size = i === 0 ? 2.02 : 0.74 + 1.29 * noise(i * 1.21 + 0.427);
      const r = i === 0 && absent ? 0 : size * span;
      normal.lerpVectors(path[index].normal, path[index + 1].normal, p - index).normalize();
      pos.lerpVectors(path[index].point, path[index + 1].point, p - index);
      tangent();
      const w = r / Math.sqrt(stretch);
      positions[i].copy(pos);
      radii[i] = r * stretch;
      if (selected === i) {
        marker.copy(pos).addScaledVector(normal, 0.48 * w);
        outward.copy(normal);
      }
      put(shade, 1.54 * w, 1.54 * r * stretch, 1, 0.035);
      put(water, w, r * stretch, 0.94 * w, 0.035);
      if (vapor && u > 0.338 && !(i === 0 && absent)) {
        matrix.set(
          normal.x,
          smooth(0.338, 1, u),
          0,
          pos.x,
          normal.y,
          noise(i * 2.84 + 36),
          0,
          pos.y,
          normal.z,
          size * 0.57,
          0,
          pos.z,
          0,
          0,
          0,
          1,
        );
        mist.geometry.getAttribute("emphasis").setX(mist.count, emphasis);
        mist.setMatrixAt(mist.count++, matrix);
      }
      if (vapor || (i === 0 && absent)) continue;
      // Leave a thinning film along the wet part of the actual path.
      // Only the last segment grows as the leading edge moves.
      for (let j = 0; j < p; j++) {
        const a = path[j],
          b = path[j + 1],
          s = Math.min(1, p - j);
        to.lerpVectors(a.point, b.point, s);
        dir.subVectors(a.point, to);
        const l = dir.length();
        if (l < 0.028) continue;
        normal.lerpVectors(a.normal, b.normal, s * 0.5).normalize();
        up.copy(dir).normalize();
        across.crossVectors(up, normal).normalize();
        pos.lerpVectors(a.point, to, 0.5);
        const taper = smooth(10, 3, p - j);
        const width = (0.14 + 0.48 * taper + 0.22 * noise(i * 1.08 + j * 0.65)) * size * smooth(1, 0.838, u);
        put(film, width, l * 0.5 + 0.071 * width, width * 0.19, 0.052);
      }
    }
    for (const mesh of [water, shade, film, mist]) {
      mesh.instanceMatrix.needsUpdate = true;
      mesh.geometry.getAttribute("emphasis").needsUpdate = true;
    }
  }
  return { group, water, mist, film, update, pick, marker, outward };
}

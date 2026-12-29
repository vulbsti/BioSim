import * as T from "three";
import { bileNetwork } from "./bileNetwork";
import { scatter, disc, type Section } from "./cells";
import { diorama, tissue, sat, noise, v3, sin, cos, pi, sheet, type InteriorScene } from "./tissue";
import { bed, openings, lobularPaths, centralRadius, bloodTrails, bloodAt, type Flow } from "./lobularPaths";
import { cutChannels } from "./sinusoidalBed";
import { insideSinusoid } from "./insideSinusoid";
import { portalTracts } from "./portalTract";

function substrate(s: Section) {
  const g = sheet(52, 156);
  for (let j = 0; j <= g.rows; j++) {
    const t = j / g.rows;
    for (let i = 0; i <= g.columns; i++) {
      const a = (i / g.columns) * 2 * pi;
      const edge = 49 / cos(((a + pi * 2) % (pi / 3)) - pi / 6) + 0.83 * cos(a * 9) + 0.96 * sin(14 * a);
      const radius = edge * Math.min(1, t * 1.33) * (1 - 0.16 * Math.max(0, (t - 0.92) / 0.08));
      const k = j * (g.columns + 1) + i,
        x = cos(a) * radius,
        y = sin(a) * radius;
      let z = bed(x, y) - 1.24 - 0.41 * cos(0.51 * x) * cos(0.65 * y) - Math.max(0, t - 0.753) * 22;
      let shade = 1;
      for (let q = 0; q < 6; q++) {
        const tract = openings(q);
        const near = Math.min(
          Math.hypot(x - tract.portal.x, y - tract.portal.y) - 4.8,
          Math.hypot(x - tract.artery.x, y - tract.artery.y) - 2.7,
          Math.hypot(x - tract.bile.x, y - tract.bile.y) - 3.2,
          radius - centralRadius,
        );
        const cavity = sat((1.61 - near) * 0.48);
        z = Math.min(z, -cavity * 3.2 - 0.5);
        shade = Math.min(shade, 1 - cavity * 0.73);
      }
      g.points.setXYZ(k, x, y, z);
      g.color.setXYZ(k, shade, shade, shade);
    }
  }
  g.finish();
  s.add("tissue", new T.Mesh(g.g, tissue(0x813338, "edge", 0.42, 1.84, 0.089)));
}
function hepatocyte() {
  const s = sheet(15, 30);
  for (let j = 0; j <= s.rows; j++) {
    const t = j / s.rows;
    const r = Math.sin(pi * Math.pow(t, 0.76)) ** 0.47;
    for (let i = 0; i <= s.columns; i++) {
      const a = (i / s.columns) * 2 * pi;
      const radius = r * (1 + 0.044 * sin(5 * a + 0.56) + 0.03 * sin(3 * a + 4 * t));
      const k = j * (s.columns + 1) + i,
        shade = 0.65 + 0.25 * sin(t * pi) + 0.069 * cos(a * 11 + 3 * t);
      s.points.setXYZ(
        k,
        cos(a) * radius,
        sin(a) * radius,
        -2.4 + 3.12 * t + 0.19 * sin(t * 2 * pi) + 0.076 * sin(t * pi) * cos(a * 8),
      );
      s.color.setXYZ(k, shade + 0.14, shade, shade);
    }
  }
  s.finish();
  const normal = s.g.getAttribute("normal");
  for (let i = 0; i <= s.rows; i++) {
    const a = i * (s.columns + 1),
      b = a + s.columns;
    const n = v3().fromBufferAttribute(normal, a).add(v3().fromBufferAttribute(normal, b)).normalize();
    normal.setXYZ(a, n.x, n.y, n.z);
    normal.setXYZ(b, n.x, n.y, n.z);
  }
  return s.g;
}

// Keep a gap around the veins and sinusoids. Cells abut their walls
// and meet beneath the much finer canaliculi.
// In the insulin view a pulse on each channel is followed by uptake
// at the face of the nearest hepatocytes. Distances follow the curves,
// including the short side branches. The timing is illustrative.
type Signal = { value: T.Vector4 };
function plates(s: Section, paths: Flow[], signal: Signal) {
  const stored = { value: 0 };
  const base = tissue(0xcc765b, "edge", 0.49, 4.1, 0.028);
  const cells = scatter(s, "tissue", hepatocyte(), base, 1400);
  const contact = new T.InstancedBufferAttribute(new Float32Array(1400 * 2), 2);
  cells.mesh.geometry.setAttribute("contactAt", contact);
  const finish = base.onBeforeCompile;
  base.customProgramCacheKey = () => "hepatocyte-insulin";
  base.onBeforeCompile = (shader, gl) => {
    finish.call(base, shader, gl);
    shader.uniforms.insulinPulse = signal;
    shader.uniforms.glycogen = stored;
    shader.vertexShader =
      "attribute vec2 contactAt; varying vec2 contactSide;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n contactSide=contactAt;",
      );
    shader.fragmentShader =
      "uniform float glycogen; uniform vec4 insulinPulse; varying vec2 contactSide;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    #include <roughnessmap_fragment>
    // Intracellular stores appear as fine, irregular patches in the cut cell.
    float centre=length(posLocal.xy);
    float patchy=tissueField(q*1.76+contactSide.x);
    float grains=smoothstep(.43,.65,patchy)*smoothstep(.44,.68,tissueField(q*6.8+patchy));
    float atFace=smoothstep(-.6,.52,posLocal.z);
    float outer=smoothstep(.68,.975,centre);
    float g=grains*atFace*(.11+.85*glycogen);
    diffuseColor.rgb*=.64+.47*atFace-.22*outer;
    diffuseColor.rgb+=vec3(.77,.41,.091)*g+vec3(.12,.055,.031)*outer*patchy;
    totalEmissiveRadiance+=vec3(.23,.097,.023)*g;
    roughnessFactor-=.13*g;
    if(insulinPulse.x>0.&&contactSide.y>0.){
      float behind=insulinPulse.w-contactSide.x-2.5-2.*(1.-posLocal.x);
          float band=1.-smoothstep(1.2,7.8,abs(behind));
          float take=smoothstep(.08,.81,posLocal.x)*contactSide.y*insulinPulse.z;
          float halo=take*(.12+1.15*band);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.6,.42),min(1.,halo));
      totalEmissiveRadiance+=vec3(.018,.64,.47)*halo;
    }
    `,
      );
  };
  const nuclei = scatter(
    s,
    "tissue",
    new T.SphereGeometry(1, 23, 16),
    tissue(0x763247, "vessel", 0.46, 2.7, 0.019),
    1800,
  );
  const holes = Array.from({ length: 6 }, (_, i) => openings(i));
  const samples = paths
    .filter((p) => p.role !== "bile")
    .flatMap((f) =>
      f.curve.getSpacedPoints(Math.ceil(f.curve.getLength() / 0.98)).map((p, j, samples) => ({
        p,
        width: f.width,
        distance: Math.max(0, 53 - Math.hypot(p.x, p.y)),
        blood: f.role === "portal",
      })),
    );
  const rgb = new T.Color();
  let count = 0;
  for (let row = -22; row <= 22; row++)
    for (let col = -20; col <= 20; col++) {
      const i = 119.52 * row + col;
      const x = (col + 0.39 * sin(0.7 * row) + 0.43 * (row % 2) + 0.49 * (noise(77 + i) - 0.5)) * 3.41;
      const y = (row + 0.39 * (noise(i + 12.6) - 0.5)) * 2.93 + 0.53 * cos(x * 0.59 + row * 0.3);
      const rad = Math.hypot(x, y),
        a = Math.atan2(y, x);
      const edge = 49.1 / cos(((a + pi * 2) % (pi / 3)) - pi / 6) + 0.85 * cos(a * 9) + 1.26 * sin(14 * a);
      if (rad > edge || rad < centralRadius + 1.16) continue;
      if (
        holes.some(
          ({ portal, artery, bile }) =>
            Math.hypot(x - portal.x, y - portal.y) < 5.77 ||
            Math.hypot(x - artery.x, y - artery.y) < 3.76 ||
            Math.hypot(x - bile.x, y - bile.y) < 4.58,
        )
      )
        continue;
      let gap = 4,
        turn = 0,
        nearest = 0,
        beside = false;
      for (const { p, width, distance, blood } of samples) {
        if (Math.abs(p.x - x) > 4 || Math.abs(p.y - y) > 4) continue;
        const d = Math.hypot(x - p.x, y - p.y) - width;
        if (d < gap) {
          gap = d;
          turn = Math.atan2(p.y - y, p.x - x);
          nearest = distance;
          beside = blood;
        }
      }
      if (gap < -0.04) continue;
      const rx = Math.min(2.24, 0.69 + 0.82 * gap),
        ry = Math.min(2.09 + 0.26 * noise(i + 14), 1.45 * rx);
      const angle = gap < 1.7 ? turn : a + noise(i) * 3;
      const h = bed(x, y) + 0.13 * Math.sin(i);
      cells.put(x, y, h, rx, ry, 1.1 + 0.52 * noise(i * 2.13), angle);
      contact.setXY(count, nearest, beside && gap < 1.7 ? 1 - 0.26 * gap : 0);
      cells.mesh.setColorAt(count++, rgb.setScalar(0.78 + 0.4 * noise(i + 13.2)));
      const r = Math.min(rx * 0.53, 0.42 + 0.21 * noise(i - 0.27));
      nuclei.put(x - 0.22 * cos(angle), y - 0.22 * sin(angle), h + 0.73, r, r * 1.12, r * 0.54, angle);
      if (rx > 1.6 && noise(13 * i) > 0.79)
        nuclei.put(x + 0.91 * cos(angle), y + 0.91 * sin(angle), h + 0.77, 0.52, 0.56, 0.42, angle);
    }
  cells.end();
  nuclei.end();

  return (g: number) => {
    stored.value = g;
    base.color.setRGB(0.49 + 0.11 * g, 0.136 + 0.056 * g, 0.083);
  };
}

// Local relief and contact shadows remain in the same coordinates as the cut.
function perfusion(s: Section, paths: Flow[], signal: Signal, levels: T.Vector3, dye: T.Color) {
  // Keep the exact cut surface under the chosen cell. Each patch belongs
  // to the nearest channel and can stay lit while its neighbours fade.
  const cut = cutChannels(paths);
  const surfaces = new Set<T.Object3D>();
  const shadow = { value: new T.Vector4() };
  const mask = new T.BufferAttribute(new Float32Array(cut.owners.length), 1);
  const currentTime = { value: 0 };
  for (const id of ["artery", "blood"] as const) {
    const red = id === "artery";
    const lumen = tissue(0x69102a, "fluid", 0.37, 2.75, 0.016);
    lumen.vertexColors = true;
    const prep = lumen.onBeforeCompile;
    lumen.customProgramCacheKey = () => "lobular-flow-" + id;
    lumen.onBeforeCompile = (shader, gl) => {
      prep.call(lumen, shader, gl);
      shader.uniforms.seconds = currentTime;
      shader.uniforms.shadowAt = shadow;
      shader.uniforms.incoming = { value: levels };
      shader.uniforms.nutrient = { value: dye };
      shader.uniforms.insulinPulse = signal;
      shader.fragmentShader =
        "uniform float seconds;uniform vec3 incoming,nutrient;uniform vec4 insulinPulse;\n" +
        shader.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
        #include <roughnessmap_fragment>
        float span=surfaceUV.x;
          diffuseColor.rgb+=arteryAt*vec3(.261,.027,.012);
          // Model samples at both inlets and the outlet. In the insulin
          // study blood also has a flow-weighted level after mixing.
          float source=mix(incoming.x,incoming.y,arteryAt);
          bool hormone=insulinPulse.x>0.;
          float inlet=hormone?mix(source,insulinPulse.x,smoothstep(5.,18.,span)):source;
          float amount=mix(inlet,incoming.z,smoothstep(hormone?14.:6.,43.,span));
          float bank=smoothstep(.38,.95,surfaceUV.y);
          float wall=smoothstep(.67,1.04,surfaceUV.y);
          float edge=exp(-27.*pow(abs(surfaceUV.y-1.032),2.));
          if(amount>0.){
            // More of the underlying red is visible near the walls.
            float travel=(hormone?span:mealAt)-7.25*seconds;
            float wake=tissueField(vec3(.22*travel,.43*posLocal.x,.52*posLocal.y));
            float phase=.306*travel+.65*sin(.14*posLocal.x+.08*posLocal.y)+.82*wake-.71*bank;
            float crest=.5+.5*cos(phase);
            float stream;
            if(hormone){
              // A moving front makes the direction legible without
              // treating dissolved insulin as a second set of cells.
              float dist=span-insulinPulse.w+1.8*bank-2.*(wake-.5);
              float front=1.-smoothstep(.85,6.,abs(dist));
              stream=amount*(.093+.84*crest*crest*crest)*(.35+1.1*wake+.17*pores)*(1.-.61*bank);
              stream=stream*.62+amount*(.12+front*1.39)*(.67+.55*wake)*(1.-.77*bank);
            }else{
              // Meal tracer fills more plasma as its level rises.
              // The crests move at the same rate for either sample.
              float ribbon=smoothstep(.83-.81*amount,1.02-.31*amount,crest);
              stream=amount*(.038+.27*amount+1.41*ribbon)*(.53+.86*wake+.14*pores)*(1.-.74*bank);
            }
            diffuseColor.rgb=mix(diffuseColor.rgb,nutrient*.38,min(.52,stream*.57));
            totalEmissiveRadiance+=nutrient*stream*.64;
            roughnessFactor-=.09*stream;
          }
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.135,.172)*(.39+.66*edge),wall);
          totalEmissiveRadiance*=1.-.93*wall;
        `,
        );
      shader.vertexShader =
        "attribute float mealProgress; varying float mealAt; attribute float arterialMix; varying float arteryAt; attribute float alongCell; varying float onRoute;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n onRoute=alongCell; arteryAt=arterialMix; mealAt=mealProgress;",
        );
      shader.fragmentShader =
        "uniform vec4 shadowAt; varying float mealAt; varying float arteryAt; varying float onRoute;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
          diffuseColor.a = mix(diffuseColor.a,1.,smoothstep(.01,.92,onRoute));
          outgoingLight+=vec3(.046,.004,.002)*onRoute;
          if(shadowAt.w>0.){
            vec2 off=posLocal.xy-shadowAt.xy-vec2(.052,-.085);
            float contact=1.-smoothstep(.22,.72,length(off));
            float wall=smoothstep(.58,.99,surfaceUV.y);
            float drop=smoothstep(1.03,1.39,surfaceUV.y);
            vec3 lining=mix(vec3(.27,.063,.08),vec3(.55,.21,.19),.12+.41*medium+.46*pores);
            float poresHere = smoothstep(.51,.71,medium) * (1.-smoothstep(.22,.38,speck));
            outgoingLight=mix(outgoingLight,lining*(1.-poresHere*.49),.49*wall);
            outgoingLight*=mix(.48,.93,onRoute)*(1.-.68*contact)*(1.-.66*drop);
          }
          #include <opaque_fragment>
        `,
        );
    };
    const g = red ? cut.arterial : cut.geometry;
    const mesh = s.add(id, new T.Mesh(g, lumen));
    g.setAttribute("alongCell", mask);
    surfaces.add(mesh);
  }
  const tracks = bloodTrails(paths).map((path, n) => ({
    ...path,
    count: Math.max(3, Math.round(path.length * 0.072)),
    speed: 6.11 + noise(n * 12.5) * 1.92,
    phase: noise(n + 0.31),
  }));
  // The nearby cells use real positions on the selected curve, each with its own hit.
  const neighbours = [-8.66, -5.31, -2.08, 2.56, 4.28, 7.32].map((gap) => ({ gap, p: v3(), at: -1 }));
  const total = neighbours.length + tracks.reduce((v, t) => v + t.count, 0);
  const red = scatter(s, "blood", disc(25), tissue(0x9e1526, "vessel", 0.38, 2.2, 0.017), total);
  const inflow = scatter(s, "artery", disc(25), tissue(0xc4332f, "vessel", 0.38, 2.2, 0.017), total);
  const p = v3();
  const selected = tissue(0xde272d, "vessel", 0.32, 2.6, 0.015);
  selected.emissive.setHex(0x490602);
  const biconcave = disc(48);
  const points = biconcave.getAttribute("position");
  const shade = new T.BufferAttribute(new Float32Array(points.count * 3), 3);
  for (let i = 0; i < points.count; i++) {
    const r = Math.hypot(points.getX(i), points.getZ(i));
    const c = 0.42 + 0.63 * sat((r - 0.11) * 1.57);
    shade.setXYZ(i, c, c, c);
  }
  biconcave.setAttribute("color", shade);
  selected.vertexColors = true;
  const cell = s.add("cell", new T.Mesh(biconcave, selected));
  cell.visible = false;
  const redIds = new Uint16Array(total),
    arterialIds = new Uint16Array(total);
  const offsets = new Float32Array(total),
    cellRoutes = new Uint16Array(total);
  let current: number | undefined;
  // Instance order changes at the arterial junction. Use the exact track
  // and the phase of the object that was on screen when the ray arrived.
  function contact(hit: T.Intersection) {
    if (hit.object === cell) return "cell-" + current;
    if (hit.instanceId !== undefined && (hit.object === red.mesh || hit.object === inflow.mesh)) {
      const i = (hit.object === red.mesh ? redIds : arterialIds)[hit.instanceId];
      return "cell-" + cellRoutes[i] + ":" + offsets[i];
    }
    const surface = surfaces.has(hit.object);
    if (!surface || !hit.face) return;
    const segment = cut.owners[hit.face.a];
    // Allow selection between passing cells. Use the closest point on
    // this branch of the network, even at a confluence.
    let best = Infinity,
      at = 0;
    for (let j = 0; j <= 48; j++) {
      segment.curve.getPointAt(j / 48, p);
      const d = p.distanceToSquared(hit.point);
      if (d < best) {
        best = d;
        at = j / 48;
      }
    }
    const index =
      current !== undefined && tracks[current].steps.includes(segment)
        ? current
        : tracks.findIndex((t) => t.steps.includes(segment));
    if (index < 0) return;
    const t = tracks[index],
      j = t.steps.indexOf(segment);
    return "cell-" + index + ":" + (t.ends[j] - (1 - at) * segment.curve.getLength()) / t.length;
  }
  const before = v3(),
    after = v3();
  function draw(secs: number, which?: number, phase = 0, riding = false) {
    const active = which !== undefined ? tracks[which] : undefined;
    if (current !== which) {
      current = which;
      mask.array.fill(0);
      if (active) cut.light(active.steps, mask);
      mask.needsUpdate = true;
    }
    cell.visible = !!active;
    shadow.value.w = +riding;
    if (active) {
      const step = bloodAt(active, phase, cell.position);
      bloodAt(active, phase - 0.68 / active.length, before);
      bloodAt(active, phase + 0.68 / active.length, after);
      const here = cell.position;
      here.z = cut.bedAt(here) + 0.26;
      const tight = 1 - sat((step.width - 0.66) * 2.4);
      cell.scale.set(0.55 + 0.068 * tight, 0.55, 0.55 - 0.054 * tight);
      const turn = after.sub(before);
      cell.rotation.set(
        1.48 + 0.47 * sin(phase * 19),
        -Math.atan2(turn.z, Math.hypot(turn.x, turn.y)),
        Math.atan2(turn.y, turn.x),
        "ZYX",
      );
      shadow.value.set(here.x, here.y, here.z, +riding);
    }
    let venous = 0,
      arterial = 0;
    currentTime.value = secs;
    let index = 0;
    function put(step: Flow, i: number, n: number, u: number, r: number) {
      if (r <= 0) return;
      const batch = step.role === "artery" ? inflow : red;
      if (batch === inflow) arterialIds[arterial++] = index;
      else redIds[venous++] = index;
      cellRoutes[index] = n;
      offsets[index++] = u;
      batch.put(
        p.x,
        p.y,
        cut.bedAt(p) + 0.44 * r,
        r,
        r,
        r,
        4.2 * i + 12 * u,
        1.42 + 0.61 * sin(secs * 1.18 + i),
        0.33 * cos(i * 0.47 + u * 24),
      );
    }
    if (riding && active) {
      for (const [i, q] of neighbours.entries()) {
        q.at = phase + (q.gap + 0.13 * sin(phase * 18 + i)) / active.length;
        if (q.at <= 0 || q.at >= 1) continue;
        const step = bloodAt(active, q.at, p);
        q.p.copy(p);
        put(
          step,
          i,
          which!,
          q.at,
          (0.44 + 0.06 * noise(i)) * Math.min(1, active.length * q.at, active.length * (1 - q.at)),
        );
      }
    }
    for (const [n, t] of tracks.entries()) {
      if (riding && active === t) continue;
      for (let i = 0; i < t.count; i++) {
        const u =
          ((((secs * t.speed) / t.length + t.phase + (i + noise(19 * i + t.phase) * 0.36) / t.count) % 1) +
            1) %
          1;
        const step = bloodAt(t, u, p);
        let r =
          (0.43 + 0.103 * noise(i + 64 * t.phase)) *
          Math.min(1, t.length * u * 0.6, t.length * (1 - u) * 0.58);
        if (active) {
          let d = Math.hypot(p.x - cell.position.x, p.y - cell.position.y);
          if (riding && d < 11) {
            for (const q of neighbours) if (q.at > 0 && q.at < 1) d = Math.min(d, p.distanceTo(q.p));
          }
          r = Math.min(r, Math.max(0, d - 0.77));
        }
        put(step, i, n, u, r);
      }
    }
    inflow.end();
    red.end();
  }
  return { draw, contact, follow: cell.position };
}

export function liverLobule(): InteriorScene {
  const s = diorama();
  substrate(s);
  const paths = lobularPaths();
  const walls = portalTracts(s, paths);
  const ports = s.group.children.filter(
    (o): o is T.Mesh<T.BufferGeometry, T.Material> =>
      o instanceof T.Mesh && ["artery", "portal", "central"].includes(o.name),
  );
  const signal = { value: new T.Vector4() };
  const colour = plates(s, paths, signal);
  const drainage = bileNetwork(s, paths);
  const levels = new T.Vector3(),
    dye = new T.Color();
  const flow = perfusion(s, paths, signal, levels, dye);
  let stream: ReturnType<typeof insideSinusoid> | undefined;
  const section = s.group.children.slice();
  const bloodParts = section.filter(
    (o): o is T.Mesh<T.BufferGeometry, T.Material> =>
      o instanceof T.Mesh && ["blood", "artery", "central", "portal"].includes(o.name),
  );
  const vessels = new Set(bloodParts.map((m) => m.material));
  let riding = false;
  let time = 0,
    epoch: number | undefined;
  return {
    ...s,
    follow: flow.follow,
    dispose() {
      stream?.dispose();
      s.dispose();
    },
    pick(ray) {
      if (stream?.group.visible) return stream.pick(ray);
      // At cell scale the open vein can fill the screen. Prefer the
      // actual geometry to the large overview targets beneath it.
      const direct = riding ? s.firstHit(ray) : undefined;
      if (direct) return flow.contact(direct) ?? direct.object.name;
      const p = ray.ray.intersectPlane(new T.Plane(v3(0, 0, 1), 0), v3());
      if (p) {
        if (p.length() < centralRadius) return "central";
        for (let j = 0; j < 6; j++) {
          const t = openings(j);
          if (p.distanceTo(t.portal) < 4.45) return "portal";
          if (p.distanceTo(t.artery) < 2.65) return "artery";
          if (p.distanceTo(t.bile) < 3.55) return "bile";
        }
      }
      const hit = riding ? undefined : s.firstHit(ray);
      return hit ? (drainage.contact(hit) ?? flow.contact(hit) ?? hit.object.name) : undefined;
    },
    update(f, dt, _breath, target, _opening, _elapsed, _late, study) {
      const track = study?.lobularCell?.index;
      if (study?.lumen && track !== undefined) {
        if (!stream) {
          stream = insideSinusoid(paths);
          s.group.add(stream.group);
        }
        for (const item of section) item.visible = false;
        stream.group.visible = true;
        stream.draw(track, _elapsed ?? 0, study.targetGroup ?? "");
        return;
      }
      if (stream?.group.visible) {
        stream.group.visible = false;
        for (const item of section) item.visible = true;
      }
      if (study?.insulinInflow) {
        epoch = undefined;
        time = (_elapsed ?? 0) * study.replay!.span;
      } else if (track === undefined && !study?.replay) {
        epoch = undefined;
        time += dt;
      } else {
        const offset = (_elapsed ?? 0) * study!.replay!.span;
        epoch ??= time - offset;
        time = epoch + offset;
      }
      riding = !!study?.ridingLobule && track !== undefined;
      colour(sat(f.mealLiver / 15));
      const hormone = target === "hormone" || study?.parent === "body";
      if (hormone) {
        const tint = (x: number) => sat(x / 11);
        levels.set(tint(f.portalInsulin), tint(f.insulin), tint(f.liverInsulin));
        dye.setRGB(0, 1.07, 0.88);
        const front = study?.insulinInflow
          ? (_elapsed ?? 0) * 50
          : ((((7.14 * time + 6) % 62) + 62) % 62) - 6;
        signal.value.set(tint(f.liverIn), 0, sat((f.removedInsulin * f.liverIn) / 520), front);
      } else {
        signal.value.set(0, 0, 0, 0);
        const amino = target === "portal-amino" || study?.portalCargo === "amino";
        const sample = f.mealBlood[amino ? "aminoAcids" : "glucose"];
        const scale = amino ? 20 : 80;
        const emphasis = !study || study.portalCargo ? 1 : 0.22;
        const tint = (n: number) => emphasis * sat((1.38 * n) / (n + scale));
        levels.set(tint(sample.portal), tint(sample.arterial), tint(sample.liver));
        if (amino) dye.setRGB(1.5, 0.33, 0.31);
        else dye.setRGB(1.38, 0.66, 0.064);
      }
      flow.draw(time, track, _elapsed, riding);
      walls(time, levels, dye, riding ? flow.follow : undefined, !!study?.portalCargo && !hormone);
      drainage.draw(
        time,
        study?.canal !== undefined && study.replay ? (_elapsed ?? 0) : (((time / 9 + 0.32) % 1) + 1) % 1,
        study?.canal,
        riding,
      );
      s.focus(
        riding
          ? ""
          : track !== undefined
            ? "cell"
            : target === "hormone" || target === "portal-amino"
              ? ""
              : target,
        study?.canal !== undefined
          ? drainage.paint
          : study?.insulinInflow && ["portal", "artery", "blood", "central"].includes(target)
            ? vessels
            : undefined,
      );
      // Selection gives the inlet or outlet full contrast. Carry the
      // blood through the cut even when the surrounding plates fade.
      const inspectFlow =
        !riding &&
        track === undefined &&
        study?.canal === undefined &&
        ["portal", "artery", "central", "blood"].includes(target);
      if (inspectFlow && !study?.insulinInflow)
        for (const mesh of bloodParts) {
          if (mesh.name === target) continue;
          const stream = mesh.name === "blood";
          const portal = mesh.name === "portal",
            arterial = mesh.name === "artery";
          const other = (target === "artery" && portal) || (target === "portal" && arterial);
          mesh.material.opacity = stream ? 0.62 : other ? 0.28 : 0.46;
        }
      if (!riding && study?.lobularCell) {
        const inlet = study.lobularCell.arterial ? "artery" : "portal";
        for (const port of ports)
          port.material.opacity =
            port.geometry instanceof T.LatheGeometry
              ? 0.165
              : port.name === "central" || port.name === inlet
                ? 0.54
                : 0.135;
      }
    },
  };
}

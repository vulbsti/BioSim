import * as T from "three";
import { cargoAt } from "./sinusoidCargo";
import { bileNetwork } from "./bileNetwork";
import { scatter, disc, type Section } from "./cells";
import { diorama, tissue, sat, noise, v3, sin, cos, pi, sheet, type InteriorScene } from "./tissue";
import { bed, openings, lobularPaths, centralRadius, bloodTrails, bloodAt, type Flow } from "./lobularPaths";
import { cutChannels, type Bank } from "./sinusoidalBed";
import { fittedCells } from "./hepatocyteBed";
import { sectionCell, plateExample, twoNuclei } from "./liverSites";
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
// Keep a gap around the veins and sinusoids. Cells abut their walls
// and meet beneath the much finer canaliculi.
// In the insulin view a pulse on each channel is followed by uptake
// at the face of the nearest hepatocytes. Distances follow the curves,
// including the short side branches. The timing is illustrative.
// The same crest crosses the cut wall from both meshes. Zero is
// the vessel margin. Positive distance points into the cell. Gold in
// the stream still represents the meal tracer alone.
const interfaceLight = `
uniform vec2 glucoseFlow;
vec3 glucoseFront(vec2 p, float distanceIn, float textureHere){
  float strength=abs(glucoseFlow.x);
  float w=.53*sin(.73*p.x+.28*p.y)+.32*cos(1.1*p.y-.47*p.x)+.15*sin(2.94*p.x-2.46*p.y);
  float offset=(.12*w+.04*(textureHere-.5));
  float phase=fract(.54*glucoseFlow.y-.74*sign(glucoseFlow.x)*distanceIn+offset+.5);
  float wave=smoothstep(.03,.17,phase)*(1.-smoothstep(.17,.62,phase));
  float head=1.-smoothstep(.0,.08,abs(phase-.15));
  float side=smoothstep(-.93,-.43,distanceIn)*(1.-smoothstep(.31,.79,distanceIn));
  float textureGain=(.36+.64*smoothstep(.21,.70,textureHere))*(.68+.32*cos(2.1*p.x+.77*p.y+4.*w));
  vec3 color=glucoseFlow.x>0.?vec3(1.0,.48,.072):vec3(.43,.34,1.);
  return (color*(.025+.59*wave)+mix(color,vec3(1.),.49)*.57*head)*strength*side*textureGain;
}
`;
type Exchange = { value: T.Vector2 };
type Signal = { value: T.Vector4 };
function plates(s: Section, banks: Bank[], signal: Signal, exchange: Exchange) {
  const stored = { value: 0 };
  const base = tissue(0xd27c6a, "vessel", 0.424, 2.04, 0.028);
  base.vertexColors = true;
  const { geometry, sites } = fittedCells(banks);
  const bodies = s.add("tissue", new T.Mesh(geometry, base));
  const vertices = geometry.attributes.position.count / sites.length;
  const owners = new Uint16Array(geometry.attributes.position.count);
  const cores: number[] = [];
  const chosen = { value: 0 };
  const finish = base.onBeforeCompile;
  base.customProgramCacheKey = () => "hepatocyte-insulin";
  base.onBeforeCompile = (shader, gl) => {
    finish.call(base, shader, gl);
    shader.uniforms.insulinPulse = signal;
    shader.uniforms.glycogen = stored;
    shader.uniforms.glucoseFlow = exchange;
    shader.vertexShader =
      "attribute vec4 contactAt; varying vec4 contactSide;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n contactSide=contactAt;",
      );
    shader.fragmentShader =
      interfaceLight +
      "uniform float glycogen; uniform vec4 insulinPulse; varying vec4 contactSide;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    #include <roughnessmap_fragment>
    // Intracellular stores appear as fine, irregular patches in the cut cell.
    float centre=length(surfaceUV);
    float patchy=tissueField(q*1.76+contactSide.x);
    float grains=smoothstep(.43,.65,patchy)*smoothstep(.44,.68,tissueField(q*6.8+patchy));
    float atFace=contactSide.z;
    float outer=smoothstep(.68,.975,centre);
    float g=grains*atFace*(.035+.92*glycogen);
float granules=tissueField(q*4.55+patchy);
float flecks=smoothstep(.64,.81,granules)*atFace;
diffuseColor.rgb*=.76+.35*patchy+.24*granules;
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.071,.078),.51*flecks);
diffuseColor.rgb+=vec3(.13,.076,.041)*atFace*(1.-smoothstep(.08,.33,granules));
float membrane=smoothstep(.89,.945,centre)*(1.-smoothstep(.957,.99,centre));
diffuseColor.rgb+=vec3(.21,.124,.094)*membrane*(.48+.52*medium);
roughnessFactor-=.15*membrane+.069*flecks;
    diffuseColor.rgb*=.68+.36*atFace-.16*outer;
    diffuseColor.rgb+=vec3(.77,.41,.091)*g+vec3(.12,.055,.031)*outer*patchy;
    totalEmissiveRadiance+=vec3(.23,.097,.023)*g;
    roughnessFactor-=.13*g;
    if(glucoseFlow.x!=0. && contactSide.w>0.){
      float atWall=smoothstep(.08,.92,contactSide.w);
      totalEmissiveRadiance+=atWall*glucoseFront(posLocal.xy,1.-centre,granules);
    }
    if(insulinPulse.x>0.&&contactSide.y>0.){
      float behind=insulinPulse.w-contactSide.x-2.5-2.*(1.-surfaceUV.x);
          float band=1.-smoothstep(1.2,7.8,abs(behind));
          float take=smoothstep(.08,.81,surfaceUV.x)*contactSide.y*insulinPulse.z;
          float halo=take*(.12+1.15*band);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.6,.42),min(1.,halo));
      totalEmissiveRadiance+=vec3(.018,.64,.47)*halo;
    }
    `,
      );
  };
  // The section passes through the nucleus. A shallow cap shows its
  // outline and a denser nucleolus without sitting on top of the cell.
  const purple = tissue(0x76384c, "vessel", 0.46, 2.2, 0.015);
  const prepare = purple.onBeforeCompile;
  purple.customProgramCacheKey = () => "hepatocyte-nucleus";
  purple.onBeforeCompile = (shader, gl) => {
    prepare.call(purple, shader, gl);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      #include <roughnessmap_fragment>
      float r=length(posLocal.xy);
      float centre=1.-smoothstep(.145,.244,length(posLocal.xy-vec2(.17,-.24)));
      diffuseColor.rgb*=.51+.67*medium+.55*pores-.15*smoothstep(.57,.78,speck);
      diffuseColor.rgb+=vec3(.101,.059,.081)*(1.-smoothstep(.55,.92,r));
      diffuseColor.rgb*=1.-.82*centre;
      roughnessFactor-=.1*centre;
    `,
    );
  };
  const nuclei = scatter(s, "tissue", new T.SphereGeometry(1, 18, 11), purple, sites.length * 2);
  for (const { point, seed, turn, lengths, index } of sites) {
    const number = index + 1;
    owners.fill(number, vertices * index, vertices * (index + 1));
    const clearance = Math.min(...lengths);
    const two = twoNuclei(plateExample(number));
    const level = two ? 0.044 : 0.041 - 0.118 * noise(0.74 * seed + 11);
    const bearing = turn + noise(1.16 * seed) * pi;
    const radius = Math.min(clearance * (two ? 0.38 : 0.63), (two ? 0.32 : 0.39) + 0.14 * noise(seed - 0.27));
    const spread = Math.min(clearance * 0.48, 0.51);
    for (const d of two ? [-spread, spread] : [0]) {
      cores.push(number);
      const dx = d + Math.min(0.16, 0.17 * clearance) * (noise(seed + 4.173) - 0.5);
      const x = point.x + dx * cos(bearing),
        y = point.y + dx * sin(bearing);
      nuclei.put(
        x,
        y,
        point.z + bed(x, y) - bed(point.x, point.y) + level,
        radius,
        radius * (0.94 + 0.18 * noise(seed + 9.25)),
        radius * 0.29,
        bearing + 7 * d,
      );
    }
  }
  nuclei.end();
  geometry.setAttribute("cellSite", new T.BufferAttribute(owners, 1));
  nuclei.mesh.geometry.setAttribute("cellSite", new T.InstancedBufferAttribute(Uint16Array.from(cores), 1));
  // Keep the same cut and nuclei on selection. Lift just their opacity
  // and light their membrane while the rest of the section recedes.
  for (const paint of [base, purple]) {
    const before = paint.onBeforeCompile;
    paint.onBeforeCompile = (shader, gl) => {
      before.call(paint, shader, gl);
      shader.uniforms.chosenCell = chosen;
      shader.vertexShader =
        "attribute float cellSite;varying float cellId;\n" +
        shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n cellId=cellSite;");
      shader.fragmentShader =
        "uniform float chosenCell; varying float cellId;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        if(chosenCell>0. && abs(chosenCell-cellId)<.25){
          diffuseColor.a=1.;
          ${paint === base ? "outgoingLight+=vec3(.42,.164,.035)*smoothstep(.84,.98,length(surfaceUV));" : ""}
        }
        #include <opaque_fragment>
      `,
        );
    };
  }
  return {
    update(g: number, n: number) {
      chosen.value = n;
      stored.value = g;
      base.color.setRGB(0.522 + 0.11 * g, 0.163 + 0.056 * g, 0.123);
    },
    contact(hit: T.Intersection) {
      if (hit.object === bodies && hit.face) return "plate-" + owners[hit.face.a];
      if (hit.object === nuclei.mesh && hit.instanceId !== undefined) return "plate-" + cores[hit.instanceId];
    },
    visibleCell(camera: T.PerspectiveCamera) {
      const p = v3();
      let d = Infinity,
        id: string | undefined;
      for (const { point, index } of sites) {
        p.copy(point).applyMatrix4(bodies.matrixWorld).project(camera);
        if (p.z > 1 || p.z < -1 || Math.abs(p.x) > 0.88 || Math.abs(p.y) > 0.88) continue;
        const score = p.x * p.x + p.y * p.y;
        if (score < d) {
          id = "plate-" + (index + 1);
          d = score;
        }
      }
      return id;
    },
  };
}

// Local relief and contact shadows remain in the same coordinates as the cut.
function perfusion(
  s: Section,
  paths: Flow[],
  cut: ReturnType<typeof cutChannels>,
  signal: Signal,
  exchange: Exchange,
  levels: T.Vector3,
  dye: T.Color,
) {
  // Keep the exact cut surface under the chosen cell. Each patch belongs
  // to the nearest channel and can stay lit while its neighbours fade.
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
      shader.uniforms.glucoseFlow = exchange;
      shader.uniforms.shadowAt = shadow;
      shader.uniforms.incoming = { value: levels };
      shader.uniforms.nutrient = { value: dye };
      shader.uniforms.insulinPulse = signal;
      shader.fragmentShader =
        interfaceLight +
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
            diffuseColor.rgb=mix(diffuseColor.rgb,nutrient*.38,min(.52,stream*(glucoseFlow.x!=0.?.29:.57)));
            totalEmissiveRadiance+=nutrient*stream*(glucoseFlow.x!=0.?.35:.64);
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
          if(glucoseFlow.x!=0. && surfaceUV.y<1.22) {
            outgoingLight+=glucoseFront(posLocal.xy, surfaceUV.y-1.06,pores)*(1.-smoothstep(1.06,1.22,surfaceUV.y));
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
  const follow = v3();
  function aim(which?: number, held?: number) {
    if (which === undefined || held === undefined) follow.copy(cell.position);
    else {
      bloodAt(tracks[which], held, follow);
      follow.z = cut.bedAt(follow) + 0.26;
    }
  }
  return { draw, contact, aim, follow, cell: cell.position };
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
  const banks: Bank[] = [];
  const cut = cutChannels(paths, banks);
  const exchange = { value: new T.Vector2() };
  const cells = plates(s, banks, signal, exchange);
  const drainage = bileNetwork(s, paths);
  const levels = new T.Vector3(),
    dye = new T.Color();
  const flow = perfusion(s, paths, cut, signal, exchange, levels, dye);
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
    visibleCell: cells.visibleCell,
    dispose() {
      stream?.dispose();
      s.dispose();
    },
    pick(ray) {
      if (stream?.group.visible) return stream.pick(ray);
      // At cell scale the open vein can fill the screen. Prefer the
      // actual geometry to the large overview targets beneath it.
      const direct = riding ? s.firstHit(ray) : undefined;
      if (direct) return flow.contact(direct) ?? cells.contact(direct) ?? direct.object.name;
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
      return hit
        ? (drainage.contact(hit) ?? flow.contact(hit) ?? cells.contact(hit) ?? hit.object.name)
        : undefined;
    },
    update(f, dt, _breath, target, _opening, _elapsed, _late, study) {
      const track = study?.lobularCell?.index;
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
      cells.update(sat(f.mealLiver / 15), sectionCell(target));
      const net =
        study?.portalCargo === "glucose" &&
        study.canal === undefined &&
        target !== "bile" &&
        !study.insulinInflow
          ? cargoAt("glucose", f).direction
          : 0;
      const rate = Math.abs(f.liverFuel?.exchange ?? 0) / (f.liverFuel?.seconds || 30);
      const level = net * sat(Math.sqrt(rate / 0.004));
      exchange.value.set(level, track === undefined ? time : (_elapsed ?? 0) * (study?.replay?.span ?? 0));
      const hormone = target === "hormone" || study?.parent === "body" || !!study?.portalReturn;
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
      if (study?.lumen && track !== undefined) {
        if (!stream) {
          stream = insideSinusoid(paths);
          s.group.add(stream.group);
        }
        for (const item of section) item.visible = false;
        stream.group.visible = true;
        stream.draw(
          track,
          _elapsed ?? 0,
          study.targetGroup ?? "",
          exchange.value,
          study.portalCargo ? levels : undefined,
          dye,
        );
        return;
      }
      if (stream?.group.visible) {
        stream.group.visible = false;
        for (const item of section) item.visible = true;
      }
      flow.draw(time, track, _elapsed, riding);
      // The visitor stays beside the selected plate while the highlighted
      // red cell and its shadow can still travel through the field.
      flow.aim(track, study?.lobularCell?.held);
      walls(time, levels, dye, riding ? flow.cell : undefined, !!study?.portalCargo && !hormone);
      drainage.draw(
        time,
        study?.canal !== undefined && study.replay ? (_elapsed ?? 0) : (((time / 9 + 0.32) % 1) + 1) % 1,
        study?.canal,
        riding,
      );
      s.focus(
        riding && study?.lobularCell?.held === undefined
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

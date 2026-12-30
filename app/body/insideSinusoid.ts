import * as T from "three";
import { bloodTrails, bloodAt, type Flow } from "./lobularPaths";
import { passageEye } from "./insideBend";
import { diorama, v3, sheet, noise, smooth, tissue, pi, sin, cos, sat } from "./tissue";

type Path = ReturnType<typeof bloodTrails>[number];
type Fork = { at: number; angle: number; entry: boolean; branch: Flow; width: number };

// Unroll one of the 74 example courses for a stable view at cell scale.
// Preserve distance along the original curves and which branches meet
// here. Blind extensions fade beyond view. This is a teaching section.
export function channelCourse(paths: Flow[], track: Path) {
  const first = track.ends[0],
    last = track.ends.at(-2)! + 1.64;
  const forks: Fork[] = [];
  for (let i = 0; i < track.steps.length - 1; i++) {
    const a = track.steps[i],
      b = track.steps[i + 1],
      joint = a.curve.points.at(-1)!;
    const axis = b.curve.getPointAt(0.27).sub(a.curve.getPointAt(0.73));
    let left = 0,
      right = 0;
    for (const f of paths) {
      if (f === a || f === b || f.role === "bile") continue;
      const entry = f.curve.points.at(-1) === joint;
      if (!entry && f.curve.points[0] !== joint) continue;
      const side = f.curve.getPointAt(entry ? 0.75 : 0.25).sub(joint);
      const dir = axis.x * side.y - axis.y * side.x > 0;
      const n = dir ? left++ : right++;
      const angle = (dir ? 0 : pi) + 0.29 * sin(17 * i + 3) + (n === 0 ? 0 : n === 1 ? 1.23 : -1.22);
      forks.push({ at: track.ends[i], angle, entry, branch: f, width: Math.min(0.68, f.width * 0.68) });
    }
  }
  const width = (d: number) => {
    const j = track.ends.findIndex((end) => end > d - 1.18);
    const k = j < 0 ? track.steps.length - 1 : j;
    const base = track.steps[k].width;
    const next = track.steps[k + 1]?.width ?? base;
    const t = smooth(-1.18, 1.18, d - track.ends[k]);
    const r = base + (next - base) * t;
    return (
      r * (1.04 + 0.062 * sin(1.47 * d) + 0.04 * sin(2.27 * d)) +
      (track.steps[0].role === "artery" ? 0.32 : 1.32) * (1 - smooth(-0.6, first * 0.52, d)) +
      1.69 * smooth(last - 1.53, last + 1.83, d)
    );
  };
  // Retain the lateral bends with a reduced curvature. Sharp changes of
  // tangent in the plan view would whip the camera at a fork.
  const points: T.Vector3[] = [];
  for (let k = 0; k <= 76; k++) {
    const p = v3();
    bloodAt(track, k / 76, p);
    points.push(v3(p.x * 0.148, p.y * 0.16, (-k * track.length) / 76));
  }
  const centreline = new T.CatmullRomCurve3(points);
  function centre(d: number, p: T.Vector3) {
    centreline.getPoint(sat(d / track.length), p);
    p.z = -d;
    return p;
  }
  return { centre, width, forks, first, last, length: track.length };
}

type Channel = ReturnType<typeof channelCourse>;
function lining(c: Channel) {
  const inlet = c.first,
    outlet = c.last;
  const g = sheet(Math.ceil((c.length + 29) * 16), 104);
  const center = v3();
  for (let row = 0; row <= g.rows; row++) {
    const d = -13 + (row / g.rows) * (c.length + 29);
    c.centre(d, center);
    const width = c.width(d);
    const exchange = smooth(inlet - 0.51, inlet + 0.65, d) * (1 - smooth(outlet - 0.72, outlet + 0.1, d));
    const near = c.forks.filter((f) => Math.abs(f.at - d) < 1.55);
    for (let col = 0; col <= g.columns; col++) {
      const i = row * (g.columns + 1) + col,
        u = col / g.columns,
        a = u * 2 * pi;
      const fold =
        0.071 * cos(3 * a + 0.72 * d) +
        0.042 * sin(5 * a - 0.28 * d) +
        0.023 * cos(11 * a + 0.63 * d) +
        0.014 * cos(21 * a + 1.78 * d);
      let r = width * (1 + fold) + 0.017 * sin(4 * d + 3 * a);
      let dz = 0,
        depth = 0;
      // Round the lip out into the actual neighbouring stream. The side
      // facing an incoming branch runs back towards the portal tract.
      for (const f of near) {
        const delta = d - f.at,
          around = 2 * sin(0.5 * (a - f.angle));
        const q = (delta * delta * 0.72 + around * around * width * width) / (f.width * f.width);
        const side = Math.exp(-q * 0.88);
        depth = Math.max(depth, side);
        r += side * (0.59 + 2.45 * side * side);
        dz += (f.entry ? 1 : -1) * side * 0.86;
      }
      const light = 1 - 0.965 * depth;
      g.points.setXYZ(i, center.x + r * cos(a), center.y + r * sin(a), -d + dz);
      g.color.setXYZ(i, light, light * (0.68 + 0.27 * exchange), light * (0.65 + 0.39 * exchange));
      g.g.attributes.uv.setXY(i, d, u);
    }
  }
  g.finish();
  const normals = g.g.getAttribute("normal");
  for (let i = 0; i <= g.rows; i++) {
    const j = i * (g.columns + 1);
    normals.setXYZ(j + g.columns, normals.getX(j), normals.getY(j), normals.getZ(j));
  }
  return g.g;
}

// Flat cells, elongated nuclei, groups of exaggerated openings in the
// sinusoidal part only. A dark lip and surface relief keep the pores
// readable as wall features instead of particles suspended in plasma.
function membrane() {
  const material = tissue(0xad5361, "edge", 0.415, 6.2, 0.017);
  const section = { value: new T.Vector2() };
  const wallFlow = { value: new T.Vector2() },
    content = { value: new T.Vector4() },
    tracerColor = { value: new T.Color() };
  const finish = material.onBeforeCompile.bind(material);
  material.customProgramCacheKey = () => "sinusoid-lining";
  material.onBeforeCompile = (s, r) => {
    finish(s, r);
    s.uniforms.interior = section;
    s.uniforms.wallFlow = wallFlow;
    s.uniforms.content = content;
    s.uniforms.tracerColor = tracerColor;
    s.fragmentShader =
      "uniform vec2 interior,wallFlow; uniform vec4 content; uniform vec3 tracerColor;\n" +
      s.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `
      float along=surfaceUV.x;
      float exch=smoothstep(interior.x-.51,interior.x+.65,along)*(1.-smoothstep(interior.y-.72,interior.y+.1,along));
      vec2 q0=vec2(along*.389,surfaceUV.y*4.)+.145*vec2(marbling,tissueField(q*.13+2.73))+.046*vec2(medium,pores);
      vec2 base=floor(q0),cell=vec2(0.);
      float a=8.,b=8.,pigment=0.;
      for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
        vec2 k=base+vec2(float(x),float(y));
        vec3 site=vec3(k.x,mod(k.y,4.),.32);
        vec2 h=vec2(hashPatch(site),hashPatch(site+.764));
        vec2 p=q0-(k+.19+h*.62);
        float t=dot(p,p);
        if(t<a){b=a;a=t;cell=p;pigment=h.y;}
        else b=min(t,b);
      }
      float aa=min(.37,.69*fwidth(b-a));
      float rim=1.-smoothstep(.005,.047+aa,b-a);
      float core=dot(cell*vec2(33.,62.),cell);
      float nucleus=1.-smoothstep(.35+pores*.28,1.17,core);
      float coat=exp(-.47*core);
      float cluster=smoothstep(.45,.73,tissueField(q*.81+marbling*.45))*exch;
      vec2 grid=vec2(along*13.7,surfaceUV.y*86.)+.85*vec2(medium,pores);
      grid.x+=.28*sin(floor(grid.y)*7.);
      vec2 hole=fract(grid)-.5;
      vec3 gridKey=vec3(floor(grid),.5);
      hole+=.47*vec2(hashPatch(gridKey)-.5,hashPatch(gridKey+1.26)-.5);
      float h=length(hole)*(.83+.61*hashPatch(gridKey+.424));
      float k=smoothstep(.18,.74,cluster)*(1.-coat)*(1.-rim)*(1.-smoothstep(.24,.73,length(fwidth(grid))));
      float pit=(1.-smoothstep(.086,.225,h))*k;
      float lip=exp(-133.*pow(abs(h-.21),2.))*k;
      float detail=tissueField(q*5.32+vec3(pores));
      float grain=tissueField(q*14.85);
      diffuseColor.rgb*=.55+.28*pigment+.14*medium+.254*detail+.13*grain-rim*.27;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.115,.018,.057)*(.48+.82*pores+.41*detail),nucleus*.89);
      diffuseColor.rgb*=1.-pit*.73+lip*.37;
      diffuseColor.rgb+=vec3(.132,.062,.025)*(1.-nucleus)*smoothstep(.63,.83,detail);
      bumpHeight=.175*detail+.083*grain+.32*pores+.31*medium+.46*exp(-4.7*a)+1.94*coat-.14*rim-.28*pit+.143*lip;
      roughnessFactor+=.16*pit-.096*coat;
      // The axial wash belongs to dissolved meal tracer, with distinct
      // inlet and outlet samples. It moves along the vessel. Only the
      // small patches between the inlet and outlet can show a crossing.
      if (content.w>0.) {
        float segment=smoothstep(interior.x,interior.y,along);
        float sampleHere=mix(content.x,content.y,segment);
        float slip=along-content.z;
        float swirl=tissueField(vec3(.61*slip,posLocal.xy*2.+.38*marbling));
        float ribbon=smoothstep(.46,.98,.5+.5*cos(2.4*slip+swirl*2.6+surfaceUV.y*12.56637));
        float wash=sampleHere*(.084+1.07*ribbon)*(.12+.74*swirl)*vColor.r;
        diffuseColor.rgb=mix(diffuseColor.rgb,tracerColor*.48,min(.46,.54*wash));
        totalEmissiveRadiance+=tracerColor*.29*wash;
      }
      if (wallFlow.x!=0. && exch>0.) {
        // A pulse contracts into each highlighted pore or spreads
        // out from its centre. Leave a dark recess and a lit lip.
        float waveTime=wallFlow.y*1.14+.62*pigment+.22*medium;
        float rad=fract(waveTime+sign(wallFlow.x)*h*.94);
        float wave=smoothstep(.015,.14,rad)*(1.-smoothstep(.14,.54,rad));
        float fire=abs(wallFlow.x)*(.16+1.2*wave)*(.86*lip+.54*pit+.109*k);
        vec3 glow=wallFlow.x>0.?vec3(1.16,.59,.066):vec3(.39,.33,1.04);
        totalEmissiveRadiance+=glow*fire;
        diffuseColor.rgb+=glow*(.03*k+.20*lip)*abs(wallFlow.x);
      }
      #include <normal_fragment_maps>
    `,
      );
  };
  return { material, section, wallFlow, content, tracerColor };
}

function redCell(selected: boolean) {
  const g = new T.SphereGeometry(1, 52, 34);
  const pos = g.getAttribute("position");
  const shade = new T.BufferAttribute(new Float32Array(pos.count * 3), 3);
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const r = Math.hypot(x, z),
      a = Math.atan2(z, x);
    pos.setY(
      i,
      y * (0.131 + 0.53 * r * r + 0.123 * r * r * r * r) +
        0.157 * x * x -
        0.144 * z * z +
        0.041 * r * sin(a * 3),
    );
    const gain = 0.28 + 0.82 * smooth(0.05, 0.78, r);
    shade.setXYZ(i, gain, gain, gain);
  }
  g.computeVertexNormals();
  g.setAttribute("color", shade);
  const m = tissue(selected ? 0xe52c38 : 0xac1a23, "vessel", 0.36, 3.26, 0.015);
  m.vertexColors = true;
  m.emissive.setHex(selected ? 0x370306 : 0x100102);
  return new T.Mesh(g, m);
}

export function insideSinusoid(paths: Flow[]) {
  const d = diorama(),
    space = new T.Group();
  d.group.add(space);
  for (const light of d.group.children) if (light instanceof T.Light) light.intensity *= 0.118;
  const eyeLight = new T.PointLight(0xffede2, 2.45, 7.45, 1.61);
  eyeLight.position.set(-0.34, 0.43, 0.04);
  const sideLight = new T.PointLight(0xff8f72, 1.25, 5.77, 1.7);
  sideLight.position.set(0.64, -0.24, -1.38);
  const deep = new T.PointLight(0xffb391, 2.08, 11, 1.28);
  deep.position.set(-0.35, 0.16, -4.82);
  const low = new T.PointLight(0xffbdb4, 1.01, 5.45, 1.39);
  low.position.set(-0.65, 0.38, -1.32);
  d.group.add(eyeLight, sideLight, deep, low);
  const { material, section, wallFlow, content, tracerColor } = membrane();
  const wall = d.add("lining", new T.Mesh(new T.BufferGeometry(), material), space);
  const members = [0, 2.56, 4.28, 7.32, 10.75, -5.31, -8.66];
  // The central vessel continues past the far plane of this local section.
  const cap = d.add(
    "lining",
    new T.Mesh(
      new T.SphereGeometry(7, 16, 12),
      new T.MeshBasicMaterial({ color: 0x370411, side: T.DoubleSide }),
    ),
    space,
  );
  const cells = members.map((gap) => d.add("red", redCell(!gap), space));
  // Show a tributary joining the stream at each incoming mouth.
  const curves = bloodTrails(paths);
  const tributaries = Array.from({ length: Math.max(...curves.map((t) => t.steps.length)) }, () =>
    d.add("side", redCell(false), space),
  );
  let arrivals: Fork[] = [];
  let current = -1;
  let c: Channel;
  const eye = v3(),
    look = v3(),
    back = v3(),
    up = v3(),
    right = v3(),
    pivot = v3();
  space.matrixAutoUpdate = false;
  return {
    ...d,
    draw(
      which: number,
      phase: number,
      part: string,
      exchange: T.Vector2,
      levels: T.Vector3 | undefined,
      color: T.Color,
    ) {
      if (current !== which) {
        current = which;
        c = channelCourse(paths, curves[which]);
        arrivals = c.forks.filter((f) => f.entry && curves[which].inlets.some((j) => j.branch === f.branch));
        wall.geometry.dispose();
        wall.geometry = lining(c);
        c.centre(c.length + 17, cap.position);
        section.value.set(c.first, c.last);
      }
      const at = phase * c.length;
      const arterial = curves[which].steps[0].role === "artery";
      content.value.set((arterial ? levels?.y : levels?.x) ?? 0, levels?.z ?? 0, at * 1.2, levels ? 1 : 0);
      tracerColor.value.copy(color);
      wallFlow.value.copy(exchange);
      // The camera moves with the cell. Only its position on the
      // illustrated route changes when the passage slider is scrubbed.
      c.centre(at - 1.82, eye);
      eye.y += 0.287;
      eye.x += 0.107;
      c.centre(at + 0.51, look);
      look.y += 0.216;
      back.copy(eye).sub(look).normalize();
      right.set(0, 1, 0).cross(back).normalize();
      up.crossVectors(back, right);
      pivot.copy(eye).addScaledVector(back, -passageEye.radius);
      space.matrix.makeBasis(right, up, back).setPosition(pivot).invert();
      space.matrixWorldNeedsUpdate = true;
      cells.forEach((cell, i) => {
        const arc = at + members[i] + (i ? 0.13 * sin(phase * 18 + i) : 0);
        const r = c.width(arc);
        const a = arc * 0.43 + 2.62 * i;
        const bend = sat((1.22 - r) * 1.99);
        c.centre(arc, cell.position);
        cell.position.x += r * (i ? 0.249 * cos(a) : 0.195 * sin(a) - 0.062);
        cell.position.y += r * (i ? 0.115 * cos(a) + (i % 2 ? 0.224 : -0.162) : 0.074 * cos(a) - 0.311);
        cell.rotation.set(
          1.16 + 0.64 * sin(a * 1.62),
          0.275 * cos(a * 1.17),
          0.35 * sin(2 * a) + i * 0.94,
          "ZYX",
        );
        const size = i ? 0.41 + 0.067 * noise(i * 128) : 0.495;
        cell.scale.set(size * (1 - 0.041 * bend), size * (1 + 0.25 * bend), size * (1 - 0.097 * bend));
      });
      tributaries.forEach((cell, i) => {
        const f = arrivals[i];
        if (!f) {
          cell.visible = false;
          return;
        }
        const u = 1.62 * (at - f.at) - 0.41;
        cell.visible = u > -2.8 && u < 5.6;
        if (!cell.visible) return;
        const k = smooth(-0.76, 0.28, u);
        const advance = Math.max(0, u);
        const arc = f.at - 0.34 * (1 - k) + advance * (1 + 0.24 * advance);
        c.centre(arc, cell.position);
        const r = (0.224 + Math.max(0, -u)) * (1 - 0.14 * k);
        cell.position.x += cos(f.angle) * r;
        cell.position.y += sin(f.angle) * r + 0.31 * k;
        cell.rotation.set(1.29 + 0.65 * sin(i + u), 0.83 * (1 - k), f.angle + 0.29 * u, "ZYX");
        cell.material.emissive.setHex(0x390104);
        const size = Math.min(0.405, f.width * 0.68) * smooth(-2.8, -1.64, u);
        cell.scale.set(size, size, size);
      });
      d.focus(part);
      if (part === "red" || part === "side") material.opacity = 0.34;
      if (part === "side") for (const cell of cells) cell.material.opacity = 0.36;
    },
  };
}

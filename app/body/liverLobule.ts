import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { scatter, smallBall, disc, type Section } from "./cells";
import { diorama, tissue, sat, noise, v3, sin, cos, pi, sheet, type InteriorScene } from "./tissue";
import { bed, openings, lobularPaths, centralRadius, bloodTrails, bloodAt, type Flow } from "./lobularPaths";
import { cutChannels } from "./sinusoidalBed";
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
  const s = sheet(8, 13);
  for (let j = 0; j <= s.rows; j++) {
    const t = j / s.rows;
    const r = Math.sin(pi * Math.pow(t, 0.76)) ** 0.47;
    for (let i = 0; i <= s.columns; i++) {
      const a = (i / s.columns) * 2 * pi;
      const radius = r * (1 + 0.074 * sin(5 * a + 0.56) + 0.03 * sin(3 * a + 4 * t));
      const k = j * (s.columns + 1) + i,
        shade = 0.65 + 0.25 * sin(t * pi) + 0.12 * cos(a * 13 + 3 * t);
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
  return s.g;
}

// Keep a gap around the veins and sinusoids. Cells abut their walls
// and meet beneath the much finer canaliculi.
// In the insulin view a pulse on each channel is followed by uptake
// at the face of the nearest hepatocytes. Distances follow the curves,
// including the short side branches. The timing is illustrative.
type Signal = { value: T.Vector4 };
function plates(s: Section, paths: Flow[], signal: Signal) {
  const base = tissue(0xcc765b, "edge", 0.4, 6, 0.046);
  const cells = scatter(s, "tissue", hepatocyte(), base, 1400);
  const contact = new T.InstancedBufferAttribute(new Float32Array(1400 * 2), 2);
  cells.mesh.geometry.setAttribute("contactAt", contact);
  const finish = base.onBeforeCompile;
  base.customProgramCacheKey = () => "hepatocyte-insulin";
  base.onBeforeCompile = (shader, gl) => {
    finish.call(base, shader, gl);
    shader.uniforms.insulinPulse = signal;
    shader.vertexShader =
      "attribute vec2 contactAt; varying vec2 contactSide;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n contactSide=contactAt;",
      );
    shader.fragmentShader =
      "uniform vec4 insulinPulse; varying vec2 contactSide;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    #include <roughnessmap_fragment>
    if(insulinPulse.x>0.&&contactSide.y>0.){
      float t=fract(insulinPulse.w*.46-contactSide.x*.060);
      float band=1.-smoothstep(.08,.32,abs(t-.39-.26*(1.-posLocal.x)));
      float take=smoothstep(.08,.81,posLocal.x)*contactSide.y*insulinPulse.z;
      float halo=take*(.22+.87*band);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.07,.6,.42),min(1.,halo));
      totalEmissiveRadiance+=vec3(.018,.64,.47)*halo;
    }
    `,
      );
  };
  const nuclei = scatter(s, "tissue", smallBall(), tissue(0x7b344d, "vessel", 0.43, 3, 0.045), 1800);
  const glycogen = tissue(0xe4a66d, "fluid", 0.34, 4);
  const inclusions = scatter(s, "tissue", new T.IcosahedronGeometry(1, 0), glycogen, 2800);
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
  const gold = new T.Color(0xffc15a),
    rest = new T.Color(0xc47a60);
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
      if (gap < -0.26) continue;
      const rx = Math.min(2.24, 1.14 + 0.74 * gap),
        ry = 2.09 + 0.26 * noise(i + 14);
      const angle = gap < 1.7 ? turn : a + noise(i) * 3;
      const h = bed(x, y) + 0.13 * Math.sin(i);
      cells.put(x, y, h, rx, ry, 1.1 + 0.52 * noise(i * 2.13), angle);
      contact.setXY(count, nearest, beside && gap < 1.7 ? 1 - 0.26 * gap : 0);
      cells.mesh.setColorAt(count++, rgb.setScalar(0.78 + 0.4 * noise(i + 13.2)));
      const r = Math.min(rx * 0.53, 0.5 + 0.21 * noise(i - 0.27));
      nuclei.put(x - 0.22 * cos(angle), y - 0.22 * sin(angle), h + 0.68, r, r * 1.12, r * 0.67, angle);
      if (rx > 1.6 && noise(13 * i) > 0.79)
        nuclei.put(x + 0.91 * cos(angle), y + 0.91 * sin(angle), h + 0.77, 0.52, 0.56, 0.42, angle);
      for (let u = 0; u < 3; u++) {
        const o = angle + 1.57 * (1 + u * 0.72);
        const d = 0.52 * Math.min(rx, ry);
        inclusions.put(
          x + d * cos(o),
          y + d * sin(o),
          h + 0.71 + 0.22 * noise(41 * i + u),
          0.21,
          0.28,
          0.24,
          o,
        );
      }
    }
  cells.end();
  nuclei.end();
  inclusions.end();
  return (g: number) => {
    glycogen.color.copy(rest).lerp(gold, g);
    glycogen.emissive.copy(gold).multiplyScalar(g * 0.58);
    base.color.setRGB(0.6 + 0.18 * g, 0.16 + 0.096 * g, 0.094);
  };
}

function perfusion(s: Section, paths: Flow[], signal: Signal) {
  // Keep the exact cut surface under the chosen cell. Each patch belongs
  // to the nearest channel and can stay lit while its neighbours fade.
  const cut = cutChannels(paths);
  const surfaces = new Map<T.Object3D, { owners: Flow[]; mask: T.BufferAttribute }>();
  const bileTime = { value: 0 },
    meal = { value: new T.Vector3() };
  for (const id of ["artery", "blood", "bile"] as const) {
    const list = paths.filter((q) => q.role === (id === "blood" ? "portal" : id));
    const bile = id === "bile",
      red = id === "artery";
    const owners: Flow[] = [];
    function combine(offset: number, scale: number, mark = false) {
      const gs = list.map((f) => {
        const { curve, width } = f;
        const len = curve.getLength();
        const g = new T.TubeGeometry(curve, Math.max(7, Math.ceil(len * 1.24)), width * scale, 9, false);
        g.translate(0, 0, offset);
        const uv = g.getAttribute("uv");
        for (let i = 0; i < uv.count; i++) {
          const pos = g.getAttribute("position");
          const r = Math.hypot(pos.getX(i), pos.getY(i));
          uv.setX(i, bile ? r : 53 - r);
        }
        if (mark) for (let i = 0; i < uv.count; i++) owners.push(f);
        return g;
      });
      const g = mergeGeometries(gs);
      gs.forEach((u) => u.dispose());
      return g;
    }
    if (red) s.add(id, new T.Mesh(combine(-0.63, 1.19), tissue(0xd34b2a, "vessel", 0.32, 2)));
    const lumen = tissue(bile ? 0x819630 : red ? 0x9d141e : 0x791330, "fluid", 0.285, 2.4);
    lumen.vertexColors = id === "blood";
    const prep = lumen.onBeforeCompile;
    lumen.customProgramCacheKey = () => "lobular-flow-" + id;
    lumen.onBeforeCompile = (shader, gl) => {
      prep.call(lumen, shader, gl);
      shader.uniforms.seconds = bileTime;
      shader.uniforms.incoming = meal;
      shader.uniforms.insulinPulse = signal;
      shader.fragmentShader =
        "uniform float seconds;uniform vec3 incoming;uniform vec4 insulinPulse;\n" +
        shader.fragmentShader.replace(
          "#include <roughnessmap_fragment>",
          `
        #include <roughnessmap_fragment>
        float span=surfaceUV.x;
        ${
          bile
            ? `
          float k=pow(.5+.5*cos(.726*span-seconds*4.7),4.);
          diffuseColor.rgb+=vec3(.16,.33,.019)*k;
          totalEmissiveRadiance+=vec3(.09,.22,.005)*(.22+.78*k);
        `
            : red
              ? ""
              : `
          if(insulinPulse.x>0.){
            float u=fract(insulinPulse.w*.46-span*.060);
            float crest=smoothstep(.01,.18,u)*(1.-smoothstep(.18,.53,u));
            float fraction=smoothstep(6.,46.,span);
            float concentration=mix(insulinPulse.x,insulinPulse.y,fraction);
            float teal=concentration*(.43+crest);
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.28,.27),min(1.,teal));
            totalEmissiveRadiance+=vec3(.018,.92,.76)*teal;
          }
          float k=.5+.5*cos(.46*span-3.5*seconds);
          // Portal and hepatic samples bound the illustration. The
              // model has no concentration samples inside one lobule.
              float amount=mix(incoming.x,incoming.y,smoothstep(5.,39.,span));
              vec3 nutrient=mix(vec3(.96,.47,.039),vec3(1.,.24,.18),incoming.z);
              float glint=amount*(.092+.81*k*k*k);
              diffuseColor.rgb+=nutrient*.23*glint;
              totalEmissiveRadiance+=nutrient*.205*glint;
              float wall=smoothstep(.67,1.04,surfaceUV.y);
              float edge=exp(-27.*pow(abs(surfaceUV.y-1.032),2.));
              diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.47,.135,.172)*(.39+.66*edge),wall);
              totalEmissiveRadiance*=1.-.93*wall;
        `
        }`,
        );
      if (!bile) {
        shader.vertexShader =
          "attribute float alongCell; varying float onRoute;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\n onRoute=alongCell;",
          );
        shader.fragmentShader =
          "varying float onRoute;\n" +
          shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
          diffuseColor.a = mix(diffuseColor.a,1.,smoothstep(.01,.92,onRoute));
          outgoingLight+=vec3(.063,.006,.003)*onRoute;
          #include <opaque_fragment>
        `,
          );
      }
    };
    const g = id === "blood" ? cut.geometry : combine(bile ? 0.08 : -0.29, bile ? 0.68 : 0.89, red);
    const mesh = s.add(id, new T.Mesh(g, lumen));
    if (!bile) {
      const mask = new T.BufferAttribute(new Float32Array(g.getAttribute("position").count), 1);
      g.setAttribute("alongCell", mask);
      surfaces.set(mesh, { owners: red ? owners : cut.owners, mask });
    }
  }
  const tracks = bloodTrails(paths).map((path, n) => ({
    ...path,
    count: Math.max(3, Math.round(path.length * 0.072)),
    speed: 6.11 + noise(n * 12.5) * 1.92,
    phase: noise(n + 0.31),
  }));
  const total = tracks.reduce((v, t) => v + t.count, 0);
  const red = scatter(s, "blood", disc(12), tissue(0xd3202e, "vessel", 0.31, 3, 0.05), total);
  const inflow = scatter(s, "artery", disc(12), tissue(0xe9482e, "vessel", 0.31, 3, 0.045), total);
  const p = v3();
  const selected = tissue(0xd5232f, "vessel", 0.29, 2, 0.022);
  selected.emissive.setHex(0x3e0504);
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
    const surface = surfaces.get(hit.object);
    if (!surface || !hit.face) return;
    const segment = surface.owners[hit.face.a];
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
  function draw(secs: number, load: number, leaving: number, amino: boolean, which?: number, phase = 0) {
    const active = which !== undefined ? tracks[which] : undefined;
    if (current !== which) {
      current = which;
      for (const { owners, mask } of surfaces.values()) {
        const a = mask.array;
        a.fill(0);
        if (active && owners === cut.owners) cut.light(active.steps, mask);
        else if (active) {
          const parts = new Set(active.steps);
          for (let i = 0; i < owners.length; i++) if (parts.has(owners[i])) a[i] = 1;
        }
        mask.needsUpdate = true;
      }
    }
    cell.visible = !!active;
    if (active) {
      const step = bloodAt(active, phase, cell.position);
      cell.position.z += step.width * 0.36;
      cell.scale.setScalar(0.55);
      cell.rotation.set(1.44 + 0.51 * sin(phase * 12), 0.41 * cos(phase * 24), 12 * phase, "ZYX");
    }
    let venous = 0,
      arterial = 0;
    meal.value.set(load, leaving, +amino);
    bileTime.value = secs;
    let index = 0;
    for (const [n, t] of tracks.entries())
      for (let i = 0; i < t.count; i++) {
        const u =
          ((((secs * t.speed) / t.length + t.phase + (i + noise(19 * i + t.phase) * 0.36) / t.count) % 1) +
            1) %
          1;
        const step = bloodAt(t, u, p);
        const r =
          (0.43 + 0.103 * noise(i + 64 * t.phase)) *
          Math.min(1, t.length * u * 0.6, t.length * (1 - u) * 0.58);
        if (active === t && Math.abs(u - phase) < 0.024) continue;
        const batch = step.role === "artery" ? inflow : red;
        if (batch === inflow) arterialIds[arterial++] = index;
        else redIds[venous++] = index;
        cellRoutes[index] = n;
        offsets[index++] = u;
        batch.put(
          p.x,
          p.y,
          p.z + 0.32 * step.width,
          r,
          r,
          r,
          4.2 * i + 12 * u,
          1.44 + 0.63 * sin(secs * 1.18 + i),
          0.42 * cos(i * 0.47 + u * 24),
        );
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
  const flow = perfusion(s, paths, signal);
  let time = 0,
    epoch: number | undefined;
  return {
    ...s,
    follow: flow.follow,
    pick(ray) {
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
      const hit = s.firstHit(ray);
      return hit ? (flow.contact(hit) ?? hit.object.name) : undefined;
    },
    update(f, dt, _breath, target, _opening, _elapsed, _late, study) {
      const track = study?.lobularCell?.index;
      if (track === undefined) {
        epoch = undefined;
        time += dt;
      } else {
        const offset = (_elapsed ?? 0) * study!.replay!.span;
        epoch ??= time - offset;
        time = epoch + offset;
      }
      walls(time);
      colour(sat(f.mealLiver / 15));
      const hormone = target === "hormone" || study?.parent === "body";
      if (hormone)
        signal.value.set(
          sat(f.liverIn / 12),
          sat(f.liverInsulin / 12),
          sat((f.removedInsulin * f.liverIn) / 520),
          time,
        );
      else signal.value.set(0, 0, 0, 0);
      const amino = target === "portal-amino" || study?.parent === "portal-amino";
      const sample = f.mealBlood[amino ? "aminoAcids" : "glucose"];
      const tint = (n: number) => (hormone ? 0 : Math.sqrt(sat(n / (amino ? 69 : 130))));
      flow.draw(time, tint(sample.portal), tint(sample.liver), amino, track, _elapsed);
      s.focus(track !== undefined ? "cell" : target === "hormone" || target === "portal-amino" ? "" : target);
      if (study?.lobularCell) {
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

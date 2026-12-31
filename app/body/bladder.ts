import { seeBladder } from "./bladderRoom";
import { inletPhase } from "./urinaryTransit";
import { detrusor } from "./detrusor";
import { bladderInlet } from "./bladderInlets";
import * as T from "three";
import { diorama, sheet, pi, sin, cos, sat, smooth, tissue, type InteriorScene } from "./tissue";
import { conduit, current, type Point } from "./ducts";
import { waterState } from "./water";

// Keep the base and outlet in place as the dome expands. This is a
// representative sagittal depth and frontal opening. Display dimensions
// saturate for long runs, while the amount stored remains uncapped.
export function fullness(amount: number) {
  const v = sat(amount / 780);
  const distension = Math.cbrt(v);
  return {
    radius: 23 + 26 * distension,
    height: 27 + 65 * distension,
    wall: 6.4 - 3.85 * distension,
    fold: 1.9 - 1.68 * distension,
    fluid: Math.min(1, Math.sqrt(amount / 55)),
  };
}

// The same angular interval always spans the two moving openings.
// Negative distances are inside the smooth patch. Use this for both
// rendering and selection through the moving fluid section.
function bladderFloor(latitude: number, angle: number) {
  const span = (angle - pi) / 0.608;
  const top = latitude - (0.3 - 0.012 * (1 - span * span)),
    side = Math.abs(span);
  return { top, side, gap: Math.max(pi * top, 0.608 * (side - 1)) };
}

export function bladderScene(neck?: { radius: number; squeeze: number }): InteriorScene {
  const scene = diorama();
  const dome = sheet(70, 130),
    lining = sheet(70, 130),
    lips = [sheet(70, 8), sheet(70, 8)];
  const section = sheet(70, 95);
  const floorGap = new T.BufferAttribute(new Float32Array(lining.points.count), 1);
  lining.g.setAttribute("floorGap", floorGap);
  const bedPaint = detrusor(),
    { outer, upper } = bedPaint;
  const inner = bedPaint.lining;
  const edge = tissue(0xef9f74, "edge", 0.38, 0.6);
  const liquid = tissue(0xffca4c, "fluid", 0.205, 0.16, 0.002);
  const gloss = liquid.onBeforeCompile;
  const pathDepth = new T.BufferAttribute(new Float32Array(section.points.count), 1);
  section.g.setAttribute("pathDepth", pathDepth);
  const mouths = { value: new T.Vector4() },
    pulse = { value: new T.Vector4() };
  liquid.customProgramCacheKey = () => "bladder-liquid-section";
  liquid.onBeforeCompile = function (shader, renderer) {
    gloss.call(this, shader, renderer);
    shader.uniforms.mouths = mouths;
    shader.uniforms.pulse = pulse;
    shader.vertexShader =
      "attribute float pathDepth;varying float liquidDepth;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n liquidDepth=pathDepth;",
      );
    shader.fragmentShader =
      `uniform vec4 mouths,pulse;
      varying float liquidDepth;
      // A narrow wake leaves each opening and fans out. Keep a clear
      // view through the section to the surface that produced it.
      float wakeAt(vec2 delta, float side, float crest) {
        vec2 axis=vec2(-.58*side,.815);
        vec2 p=vec2(dot(delta,axis),dot(delta,vec2(axis.y,-axis.x)));
        float age=fract(pulse.x-crest+.5)-.5;
        float travel=p.x-age*91.;
        float width=1.1+.23*max(0.,p.x);
        float across=p.y/width+.17*sin(.77*p.x-36.*age);
        float envelope=exp(-.009*travel*travel-1.22*across*across-26.*age*age);
        float fine=cos(14.*across+1.6*sin(.51*p.x+across*4.-37.*age)+.74*sin(p.x-83.*age));
        return smoothstep(-.4,2.,p.x)*envelope*(.75+.25*fine);
      }
      ` +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
        vec2 p=posLocal.xy;
        float wake=pulse.y*(wakeAt(p-mouths.xy,-1.,.25)+wakeAt(p-mouths.zw,1.,.75));
        float depthTint=1.-exp(-liquidDepth*.041);
        float seam=abs(surfaceUV.y*2.-1.);
        float edge=max(seam,abs(surfaceUV.x*2.-1.));
        float rim=pow(edge,23.);
        float ray=dot(normal,normalize(vViewPosition));
        float fresnel=pow(1.-min(1.,abs(ray)),3.);
        float tick=6.283185*pulse.x;
        float ripple=sin(p.x*.18+.73*sin(.16*p.y+tick)+.68*medium);
        float drift=sin(.16*p.y+.43*ripple+sin(.059*p.x+tick));
        float skew=p.y*.098-p.x*.046+.41*ripple+.36*drift;
        float glint=pow(.5+.5*cos(skew),16.)*(.34+.66*drift*drift);
        float flash=(.13*glint+.36*rim)*(.64+.36*(1.-depthTint))+fresnel*.20;
        vec3 tint=mix(vec3(1.05,.70,.14),vec3(.86,.49,.067),depthTint);
        vec3 light=tint*(.78+.08*ripple+.064*drift+.085*medium);
        outgoingLight=light+.13*outgoingLight+vec3(1.,.88,.52)*(flash+.91*wake);
        diffuseColor.a*=clamp((.145+.185*depthTint)*(.54+.46*pulse.z)+.67*rim+.27*wake+.82*flash,0.,1.);
        #include <opaque_fragment>`,
      );
  };
  liquid.transparent = true;
  liquid.opacity = 0.77;
  liquid.depthWrite = false;
  const base = -35;
  const water = scene.add("urine", new T.Mesh(section.g, liquid));
  water.renderOrder = 2;
  // The dome and lower wall share positions, normals and relief. Their
  // triangle ranges remain selectable throughout filling and drainage.
  const cap = new T.BufferGeometry();
  for (const [name, data] of Object.entries(dome.g.attributes)) cap.setAttribute(name, data);
  cap.setIndex(dome.g.index);
  const split = 44 * dome.columns * 6;
  dome.g.setDrawRange(0, split);
  cap.setDrawRange(split, dome.g.index!.count - split);
  scene.add("dome", new T.Mesh(cap, upper));
  scene.add("wall", new T.Mesh(dome.g, outer));
  const mucosa = scene.add("lining", new T.Mesh(lining.g, inner));
  const seams = lips.map((lip) => scene.add("wall", new T.Mesh(lip.g, edge)));
  const output = current(0xb66050, 0xffc454, 1.6, 0.46, true);
  const urethra: Point[] = [
    [0, -32.8, 0],
    [-0.1, -36.3, 1.7],
    [0.43, -41.44, 4.75],
    [1.51, -50.57, 6.82],
    [1.32, -58, 7.02],
  ];
  function newStem() {
    const duct = conduit(
      urethra,
      (t) => 3.04 + 4.61 * (1 - smooth(0.021, 0.392, t)) + 0.21 * cos(t * 8.52),
      58,
      28,
    );
    const c = new T.BufferAttribute(new Float32Array(duct.attributes.position.count * 3), 3);
    for (let i = 0; i < c.count; i++) {
      const u = duct.attributes.uv.getX(i),
        v = duct.attributes.uv.getY(i);
      const tone =
        0.86 + 0.105 * sin(u * 76 + 1.68 * cos(v * 4 * pi)) * (1 - u) + 0.08 * cos(20 * pi * v + 3 * u);
      c.setXYZ(i, tone, 0.91 * tone, 0.91 * tone);
    }
    duct.setAttribute("color", c);
    return duct;
  }
  const stem = scene.add("outlet", new T.Mesh(newStem(), output.paint));
  stem.visible = !neck;
  const inlet = [bladderInlet(scene, -1), bladderInlet(scene, 1)];
  const connections = new Set(inlet.flatMap((x) => x.paints));
  const walls = new Set([outer, upper, edge]);
  const corners = new Set<T.Material>([output.paint, ...inlet.flatMap((x) => x.openingPaints)]);
  function shape(amount: number, opening: number, activity: boolean) {
    bedPaint.opening.value = opening;
    const tension = (bedPaint.tension.value = sat(Math.cbrt(amount / 780)));
    cap.boundingSphere = null;
    const { radius, height, wall, fold, fluid } = fullness(amount);
    const a = opening * pi * 0.5;
    pulse.value.z = fluid;
    const insideHeight = height - wall * 1.67;
    water.visible = amount > 0.01 && (activity || opening > 0.006);
    for (const seam of seams) seam.visible = opening > 0.001;
    for (let i = 0; i <= dome.rows; i++) {
      const theta = (pi * i) / dome.rows,
        t = 0.5 - 0.5 * cos(theta);
      const width =
        sin(theta) * (0.778 + 0.228 * t + 0.112 * sin(pi * t) - 0.073 * (1 - tension) * cos(pi * 2 * t));
      const slack = (1 - tension) * width;
      const collar = neck ? 1 - smooth(0.0001, 0.031, t) : 0;
      const body = Math.hypot(radius * width, 6.2 * collar),
        inside = Math.hypot((radius - wall) * width, (neck?.radius ?? 0) * collar);
      const cap = base + t * height,
        bed = base + wall * 0.78 * (1 - collar) + insideHeight * t;
      for (let j = 0; j <= dome.columns; j++) {
        const v = j / dome.columns,
          angle = a + (pi * 2 - 2 * a) * v,
          k = i * (dome.columns + 1) + j;
        const sx = sin(angle),
          sz = cos(angle);
        const rippling =
          sin(18 * angle + 1.8 * sin(3.1 * theta + 4 * angle) + 0.56 * cos(5 * theta - 3 * angle)) +
          0.68 * cos(13 * theta + 3 * angle + sin(4 * theta - 5 * angle)) +
          0.37 * sin(26 * theta - 7 * angle);
        // The two inlet sites lie at the upper corners of the smoother
        // trigone. At its base the same longitudes converge at the neck.
        const { side, top, gap } = bladderFloor(theta / pi, angle);
        floorGap.setX(k, gap);
        const smoothFloor = (1 - smooth(1.08, 1.52, side)) * (1 - smooth(0.026, 0.095, top));
        const upperRidge = Math.exp(-((top / 0.019) ** 2)) * (1 - smooth(0.83, 1.12, side));
        const margin = Math.exp(-(((side - 0.97) / 0.1) ** 2)) * (1 - smooth(-0.037, 0, top));
        const relief = width * (1.53 * upperRidge + 0.91 * margin);
        const creases = width * fold * rippling * (1 - 0.95 * smoothFloor) * smooth(0.008, 0.09, t);
        const pleat = creases + relief;
        const ripple = sin(angle * 3 + theta * 0.86) + 0.46 * sin(4 * angle - 1.56 * theta);
        const shift = 1.9 * width * sin(theta + 1.06) + 2.32 * t * t;
        const rear = (2.05 + tension) * width * width * cos(2 * theta - 0.2) + t * t * 10.7;
        const irregular =
          0.051 * width * ripple * (1 - 0.38 * tension) -
          0.126 * slack * cos(2 * angle) +
          0.038 * width * cos(3 * angle + theta * 0.33);
        const r = body * (1 + irregular) + 0.24 * creases,
          innerRadius = inside * (1 + irregular) - pleat;
        dome.points.setXYZ(
          k,
          r * sx + shift,
          cap +
            0.33 * creases +
            width * width * (1.23 * cos(angle * 2 + theta) + 1.75 * sin(3 * angle - 2 * theta)),
          0.89 * r * sz + rear,
        );
        const band =
          1 +
          (0.074 + 0.24 * (neck?.squeeze ?? 0)) * cos(67 * t + 0.71 * rippling + 2 * angle) +
          0.041 * sin(30 * angle + 14 * theta);
        dome.color.setXYZ(k, band, 0.94 * band, 0.88 * band);
        lining.points.setXYZ(
          k,
          innerRadius * sx + shift,
          bed +
            0.39 * creases +
            0.69 * relief +
            width * width * (1.23 * cos(angle * 2 + theta) + 1.75 * sin(3 * angle - 2 * theta)),
          0.89 * innerRadius * sz + rear,
        );
        const c = 0.94 - 0.155 * rippling * (1 - 0.94 * smoothFloor) + 0.19 * relief;
        lining.color.setXYZ(k, c, c * (0.86 + 0.14 * smoothFloor), c * (0.81 + 0.22 * smoothFloor));
        // Apposed folds meet along a curved slit while storing urine.
        // Use the actual lining all the way to the closed outlet. The
        // separate voiding replay instead has an open, changing collar.
        if (!neck && opening === 0 && i < 11) {
          const a = i / 11;
          const weight = 1 - smooth(0.28, 1, a);
          const seam = 1 - smooth(0, 0.65, a);
          const fan =
            sin(7 * angle + 1.61 * cos(3 * angle) + 1.5 * a) +
            0.6 * cos(12 * angle + 2.3 * sin(2 * angle) - a);
          const rise = smooth(0, 0.27, a);
          const pad = 1.8 + 1.22 * sz * sz + 0.45 * sz + 0.43 * fan;
          const tone = 0.245 + 0.69 * rise + 0.12 * rise * fan;
          const p = lining.points;
          p.setXYZ(
            k,
            p.getX(k) + 2.83 * sx * seam,
            p.getY(k) + weight * (pad * rise - 0.94 * (1 - rise)),
            p.getZ(k) * (1 - 0.39 * seam) + 0.62 * seam * (sx * sx + 0.22 * sx - 0.4),
          );
          lining.color.setXYZ(
            k,
            c * (1 + weight * (tone - 1)),
            c * (0.88 + weight * (tone * rise - 0.88)),
            c * (0.83 + weight * (0.865 * tone * rise - 0.83)),
          );
        }
      }
      for (let n = 0; n < 2; n++) {
        const lip = lips[n],
          index = i * (dome.columns + 1) + n * dome.columns;
        for (let j = 0; j <= lip.columns; j++) {
          const k = i * (lip.columns + 1) + j,
            s = j / lip.columns;
          const wave = sin(s * pi * 9 + 0.4 * sin(4 * theta));
          lip.points.setXYZ(
            k,
            dome.points.getX(index) * (1 - s) + lining.points.getX(index) * s,
            dome.points.getY(index) * (1 - s) + lining.points.getY(index) * s,
            dome.points.getZ(index) * (1 - s) + lining.points.getZ(index) * s + 0.19 * sin(s * pi),
          );
          lip.color.setXYZ(
            k,
            0.89 + 0.09 * wave,
            s > 0.7 ? 0.92 : 0.64 + 0.21 * wave,
            s > 0.7 ? 0.94 : 0.67 + 0.14 * wave,
          );
        }
      }
      for (let j = 0; j <= section.columns; j++) {
        const s = (2 * j) / section.columns - 1,
          k = i * (section.columns + 1) + j;
        // The body collapses around its contents. Keep the cut film
        // attached to the folded wall, even at a low stored volume.
        const lo = i * (dome.columns + 1),
          hi = lo + dome.columns;
        const u = 0.5 - 0.5 * s;
        // Approximate depth from the cut towards the back wall. There is
        // no air pocket or horizontal waterline in this closed reservoir.
        const halfDepth = inside * Math.sqrt(Math.max(0, 1 - s * s));
        pathDepth.setX(k, halfDepth * (activity ? 1.64 : 0.89 * (1 + cos(a))));
        section.points.setXYZ(
          k,
          activity
            ? inside * 0.917 * s + 1.9 * width * sin(theta + 1.06) + 2.32 * t * t
            : lining.points.getX(lo) * (1 - u) + lining.points.getX(hi) * u,
          activity ? bed : lining.points.getY(lo) * (1 - u) + lining.points.getY(hi) * u,
          activity
            ? 0.74 * inside * Math.sqrt(Math.max(0, 1 - s * s)) + t * t * 10.7
            : lining.points.getZ(lo) * (1 - u) + lining.points.getZ(hi) * u + 2.12 * width * (1 - s * s),
        );
      }
    }
    floorGap.needsUpdate = pathDepth.needsUpdate = true;
    for (const g of [dome, lining, ...lips, section]) g.finish();
    // Place the mouth on the actual folded surface, on the same
    // part of the wall as the visible vessel turns through the cut.
    for (const tip of inlet) {
      const i = 21;
      const angle = pi - tip.side * 0.608;
      const f = ((angle - a) / (2 * pi - 2 * a)) * lining.columns;
      const k = i * (lining.columns + 1) + Math.floor(f),
        u = f - Math.floor(f);
      const p = lining.points;
      const x = (1 - u) * p.getX(k) + u * p.getX(k + 1);
      const y = (1 - u) * p.getY(k) + u * p.getY(k + 1);
      const z = (1 - u) * p.getZ(k) + u * p.getZ(k + 1);
      const lipX = x - tip.side * 0.48,
        lipY = y + 0.32;
      tip.join(lipX, lipY, z + 0.78);
      const offset = tip.side < 0 ? 0 : 2;
      mouths.value.setComponent(offset, lipX);
      mouths.value.setComponent(offset + 1, lipY);
    }
  }
  const placeObserver = seeBladder(scene.group);
  let active = false;
  let last = -1,
    cut = -1,
    wave = 0,
    at = -1,
    emptyTime = 0,
    preEmpty = 0;
  return {
    group: scene.group,
    dispose() {
      bedPaint.dispose();
      scene.dispose();
    },
    pick(ray) {
      const hits = ray.intersectObjects(
        scene.group.children.filter((m) => m.visible && m.name),
        false,
      );
      const first = hits[0],
        back = first?.object === water ? hits.find((h) => h.object !== water) : first;
      // Once the jet has separated it belongs to the stored liquid.
      if (back?.object.userData.dispersed) return "urine";
      if (back?.object === mucosa && back.uv) {
        if (!stem.visible && !neck) {
          if (back.uv.x <= 7.5 / lining.rows) return "outlet";
          if (back.uv.x > 44 / lining.rows) return "dome";
        }
        const a = cut * pi * 0.5;
        const angle = a + (pi * 2 - 2 * a) * back.uv.y;
        if (bladderFloor(back.uv.x, angle).gap <= 0) return "trigone";
      }
      if (first?.object === water) {
        if (back?.object.name.endsWith("-inlet") || back?.object.name === "outlet") return back.object.name;
        // Thin edges of the amber film lie over the exposed folds.
        const uv = first.uv;
        if (uv && Math.abs(uv.y - 0.5) > 0.29 && back?.object.name === "lining") return "lining";
      }
      return first?.object.name;
    },
    update(f, dt, _, selection, opening, elapsed, _late, study) {
      const seat = study?.bladderSeat;
      if (seat) opening = 0;
      // Inside, the inlet is the only visible end of the tube. The wall
      // behind a selection can fade without exposing the upstream shaft.
      for (const side of inlet) for (const part of side.outside) part.visible = !seat;
      stem.visible = !seat && !neck;
      const activity =
        !seat && (study?.bladderView === "activity" || (selection === "urine" && opening === 0));
      const floor = selection === "trigone";
      bedPaint.region.value = floor
        ? 1
        : seat && selection === "outlet"
          ? 2
          : seat && selection === "dome"
            ? 3
            : 0;
      scene.focus(
        selection,
        floor || (seat && selection === "urine")
          ? corners
          : selection === "ureters"
            ? connections
            : selection === "wall"
              ? walls
              : undefined,
      );
      for (const m of [outer, upper, inner]) {
        const solid =
          !selection ||
          selection === (m === upper ? "dome" : m === inner ? "lining" : "wall") ||
          (selection === "wall" && m === upper);
        const ghost = activity && !selection;
        const transparent = !solid || ghost;
        if (m.transparent !== transparent) m.needsUpdate = true;
        m.transparent = transparent;
        m.depthWrite = !transparent;
        m.opacity = ghost ? (m === inner ? 0.065 : 0.27) : solid ? 1 : seat && m === inner ? 0.62 : 0.117;
      }
      liquid.opacity =
        selection && selection !== "urine" ? 0.078 : selection === "urine" || activity ? 0.96 : 0.86;
      const state = waterState(f);
      // Animate only the one-off change to empty at the current instant.
      // Scrubbing to any other frame samples its exact stored amount.
      if (at !== f.time || dt === 0 || state.stored > 0) emptyTime = 0;
      else if (last > 0 && emptyTime === 0 && f.voided > 0) {
        preEmpty = last;
        emptyTime = 1;
      }
      at = f.time;
      emptyTime = Math.max(0, emptyTime - dt * 0.92);
      const amount = emptyTime ? preEmpty * smooth(0, 1, emptyTime) : state.stored;
      if (neck) {
        upper.emissive.setRGB(0.14, 0.028, 0.013).multiplyScalar(neck.squeeze);
        outer.emissive.setRGB(0.14, 0.028, 0.013).multiplyScalar(neck.squeeze);
        edge.emissive.setRGB(0.28, 0.04, 0.012).multiplyScalar(neck.squeeze);
      }
      if (neck || last !== amount || opening !== cut || activity !== active) {
        active = activity;
        shape(amount, opening, activity);
        last = amount;
        cut = opening;
      }
      const { radius, height, wall } = fullness(amount);
      placeObserver(
        seat,
        inlet[0].mouth,
        inlet[1].mouth,
        base + wall * 0.78,
        height - wall * 1.67,
        radius - wall,
      );
      output.update(dt, emptyTime > 0 ? 1 : 0, 4);
      const speed = state.outflow;
      wave = elapsed === undefined ? (wave + dt * speed * 0.82) % 1 : inletPhase(elapsed);
      pulse.value.x = wave;
      pulse.value.y = amount > 6 && (activity || opening > 0.15) ? sat(speed * 3) : 0;
      for (const tip of inlet) tip.update(dt, wave, speed, amount, seat || activity ? 1 : opening);
    },
  };
}

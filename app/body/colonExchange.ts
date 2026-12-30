import * as T from "three";
import { uptakeSection } from "./colonUptake";
import { diorama, sheet, tissue, noise, sin, cos, pi, sat, smooth, type InteriorScene } from "./tissue";
import { scatter, smallBall, spot, type Section } from "./cells";
import { gobletDetail } from "./gobletDetail";
import { mucusPatch } from "./gobletRelease";
import { gobletNumber } from "./colonStudy";
import { cryptField, ridge } from "./colonCrypts";
import { capillaries, betweenCrypts, loopRadius } from "./colonPerfusion";

function uptakeFront(d: Section) {
  const phase = { value: 0 },
    strength = { value: 0 },
    tracing = { value: 0 };
  const done = new Set<T.MeshStandardMaterial>();
  d.group.traverse((node) => {
    if (!(node instanceof T.Mesh) || !["cells", "goblet", "blood", "mucus", "water"].includes(node.name))
      return;
    const paint = node.material;
    if (!(paint instanceof T.MeshStandardMaterial) || done.has(paint)) return;
    // Keep erythrocytes red as the water cue enters the plasma.
    const lumen = node.name === "blood";
    if (lumen && !paint.transparent) return;
    done.add(paint);
    const prepare = paint.onBeforeCompile.bind(paint),
      id = paint.customProgramCacheKey();
    paint.customProgramCacheKey = () => id + (lumen ? "-colon-plasma" : "-colonic-fronts");
    paint.onBeforeCompile = (shader, renderer) => {
      prepare(shader, renderer);
      shader.uniforms.stepAt = phase;
      shader.uniforms.uptake = strength;
      shader.uniforms.tracing = tracing;
      shader.vertexShader =
        "varying vec3 transferAt;\n" +
        shader.vertexShader.replace(
          "#include <project_vertex>",
          `
       vec4 qLocal=vec4(transformed,1.);
       #ifdef USE_INSTANCING
         qLocal=instanceMatrix*qLocal;
       #endif
       transferAt=qLocal.xyz;
       #include <project_vertex>
     `,
        );
      shader.fragmentShader =
        "varying vec3 transferAt;uniform float stepAt;uniform float uptake;uniform float tracing;\n" +
        shader.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
       {vec3 q=transferAt;
       float dx=abs(q.x)-26.;
       float u=fract(stepAt+step(0.,q.x)*.5+.014*sin(q.z*.86+q.x*.27));
       float cover=uptake*exp(-dx*dx*.020)*smoothstep(3.,8.,q.y);
       float salt=cover*exp(-pow(abs(q.y-(27.-u*25.))*.51,2.))*smoothstep(.0,.09,u);
       float blue=cover*exp(-pow(abs(q.y-(34.-u*29.5))*.36,2.))*smoothstep(.02,.25,u)*(1.-smoothstep(.92,1.,u));
       outgoingLight=mix(outgoingLight,outgoingLight*.75+vec3(.89,.48,.05),.81*salt);
       ${
         lumen
           ? `
       float drift=smoothstep(.75,.97,u);
       float lengthwise=dx-4.5*drift;
       blue=uptake*exp(-lengthwise*lengthwise*.056)*smoothstep(3.,7.,q.y)*smoothstep(.68,.83,u)*(1.-smoothstep(.92,1.,u));
       diffuseColor.a*=1.+blue;
       `
           : ""
       }
       if(tracing!=0.) {
         float level=tracing>0.?blue:salt;
         float emphasis=level*smoothstep(-6.,-.5,q.z);
         diffuseColor.a=max(diffuseColor.a,.96*sqrt(emphasis));
         outgoingLight=mix(outgoingLight,tracing>0.?vec3(.025,.75,1.2):vec3(1.,.59,.08),emphasis);
       }
       outgoingLight=mix(outgoingLight,outgoingLight*.33+vec3(.013,.62,1.),blue);
       }
       #include <opaque_fragment>
     `,
        );
    };
  });
  return (t: number, rate: number, target: string) => {
    phase.value = t * 0.227 + 0.18;
    strength.value = rate;
    tracing.value = target === "water" ? 1 : target === "salt" ? -1 : 0;
  };
}
function stroma(d: Section) {
  const bed = sheet(120, 42);
  const cutPaint = tissue(0x85424a, "muscle", 0.31, 1.5, 0.25);
  const core = d.add("support", new T.Mesh(bed.g, cutPaint));
  const fibres = scatter(
    d,
    "support",
    new T.CapsuleGeometry(0.6, 1.3, 2, 6),
    tissue(0x8d5254, "vessel", 0.46),
    900,
  );
  function skin(x: number, y: number) {
    return 1.3 * sin(x * 0.16 + y * 0.21) + 0.34 * cos(x * 0.47 - y * 0.14) + 0.42 * sin(y * 0.62 + x * 0.4);
  }
  for (let i = 0, k = 0; i <= bed.rows; i++)
    for (let j = 0; j <= bed.columns; j++, k++) {
      const x = (i / bed.rows - 0.5) * 168,
        y = ridge(x, 0) - 10.5 - (76 * j) / bed.columns;
      const z = skin(x, y);
      const band = 0.73 + 0.13 * sin(0.38 * x + 0.24 * y + z * 0.6) + 0.18 * noise(k);
      bed.points.setXYZ(k, x, y, z);
      bed.color.setXYZ(k, band, band * 0.78, band * 0.73);
    }
  bed.finish();
  for (let j = 0; j < 780; j++) {
    const x = -76 + 152 * noise(j + 1),
      y = 11 - 57 * noise(j * 7 + 5);
    fibres.put(x, y, skin(x, y) + 0.2, 0.48 + noise(j * 3), 1.85, 0.72, sin(x + 0.65 * y));
  }
  fibres.end();
  const rim = sheet(2 * (bed.rows + bed.columns), 14);
  const back = sheet(bed.rows, bed.columns);
  d.add("support", new T.Mesh(rim.g, cutPaint));
  d.add("support", new T.Mesh(back.g, cutPaint));
  const boundary: number[] = [];
  const stride = bed.columns + 1;
  for (let i = 0; i < bed.rows; i++) boundary.push(i * stride);
  for (let j = 0; j < bed.columns; j++) boundary.push(bed.rows * stride + j);
  for (let i = bed.rows; i > 0; i--) boundary.push(i * stride + bed.columns);
  for (let j = bed.columns; j >= 0; j--) boundary.push(j);
  for (let i = 0; i < bed.points.count; i++) {
    back.points.setXYZ(i, bed.points.getX(i), bed.points.getY(i), -33 + bed.points.getZ(i) * 0.5);
    back.color.setXYZ(i, 0.59, 0.52, 0.54);
  }
  back.finish();
  let previous = -1;
  return (opening: number) => {
    if (opening === previous) return;
    previous = opening;
    // The stroma recedes slightly farther than the cellular cut to
    // expose the capillary loops and the deep end of each crypt.
    core.position.z = fibres.mesh.position.z = 34 - 52 * opening;
    for (let i = 0; i < bed.points.count; i++) {
      const x = bed.points.getX(i),
        y = bed.points.getY(i);
      const seal = Math.max(smooth(66, 84, Math.abs(x)), smooth(37, 63, -y));
      bed.points.setZ(i, skin(x, y) + opening * seal * 17);
    }
    bed.finish();
    for (let i = 0, k = 0; i < boundary.length; i++) {
      const at = boundary[i],
        x = bed.points.getX(at),
        y = bed.points.getY(at);
      const start = back.points.getZ(at),
        end = bed.points.getZ(at) + core.position.z;
      for (let j = 0; j <= rim.columns; j++, k++) {
        const u = j / rim.columns;
        rim.points.setXYZ(k, x, y, start + (end - start) * u);
        const light = 0.74 + 0.07 * sin(12 * u + 0.36 * x - 0.22 * y);
        rim.color.setXYZ(k, light, light * 0.85, light * 0.83);
      }
    }
    rim.finish();
  };
}

function veil(d: Section, openings: T.Vector3[]) {
  const gel = sheet(85, 32),
    paint = tissue(0x82d4c4, "fluid", 0.26, 2, 0.075);
  paint.transparent = true;
  paint.depthWrite = false;
  paint.opacity = 0.4;
  const mucus = d.add("mucus", new T.Mesh(gel.g, paint));
  mucus.renderOrder = 3;
  function face(id: string, paint: T.MeshStandardMaterial, zOffset: number) {
    const cut = sheet(2 * (84 + 34), 6),
      mesh = d.add(id, new T.Mesh(cut.g, paint));
    mesh.renderOrder = id === "water" ? 4 : 3;
    return (t: number, z: number, amount: number) => {
      mesh.visible = id !== "water" || amount > 0;
      if (!mesh.visible) return;
      for (let i = 0, k = 0; i <= cut.rows; i++) {
        const row = i < 84 ? i : i < 118 ? 84 : i < 202 ? 202 - i : 0;
        const col = i < 84 ? 34 : i < 118 ? 118 - i : i < 202 ? 0 : i - 202;
        const x = (row / 84 - 0.5) * 157,
          at = -35 + ((z + 35) * col) / 34;
        const top = id === "water" ? ripple : gel;
        const sample = (layer: typeof gel) =>
          layer.points.getY(
            Math.round((row * layer.rows) / 84) * (layer.columns + 1) +
              Math.round((col * layer.columns) / 34),
          );
        const upper = sample(top);
        const lower = id === "water" ? sample(gel) : ridge(x, at) - 1.85;
        for (let j = 0; j <= cut.columns; j++, k++) {
          const u = j / cut.columns;
          cut.points.setXYZ(
            k,
            x,
            lower + (upper - lower) * u,
            at + zOffset + 0.29 * sin(pi * u) * cos(0.4 * x + t),
          );
        }
      }
      cut.finish();
    };
  }
  const gelFront = face("mucus", paint, 0.1);
  const mucin = scatter(d, "goblet", smallBall(), spot(0xc0f6dc, 0.19), 960);
  const ripple = sheet(84, 34),
    blue = tissue(0x5fc6d5, "fluid", 0.09, 1.5, 0.05);
  blue.depthWrite = false;
  blue.transparent = true;
  blue.opacity = 0.44;
  const waterFront = face("water", blue, 0);
  const film = d.add("water", new T.Mesh(ripple.g, blue));
  film.renderOrder = 4;
  return (t: number, z: number, amount: number) => {
    film.visible = amount > 0;
    for (const layer of [gel, ripple]) {
      if (layer === ripple && !film.visible) continue;
      for (let i = 0, k = 0; i <= layer.rows; i++)
        for (let j = 0; j <= layer.columns; j++, k++) {
          const x = (i / layer.rows - 0.5) * 157,
            q = -35 + ((35 + z) * j) / layer.columns;
          const wave = 0.82 * sin(x * 0.24 + q * 0.18 - t) + 0.42 * cos(0.35 * q - 0.21 * x + t * 1.8);
          const y =
            layer === gel
              ? 29 + 0.34 * wave + 0.31 * sin(0.18 * x + t * 0.52)
              : 30.5 + 6 * amount + wave + 0.61 * sin(0.13 * x - 0.2 * q + t);
          layer.points.setXYZ(k, x, y, q);
        }
      layer.finish();
    }
    gelFront(t, z, amount);
    waterFront(t, z, amount);
    for (const [i, p] of openings.entries()) {
      if (p.z > z || i % 2) continue;
      const u = (noise(i + 51) + t * 0.24) % 1;
      for (let j = 0; j < 4; j++) {
        const a = j * 2.4;
        const r = (0.45 + 0.3 * noise(i + 3 * j)) * sin(pi * u);
        mucin.put(
          p.x + u * (cos(a) * 1.4 + 0.7 * sin(t)),
          p.y + u * (29 - p.y + noise(i + j)),
          p.z + sin(a) * 1.2 * u,
          r * 1.16,
          r,
          r,
        );
      }
    }
    mucin.end();
  };
}

// The coloured fronts expose a sequence that is invisible at this
// scale. Salt absorption precedes the water cue. Both use the sample
// uptake as an activity signal, never as a rate for one cell.
export function colonExchangeScene(): InteriorScene {
  const d = diorama();
  const bed = stroma(d);
  const field = cryptField(d);
  const blood = capillaries(d);
  const film = veil(d, field.openings);
  const salt = scatter(d, "salt", new T.IcosahedronGeometry(1, 1), spot(0xffcf60, 0.55), 200);
  const frontCue = uptakeFront(d);
  const surface = uptakeSection(d);
  const walls = d.group.children.filter(
    (m) => m.name === "blood" && m instanceof T.Mesh && m.material.transparent,
  );
  const held = d.group.children.filter((m) => m.name === "held-cup");
  const release = mucusPatch(d);
  const overview = d.group.children.slice();
  let lens: ReturnType<typeof gobletDetail> | undefined,
    enlarged = 0;
  let saved: boolean[] = [];
  function close() {
    if (!lens) return;
    d.group.remove(lens.group);
    lens.dispose();
    lens = undefined;
    enlarged = 0;
    overview.forEach((m, i) => (m.visible = saved[i]));
  }
  let single = false,
    selected: number | undefined;
  return {
    ...d,
    dispose() {
      lens?.dispose();
      d.dispose();
    },
    pick(ray) {
      if (lens) return lens.pick(ray);
      // Ignore the portions of cell instances removed by the gland
      // slider. Their actual section faces are pickable meshes.
      const hits = d
        .hits(ray)
        .filter(
          (h) =>
            !(h.object as T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>).material.clippingPlanes?.some(
              (p) => p.distanceToPoint(h.point) < -1e-5,
            ),
        );
      const front = hits[0];
      if (front?.object.name === "held-cup" && selected) return "cup-" + selected;
      const cup = front?.object.userData.cupAt?.(front);
      if (cup) return "cup-" + cup;
      if (!front || !single || !walls.includes(front.object)) return front?.object.name;
      // The plasma can be seen through a translucent capillary wall.
      // Keep occlusion by the lip, blood cells and surrounding tissue.
      const inner = hits.find((h) => !walls.includes(h.object));
      return inner?.object.name === "water" && inner.distance - front.distance < 2 * loopRadius
        ? "water"
        : "blood";
    },
    update(_frame, _dt, _breath, target, opening, t = 0, _delay, study) {
      const f = study?.colon;
      if (!f) return;
      if (lens && study.mucusStep !== enlarged) close();
      if (study.mucusStep) {
        if (!lens) {
          enlarged = study.mucusStep;
          saved = overview.map((m) => m.visible);
          overview.forEach((m) => (m.visible = false));
          lens = gobletDetail(field.locations[enlarged - 1], enlarged);
          d.group.add(lens.group);
        }
        lens.update(t, target);
        return;
      }
      // In the enlargement the slider scrubs the right loop in this same section.
      // Keep blood motion independent so stopping sample uptake never stops perfusion.
      const section = study.waterStep ? 1 : opening;
      const z = 35.5 - 35.45 * section;
      const uptake = Math.sqrt(sat(f.uptake / 16));
      bed(section);
      selected = gobletNumber(target);
      field.cut(z, selected);
      blood(t);
      film(t, z, uptake);
      // In the enlarged cut the two visible paths replace the broad
      // colour cue. The meal still controls whether there is any uptake.
      single = !!study.waterStep && uptake > 0;
      const hasIons = surface(opening, single ? uptake : 0);
      frontCue(t, single ? 0 : uptake, target);
      if (uptake && !single) {
        for (const [i, x] of betweenCrypts.entries()) {
          const u = (t * 0.227 + 0.18 + i * 0.5) % 1;

          const front = Math.max(0, z - 2.8);
          for (let j = -2; j <= 2; j++) {
            const progress = (u + 0.05 * sin(j * 4 + i) + 1) % 1;
            const a = x + 3.1 * j;
            const ion = sat((progress + 0.015) / 0.62);
            const r = Math.sqrt(uptake) * sin(pi * ion);
            if (r > 0.001) {
              const where = 26.9 + (11.6 - 26.9) * ion;
              salt.put(a, where, front + 2.65, r * 0.94, r * 0.96, r * 0.85);
              salt.put(a + 0.76, where + 0.92, front + 2.84, r * 0.54);
            }
          }
        }
      }
      salt.end();
      const absent = target === "salt" ? (single ? !hasIons : !uptake) : target === "water" && !uptake;
      const active = selected && held.some((m) => m.visible) ? field.locations[selected - 1] : undefined;
      d.focus(selected ? (active ? "held-cup" : "") : absent ? "" : target);
      release(active && active.apex.z < z + 1.1 ? active : undefined, (0.46 + t / 6.4) % 1);
    },
  };
}

import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { diorama, tissue, v3, noise, smooth, sheet, pi, type InteriorScene } from "./tissue";
import { disc, scatter, type Section } from "./cells";
import { chamberCasts } from "./pump";
import { moveCast } from "../pulse/chambers";
import { leafletGroup } from "../pulse/valveParts";
import { semilunar } from "./semilunar";
import { arteryWalls } from "./arteryWalls";
import { station, archLength, ports, daughter } from "./archPath";
import { positionInArch } from "./insideArch";
import { coronaryEye, rootLook } from "./coronaryPaths";
import { rootFlow } from "./coronaryTiming";
import { outflowAt } from "./arterialCycle";

type Outflow = ReturnType<typeof outflowAt>;
// A cut through the blood column. The visible streaks follow the
// integrated outflow upstream and the arterial discharge downstream.
function stream(d: Section) {
  const rows = 202,
    m = 26;
  const field = sheet(rows, m),
    sweep = { value: new T.Vector2() };
  const paint = tissue(0x990c16, "fluid", 0.32, 0.65, 0.055);
  const before = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "aortic-current";
  paint.onBeforeCompile = (shader, renderer) => {
    before.call(paint, shader, renderer);
    shader.uniforms.arterial = sweep;
    shader.fragmentShader =
      "uniform vec2 arterial;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    float s=surfaceUV.x;
    float f=mix(arterial.x,arterial.y,smoothstep(.1,.85,s));
    float turn=(s*4.-f)*6.283185;
    float lane=surfaceUV.y+.06*sin(s*19.)+.035*sin(2.*turn+s*15.);
    float wave=sin(turn+lane*26.)+cos(turn*3.-lane*42.);
    float stream=tissueField(vec3(lane*4., cos(turn)*.6,sin(turn)*.65));
    diffuseColor.rgb*=.74+.23*wave+.69*stream;
    diffuseColor.rgb+=vec3(.16,.018,.009)*smoothstep(.72,.95,stream);
    #include <roughnessmap_fragment>`,
      );
  };
  const slice = d.add("blood", new T.Mesh(field.g, paint));
  const locs = Array.from({ length: rows + 1 }, (_, i) => station((archLength * i) / rows));
  const discs = scatter(d, "blood", disc(12), tissue(0xf03830, "vessel", 0.28, 1.52, 0.09), 380);
  const branches = ports.map((p) => {
    const section = daughter(p);
    const { frames } = section;
    const panel = sheet(frames.length - 1, 12);
    const opened = d.add(p.id, new T.Mesh(panel.g, tissue(0x950821, "fluid", 0.28, 1.3)));
    const a = station(p.s - 14),
      b = station(p.s - 5);
    const feeder = new T.CatmullRomCurve3([
      a.c.clone().addScaledVector(a.out, 2.4),
      b.c.clone().addScaledVector(b.out, 4.8),
      section.mouth,
      ...p.points,
    ]);
    return { p, ...section, panel, opened, feeder };
  });
  const fade = (a: number) => smooth(0, 0.035, a) * smooth(1, 0.965, a);
  return ({ valve, beds, stretch, aperture }: Outflow, eye?: T.Vector3, root?: string) => {
    slice.visible = !eye;
    sweep.value.set(valve.progress, beds.progress);
    if (!eye)
      for (let i = 0; i <= rows; i++) {
        const a = locs[i],
          r = a.r + stretch * a.spread;
        const size = smooth(14, 34, i);
        const arc = i / rows,
          move = T.MathUtils.lerp(valve.progress, beds.progress, smooth(0.1, 0.85, arc));
        for (let j = 0; j <= m; j++) {
          const t = (j / m) * 2 - 1;
          const stripe = Math.sin(
            30 * t + 3 * Math.sin(arc * 21) + 4 * Math.cos((arc * 4 - move) * 2 * pi) + arc * 64,
          );
          const q = a.c
            .clone()
            .addScaledVector(a.front, r * (-0.85 + 0.94 * size - 0.24 * t * t + 0.02 * stripe))
            .addScaledVector(a.out, t * r * (0.44 + 0.54 * size));
          field.points.setXYZ(i * (m + 1) + j, q.x, q.y, q.z);
        }
      }
    if (!eye) field.finish();
    // Each lane repeats one beat later. Only the measured valve
    // integral can move an enlarged cell through the valve plane.
    for (let lane = 1; lane <= 62; lane++) {
      const t = noise(lane * 13.9),
        l = noise(lane * 19.7) * 1.58 - 0.79;
      for (let j = -1; j < 4; j++) {
        const u = (j + t) / 4;
        let x = u;
        for (let it = 0; it < 4; it++)
          x = u + T.MathUtils.lerp(valve.progress, beds.progress, smooth(0.14, 0.91, x)) * 0.25;
        if (x <= 0 || x >= 1) continue;
        const loc = station(archLength * x),
          r = loc.r + loc.spread * stretch;
        const side = l + 0.078 * Math.sin(x * 27 + lane);
        const a = loc.c
          .clone()
          .addScaledVector(
            loc.front,
            r *
              (0.2 +
                0.15 * noise(lane * 73) -
                0.22 * side * side -
                0.35 * (1 - smooth(0.06, 0.13, x)) * Math.sin(lane * 15)),
          )
          .addScaledVector(loc.out, side * r * (0.43 + 0.57 * smooth(0.08, 0.22, x)));
        if (eye) {
          const y = side * 0.92;
          a.copy(loc.c)
            .addScaledVector(loc.front, (noise(lane * 36.55) * 1.44 - 0.72) * r * Math.sqrt(1 - y * y))
            .addScaledVector(loc.out, y * r);
        }
        const s = archLength * x;
        const clear = smooth(1, 4, s) * (1 - smooth(17, 24, s));
        const gate = 1 - clear * (1 - smooth(0.19, 0.72, aperture));
        const scale =
          (0.64 + 0.78 * noise(lane * 4.9)) *
          fade(x) *
          (0.69 + 0.31 * smooth(0.09, 0.2, x)) *
          gate *
          (eye ? 0.68 * smooth(3, 9, eye.distanceTo(a)) : 1);
        if (scale < 0.04 || (root && (root !== "coronary-root" || lane % 3 !== 0 || eye!.distanceTo(a) < 12)))
          continue;
        const angle = x * 17 + lane * 3;
        discs.put(a.x, a.y, a.z, scale, scale, scale, angle, 0.64 + angle * 0.46, angle * 0.18);
      }
    }
    for (const { frames, p, panel, f, opened, feeder } of branches) {
      opened.visible = !eye;
      if (!eye)
        for (let i = 0; i < frames.length; i++) {
          const a = frames[i],
            size = p.r * (1 + 0.075 * stretch);
          for (let j = 0; j <= 12; j++) {
            const x = j / 6 - 1;
            const pt = a.c
              .clone()
              .addScaledVector(a.front, (0.045 + 0.12 * (1 - x * x)) * size)
              .addScaledVector(a.along, x * size * 0.99)
              .addScaledVector(f.out, f.spread * stretch * (1 - smooth(0, 0.74, a.u)));
            panel.points.setXYZ(i * 13 + j, pt.x, pt.y, pt.z);
          }
        }
      if (!eye) panel.finish();
      for (let i = 0; i < 20; i++) {
        const x = ((i % 10) + noise((i % 10) + 47)) * 0.05 + (i >= 10 ? 0.5 : 0);
        const t = (x + beds.progress * 0.5) % 1;
        const index = t * (frames.length - 1),
          a = frames[Math.floor(index)];
        const angle = (i % 10) * 3.45;
        const q = a.c
          .clone()
          .lerp(frames[Math.ceil(index)].c, index % 1)
          .addScaledVector(a.front, p.r * (0.31 + 0.18 * Math.sin(angle)))
          .addScaledVector(a.along, p.r * Math.cos(angle) * 0.6);
        if (eye)
          q.copy(feeder.getPointAt(t))
            .addScaledVector(a.front, p.r * 0.5 * Math.sin(angle))
            .addScaledVector(a.along, p.r * 0.34 * Math.cos(angle));
        const w = 0.83 * fade(t) * (eye ? 0.78 * smooth(2.8, 7, eye.distanceTo(q)) : 1);
        if (w < 0.04) continue;
        discs.put(q.x, q.y, q.z, w, w, w, angle, t * 8, angle - 0.52);
      }
    }
    discs.end();
  };
}

export function aorticArch(body?: BodyMeshes): InteriorScene {
  if (!body) throw Error("Missing ventricular atlas");
  const d = diorama(),
    wall = arteryWalls(d),
    leaf = semilunar(d, "aortic"),
    blood = stream(d),
    heartSupply = rootFlow(d);
  const glow = new T.PointLight(0xffefdb, 135, 53, 1.57);
  glow.position.copy(coronaryEye.eye);
  d.group.add(glow);
  const base = new T.Group();
  base.position.set(-20, -1332, -22);
  d.group.add(base);
  const { grain, chambers } = chamberCasts(body.structures, base, ["lv"]);
  const lv = chambers.get("lv")!;
  // Keep the neck of the ventricular blood space seated against the
  // fixed root during contraction. The chamber and the wall retain
  // their own pressure and volume signals.
  const positions = lv.geometry.getAttribute("position");
  const initial = positions.clone();
  const cuff: { index: number; w: number }[] = [];
  lv.updateMatrix();
  const rest = lv.matrix.clone(),
    inv = new T.Matrix4(),
    q = v3();
  for (let i = 0; i < positions.count; i++) {
    q.fromBufferAttribute(initial, i).applyMatrix4(rest);
    const w = 1 - smooth(19, 42, q.length());
    if (w > 0) cuff.push({ index: i, w });
  }
  function seal() {
    lv.updateMatrix();
    inv.copy(lv.matrix).invert().multiply(rest);
    for (const { index: i, w } of cuff) {
      q.fromBufferAttribute(initial, i).applyMatrix4(inv);
      const theta = lv.material.uniforms.turn.value * q.z,
        c = Math.cos(theta),
        s = Math.sin(theta);
      q.set(q.x * c - q.y * s, q.x * s + q.y * c, q.z);
      positions.setXYZ(
        i,
        T.MathUtils.lerp(initial.getX(i), q.x, w),
        T.MathUtils.lerp(initial.getY(i), q.y, w),
        T.MathUtils.lerp(initial.getZ(i), q.z, w),
      );
    }
    positions.needsUpdate = true;
  }
  const lighting = d.group.children
    .filter((o): o is T.Light => o instanceof T.Light && o !== glow)
    .map((l) => [l, l.intensity] as const);
  lv.material.transparent = true;
  lv.material.depthWrite = false;
  const context = d.group.children.filter(
    (o): o is T.Mesh<T.BufferGeometry, T.Material> =>
      o instanceof T.Mesh && (leafletGroup(o.name) === "aortic" || o.name === "ascending"),
  );
  const cusps = context.filter((o) => leafletGroup(o.name) === "aortic");
  const shared = new Set(cusps.map((o) => o.material));
  let lookBack = false;
  const place = positionInArch(d.group);
  return {
    group: d.group,
    pick(ray) {
      if (lookBack) return ray.intersectObjects(cusps, false)[0]?.object.name ?? "lv";
      const part = d.pick(ray);
      if (part && leafletGroup(part) === "aortic") return "aortic";
      return part ?? (ray.intersectObject(lv, false).length ? "lv" : undefined);
    },
    update(f, time, breath, target, opening, phase = 0.28, _late, study) {
      const c = study?.pulse;
      d.group.visible = !!c;
      if (!c) return;
      const flow = outflowAt(c, phase);
      for (const [light, normal] of lighting)
        if (study?.archPosition === undefined) light.intensity = normal * (study?.aboveCusps ? 0.41 : 1);
      const within = place.set(study?.archPosition, target, flow.stretch);
      const eye = rootLook(study?.aboveCusps ?? "")?.eye ?? within;
      if (eye && study?.aboveCusps) {
        glow.position.copy(eye);
        glow.intensity = study.aboveCusps === "coronary-root" ? 135 : 32;
      }
      glow.visible = !!study?.aboveCusps;
      heartSupply(c, phase, flow.stretch);
      wall(eye ? 0 : opening, flow.stretch);
      blood(flow, eye, study?.aboveCusps);
      lookBack = study?.aboveCusps === "aortic-root";
      leaf(flow.aperture, target);
      // Keep the blood cast for the exterior and its hit area. From
      // the coronary openings it would cover the chamber behind the valve.
      lv.visible = !study?.aboveCusps;
      moveCast(lv, "lv", c, phase, target === "lv");
      seal();
      lv.material.uniforms.alpha.value = target === "lv" ? 1 : target ? 0.14 : 0.79;

      d.focus(target, target === "aortic" ? shared : undefined);
      if (target === "left-main" || target === "right-coronary") {
        // Looking into a neck needs the inner lining. Otherwise the far
        // side of the same vessel projects through the wall as a cap.
        for (const o of context) {
          const solid =
            o.name === "ascending" &&
            ((target === "left-main" && study?.aboveCusps === "left-mouth") ||
              (target === "right-coronary" && study?.aboveCusps === "right-mouth"));
          o.material.opacity = solid ? 1 : study?.aboveCusps ? 0.36 : 0.135;
          o.material.depthWrite = solid;
          if (o.material.transparent === solid) {
            o.material.transparent = !solid;
            o.material.needsUpdate = true;
          }
        }
      }
    },
    dispose() {
      place.dispose();
      d.dispose();
      lv.geometry.dispose();
      lv.material.dispose();
      grain.dispose();
    },
  };
}

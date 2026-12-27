import * as T from "three";
import { smooth, cos, sin, pi, sheet, tissue, v3, noise } from "./tissue";
import type { Section } from "./cells";
import { cutSites, releaseAt, cutPit } from "./gastricPits";
import type { gastricState } from "./gastric";

type Grid = ReturnType<typeof sheet>;

// Use the same triangle as the lining. Parameter t follows the long axis
// of the stomach, with twelve rows per section of the reference contour.
function trace(wall: Grid) {
  const p = wall.points,
    normal = wall.g.getAttribute("normal");
  const step = wall.columns + 1;
  const scratch = v3(),
    inward = v3();
  return (t: number, a: number, opening: number, lift: number, out: T.Vector3) => {
    const y = 12 * t - 23,
      x = ((a + opening) * wall.columns) / (pi + 2 * opening);
    const i = Math.floor(y),
      j = Math.floor(x),
      k = i * step + j;
    const h = y - i,
      v = x - j;
    const other = k + (h > v ? step : 1);
    const base = 1 - Math.max(h, v),
      middle = Math.abs(h - v),
      top = Math.min(h, v);
    out
      .fromBufferAttribute(p, k)
      .multiplyScalar(base)
      .addScaledVector(scratch.fromBufferAttribute(p, other), middle)
      .addScaledVector(scratch.fromBufferAttribute(p, k + step + 1), top);
    inward
      .fromBufferAttribute(normal, k)
      .multiplyScalar(-base)
      .addScaledVector(scratch.fromBufferAttribute(normal, other), -middle)
      .addScaledVector(scratch.fromBufferAttribute(normal, k + step + 1), -top)
      .normalize();
    return out.addScaledVector(inward, lift);
  };
}

// The liquid swells over the opening just before the wet trail extends.
// The dome and the lining share a normal. Only the upper half protrudes.
function atMouth(scene: Section, count: number) {
  const cap = new T.SphereGeometry(1, 28, 14, 0, 2 * pi, 0, pi / 2);
  cap.rotateX(pi / 2);
  const wet = tissue(0xffdfab, "fluid", 0.084, 0.78, 0.012);
  wet.transparent = true;
  wet.depthWrite = false;
  wet.opacity = 0.91;
  const mount = wet.onBeforeCompile;
  wet.customProgramCacheKey = () => "gastric-meniscus";
  wet.onBeforeCompile = function (shader, renderer) {
    mount.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec3 eye=normalize(vViewPosition);
      vec3 gloss=reflect(-eye,normal);
      float fresnel=pow(1.-clamp(dot(eye,normal),0.,1.),2.4);
      float soft=pow(max(0.,dot(gloss,normalize(vec3(-.2,.57,.9)))),12.);
      float sharp=pow(max(0.,dot(gloss,normalize(vec3(.45,.43,.77)))),70.);
      outgoingLight=outgoingLight*(.35+.22*medium)+vec3(1.,.96,.81)*(.91*fresnel+1.7*soft+3.3*sharp+.28);
      diffuseColor.a*= (.44+.32*fresnel+.3*soft+.5*sharp)*smoothstep(.0,.21,posLocal.z);
      #include <opaque_fragment>
    `,
    );
  };
  const bead = scene.add("juice", new T.InstancedMesh(cap, wet, count));
  bead.userData.mouth = true;
  bead.userData.meniscus = true;
  bead.renderOrder = 3;
  return bead;
}

// Slow, enlarged rivulets make secretion visible. The glints mark
// gastric juice as a whole. They do not encode pH or secretion rate.
export function gastricFilm(scene: Section, wall: Grid, tracks: T.Vector4[]) {
  const follow = trace(wall);
  const paint = tissue(0xffdea0, "fluid", 0.11, 1.2, 0.017);
  paint.transparent = true;
  paint.opacity = 0.8;
  paint.depthWrite = false;
  const finish = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "gastric-rivulets";
  paint.onBeforeCompile = function (shader, renderer) {
    finish.call(this, shader, renderer);
    shader.vertexShader =
      "attribute vec3 flow; varying vec3 filmFlow;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nfilmFlow=flow;");
    shader.fragmentShader =
      "varying vec3 filmFlow;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
       // Signed distance from the waterline. The wall has a convex bead.
       // On the pool a film flattens, fans out and disperses into swirls.
       float along=filmFlow.x;
       float age=filmFlow.y;
       float onPool=smoothstep(-.045,.17,along);
       float front=1.-smoothstep(.0,.078,abs(along));
       float y=surfaceUV.y;
       float edge=smoothstep(.0,.145,min(y,1.-y));
       float speed=along*23.-age*29.;
       float grain=tissueField(vec3(posLocal.xz*.32,age*4.)+.51*medium);
       float bend=.051*sin(speed+11.*grain)+.058*(medium-.5);
       float lip=y+bend;
       float glint=exp(-273.*(lip-.25)*(lip-.25))+.61*exp(-417.*(lip-.79)*(lip-.79));
       // Follow the advancing nose of the actual strand, even when the
       // camera is outside looking at a subpixel ribbon on a bright fold.
       float lead=1.-smoothstep(.002,.047,abs(along+1.-smoothstep(.045,.615,age)));
       float sparkleAlong=.5+.5*sin(speed+.76*sin(12.*along)+grain*4.);
       float rim=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),2.8);
       float sheen=dot(normalize(vec3(-.33,.65,.71)),reflect(-normalize(vViewPosition),normal));
       float bead=.47*rim+glint*(.11+sparkleAlong*1.24+smoothstep(.22,.85,pores)+.69*front)+lead*(.41+.62*rim)
                   +1.4*smoothstep(.885,.993,sheen)*(.6+.4*grain);
       // Deform an elongated pattern along the current. Fade the spaces
       // between strands, so the meal and suspended crumbs show through.
       vec3 streamCoord=vec3(8.*y+1.51*grain,6.4*along-4.6*age,2.*age+.28*medium);
       float stir=tissueField(streamCoord+.6*tissueField(1.93*streamCoord));
       float swirl=.61*stir+.39*tissueField(streamCoord*2.14+stir);
       float band=swirl+.16*sin(17.*along+5.*grain-12.*age)-.385;
       float strand=exp(-260.*band*band);
       float film=(.21+smoothstep(.14,.69,swirl))*(.22+.47*strand+.32*medium);
       float dilution=1.-smoothstep(.18,.99,along+(.45-grain)*.41);
       float sparkle=pow(1.-smoothstep(0.,.24,abs(grain-.59)),3.);
       vec3 glimmer=vec3(1.,.96,.81);
       float coverage=smoothstep(.055,.46,fwidth(y));
       float wetness=.31+.28*glint+.11*rim+.11*lead+.085*sparkleAlong;
       bead+=coverage*(.56+.48*lead);
       wetness=mix(wetness,.84,coverage);
       outgoingLight=outgoingLight*(.48+.28*medium)+glimmer*mix(bead,.17+strand*.58+.53*sparkle+.55*front,onPool);
       diffuseColor.a*=filmFlow.z*edge*mix(wetness,film*dilution,onPool);
       #include <opaque_fragment>
    `,
      );
  };
  const points = cutSites.map(([z, a], i) => {
    const field = sheet(72, 12);
    const flow = new T.BufferAttribute(new Float32Array(field.points.count * 3), 3).setUsage(
      T.DynamicDrawUsage,
    );
    field.g.setAttribute("flow", flow);
    return {
      angle: 0.49 + 3.22 * a,
      origin: 3.28 + 0.043 * (100 - z),
      seed: noise(i + 77),
      field,
      flow,
    };
  });
  // A representative opening is enlarged for inspection. Give it a
  // low, irregular lip that disappears into the surface of the fold.
  const pit = sheet(14, 32);
  for (let i = 0, k = 0; i <= pit.rows; i++) {
    const u = i / pit.rows;
    for (let j = 0; j <= pit.columns; j++, k++) {
      const a = (2 * pi * j) / pit.columns;
      const rim = Math.exp(-(((u - 0.48) / 0.22) ** 2));
      const scallop = sin(5 * a + 0.38) * cos(3 * a - 0.16) + 0.4 * cos(12 * a);
      const r = u * (1 + 0.091 * cos(3 * a + 0.2) + 0.044 * scallop);
      const z = 0.138 * rim * (1 + 0.32 * scallop) - 0.24 * smooth(0.72, 1, u);
      pit.points.setXYZ(k, r * cos(a), 1.29 * r * sin(a), z);
      const shadow = 0.21 + 0.78 * smooth(0.11, 0.51, u) - 0.115 * rim * cos(10 * a + u);
      pit.color.setXYZ(k, shadow, shadow * (0.61 + 0.42 * u), shadow * (0.58 + 0.39 * u));
    }
  }
  pit.finish();
  const lining = tissue(0xd86d62, "mucosa", 0.27, 0.92, 0.021);
  lining.transparent = true;
  lining.depthWrite = false;
  const rim = lining.onBeforeCompile;
  lining.customProgramCacheKey = () => "gastric-opening";
  lining.onBeforeCompile = function (shader, renderer) {
    rim.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      diffuseColor.a*=1.-smoothstep(.41,.95,surfaceUV.x);
      #include <opaque_fragment>
    `,
    );
  };
  const pits = scene.add("juice", new T.InstancedMesh(pit.g, lining, points.length));
  pits.renderOrder = 1;
  pits.userData.mouth = true;
  const bead = atMouth(scene, points.length);
  const trails = points.map(({ field }, i) => {
    const coat = scene.add("juice", new T.Mesh(field.g, paint));
    coat.userData.stream = i + 1;
    coat.userData.pitNumber = i + 1;
    coat.renderOrder = 2;
    return coat;
  });
  const tint = new T.Color();
  const sample = new T.Object3D(),
    out = v3(),
    lip = v3(),
    up = v3(0, 0, 1),
    n = v3();
  return (
    load: ReturnType<typeof gastricState>,
    phase: number,
    opening: number,
    pool:
      | {
          first: number[];
          coordinate: (u: number) => number;
          sample: (u: number, v: number, out: T.Vector3) => T.Vector3;
        }
      | undefined,
    inside: boolean,
    target: string,
    riding = 0,
  ) => {
    let front: { aim: T.Vector3; cycle: number; landed: boolean } | undefined;
    const fed = load.amountVisible && !load.water;
    const chosen = cutPit(target);
    const selected = !!chosen || target === "juice";
    if (selected) {
      paint.opacity = chosen ? 0.97 : 0.8;
      lining.opacity = chosen ? 0.94 : 1;
      bead.material.opacity = 0.97;
    }
    for (let i = 0; i < points.length; i++) {
      const mesh = trails[i];
      const active = !chosen || i + 1 === chosen;
      mesh.visible = active || i + 1 === riding;
      const strength = active ? 1 : 0.28;
      const { origin, angle, field, seed, flow } = points[i];
      follow(origin, angle, opening, 0.092, sample.position);
      follow(origin, angle, opening, 1, n).sub(sample.position).normalize();
      sample.quaternion.setFromUnitVectors(up, n);
      sample.rotateZ(seed * 2 * pi);
      const widthAtPit = 0.82 + 0.38 * seed;
      sample.scale.set(widthAtPit, widthAtPit, 1);
      sample.updateMatrix();
      pits.setMatrixAt(i, sample.matrix);
      pits.setColorAt(i, tint.setHex(!chosen ? 0xffffff : active ? 0xfff6e6 : 0xeededa));
      const track = tracks[2 * i].set(0, 0, 0, 0);
      const turnAt = tracks[2 * i + 1].set(0, 0, 0, 0);
      const cycle = releaseAt(i + 1, phase);
      const rise = mesh.visible ? smooth(0.0, 0.065, cycle) * smooth(0.128, 0.067, cycle) : 0;
      // As the crest moves downstream stretch the mouth of the film
      // into its base. End the dome before the trail leaves the lip.
      const start = smooth(0.066, 0.112, cycle);
      if (start && rise) follow(origin + 0.032 * start, angle, opening, 0.091, sample.position);
      sample.scale.set(0.67 * widthAtPit, 0.78 * widthAtPit, 0.69).multiplyScalar(Math.max(0.0001, rise));
      sample.updateMatrix();
      bead.setMatrixAt(i, sample.matrix);
      if (!mesh.visible) continue;
      flow.needsUpdate = true;
      const release = smooth(0, 0.086, cycle) * smooth(0.41, 0.092, cycle);
      const head = smooth(0.045, 0.615, cycle);
      const tail = 0.67 * smooth(0.34, 0.85, cycle);
      const fade = smooth(0, 0.031, cycle) * smooth(1, 0.84, cycle);

      // Aim for the liquid edge computed during this particular squeeze.
      // Its width and position both change as the meal empties. The inner
      // view extends the edge beneath the folds, so intersect it by depth.
      let u = 0.5 + 0.37 * cos(angle);
      let endT = 8.2,
        endAngle = angle,
        edge = 1;
      if (pool) {
        const j = u * (pool.first.length - 1),
          k = Math.floor(j);
        endT = T.MathUtils.lerp(pool.first[k], pool.first[k + 1], j - k) / 12;
        endAngle = Math.acos(pool.coordinate(u));
        if (inside) {
          // The sheet continues underneath the folds. Intersect the
          // actual lining with the current height, then find the same
          // point on the sheet across its width and down its depth.
          const level = pool.sample(u, 0.9, out).y;
          let lo = Math.max(origin, endT - 0.88),
            hi = Math.min(13.26, endT + 0.88);
          for (let k = 0; k < 10; k++) {
            const mid = (lo + hi) / 2;
            if (follow(mid, endAngle, opening, 0.29, lip).y > level) lo = mid;
            else hi = mid;
          }
          endT = (lo + hi) * 0.5;
          follow(endT, endAngle, opening, 0.48, lip);
          lo = 0;
          hi = 1;
          for (let k = 0; k < 11; k++) {
            const mid = (lo + hi) / 2;
            if (pool.sample(mid, 0.5, out).x < lip.x) lo = mid;
            else hi = mid;
          }
          u = T.MathUtils.clamp((lo + hi) * 0.5, 0.05, 0.95);
          lo = 0.52;
          hi = 1;
          for (let k = 0; k < 10; k++) {
            const mid = (lo + hi) / 2;
            if (pool.sample(u, mid, out).z > lip.z) lo = mid;
            else hi = mid;
          }
          edge = (lo + hi) * 0.5;
        }
      }
      const width = (fed ? 0.044 + 0.013 * load.fill : 0.027) * (0.78 + 0.59 * seed);
      const landed = pool && cycle >= 0.615;
      const wallRows = landed ? 54 : field.rows;
      let lipShape = 0;
      const flatten = pool ? smooth(0.55, 0.69, cycle) : 0;
      const round = (x: number) => Math.sqrt(Math.max(0, 1 - Math.max(0, 1 - x) ** 2));
      const length = Math.max(0.005, (head - tail) * (endT - origin) * 15);
      for (let j = 0; j <= wallRows; j++) {
        // Concentrate samples around the curved leading edge.
        const fraction = j / wallRows;
        const s = fraction + 0.59 * fraction ** 3 * (1 - fraction);
        const v = tail + s * (head - tail);
        const t = origin + v * (endT - origin);
        const wave = sin(v * 19 + 0.58 * i);
        const a =
          T.MathUtils.lerp(angle, endAngle, smooth(0.08, 1, v)) +
          (0.045 * sin(5 * v + i) + 0.014 * wave) * sin(pi * v);
        // Model the rounded leading cap in organ units. A cap defined
        // as a fraction of the trail collapses to a thin blade while
        // the bead is still at its opening.
        const behind = (1 - s) * length,
          fromPit = s * length;
        const radius = 1.47 + 0.51 * seed;
        const spread = behind / radius;
        const neck = round(fromPit / 0.96) * T.MathUtils.lerp(round(spread), 1, flatten);
        const surge = release * Math.exp(-0.64 * (fromPit - 1) ** 2) * smooth(2.2, 5, length);
        const front = Math.exp(-0.38 * Math.max(0, spread - 1) ** 2) * (1 - 0.78 * flatten);
        const ribbon = 0.054 * sin(34 * v - 10 * cycle + 4 * seed) + 0.069 * wave;
        const amount = smooth(0.06, 0.106, cycle) * (0.55 + 0.45 * smooth(0.102, 0.254, cycle));
        const shape = (0.328 + 0.17 * s + 0.38 * front + ribbon + 0.15 * surge) * neck * fade * amount;
        // A narrow fold should not pull the bead into a flat fan.
        follow(t, a - 0.017, opening, 0.09, lip);
        const arc = lip.distanceTo(follow(t, a + 0.017, opening, 0.09, out));
        const span = T.MathUtils.clamp(0.055 / Math.max(arc, 0.3), width * 0.54, width * 1.37);
        if (j === wallRows) lipShape = shape;
        for (let b = 0; b <= field.columns; b++) {
          const theta = (pi * b) / field.columns;
          const lift = 0.092 + (0.32 + 0.82 * front + 0.43 * surge) * shape * sin(theta);
          follow(t, a + span * cos(theta) * shape, opening, lift, out);
          // Let the wet edge bend onto the meniscus without jumping a
          // gap between the folded mucosa and the smoother pool boundary.
          if (pool && v > 0.934) {
            const join = smooth(0.934, 1, v);
            pool.sample(u - 0.017 * cos(theta) * shape, edge, lip);
            lip.y += 0.093 + 0.14 * shape * sin(theta);
            out.lerp(lip, join);
          }
          const k = j * (field.columns + 1) + b;
          flow.setXYZ(k, v - 1, cycle, strength);
          field.points.setXYZ(k, out.x, out.y, out.z);
        }
      }
      if (pool && landed) {
        const reach = smooth(0.615, 0.975, cycle);
        const turn = (seed * 2 - 1) * 0.11;
        const stride = field.columns + 1;
        for (let j = wallRows + 1; j <= field.rows; j++) {
          const s = (j - wallRows) / (field.rows - wallRows);
          const distance = reach * s;
          const eddy = 9 * distance + i - 5 * reach;
          const width =
            (0.017 * lipShape + (0.126 + 0.037 * cos(eddy)) * distance * fade) *
            Math.sqrt(1 - smooth(0.68, 1, s));
          const drift = (turn * distance + 0.042 * sin(eddy)) * distance;
          for (let b = 0; b <= field.columns; b++) {
            const theta = (pi * b) / field.columns;
            const curl = width * cos(theta);
            const across = u + drift - curl;
            const v =
              edge -
              distance * (0.32 + 0.23 * seed) +
              curl * smooth(0, 0.12, distance) * (0.46 * cos(eddy) + 0.18 * sin(eddy * 2));
            pool.sample(T.MathUtils.clamp(across, 0, 1), T.MathUtils.clamp(v, 0, 1), out);
            const k = j * stride + b;
            flow.setXYZ(k, s, cycle, strength);
            field.points.setXYZ(
              k,
              out.x,
              out.y + 0.093 + (0.14 * lipShape + 0.085 * distance * fade) * sin(theta) * (1 - s),
              out.z,
            );
          }
        }
        // At this stage the trail actually lies on the meal. Give the
        // meniscus its two moving endpoints, in the same coordinate space.
        // A hidden stream, an empty stomach and water leave no food wake.
        if (fed) {
          const mid = field.columns / 2;
          const a = wallRows * stride + mid,
            b = field.rows * stride + mid;
          const p = field.points;
          track.set(p.getX(a), p.getZ(a), p.getX(b), p.getZ(b));
          const c = (a + b) / 2;
          turnAt.set(p.getX(c), p.getZ(c), reach, fade * strength);
        }
      }
      if (riding === i + 1) {
        // Ride just behind the leading bead. Keep the address even
        // if another part of the lining is selected during the ride.
        const row = landed ? wallRows + 14 : field.rows - 3;
        const index = row * (field.columns + 1) + field.columns / 2;
        front = { aim: v3().fromBufferAttribute(field.points, index), cycle, landed: !!landed };
      }
      field.finish();
    }
    paint.emissive.setHex(fed ? 0xbd7843 : 0x77614e);
    paint.emissiveIntensity = selected ? (inside ? 0.57 : 0.94) : 0.33;
    pits.count = points.length;
    pits.instanceColor!.needsUpdate = true;
    pits.boundingSphere = null;
    pits.instanceMatrix.needsUpdate = true;
    bead.boundingSphere = null;
    bead.instanceMatrix.needsUpdate = true;
    return front;
  };
}

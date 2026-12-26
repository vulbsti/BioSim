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

// Slow, enlarged rivulets make secretion visible. The glints mark
// gastric juice as a whole. They do not encode pH or secretion rate.
export function gastricFilm(scene: Section, wall: Grid) {
  const follow = trace(wall);
  const paint = tissue(0xffdea0, "fluid", 0.11, 1.2, 0.017);
  paint.transparent = true;
  paint.opacity = 0.8;
  paint.depthWrite = false;
  const finish = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "gastric-rivulets";
  paint.onBeforeCompile = function (shader, renderer) {
    finish.call(this, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
       float glintY=surfaceUV.y+.052*(medium-.46)+.08*sin(surfaceUV.x*7.)+.041*sin(surfaceUV.x*18.) + .056*(pores-.5);
       float glint=exp(-255.*(glintY-.28)*(glintY-.28))+.65*exp(-664.*(glintY-.86)*(glintY-.86));
       float end=exp(-222.*(surfaceUV.x-.898)*(surfaceUV.x-.898));
       float pearl=smoothstep(.32,.83,pores);
       float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
       outgoingLight=outgoingLight*(.62+.32*medium+.11*pearl)+vec3(1.,.92,.73)*(.62*rim+glint*(.19+1.08*pearl+1.45*end));
       diffuseColor.a*=.54+.26*glint+.21*end+.18*rim;
       #include <opaque_fragment>
    `,
    );
  };
  const points = cutSites.map(([z, a], i) => ({
    angle: 0.49 + 3.22 * a,
    origin: 3.28 + 0.043 * (100 - z),
    seed: noise(i + 77),
    field: sheet(72, 12),
  }));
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
      const z = 0.121 * rim * (1 + 0.25 * scallop) - 0.24 * smooth(0.72, 1, u);
      pit.points.setXYZ(k, r * cos(a), 1.29 * r * sin(a), z);
      const shadow = 0.21 + 0.78 * smooth(0.11, 0.51, u) - 0.115 * rim * cos(10 * a + u);
      pit.color.setXYZ(k, shadow, shadow * (0.61 + 0.42 * u), shadow * (0.58 + 0.39 * u));
    }
  }
  pit.finish();
  const lining = tissue(0xd86d62, "mucosa", 0.27, 0.92, 0.021);
  const pits = scene.add("juice", new T.InstancedMesh(pit.g, lining, points.length));
  pits.userData.mouth = true;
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
  ) => {
    const fed = load.amountVisible && !load.water;
    const chosen = cutPit(target);
    const selected = !!chosen || target === "juice";
    if (chosen) {
      paint.opacity = 0.97;
      lining.opacity = 0.94;
    }
    for (let i = 0; i < points.length; i++) {
      const mesh = trails[i];
      mesh.visible = !chosen || i + 1 === chosen;
      const { origin, angle, field, seed } = points[i];
      follow(origin, angle, opening, 0.092, sample.position);
      follow(origin, angle, opening, 1, n).sub(sample.position).normalize();
      sample.quaternion.setFromUnitVectors(up, n);
      sample.rotateZ(seed * 2 * pi);
      const widthAtPit = 0.82 + 0.38 * seed;
      sample.scale.set(widthAtPit, widthAtPit, 1);
      sample.updateMatrix();
      pits.setMatrixAt(i, sample.matrix);
      pits.setColorAt(i, tint.setHex(!chosen ? 0xffffff : mesh.visible ? 0xffeed2 : 0x361516));
      if (!mesh.visible) continue;
      const cycle = releaseAt(i + 1, phase);
      const release = smooth(0, 0.086, cycle) * smooth(0.41, 0.092, cycle);
      const head = smooth(0.045, 0.615, cycle);
      const tail = 0.67 * smooth(0.34, 0.85, cycle);
      const fade = smooth(0, 0.031, cycle) * smooth(1, 0.84, cycle);

      // Aim for the liquid edge computed during this particular squeeze.
      // Its width and position both change as the meal empties. The inner
      // view extends the edge beneath the folds, so intersect it by depth.
      const u = 0.5 + 0.37 * cos(angle);
      let endT = 8.2,
        endAngle = angle,
        edge = 1;
      if (pool) {
        const j = u * (pool.first.length - 1),
          k = Math.floor(j);
        endT = T.MathUtils.lerp(pool.first[k], pool.first[k + 1], j - k) / 12;
        endAngle = Math.acos(pool.coordinate(u));
        follow(endT, endAngle, opening, 0.12, lip);
        if (inside) {
          let lo = 0.55,
            hi = 1;
          for (let k = 0; k < 7; k++) {
            const v = (lo + hi) * 0.5;
            if (pool.sample(u, v, out).z > lip.z) lo = v;
            else hi = v;
          }
          edge = (lo + hi) * 0.5;
        }
      }
      const width = (fed ? 0.028 + 0.009 * load.fill : 0.021) * (0.78 + 0.59 * seed);
      const landed = pool && cycle >= 0.615;
      const wallRows = landed ? 54 : field.rows;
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
        const front = Math.exp(-448 * (s - 0.968) ** 2) * smooth(0.83, 0.68, cycle);
        const bead = release * Math.exp(-364 * (s - 0.092) ** 2);
        const cap = Math.sqrt(Math.max(0, 1 - (Math.max(0, s - 0.966) / 0.034) ** 2));
        const neck = smooth(0, 0.076, s) * T.MathUtils.lerp(cap, 1, smooth(0.73, 0.79, cycle));
        const shape = (0.21 + 0.126 * s + 0.6 * front + 0.061 * wave + 0.77 * bead) * neck * fade;
        for (let b = 0; b <= field.columns; b++) {
          const theta = (pi * b) / field.columns;
          const lift = 0.092 + (0.21 + 0.59 * front + 0.78 * bead) * shape * sin(theta);
          follow(t, a + width * cos(theta) * shape, opening, lift, out);
          // Let the wet edge bend onto the meniscus without jumping a
          // gap between the folded mucosa and the smoother pool boundary.
          if (pool && v > 0.934) {
            const join = smooth(0.934, 1, v);
            pool.sample(u - 0.017 * cos(theta) * shape, edge, lip);
            lip.y += 0.093 + 0.14 * shape * sin(theta);
            out.lerp(lip, join);
          }
          field.points.setXYZ(j * (field.columns + 1) + b, out.x, out.y, out.z);
        }
      }
      if (pool && landed) {
        const reach = smooth(0.615, 0.975, cycle);
        for (let j = wallRows + 1; j <= field.rows; j++) {
          const s = (j - wallRows) / (field.rows - wallRows);
          const distance = reach * s;
          const width = (0.008 + 0.044 * distance) * fade * (1 - smooth(0.74, 1, s));
          for (let b = 0; b <= field.columns; b++) {
            const theta = (pi * b) / field.columns;
            const across = u - width * cos(theta) + 0.024 * sin(i + 5 * distance) * distance;
            const v = edge - distance * (0.32 + 0.23 * seed) * (0.91 + 0.09 * sin(theta));
            pool.sample(across, v, out);
            field.points.setXYZ(
              j * (field.columns + 1) + b,
              out.x,
              out.y + 0.093 + 0.21 * fade * sin(theta) * (1 - s),
              out.z,
            );
          }
        }
      }
      field.finish();
    }
    paint.emissive.setHex(fed ? 0xbd7843 : 0x77614e);
    paint.emissiveIntensity = selected ? (inside ? 0.39 : 0.83) : 0.235;
    pits.count = points.length;
    pits.instanceColor!.needsUpdate = true;
    pits.boundingSphere = null;
    pits.instanceMatrix.needsUpdate = true;
  };
}

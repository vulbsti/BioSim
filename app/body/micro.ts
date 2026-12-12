import * as T from "three";
import type { Frame } from "./model";

// Enlarged cutaway. Distances, cell spacing and particle counts are for
// legibility. The frame supplies ventilation, O2 transfer, flow and use.
const pi = Math.PI;
const point = (x: number, y: number, z: number) => new T.Vector3(x, y, z);
function curve(points: T.Vector3[]) {
  return new T.CatmullRomCurve3(points, false, "centripetal");
}
function cellGeometry() {
  const path: T.Vector2[] = [];
  for (let j = 0; j <= 40; j++) {
    const t = (pi * j) / 40,
      s = Math.sin(t);
    path.push(new T.Vector2(0.48 * s, 0.48 * Math.cos(t) * (0.24 + 0.72 * s * s)));
  }
  return new T.LatheGeometry(path, 48);
}

function tissue(color: number, rough: number, kind: number) {
  const m = new T.MeshStandardMaterial({ color, roughness: rough, side: T.DoubleSide });
  m.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 local;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n local=position;");
    shader.fragmentShader =
      "varying vec3 local;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
 #include <color_fragment>
 vec3 q=local;
 float grain=fract(sin(dot(floor(q*95.),vec3(45.213,35.771,8.91)))*4157.215);
 float mottle=sin(12.*q.y+cos(8.*q.z))*sin(q.x*19.+sin(7.*q.y));
 float bands=sin(q.x*36.+sin(4.*q.z)+.2*mottle);
 float fibres=sin(50.*q.y+28.*q.z+sin(q.x*2.));
 diffuseColor.rgb*=.98+.07*grain+.064*mottle+${kind === 1 ? ".095*bands+.12*fibres" : ".035*bands"};
 `,
      );
  };
  m.customProgramCacheKey = () => "tissue-" + kind;
  return m;
}
export function micro(muscle: boolean) {
  const group = new T.Group(),
    subject = new T.Group();
  group.add(subject);
  const key = new T.DirectionalLight(0xffe1cd, 2.55);
  key.position.set(-4, 7, 5);
  const rim = new T.DirectionalLight(0x9edfff, 3.3);
  rim.position.set(3, 4, -6);
  const fill = new T.DirectionalLight(0xff9180, 1.35);
  fill.position.set(4, -3, 3);
  group.add(key, rim, fill, new T.HemisphereLight(0xffeee1, 0x65253c, 1.3));
  function mesh(g: T.BufferGeometry, m: T.Material, parent = subject) {
    const obj = new T.Mesh(g, m);
    parent.add(obj);
    return obj;
  }
  const membrane = tissue(0xbe6054, 0.54, 0),
    vein = tissue(0x642b46, 0.45, 0),
    arterial = tissue(0xb93437, 0.47, 0);
  const alveoli = new T.Group();
  if (!muscle) {
    subject.add(alveoli);
    // A cut-open air sac and the cluster behind it. The opening faces +Z.
    const wall = new T.SphereGeometry(2.08, 88, 60, 0, 2 * pi, 0.95, pi - 0.95);
    wall.rotateX(pi / 2);
    mesh(wall, tissue(0xb85a51, 0.39, 0), alveoli);
    const lip = mesh(
      new T.TorusGeometry(2.08 * Math.sin(0.95), 0.067, 16, 90),
      tissue(0xffb49a, 0.36, 0),
      alveoli,
    );
    lip.position.z = 2.08 * Math.cos(0.95);
    const sats = [
      [-2.14, 0.29, -1.31, 1.58],
      [-1.12, 1.77, -1.54, 1.45],
      [1.41, 1.55, -1.63, 1.62],
      [2.24, -0.23, -1.4, 1.52],
      [-2.68, -1.24, -2.42, 1.2],
      [0.18, 2.18, -2.27, 1.2],
    ];
    for (const [x, y, z, r] of sats) {
      const a = mesh(new T.SphereGeometry(r, 44, 28), membrane, alveoli);
      a.position.set(x, y, z - 1.72);
      // Fine surface vessels curve around each neighbouring sac.
      for (let j = 0; j < 6; j++) {
        const ring = curve(
          Array.from({ length: 30 }, (_, k) => {
            const t = (pi * 2 * k) / 29,
              phi = 0.86 + j * 0.18 + 0.09 * Math.sin(t * 3 + x + y + j);
            return point(
              Math.cos(t) * Math.sin(phi),
              Math.sin(t) * Math.sin(phi),
              Math.cos(phi),
            ).multiplyScalar(r + 0.018);
          }),
        );
        const ringMesh = mesh(new T.TubeGeometry(ring, 72, 0.022, 6), j % 2 ? vein : arterial, alveoli);
        ringMesh.position.copy(a.position);
        ringMesh.scale.set(1, 0.92, 0.94);
      }
      a.scale.set(1, 0.92, 0.94);
    }
    // Capillary arcs follow the outer wall and neighboring sacs.
    for (let i = 0; i < 9; i++) {
      const pts = Array.from({ length: 42 }, (_, j) => {
        const t = (2 * pi * j) / 41,
          a = 1.024 + i * 0.095 + 0.028 * Math.sin(6 * t + i);
        return point(
          2.116 * Math.sin(a) * Math.cos(t),
          2.116 * Math.sin(a) * Math.sin(t),
          2.116 * Math.cos(a),
        );
      });
      mesh(new T.TubeGeometry(curve(pts), 120, 0.032 + i * 0.002, 7), i % 3 ? arterial : vein, alveoli);
    }
    for (let i = 0; i < 18; i++) {
      const pts = Array.from({ length: 18 }, (_, j) => {
        const a = 1.01 + j * 0.05,
          t = i * 0.349 + 0.052 * Math.sin(a * 11 + i);
        return point(2.14 * Math.sin(a) * Math.cos(t), 2.14 * Math.sin(a) * Math.sin(t), 2.14 * Math.cos(a));
      });
      mesh(new T.TubeGeometry(curve(pts), 30, 0.023, 6), arterial, alveoli);
    }
    alveoli.position.set(-0.14, 1, -0.55);
  } else {
    // Bundles and fine parallel fibres, with separated ends exposing the cross section.
    const strand = tissue(0xaf4039, 0.56, 1),
      section = tissue(0xf29371, 0.6, 1),
      seam = tissue(0xe79176, 0.52, 1);
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        const y = -0.98 - j * 0.92 - i * 0.055,
          z = (i - 1.7) * 0.83;
        const line = curve([
          point(-4.6, y - 0.75, z - 0.68),
          point(-2, y - 0.28, z - 0.3),
          point(1.9, y + 0.24, z + 0.18),
          point(3.3 + 0.23 * Math.sin(j * 7 + i), y + 0.4, z + 0.48),
        ]);
        const r = 0.43;
        mesh(new T.TubeGeometry(line, 65, r, 30), strand);
        const end = line.getPoint(1),
          axis = line.getTangent(1);
        const cap = mesh(new T.CircleGeometry(r, 36), section);
        cap.position.copy(end);
        cap.quaternion.setFromUnitVectors(point(0, 0, 1), axis);
        for (let k = 0; k < 9; k++) {
          const a = (2 * pi * k) / 9;
          const filament = mesh(new T.TubeGeometry(line, 40, 0.018, 5), seam);
          filament.position.set(-0.1 * Math.cos(a), r * Math.cos(a), r * Math.sin(a));
        }
      }
  }
  const height = muscle ? 1.2 : -1.85;
  const channel = curve([
    point(-4.65, height + 0.58, -0.75),
    point(-3, height + 0.12, -0.23),
    point(-1, height - 0.16, 0.33),
    point(1, height + 0.04, 0.44),
    point(3.2, height + 0.22, 0.02),
    point(4.65, height - 0.19, -0.68),
  ]);
  const shell = new T.TubeGeometry(channel, 126, 0.68, 52);
  // Cut the front wall away along the length so the cells stay in view.
  const g = shell.toNonIndexed(),
    pos = g.getAttribute("position"),
    normal = g.getAttribute("normal");
  const idx: number[] = [];
  for (let j = 0; j < pos.count; j += 3) if (normal.getZ(j) < 0.21) idx.push(j, j + 1, j + 2);
  g.setIndex(idx);
  shell.dispose();
  mesh(g, tissue(0x7e293b, 0.36, 0));
  const edge = tissue(0xf28f77, 0.38, 0);
  for (const side of [-1, 1]) {
    const lip = curve(
      Array.from({ length: 54 }, (_, i) => {
        const t = i / 53;
        const tangent = channel.getTangent(t),
          dir = point(-tangent.y, tangent.x, 0).normalize();
        return channel
          .getPoint(t)
          .addScaledVector(dir, 0.667 * side)
          .add(point(0, 0, 0.135));
      }),
    );
    mesh(new T.TubeGeometry(lip, 90, 0.06, 12), edge);
  }
  const glass = new T.MeshPhongMaterial({
    color: 0xf49186,
    transparent: true,
    opacity: 0.105,
    depthWrite: false,
    shininess: 48,
  });
  mesh(new T.TubeGeometry(channel, 104, 0.69, 44), glass);
  const cell = cellGeometry(),
    low = new T.Color(0x84102c),
    high = new T.Color(0xed3325);
  const cells = Array.from({ length: 9 }, () =>
    mesh(cell, new T.MeshStandardMaterial({ roughness: 0.34, side: T.DoubleSide })),
  );
  const globes = new T.SphereGeometry(0.066, 14, 10);
  const gas = new T.MeshBasicMaterial({ color: 0xa3ffff });
  const pairs = new T.InstancedMesh(globes, gas, 180);
  pairs.frustumCulled = false;
  subject.add(pairs);
  const halo = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=24.;}`,
    fragmentShader: `void main(){float a=max(0.,1.-2.*length(gl_PointCoord-.5));gl_FragColor=vec4(.08,.8,1.,a*a*.93);}`,
  });
  const centres = new T.BufferAttribute(new Float32Array(90 * 3), 3);
  const glow = new T.Points(new T.BufferGeometry().setAttribute("position", centres), halo);
  glow.frustumCulled = false;
  subject.add(glow);
  const cursor = new T.Object3D();
  let n = 0,
    time = 0,
    travel = 0;
  function molecule(p: T.Vector3, index: number, k: number) {
    centres.setXYZ(n, p.x, p.y, p.z);
    for (const sign of [-1, 1]) {
      cursor.position
        .copy(p)
        .addScaledVector(
          point(Math.cos(index * 7 + time * 2), Math.sin(index * 7 + time * 2), 0),
          0.054 * sign * k,
        );
      cursor.scale.setScalar(k);
      cursor.updateMatrix();
      pairs.setMatrixAt(n * 2 + (sign + 1) / 2, cursor.matrix);
    }
    n++;
  }
  function update(f: Frame, dt: number, breath: number) {
    time += dt;
    n = 0;
    const use = muscle ? f.muscleUse : f.uptake;
    const rate = muscle ? f.muscleFlow : f.output;
    travel = (travel + dt * (0.061 + 0.055 * Math.sqrt(rate))) % 1;
    const active = Math.max(4, Math.min(34, Math.round(3 + 0.8 * Math.sqrt(Math.max(0, use)))));
    const expansion = 1 + 0.08 * breath * Math.min(1.5, f.tidal / 650);
    alveoli.scale.setScalar(expansion);
    cells.forEach((c, i) => {
      const t = (travel + i / cells.length) % 1;
      c.position.copy(channel.getPointAt(t));
      c.scale.setScalar(Math.min(1, t * 19, (1 - t) * 19));
      c.position.y += 0.045 * Math.sin(i + time * 2);
      c.rotation.set(
        0.76 + Math.sin(time * 2 + i) * 0.3,
        0.4 * Math.cos(i + 0.8 * time),
        -0.33 + 0.11 * Math.sin(i * 1.6 + time),
      );
      const transition = T.MathUtils.smoothstep(t, 0.22, 0.78);
      const amount = muscle ? 1 - transition * Math.min(1, f.extraction / 100) : 0.28 + 0.72 * transition;
      (c.material as T.MeshStandardMaterial).color.copy(low).lerp(high, amount);
    });
    for (let i = 0; i < active; i++) {
      const t = (i * 0.618034 + time * 0.46) % 1;
      const x = Math.sin(i * 15.235) * 1.29;
      const y = muscle ? 1.05 - 2.9 * t : 1.28 - 3.22 * t;
      const p = point(x + 0.18 * Math.sin(i * 4 + 8 * t) + 0.15 * t, y, 0.78 + 0.3 * Math.cos(6 * t + i));
      molecule(p, i, Math.min(1, t * 9, (1 - t) * 9));
    }
    // A fraction of the oxygen remains in the outgoing blood.
    cells.forEach((c, i) => {
      const t = (travel + i / cells.length) % 1;
      const count = muscle
        ? Math.round(4 * (1 - T.MathUtils.smoothstep(t, 0.3, 0.68) * Math.min(1, f.extraction / 100)))
        : Math.round(1 + 3 * T.MathUtils.smoothstep(t, 0.25, 0.74));
      for (let j = 0; j < count; j++) {
        const a = i + j * 1.57 + time * 0.47;
        molecule(
          c.position.clone().add(point(0.255 * Math.cos(a), 0.173 * Math.sin(a), 0.32)),
          i + j,
          0.66 * c.scale.x,
        );
      }
    });
    pairs.count = 2 * n;
    pairs.instanceMatrix.needsUpdate = true;
    centres.needsUpdate = true;
    glow.geometry.setDrawRange(0, n);
  }
  subject.rotation.set(0.055, muscle ? -0.24 : 0.12, muscle ? 0.04 : -0.08);
  return {
    group,
    update,
    dispose() {
      pairs.dispose();
      group.traverse((o) => {
        if (o instanceof T.Mesh || o instanceof T.Points) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
    },
  };
}

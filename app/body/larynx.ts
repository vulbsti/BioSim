import * as T from "three";
import { passageEye } from "./insideBend";
import { v3, sheet, tissue, sin, cos, pi, smooth, bump, type diorama } from "./tissue";

type Add = ReturnType<typeof diorama>["add"];
type Atlas = (
  id: number,
  label: string,
  color: number,
  alpha: number,
  parent: T.Group,
) => T.Mesh<T.BufferGeometry, T.MeshStandardMaterial> | undefined;

// The arytenoids at the back draw together. The paired fold edges
// approach the midline from the sides, meeting below the vestibule.
function vocalFold(add: Add, parent: T.Group, side: number) {
  const g = sheet(64, 44);
  const m = add("cords", new T.Mesh(g.g, tissue(0xffebd5, "mucosa", 0.31, 2, 0.063)), parent);
  m.userData.side = side;
  return function shape(closed: number) {
    // Posterior attachments move together. The anterior attachment
    // stays fixed. Both edges flare into the cone of the airway below.
    for (let i = 0; i <= g.rows; i++) {
      const u = i / g.rows,
        theta = pi * u;
      const t = 0.5 - 0.5 * cos(theta),
        z = 0.42 + 15.15 * t;
      const gap = (1 - closed) * (3.89 + 0.1 * side) * smooth(0, 0.18, t) * (1 - t);
      const radius = 10.82 * sin(theta);
      const lip = 0.69 + 0.19 * cos(4 * t - 1.22) + 0.51 * bump((t - 0.15) / 0.14);
      for (let j = 0; j <= g.columns; j++) {
        const a = (2 * pi * j) / g.columns,
          v = (1 - cos(a)) * 0.5;
        const x = gap + (radius - gap) * v;
        const roll = lip * sin(a) * (1.02 + 0.52 * v) * (0.15 + 0.85 * sin(theta) ** 0.48);
        const slope = 3.38 * v * v + 1.96 * v;
        const y = 1482.45 + 0.31 * sin(pi * t) + roll - slope - 0.42 * (1 - t) ** 5;
        const k = i * (g.columns + 1) + j;
        g.points.setXYZ(k, -0.65 + side * x, y, z - 1.27 * v * cos(theta) + 0.34 * side * sin(2 * theta) * v);
        const q = smooth(0.025, 0.47, v - 0.034 * sin(11 * t + side));
        const line = bump((t - 0.25 - 0.06 * sin(a * 3 + side) - 0.04 * v) / 0.008) * q;
        const b = 0.923 - 0.22 * q - 0.16 * v + 0.05 * sin(21 * t + 0.8 * a) - 0.13 * line;
        g.color.setXYZ(k, b, b * (1 - 0.52 * q - 0.2 * line), b * (1 - 0.56 * q - 0.11 * line));
      }
    }
    g.finish();
  };
}

// The base is fixed to the moving voice box. Curve the long axis of
// the actual atlas leaf over the opening, retaining its cross section.
// Straight linear interpolation would carry its tip through the airway.
function invertLeaf(mesh: ReturnType<Atlas>) {
  if (!mesh) return () => {};
  const g = mesh.geometry,
    p = g.attributes.position,
    base = p.clone();
  return (f: number) => {
    const angle = 2.91 * f;
    for (let i = 0; i < p.count; i++) {
      const h = base.getY(i) - 1487,
        t = h / 29.3,
        z = base.getZ(i);
      const turn = angle * t;
      const radius = angle > 1e-5 ? (29.3 - 4.37 * f) / angle : 0;
      const mid = 14 - 4.62 * t;
      const y = angle > 1e-5 ? 1487 + radius * sin(turn) + (z - mid) * sin(turn) : 1487 + h;
      const back =
        angle > 1e-5 ? 14 - radius * (1 - cos(turn)) - 4.62 * t * (1 - f) + (z - mid) * cos(turn) : z;
      p.setXYZ(i, base.getX(i), y, back);
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    g.boundingSphere = null;
  };
}

export function voiceBox(
  add: Add,
  atlas: Atlas,
  root: T.Group,
  join?: (lining: ReturnType<typeof sheet>, cut: number) => void,
) {
  const stage = root.parent as T.Group;
  const lifted = new T.Group();
  const lantern = new T.PointLight(0xffdcc0, 10, 38, 1.6);
  lantern.position.set(-2, 1, -2);
  lantern.visible = false;
  const depth = add(
    "",
    new T.Mesh(
      new T.SphereGeometry(27, 32, 18),
      new T.MeshBasicMaterial({ side: T.BackSide, color: 0x25080a, fog: false }),
    ),
    stage,
  );
  depth.visible = false;
  stage.add(lantern);
  const eye = v3(),
    toward = v3(),
    roof = v3(0, 0, 1),
    basis = new T.Matrix4(),
    side = root.rotation.y;
  root.add(lifted);
  const shell = atlas(2808, "airway", 0xa4c6b9, 0.15, lifted);
  const base = atlas(2440, "airway", 0xb0cec8, 0.36, lifted);
  atlas(2772, "hyoid", 0xf5d098, 0.44, lifted);
  const leaf = atlas(2770, "flap", 0xf2b388, 1, lifted);
  const turn = invertLeaf(leaf);
  const pairs = [-1, 1].map((side) => ({
    side,
    fold: vocalFold(add, lifted, side),
    cartilage: atlas(side > 0 ? 2775 : 2792, "cords", 0xe3bda0, 1, lifted),
  }));
  // The near cartilage can be seen through in section. It must not
  // intercept a click intended for the visible tissue underneath.
  for (const part of [shell, base]) if (part) part.raycast = () => {};

  // Use the same opening as the adjacent esophagus. Above the last
  // cartilage ring the tube widens into the upper larynx.
  const parts = [sheet(212, 44), sheet(212, 44), sheet(212, 5), sheet(212, 5)];
  const cuts = parts.map((g, index) =>
    add(
      "airway",
      new T.Mesh(
        g.g,
        tissue(
          index === 0 ? 0xe89479 : index === 1 ? 0xffffff : 0xffd8b2,
          index === 0 ? "mucosa" : index === 1 ? "muscle" : "edge",
          0.37,
          2,
          0.09,
        ),
      ),
      root,
    ),
  );
  const air = new T.Vector3();
  const lining = cuts[0].material,
    finish = lining.onBeforeCompile;
  lining.customProgramCacheKey = () => "tissue-trachea";
  lining.onBeforeCompile = (shader, renderer) => {
    finish.call(lining, shader, renderer);
    shader.uniforms.swallowAir = { value: air };
    shader.fragmentShader =
      "uniform vec3 swallowAir;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
     #include <color_fragment>
     float distanceDown=1474.-posLocal.y;
     float current=clamp(1.5*abs(swallowAir.y),0.,1.)*smoothstep(0.,23.,distanceDown);
     if(swallowAir.z>0.)current*=smoothstep(1394.,1403.,posLocal.y);
        float wave=pow(.5+.5*cos(distanceDown*.147-22.*swallowAir.x),4.);
     vec3 stream=swallowAir.y<0.?vec3(.59,.22,.048)+vec3(.42,.41,.19)*wave:vec3(.04,.46,.5)+vec3(.18,.52,.39)*wave;
     diffuseColor.rgb=mix(diffuseColor.rgb,stream,current);
    `,
      );
  };
  let lastOpen = -1,
    lastLift = -1,
    lastClose = -1,
    lastSeal = -1,
    wasTunnel = false;
  return function move(
    f: number,
    closed: number,
    opening: number,
    inside = false,
    breathing?: { fill: number; flow: number; gentleClosure?: number; tunnel?: boolean },
    hideTrachea = false,
    tracheaOpacity?: number,
  ) {
    air.set(breathing?.fill ?? 0, breathing?.flow ?? 0, breathing?.tunnel ? 1 : 0);
    const rise = 8.42 * f,
      forward = 5.18 * f;
    lifted.position.set(0, rise, forward);
    // Look up from below the folds in the frame of the lifted larynx.
    // The vocal folds themselves close, without swapping in a second mesh.
    depth.visible = lantern.visible = inside;
    if (inside) {
      eye.set(-0.65, 1471.15 + rise, 7.9 + forward);
      toward.set(-0.65, 1482.3 + rise, 7.7 + forward);
      basis.lookAt(eye, toward, roof);
      const pivot = eye.clone().lerp(toward, passageEye.radius / eye.distanceTo(toward));
      root.matrixAutoUpdate = false;
      root.matrix.copy(basis).setPosition(pivot).invert();
      root.matrixWorldNeedsUpdate = true;
    } else if (!root.matrixAutoUpdate) {
      root.matrixAutoUpdate = true;
      root.rotation.y = side;
      root.updateMatrix();
    }
    if (shell) shell.visible = !inside;
    if (base) base.visible = !inside;
    if (f !== lastLift) turn(f);
    const foldAt = breathing?.gentleClosure ?? closed;
    if (foldAt !== lastClose) {
      for (const { side, cartilage, fold } of pairs) {
        if (cartilage) cartilage.position.set(-side * 1.57 * foldAt, f * 1.35, 3.7 * foldAt);
        fold(foldAt);
      }
      lastClose = foldAt;
    }
    const tunnel = !!breathing?.tunnel;
    for (const [i, part] of cuts.entries()) {
      part.visible = !hideTrachea && (i < 2 || opening > 0);
      // At body scale the viewing direction turns from profile to front.
      // Release the foreground wall before it obscures the food passage.
      if (tracheaOpacity !== undefined) {
        part.material.transparent = true;
        part.material.opacity = tracheaOpacity;
        part.visible &&= tracheaOpacity > 0;
      }
    }
    if (lastOpen === opening && lastLift === f && lastSeal === closed && tunnel === wasTunnel) return;
    wasTunnel = tunnel;
    lastSeal = closed;
    lastOpen = opening;
    lastLift = f;
    const cut = opening * 1.58;
    for (let k = 0; k < parts.length; k++) {
      const g = parts[k],
        end = k >= 2;
      for (let i = 0; i <= g.rows; i++) {
        const h = tunnel ? 1394 + (89.8 * i) / g.rows : 1361 + (128 * i) / g.rows;
        const top = smooth(1464, 1482, h),
          lift = smooth(1394, 1474, h);
        const y = h + lift * rise;
        const z =
          -12 +
          0.213 * (h - 1361) -
          0.052 * Math.max(0, h - 1411) +
          lift * forward -
          1.63 * top -
          (tunnel ? 5.48 * (1 - smooth(1361, 1411, h)) : 0);
        const throat = tunnel ? 0 : smooth(1481, 1489, h);
        const spine = -0.57 * top;
        for (let j = 0; j <= g.columns; j++) {
          const q = j / g.columns,
            a = end ? (k === 2 ? cut : -cut) : cut + (2 * pi - 2 * cut) * q;
          const v = sin(a),
            w = cos(a),
            k0 = i * (g.columns + 1) + j;
          const cart =
            (1 - smooth(1461, 1468, h)) *
            smooth(-0.86, -0.48, v) *
            smooth(-0.11, 0.63, cos(1.044 * (h - 1364)));
          const fr = end ? q : k,
            lining = 1.88 + 0.83 * cart - 0.52 * top;
          const ripple =
            0.11 * sin(8 * a + 0.22 * h) +
            0.08 * sin(12 * a + 0.12 * h) -
            (tunnel && k === 0 ? 0.29 * cart : 0);
          const back = (1 - v) * 0.5;
          // The rim runs from the leaf to the paired cartilages. It
          // draws forward and inward as the upper entrance closes.
          const tuck =
            (1 - fr) * (1.32 * bump((h - 1485.4) / 1.18) + 0.73 * bump((h - 1482.4) / 0.87)) * (1 - v * v);
          const lip = 0.38 * bump((h - 1488) / 0.73);
          const width =
            8.16 +
            top * 0.5 +
            fr * lining +
            lip -
            tuck -
            throat * (1.92 + 1.3 * closed + 2.86 * back * closed);
          const radius = 6.55 + 1.26 * top + fr * lining + ripple + lip;
          const rim = (14.6 - 1.52 * f) * (1 - back) + (-2.33 + 3.95 * closed) * back;
          const depth = z + radius * v + (rim - (z - forward + 7.81 * v)) * throat;
          const arch = 1.27 + 1.64 * v + 2.13 * w * w + 0.37 * w;
          g.points.setXYZ(k0, spine + (width + ripple) * w, y + throat * arch, depth);
          if (k === 1) g.color.setXYZ(k0, 0.49 - 0.07 * cart, 0.145 + 0.51 * cart, 0.12 + 0.43 * cart);
          else {
            const shade = end
              ? 0.76 + 0.18 * cos(q * 12)
              : 0.69 +
                (tunnel ? 0.14 * cart : 0) +
                0.12 * v +
                0.18 * throat +
                0.14 * tuck +
                0.12 * lip +
                0.1 * sin(a * 4 + 1.2 * h) ** 2;
            g.color.setXYZ(k0, shade, shade, shade);
          }
        }
      }
      g.finish();
    }
    join?.(parts[0], cut);
  };
}

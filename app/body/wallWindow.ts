import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import type { WallSample } from "./wallSample";
import { circuitWalls } from "./oxygenCircuit";
import { cellGeometry } from "./micro";
import { diorama, type InteriorScene, sheet, tissue, pi, sin, cos, noise, smooth, v3 } from "./tissue";

// Rotate the chosen part of the vessel into a common viewing orientation.
// Scale by its mean radius, keeping the eccentricity and bend from the atlas.
function passage(sample: WallSample) {
  const { radius, center, axis, up, front, rings, centers } = sample;
  const track = new T.CatmullRomCurve3(
    centers.map((point) => {
      const p = point.clone().sub(center);
      return v3(p.dot(axis), p.dot(up), p.dot(front)).divideScalar(radius);
    }),
  );
  const columns = rings[0].length;
  function width(t: number, a: number) {
    const row = t * (rings.length - 1),
      i = Math.min(rings.length - 2, Math.floor(row));
    const angle = ((((a / (2 * pi)) % 1) + 1) % 1) * columns;
    const x = Math.floor(angle) % columns,
      y = (x + 1) % columns;
    const r = (j: number) => T.MathUtils.lerp(rings[j][x], rings[j][y], angle - Math.floor(angle));
    return T.MathUtils.lerp(r(i), r(i + 1), row - i) / radius;
  }
  return { track, width };
}

// At this scale the layers and cell collars are illustrations. The
// helical fibres on the outer coat run in two directions. Muscle wraps
// around the channel. The inner cells are stretched along the flow.
function coat(color: number, layer: number) {
  const mat = tissue(color, "vessel", layer === 2 ? 0.32 : 0.48, 5.6, 0.006);
  const original = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "wall-coat-" + layer;
  mat.onBeforeCompile = (shader, renderer) => {
    original.call(mat, shader, renderer);
    const pattern = [
      `float thread=sin(54.*surfaceUV.y+5.*q.x+medium*3.)*.5+.5;
        float crossThread=sin(39.*surfaceUV.y-3.2*q.x+medium*3.)*.5+.5;
        diffuseColor.rgb*=.86+.22*thread+.12*crossThread;
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.035,.045),.61*vein);
        bumpHeight+=.11*thread+.14*crossThread;`,
      `float fibre=.5+.5*cos(19.*q.x+5.*surfaceUV.y+1.6*medium);
        float bundle=.5+.5*sin(4.4*q.x+3.*surfaceUV.y+medium);
        diffuseColor.rgb*=.69+.25*fibre+.27*bundle;
        bumpHeight+=.28*fibre+.32*bundle;`,
      `vec2 lanes=vec2(18.*surfaceUV.y+medium*.22,2.48*q.x+pores*.11);
        lanes.y+=.5*mod(floor(lanes.x),2.);
        vec2 box=abs(fract(lanes)-.5);
        float seam=smoothstep(.39,.52,max(box.x,box.y));
        float nucleus=1.-smoothstep(.09,.32,length(box*vec2(1.,1.35)));
        diffuseColor.rgb*=1.-.14*seam-.22*nucleus;
        bumpHeight+=.28*nucleus-.23*seam;`,
    ][layer];
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      pattern + "\n#include <roughnessmap_fragment>",
    );
  };
  return mat;
}

function wallModel(s: WallSample) {
  const d = diorama(),
    { track, width } = passage(s);
  const stops = s.vein ? [1, 0.886, 0.822, 0.78] : [1, 0.872, 0.714, 0.662];
  const colors = s.rich ? [0xc88472, 0x923a35, 0x742027] : [0x946878, 0x774051, 0x61172b];
  const cutColors = s.rich ? [0xf5b98e, 0xe57b63, 0xffae7c] : [0xe0a487, 0xb0696e, 0xe3927e];
  const updates: ((opening: number) => void)[] = [];
  const length = (2 * s.half) / s.radius;
  // Each coat has an outer and inner face, two lips and two annular
  // ends. No clipping plane or disappearing half cylinder.
  for (const [k, name] of ["outer", "media", "lining"].entries()) {
    const mat = coat(colors[k], k),
      edge = tissue(cutColors[k], "edge", 0.47, 9, 0.006);
    const r0 = stops[k] - 0.002,
      r1 = stops[k + 1];
    for (const side of ["outside", "inside", "top", "bottom", "start", "end"] as const) {
      const rim = side === "start" || side === "end",
        lip = side === "top" || side === "bottom";
      const strip = sheet(rim ? 4 : 72, lip ? 4 : 92);
      const m = d.add(name, new T.Mesh(strip.g, rim || lip ? edge : mat));
      m.renderOrder = k;
      const uv = strip.g.getAttribute("uv"),
        origin = v3();
      updates.push((opening) => {
        m.visible = !lip || opening > 0.001;
        if (!m.visible) return;
        for (let i = 0, z = 0; i <= strip.rows; i++) {
          const row = i / strip.rows,
            u = side === "start" ? 0 : side === "end" ? 1 : row;
          track.getPoint(u, origin);
          const gap =
            opening * [2.02, 1.7, 1.38][k] * Math.sqrt(smooth(0.064, 0.18, u) * smooth(0.125, 0.23, 1 - u));
          for (let j = 0; j <= strip.columns; j++, z++) {
            const col = j / strip.columns,
              t = side === "top" ? 1 : side === "bottom" ? 0 : col;
            const a = pi / 2 + gap + (2 * pi - 2 * gap) * t;
            const depth = rim ? row : lip ? col : side === "outside" ? 0 : 1;
            const wrinkle = 0.004 * sin(16 * a + u * 15) + 0.003 * sin(41 * a - u * 55);
            const r = width(u, a) * (r0 + (r1 - r0) * depth + wrinkle);
            strip.points.setXYZ(z, origin.x, origin.y + cos(a) * r, origin.z + sin(a) * r);
            uv.setXY(z, u, a);
            const fiber = 0.86 + 0.12 * cos(depth * 7 + 2 * u) + 0.05 * cos(103 * u + 3 * a);
            strip.color.setXYZ(z, fiber, fiber * 0.99, fiber * 0.93);
          }
        }
        uv.needsUpdate = true;
        strip.finish();
      });
    }
  }

  const count = 72;
  const red = tissue(s.rich ? 0xcf2419 : 0xa91322, "vessel", 0.32, 5, 0.0032);
  const blood = d.add("blood", new T.InstancedMesh(cellGeometry(), red, count));
  const marker = tissue(0xf43b18, "vessel", 0.31, 5, 0.004);
  marker.emissive.setHex(0x5d1100);
  const cell = d.add("traveller", new T.Mesh(blood.geometry, marker));
  const ring = d.add(
    "traveller",
    new T.Mesh(new T.TorusGeometry(0.48, 0.026, 8, 64), new T.MeshBasicMaterial({ color: 0xffcc69 })),
    cell,
  );
  ring.rotation.x = pi * 0.5;
  const shape = new T.Object3D(),
    color = new T.Color();
  for (let i = 0; i < count; i++)
    blood.setColorAt(
      i,
      color.setRGB(0.84 + 0.23 * noise(53 * i), 0.76 + 0.24 * noise(7 * i), 0.88 + 0.12 * noise(31 * i)),
    );
  const inner = new T.PointLight(0xffac8e, 0.94, 5, 1.4);
  inner.position.set(0, 0, 0.17);
  d.group.add(inner);
  let lastCut = -1,
    lastPhase = -1;
  return {
    ...d,
    pose(target: string, opening: number, phase: number) {
      if (opening !== lastCut) {
        lastCut = opening;
        for (const draw of updates) draw(opening);
      }
      d.focus(target);
      if (lastPhase === phase) return;
      lastPhase = phase;
      const travel = 0.17 + 0.64 * phase;
      track.getPoint(travel, cell.position);
      const size = width(travel, pi * 0.5) * stops[3];
      cell.position.z += 0.55 * size;
      cell.rotation.set(1.28 + 0.28 * sin(phase * 9), 0.13, 0.41 * cos(phase * 7));
      cell.scale.setScalar(0.58 * size);
      for (let i = 0; i < count; i++) {
        const lane = i % 6;
        const u = ((Math.floor(i / 6) + 0.93 * noise(17 * i)) / 12 + phase * (lane === 0 ? 1.32 : 1)) % 1;
        track.getPoint(u, shape.position);
        const angle = (lane * 2 * pi) / 5 + 0.75 * sin(4 * u + 3 * lane) + 0.47 * noise(i * 71);
        const radius = stops[3] * width(u, angle);
        const offset = radius * (lane === 0 ? 0.093 : 0.44 + 0.2 * noise(31 * i));
        shape.position.y += offset * cos(angle);
        shape.position.z += offset * sin(angle);
        if (Math.abs(u - travel) < 0.11 && shape.position.z > cell.position.z - 0.31) {
          shape.position.z -= 0.34 * smooth(0.11, 0, Math.abs(u - travel));
        }
        shape.rotation.set(0.55 + 2 * noise(i) + u * 3, 0.54 * cos(angle + 4 * u), angle + 1.48 * u);
        const scale = Math.min(0.415, radius * 0.56, length * 0.063) * (0.73 + 0.27 * noise(97 * i));
        shape.scale.setScalar(scale * Math.max(0.001, smooth(0, 0.047, Math.min(u, 1 - u))));
        shape.updateMatrix();
        blood.setMatrixAt(i, shape.matrix);
      }
      blood.instanceMatrix.needsUpdate = true;
      blood.boundingSphere = null;
    },
  };
}
export function wallWindow(body?: BodyMeshes): InteriorScene {
  const group = new T.Group();
  let shown = "",
    model: ReturnType<typeof wallModel> | undefined;
  return {
    group,
    connect(graph) {
      if (body) this.branches = circuitWalls(body, graph);
    },
    update(_f, _dt, _breath, target, opening, time = 0, _delayed, d) {
      const wall = d?.wallSample;
      if (!wall) return;
      if (!model || wall.id !== shown) {
        if (model) {
          model.group.removeFromParent();
          model.dispose();
        }
        shown = wall.id;
        model = wallModel(wall);
        group.add(model.group);
        group.userData.section = shown;
      }
      const tall = group.userData.viewportAspect < 0.94;
      group.rotation.z = tall ? -1.19 : -0.27;
      model.pose(target, opening, time);
    },
    pick(ray) {
      return model?.pick(ray);
    },
    dispose() {
      model?.dispose();
    },
  };
}

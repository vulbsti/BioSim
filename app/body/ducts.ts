import * as T from "three";
import { pi, sin, cos, v3, tissue } from "./tissue";

export type Point = [number, number, number];
export function conduit(points: Point[], radius: number | ((t: number) => number), steps = 48, sides = 12) {
  const path = new T.CatmullRomCurve3(points.map((p) => v3(...p)));
  const g = new T.TubeGeometry(path, steps, 1, sides, false);
  const a = g.attributes.position;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      center = path.getPointAt(t);
    const r = typeof radius === "number" ? radius : radius(t);
    for (let j = 0; j <= sides; j++) {
      const k = i * (sides + 1) + j;
      const p = v3().fromBufferAttribute(a, k).sub(center).multiplyScalar(r).add(center);
      a.setXYZ(k, p.x, p.y, p.z);
    }
  }
  g.computeVertexNormals();
  return g;
}

// A traveling highlight inside the wall of an actual duct. Phase is an
// independent display cycle, so freezing motion never changes the balance.
export function current(color: number, light: number, turns: number, roughness = 0.29, striped = false) {
  const paint = tissue(color, striped ? "edge" : "vessel", roughness, 0.66);
  const base = paint.onBeforeCompile;
  const time = { value: 0 },
    amount = { value: 0 };
  paint.customProgramCacheKey = () => "fluid-route-" + turns + "-" + light + "-" + striped;
  paint.onBeforeCompile = function (shader, renderer) {
    base.call(this, shader, renderer);
    Object.assign(shader.uniforms, {
      flowTime: time,
      flowAmount: amount,
      flowLight: { value: new T.Color(light) },
    });
    shader.fragmentShader =
      "uniform float flowTime,flowAmount;uniform vec3 flowLight;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
      #include <emissivemap_fragment>
      float turn=surfaceUV.y*6.283185;
      float a=surfaceUV.x*${turns.toFixed(3)}-flowTime;
      float streak=.5+.5*sin(6.283185*a+cos(3.*turn-1.4*a)+.12*sin(9.*turn));
      float liquid=pow(streak,3.5);
      ${
        striped
          ? `float ray=.5+.5*sin(9.*turn+.28*cos(8.*surfaceUV.x));
      diffuseColor.rgb*=1.-.35*ray;
      liquid*=.1+.86*pow(ray,2.0);`
          : ""
      }
      totalEmissiveRadiance+=flowLight*flowAmount*(.1+.66*liquid);
      diffuseColor.rgb=mix(diffuseColor.rgb,flowLight,flowAmount*(.15+.4*liquid));
    `,
      );
  };
  return {
    paint,
    seek(seconds: number, strength: number, speed: number) {
      time.value = seconds * speed;
      amount.value = strength;
    },
    update(seconds: number, strength: number, speed: number) {
      time.value += seconds * speed;
      amount.value = strength;
    },
  };
}

// An open tube facing the viewer along a path laid out in the XY plane.
export function channelWall(path: T.CatmullRomCurve3, radius: number, steps: number, arc: number) {
  const g = new T.BufferGeometry(),
    segments = 20;
  const p: number[] = [],
    uv: number[] = [],
    indices: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps,
      pt = path.getPointAt(t),
      tangent = path.getTangentAt(t);
    const right = v3(-tangent.y, tangent.x, 0).normalize(),
      out = tangent.clone().cross(right);
    for (let j = 0; j <= segments; j++) {
      const a = pi * (1 - arc) + (j * 2 * pi * arc) / segments;
      const k = i * (segments + 1) + j;
      const v = pt
        .clone()
        .addScaledVector(right, radius * sin(a))
        .addScaledVector(out, radius * cos(a));
      p.push(v.x, v.y, v.z);
      uv.push(t, j / segments);
      if (i && j) indices.push(k - segments - 2, k - 1, k, k, k - segments - 1, k - segments - 2);
    }
  }
  g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

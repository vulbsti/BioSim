import * as T from "three";
import { endothelium, coronaryDisc, bloodPaint } from "../body/arteryLining";
import { tissue } from "../body/tissue";
import { passage, radiusAt, start, end, type Circulation } from "./model";
import { contour, lumenView, shells, type Layer, type Angle, type ArteryPart } from "./coronary";

const grain = `
varying vec3 samplePoint;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float n(vec3 x){
  vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);
  return mix(mix(mix(h(p),h(p+vec3(1,0,0)),f.x),mix(h(p+vec3(0,1,0)),h(p+vec3(1,1,0)),f.x),f.y),
   mix(mix(h(p+vec3(0,0,1)),h(p+vec3(1,0,1)),f.x),mix(h(p+vec3(0,1,1)),h(p+1.),f.x),f.y),f.z);
}
`;
function mural(name: Exclude<Layer, "lining">) {
  const materials = { lining: 0xd66a60, cap: 0xffc09b, plaque: 0xf4af49, muscle: 0xb4464a, outer: 0xd9816d };
  const paint = new T.MeshStandardMaterial({
    color: materials[name],
    side: T.DoubleSide,
    roughness: name === "cap" ? 0.37 : 0.49,
  });
  paint.customProgramCacheKey = () => "coronary-" + name;
  const detail = {
    muscle: `
    float fibres=.5+.5*cos(124.*p.x+sin(24.*p.y+.54*medium)+22.*large);
    diffuseColor.rgb*=.72+.46*fibres;
    diffuseColor.rgb+=vec3(.14,.031,.022)*smoothstep(.4,.77,n(p*vec3(59.,6.,5.)));
   `,
    plaque: `
    float pool=smoothstep(.4,.64,medium)*smoothstep(.21,.72,large);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.82,.31,.02),pool);
    diffuseColor.rgb+=vec3(.48,.39,.12)*smoothstep(.69,.87,n(26.*p+large));
    diffuseColor.rgb*=.72+.44*small;
   `,
    outer: `
    float vein=1.-smoothstep(.01,.035,abs(n(p*vec3(.82,2.,2.)+medium*.1)-.52));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.25,.013,.018),.52*vein);
    diffuseColor.rgb*=.86+.14*sin(23.*p.x+31.*large);
   `,
    cap: `diffuseColor.rgb*=.93+.11*cos(104.*p.y+37.*large+8.*medium);`,
  };
  paint.onBeforeCompile = (shader) => {
    shader.vertexShader =
      "varying vec3 samplePoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n samplePoint=position;",
      );
    shader.fragmentShader =
      grain +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `
    #include <color_fragment>
    vec3 p=samplePoint;
    float large=n(3.7*p), medium=n(13.*p+large), small=n(54.*p+.6*medium);
    diffuseColor.rgb*=.64+.24*large+.27*medium+.24*small;
    ${detail[name]}
    `,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `
    #include <normal_fragment_maps>
    float relief=medium*.003+small*.002;
    vec3 r1=cross(dFdy(-vViewPosition),normal),r2=cross(normal,dFdx(-vViewPosition));
    float det=dot(dFdx(-vViewPosition),r1);
    normal=normalize(normal-sign(det)*(r1*dFdx(relief)+r2*dFdy(relief))/max(.0000001,abs(det)));
    `,
        );
  };
  return paint;
}

// Connect adjacent contours to make separately inspectable solid layers.
// Duplicate the borders at each cut to keep their normals crisp.
function shell(layer: Layer, group: T.Group) {
  const nx = 88,
    nt = 52,
    edge = shells.indexOf(layer);
  const geo = new T.BufferGeometry(),
    indices: number[] = [];
  const corners: number[][] = [];
  const grid = (rows: number, cols: number, corner: (i: number, j: number) => number[]) => {
    for (let i = 0; i <= rows; i++)
      for (let j = 0; j <= cols; j++) {
        const k = corners.push(corner(i, j)) - 1;
        if (i && j) indices.push(k - cols - 2, k - cols - 1, k, k, k - 1, k - cols - 2);
      }
  };
  for (const k of [0, 1]) {
    grid(nx, nt, (i, j) => [i, j, k]);
    grid(nx, 1, (i, j) => [i, nt * k, j]);
    grid(nt, 1, (i, j) => [nx * k, i, j]);
  }
  const xyz = new T.BufferAttribute(new Float32Array(3 * corners.length), 3).setUsage(T.DynamicDrawUsage);
  geo.setAttribute("position", xyz);
  geo.setIndex(indices);
  const deposit = layer === "cap" || layer === "plaque" ? new Uint8Array(corners.length) : undefined;
  const uv =
    layer === "lining"
      ? new T.BufferAttribute(new Float32Array(2 * corners.length), 2).setUsage(T.DynamicDrawUsage)
      : null;
  const mat = layer === "lining" ? tissue(0xb14a42, "vessel", 0.41, 6.8, 0.014) : mural(layer);
  if (uv) {
    geo.setAttribute("uv", uv);
    endothelium(mat);
  }
  const mesh = new T.Mesh(geo, mat);
  mesh.name = layer;
  group.add(mesh);
  return {
    mesh,
    shape(radius: number, arc: number, until: number, inside: boolean) {
      mesh.visible = radius < 1 || (layer !== "cap" && layer !== "plaque");
      if (!mesh.visible) return;
      // Stretch the last few rings into the haze past the visible exit.
      const along = (i: number) =>
        start + (i / nx) * (until - start) + (inside && i > nx - 9 ? 9 * ((i - (nx - 9)) / 9) ** 3 : 0);
      const cross = Array.from({ length: nx + 1 }, (_, i) => {
        const x = along(i);
        return [contour(x, radius, edge), contour(x, radius, edge + 1)];
      });
      corners.forEach(([i, j, k], m) => {
        const a = -arc + ((Math.PI + arc * 2) * j) / nt,
          { r, y } = cross[i][k];
        const x = along(i);
        const relief = (0.005 + (0.012 * edge) / 5) * Math.sin(9 * x + 6 * a) * Math.sin(13 * x - 4 * a);
        const rim =
          edge === 1 || edge === 2 ? Math.min(0.00065, 0.06 * (cross[i][1].r - cross[i][0].r)) : 0.00065;
        const d = r + (edge + k === 5 ? relief : 0) + (k ? -rim : rim);
        xyz.setXYZ(m, x, y - d * Math.cos(a), -d * Math.sin(a));
        uv?.setXY(m, (x - start) / (end - start), a / (2 * Math.PI));
        if (deposit) {
          // Together the cap and core taper in both directions. Omit
          // unresolved thickness at the opposite wall and beyond the
          // shoulders. Otherwise a coincident film fills the entire
          // segment when the rest of the artery becomes transparent.
          deposit[m] = (1 - radiusAt(x, radius)) * (1 + Math.cos(a)) > 0.022 * (1 - radius) ? 1 : 0;
        }
      });
      if (deposit) {
        const index = geo.index!;
        let count = 0;
        for (let i = 0; i < indices.length; i += 3) {
          const a = indices[i],
            b = indices[i + 1],
            c = indices[i + 2];
          if (!(deposit[a] || deposit[b] || deposit[c])) continue;
          index.setX(count++, a);
          index.setX(count++, b);
          index.setX(count++, c);
        }
        // Keep a fixed buffer. Exclude unused triangles from normals as well.
        index.array.fill(0, count);
        index.needsUpdate = true;
        geo.setDrawRange(0, count);
      }
      if (uv) uv.needsUpdate = true;
      xyz.needsUpdate = true;
      geo.computeVertexNormals();
      geo.boundingSphere = null;
    },
  };
}

export function artery() {
  const group = new T.Group();
  const layers = shells.map((name) => shell(name, group));
  const geo = coronaryDisc().scale(0.105, 0.105, 0.105),
    material = bloodPaint();
  const cells = new T.InstancedMesh(geo, material, 505);
  cells.frustumCulled = false;
  cells.name = "blood";
  group.add(cells);
  const ambient = new T.HemisphereLight(0xffdfd7, 0x4d1f21, 1.12);
  const key = new T.DirectionalLight(0xffe6de, 1.8);
  key.position.set(-2, 6, 3);
  const rim = new T.DirectionalLight(0xff8467, 2.5);
  rim.position.set(2, 3, -4);
  group.add(ambient, key, rim);
  const m = new T.Object3D();
  let seed = 189;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tracers = Array.from({ length: cells.count }, () => ({
    u: rand(),
    angle: rand() * 2 * Math.PI,
    r: Math.sqrt(rand()),
    turn: rand() * 4,
    spin: rand() - 0.5,
    size: 0.73 + rand() * 0.55,
  }));

  const all = [...layers.map((l) => l.mesh), cells];
  const lamp = new T.PointLight(0xffbc9d, 0, 7, 1.2);
  lamp.position.set(-1.4, 0.05, 0.24);
  group.add(lamp);
  let previous = "",
    chosen: ArteryPart | null = null,
    tube = passage(1);
  return {
    group,
    pick(ray: T.Raycaster) {
      const hits = ray.intersectObjects(
        all.filter((o) => o.visible),
        false,
      );
      return (hits[0]?.object.name as ArteryPart | undefined) ?? null;
    },
    update(
      model: Circulation,
      travel: number,
      mode: Angle = "length",
      opening = 100,
      part: ArteryPart | null = null,
      position = 0,
    ) {
      const { radius } = model;
      const arc = 0.5 * Math.PI * (mode === "length" ? 1 - opening / 100 : 1);
      const until = mode === "cross" ? 0 : end;
      const profile = [radius, arc, mode].join("/");
      if (profile !== previous) {
        previous = profile;
        for (const layer of layers) layer.shape(radius, arc, until, mode === "inside");
        group.rotation.z = mode === "length" ? -0.18 : 0;
        if (mode !== "inside") lamp.intensity = 0;
        tube = passage(radius);
      }
      const inside = mode === "inside",
        seat = lumenView(position, radius);
      const { x: eye, y: center } = seat;
      if (inside) {
        group.rotation.z = -seat.angle;
        group.position.set(-eye, -center, 0).applyQuaternion(group.quaternion);
        lamp.position.set(eye + 0.17 * seat.width, center + 0.04 * seat.width, 0);
        lamp.intensity = (0.36 + 0.78 * seat.width) * seat.width;
      } else group.position.set(0, 0, 0);
      if (chosen !== part) {
        chosen = part;
        for (const o of all) {
          const fade = !!part && o.name !== part;
          o.material.transparent = fade;
          o.material.opacity = fade ? (o === cells ? 0.12 : 0.046) : 1;
          o.material.depthWrite = !fade;
          o.material.needsUpdate = true;
        }
      }
      let n = 0;
      const count = Math.round((tracers.length * tube.total) / (end - start));
      for (let i = 0; i < count; i++) {
        const c = tracers[i];
        const x = tube.position((((c.u + (travel * (1.1 - 0.2 * c.r * c.r)) / tube.total) % 1) + 1) % 1);
        if (x > until - 0.1 * c.size) continue;
        const r = radiusAt(x, radius);
        // The same radial margin keeps the enlarged discs away from the sloping shoulder.
        const off = c.r * Math.max(0, r - 0.158 * c.size);
        const z = off * Math.sin(c.angle);
        if (mode === "length" && arc < 1.567 && z > off * Math.sin(arc) - 0.085 * c.size * Math.cos(arc))
          continue;
        // Keep the camera clear and avoid stacking distant cells in
        // front of the exit. These enlarged tracers represent flow.
        const near = inside
          ? T.MathUtils.smoothstep(
              Math.hypot(x - eye, 1 - r + off * Math.cos(c.angle) - center, z),
              0.125,
              0.55,
            ) *
            (0.54 + 0.42 * r) *
            (1 - 0.7 * T.MathUtils.smoothstep(x - eye, 1.5, 3.3))
          : 1;
        if (near === 0) continue;
        m.position.set(x, 1 - r + off * Math.cos(c.angle), z);
        m.rotation.set(c.turn + c.spin * travel, c.angle, c.turn + 0.23 * travel);
        m.scale.setScalar(c.size * near * Math.max(0, Math.min(1, (x - start) * 6, (until - x) * 6)));
        m.updateMatrix();
        cells.setMatrixAt(n++, m.matrix);
      }
      cells.count = n;
      cells.instanceMatrix.needsUpdate = true;
      cells.boundingSphere = null;
    },
    dispose() {
      for (const m of all) {
        m.material.dispose();
        m.geometry.dispose();
      }
      cells.dispose();
    },
  };
}

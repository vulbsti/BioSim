import * as T from "three";
import type { BodyMeshes } from "./anatomy";
import { protein } from "./muscleProteins";
import { portalVeinId } from "./insulinRoute";
import type { WallSample } from "./wallSample";
import { circuitWalls } from "./oxygenCircuit";
import { cellGeometry } from "./micro";
import { cellAperture, cellContents, inCellRadius } from "./inCell";
import { boundSites } from "./bloodStudy";
import type { HeartWindow } from "./heartCargo";
import { passageEye } from "./insideBend";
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
      `// A winding, staggered cell mosaic. Use an integer number of
        // cells around the circumference so the join closes smoothly.
        float rib=sin(12.*surfaceUV.y+q.x*.7+2.5*medium);
        vec2 lanes=vec2(43.*surfaceUV.y/6.28318530718, .49*q.x);
        lanes+=vec2(.75*marbling+.38*medium+.134*rib,1.04*medium+.26*pores);
        vec2 grid=floor(lanes);
        float nearest=5.,nextTo=5.,hue=.5;
        vec2 offset=vec2(0.);
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
          vec2 tile=grid+vec2(float(i),float(j));
          vec2 seed=vec2(mod(tile.x,43.),tile.y);
          vec2 rand2=fract(sin(vec2(dot(seed,vec2(17.31,19.73)),dot(seed,vec2(5.72,49.37))))*3467.28);
          vec2 rel=tile+.5+.82*(rand2-.5)-lanes;
          float dd=dot(rel,rel);
          if(dd<nearest){
            nextTo=nearest;nearest=dd;offset=rel;hue=rand2.x;
          }else nextTo=min(nextTo,dd);
        }
        float gap=sqrt(nextTo)-sqrt(nearest);
        float seam=1.-smoothstep(.0,.087,gap);
        vec2 core=offset+vec2(.06*sin(19.*hue),.039*cos(48.*hue));
        float nuc=length(core*vec2(1.25,1.08));
        float nucleus=(1.-smoothstep(.085,.195,nuc))*smoothstep(0.,.18,gap);
        float bump=exp(-21.*nuc*nuc)*smoothstep(0.,.21,gap);
        float resolve=1.-smoothstep(.20,.68,length(fwidth(lanes)));
        diffuseColor.rgb*=1.+resolve*(.25*(hue-.55)-.16*seam-.33*nucleus+.049*rib+.13*(speck-.5));
        diffuseColor.rgb+=resolve*(vec3(.011,.004,.012)*nucleus+vec3(.031,.003,.006)*bump);
        bumpHeight+=resolve*(1.06*bump+.27*nucleus-.16*seam+.09*rib);`,
    ][layer];
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      pattern + "\n#include <roughnessmap_fragment>",
    );
  };
  return mat;
}

// The same biconcave surface turns edge-on and face-on. Keep a faint
// blush through the thin middle, with a darker band at the thick rim.
function redMembrane(rich: boolean, marked = false) {
  const mat = tissue(
    rich ? (marked ? 0xc42219 : 0xac1716) : marked ? 0xa01220 : 0x891225,
    "vessel",
    0.39,
    15,
    0.0019,
  );
  const original = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "red-membrane";
  mat.onBeforeCompile = (shader, renderer) => {
    original.call(mat, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      float distFromAxis=length(posLocal.xz)/.48;
      float dimple=1.-smoothstep(.12,.55,distFromAxis);
      float hem=1.-smoothstep(.0,.25,abs(distFromAxis-.78));
      diffuseColor.rgb*=1.-.23*hem;
      diffuseColor.rgb+=vec3(.18,.032,.014)*dimple;
      totalEmissiveRadiance+=vec3(.102,.018,.006)*dimple;
      #include <roughnessmap_fragment>`,
    );
  };
  return mat;
}

// Suspended cells farther down the open lumen lose contrast. Leave the
// enlarged cutaway and the selected protein in their normal lighting.
function inPlasma(mat: T.MeshStandardMaterial, inside: { value: boolean }) {
  const original = mat.onBeforeCompile,
    program = mat.customProgramCacheKey();
  mat.customProgramCacheKey = () => program + "-plasma";
  mat.onBeforeCompile = (shader, renderer) => {
    original.call(mat, shader, renderer);
    shader.uniforms.inLumen = inside;
    shader.fragmentShader =
      "uniform bool inLumen;\n" +
      shader.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      if(inLumen){
        float through=length(vViewPosition);
        float veil=1.-exp(-.26*max(0.,through-.57));
        outgoingLight=mix(outgoingLight,vec3(.035,.0021,.0052),veil);
      }
      #include <opaque_fragment>`,
      );
  };
}

export function wallModel(s: WallSample, sample?: "pancreas" | "skin" | "shared") {
  const d = diorama(),
    { track, width } = passage(s);
  const stops = s.vein ? [1, 0.886, 0.822, 0.78] : [1, 0.872, 0.714, 0.662];
  const inside = { value: false };
  const colors = s.rich ? [0xc88472, 0x923a35, 0x83252a] : [0x946878, 0x774051, 0x70182c];
  const cutColors = s.rich ? [0xf5b98e, 0xe57b63, 0xffae7c] : [0xe0a487, 0xb0696e, 0xe3927e];
  const updates: ((opening: number, ride: boolean) => void)[] = [];
  const length = (2 * s.half) / s.radius;
  // Each coat has an outer and inner face, two lips and two annular
  // ends. No clipping plane or disappearing half cylinder.
  for (const [k, name] of ["outer", "media", "lining"].entries()) {
    const mat = coat(colors[k], k),
      edge = tissue(cutColors[k], "edge", 0.47, 9, 0.006);
    if (k === 2) inPlasma(mat, inside);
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
      updates.push((opening, ride) => {
        m.visible = ride ? k === 2 && side === "inside" : !lip || opening > 0.001;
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
        if (!lip && !rim && opening === 0) {
          // The two edges share positions but have distinct UVs.
          const normals = strip.g.getAttribute("normal");
          const a = v3(),
            b = v3();
          for (let i = 0; i <= strip.rows; i++) {
            const start = i * (strip.columns + 1),
              end = start + strip.columns;
            a.fromBufferAttribute(normals, start).add(b.fromBufferAttribute(normals, end)).normalize();
            normals.setXYZ(start, a.x, a.y, a.z);
            normals.setXYZ(end, a.x, a.y, a.z);
          }
          normals.needsUpdate = true;
        }
      });
    }
  }

  const portal = sample !== undefined || s.id === portalVeinId;
  const count = 72;
  const red = redMembrane(s.rich);
  inPlasma(red, inside);
  const blood = d.add("blood", new T.InstancedMesh(cellGeometry(), red, count));
  // Use the same insulin fold as the receptor and the muscle. The
  // tracked protein and the smaller examples are separately enlarged.
  const marker = portal ? tissue(0x34f1d1, "fluid", 0.26, 3, 0.003) : redMembrane(s.rich, true);
  marker.emissive.setHex(portal ? 0x0acda8 : 0x3c0704);
  marker.emissiveIntensity = portal ? 0.66 : 1;
  const molecule = (distant: boolean) => {
    const fold = protein("D", distant).center();
    fold.computeBoundingSphere();
    const scale = 1 / fold.boundingSphere!.radius;
    return fold.scale(scale, scale, scale);
  };
  const cell = d.add(
    portal ? "insulin" : "traveller",
    new T.Mesh(portal ? molecule(false) : blood.geometry, marker),
  );
  if (!portal) {
    const ring = d.add(
      "traveller",
      new T.Mesh(new T.TorusGeometry(0.484, 0.014, 8, 72), new T.MeshBasicMaterial({ color: 0xffcc69 })),
      cell,
    );
    ring.rotation.x = pi * 0.5;
  }
  // Route comparisons show one example from each origin. They have no
  // modeled concentration and must never populate the portal pool.
  const other = sample === "shared" ? d.add("insulin", new T.Mesh(cell.geometry, marker.clone())) : undefined;
  const gold = sample === "pancreas" ? marker : other?.material;
  if (gold) {
    gold.color.setHex(0xffbc31);
    gold.emissive.setHex(0xff8105);
  }
  const examples =
    portal && !sample ? d.add("insulin", new T.InstancedMesh(molecule(true), marker.clone(), 53)) : undefined;
  if (examples) examples.material.emissiveIntensity = 0.42;
  const hormoneAt = v3(),
    instance = v3();
  const blockers = portal ? Array.from({ length: count }, () => new T.Sphere()) : [];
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
  const far = d.add(
    "",
    new T.Mesh(
      new T.SphereGeometry(16, 16, 12),
      new T.MeshBasicMaterial({ color: 0x330710, side: T.BackSide }),
    ),
  );
  const backdrop = new Set<T.Material>([far.material]);
  const aperture = portal ? undefined : cellAperture(marker);
  const facing = new T.Quaternion();
  let contents: ReturnType<typeof cellContents> | undefined;
  let lastCutaway = 0,
    lastProtein = 0,
    lastSites = 0;
  const eye = v3(),
    sight = v3(),
    back = v3(),
    right = v3(),
    up = v3(),
    pivot = v3(),
    frame = new T.Matrix4();
  const delta = v3();
  let lastSignal = -1,
    lastCut = -1,
    lastRide = false,
    lastPhase = -1;
  return {
    ...d,
    cell,
    pick(ray: T.Raycaster) {
      const protein = contents?.hit(ray);
      if (protein && lastCutaway >= 38) return protein;
      const first = d.firstHit(ray);
      if (first?.object.name === "bound" || first?.object.name.startsWith("globin-")) return "traveller";
      if (portal && cell.visible) {
        // A ray through the gap between two coils still identifies the
        // protein. The near coat wins whenever the wall covers it.
        cell.getWorldPosition(hormoneAt);
        const r = cell.scale.x;
        if (
          ray.ray.distanceSqToPoint(hormoneAt) < r * r &&
          (!first || first.distance >= ray.ray.origin.distanceTo(hormoneAt) - r)
        )
          return "insulin";
      }
      return first?.object.name;
    },
    pose(
      target: string,
      opening: number,
      phase: number,
      ride: boolean,
      signal: number,
      inspect?: HeartWindow,
    ) {
      inside.value = ride;
      if (opening !== lastCut || ride !== lastRide) {
        lastCut = opening;
        for (const draw of updates) draw(opening, ride);
      }
      d.focus(target, backdrop);
      const section = ride && !portal && target === "traveller" ? inspect : undefined;
      const cutaway = section?.cut ?? 0,
        protein = section?.protein ?? 0,
        sites = section?.sites ?? 0;
      if (
        lastPhase === phase &&
        ride === lastRide &&
        lastSignal === signal &&
        lastCutaway === cutaway &&
        lastProtein === protein &&
        lastSites === sites
      )
        return;
      lastCutaway = cutaway;
      lastProtein = protein;
      lastSites = sites;
      lastSignal = signal;
      lastRide = ride;
      lastPhase = phase;
      const travel = 0.17 + 0.64 * phase;
      track.getPoint(travel, cell.position);
      const size = width(travel, pi * 0.5) * stops[3];
      cell.position.z += 0.55 * size;
      cell.rotation.set(
        1.19 + 0.32 * sin(phase * 7.6),
        -0.22 + 1.1 * sin(phase * 6.05 + 0.07),
        -0.34 + 0.27 * cos(phase * 8.5),
        "YXZ",
      );
      cell.scale.setScalar((sample ? (sample === "shared" ? 0.3 : 0.39) : portal ? 0.27 : 0.58) * size);
      if (portal) {
        cell.visible = signal > 0;
        cell.position.y += 0.054 * sin(14 * phase);
        cell.rotation.set(0.5 * sin(11 * phase), 4 * phase, 0.37 + 1.25 * phase);
      }
      if (other) {
        other.position.copy(cell.position);
        cell.position.y += 0.22 * size;
        other.position.y -= 0.29 * size;
        other.position.x += 0.21;
        other.rotation.set(0.9, phase * 7.3, 1.2);
        other.scale.copy(cell.scale);
      }
      // The same cell, section and clock in both views. Place the eye a
      // short distance behind the cell and aim the default view at it.
      // A drag offsets that view relative to the direction of travel.
      far.visible = ride;
      if (ride) {
        track.getPoint(Math.max(0.038, travel - (portal ? 0.68 : 0.84) / length), eye);
        eye.z += (portal ? -0.11 : 0.25) * size;
        sight.copy(cell.position).sub(eye);
        back.copy(sight).normalize().negate();
        right.set(0, 1, 0).cross(back).normalize();
        up.crossVectors(back, right);
        pivot.copy(eye).addScaledVector(back, -passageEye.radius);
        frame
          .makeBasis(right, up, back)
          .setPosition(pivot)
          .invert()
          .decompose(d.group.position, d.group.quaternion, d.group.scale);
        inner.position
          .copy(eye)
          .addScaledVector(sight, 0.3)
          .addScaledVector(up, 0.32)
          .addScaledVector(right, 0.32);
        inner.intensity = 0.54;
        if (cutaway) {
          // Enlarge toward the observer along the line of sight. The
          // vessel, camera, clock and centre of the disc stay in place.
          const reveal = smooth(0, 0.51, cutaway / 100);
          facing.setFromRotationMatrix(frame.makeBasis(right, back, delta.copy(up).negate()));
          cell.quaternion.slerp(facing, reveal);
          cell.position.addScaledVector(sight, -0.42 * reveal);
          cell.scale.lerp(delta.setScalar(0.79 * size), reveal);
        }
      } else {
        d.group.position.set(0, 0, 0);
        d.group.quaternion.identity();
        inner.position.set(0, 0, 0.17);
        inner.intensity = 0.94;
      }
      if (cutaway) {
        contents ??= cellContents(d, d.group, cell.geometry);
        const cut = cutaway / 100,
          radius = inCellRadius(cut) * cell.scale.x;
        aperture?.(radius);
        contents.show(cell, cut, protein, sites, phase, radius);
      } else {
        aperture?.(0);
        contents?.hide();
      }
      for (let i = 0; i < count; i++) {
        const lane = i % 6;
        // Stagger the enlarged neighbours. Keep space between successive
        // discs on each streamline and let cells in the core move past.
        const row = Math.floor(i / 6);
        const drift = lane === 0 ? 1.24 : 0.81 + 0.19 * noise(7 * lane);
        const u = ((row + noise(39 * lane) + 0.28 * (noise(17 * i) - 0.5)) / 12 + phase * drift) % 1;
        track.getPoint(u, shape.position);
        const angle = (lane * 2 * pi) / 5 + 0.19 * sin(5 * u + 1.1 * lane) + 0.4 * (noise(i * 71) - 0.5);
        const radius = stops[3] * width(u, angle);
        const offset = radius * (lane === 0 ? 0.051 : 0.53 + 0.16 * noise(31 * i));
        shape.position.y += offset * cos(angle);
        shape.position.z += offset * sin(angle);
        shape.rotation.set(
          0.35 + 1.8 * noise(i) + u * (3 + 4 * noise(21 * i)),
          0.92 * cos(angle + 5 * u),
          angle + 2.15 * u,
        );
        const scale = Math.min(0.397, radius * 0.51, length * 0.06) * (0.77 + 0.23 * noise(97 * i));
        // Keep enlarged neighbours from crossing the observer or hiding
        // the marked cell. Only scale those near this short sight line.
        let clear = portal
          ? 1
          : smooth(
              cell.scale.x * 0.45,
              cell.scale.x * 0.51 + scale * 0.51,
              shape.position.distanceTo(cell.position),
            );
        if (ride) {
          delta.copy(shape.position).sub(eye);
          const at = T.MathUtils.clamp(delta.dot(sight) / sight.lengthSq(), 0, 1);
          const gap = delta.addScaledVector(sight, -at).length();
          clear *= smooth(0.06 + 0.105 * at, 0.3 + 0.095 * at, gap);
        }
        if (portal)
          clear *= smooth(
            cell.scale.x + 0.055,
            cell.scale.x + 0.21,
            shape.position.distanceTo(cell.position),
          );
        if (other)
          clear *= smooth(
            other.scale.x + 0.055,
            other.scale.x + 0.21,
            shape.position.distanceTo(other.position),
          );
        shape.scale.setScalar(scale * Math.max(0.001, clear * smooth(0, 0.047, Math.min(u, 1 - u))));
        if (portal) blockers[i].set(shape.position, shape.scale.x * 0.47);
        shape.updateMatrix();
        blood.setMatrixAt(i, shape.matrix);
      }
      blood.instanceMatrix.needsUpdate = true;
      blood.boundingSphere = null;
      if (examples) {
        // A monotonically increasing illustration of the existing
        // portal compartment. Only the amount changes with the meal.
        const density = (53 * signal) / (signal + 5);
        let visible = 0;
        for (let i = 0; i < Math.ceil(density); i++) {
          const a = i * 2.39996 + 0.16 * sin(phase * 5 + i);
          const u = (noise(13 * i + 12.4) + phase * (0.65 + 0.19 * noise(i + 13))) % 1;
          track.getPoint(u, instance);
          const rho = width(u, a) * stops[3] * (0.14 + 0.65 * noise(i + 18.3));
          instance.y += rho * cos(a);
          instance.z += rho * sin(a);
          let gap = instance.distanceTo(cell.position) - cell.scale.x;
          for (const b of blockers) gap = Math.min(gap, b.distanceToPoint(instance));
          if (ride) gap = Math.min(gap, instance.distanceTo(eye) - 0.18);
          const r =
            (0.033 + 0.031 * noise(i + 26)) *
            smooth(0, 0.065, Math.min(u, 1 - u)) *
            smooth(0, 0.078, gap) *
            Math.min(1, density - i);
          if (r < 0.001) continue;
          shape.position.copy(instance);
          shape.scale.setScalar(r);
          shape.rotation.set(a + phase * 1.72, 0.9 * sin(3.1 * i + phase * 5), u * 11);
          shape.updateMatrix();
          examples.setMatrixAt(visible++, shape.matrix);
        }
        examples.count = visible;
        examples.instanceMatrix.needsUpdate = true;
        examples.boundingSphere = null;
      }
    },
  };
}
export function wallWindow(body?: BodyMeshes): InteriorScene {
  const group = new T.Group(),
    follow = new T.Vector3();
  let shown = "",
    model: ReturnType<typeof wallModel> | undefined;
  return {
    group,
    follow,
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
      const ride = !!d?.lumen;
      group.rotation.z = ride ? 0 : tall ? -1.19 : -0.27;
      model.pose(
        target,
        ride ? 0 : opening,
        time,
        ride,
        d?.portalSignal ? _f.portalInsulin : 0,
        d?.cellWindow
          ? { ...d.cellWindow, sites: boundSites(_f, wall.rich ? "arterial" : "venous") }
          : undefined,
      );
      // Keep the moving fold within the round body window, with
      // enough drift against the lining to show its direction.
      if (d?.portalSignal && !ride) {
        model.cell.getWorldPosition(follow).multiplyScalar(0.72);
        follow.z = 0;
      }
    },
    pick(ray) {
      return model?.pick(ray);
    },
    dispose() {
      model?.dispose();
    },
  };
}

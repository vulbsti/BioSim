import * as T from "three";
import { tissue, noise, cos, sin } from "./tissue";
import { scatter, type Section } from "./cells";

// The reference outlines the gland. Approximate the nested bands by
// distance from this actual cut edge. No histology was measured here.
export const layers = ["capsule", "salt", "cords", "net", "core"];
const bands = [0.34, 1.46, 4.85, 6.27];
export function adrenocorticalField(border: T.Vector2[]) {
  const vertices: T.Vector2[] = [];
  const segments = border.map((a, i) => {
    const b = border[(i + 1) % border.length],
      dx = b.x - a.x,
      dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    for (let j = 0; j < len / 0.2; j++) vertices.push(a.clone().lerp(b, (j * 0.2) / len));
    return { a, b, dx, dy };
  });

  const n = 448,
    height = 352,
    scale = 7;
  const data = new Uint8Array(n * height * 4);
  // Rasterize each row once for both the vessel mask and the picker.
  for (let j = 0; j < height; j++) {
    const y = (j + 0.5) / scale - 24;
    const crossings: number[] = [];
    for (const { a, b, dx, dy } of segments)
      if (a.y > y !== b.y > y) crossings.push(((y - a.y) * dx) / dy + a.x);
    crossings.sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      const start = Math.ceil((crossings[i] + 34) * scale - 0.5),
        end = Math.ceil((crossings[i + 1] + 34) * scale - 0.5);
      for (let k = start; k < end; k++) data[(j * n + k) * 4 + 3] = 255;
    }
  }
  const within = (x: number, y: number) => {
    const i = Math.floor((x + 34) * scale),
      j = Math.floor((y + 24) * scale);
    return i >= 0 && i < n && j >= 0 && j < height && data[(j * n + i) * 4 + 3] === 255;
  };
  const texture = new T.DataTexture(data, n, height);
  texture.magFilter = T.LinearFilter;
  texture.minFilter = T.LinearFilter;
  // Store only the nearest boundary point within the thickness of the
  // longest cortex. A small stamp per sample also works at the two tips.
  const squared = new Float32Array(n * height).fill(1e5);
  for (const v of vertices) {
    const x = (v.x + 34) * scale - 0.5,
      y = (v.y + 24) * scale - 0.5;
    for (let j = Math.max(0, Math.floor(y) - 56); j <= Math.min(height - 1, Math.ceil(y) + 56); j++) {
      const dy = j - y;
      for (let i = Math.max(0, Math.floor(x) - 56); i <= Math.min(n - 1, Math.ceil(x) + 56); i++) {
        const dx = i - x,
          k = i + j * n,
          d = dx * dx + dy * dy;
        if (d >= squared[k]) continue;
        squared[k] = d;
        data[4 * k + 1] = Math.round(dx * 2 + 128);
        data[4 * k + 2] = Math.round(dy * 2 + 128);
      }
    }
  }
  for (let i = 0; i < n * height; i++) {
    const value = Math.min(8, Math.sqrt(squared[i]) / scale);
    const x = ((i % n) + 0.5) / scale - 34,
      y = (Math.floor(i / n) + 0.5) / scale - 24;
    const d = Math.max(
      0,
      value +
        Math.min(1, value * 0.22) *
          (0.51 * sin(x * 0.68 + 0.52 * sin(y * 1.9)) * cos(y * 0.85) +
            0.16 * sin(1.54 * x - y * 2.95) +
            0.11 * sin(x * 5 + y)),
    );
    data[4 * i] = Math.min(255, Math.round((255 * d) / 8));
  }
  texture.needsUpdate = true;
  const at = (x: number, y: number) => {
    const u = Math.floor((x + 34) * scale),
      v = Math.floor((y + 24) * scale),
      k = (u + v * n) * 4;
    const depth = (data[k] * 8) / 255;
    const layer = bands.findIndex((width) => depth < width);
    return {
      distance: depth,
      angle: Math.atan2(data[k + 2] - 128, data[k + 1] - 128),
      zone: layer < 0 ? 4 : layer,
    };
  };
  return { at, within, texture };
}
type Field = ReturnType<typeof adrenocorticalField>;
export function adrenalFace(field: Field) {
  const paint = tissue(0xffffff, "vessel", 0.43, 2.4, 0.115),
    init = paint.onBeforeCompile;
  const selected = { value: -1 },
    time = { value: 0 },
    medulla = { value: 0 },
    salt = { value: 0 };
  paint.customProgramCacheKey = () => "left-adrenal-bands";
  paint.onBeforeCompile = (s, r) => {
    init.call(paint, s, r);
    Object.assign(s.uniforms, {
      cutProfile: { value: field.texture },
      layer: selected,
      t: time,
      drive: medulla,
      saltDrive: salt,
    });
    s.fragmentShader =
      `
   uniform sampler2D cutProfile;
   uniform float layer,t,drive,saltDrive;
   ` +
      s.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    vec3 lookup=texture2D(cutProfile,(posLocal.xy+vec2(34.,24.))/vec2(64.,352./7.)).rgb;
    float distanceIn=lookup.r*8.;
    vec2 inward=normalize(lookup.gb-.502+vec2(.0001,0.));
    // Short radial cords in the broad middle zone, a fine irregular
    // network on its inner side and compact clusters next to the capsule.
    float cords=tissueField(vec3((posLocal.xy-inward*min(distanceIn,5.))*3.3,medium*.44));
    float line=1.-smoothstep(.018,.113,abs(cords-.54));
    float lobe=tissueField(vec3(posLocal.xy*2.62,medium*.57));
    float nest=1.-smoothstep(.02,.092,abs(lobe-.45));
    float vessel=1.-smoothstep(.007,.065,abs(tissueField(vec3(posLocal.xy*1.35+pores*.23,marbling*.26))-.48));
    float passing=.35+.65*smoothstep(.4,1.,cos(distanceIn*2.64-t*3.9+medium));
    float rosy=.6+.4*cos(2.1*posLocal.x+1.6*posLocal.y-t*4.+pores);
    float zone=distanceIn<.34?0.:distanceIn<1.46?1.:distanceIn<4.85?2.:distanceIn<6.27?3.:4.;
    vec3 periphery=vec3(.54,.203,.075)+vec3(.13,.082,.02)*lobe;
    vec3 yellow=vec3(.87,.442,.119)*(.75+.29*cords+.12*pores);
    vec3 inner=vec3(.36,.077,.033)*(.86+.28*lobe);
    vec3 central=vec3(.34,.112,.126)*(.78+.44*marbling);
    vec3 cell=zone==0.?vec3(.95,.72,.47):zone==1.?periphery:zone==2.?yellow:zone==3.?inner:central;
    float crease=zone==2.?line:zone==0.?0.:nest;
    cell*=1.-.32*crease;
    cell=mix(cell,vec3(.18,.013,.025),vessel*(zone==2.?.22:.51));
    cell+=zone==4.?drive*rosy*vec3(.35,.124,.065)*smoothstep(.54,.9,lobe):vec3(0.);
    cell+=zone==1.?vec3(.067,.24,.099)*saltDrive*passing:vec3(0.);
    cell+=vec3(.19,.03,.026)*vessel*passing;
    diffuseColor.rgb*=cell*(.84+.19*speck+.15*medium);
    bumpHeight+=.53*lobe-.74*crease-.62*vessel;
    if(layer>=0.&&abs(zone-layer)>.5)diffuseColor.a*=.104;
    #include <roughnessmap_fragment>
  `,
      );
  };
  return {
    paint,
    update(target: string, seconds: number, signal: number, aldo: number) {
      selected.value = layers.indexOf(target);
      time.value = seconds;
      medulla.value = signal;
      salt.value = aldo;
      const ghost = !!target;
      paint.opacity = !target || selected.value >= 0 ? 1 : 0.115;
      paint.transparent = ghost;
      paint.depthWrite = !ghost;
    },
  };
}

// Representative groups of cells at the cut surface. The relative sizes
// are deliberately enlarged. Keep them behind the moving cut plane.
export function adrenalGroups(scene: Section, field: Field, plane: T.Plane) {
  const groups = [0x993718, 0xe6a054, 0xffc963, 0xbe5535, 0xb76566].map((c, i) => {
    const m = tissue(c, "vessel", 0.39, 2.9, 0.087);
    m.clippingPlanes = [plane];
    const mesh = scatter(scene, layers[i], new T.IcosahedronGeometry(1, 1), m, 4200);
    return { m, mesh };
  });
  for (let i = 0; i < 12500; i++) {
    const x = noise(i + 3) * 54 - 31,
      y = noise(i + 50211) * 40 - 21;
    if (!field.within(x, y)) continue;
    const { angle, zone } = field.at(x, y);
    if (zone === 0) continue;
    const size = 0.073 + noise(i + 327) * 0.146;
    const long = zone === 2;
    if (zone === 4 && noise(i + 667) > 0.5) continue;
    const r = long ? size * 0.8 : zone === 1 ? size * 0.72 : size;
    const width = (long ? 2.31 : 1.19) * r;
    groups[zone].mesh.put(x, y, 0.01, width, r, r * 0.82, long ? angle : 4 * i);
  }
  for (const { mesh } of groups) mesh.end();
  return (signal: number, salt: number, t: number) => {
    groups[4].m.emissive.setHex(0xf6905a).multiplyScalar(signal * (0.23 + 0.29 * Math.max(0, cos(t * 5))));
    groups[1].m.emissive.setHex(0x83bf75).multiplyScalar(salt * (0.28 + 0.24 * sin(3.3 * t)));
  };
}

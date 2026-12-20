// Derived nerve illustration CC BY-SA 4.0. See public/ATTRIBUTION.md.
import * as T from "three";
import { nerveGeometry } from "./nerveGeometry";
import { v3, tissue } from "./tissue";
import { type Section } from "./cells";
import { tasteRouteAt } from "./tasteRouteStudy";

function curves(id: string): T.Vector3[][] {
  const geo = nerveGeometry("right-" + id);
  const paths = geo.userData.strands.map((strand: { pts: T.Vector3[] }) => strand.pts);
  geo.dispose();
  return paths;
}
function nearest(pts: T.Vector3[], p: T.Vector3) {
  let found = 0;
  for (let i = 1; i < pts.length; i++)
    if (pts[i].distanceToSquared(p) < pts[found].distanceToSquared(p)) found = i;
  return found;
}

export const relaySite = v3(-6.68, 1574.83, -32.36);
// The same branch point is stored in the registered lingual and chorda
// curves. The second atlas ends short inside the temporal bone. Add an
// explicit illustration to the descending portion of the facial nerve.
export function anteriorTasteRoute(spot: T.Vector3) {
  const [lingual] = curves("lingual-nerve"),
    [chorda] = curves("chorda-tympani");
  const [facial, ...branches] = curves("facial-nerve-vii");
  const joint = nearest(lingual, chorda.at(-1)!);
  const trunk = nearest(facial, v3(-48, 1575, -23));
  const p = lingual.at(-1)!;
  return {
    ending: [spot, v3(spot.x - 2, spot.y - 3, spot.z - 1), v3(-10.21, 1535.3, 51.4), p],
    alongJaw: lingual.slice(joint).reverse(),
    acrossEar: chorda.slice().reverse(),
    bridge: [
      chorda[0],
      v3(-41.92, 1587.43, -19.58),
      v3(-44.57, 1583.27, -22.51),
      v3(-44.8, 1578.49, -23.65),
      facial[trunk],
    ],
    facial: facial.slice(0, trunk + 1).reverse(),
    central: [facial[0], v3(-5.94, 1583.33, -25.27), v3(-5.83, 1579.3, -29.78), relaySite],
    others: [lingual.slice(0, joint + 1), facial.slice(trunk), ...branches],
  };
}

function coat(front: { value: number }, a: number, b: number, color: number) {
  const mat = tissue(color, "vessel", 0.415, 0.9, 0.054);
  const previous = mat.onBeforeCompile;
  mat.customProgramCacheKey = () => "taste-nerve";
  mat.onBeforeCompile = (shader, r) => {
    previous(shader, r);
    shader.uniforms.tasteWave = front;
    shader.uniforms.span = { value: new T.Vector2(a, b) };
    shader.fragmentShader =
      "uniform float tasteWave; uniform vec2 span;\n" +
      shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        `
   #include <emissivemap_fragment>
   float d=mix(span.x,span.y,surfaceUV.x)-tasteWave;
   float stripe=.5+.5*cos(57.*surfaceUV.y+sin(surfaceUV.x*17.)*.63);
   float hit=exp(-d*d*281.)+.29*smoothstep(-.26,0.,d)*(1.-smoothstep(-.01,.018,d));
   diffuseColor.rgb*=.72+.36*stripe;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.61,.44),min(1.,1.2*hit));
   totalEmissiveRadiance+=vec3(.08,2.82,1.43)*hit*(.83+.22*stripe);
  `,
      );
  };
  return mat;
}
export function tasteFibers(s: Section, spot: T.Vector3) {
  const paths = anteriorTasteRoute(spot);
  const cursor = { value: -1 };
  const draw = (id: string, path: T.Vector3[], r: number, paint: T.MeshStandardMaterial) => {
    const m = s.add(
      id,
      new T.Mesh(
        new T.TubeGeometry(new T.CatmullRomCurve3(path), Math.max(27, path.length * 2), r, 14, false),
        paint,
      ),
    );
    m.userData.path = path;
    return m;
  };
  const active = (id: string, path: T.Vector3[], radius: number, a: number, b: number, color = 0xefbd72) =>
    draw(id, path, radius, coat(cursor, a, b, color));
  active("tongue", paths.ending, 1.06, 0.066, 0.164);
  active("lingual", paths.alongJaw, 1.39, 0.164, 0.414);
  active("chorda", paths.acrossEar, 1.12, 0.414, 0.567, 0x7ec8b0);
  active("chorda", paths.bridge, 0.91, 0.567, 0.65, 0xa9c7bb).userData.illustrated = true;
  active("facial", paths.facial, 1.37, 0.65, 0.88);
  active("stem", paths.central, 1.08, 0.88, 0.964);
  const fine = tissue(0xb38754, "vessel", 0.49, 0.94, 0.049);
  fine.transparent = true;
  fine.opacity = 0.41;
  fine.depthWrite = false;
  for (const [i, path] of paths.others.entries()) {
    if (i === 0) draw("lingual", path, 0.79, tissue(0xc59853, "vessel", 0.47));
    else if (path.length > 1) draw("facial", path, i === 1 ? 0.73 : 0.422, fine);
  }
  const mark = (name: string, color: number, p: T.Vector3, size: number) => {
    const mat = tissue(color, "vessel", 0.42, 0.99, 0.044);
    mat.emissive.setHex(0x42ffbb);
    const m = s.add(name, new T.Mesh(new T.SphereGeometry(size, 26, 15), mat));
    m.position.copy(p);
    m.scale.set(0.82, 1.33, 0.87);
    return mat;
  };
  const start = mark("tongue", 0xf5be71, spot, 1.8);
  const terminal = mark("stem", 0xf5c366, relaySite, 2.38);
  return (q: ReturnType<typeof tasteRouteAt>) => {
    cursor.value = q.travel;
    start.emissiveIntensity = q.activation * 1.23 * Math.exp(-(((q.travel - 0.123) / 0.074) ** 2));
    terminal.emissiveIntensity = q.relay * 1.28;
  };
}

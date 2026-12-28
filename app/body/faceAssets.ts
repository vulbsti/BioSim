import { expressions } from "./expressionAtlas";
import { plateOffsets } from "./bodyBlink";
import * as T from "three";
import { refine } from "../pulse/refine";
import type { Detail } from "./explore";
import type { Site } from "./surfaceParts";

// The outer coat crosses the neck muscle at the front and covers
// the bowl of each pinna by about 4 mm on this atlas. Fit the coat
// around those surfaces in the portrait only, before the stride pose.
// Use the same offsets for taps, shading and the nearest-skin pass.
export function fitPortrait(skin: T.Mesh<T.BufferGeometry, T.ShaderMaterial>) {
  const p = skin.geometry.getAttribute("position");
  const shift = new T.BufferAttribute(new Float32Array(2 * p.count), 2);
  const smooth = T.MathUtils.smoothstep;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    if (y < 1398 || y > 1630) continue;
    const x = p.getX(i),
      z = p.getZ(i);
    const collar =
      smooth(y, 1398, 1427) *
      (1 - smooth(y, 1482, 1516)) *
      smooth(z, -10, 15) *
      (1 - smooth(Math.abs(x), 45, 75));
    const ear =
      smooth(Math.abs(x), 45, 60) * (1 - smooth(Math.hypot((y - 1586) / 36, (z + 14) / 24), 0.27, 1));
    shift.setXY(i, 0.056 * x * collar - Math.sign(x) * 6.6 * ear, 6.1 * collar);
  }
  skin.geometry.setAttribute("portraitShift", shift);
  const base = skin.getVertexPosition.bind(skin);
  skin.getVertexPosition = (i, point) => {
    base(i, point);
    if (skin.material.uniforms.showPortrait.value) {
      point.x += shift.getX(i);
      point.z += shift.getY(i);
    }
    return point;
  };
}

// BodyParts3D 4.0, in the standing atlas frame. A site is a set of
// physical surfaces. Preserve every triangle range when resolving a tap.
const members = new Map<string, { code: string; site: Site; tissue: number }>();
const sites = new Map<string, Site>();
function part(code: string, name: string, text: string, tissue: number, ids: (number | string)[]) {
  const site = sites.get(code) ?? { name, text };
  sites.set(code, site);
  for (const id of ids) members.set("FJ" + id, { code, site, tissue });
}

for (const side of ["Left", "Right"]) {
  const sign = side.toLowerCase(),
    d = side === "Left" ? 0 : 51;
  const eye = sign + "-eye";
  part(
    eye,
    side + " eye",
    "The iris controls the opening that admits light. The lens focuses light on the retina at the back.",
    1,
    [1317 + d],
  );
  part(eye, "", "", 2, [1289 + d]);
  part(
    sign + "-lid",
    side + " eyelids",
    "The firm plates give the eyelids their shape. Blinking spreads tears over the exposed surface.",
    4,
    [1324 + d, 1328 + d],
  );
  part(
    sign + "-gland",
    side + " tear gland",
    "This gland lies above the outer corner of the eye. Fluid moves across the eye toward the nose.",
    5,
    [1299 + d],
  );
  part(
    sign + "-drain",
    side + " tear drainage",
    "Small channels near the inner corner lead into a sac. The long duct below it drains tears into the nose.",
    6,
    [1298 + d, 1301 + d, 1302 + d, 1309 + d],
  );
  part(
    sign + "-muscles",
    side + " eye muscles",
    "Six muscles turn the eye in its socket. Follow the long bands back from the white of the eye.",
    7,
    [1294 + d, 1295 + d, 1304 + d, 1308 + d, 1322 + d, 1323 + d],
  );
  part(
    sign + "-optic",
    side + " optic nerve",
    "Signals from the retina travel along this nerve toward the brain. Some nerve fibres cross at the optic chiasm.",
    8,
    [1313 + d],
  );
  part(
    sign + "-ear",
    side + " outer ear",
    "The pinna gathers sound and directs it into the ear canal toward the eardrum.",
    9,
    ["2811-" + sign],
  );
}
part(
  "chiasm",
  "Optic chiasm",
  "Here some fibres from each eye cross to the other side. This is where the two optic nerves meet.",
  8,
  [1771, 1818],
);
part(
  "nose",
  "Nose cartilage",
  "Flexible cartilage supports the nose. The central partition separates the left and right passages.",
  10,
  [2556, 2557, 2558],
);
part(
  "conchae",
  "Lower nasal shelves",
  "Air moves around these curved bony shelves. The lining helps warm and moisten the air. The tear ducts drain below them.",
  11,
  [3263, 3369],
);
part(
  "lips",
  "Lips",
  "The lips close to keep food in the mouth while the tongue positions it for chewing.",
  4,
  [2814],
);
part(
  "gums",
  "Gums",
  "The gums wrap around the base of each tooth. Rotate to see both arches.",
  4,
  [1252, 1253],
);
for (const base of [1254, 1261, 1268, 1275]) {
  part("incisors", "Incisors", "The thin edges of the front teeth cut off a bite of food.", 12, [
    base + 4,
    base + 5,
  ]);
  part("canines", "Canines", "The pointed teeth at the corners of the arches grip and tear food.", 12, [
    base + 6,
  ]);
  part(
    "premolars",
    "Premolars",
    "Behind each canine, a pair of premolars crush food between raised tips.",
    12,
    [base + 1, base + 3],
  );
  part(
    "molars",
    "Molars",
    "Broad ridged surfaces grind food near the back of the mouth. This atlas shows two molars in each quarter of the mouth.",
    12,
    [base, base + 2],
  );
}
part(
  "tongue",
  "Tongue",
  "The tongue moves food between the teeth, senses taste and pushes a softened bite toward the throat.",
  13,
  [2761],
);
part(
  "sublingual",
  "Sublingual glands",
  "These small glands under the tongue add saliva to the mouth. It helps wet the food as you chew.",
  5,
  [2765, 2767],
);
part(
  "submandibular",
  "Submandibular glands",
  "These paired glands deliver saliva into the floor of the mouth. Saliva helps form a soft bite that can be swallowed.",
  5,
  [2766, 2768],
);
part(
  "palate",
  "Soft palate muscles",
  "The soft palate rises to separate the nose from the throat during a swallow.",
  7,
  [2741, 2748, 2753, 2760, 2762],
);
part(
  "pharynx",
  "Throat muscles",
  "Muscles around the throat squeeze in sequence, moving a mouthful toward the esophagus.",
  7,
  [2740, 2742, 2747, 2752, 2754, 2759],
);
part(
  "flap",
  "Epiglottis",
  "This flexible flap folds back during a swallow. It helps protect the airway as food passes toward the esophagus.",
  14,
  [2770],
);
part(
  "larynx",
  "Voice box",
  "The thyroid and cricoid cartilages support the airway and surround the vocal folds. The windpipe continues below.",
  10,
  [2808, 2440],
);
part(
  "voice",
  "Vocal folds",
  "These muscles and ligaments sit inside the voice box. The folds open for breathing and can vibrate as air passes during speech.",
  15,
  [2787, 2788, 2805, 2806],
);

for (const { id, code, tissue, name, text } of expressions) {
  const site = { name, text };
  sites.set(code, site);
  members.set(id, { code, site, tissue });
}

export const faceMember = (id: string) => id === "FJ2811" || members.has(id);

// Only these surfaces meet the gaps in the atlas skin. Keep
// expression muscles, teeth and nasal plates below that outer coat.
export function exposedFace(id: string) {
  const code = members.get(id)?.code ?? "";
  return /-(ear|eye|lid)$/.test(code) || code === "lips";
}

export function faceMeshes(id: string, raw: T.BufferGeometry) {
  // The pinnae are stored together. Separate them across the midline.
  const halves: [string, T.BufferGeometry][] = [];
  if (id === "FJ2811" || id === "FJ1340") {
    // The right cornea also contains a stray patch over the left eye.
    // Keep its indices on the patient's right only.
    const x = raw.getAttribute("position"),
      f = raw.index!,
      left: number[] = [],
      right: number[] = [];
    for (let i = 0; i < f.count; i += 3) {
      const a = f.getX(i);
      (x.getX(a) > 0 ? left : right).push(a, f.getX(i + 1), f.getX(i + 2));
    }
    for (const indices of [left, right]) {
      if (id === "FJ1340" && indices === left) continue;
      const g = new T.BufferGeometry().setFromPoints(
        indices.map((i) => new T.Vector3().fromBufferAttribute(x, i)),
      );
      g.setIndex(indices.map((_, i) => i));
      halves.push([id === "FJ1340" ? id : id + (indices === left ? "-left" : "-right"), g]);
    }
  } else halves.push([id, raw]);
  return halves.map(([source, g]) => {
    const tissue = members.get(source)!.tissue;
    const detail = g.index!.count;
    // Spend the extra geometry on contours visible from the whole head.
    const geo = refine(g, tissue === 9 || detail < 850 ? 2 : detail > 8200 ? 0 : 1);
    const p = geo.getAttribute("position");
    const bind = new T.BufferAttribute(new Float32Array(4 * p.count), 4);
    const moves = members.get(source)!.code.endsWith("-lid");
    const offset = moves ? plateOffsets(geo, source === "FJ1324" || source === "FJ1375") : null;
    for (let i = 0; i < p.count; i++)
      bind.setXYZW(i, tissue, moves ? p.getY(i) : 0, moves ? p.getZ(i) : 0, offset?.[i] ?? 0);
    geo.setAttribute("faceTissue", bind);
    geo.computeBoundingBox();
    return { source, geo };
  });
}

export function faceDetails(ranges: Detail[]) {
  return ranges.map((r) => {
    const { site, code } = members.get(r.id)!;
    return { ...r, name: site.name, id: "surface~face-" + code, site };
  });
}
export function faceOrder(item: Detail) {
  return [...sites.keys()].indexOf(item.id.slice("surface~face-".length));
}

// Illustrative colours and fine relief. The iris is seen through the
// corneal surface using a shallow apparent depth, without an optical solver.
export const faceShade = `
int type=int(facial+.5);
float tissue=field(P*.68+.43*field(P*.21));
float grain=field(P*2.65+.3*tissue);
if(type==1){
 float vessel=field(P*vec3(.58,.67,.16)+.61*field(P*.82));
 float faint=1.-smoothstep(.0,.045,abs(vessel-.47));
 color=vec3(.76,.71,.65)+vec3(.044,.062,.102)*smoothstep(44.,63.,P.z);
 color-=vec3(.006,.104,.114)*faint*smoothstep(.35,.77,field(P*.33));
} else if(type==2){
 vec2 uv=P.xy-vec2(P.x<0.?-31.05:29.75,1595.85);
 vec2 off=uv;
 uv+=n.xy*min(.78,max(0.,P.z-61.5)*.17);
 float d=length(uv);
 vec2 radial=uv/max(.01,d);
 float rays=field(vec3(radial*32.,.77*d))*.67+field(vec3(radial*53.,d*1.5))*.33;
 // Teal radial fibres and the gold collar continue into the light replay.
 float collar=1.-smoothstep(2.53,3.38,d+.32*(rays-.5));
 color=mix(vec3(.193,.442,.421),vec3(.61,.403,.151),collar)*(.45+1.13*rays);
 color=mix(color,vec3(.067,.101,.092),smoothstep(4.78,6.1,d));
 color=mix(color,vec3(.028,.017,.018),1.-smoothstep(1.78,1.93,d));
 color=mix(color,vec3(.66,.55,.47),smoothstep(5.89,6.85,length(off)));
 float spot=max(0.,dot(n,normalize(v+vec3(-.42,.55,.69))));
 color+=vec3(.92,.94,1.)*(pow(spot,210.)*.92+pow(spot,14.)*.088);
} else if(type==4){
 float crease=field(P*vec3(2.,.16,.25)+tissue*.8);
 color=vec3(.79,.323,.29)*(.88+.18*crease+.14*tissue);
} else if(type==5){
 color=mix(vec3(.63,.31,.18),vec3(.98,.69,.39),tissue*.54+grain*.45);
} else if(type==6)color=vec3(.32,.78,.76);
else if(type==7){
 float stripe=field(P*vec3(.31,.96,.28)+.3*tissue);
 color=mix(vec3(.47,.099,.081),vec3(.88,.48,.39),stripe*.77+.18*grain);
} else if(type==8)color=vec3(.94,.72,.41);
else if(type==9)color=vec3(.84,.474,.34);
else if(type==10)color=vec3(.78,.70,.56);
else if(type==11)color=vec3(.74,.38,.27);
else if(type==12){
 color=vec3(.899,.839,.718)+.09*vec3(1.,1.,1.3)*smoothstep(.27,.8,tissue);
} else if(type==13){
 color=mix(vec3(.59,.134,.119),vec3(.95,.48,.46),grain*.76+tissue*.2);
} else if(type==14)color=vec3(.9,.51,.42);
else if(type>=16){
 float x=abs(P.x+.65);
 float across=x+.35*P.z;
 if(type==17)across=length(vec2(x-30.5,.92*(P.y-1595.5)));
 if(type==18)across=length(vec2(.59*x,P.y-1535.));
 if(type==19)across=42.*atan(P.z-28.,max(.2,P.y-1554.));
 if(type==20)across=x-.53*(P.y-1534.);
 float strand=across+.32*tissue+.055*grain;
 float band=field(vec3(.53*strand,.038*P.y,.047*P.z));
 float thread=.5+.5*sin(strand*5.2+.78*grain);
 float fiber=mix(.45,thread,1.-smoothstep(.2,1.,fwidth(strand)));
 color=mix(vec3(.39,.069,.06),vec3(.9,.415,.35),.7*band+.22*fiber+.12*tissue);
 if(type==19 || type==16)color+=vec3(.04,.05,.043)*smoothstep(.47,.83,band);
} else color=vec3(.94,.703,.598);
color*=.94+.095*tissue+.057*grain;
`;

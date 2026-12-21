import * as T from "three";
import { lighting } from "../surfaces/light";
import { picked, detailsFor, type Detail } from "./explore";
import { renalFace, toPelvis } from "./renalCut";
import { wallGrid } from "./stomachVolume";
import { waveCenter, type UreterSide } from "./urinaryTransit";

// Cut the two BodyParts3D kidneys in their own frame. The separate HRA
// section has different proportions and branches and stays independent.
export function renalPlanes(shell: T.BufferGeometry, amount: number) {
  const z = new T.Vector2();
  for (const part of detailsFor(shell)) {
    const { min, max } = part.bounds;
    z.setComponent(
      part.id.endsWith("right") ? 1 : 0,
      T.MathUtils.lerp(max.z + 0.08, min.z - 0.08, amount / 100),
    );
  }
  return z;
}

// Ends of the collecting branches in THIS atlas in mm. Chosen at
// separated maxima of distance along the original wall to the ureter.
// The hand-directed fans around them illustrate medullary texture. They
// cannot identify individual pyramids in the other reference.
export const cupTips = [
  [61, 1149.5, -28.3, -0.12, 1, -0.07],
  [46.9, 1145.2, -23.7, -0.8, 0.82, 0.26],
  [77.8, 1132.5, -28.4, 0.78, 0.26, 0.6],
  [77.9, 1110.9, -24.8, 0.83, 0, 0.62],
  [66.2, 1077.4, -14.2, 0.15, -0.95, -0.29],
  [74.7, 1089.4, -18.9, 0.885, -0.37, 0.3],
  [54.2, 1081.3, -12.1, -0.68, -0.64, 0.36],
  [-50.4, 1134.2, -16.4, -0.26, 0.92, 0.32],
  [-37.6, 1128.4, -11.1, 0.36, 0.85, 0.44],
  [-69.3, 1118.3, -17.6, -0.76, 0.34, 0.56],
  [-72, 1096.9, -14.7, -0.87, -0.085, 0.5],
  [-70.1, 1077, -10, -0.62, -0.64, 0.16],
  [-46.9, 1067.3, -4.2, 0.19, -0.92, -0.12],
];
const grid = { origin: [-103, 1033, -57], pitch: 2, width: 104, height: 76, depth: 44 };
function volume(shell: T.BufferGeometry) {
  const field = new T.Data3DTexture(wallGrid(shell, grid, 8), grid.width, grid.height, grid.depth);
  field.format = T.RedFormat;
  field.minFilter = field.magFilter = T.LinearFilter;
  field.generateMipmaps = false;
  field.needsUpdate = true;
  return field;
}

// Retain the exact junctions and use distances along the collecting
// surface for an illustrative wash that meets the existing ureter wave.
export function renalBranch(source: T.BufferGeometry, side: UreterSide) {
  const p = source.attributes.position,
    index = source.index!.array;
  const chosen = new Map<number, number>(),
    positions: number[] = [],
    normals: number[] = [],
    indices: number[] = [];
  const normal = source.attributes.normal;
  for (let k = 0; k < index.length; k += 3) {
    const first = index[k];
    if (p.getX(first) > 0 !== (side === "left")) continue;
    if (Math.max(p.getY(first), p.getY(index[k + 1]), p.getY(index[k + 2])) < 1038) continue;
    for (let j = k; j < k + 3; j++) {
      const i = index[j];
      let id = chosen.get(i);
      if (id === undefined) {
        id = chosen.size;
        chosen.set(i, id);
        positions.push(p.getX(i), p.getY(i), p.getZ(i));
        normals.push(normal.getX(i), normal.getY(i), normal.getZ(i));
      }
      indices.push(id);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  g.setAttribute("normal", new T.Float32BufferAttribute(normals, 3));
  g.setIndex(indices);
  const path = source.userData.tubes[side] as T.CatmullRomCurve3;
  const outlet = path.getPoint(0);
  toPelvis(g, outlet);
  const route = g.attributes.route,
    pos = g.attributes.position,
    q = new T.Vector3();
  for (let i = 0; i < route.count; i++) {
    if (pos.getY(i) < outlet.y) route.setX(i, -q.fromBufferAttribute(pos, i).distanceTo(outlet));
  }
  return g;
}

const tissue = (count: number) => `
uniform vec3 apex[${count}],axis[${count}];
uniform highp sampler3D wall;
vec3 sectionColor(vec3 p){
 float outer=texture(wall,(p-vec3(${grid.origin.join(",")}))/vec3(${[grid.width, grid.height, grid.depth].map((n) => n * grid.pitch).join(",")})).r;
 float a=field(p*.31),b=field(p*1.12),c=field(p*2.17);
 float seed=.48*a+.32*b+.2*c;
 float shade=.76+.31*field(p*.091+.26*a);
 vec3 cortex=mix(vec3(.564,.136,.093),vec3(.962,.442,.277),smoothstep(.17,.86,seed))*shade;
 cortex*=.93+.10*smoothstep(.73,.89,c);
 float rim=1.-smoothstep(.51,.618,outer+.052*(a-.5));
 float edge=1.-smoothstep(.664,.923,outer+.068*(seed-.5));
 vec3 tint=cortex;
 float best=0.;
 for(int i=0;i<${count};i++){
   vec3 delta=p-apex[i],dir=axis[i];
   float d=dot(delta,dir);
   if(d< -2.||d>23.)continue;
   vec3 rad=delta-d*dir;
   float radius=3.04+.752*d;
   float fan=(1.-smoothstep(radius-.54,radius+1.25,length(rad)+.63*(a-.5)))*
       smoothstep(-1.92,1.3,d)*(1.-smoothstep(12.3,19.+3.*b,d))*(1.-edge);
   if(fan<=best)continue;
   best=fan;
   vec3 fiber=rad*17./(5.85+d)+.17*b;
   float strand=.69*field(fiber*1.07)+.31*field(fiber*2.83);
   vec3 inside=mix(vec3(.566,.186,.106),vec3(1.,.702,.51),smoothstep(.21,.76,strand));
   tint=mix(cortex,inside*(.85+.27*seed),fan);
 }
 return mix(tint,vec3(.80,.39,.33)*(.77+.37*seed),rim);
}`;
function paint(side: UreterSide, wall: T.Data3DTexture, collect: boolean) {
  const tips = cupTips.filter((x) => x[0] > 0 === (side === "left"));
  return new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: {
      wall: { value: wall },
      dim: { value: 0 },
      amount: { value: 0 },
      at: { value: 0 },
      apex: { value: tips.map((p) => new T.Vector3(...p.slice(0, 3))) },
      axis: { value: tips.map((p) => new T.Vector3(...p.slice(3)).normalize()) },
    },
    vertexShader: `
      ${collect ? "attribute float route;varying float lengthToExit;" : ""}
      varying vec3 point,eye,facing;
      void main(){
        ${collect ? "lengthToExit=route;" : ""}
        point=position;vec4 q=modelViewMatrix*vec4(position,1.);
        eye=-q.xyz;facing=normalMatrix*normal;gl_Position=projectionMatrix*q;
      }`,
    fragmentShader: `
      ${lighting}
      uniform float dim,amount,at;
      varying vec3 point,eye,facing;
      ${collect ? "varying float lengthToExit;" : tissue(tips.length)}
      void main(){
        vec3 n=normalize(facing),v=normalize(eye);
        if(dot(n,v)<0.)n=-n;
        vec3 lamp=normalize(vec3(-.49,.83,.72)+.52*v);
        float key=max(0.,dot(n,lamp));
        float shine=pow(max(0.,dot(n,normalize(lamp+v))),22.);
        ${
          collect
            ? `
          if(point.y<1041.)discard;
          float t=(at+lengthToExit/188.)/1.34;
          float wash=(1.-smoothstep(.009,.04+.062*amount,abs(fract(t+.5)-.5)))*smoothstep(0.,.18,amount);
          vec3 c=mix(vec3(.779,.456,.239),vec3(1.,.829,.293),wash);
          c=c*(.42+.69*key+.163*field(point*.41))+.18*shine+vec3(.164,.096,.019)*wash;
        `
            : `
          vec3 c=sectionColor(point)*(.64+.53*key)+.083*shine;
        `
        }
        gl_FragColor=vec4(c,mix(1.,.13,dim));
      }`,
  });
}

export function openKidneys(shell: T.BufferGeometry, tubes: T.BufferGeometry) {
  const group = new T.Group();
  const field = volume(shell);
  const kidneys = detailsFor(shell).map((part) => {
    const side = part.id.endsWith("right") ? "right" : "left";
    const face = new T.Mesh(new T.BufferGeometry(), paint(side, field, false));
    const channel = new T.Mesh(renalBranch(tubes, side), paint(side, field, true));
    group.add(face, channel);
    face.userData.site = part;
    channel.userData.site = detailsFor(tubes).find((p) => p.id === "surface~ureter-" + side);
    return { side, part, channel, face } as const;
  });
  let last = -1;
  const visible = (mesh: T.Mesh<T.BufferGeometry, T.ShaderMaterial>, dim: boolean) => {
    mesh.material.uniforms.dim.value = +dim;
    mesh.material.transparent = dim;
    mesh.material.depthWrite = !dim;
  };
  function update(amount: number, clock: number, rate: number, chosen: Detail | null, close: boolean) {
    group.visible = amount > 0;
    const z = renalPlanes(shell, amount);
    if (!group.visible) return z;
    for (const { side, channel, face, part } of kidneys) {
      const right = side === "right",
        selected = chosen?.id === part.id;
      if (amount !== last) {
        const cap = renalFace(shell, right ? z.y : z.x, part.start, part.count);
        face.geometry.dispose();
        face.geometry = cap ?? new T.BufferGeometry();
      }
      channel.visible = !close || selected;
      face.visible = channel.visible && !!face.geometry.attributes.position;
      visible(face, !!chosen && !selected);
      visible(channel, !!chosen && !selected && chosen.id !== channel.userData.site.id);
      channel.material.uniforms.at.value = waveCenter(clock, side);
      channel.material.uniforms.amount.value = Math.sqrt(Math.min(1, rate / 12));
    }
    last = amount;
    return z;
  }
  // The cut tissue occludes a branch farther back. Comparing the depths
  // also lets a vessel in front of the cut win from an oblique angle.
  function pick(ray: T.Raycaster, hits: T.Intersection[], planes: T.Vector2, close?: Detail | null) {
    const wall = hits.find((h) => {
      if (close && (close.key !== h.object.name || !close.id.endsWith(h.point.x > 0 ? "left" : "right")))
        return false;
      if (h.object.name !== "kidneys") return h.point.y > 1044 && h.point.y < 1164;
      return h.point.z <= (h.point.x > 0 ? planes.x : planes.y);
    });
    const cut = ray
      .intersectObjects(
        group.children.filter((m) => m.visible),
        false,
      )
      .find((h) => h.point.y >= 1041);
    return !cut || (wall && wall.distance < cut.distance)
      ? wall
        ? picked((wall.object as T.Mesh).geometry, wall.faceIndex ?? -1)
        : undefined
      : (cut.object.userData.site as Detail);
  }
  return {
    group,
    update,
    pick,
    dispose() {
      for (const { channel, face } of kidneys)
        for (const mesh of [channel, face]) {
          mesh.material.dispose();
          mesh.geometry.dispose();
        }
      field.dispose();
    },
  };
}

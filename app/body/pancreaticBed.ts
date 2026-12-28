import * as T from "three";
import { tissue } from "./tissue";

// Millimetre grid around this gland. Sample the exposed ducts and
// enlarged teaching clusters instead of painting a shadow at one cut.
function contactVolume(group: T.Group) {
  const w = 142,
    h = 88,
    d = 68;
  const data = new Uint8Array(w * h * d);
  function stamp(x: number, y: number, z: number, r: number) {
    x += 62;
    y -= 1077;
    z += 15;
    for (let k = Math.max(0, Math.ceil(z - r)); k <= Math.min(d - 1, z + r); k++)
      for (let j = Math.max(0, Math.ceil(y - r)); j <= Math.min(h - 1, y + r); j++)
        for (let i = Math.max(0, Math.ceil(x - r)); i <= Math.min(w - 1, x + r); i++) {
          const ix = (k * h + j) * w + i;
          const falloff = 1 - ((x - i) ** 2 + (y - j) ** 2 + (z - k) ** 2) / (r * r);
          if (falloff > 0) data[ix] = Math.max(data[ix], Math.floor(255 * falloff * falloff));
        }
  }
  const at = new T.Vector3(),
    matrix = new T.Matrix4();
  for (const m of group.children) {
    if (m instanceof T.InstancedMesh && m.name.startsWith("cluster-") && m.count === 1) {
      m.getMatrixAt(0, matrix);
      at.setFromMatrixPosition(matrix);
      stamp(at.x, at.y, at.z, 3.8);
    } else if (
      m instanceof T.Mesh &&
      !(m instanceof T.InstancedMesh) &&
      ["juice", "accessory", "ductule"].includes(m.name)
    ) {
      const p = m.geometry.getAttribute("position");
      for (let j = 0; j < p.count; j += m.name === "ductule" ? 4 : 2) {
        stamp(p.getX(j), p.getY(j), p.getZ(j), m.name === "ductule" ? 1.35 : 2.2);
      }
    }
  }
  const texture = new T.Data3DTexture(data, w, h, d);
  texture.format = T.RedFormat;
  texture.minFilter = texture.magFilter = T.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function pancreaticBed(group: T.Group) {
  const m = tissue(0xd48d61, "vessel", 0.47, 1.3, 0.082);
  const base = m.onBeforeCompile;
  const field = contactVolume(group);
  m.customProgramCacheKey = () => "cut-pancreatic-lobules";
  m.onBeforeCompile = (shader, r) => {
    base.call(m, shader, r);
    shader.uniforms.contacts = { value: field };
    shader.fragmentShader =
      "uniform highp sampler3D contacts;\n" +
      shader.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
      #include <roughnessmap_fragment>
      // Pale branching septa on a flatter, finely granular cut face.
      vec2 grain=vec2(posLocal.x-.21*(posLocal.y-1120.),posLocal.y-1120.)*vec2(.214,.254);
      grain+=vec2(.36*medium+.63*marbling,.14*pores+.54*medium)+.21*sin(grain.yx*.94+medium);
      float a=4.,b=4.,shade=0.;
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 cell=floor(grain)+vec2(i,j);
        vec2 v=vec2(hashPatch(vec3(cell,9.)),hashPatch(vec3(39.,cell)));
        float d=length(grain-cell-.08-.84*v);
        if(d<a){b=a;a=d;shade=v.x;}else b=min(d,b);
      }
      float aa=clamp(.62*fwidth(b-a),.018,.16);
      float septum=(1.-smoothstep(.007,.057+aa,b-a))*(.72+.28*marbling);
      float collection=1.-smoothstep(.04,.14,a);
      float stroma=1.-smoothstep(.01,.058+aa*.44,abs(tissueField(posLocal*.061+medium*.081)-.485));
      float acini=smoothstep(.36,.66,tissueField(posLocal*1.88+.7*marbling));
      diffuseColor.rgb*=.47+.32*shade+.28*acini+.32*medium+.23*marbling;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.94,.59,.32),.37*septum*(.61+.69*pores)+.23*stroma);
      diffuseColor.rgb*=1.-.34*collection*shade;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.082,.048),.23*vein);
      bumpHeight=.43*pores+.4*speck+.28*acini-.32*septum-.4*collection;
      roughnessFactor=clamp(.48-.16*pores+.16*septum,.28,.68);
      vec3 box=vec3(142.,88.,68.);
      vec3 uvw=(posLocal+vec3(62.5,-1076.5,15.5))/box;
      vec3 lightStep=vec3(-.25,.39,1.)/box;
      float contact=texture(contacts,uvw).r;
      for(int i=1;i<=6;i++){
        float z=float(i)*1.18;
        contact=max(contact,(1.-.081*z)*texture(contacts,uvw+lightStep*z).r);
      }
      diffuseColor.rgb*=1.-.89*contact;
    `,
      );
  };
  return { material: m, dispose: () => field.dispose() };
}

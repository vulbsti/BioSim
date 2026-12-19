import * as T from "three";

// Sample one shared volume instead of expanding eight coordinate hashes
// into every field evaluation in every atlas shader. Only illustrative
// pigment and surface grain use this field. Meshes and readings are unchanged.
const side = 64;
export function pigmentVolume() {
  const cells = new Uint8Array(side ** 3);
  let value = 372501;
  for (let i = 0; i < cells.length; i++) {
    value ^= value << 13;
    value ^= value >>> 17;
    value ^= value << 5;
    cells[i] = value >>> 24;
  }
  const tex = new T.Data3DTexture(cells, side, side, side);
  tex.format = T.RedFormat;
  tex.type = T.UnsignedByteType;
  tex.minFilter = tex.magFilter = T.LinearFilter;
  tex.wrapS = tex.wrapT = tex.wrapR = T.RepeatWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}
export const atlasField = `
uniform highp sampler3D tissueCells;
float field(vec3 v){
 vec3 u=fract(v);
 u=u*u*(3.-2.*u);
 return textureLod(tissueCells,(floor(v)+u+.5)/${side.toFixed(1)},0.).r;
}
`;

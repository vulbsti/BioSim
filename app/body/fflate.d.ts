// Three includes this synchronous decoder. The matching @types/three
// re-export cannot resolve fflate 0.6's declaration under bundler resolution.
declare module "three/examples/jsm/libs/fflate.module.js" {
  export function unzlibSync(input: Uint8Array): Uint8Array;
}

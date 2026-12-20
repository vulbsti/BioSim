import * as T from "three";
import { tissue, pi, cos, sin } from "./tissue";

// Draw cell boundaries in coordinates along and around the wall. A
// partial cut exposes the same cells. The circumferential index wraps.
// Height stays on the inner surface, including above the buried cap.
export function endothelium(paint: T.MeshStandardMaterial) {
  const finish = paint.onBeforeCompile.bind(paint);
  paint.customProgramCacheKey = () => "arterial-lining";
  paint.roughness = 0.385;
  paint.onBeforeCompile = (shader, renderer) => {
    finish(shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <normal_fragment_maps>",
      `
      vec2 fieldUV=surfaceUV*vec2(22.,42.);
      fieldUV+=.32*vec2(medium,marbling)+.065*vec2(pores,medium);
      vec2 spot=floor(fieldUV);
      float closest=8.,nextCell=8.,tone=0.;
      vec2 delta=vec2(0.);
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 loc=spot+vec2(float(i),float(j));
        vec2 site=vec2(loc.x,mod(loc.y,42.));
        vec3 h=fract(vec3(site.xyx)*vec3(.1031,.1030,.0973));
        h+=dot(h,h.yxz+33.33);
        vec2 offset=fract((h.xx+h.yz)*h.zy);
        vec2 d=fieldUV-(loc+.19+.62*offset);
        float dist=dot(d,d);
        if(dist<closest){nextCell=closest;closest=dist;tone=offset.y;delta=d;}
        else nextCell=min(nextCell,dist);
      }
      float aa=max(.012,fwidth(nextCell-closest)*.72);
      float edge=1.-smoothstep(0.,.04+aa,nextCell-closest);
      float cell=exp(-7.*closest);
      float nucleus=exp(-dot(delta*vec2(85.,50.),delta));
      float relief=1.-smoothstep(.14,.84,length(fwidth(fieldUV)));
      float capillary=mix(.82,1.04,tone)+.08*cell-.24*edge;
      diffuseColor.rgb*=mix(1.,capillary,relief);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.102,.024,.038),nucleus*.74*relief);
      bumpHeight+=relief*(.62*cell+.83*nucleus-.075*edge);
      #include <normal_fragment_maps>
  `,
    );
  };
}

// Smoother biconcave profile for close passes. Tilt the rim slightly out
// of plane so cells turning in the flow have soft asymmetrical silhouettes.
export function coronaryDisc() {
  const points = Array.from({ length: 25 }, (_, i) => {
    const a = (i * pi) / 24,
      r = sin(a);
    return new T.Vector2(r, cos(a) * (0.164 + 0.87 * r * r - 0.33 * r ** 4));
  });
  const mesh = new T.LatheGeometry(points, 26);
  const p = mesh.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      z = p.getZ(i);
    p.setY(i, p.getY(i) + 0.072 * (x * x - z * z) + 0.039 * x);
  }
  mesh.computeVertexNormals();
  return mesh;
}
export function bloodPaint() {
  const m = tissue(0xb11828, "vessel", 0.39, 2.1, 0.038);
  m.side = T.FrontSide;
  return m;
}

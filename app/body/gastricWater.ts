import * as T from "three";

// A clear gas/liquid boundary. The curved film picks up two small lamp
// reflections. Leave the middle open to the food or folds behind it.
// Use the same finish for air below the waterline and the caps above.
export function airFilm() {
  const paint = new T.MeshStandardMaterial({
    transparent: true,
    depthWrite: false,
    roughness: 0.17,
  });
  paint.customProgramCacheKey = () => "gastric-air";
  paint.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec3 eye = normalize(vViewPosition);
      vec3 mirror = reflect(-eye,normal);
      float facing=clamp(dot(eye,normal),0.,1.);
      float edge=pow(1.-facing,2.);
      float ring=exp(-90.*pow(abs(facing-.45),2.));
      float lamp=smoothstep(.88,.987,dot(mirror,normalize(vec3(-.6,.74,.54))));
      float strip=smoothstep(.82,.98,dot(mirror,normalize(vec3(.5,-.7,-.41))));
      float shine=lamp+.7*strip;
      outgoingLight=mix(vec3(.014,.018,.026),vec3(.55,.78,.84),edge)
        + vec3(1.,.98,.94)*(2.6*lamp+1.2*strip)+.13*outgoingLight;
      diffuseColor.a*=clamp(.055+.97*edge+.42*ring+.94*shine,0.,1.);
      #include <opaque_fragment>
      `,
    );
  };
  return paint;
}

// Secondary ripples ride the same local wave as the displaced sheet.
// Use changing surface slopes for light, never a clock independent of
// pause/scrub. The cool tint and warm reflected folds are illustrative.
export function waterSurface() {
  const wave = { value: 0 };
  const paint = new T.MeshStandardMaterial({
    color: 0x468098,
    roughness: 0.16,
    transparent: true,
    opacity: 0.55,
    side: T.DoubleSide,
    depthWrite: false,
    vertexColors: true,
  });
  paint.customProgramCacheKey = () => "gastric-water-surface";
  paint.onBeforeCompile = (shader) => {
    shader.uniforms.poolWave = wave;
    shader.vertexShader =
      "varying vec3 poolPoint;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
      poolPoint=position;`,
      );
    shader.fragmentShader =
      "varying vec3 poolPoint;uniform float poolWave;\n" +
      shader.fragmentShader
        .replace(
          "#include <normal_fragment_maps>",
          `
      #include <normal_fragment_maps>
      // Include height for water still falling into the surface.
      vec2 at=poolPoint.xz + poolPoint.y*vec2(.24,-.56);
      float bend=sin(dot(at,vec2(.35,-.21))+poolWave);
      float swell=sin(dot(at,vec2(.66,.19))+1.5*bend-2.*poolWave);
      float wake=cos(dot(at,vec2(-.74,.53))+.77*swell+3.*poolWave);
      float curl=sin(dot(at,vec2(1.17,.71))+.67*wake-3.*poolWave);
      float fine=cos(dot(at,vec2(-1.54,1.31))+.95*curl+.4*swell+4.*poolWave);
      float height=.082*swell+.046*wake+.021*curl+.009*fine;
      vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
      vec3 qx=cross(sy,normal),qy=cross(normal,sx);
      float d=dot(sx,qx);
      vec3 shift=sign(d)*(dFdx(height)*qx+dFdy(height)*qy);
      normal=normalize(max(0.00001,abs(d))*normal-shift);
      `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      vec3 eye = normalize(vViewPosition);
      vec3 mirror = reflect(-eye,normal);
      float rim=pow(1.-clamp(dot(eye,normal),0.,1.),2.);
      float softbox = exp(-pow(abs(mirror.y-.865)*32.,2.)-pow(abs(mirror.z+.2)*4.4,2.)) * smoothstep(-.08,.27,-mirror.x);
      float stripe = exp(-pow(abs(mirror.y+.138*mirror.x-.942)*61.,2.))*smoothstep(-.12,.18,mirror.z);
      float back = smoothstep(.76,.98,dot(mirror,normalize(vec3(.48,.55,-.55))));
      float light = .65*softbox+.28*stripe+.12*back;
      float crease = .5+.5*sin(28.*mirror.z+5.*sin(7.*mirror.x));
      vec3 warmth=vec3(.116,.046,.037)*(.21+.79*crease);
      outgoingLight=.31*outgoingLight+vec3(.004,.049,.072)
        +mix(warmth,vec3(.18,.37,.46),.08+.73*rim)
        +vec3(.91,.98,1.)*light;
      // Tall folds of water catch narrow reflections from the
      // opening and the warmer walls around the stream.
      float slope=1.-abs(normalize(cross(dFdx(poolPoint),dFdy(poolPoint))).y);
      float glint=exp(-pow(abs(mirror.x+.17*mirror.y-.27)*26.,2.))*smoothstep(-.41,.61,mirror.y);
      float line=exp(-pow(abs(mirror.z-.13*mirror.x-.34)*47.,2.))*smoothstep(-.21,.5,-mirror.x);
      float vertical=smoothstep(.1,.75,slope);
      outgoingLight+=vertical*(vec3(.13,.036,.014)*pow(crease,2.)+vec3(1.,.93,.86)*(1.3*glint+.82*line));
      diffuseColor.a*=vColor.r*min(1.51,.72+1.12*rim+.72*light+vertical*(.92*glint+.72*line-.17));
      #include <opaque_fragment>
      `,
        );
  };
  return { paint, wave };
}

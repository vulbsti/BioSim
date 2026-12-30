import * as T from "three";
import { tissue, type sheet } from "./tissue";

// The material needs the coordinate of a patch before it flexes. Object
// space alone would move a pit or small vessel across a traveling fold.
export function liningCoordinates(wall: ReturnType<typeof sheet>) {
  const p = new T.BufferAttribute(new Float32Array(3 * wall.points.count), 3);
  wall.g.setAttribute("liningRest", p);
  return p;
}
// Light catches a thin wet coating on the folds and pit mouths.
export function gastricLining(color: number, pit = false, area?: T.Vector3) {
  const folds = !pit && !area;
  const coat = tissue(color, "mucosa", folds ? 0.35 : pit ? 0.225 : 0.274, 1.03, folds ? 0.057 : 0.046);
  const prepare = coat.onBeforeCompile;
  coat.customProgramCacheKey = () => (pit ? "gastric-pit" : area ? "gastric-panel" : "gastric-lining");
  coat.onBeforeCompile = (s, renderer) => {
    prepare.call(coat, s, renderer);
    if (!pit)
      s.vertexShader =
        "attribute vec3 liningRest;\n" + s.vertexShader.replace("posLocal=position;", "posLocal=liningRest;");
    if (folds) {
      s.vertexShader =
        "attribute float foldMask; varying float ridgeVisibility;\n" +
        s.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\n ridgeVisibility=foldMask;",
        );
      s.fragmentShader = "varying float ridgeVisibility;\n" + s.fragmentShader;
    }
    if (area) {
      s.uniforms.inspectBand = { value: area };
      s.fragmentShader =
        "uniform vec3 inspectBand;\n" +
        s.fragmentShader.replace(
          "#include <opaque_fragment>",
          `
        // Feather the transition at a shared ring. A sharp change in
        // opacity reads as the edge of a second, much larger opening.
        if(inspectBand.z>0.){
          float away=max(inspectBand.x-posLocal.z,posLocal.z-inspectBand.y);
          float edge=1.-smoothstep(.0,7.,away);
          float centre=1.-smoothstep(-3.,4.,away);
          diffuseColor.a=mix(diffuseColor.a,1.,edge);
          outgoingLight*=.82+.28*centre;
          outgoingLight+=vec3(.084,.039,.013)*centre;
        }
        #include <opaque_fragment>
      `,
        );
    }
    // Two broad reflections and broken points of light follow the eye.
    // Surface pits stay attached even as the reflected image moves.
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec3 gaze=normalize(vViewPosition);
      vec3 wet=reflect(-gaze,normal);
      float gleam=pow(max(0.,dot(wet,normalize(vec3(-.23,.48,.76)))),61.);
      float sideLight=pow(max(0.,dot(wet,normalize(vec3(.79,.14,.37)))),48.);
      float rim=pow(1.-clamp(dot(normal,gaze),0.,1.),3.);
      float film=.12+.66*lacquer+.22*smoothstep(.4,.72,fieldAt);
      ${
        folds
          ? `// Roll off the broad highlight on a wet crest but retain
      // the smaller bright flecks of fluid as the eye moves.
      float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
      outgoingLight/=1.+.36*max(0.,peak-.44);
      outgoingLight+=vec3(1.,.94,.91)*(.09+.91*film)*(.24*gleam+.16*sideLight+.055*rim);
      // Dim the *lit* wet tissue. A bright glint on an adjacent fold
      // would otherwise look like a second selection. The wall still
      // occludes the contents on the far side of the cavity.
      if(ridgeVisibility<.999){
        vec3 dusk=vec3(.007,.012,.019)+vec3(.14,.20,.24)*outgoingLight/(1.+.93*outgoingLight);
        outgoingLight=mix(dusk, outgoingLight,smoothstep(.18,.93,ridgeVisibility));
        float rimLight=1.-smoothstep(.0,.23,abs(ridgeVisibility-.57));
        outgoingLight+=vec3(.27,.116,.03)*rimLight;
      }
      `
          : `outgoingLight+=vec3(1.,.91,.83)*film*(.28*gleam+.15*sideLight+.098*rim);`
      }
      #include <opaque_fragment>
    `,
    );
    s.fragmentShader = s.fragmentShader.replace(
      "#include <roughnessmap_fragment>",
      `
      vec3 atTissue=posLocal*vec3(1.,.88,1.53);
      float fieldAt=tissueField(.26*atTissue+.71*medium);
      float paths=tissueField(atTissue*.125+.39*fieldAt+.029*pores);
      float capillary=(1.-smoothstep(.004,.026,abs(paths-.455)))*smoothstep(.27,.69,marbling);
      float bays=tissueField(atTissue*1.58+.41*medium+.059*speck);
      float hollow=1.-smoothstep(.072,.265,bays);
      float edge=1.-smoothstep(.038,.167,abs(bays-.315));
      float lacquer=smoothstep(.35,.74,fieldAt+.12*speck);
      ${
        area
          ? `// Soften the coarse grain of the lining toward the antrum.
      float antrum=smoothstep(1.,10.,posLocal.z)*(1.-smoothstep(27.,80.,posLocal.z));
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.88,.95,.99)+vec3(.064,.016,.008),antrum);
      bumpHeight*=1.-.31*antrum;
      hollow*=1.-.36*antrum;`
          : ""
      }
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.021,.026),.27*capillary);
      diffuseColor.rgb*=.94+.132*fieldAt+.095*edge-.25*hollow;
      diffuseColor.rgb+=vec3(.14,.071,.045)*lacquer*medium;
      bumpHeight+=.14*edge-.34*hollow+.37*fieldAt;
      ${
        folds
          ? `// A shallow division of the mucosal surface between the
      // larger folds. Fade it at a distance to avoid sparkling.
      float nearWall=1.-smoothstep(.18,.58,length(fwidth(atTissue)));
      float network=tissueField(.66*atTissue+vec3(.31*medium,.21*paths,.44*fieldAt));
      float groove=nearWall*(1.-smoothstep(.012,.09,abs(network-.49)));
      float margin=nearWall*(1.-smoothstep(.014,.078,abs(abs(network-.49)-.094)));
      diffuseColor.rgb*=vec3(.94,1.03,1.055)*(.98+.09*medium-.115*groove+.066*margin);
      diffuseColor.rgb+=vec3(.021,.009,.008)*fieldAt;
      bumpHeight+=.14*margin-.26*groove;
      `
          : ""
      }
      #include <roughnessmap_fragment>
      roughnessFactor-=.053*lacquer;
      ${folds ? "roughnessFactor+=.037*groove-.034*medium;" : ""}
    `,
    );
  };
  return coat;
}

// The lower esophagus and the folds beyond it should read as two
// surfaces. Follow the resting wall coordinates so the fine vessels
// stay on the fold when the mouthful opens the junction.
export function inletLining() {
  const coat = tissue(0xe49a92, "mucosa", 0.41, 1.33, 0.091);
  const prepare = coat.onBeforeCompile;
  coat.customProgramCacheKey = () => "esophageal-inlet";
  coat.onBeforeCompile = (s, r) => {
    prepare.call(coat, s, r);
    s.vertexShader = s.vertexShader.replace(
      "posLocal=position;",
      `
    posLocal=vec3(7.*cos(uv.y),7.*sin(uv.y),36.*uv.x);
   `,
    );
    s.fragmentShader = s.fragmentShader
      .replace(
        "#include <roughnessmap_fragment>",
        `
     // A gently uneven margin between the pale lining and the warmer
     // gastric side. This is a representative view through an open lumen.
     float t=surfaceUV.x, angle=surfaceUV.y;
     float boundary=.807+.048*sin(4.*angle+.7*sin(3.*angle))+.023*cos(9.*angle+.8)+.076*(medium-.5);
     float lower=smoothstep(boundary-.013,boundary+.016,t);
     vec3 pink=vec3(.92,.39,.332)*(.85+.24*medium+.14*marbling);
     diffuseColor.rgb=mix(.31*diffuseColor.rgb+.68*pink,diffuseColor.rgb*vec3(.71,.52,.49),lower);
     // Fine, uneven longitudinal branches soften at distance.
     float path=5.*angle+.93*sin(4.*angle-3.3*t)+.43*sin(14.*t+3.*angle)+.22*sin(6.*angle+29.*t)+.49*(medium-.5)+.13*(pores-.5);
     float branch=path+1.72*smoothstep(.26,.63,t+.12*sin(3.*angle))-.57*(medium-.5);
     float trunk=abs(sin(path)), side=abs(sin(branch));
     float aa=clamp(fwidth(path),.018,1.);
     float vessels=(1.-smoothstep(.008,.048+aa,trunk))*(.041+.36*medium)
              +(1.-smoothstep(.0,.046+aa,side))*.14*smoothstep(.4,.7,marbling);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.22,.025,.039),vessels*(1.-smoothstep(.12,.7,aa))*(1.-lower));
     diffuseColor.rgb*=.83+.27*marbling+.083*speck;
     bumpHeight*=.81+.19*lower;
     #include <roughnessmap_fragment>
     roughnessFactor+=.084*(marbling-.5);
   `,
      )
      .replace(
        "#include <opaque_fragment>",
        `
     vec3 gaze=normalize(vViewPosition);
     vec3 reflection=reflect(-gaze,normal);
     float streak=pow(max(0.,dot(reflection,normalize(vec3(-.29,.62,.71)))),38.);
     float fleck=pow(max(0.,dot(reflection,normalize(vec3(.54,-.43,.66)))),114.);
     float glint=(.18*streak+.39*fleck)*smoothstep(.3,.86,medium+.16*pores);
     float peak=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));
     outgoingLight=outgoingLight/(1.+1.12*max(0.,peak-.39))+vec3(1.,.92,.91)*glint;
     #include <opaque_fragment>
   `,
      );
  };
  return coat;
}

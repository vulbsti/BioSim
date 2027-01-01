import * as T from "three";
import { noise, smooth, sat, sin, cos, v3, tissue, type diorama } from "./tissue";
import type { Mouthful } from "./bolus";

// The same planes initially fit edge to edge. Relax them only as
// fragments come apart, before the longer gastric softening.
export function roundCrumb(g: T.BufferGeometry) {
  const p = g.getAttribute("position");
  const faces = g.index!.array;
  const sum = Array.from({ length: p.count }, () => v3());
  const degree = new Uint16Array(p.count);
  const tmp = v3();
  for (const i of faces) degree[i]++;
  for (let pass = 0; pass < 3; pass++) {
    for (const v of sum) v.set(0, 0, 0);
    for (let i = 0; i < faces.length; i++) {
      const next = faces[i % 3 === 2 ? i - 2 : i + 1];
      sum[faces[i]].add(tmp.fromBufferAttribute(p, next));
    }
    for (let i = 0; i < p.count; i++) {
      tmp.fromBufferAttribute(p, i).lerp(sum[i].multiplyScalar(1 / degree[i]), 0.52);
      p.setXYZ(i, tmp.x, tmp.y, tmp.z);
    }
  }
}

// Pitted food surfaces, with a chipped edge that retreats unevenly as
// the meal mixes. The age coordinate is the existing display transition.
// Preserve the starting surface so scrubbing to an earlier time is exact.
export function softEdge(g: T.BufferGeometry, index: number) {
  const p = g.getAttribute("position") as T.BufferAttribute;
  const wet = new Float32Array(p.count),
    end = new Float32Array(3 * p.count),
    tint = new Float32Array(p.count);
  const v = v3(),
    second = v3();
  for (let i = 0; i < p.count; i++) {
    const { x, y, z } = v.fromBufferAttribute(p, i);
    const coarse = sin(9 * x - 3 * y + index) * cos(10 * y - 7 * z) + 0.43 * sin(14 * z + 3 * x);
    const pore = sin(24 * x + 13 * y + 9 * z) * cos(13 * y - 19 * z + index) * sin(13 * x - 15 * y + 8 * z);
    const loss = sat(0.34 + 0.24 * coarse + 0.31 * pore + 0.32 * v.length());
    wet[i] = 0.04 + 0.41 * (1 - loss) + 0.06 * noise(3 * index);
    tint[i] = 0.85 + 0.14 * pore + 0.1 * coarse;
    const r = Math.max(0.05, v.length());
    second.copy(v).multiplyScalar((0.68 - 0.36 * loss) * (0.48 + 0.29 / r));
    second.y *= 0.74;
    second.toArray(end, i * 3);
    v.multiplyScalar(1 + 0.13 * pore + 0.025 * coarse);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.setAttribute("fleck", new T.BufferAttribute(tint, 1));
  const rest = new Float32Array(p.array);
  g.computeVertexNormals();
  let last = 0;
  return (age: number) => {
    if (age === last) return;
    last = age;
    for (let i = 0; i < p.count; i++) {
      const a = smooth(wet[i], wet[i] + 0.66, age);
      const k = 3 * i;
      p.setXYZ(
        i,
        rest[k] + a * (end[k] - rest[k]),
        rest[k + 1] + a * (end[k + 1] - rest[k + 1]),
        rest[k + 2] + a * (end[k + 2] - rest[k + 2]),
      );
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    g.boundingSphere = null;
  };
}

export function crumbFinish() {
  const age = { value: 0 },
    level = { value: -1000 };
  const paint = tissue(0xffffff, "chyme", 0.46, 6.1, 0.088);
  const compile = paint.onBeforeCompile;
  paint.customProgramCacheKey = () => "wet-crumb";
  paint.onBeforeCompile = function (sh, r) {
    compile.call(this, sh, r);
    sh.uniforms.soaked = age;
    sh.uniforms.poolLevel = level;
    sh.vertexShader =
      "attribute float fleck;varying float shadeFleck,abovePool;uniform float poolLevel;\n" +
      sh.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n shadeFleck=fleck;\n#ifdef USE_INSTANCING\nabovePool=(instanceMatrix*vec4(position,1.)).y-poolLevel;\n#else\nabovePool=1000.;\n#endif\n",
      );
    sh.fragmentShader =
      "uniform float soaked;varying float shadeFleck,abovePool;\n" +
      sh.fragmentShader.replace(
        "#include <roughnessmap_fragment>",
        `
    vec3 poreSpace=q*1.18+vec3(.32*speck,.58*medium,.43*pores);
    float crust=tissueField(poreSpace);
    float cells=tissueField(poreSpace*2.04+crust*.69);
    // Open pockets in the pale crumb, smaller ones along the torn rim.
    float pocket=tissueField(q*vec3(.71,1.08,.94)+vec3(medium,pores,crust)*.24);
    float voids=smoothstep(.56,.8,.73*pocket+.27*cells);
    float fissure=tissueField(q*vec3(.38,2.28,1.45)+.98*medium);
    float fibre=smoothstep(.52,.8,.82*fissure+.18*speck);
    float fleck=smoothstep(.57,.82,.6*crust+.4*cells);
    float ridge=smoothstep(.28,.42,voids)*(1.-smoothstep(.38,.67,voids));
    float wick=smoothstep(.24,.98,soaked+medium*.25+(1.-shadeFleck)*.54+.13*pores);
    float glaze=smoothstep(.44,.80,.58*wick+pores*.28+.15*speck+.11*medium);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.33,.087)*(.66+.72*crust),wick*.48);
    float wetEdge=1.-smoothstep(.15,2.1,abs(abovePool-.24+crust*.65));
    diffuseColor.rgb*=shadeFleck*(1.+.16*cells+.31*ridge+.24*fibre)*(1.-.54*voids)*(1.-.36*fleck);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.43,.165,.041)*(.7+.41*medium),.62*wetEdge);
    bumpHeight=.58*bumpHeight+.34*ridge-1.17*voids-.51*fleck+.55*fibre+.44*(shadeFleck-.9);
    #include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,.166,min(1.,.23*wick+.31*glaze+.72*wetEdge));
  `,
      );
  };
  return { age, paint, level };
}

// Small flakes start on real vertices. Release depends on the age of
// the meal. A repeated wave moves the same pieces in the surface layer.
export function looseCrumb(
  scene: ReturnType<typeof diorama>,
  surface: (bite: Mouthful, i: number, out: T.Vector3) => number,
) {
  const perPart = 11;
  const g = new T.IcosahedronGeometry(1, 1),
    p = g.getAttribute("position");
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const r = 0.82 + 0.25 * sin(10 * x + 4 * z) * cos(7 * y + 4 * x) + 0.1 * sin(6 * z);
    p.setXYZ(i, r * x, r * y, r * z);
  }
  g.computeVertexNormals();
  const coat = tissue(0xffdea2, "morsel", 0.24, 2.35, 0.08);
  const crumbs = scene.add("loose-crumb", new T.InstancedMesh(g, coat, perPart * 19));
  crumbs.count = 0;
  crumbs.visible = false;
  // Flakes appear and disappear as the wet edges give way. Keep their
  // source with each visible instance, not with an earlier packed row.
  const parents = new Uint8Array(perPart * 19);
  crumbs.userData.parents = parents;
  const flake = new T.Object3D(),
    to = v3(),
    tint = new T.Color(),
    q = {} as Mouthful;
  function start() {
    crumbs.count = 0;
  }
  function release(
    b: Mouthful,
    i: number,
    j: number,
    age: number,
    size: number,
    g: T.BufferGeometry,
    pose: T.Matrix4,
    selectedPiece: number,
  ) {
    const p = g.getAttribute("position");
    Object.assign(q, b);
    q.scale = 0.02;
    for (let k = 0; k < perPart; k++) {
      const seed = j * perPart + k + 811 * i;
      const at = 0.025 + 0.55 * noise(seed + 200);
      const worn = 0.67 * age + 0.33 * b.spread;
      const t = sat((worn - at) / 0.31);
      const wet = smooth(0, 0.64, t);
      const depth = 0.015 + 0.119 * noise(seed + 92) ** 2;
      const radius =
        size * depth * (1 - 0.46 * t) * smooth(-0.09, 0.012, worn - at) * (1 - smooth(0.72, 1, t));
      if (radius < 0.027) continue;
      flake.position.fromBufferAttribute(p, Math.floor(noise(seed + 443) * p.count)).applyMatrix4(pose);
      const angle = b.spin + 0.83 * seed;
      q.u = T.MathUtils.clamp(
        b.u + (0.54 * noise(seed + 401) - 0.27 + 0.089 * sin(angle)) * wet,
        -0.93,
        0.93,
      );
      q.z = Math.min(113, Math.max(12, b.z + (21 * noise(seed + 137) - 13 + 5.3 * sin(angle)) * wet));
      surface(q, i, to);
      to.y += 0.13 * radius;
      flake.position.lerp(to, wet);
      flake.rotation.set(0.21 * sin(angle) + 0.68 * (1 - wet), angle, -0.09 + 0.41 * cos(2 * angle));
      flake.scale.set(1.32 * radius, 0.56 * radius, (0.7 + 0.38 * noise(seed + 47)) * radius);
      flake.updateMatrix();
      crumbs.setMatrixAt(crumbs.count, flake.matrix);
      tint.set(noise(seed + 91) > 0.63 ? 0xad5520 : 0xffdb91).multiplyScalar(0.57 + 0.62 * noise(seed + 171));
      parents[crumbs.count] = j + 1;
      if (selectedPiece && selectedPiece !== j + 1) tint.multiplyScalar(0.28);
      crumbs.setColorAt(crumbs.count++, tint);
    }
  }
  function finish() {
    crumbs.visible = crumbs.count > 0;
    crumbs.instanceMatrix.needsUpdate = true;
    if (crumbs.instanceColor) crumbs.instanceColor.needsUpdate = true;
    crumbs.boundingSphere = null;
  }
  return { start, release, finish, coat };
}

// A magnified bite keeps the grain of the original food. Track the
// moving waterline separately for each of its nineteen fragments.
// Neighbouring pieces block light in the joined bite. Once a piece
// comes free, the exposed side catches the scope again.
export function wetBite(paint: T.MeshStandardMaterial, spots: T.Vector4[], edge = new T.Vector4(0, 0, 0, 0)) {
  const lit = paint.clone(),
    finish = paint.onBeforeCompile;
  const isolated = { value: 0 };
  const planes = spots.map(() => new T.Vector4(0, 1, 0, 1000));
  lit.customProgramCacheKey = () => "soaked-bite";
  lit.onBeforeCompile = function (sh, r) {
    finish.call(this, sh, r);
    sh.uniforms.foodPlanes = { value: planes };
    sh.uniforms.examineFace = isolated;
    sh.uniforms.foodSpots = { value: spots };
    sh.vertexShader =
      "attribute float morsel;uniform vec4 foodPlanes[19], foodSpots[19]; varying float shelter;\n" +
      sh.vertexShader.replace(
        "#include <project_vertex>",
        `
      vec4 place=instanceMatrix*vec4(position,1.);
      int piece=int(morsel+.5);
      abovePool=dot(place,foodPlanes[piece]);
      vec3 facing=normalize(mat3(instanceMatrix)*normal);
      float shadow=0.;
      for(int k=0;k<19;k++){
        vec4 neighbour=foodSpots[k];
        if(k==piece || neighbour.w<.01)continue;
        vec3 delta=(neighbour.xyz-place.xyz)/neighbour.w;
        float d2=dot(delta,delta);
        float cover=clamp(.54+.62*dot(facing,delta)*inversesqrt(.01+d2),0.,1.);
        shadow+=cover*(1.-smoothstep(.26,4.,d2));
      }
      shelter=.22+.78*exp(-.79*shadow);
      #include <project_vertex>
      `,
      );
    sh.fragmentShader =
      "varying float shelter; uniform float examineFace;\n" +
      sh.fragmentShader
        .replace(
          "#include <roughnessmap_fragment>",
          `
      // Coarse holes and soft rims sit in the grain coordinates baked
      // before chewing, so a moving flake retains its own markings.
      vec3 bread=posLocal*vec3(3.6,5.4,4.2);
      float rough=tissueField(bread*2.73);
      float strands=tissueField(bread+vec3(rough*.41));
      float pits=.47*strands+.30*rough+.23*tissueField(8.6*bread);
      float hole=smoothstep(.52,.72,pits);
      float rim=smoothstep(.47,.54,pits)-smoothstep(.54,.61,pits);
      float pulp=1.-.56*soaked;
      float exposure=smoothstep(-.14,1.3,abovePool-.32*rough);
      vec3 pale=vec3(.94,.68,.365)*(.77+.45*crust);
      diffuseColor.rgb=mix(diffuseColor.rgb,pale,.43*exposure*pulp);
      diffuseColor.rgb*=(1.+.24*rim*pulp)*(1.-.82*hole*pulp);
      bumpHeight=.52*bumpHeight+pulp*(.22*rim-1.48*hole+.23*rough);
      #include <roughnessmap_fragment>
      `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
      float soak=abovePool+.33*(crust-.52)+.18*(pores-.5);
      float damp=1.-smoothstep(-.18,1.18,soak);
      float glazeLine=exp(-22.*soak*soak);
      vec3 eye=normalize(vViewPosition);
      vec3 wetNormal=normalize(mix(normal,normalize(vNormal)*faceDirection,.76));
      vec3 shine=reflect(-eye,wetNormal);
      float glint=smoothstep(.8,.99,dot(shine,normalize(vec3(-.5,.62,.8))));
      float edge=pow(1.-clamp(dot(eye,wetNormal),0.,1.),3.);
      // Lifting the surrounding food also opens its cast shadow. Keep the
// submerged face darker than the dry crust and trace the wet rim.
outgoingLight*=mix(shelter,.88+.12*shelter,examineFace)*mix(vec3(1.),vec3(.48,.32,.19),(.87-.47*examineFace)*damp);
outgoingLight+=examineFace*vec3(.96,.74,.44)*(.25*damp+.71*edge+.31*glazeLine);
      outgoingLight+=vec3(.96,.83,.64)*(.53*glint+.27*edge+.13*glazeLine)*(.09+.61*damp+.48*glazeLine+.27*soaked);
      #include <opaque_fragment>
      `,
        );
  };
  // All the food in the pool sees the local waterline, including
  // fragments which have not been picked. The larger inspection
  // material above also resolves shadows from its 18 neighbours.
  const neighbours = { value: -1 };
  paint.customProgramCacheKey = () => "settling-crumb";
  paint.onBeforeCompile = function (sh, r) {
    finish.call(this, sh, r);
    sh.uniforms.chosenBite = neighbours;
    sh.uniforms.faceCentre = { value: edge };
    sh.vertexShader =
      "attribute vec4 poolPlane,crumbCore; varying float shelter,nearby; uniform float chosenBite; uniform vec4 faceCentre; varying vec2 faceGap;\n" +
      sh.vertexShader.replace(
        "#include <project_vertex>",
        `
      vec4 at=instanceMatrix*vec4(position,1.);
      abovePool=dot(at,poolPlane);
      nearby=abs(float(gl_InstanceID)-chosenBite)<.5?1.:0.;
      // Leave the line of sight clear through any overlapping faces.
      faceGap=vec2(2.);
      if(faceCentre.w>0.){
        vec3 c=(modelViewMatrix*vec4(faceCentre.xyz,1.)).xyz;
        vec3 v=(modelViewMatrix*at).xyz;
        faceGap=(v.xy-c.xy*v.z/min(-.01,c.z))/faceCentre.w;
      }
      vec3 delta=(at.xyz-crumbCore.xyz)*crumbCore.w;
      vec3 n=normalize(mat3(instanceMatrix)*normal);
      float exposed=clamp(.56+.64*dot(n,delta)*inversesqrt(.01+dot(delta,delta)),0.,1.);
      float outer=smoothstep(.44,1.35,length(delta));
      shelter=mix(.24+.76*exposed,1.,outer);
      if(crumbCore.w<=0.)shelter=1.;
      #include <project_vertex>
      `,
      );
    sh.fragmentShader =
      "varying float shelter,nearby; varying vec2 faceGap;\n" +
      sh.fragmentShader.replace(
        "#include <opaque_fragment>",
        `
      // The liquid rises unevenly up the porous edge. The exposed
      // ridges keep their own colour as a film catches the light.
      float line=abovePool+.53*(crust-.52)+.32*(pores-.5);
      float damp=1.-smoothstep(-.35,3.35+2.5*soaked,line);
      float lip=exp(-6.4*line*line);
      vec3 eye=normalize(vViewPosition);
      vec3 filmNormal=normalize(mix(normal,normalize(vNormal)*faceDirection,.85));
      vec3 shine=reflect(-eye,filmNormal);
      float edge=pow(1.-clamp(dot(eye,filmNormal),0.,1.),3.);
      float glint=pow(max(0.,dot(shine,normalize(vec3(-.5,.62,.8)))),45.);
      float sheet=pow(max(0.,dot(shine,normalize(vec3(.51,.04,1.)))),28.);
      float film=clamp(.29+.24*soaked+.49*damp+.57*glaze,0.,1.);
      float streak=pow(max(0.,dot(shine,normalize(vec3(.33,.82,-.56)))),24.);
      float poresOpen=smoothstep(.49,.78,crust*.52+.26*cells+.22*fissure);
      outgoingLight*=shelter*(1.-.74*poresOpen)*mix(vec3(.87,.69,.49),vec3(.29,.105,.04),damp);
      outgoingLight+=vec3(.98,.92,.74)*shelter*((.27*edge+1.23*glint+.37*sheet+.58*streak)*film+lip*(.18+.34*glint));
      // Retain a faint wet rim on the rest of this mouthful. Deeper
      // pieces show through their faces as the group pulls apart.
      outgoingLight+=nearby*vec3(.96,.69,.48)*(.17+.62*edge+.13*glint);
      diffuseColor.a+=nearby*(.025+.24*edge);
      diffuseColor.a*=mix(.09,1.,smoothstep(.68,1.48,length(faceGap)));
      #include <opaque_fragment>
      `,
      );
  };
  const plane = new T.Vector4();
  const tmp = v3();
  function reset() {
    for (const p of planes) p.set(0, 1, 0, 1000);
    for (const spot of spots) spot.w = 0;
  }
  function wet(j: number, p: T.Vector3, height: (q: T.Vector3) => number, picked = true) {
    const y = height(p);
    tmp.copy(p);
    tmp.x += 0.24;
    const dx = (height(tmp) - y) / 0.24;
    tmp.copy(p);
    tmp.z += 0.24;
    const dz = (height(tmp) - y) / 0.24;
    plane.set(-dx, 1, -dz, dx * p.x + dz * p.z - y);
    if (picked) planes[j].copy(plane);
    return plane;
  }
  return { lit, reset, wet, isolated, neighbours };
}

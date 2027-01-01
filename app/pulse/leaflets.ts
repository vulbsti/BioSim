import * as T from "three";
import { isLeaflet, valveParts } from "./valveParts";
import { VALVES, type Valve, type HeartCycle } from "../simulation/heart";
import { motion, lighting } from "../surfaces/light";
import { throughBlood, cutGLSL, sectionMotion, partId, chamberPartId, pickGLSL } from "./section";
import { valveLeaflet, valveSeat, leafletGroup, bladeNumber, currentSection } from "./valveSeat";
import { attachmentPair } from "./supports";
import { valveFlow } from "./streams";
import { swing } from "./valveTiming";

export function leaflets(
  grain: T.Texture,
  shared: {
    cutBack: T.IUniform;
    atrialDraw: T.IUniform;
    focus: T.IUniform;
    picking: T.IUniform;
    roomKey: T.IUniform;
    oxygenShade: T.IUniform;
  },
) {
  const group = new T.Group();
  const sets = new Map(VALVES.map((k) => [k, new T.Group()] as const));
  const openings = new Map<Valve, { value: number }>(VALVES.map((k) => [k, { value: 0 }]));
  const pose = {
    closeView: { value: 0 },
    cutBack: shared.cutBack,
    roomKey: shared.roomKey,
    atrialDraw: shared.atrialDraw,
    oxygenShade: shared.oxygenShade,
    squeeze: { value: 0 },
    atrium: { value: 0 },
    plane: { value: 200 },
    planeNormal: { value: new T.Vector3(0, 1, 0) },
    shortening: { value: new T.Vector2() },
  };
  const lining = new T.ShaderMaterial({
    side: T.DoubleSide,
    uniforms: { ...pose, picking: shared.picking, focus: shared.focus, ring: { value: 5 } },
    vertexShader: `
    ${motion}
    ${sectionMotion}
    attribute float rim;
    uniform float squeeze,atrium;
    varying float edge;
    varying vec3 P,E,N;
    void main(){
      vec3 p=position,n=normal;
      deform(p,n,squeeze,atrium);
      vec4 mv=modelViewMatrix*vec4(p,1.);
      edge=rim;
      N=normalMatrix*n;
      P=position;E=-mv.xyz;
      gl_Position=projectionMatrix*mv;
    }`,
    fragmentShader: `
    ${lighting}
    varying float edge;
    varying vec3 P,E,N;
    uniform float ring,roomKey;
    ${pickGLSL}
    void main(){
     if(picking>.5){gl_FragColor=idColor(ring);return;}
     float noise=field(P*.72);
     float detail=field(P*2.24+noise);
     float tie=1.-smoothstep(.1,2.3,abs(edge)+.36*noise);
     float threads=.53+.47*cos(edge*8.+noise*3.+detail*1.6);
     float d=field(P*.29+noise*.49);
     vec3 color=mix(vec3(.28,.026,.046),vec3(.78,.275,.196),.53*d+.29*noise+.18*detail);
     color=mix(color,vec3(.96,.57,.41),tie*(.63+.26*threads));
     vec3 c=illuminate(P,E,N,color,.88,.15,0.,-1.);
     c*=.76+.33*smoothstep(-6.,.6,edge);
     c+=color*.32*(1.-smoothstep(-6.,2.,edge));
     c*=1.-.58*smoothstep(5.,12.,edge);
     if(roomKey>0.)c=mix(c*.85,vec3(.112,.009,.023),smoothstep(13.,71.,length(E))*.67+.27*smoothstep(8.,26.,edge));
     gl_FragColor=vec4(c,emphasis(ring));
    }`,
  });
  // Use the same pressure interval as the currents in the section.
  // Receding and approaching highlights indicate direction. Preserve
  // sight of the chamber wall through the current and temporarily
  // clear it when studying a structure.
  const fluid = new T.ShaderMaterial({
    side: T.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { ...pose, picking: shared.picking, passage: { value: new T.Vector4() } },
    vertexShader: `
    ${motion}
    ${sectionMotion}
    uniform float squeeze,atrium;
    varying vec2 st;
    void main(){
      vec3 p=position,n=normal;
      deform(p,n,squeeze,atrium);
      st=2.*uv-1.;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`,
    fragmentShader: `
    ${lighting}
    uniform vec4 passage;
    uniform float picking;
    varying vec2 st;
    void main(){
      if(picking>.5)discard;
      float phase=passage.x,drive=passage.y,dir=passage.z;
      vec2 cp=st+vec2(.058,.063);
      float r=length(cp);
      float t=phase*3.3;
      float a=dir*t*.19*exp(-.9*r);
      vec2 p=mat2(cos(a),sin(a),-sin(a),cos(a))*cp;
      p*=1.+dir*.37*(phase-.5);
      float curl=field(vec3(5.2*p,1.62*phase));
      float fibres=field(vec3(17.*p+.95*curl,t));
      float mist=field(vec3(43.*p+.58*curl,t*.7));
      float sheen=smoothstep(.62,.88,.36*curl+.36*fibres+.28*mist);
      float layer=1.-smoothstep(.64,.98,r+.065*curl);
      vec3 c=mix(vec3(.54,.011,.09),vec3(.76,.015,.045),passage.w);
      c*=.48+.44*curl+.29*fibres;
      c+=vec3(.97,.39,.21)*(.72*sheen+.08*mist);
      gl_FragColor=vec4(c,(.42+.18*fibres+.1*sheen)*layer*drive);
    }`,
  });
  fluid.forceSinglePass = true;
  const currents = new Map(
    VALVES.map((k) => {
      const m = new T.Mesh(currentSection(k), fluid);
      m.renderOrder = 2;
      m.visible = false;
      group.add(m);
      return [k, m] as const;
    }),
  );
  const collars = new Map(
    VALVES.map((k) => {
      const m = new T.Mesh(valveSeat(k), lining);
      m.visible = false;
      group.add(m);
      return [k, m] as const;
    }),
  );
  const surfaces: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  const supports: T.Mesh<T.BufferGeometry, T.ShaderMaterial>[] = [];
  for (const set of sets.values()) group.add(set);
  function add(id: string) {
    const k = leafletGroup(id);
    if (!k || !isLeaflet(id)) return;
    const g = valveLeaflet(k, id);
    const ids =
      k === "mitral" || k === "tricuspid" ? attachmentPair(k, bladeNumber(k, id) - 1).map(partId) : [-1, -1];
    const material = new T.ShaderMaterial({
      side: T.DoubleSide,
      uniforms: {
        ...pose,
        focus: shared.focus,
        picking: shared.picking,
        keyId: { value: partId(k) },
        flap: { value: chamberPartId(id) },
        groupStart: { value: chamberPartId(valveParts[k][0][0]) },
        groupCount: { value: valveParts[k].length },
        blade: { value: bladeNumber(k, id) },
        muscles: { value: new T.Vector2(ids[0], ids[1]) },
        amount: openings.get(k)!,
        grain: { value: grain },
        variation: { value: (surfaces.length % 3) * 0.045 },
      },
      vertexShader: `
${motion}
${sectionMotion}
 uniform float amount,squeeze,atrium;attribute vec3 opened,openNormal;
 attribute float rim;varying float contact;
 attribute float span;
 varying float along;
 attribute vec2 tethers;
 attribute vec3 cordUV; varying vec3 cordFrame;
 varying vec2 linkWeight;
 varying vec3 local;
 varying vec3 E,N,P;
 void main(){
 vec3 q=mix(position,opened,amount),normalAtPose=mix(normal,openNormal,amount);
 deform(q,normalAtPose,squeeze,atrium);
 local=q;cordFrame=cordUV;contact=rim;linkWeight=tethers;along=span;
 vec4 p=modelViewMatrix*vec4(q,1.);
 E=-p.xyz;N=normalMatrix*normalAtPose;P=position;
 gl_Position=projectionMatrix*p;
 }`,
      fragmentShader: `
${cutGLSL}
${pickGLSL}
${throughBlood}
 uniform float keyId;
 varying vec3 local;
 uniform sampler2D grain;
 uniform float variation,closeView,blade,roomKey,flap,groupStart,groupCount,amount;
 uniform vec2 muscles;
 varying float along;
 varying vec2 linkWeight;
 varying vec3 cordFrame;
 varying float contact;
 varying vec3 E,N,P;
 void main(){
 // Picking an inlet leaves its open section in place. The outflow
 // valves can be exposed from a deeper section by selecting them.
 bool inlet=keyId==${partId("mitral")}.||keyId==${partId("tricuspid")}.;
 // Open the free wall around the intact inlet valve, cords and heads.
 bool intact=inlet&&closeView<.5&&roomKey<.5;
 if(!intact&&(inlet||focus!=keyId) && (acrossCut(local)>0. || (keyId==8. && plane< -16.)))discard;
 float part=closeView>.5?(contact<0.?4.:blade):keyId;
 if(closeView<.5&&contact<0.)part=linkWeight.x>linkWeight.y?muscles.x:muscles.y;
      // A tap on a cord still traces it to its muscle. Inside a chamber,
      // the adjacent sheet has its own ID, even as the camera reverses.
      if(closeView<.5 && contact>=0. && roomKey>0. && picking>.5)part=flap;
 if(picking>.5){gl_FragColor=idColor(part);return;}
 vec3 n=normalize(N),v=normalize(E);
 if(dot(n,v)<0.)n=-n;
 vec3 light=normalize(vec3(-.45,.7,.56));
 vec2 uv=vec2(P.x+.5*P.y,P.z-.35*P.y);
 float fiber=texture2D(grain,vec2(uv.x*5.+sin(uv.y),uv.y*1.4)/256.).r;
 float soft=texture2D(grain,P.xy*.0035).r;
 float diffuse=clamp(.28+.72*dot(light,n),0.,1.);
 float spec=pow(max(0.,dot(normalize(light+v),normalize(n+vec3(.025*(fiber-.5))))),34.);
 float edge=pow(1.-dot(v,n),2.);
 vec3 base=mix(vec3(.46,.13,.12),vec3(1.,.76,.57),.32+.48*soft+.18*fiber-variation);
 vec3 c=base*(.43+.78*diffuse)+vec3(.82,.58,.53)*edge*.52+vec3(1.,.88,.78)*spec*.36;
 float crease=smoothstep(.75,1.,contact);
 c+=mix(vec3(.19,.13,.12),vec3(.079,.041,.026),closeView);
 c*=1.-.46*crease;
 if(roomKey>0.||intact){
   float vein=texture2D(grain,vec2(uv.x+uv.y,.19*uv.y)*.061).r;
   vec3 tone=mix(vec3(.46,.19,.115),vec3(.97,.702,.509),.39*soft+.41*fiber+.2*vein);
   c=mix(c,tone*(.36+.64*diffuse)+vec3(.4,.36,.29)*(spec+.51*edge),.69);
   c*=1.-.54*crease;
   if(contact<0.){
     // Anchor the grain to each fibre from the muscle into the flap.
     float t=cordFrame.x;
     float angle=atan(cordFrame.z,cordFrame.y);
     float width=length(fwidth(cordFrame.yz));
     float plait=3.*angle+1.4*sin(8.*t+angle);
     float streak=texture2D(grain,vec2(cos(angle)*.08+sin(angle)*.11,t*.07)).r;
     float threads=.5+(1.-smoothstep(.23,.97,width))*(.31*cos(plait)+.16*sin(6.*angle+9.*t));
     // Carry fine longitudinal relief from the muscular base into
     // the strands. Fall back to a smooth cylinder at a distance.
     float twist=angle+.087*sin(14.*t+plait)+.18*t;
     float glossBand=(1.-smoothstep(.045,.58,width))*
        (.46*sin(7.*twist)+.23*sin(13.*twist)+.31*(streak-.5));
     vec3 wet=normalize(n+glossBand*.21*normalize(vec3(-n.y,n.x,.08)));
     float foot=1.-smoothstep(.028,.28,t+.094*(streak-.5)+.037*(threads-.5));
     float insertion=smoothstep(.78,1.,t);
     float sheen=pow(max(0.,dot(wet,normalize(v+vec3(.79,.18,.18)))),39.);
     float glint=pow(max(0.,dot(wet,normalize(v+light))),74.);
     vec3 cord=mix(vec3(.71,.481,.345),vec3(1.,.9,.817),.68*streak+.32*threads);
     cord=mix(cord,vec3(.53,.164,.13)*(.74+.49*streak),foot+.29*insertion);
     c=cord*(.28+.52*diffuse+.14*streak+.23*threads+.08*fiber+.08*insertion+.15*glossBand);
     c+=vec3(.91,.755,.638)*(.27*edge+.61*glint+.46*sheen)*(.43+.68*threads);
   }
   if(!intact)c*=1.-.65*smoothstep(32.,74.,length(E));
 }
 if(closeView>.5&&focus==part)c+=vec3(.11,.079,.039);
 // Keep the corresponding leaflet insertions visible when a head
 // is selected. The cords still belong to their valve as a whole.
 float support=max(linkWeight.x,linkWeight.y);
 if(contact>=0.){
   float rough=smoothstep(.54,.83,contact);
   c*=vec3(1.,.91,.88)+vec3(.12,.13,.14)*rough;
   c+=vec3(.191,.163,.146)*support*(.6+.4*diffuse);
 }
 // Keep the crescent of attachment continuous with the red wall.
 // Coordinates run with the leaflet, including the thin marginal band.
 if(muscles.x<0.&&(roomKey>0.||closeView>.5)){
          float u=along,t=contact;
          // Carry the texture with the sheet. Sweep bundles between the
          // two high corners and finer fibres from hinge to free margin.
          float bell=sin(3.141593*u);
          float bow=.078*bell+.014*sin(20.*u+variation*30.+3.*t);
          float row=t-.55*bow-.022*sin(9.*u+6.*t)+.17*variation;
          float cloud=texture2D(grain,vec2(u*.052,row*.038)).r;
          float layer=texture2D(grain,vec2(u*.083,row*.224+.009*cloud)).r;
          float arcs=texture2D(grain,vec2(u*.142,row*.79+.012*layer)).r;
          float spokes=texture2D(grain,vec2(.86*u+.02*row+.004*layer,.13*row)).r;
          float crossGrain=texture2D(grain,vec2(.46*u,.37*row)).r;
          float knot=exp(-230.*(u-.5)*(u-.5)-165.*(t-.92)*(t-.92));
          float band=exp(-155.*(t-.875)*(t-.875));
          float seam=smoothstep(.925,1.,t);
          float root=1.-smoothstep(.012,.41,t+.13*(layer-.5));
          float weave=texture2D(grain,vec2(.23*u+.002*layer,.28*row+.009*cloud)).r;
          float lines=.18*cloud+.16*layer+.15*arcs+.106*spokes+.17*crossGrain+.12*weave+.114*soft;
          float crimp=.5+.5*sin(row*92.+5.*cloud+2.2*sin(9.*u)+.43*arcs);
          float relief=.093*cloud+.027*layer+.008*arcs+.009*spokes+.018*weave+.057*band+.06*knot;
          vec3 dx=dFdx(-E),dy=dFdy(-E),a=cross(dy,n),b=cross(n,dx);
          float det=dot(dx,a);
          vec3 wet=normalize(n-sign(det)*(a*dFdx(relief)+b*dFdy(relief))/max(.00001,abs(det)));
          float fill=.44+.39*max(0.,dot(wet,light))+.19*abs(dot(wet,v));
          float glint=pow(max(.0,dot(normalize(light*.67+v),wet)),67.);
          float side=pow(max(0.,dot(wet,normalize(v+vec3(.65,.23,.4)))),39.);
          vec3 film=mix(vec3(.46,.111,.088),vec3(1.,.818,.708),.064+.97*lines+.044*crimp);
          vec3 margin=vec3(.97,.76,.58)*(.76+.39*lines);
          film=mix(film,margin,.56*band+.34*knot);
          film=mix(film,vec3(.437,.106,.081)*(.61+.7*lines),root*.91);
          film*=fill*(1.-(.64-.46*amount)*seam);
          film+=vec3(.99,.842,.747)*(.26*edge+.39*glint+.295*side+.094*band+.084*knot);
          c=mix(c,film,.88);
 }
 // The folded band that seals against the next flap is thicker
 // than the clear middle. Anchor both grain and highlights to the
 // same sheet coordinates as the cord insertions.
 if(inlet&&contact>=0.){
        // Follow a cord into its insertion. Gather the finer ridges
        // towards the attachment and keep the intervening sheet thin.
        float u=along,t=contact;
        float swell=sin(3.141593*u);
        float arc=t+.062*swell*sin(7.3*u+.98*t+4.*variation)+.017*sin(19.*u+3.*t);
        float gather=u+.008*sin(11.*u+9.*t)+.003*support;
        float cloud=texture2D(grain,vec2(.041*gather,.021*arc)).r;
        float layer=texture2D(grain,vec2(.076*gather,arc*.116+.008*cloud)).r;
        float fold=texture2D(grain,vec2(.191*gather+.009*layer,arc*.035)).r;
        float detail=1.-smoothstep(.003,.021,length(fwidth(vec2(u,t))));
        float thread=texture2D(grain,vec2(.19*gather,arc*.49+.007*layer)).r;
        float crossBand=texture2D(grain,vec2(.63*gather+.012*arc+.007*fold,.117*t)).r;
        thread=mix(.5,thread,detail);
        crossBand=mix(.5,crossBand,detail);
        float base=1.-smoothstep(.02,.42,t+.12*(cloud-.5));
        float margin=smoothstep(.58,.84,t+.113*(layer-.5));
        float seam=smoothstep(.945,1.,t);
        float clear=(1.-base)*(1.-.91*margin);
        float pucker=.5+.5*sin(71.*gather+2.*layer+3.*arc+3.*fold);
        float fibres=.34*layer+.21*cloud+.24*thread+.21*crossBand;
        float insertion=smoothstep(.07,.87,support+.21*(fold-.5))*margin;
        float lift=.135*cloud+.034*layer+.009*thread+.008*crossBand+.018*fold
                  +margin*(.059*fold+.043*pucker+.081*insertion+.021*layer);
        vec3 dx=dFdx(-E),dy=dFdy(-E),a=cross(dy,n),b=cross(n,dx);
        float det=dot(dx,a);
        vec3 wet=normalize(n-sign(det)*(a*dFdx(lift)+b*dFdy(lift))/max(abs(det),.00001));
        float lambert=.43+.51*max(0.,dot(wet,light))+.24*abs(dot(wet,v));
        float gloss=pow(max(0.,dot(wet,normalize(v+light))),71.);
        float side=pow(max(0.,dot(wet,normalize(v+vec3(.65,.26,.38)))),49.);
        float trace=pow(max(0.,dot(wet,normalize(v+vec3(-.39,-.48,.5)))),87.);
        vec3 membrane=mix(vec3(.51,.152,.106),vec3(1.,.875,.72),.18+1.01*fibres);
        membrane=mix(membrane,vec3(.99,.739,.556)*(.63+.37*fold+.31*pucker),.54*margin);
        membrane=mix(membrane,vec3(.43,.079,.056)*(.64+.76*cloud),base*.94);
        membrane*=vec3(1.,1.-.17*clear,1.-.15*clear);
        membrane*=lambert*(1.-(.56-.42*amount)*seam)*(.75+.49*cloud);
        membrane+=vec3(1.,.87,.78)*(.45*gloss+.29*side+.33*trace+.24*edge+
          .16*insertion+.056*margin*thread+.095*margin*pucker);
        c=mix(c,membrane,.93);
 }
 if(roomKey>0.)c=inBlood(c,.72*E,roomKey);
 float alpha=emphasis(part);
 if(closeView<.5){
   if(focus==keyId)alpha=1.;
   // Keep the barrier to outflow visible while the atrial sample
   // is selected. The ventricular supports can fade behind it.
   if(contact>=0. && ((focus==${chamberPartId("la-blood")}. && keyId==${partId("mitral")}.)
      || (focus==${chamberPartId("ra-blood")}. && keyId==${partId("tricuspid")}.) ))alpha=.78;
        // The other edges need to remain visible as they meet.
        if(contact>=0. && focus>=groupStart && focus<groupStart+groupCount)
          alpha=max(alpha,mix(.46,.29,amount));
        if(focus==flap){
          alpha=1.;
          // The gold free margin moves with the mesh. A narrow cool
          // seam marks the hinge, which stays attached as the flap opens.
          if(contact>=0.){
            float freeEdge=smoothstep(.854,.957,contact);
            float hinge=1.-smoothstep(.017,.082,contact);
            c=mix(c*1.18,vec3(1.,.686,.103)*(.68+.45*diffuse+.15*fiber),.86*freeEdge);
            c=mix(c,vec3(.394,.907,.861),.80*hinge);
          }else c+=vec3(.22,.13,.056);
        }
   float activeLink=focus==2.?support:focus==muscles.x?linkWeight.x:focus==muscles.y?linkWeight.y:0.;
   if(activeLink>0.){
     // Keep the insertion in the fabric of the flap instead of
     // painting a luminous round spot on the other side.
     if(contact<0.) c*=vec3(1.15,1.1,1.04);
     else c+=vec3(.104,.075,.052)*activeLink;
     alpha=max(alpha,contact<0.?1.:.47+.31*activeLink);
   }
   if(focus>0.&&(focus==2.||focus==muscles.x||focus==muscles.y)&&contact>=0.&&muscles.x>0.)alpha=max(alpha,.5);
 }
 gl_FragColor=vec4(c,alpha);
 }`,
    });
    const m = new T.Mesh(g, material);
    m.frustumCulled = false;
    m.name = k;
    m.userData.part = id;
    if (ids[0] > 0) {
      // A selected cord is opaque even though the other branches
      // and leaflet share a transparent draw. Resolve the nearest
      // strand first. Otherwise the back of every ring shines through.
      const depth = new T.ShaderMaterial({
        uniforms: material.uniforms,
        vertexShader: material.vertexShader,
        side: T.DoubleSide,
        colorWrite: false,
        fragmentShader: `
          ${cutGLSL}
          uniform float focus,closeView,roomKey;
uniform vec2 muscles;
          varying float contact;
          varying vec3 local;
          varying vec2 linkWeight;
          void main(){
            float id=linkWeight.x>linkWeight.y?muscles.x:muscles.y;
            if(contact>=0. || ((roomKey>0.||closeView>.5)&&acrossCut(local)>0.) || (focus!=2. && id!=focus)) discard;
            gl_FragColor=vec4(0.);
          }`,
      });
      const solid = new T.Mesh(g, depth);
      solid.visible = false;
      solid.frustumCulled = false;
      solid.name = "Cord depth " + id;
      m.add(solid);
      supports.push(solid);
    }
    sets.get(k)!.add(m);
    surfaces.push(m);
  }
  return {
    group,
    add,
    sets,
    surfaces,
    lining,
    resolveSupports(id: number) {
      for (const solid of supports) {
        const { x, y } = solid.material.uniforms.muscles.value;
        solid.visible = id === 2 || id === x || id === y;
      }
    },
    inHeart(
      cycle: HeartCycle,
      phase: number,
      squeeze: number,
      atrium: number,
      height: number,
      normal: T.Vector3,
      shortening: T.Vector2,
      lens: Valve | null = null,

      externalRoot = false,
    ) {
      pose.closeView.value = +!!lens;
      const flow = lens ? valveFlow(cycle, lens, phase) : null;
      for (const [k, m] of currents) m.visible = k === lens && !!flow && !shared.focus.value;
      if (lens && flow) {
        const av = lens === "mitral" || lens === "tricuspid";
        const left = lens === "mitral" || lens === "aortic";
        fluid.uniforms.passage.value.set(
          flow.elapsed,
          flow.aperture * (0.66 + 0.34 * Math.min(1, flow.gradient / 4)),
          av ? 1 : -1,
          +left,
        );
      }
      for (const [k, m] of collars) m.visible = k === lens;
      pose.squeeze.value = squeeze;
      pose.atrium.value = atrium;
      pose.plane.value = height;
      pose.planeNormal.value.copy(normal);
      pose.shortening.value.copy(shortening);
      for (const [key, set] of sets) {
        set.visible = externalRoot ? key === "mitral" : !lens || key === lens;
        openings.get(key)!.value = swing(cycle, key, phase);
      }
    },
    dispose() {
      for (const m of collars.values()) m.geometry.dispose();
      for (const m of currents.values()) m.geometry.dispose();
      for (const solid of supports) solid.material.dispose();
      fluid.dispose();
      lining.dispose();
      for (const m of surfaces) {
        m.material.dispose();
        m.geometry.dispose();
      }
    },
  };
}

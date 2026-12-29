// The exterior is rendered on the atlas skin itself. Work in millimetres
// before posing so small details stay on the same surface through a stride.
// All colours and the cropped hair are illustrative. The two physiology
// inputs are shared with Skin. Neither measures a particular cheek or pore.
export const portraitShade = `
  if(head>.001) {
    float front=smoothstep(27.,60.,P.z);
    float scale=1.-smoothstep(.72,2.72,length(fwidth(P)));
    float x=abs(P.x+.65);
    vec2 orbit=vec2(x-30.4,P.y-1595.85);
    float brow=orbit.y-(14.1-.015*orbit.x*orbit.x+.093*orbit.x);
    float bed=1.-smoothstep(1.6,5.1,abs(brow)+.007*orbit.x*orbit.x);
    float fiber=field(vec3(.5*orbit.x-.68*brow,brow*2.2,.16*P.z));
    float hairs=smoothstep(.13,.96,fiber);
    float arch=bed*front*smoothstep(-24.,-13.,orbit.x)*(1.-smoothstep(16.,27.,orbit.x));
    float pores=field(P*2.9+.63*field(P*.34));
    float cheek=front*(1.-smoothstep(6.,34.,length(orbit-vec2(5.,-25.))));
    float socket=front*(1.-smoothstep(5.,21.,length(orbit*vec2(.79,1.26))));
    vec2 nostril=vec2(abs(P.x)-7.4,P.y-1558.6);
    float nose=front*(1.-smoothstep(.65,4.,length(vec2(nostril.x,1.45*nostril.y-.32*nostril.x))));
    float grain=field(P*.138+pores*.58);
    float warmth=smoothstep(.012,.46,skinHeat.x);
    float wet=smoothstep(.08,1.,skinHeat.z);
    shade*=1.+head*(.083*(grain-.49)+.095*scale*(pores-.49));
    shade*=mix(vec3(1.),vec3(1.016,.969,.927),head);
    shade+=vec3(.039,-.019,-.013)*cheek;
    shade+=warmth*vec3(.05,-.041,-.031)*(.26*head+.74*cheek);
    shade*=1.-.24*socket-.5*nose;
    // Soften shadows at the lower orbital rim and under the lip.
    float under=length(vec2(orbit.x*.45,orbit.y+8.-.009*orbit.x*orbit.x));
    shade*=1.-front*.092*(1.-smoothstep(1.,7.,under));
    shade*=1.-front*.15*(1.-smoothstep(1.,8.,length(vec2(P.x*.44,P.y-1521.))));
    shade=mix(shade,vec3(.135,.086,.064)*(.63+.58*light),arch*(.61+.34*mix(.5,hairs,scale)));
    vec3 h=normalize(normalize(vec3(-.46,.62,.73))+v);
    float lit=max(0.,dot(n,h));
    shade+=(.043+wet*.094)*pow(lit,31.)*(.63+.72*pores);
    // A close crop, tapering away over the ears and at the nape.
    float temple=smoothstep(18.,56.,P.z);
    float nape=mix(1519.,1611.,smoothstep(-93.,-34.,P.z));
    float hairline=mix(nape,1662.+.0024*x*x-7.*smoothstep(31.,57.,x),temple);
    float sideburn=smoothstep(-10.,5.,P.z)*(1.-smoothstep(10.,23.,P.z));
    hairline-=sideburn*26.;
    float distanceIn=P.y-hairline+(field(P*.071)-.49)*6.+(grain-.45)*3.;
    if(distanceIn>-12.){
      float taper=mix(18.,7.,temple);
      float strand=field(P*vec3(2.04,.95,1.46)+.62*grain);
      float clump=field(P*.41+grain);
      float depth=smoothstep(-7.,taper,distanceIn+(strand-.5)*10.);
      float cut=smoothstep(1.,33.,distanceIn);
      vec3 hair=mix(vec3(.21,.149,.116),vec3(.098,.067,.054),cut);
      hair*=.59+.46*light+.23*edgeLight;
      hair*=1.+.62*(clump-.5)+scale*.79*(strand-.5);
      hair+=vec3(.076,.079,.092)*pow(lit,9.)*(.4+.8*clump);
      shade=mix(shade,hair,depth*mix(.88,1.,cut));
    }
    // Small drops at the brow grow, shift and clear on the motion
    // clock. Their coverage follows whole-body sweat production.
    if(wet>.005 && scale>.001 && front>.01 && P.y>1558. && P.y<1676.){
      vec2 p=vec2(P.x+.07*P.y, P.y+3.*sin(.053*P.x));
      vec2 cell=floor(p/vec2(6.,8.));
      float seed=field(vec3(cell,1.));
      float elapsed=fract(travel*(.12+.16*seed)+field(vec3(cell,2.)));
      float browArea=smoothstep(1611.,1628.,P.y);
      float edgeFace=smoothstep(40.,56.,x)*smoothstep(1558.,1580.,P.y);
      float amount=max(browArea,edgeFace)*(1.-smoothstep(-8.,5.,distanceIn))*front;
      float exists=smoothstep(seed*.9,seed*.9+.14,amount*wet);
      vec2 center=vec2(1.1+3.8*field(vec3(cell,3.)),3.+3.9*field(vec3(cell,4.)));
      center.y-=2.*smoothstep(.63,.99,elapsed);
      vec2 offset=mod(p,vec2(6.,8.))-center;
      float radius=(.52+.98*seed)*(.42+.58*smoothstep(.03,.71,elapsed));
      float r=length(offset*vec2(1.,.86))/radius;
      float drop=scale*exists*smoothstep(.0,.15,elapsed)*(1.-smoothstep(.88,1.,elapsed));
      float rim=1.-smoothstep(.57,1.24,r);
      vec2 unit=offset/radius;
      float glint=1.-smoothstep(.09,.64,length(unit-vec2(-.28,.29)));
      float reflected=1.-smoothstep(.08,.68,length(unit-vec2(.29,-.65)));
      shade+=drop*(vec3(.79,.87,.95)*(.91*glint+.38*reflected)+rim*vec3(-.23,-.16,-.115));
    }
  }
`;

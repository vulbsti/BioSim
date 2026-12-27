// Use the far lining of this pocket as the image under the water.
// Keep the blue teaching colour even in very shallow pockets. This is
// an optical illustration, separate from the water balance in the model.
export const luminalWater = `
vec3 acrossWater(vec3 q,vec3 eye,float line,float time,float depth){
 #ifdef STOMACH
 const float spacing=2.3, cutoff=.835, band=2.9, falloff=16.;
 const int steps=60;
 #else
 const float spacing=1.12, cutoff=.772, band=.92, falloff=6.;
 const int steps=40;
 #endif
 float a=.11*q.x-.083*q.z+.063*q.y+time;
 #ifdef STOMACH
 // This surface replays a single contraction from the same instant.
 float b=.17*q.z-.038*q.x+.057*q.y-2.*time;
 float ripple=.52*sin(a)+.38*cos(b)+.1*sin(3.*a-b);
 #else
 float b=.17*q.z-.038*q.x+.057*q.y-1.73*time;
 float ripple=.52*sin(a)+.38*cos(b)+.1*sin(2.7*a-b);
 #endif
 float surface=1.-smoothstep(.0,band,abs(line));
 // The cut face looks straight through. On the liquid surface look
 // down into the pool, with a shallow wobble from the travelling crest.
 vec3 normal=normalize(vec3(-.2*cos(a),1.,.14*sin(b)));
 vec3 ray=mix(-eye,refract(-eye,normal,.75),surface*smoothstep(-.04,.17,dot(eye,normal)));
 ray=normalize(ray+vec3(.012*cos(a),.028*ripple,.011*sin(b)));
 float lo=0.,hi=0.;
 for(int i=0;i<steps;i++){
    hi+=spacing;
    if(wetPocket(q+ray*hi)<cutoff)break;
    lo=hi;
 }
 for(int i=0;i<4;i++){
    float mid=.5*(lo+hi);
    if(wetPocket(q+ray*mid)<cutoff)hi=mid;
    else lo=mid;
 }
 vec3 end=q+hi*ray;
 #ifdef STOMACH
 vec3 wall=lining(end,-ray,depth+hi);
 #else
 vec3 wall=mucosaIn(end,-ray,depth+hi);
 #endif
 float column=1.-exp(-hi/(falloff*1.65));
 float folded=dot(wall,vec3(.67,.24,.09));
 #ifdef STOMACH
 float focus=.5+.5*sin(2.*a+1.42*cos(b)+ripple);
 #else
 float focus=.5+.5*sin(2.4*a+1.42*cos(b)+ripple);
 #endif
 float gleam=pow(focus,8.);
 float rim=1.-smoothstep(0.,.21*band,abs(line));
 vec3 water=mix(vec3(.052,.394,.533),vec3(.02,.175,.314),column);
 water+=vec3(.072,.52,.66)*folded*(1.01-.28*column);
 water+=vec3(.68,.48,.36)*wall*(1.-.64*column);
 water+=vec3(.57,.87,1.)*(.043*ripple+.088*gleam+.136*surface);
 // A thin rim on the crest leaves the lining visible through
 // broad shallow stretches.
 return water + vec3(.81,.926,.97)*(.14*rim+.207*surface*gleam);
}
`;

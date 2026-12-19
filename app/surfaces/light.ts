// Shared heart deformation for the Body and Pulse cameras. All coordinates
// in this function are millimetres relative to the same chest landmark.
export const motion = `
void contract(inout vec3 p,inout vec3 n,float squeeze,float atrium){
 float lower=1.-smoothstep(-47.,22.,p.y);
 float lift=squeeze*lower;
 float a=.115*lift;
 mat2 twist=mat2(cos(a),sin(a),-sin(a),cos(a));
 float shrink=1.-.092*lift-.035*atrium*(1.-lower)*(1.-smoothstep(-8.,45.,p.y));
 p.xz=twist*((p.xz-vec2(4.,7.))*shrink)+vec2(4.,7.);
 p.y+=9.*lift;
 n.xz=twist*n.xz;
}
`;

// Object-space pigment stays fixed to moving tissue. The two broad area
// highlights and grazing reflection approximate a thin moist coating.
// Color and sheen are illustrative. Occlusion comes from atlas geometry.
const proceduralField = `
float hash3(vec3 p){
 p=fract(p*vec3(.1031,.1030,.0973));
 p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);
}
float field(vec3 v){
 vec3 i=floor(v),t=fract(v);t=t*t*(3.-2.*t);
 vec3 a=vec3(1.,0.,0.),b=a.yxz,c=a.yzx;
 return mix(mix(mix(hash3(i),hash3(i+a),t.x),mix(hash3(i+b),hash3(i+a+b),t.x),t.y),
 mix(mix(hash3(i+c),hash3(i+a+c),t.x),mix(hash3(i+b+c),hash3(i+a+b+c),t.x),t.y),t.z);
}
`;
export const lightResponse = `
vec3 illuminate(vec3 pos,vec3 eye,vec3 normal,vec3 color,float damp,float contact,float bank,float kind){
 vec3 v=normalize(eye),n=normalize(normal);
 if(dot(n,v)<0.)n=-n;
 vec3 key=normalize(vec3(-.55,.84,.63)),side=normalize(vec3(.85,.42,-.22));
 float fine=field(pos*1.45);
 float mottling=.58*field(pos*.081)+.27*field(pos*.35)+.15*fine;
 vec3 base=color*(.75+.47*mottling);
 if(kind>=0.&&kind<.5){
 float adipose=smoothstep(.24,.94,bank+.39*(mottling-.5)+.17*(fine-.5));
 base=mix(base,vec3(.76,.47,.255)*(.77+.4*mottling),adipose*.76);
 }else if(abs(kind-7.)<.4){
 base*=.9+.1*cos(pos.y*4.7+pos.x*.18+pos.z*1.17+9.*mottling);
 }
 vec3 dx=dFdx(-eye),dy=dFdy(-eye),a=cross(dy,n),b=cross(n,dx);
 float det=dot(dx,a);
 float height=.034*(mottling-.5)+.012*(fine-.5);
 n=normalize(n-sign(det)*(a*dFdx(height)+b*dFdy(height))/max(abs(det),.00001));
 float edge=pow(1.-clamp(dot(v,n),0.,1.),3.);
 float keyLight=max(0.,(dot(key,n)+.32)/1.32);
 float fill=max(0.,dot(side,n));
 float spec=pow(max(0.,dot(normalize(key+v),n)),52.);
 float rim=pow(max(0.,dot(normalize(side+v),n)),85.);
 float wet=damp*(.74+.42*fine);
 float ao=1.-.87*contact;
 vec3 c=base*(vec3(.39,.315,.30)+.72*keyLight+.44*fill);
 c+=vec3(.45,.23,.17)*edge*.63+vec3(.035,.045,.055)*max(n.y,0.);
 c+=vec3(1.,.95,.89)*wet*(spec*.46+rim*.63+.16*edge);
 c+=vec3(.29,.245,.225)*pow(max(0.,dot(n,normalize(vec3(.06,.85,.36)))),11.)*wet;
 return c*ao;
}
vec3 pigment(float k){
 if(k<.5)return vec3(.55,.225,.19);
 if(k<1.5)return vec3(.72,.35,.28);
 if(k<2.5)return vec3(.42,.275,.305);
 if(k<3.5||abs(k-5.)<.4)return vec3(.83,.385,.28);
 if(k<4.5)return vec3(.37,.17,.19);
 if(k<6.5)return vec3(.91,.655,.53);
 if(k<8.5)return vec3(.78,.496,.389);
 if(k<9.5)return vec3(.54,.235,.165);
 if(k<10.5)return vec3(.555,.196,.152);
 if(k<11.5)return vec3(.79,.47,.335);
 if(k<12.5)return vec3(.745,.353,.269);
 if(k<13.5)return vec3(.858,.575,.331);
 if(k<14.5)return vec3(.823,.484,.319);
 if(k<15.5)return vec3(.793,.371,.297);
 if(k<16.5)return vec3(.724,.345,.286);
 return vec3(.69,.407,.328);
}
`;
export const lighting = proceduralField + lightResponse;

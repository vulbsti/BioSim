// A single muscle bed supplies the model's L/min reading. Use one
// scale across efforts, the initial body and recovery. The distribution
// within the limb is anatomical shading, never a set of local readings.
export const workingMuscle = `
#ifdef MUSCLE
vec4 perfusion(vec3 p,vec3 n,vec3 v,vec3 axis,float shadow,float flow,float exposed,float selected){
  vec3 transverse=p-axis*dot(p,axis);
  float fascicle=field(.071*transverse+.0082*p);
  float grain=field(.31*transverse+.021*p+fascicle*.67);
  float fibre=field(.84*transverse+.027*p+.13*grain);
  float seam=smoothstep(.694,.836,grain+.16*(fibre-.46));
  float light=clamp(dot(n,normalize(vec3(-.48,.61,.72))),0.,1.);
  float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
  float shine=pow(max(0.,dot(n,normalize(vec3(-.48,.61,.72)+v))),15.);
  float running=clamp((sqrt(flow)-.90)/2.36,0.,1.);
  float color=clamp(running*(.58+.62*fascicle+.35*grain),0.,1.);
  vec3 cool=vec3(.259,.267,.356);
  vec3 warm=mix(vec3(.67,.135,.087),vec3(.982,.373,.162),smoothstep(.38,.93,color));
  vec3 tissue=mix(cool,warm,smoothstep(-.08,.63,color));
  tissue=mix(tissue,vec3(.979,.687,.536),.215*seam);
  tissue*=.67+.386*fascicle+.255*grain+.12*fibre;
  tissue*=.446+.59*light+.14*rim;
  tissue*=1.-.29*shadow;
  tissue+=vec3(.988,.734,.616)*(.123*shine+.08*rim+.142*color*color);
  return vec4(tissue,mix(.125,.76+.125*running,exposed)+selected*.27);
}
#endif`;

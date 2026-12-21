// A single muscle bed supplies the model's L/min reading. Use one
// scale across efforts, the initial body and recovery. The distribution
// within the limb is anatomical shading, never a set of local readings.
export const workingMuscle = `
#ifdef MUSCLE
uniform float legFocus;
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
  vec3 cool=vec3(.201,.317,.439);
  vec3 warm=mix(vec3(.49,.097,.091),vec3(.962,.332,.135),smoothstep(.37,1.04,color));
  vec3 tissue=mix(cool,warm,smoothstep(-.08,.63,color));
  tissue=mix(tissue,vec3(.979,.687,.536),.27*seam);
  tissue*=.51+.52*fascicle+.38*grain+.16*fibre;
  tissue*=.316+.752*light+.226*rim;
  tissue*=1.-.55*shadow;
  tissue+=vec3(.988,.734,.616)*(.163*shine+.051*rim+.089*color*color*light);
  if(legFocus>0.){
    float body=dot(tissue,vec3(.54,.38,.08));
    tissue=mix(tissue*.52,vec3(.34,.51,.67)*body,.69);
  }
  return vec4(tissue,mix(.104,.9+.095*running,exposed)+selected*.27);
}
#endif`;

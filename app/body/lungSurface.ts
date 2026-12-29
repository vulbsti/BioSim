// The atlas resolves the lobes, not individual lobules. Use the same
// irregular partitions in resting millimetres for a surface or a section.
// No generated point is an airway ID or a regional ventilation estimate.
export const lobules = `
vec3 pulmonaryPartition(vec3 p){
  vec3 r = p - vec3(0.,1320.,0.);
  r += 1.3*sin(.081*r.yzx+.029*r.zxy)+.36*cos(.41*r.zxy+.06*r);
  vec3 q = r*vec3(.064,.056,.068);
  vec3 cell=floor(q), u=fract(q);
  float near2=8., next2=8., tint=.5;
  for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){
    vec3 shift=vec3(float(i),float(j),float(k));
    vec3 seed=fract((cell+shift)*vec3(.1031,.1030,.0973));
    seed+=dot(seed,seed.yxz+33.33);
    vec3 jitter=fract((seed.xxy+seed.yxx)*seed.zyx);
    vec3 v=shift+.14+.72*jitter-u;
    float d=dot(v,v);
    next2=min(next2,max(near2,d));
    if(d<near2){near2=d;tint=jitter.y;}
  }
  // Approximate distance to a septum. Widen and soften thin markings
  // as the view recedes instead of letting them break into pixels.
  float gap=7.6*(sqrt(next2)-sqrt(near2));
  float px=max(.035,.58*length(fwidth(p)));
  float line=(1.-smoothstep(.07,.48+px,gap))*(.55/(.55+px));
  return vec3(tint,line,1.-smoothstep(.14,1.85+px,gap));
}
`;

export const pleuralLight = `
${lobules}
vec3 lungSurface(vec3 p,vec3 eye,vec3 normal,float contact){
  vec3 v=normalize(eye), n=normalize(normal);
  if(dot(n,v)<0.)n=-n;
  vec3 unit=pulmonaryPartition(p);
  float fine=field(p*.83), blush=field(p*.074+.28*fine);
  float speck=field(p*.38+.52*blush);
  float pigment=.12+.88*smoothstep(.24,.75,speck);
  float seam=unit.y*(.18+.82*pigment);
  float shade=.39*blush+.29*field(.029*p)+.155*unit.x+.165*speck;
  vec3 color=mix(vec3(.49,.192,.235),vec3(.932,.586,.544),shade);
  color*=.906+.144*fine+.08*speck-.019*unit.z;
  color=mix(color,vec3(.224,.129,.173),seam*.335);
  // The film is smoother than the spongy tissue beneath. A narrow
  // reflection crosses the lobe as the camera turns.
  float h=.039*field(p*.15)+.012*fine+.026*(1.-unit.z);
  vec3 dx=dFdx(-eye),dy=dFdy(-eye);
  vec3 a=cross(dy,n), b=cross(n,dx);
  float det=dot(dx,a);
  n=normalize(n-sign(det)*(a*dFdx(h)+b*dFdy(h))/max(.00001,abs(det)));
  vec3 key=normalize(vec3(-.61,.74,.72));
  vec3 light=normalize(vec3(.86,.42,.15));
  float edge=pow(1.-max(dot(v,n),0.),2.6);
  float kd=clamp(.34+.66*dot(n,key),0.,1.);
  float side=max(dot(n,light),0.);
  vec3 c=color*(vec3(.348,.287,.293)+.82*kd+.34*side);
  c+=vec3(.176,.094,.086)*edge;
  float front=max(dot(n,normalize(v+key)),0.);
  float right=max(dot(n,normalize(v+light)),0.);
  float film=.101*pow(front,23.)+.382*pow(front,139.)+.365*pow(right,142.);
  film+=edge*(.061+.15*kd);
  c+=vec3(.95,.97,1.)*film*(.79+.36*fine);
  return c*(1.-.85*contact);
}
`;

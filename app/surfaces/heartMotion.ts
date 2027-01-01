import { MathUtils, Vector3 } from "three";

// Local millimetres, relative to (20, 1332, 22) in the body atlas.
// The inlet centres bracket the origin of this long axis. It runs
// toward the ventricular tip, nearly along the four-chamber slice.
// Both ventricular walls share the basal descent. The interior has
// an additional inward pull for each chamber in pulse/section.ts.
const base = new Vector3(-5.6, -35.9, -5.1);
const axis = new Vector3(0.536, -0.431, 0.738).normalize();
const baseTravel = 11.5;
const basalTurn = -0.058,
  apicalTurn = 0.125;
const { smoothstep } = MathUtils;

// The same pose drives the ray hits, coronary labels, conduction
// fibres and the camera that accompanies a cell into a ventricle.
export function poseHeart(p: Vector3, squeeze: number, atrium: number) {
  const x = p.x - base.x,
    y = p.y - base.y,
    z = p.z - base.z;
  const d = x * axis.x + y * axis.y + z * axis.z;
  const a = x - axis.x * d,
    b = y - axis.y * d,
    c = z - axis.z * d;
  const weight = (1 - smoothstep(p.y, -8, 40)) * smoothstep(d, -51, -9);
  const active = MathUtils.clamp(squeeze, 0, 1.12) * weight;
  const tip = smoothstep(d, 3, 76);
  const angle = active * (basalTurn + (apicalTurn - basalTurn) * tip);
  const reach = d + baseTravel * active * (1 - tip);
  const band = smoothstep(d, -17, 24);
  const width = 1 - active * (0.028 + 0.058 * band) - 0.042 * atrium * weight * (1 - band);
  const cs = width * Math.cos(angle),
    sn = width * Math.sin(angle);
  return p.set(
    base.x + axis.x * reach + a * cs + (axis.y * c - axis.z * b) * sn,
    base.y + axis.y * reach + b * cs + (axis.z * a - axis.x * c) * sn,
    base.z + axis.z * reach + c * cs + (axis.x * b - axis.y * a) * sn,
  );
}

// Keep the arch and distant veins still. In systole the valve plane
// descends as the base and tip rotate in opposite directions. This is
// an illustrative displacement field, not measured tissue strain.
export const motion = `
void contract(inout vec3 p,inout vec3 n,float squeeze,float atrium){
 const vec3 base=vec3(${base.toArray().join(",")});
 const vec3 axis=vec3(${axis.toArray().join(",")});
 float d=dot(p-base,axis);
 vec3 radial=(p-base)-axis*d;
 float weight=(1.-smoothstep(-8.,40.,p.y))*smoothstep(-51.,-9.,d);
 float contraction=clamp(squeeze,0.,1.12)*weight;
 float tip=smoothstep(3.,76.,d);
 float angle=contraction*mix(${basalTurn},${apicalTurn},tip);
 float reach=d+${baseTravel}*contraction*(1.-tip);
 float band=smoothstep(-17.,24.,d);
 float width=1.-contraction*(.028+.058*band)-.042*atrium*weight*(1.-band);
 float cs=cos(angle),sn=sin(angle);
 p=base+axis*reach+width*(radial*cs+cross(axis,radial)*sn);
 n=n*cs+cross(axis,n)*sn+axis*(dot(axis,n)*(1.-cs));
}
`;

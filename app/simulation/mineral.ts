// A prepared ionized-calcium trace over an hour, mmol/L. Both cases
// receive exactly this trace. No inference from total serum calcium,
// and no feedback into the prescribed values or the body trial.
export type CalciumMode="responsive"|"fixed";
const observed=[
 [0,1.25],[4,1.25],[10,1.12],[24,1.12],[32,1.25],[60,1.25]
] as const;
function ionized(minute:number){
 for(let j=1;j<observed.length;j++){
   const [a,x]=observed[j-1],[b,y]=observed[j];
   if(minute<=b)return x+(y-x)*(minute-a)/(b-a)
 }
 return observed[observed.length-1][1];
}
const steps=720;
const dt=60/steps;
const pthHalfLife=3; // min. Short circulating lifetime, Endotext NBK621186.
// Per 100 filtered parts, both examples take back 92 upstream.
export const distalSupply=8;
function series(mode:CalciumMode){
 let pth=1,action=0,relativeTransit=0;
 const frames=[];
 for(let i=0;i<=steps;i++){
   const calcium=ionized(i*dt);
   // Relative release and a delayed change in the fraction lost at
   // the kidney. Gain, delay and range are fictional teaching choices.
   const fall=(1.25-calcium)/.13;
   const release=mode==="fixed"?1:1+1.8*fall;
   const escape=2-1.1*action;
   const uptake=distalSupply-escape;
   frames.push({calcium,release,pth,escape,action,uptake,relativeTransit});
   // Integrate relative transport so changes in uptake alter the pace
   // without jumps or reversals when replaying the illustrated cell.
   relativeTransit+=uptake/(distalSupply-2)/steps;
   action+=((pth-1)/1.8-action)*-Math.expm1(-dt/6);
   pth+=(release-pth)*-Math.expm1(-Math.LN2*dt/pthHalfLife);
 }
 return frames
}
const cases={responsive:series("responsive"),fixed:series("fixed")};
export function calciumAt(t:number,mode:CalciumMode="responsive"){
 const at=Math.max(0,Math.min(1,t))*steps,i=Math.floor(at);
 const a=cases[mode][i],b=cases[mode][i+1]??a;
 const read=(key:keyof typeof a)=>a[key]+(b[key]-a[key])*(at-i);
 return {minute:Math.round(at/12*1e8)/1e8,calcium:read("calcium"),pth:read("pth"),release:read("release"),action:read("action"),uptake:read("uptake"),relativeTransit:read("relativeTransit"),escape:read("escape"),recovered:100-read("escape")}
}

// An illustrative cycle on one trabecular surface. One unit is the
// packet removed at this site. No whole-skeleton or serum Ca estimate.
export type Refill="full"|"limited";
function rise(start:number,stop:number,day:number) {
 const v=Math.max(0,Math.min(1,(day-start)/(stop-start)));
 return v*v*(3-2*v)
}
// Give the shorter removal phase time on screen. The player reports
// days with a changing time scale rather than implying constant speed.
export function boneDay(t:number){
 const d=t<.32?t*50:t<.46?16+(t-.32)*100:30+(t-.46)*120/.54;
 return Math.round(Math.max(0,Math.min(150,d))*1e6)/1e6;
}
export function boneAt(t:number,mode:Refill="full"){
 const day=boneDay(t);
 const removed=rise(2,14,day);
 const capacity=mode==="limited"?.65:1;
 const formation=(d:number)=>capacity*rise(28,128,d);
 const formed=formation(day),hardened=formation(day-12);
 const clast=rise(0,2,day)*(1-rise(14,18,day));
 const builder=rise(18,28,day)*(1-rise(127,141,day));
 return {day,removed,formed,hardened,osteoid:formed-hardened,cavity:removed-formed,clast,builder}
}

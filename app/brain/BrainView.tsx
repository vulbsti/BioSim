import {useEffect,useMemo,useRef,useState} from 'react';
import * as T from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Brain,ChevronLeft,Scissors,User,Droplet,X} from 'lucide-react';
import type {Atlas} from '../anatomy';
import type {BodyState} from '../simulation/types';
import {createAnatomyIndex} from '../physical/anatomy-view';
import {decodeModelResponse} from '../model-download';
import {PointerTap} from '../pointer-tap';
import {STILL,createFramePacer,createStillLayer} from '../physical/still-layer';
import {bakeOcclusion,type Surface} from './occlusion';
import {addTissueDetail} from './tissue-shader';
import {BRAIN_JOBS,BRAIN_PARTS,LOBES,TISSUE,brainMeshes,jobsOf,partsOf,type BrainJob,type BrainPart} from './regions';
import './brain.css';

type Angle='side'|'front'|'top'|'below';
const ANGLES:{id:Angle;name:string;dir:[number,number,number]}[]=[{id:'side',name:'Side',dir:[1,.18,.12]},{id:'front',name:'Front',dir:[0,.12,1]},{id:'top',name:'Top',dir:[0,1,.0001]},{id:'below',name:'Below',dir:[.15,-1,.25]}];
/** Live readouts for the areas the body model already drives. Other areas have nothing measured yet, so they say nothing. */
type Pick={job:BrainJob;part?:undefined}|{part:BrainPart;job?:undefined}|null;
const CARRIES=new T.Color('#ffb347'),HELPS=new T.Color('#79c2e6'),GHOST=new T.Color(0x9c9390);
function live(pick:NonNullable<Pick>,s:BodyState):[string,string][] {
 const id=pick.job?.id??pick.part!.id;
 if(id==='vital'||id==='medulla')return [['Heart rate it is setting',`${s.heartRate.toFixed(0)} beats/min`],['Breathing rate',`${s.respiratoryRate.toFixed(0)} breaths/min`]];
 if(id==='hormones'||id==='hypothalamus')return [['Body temperature',`${s.coreTemperature.toFixed(1)} °C`],['Cortisol vs resting',`${s.hormones.cortisol.toFixed(1)}×`]];
 return [];
}
interface Props {atlas:Atlas;body:BodyState;motion:boolean;focus?:string;onClose:()=>void}
const Chip=({color,label,onClick}:{color:string;label:string;onClick:()=>void})=><button className="brain-chip" onClick={onClick}><i style={{background:color}}/>{label}</button>;
/** The brain on its own: the atlas's own brain meshes, in their place inside the head. Parts keep their anatomical names; a job lights every part that carries or helps it. */
export default function BrainView({atlas,body,motion,focus,onClose}:Props){
 const host=useRef<HTMLDivElement>(null),hover=useRef<HTMLDivElement>(null);
 const [selected,setSelected]=useState<Pick>(()=>{const part=BRAIN_PARTS.find(r=>r.id===focus);return part?{part}:null;}),[tab,setTab]=useState<'jobs'|'parts'>(()=>focus?'parts':'jobs'),[showHead,setShowHead]=useState(true),[showVessels,setShowVessels]=useState(true),[cut,setCut]=useState(false),[angle,setAngle]=useState<Angle>('side'),[listOpen,setListOpen]=useState(()=>window.innerWidth>700),[progress,setProgress]=useState(0),[error,setError]=useState('');
 const view=useRef({selected,showHead,showVessels,cut,angle,motion,heartRate:body.heartRate,turn:0});
 const parts=useMemo(()=>brainMeshes(atlas,createAnatomyIndex(atlas)),[atlas]);
 useEffect(()=>{view.current={...view.current,selected,showHead,showVessels,cut,motion,heartRate:body.heartRate};},[selected,showHead,showVessels,cut,motion,body.heartRate]);
 useEffect(()=>{view.current={...view.current,angle,turn:view.current.turn+1};},[angle]);
 // Cutting in half only helps when you look at the cut face.
 useEffect(()=>{if(cut)setAngle('side');},[cut]);
 useEffect(()=>{
  const el=host.current!;let disposed=false,frame=0,ready=false,turned=-1,lastKey='';
  let renderer:T.WebGLRenderer;
  try{renderer=new T.WebGLRenderer({antialias:true,alpha:true});}catch{setError('3D rendering is unavailable. Enable WebGL to see the brain.');return;}
  renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.localClippingEnabled=true;
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));el.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('role','img');renderer.domElement.setAttribute('aria-label','3D brain. Drag to turn, scroll to zoom, click a part.');
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,1,.005,10),controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;controls.dampingFactor=.1;controls.minDistance=.06;controls.maxDistance=1.4;
  // Soft studio light: a room reflected in the wet surface, a warm key that follows the camera, a cool rim behind.
  const pmrem=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;room.dispose();pmrem.dispose();
  const sky=new T.HemisphereLight(0xfff4ee,0x4d3836,.45);scene.add(sky);
  const key=new T.DirectionalLight(0xfff1e6,2.2);camera.add(key);key.position.set(-.5,.8,1);scene.add(camera);
  const rim=new T.DirectionalLight(0xc6dbe8,1.4);rim.position.set(1,2,-3);scene.add(rim);for(const light of [sky,key,rim])light.layers.enableAll();
  // The right half stays; everything left of the midline (atlas +x) is cut away to show the inside.
  const midline=new T.Plane(new T.Vector3(-1,0,0),.0004),noClip:T.Plane[]=[];
  const geometries:T.BufferGeometry[]=[],materials:T.Material[]=[];
  const regionMeshes:{mesh:T.Mesh;region:BrainPart;material:T.MeshPhysicalMaterial;ghost:T.MeshLambertMaterial;base:T.Color}[]=[];
  let arteries:T.Mesh|null=null,arteryLook:T.Material|null=null,head:T.Mesh[]=[],headOverStem:T.Mesh[]=[];
  // See-through layers are drawn with a plain matte material: stacked wet, clear-coated layers are what made a selection slow on integrated GPUs.
  const arteryGhost=new T.MeshLambertMaterial({color:0x8f2629,transparent:true,opacity:.2,depthWrite:false});materials.push(arteryGhost);
  const center=new T.Vector3(),size=new T.Vector3(),corner=new T.Vector3(),stemRect=new T.Box2(),stemCorner=new T.Vector2();
  // Solid parts are drawn once into a still image; only the beating medulla and the see-through parts are drawn each frame,
  // and nothing is drawn while nothing changes.
  const still=createStillLayer(renderer),pacer=createFramePacer(30);let dirty=true;
  controls.addEventListener('change',()=>{dirty=still.stale=true;});
  // The shell is redrawn only inside the medulla's box on screen, so a beat costs a few thousand pixels, not the whole head.
  const clipToStem=(cam:T.Camera)=>{
   const box=regionMeshes.find(r=>r.region.id==='medulla')?.mesh.geometry.boundingBox;if(!box)return;stemRect.makeEmpty();
   for(let k=0;k<8;k++){corner.set(k&1?box.max.x:box.min.x,k&2?box.max.y:box.min.y,k&4?box.max.z:box.min.z).project(cam);if(corner.z>1)return;stemRect.expandByPoint(stemCorner.set((corner.x+1)/2*el.clientWidth,(corner.y+1)/2*el.clientHeight));}
   renderer.setScissor(stemRect.min.x-2,stemRect.min.y-2,stemRect.max.x-stemRect.min.x+4,stemRect.max.y-stemRect.min.y+4);renderer.setScissorTest(true);
  };
  const load=async()=>{
   const wanted=new Set([...parts.parts.keys(),...parts.arteries,...parts.skull,...parts.skin]);
   const byChunk=new Map<number,typeof atlas.parts>();for(const p of atlas.parts)if(wanted.has(p.id)){const list=byChunk.get(p.chunk)??[];list.push(p);byChunk.set(p.chunk,list);}
   const built=new Map<string,T.BufferGeometry>();let done=0;
   await Promise.all([...byChunk].map(async([ci,list])=>{
    const chunk=atlas.chunks[ci],compressed=!!chunk.gzip&&typeof DecompressionStream!=='undefined';
    const buffer=await decodeModelResponse(await fetch(compressed?chunk.gzip!:chunk.url),chunk.bytes,compressed);
    for(const p of list){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(buffer,p.positions,p.vertexCount*3),3));g.setAttribute('normal',new T.BufferAttribute(new Int16Array(buffer,p.normals,p.vertexCount*3),3,true));g.setIndex(new T.BufferAttribute(new Uint32Array(buffer,p.indices,p.indexCount),1));built.set(p.id,g);}
    if(!disposed)setProgress(Math.round(++done/byChunk.size*100));
   }));
   if(disposed)return;
   const merge=(ids:string[])=>{const list=ids.map(id=>built.get(id)).filter((g):g is T.BufferGeometry=>!!g);if(!list.length)return null;const g=mergeGeometries(list,false);if(g){g.computeBoundingSphere();g.computeBoundingBox();geometries.push(g);}return g;};
   for(const region of BRAIN_PARTS){
    const g=merge([...parts.parts].filter(([,r])=>r===region).map(([id])=>id));if(!g)continue;
    const base=new T.Color(TISSUE[region.lobe]);
    // Living tissue is wet: a thin clear coat over a soft, slightly velvety surface.
    const material=new T.MeshPhysicalMaterial({color:base.clone(),vertexColors:true,roughness:.5,metalness:0,clearcoat:.45,clearcoatRoughness:.3,envMapIntensity:.55,side:T.DoubleSide,clippingPlanes:noClip});materials.push(material);
    if(region.lobe!=='fluid'&&region.lobe!=='pathway')addTissueDetail(material,{vessels:region.lobe==='wiring'||region.lobe==='brainstem'?.3:1});
    // The fluid spaces and the deep wiring sit inside; draw them so they read through when the outer areas fade.
    const ghost=new T.MeshLambertMaterial({color:base.clone(),vertexColors:true,transparent:true,depthWrite:false,clippingPlanes:noClip});materials.push(ghost);
    const mesh=new T.Mesh(g,material);mesh.renderOrder=region.lobe==='fluid'?2:1;scene.add(mesh);regionMeshes.push({mesh,region,material,ghost,base});
   }
   const all=new T.Box3();for(const r of regionMeshes)all.union(new T.Box3().setFromBufferAttribute(r.mesh.geometry.getAttribute('position') as T.BufferAttribute));all.getCenter(center);all.getSize(size);
   const a=merge(parts.arteries);if(a){const m=new T.MeshPhysicalMaterial({color:0x8f2629,roughness:.35,clearcoat:.6,clearcoatRoughness:.2,envMapIntensity:.6,clippingPlanes:noClip});materials.push(m);arteries=new T.Mesh(a,m);arteryLook=m;arteries.renderOrder=3;scene.add(arteries);}
   // Shade the grooves: each vertex learns how much open space it faces, from the brain and its arteries.
   const surface=(g:T.BufferGeometry):Surface=>({positions:g.getAttribute('position').array as Float32Array,normals:g.getAttribute('normal').array as ArrayLike<number>,normalScale:g.getAttribute('normal').normalized?1/32767:1,index:g.getIndex()!.array});
   const occluders=[...regionMeshes.map(r=>surface(r.mesh.geometry)),...(a?[surface(a)]:[])],targets=regionMeshes.map((_,i)=>i);
   const occlusion=await new Promise<Float32Array[]>(resolve=>{
    // Off the main thread when workers are available; posting copies the buffers, so the meshes keep theirs.
    try{const w=new Worker(new URL('./occlusion.worker.ts',import.meta.url),{type:'module'});
     w.onmessage=e=>{w.terminate();resolve(e.data);};w.onerror=()=>{w.terminate();resolve(bakeOcclusion(occluders,targets.map(i=>occluders[i])));};
     w.postMessage({occluders,targets});}
    catch{resolve(bakeOcclusion(occluders,targets.map(i=>occluders[i])));}
   });if(disposed)return;
   regionMeshes.forEach((r,i)=>{const ao=occlusion[i],pos=r.mesh.geometry.getAttribute('position'),colour=new Float32Array(ao.length*3);
    for(let v=0;v<ao.length;v++){
     // A faint mottle, as on a real surface, on top of the occlusion.
     const mottle=.96+.04*Math.sin(pos.getX(v)*913)*Math.sin(pos.getY(v)*1171)*Math.sin(pos.getZ(v)*1033),shade=(.2+.8*Math.pow(ao[v],.75))*mottle;
     colour[v*3]=shade;colour[v*3+1]=shade*.985;colour[v*3+2]=shade*.985;}
    r.mesh.geometry.setAttribute('color',new T.BufferAttribute(colour,3));});
   el.dataset.occlusion=(occlusion.reduce((n,x)=>n+x.reduce((m,y)=>m+y,0),0)/occlusion.reduce((n,x)=>n+x.length,0)).toFixed(2);
   // The shells are cut at the neck (y 1.43); triangles wholly below the cut draw nothing, so they are left out.
   const above=(g:T.BufferGeometry|null)=>{if(!g?.index)return g;const y=g.getAttribute('position'),from=g.index.array,kept:number[]=[];for(let k=0;k<from.length;k+=3)if(Math.max(y.getY(from[k]),y.getY(from[k+1]),y.getY(from[k+2]))>=1.43)kept.push(from[k],from[k+1],from[k+2]);g.setIndex(kept);return g;};
   const skull=above(merge(parts.skull)),skin=above(merge(parts.skin));
   // The head is a faint shell: enough to show the brain sits in its true place, never enough to hide it.
   for(const [g,colour,opacity] of [[skull,0xe5d8b9,.13],[skin,0xd9ab90,.07]] as const)if(g){const m=new T.MeshStandardMaterial({color:colour,roughness:.8,transparent:true,opacity,depthWrite:false,side:T.FrontSide,clippingPlanes:[new T.Plane(new T.Vector3(0,1,0),-1.43)]});materials.push(m);const mesh=new T.Mesh(g,m);mesh.renderOrder=4;scene.add(mesh);head.push(mesh);
    // While every area is solid, the shell goes into the still image and is drawn again each frame only over the beating medulla.
    const over=m.clone();over.stencilWrite=true;over.stencilRef=1;over.stencilFunc=T.EqualStencilFunc;materials.push(over);const again=new T.Mesh(g,over);again.renderOrder=4;again.onBeforeRender=(_r,_s,cam)=>clipToStem(cam);again.onAfterRender=()=>renderer.setScissorTest(false);scene.add(again);headOverStem.push(again);}
   const stem=regionMeshes.find(r=>r.region.id==='medulla');if(stem)for(const m of [stem.material,stem.ghost])Object.assign(m,{stencilWrite:true,stencilRef:1,stencilFunc:T.AlwaysStencilFunc,stencilZPass:T.ReplaceStencilOp});
   for(const g of built.values())if(!geometries.includes(g))g.dispose();
   // Compile every shader the view can need (opaque and see-through, cut and whole) before showing it, so picking a job never stalls a frame.
   if(renderer.compileAsync){
    for(const ghosts of [true,false])for(const planes of [[midline],noClip]){
     for(const r of regionMeshes){r.mesh.material=ghosts?r.ghost:r.material;r.material.clippingPlanes=r.ghost.clippingPlanes=planes;}
     if(arteries&&arteryLook){arteries.material=ghosts?arteryGhost:arteryLook;(arteries.material as T.Material).clippingPlanes=planes;}
     await renderer.compileAsync(scene,camera);if(disposed)return;}}
   ready=true;el.dataset.ready='true';el.dataset.regions=String(regionMeshes.length);el.dataset.arteries=String(parts.arteries.length);
  };
  load().catch(e=>{if(!disposed)setError(e instanceof Error?e.message:'Could not load the brain.');});
  const fit=(dir:[number,number,number])=>{const d=new T.Vector3(...dir).normalize(),r=Math.max(size.x,size.y,size.z)*.62,dist=r/Math.sin(T.MathUtils.degToRad(camera.fov/2))/Math.min(1,camera.aspect)*1.05;controls.target.copy(center);camera.position.copy(center).addScaledVector(d,dist);controls.update();};
  const resize=()=>{if(el.clientWidth<1)return;camera.aspect=el.clientWidth/el.clientHeight;camera.updateProjectionMatrix();renderer.setSize(el.clientWidth,el.clientHeight);still.resize();dirty=true;if(ready)fit(ANGLES.find(a=>a.id===view.current.angle)!.dir);};
  const observer=new ResizeObserver(resize);observer.observe(el);resize();
  const raycaster=new T.Raycaster(),pointer=new T.Vector2(),tap=new PointerTap();
  const pick=(x:number,y:number):BrainPart|null=>{const rect=renderer.domElement.getBoundingClientRect();pointer.set((x-rect.left)/rect.width*2-1,-(y-rect.top)/rect.height*2+1);raycaster.setFromCamera(pointer,camera);
   const v=view.current,hits=raycaster.intersectObjects(regionMeshes.filter(r=>r.mesh.visible&&(r.mesh.material===r.material||r.ghost.opacity>.3)).map(r=>r.mesh),false);
   // With the brain cut in half, the hidden half must not catch the pointer.
   const hit=hits.find(h=>!v.cut||h.point.x<=.0004);return hit?regionMeshes.find(r=>r.mesh===hit.object)!.region:null;};
  const down=(e:PointerEvent)=>tap.down(e.pointerId,e.clientX,e.clientY,e.pointerType==='touch'?10:4);
  const move=(e:PointerEvent)=>{tap.move(e.pointerId,e.clientX,e.clientY);if(e.pointerType!=='mouse'||!hover.current)return;const r=pick(e.clientX,e.clientY),rect=el.getBoundingClientRect();hover.current.hidden=!r;if(r){hover.current.textContent=r.name;hover.current.style.left=`${e.clientX-rect.left+14}px`;hover.current.style.top=`${e.clientY-rect.top+12}px`;}};
  const up=(e:PointerEvent)=>{if(tap.up(e.pointerId,e.clientX,e.clientY)){const r=pick(e.clientX,e.clientY);setSelected(s=>r&&s?.part!==r?{part:r}:null);if(r)setTab('parts');}};
  const leave=()=>{if(hover.current)hover.current.hidden=true;};
  const cancel=(e:PointerEvent)=>tap.cancel(e.pointerId);
  renderer.domElement.addEventListener('pointerdown',down);renderer.domElement.addEventListener('pointermove',move);renderer.domElement.addEventListener('pointerup',up);renderer.domElement.addEventListener('pointercancel',cancel);renderer.domElement.addEventListener('pointerleave',leave);
  const tick=(now:number)=>{frame=requestAnimationFrame(tick);if(!ready||document.hidden)return;const v=view.current;
   if(turned!==v.turn){turned=v.turn;fit(ANGLES.find(a=>a.id===v.angle)!.dir);dirty=still.stale=true;}
   const key=`${v.selected?.job?.id??v.selected?.part?.id}|${v.cut}|${v.showHead}|${v.showVessels}`;
   if(key!==lastKey){lastKey=key;
    for(const r of regionMeshes){
     // A job lights every part it uses, in two strengths; a part lights only itself. The rest fades to a ghost so deep parts show through.
     const role=v.selected?.job?v.selected.job.parts[r.region.id]:v.selected?.part===r.region?'carries':v.selected?undefined:'all',inner=r.region.lobe==='fluid'||r.region.lobe==='wiring';
     // Picked parts keep their tissue look under a coloured wash, so the brain still reads as a brain.
     const solid=role==='all'||role==='carries';r.mesh.material=solid?r.material:r.ghost;
     r.material.color.copy(role==='all'?r.base:r.base.clone().lerp(CARRIES,.62));r.material.emissive.copy(CARRIES);r.material.emissiveIntensity=role==='carries'?.12:0;
     r.ghost.color.copy(role==='helps'?r.base.clone().lerp(HELPS,.7):r.base.clone().lerp(GHOST,.65));r.ghost.opacity=role==='helps'?.55:inner?.04:.1;r.ghost.emissive.copy(HELPS);r.ghost.emissiveIntensity=role==='helps'?.22:0;
     r.material.clippingPlanes=r.ghost.clippingPlanes=v.cut?[midline]:noClip;}
    if(arteries&&arteryLook){arteries.visible=v.showVessels;arteries.material=v.selected?arteryGhost:arteryLook;arteryLook.clippingPlanes=arteryGhost.clippingPlanes=v.cut?[midline]:noClip;arteries.layers.set(arteries.material===arteryLook?STILL:0);}
    // Solid parts go into the still image; the medulla and anything see-through are drawn each frame.
    for(const r of regionMeshes)r.mesh.layers.set(r.mesh.material===r.material&&r.region.id!=='medulla'?STILL:0);
    const solid=regionMeshes.every(r=>r.mesh.material===r.material)&&(!arteries?.visible||arteries.material===arteryLook);
    for(const m of head){m.visible=v.showHead;m.layers.set(solid?STILL:0);}for(const m of headOverStem)m.visible=v.showHead&&solid;
    dirty=still.stale=true;
    el.dataset.selected=v.selected?.job?.id??v.selected?.part?.id??'';el.dataset.lit=String(regionMeshes.filter(r=>r.mesh.material===r.material||r.ghost.opacity>.3).length);el.dataset.cut=String(v.cut);el.dataset.head=String(v.showHead);
   }
   // The medulla holds the heartbeat centres; it flickers once per beat the body model is beating.
   const stem=regionMeshes.find(r=>r.region.id==='medulla');
   let beating=false;
   if(stem){const phase=v.motion?(now/1000*v.heartRate/60)%1:.5,beat=v.motion?Math.exp(-phase*7):0,solid=stem.mesh.material===stem.material,role=v.selected?.job?.parts.medulla;
    if(solid){stem.material.emissive.copy(v.selected?CARRIES:stem.base);stem.material.emissiveIntensity=(v.selected?.12:0)+beat*.55;}
    stem.ghost.emissiveIntensity=!solid&&role==='helps'?.22+beat*.5:0;el.dataset.beat=beat.toFixed(2);beating=v.motion&&(solid||role==='helps');}
   controls.update();const paced=pacer.ready(now);if(!dirty&&(!beating||!paced))return;still.render(scene,camera);pacer.drew(now);dirty=false;};
  const onVisibility=()=>{if(!document.hidden)dirty=true;};
  document.addEventListener('visibilitychange',onVisibility);
  frame=requestAnimationFrame(tick);
  return()=>{disposed=true;document.removeEventListener('visibilitychange',onVisibility);cancelAnimationFrame(frame);observer.disconnect();controls.dispose();for(const g of geometries)g.dispose();for(const m of materials)m.dispose();still.dispose();environment.dispose();renderer.dispose();renderer.domElement.remove();};
 },[atlas,parts]);
 const rows=selected?live(selected,body):[];
 const showPart=(part:BrainPart)=>{setSelected({part});setTab('parts');},showJob=(job:BrainJob)=>{setSelected({job});setTab('jobs');};
 const job=selected?.job,part=selected?.part,linked=job?partsOf(job):[],roles=part?jobsOf(part):[];
 return <div className="brain-view" data-testid="brain-view">
  <div className="brain-canvas" ref={host} data-testid="brain-scene"/>
  <div className="brain-hover" ref={hover} hidden/>
  <header className="brain-head"><button className="brain-back" onClick={onClose}><ChevronLeft size={15}/> Back to the body</button><h2><Brain size={16}/> The brain</h2></header>
  {listOpen?<nav className="brain-list" aria-label="Brain jobs and parts">
   <div className="brain-list-head"><div role="tablist" aria-label="List">{(['jobs','parts'] as const).map(t=><button key={t} role="tab" aria-selected={tab===t} onClick={()=>setTab(t)}>{t==='jobs'?'What it does':'Parts'}</button>)}</div><button aria-label="Hide the list" onClick={()=>setListOpen(false)}><X size={14}/></button></div>
   {tab==='jobs'?BRAIN_JOBS.map(j=><button key={j.id} aria-pressed={job===j} onClick={()=>setSelected(s=>s?.job===j?null:{job:j})}>{j.name}</button>)
    :LOBES.map(l=>{const list=BRAIN_PARTS.filter(p=>p.lobe===l.id);return list.length?<div key={l.id} className="brain-group"><span>{l.name}</span>{list.map(p=><button key={p.id} aria-pressed={part===p} onClick={()=>setSelected(s=>s?.part===p?null:{part:p})}>{p.name}</button>)}</div>:null;})}
  </nav>:<button className="brain-list-open" onClick={()=>setListOpen(true)}>Jobs and parts</button>}
  {selected&&<aside className="brain-card" aria-label="Selected brain job or part">
   <div className="organ-card-head"><div><span>{job?'WHAT THE BRAIN DOES':LOBES.find(l=>l.id===part!.lobe)!.name.toUpperCase()}</span><h3>{job?.name??part!.name}</h3></div><button aria-label="Close card" onClick={()=>setSelected(null)}><X size={15}/></button></div>
   <p>{job?.does??part!.gloss}</p>
   {job?.note&&<p className="brain-note">{job.note}</p>}
   {rows.length>0&&<dl className="organ-now">{rows.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
   {job&&<>
    <h4><i style={{background:CARRIES.getStyle()}}/> Mainly done by</h4><div className="brain-chips">{linked.filter(l=>l.role==='carries').map(l=><Chip key={l.part.id} color={CARRIES.getStyle()} label={l.part.name} onClick={()=>showPart(l.part)}/>)}</div>
    <h4><i style={{background:HELPS.getStyle()}}/> With help from</h4><div className="brain-chips">{linked.filter(l=>l.role==='helps').map(l=><Chip key={l.part.id} color={HELPS.getStyle()} label={l.part.name} onClick={()=>showPart(l.part)}/>)}</div>
   </>}
   {part&&(roles.length?<>
    {roles.some(r=>r.role==='carries')&&<><h4>A main player in</h4><div className="brain-chips">{roles.filter(r=>r.role==='carries').map(r=><Chip key={r.job.id} color={CARRIES.getStyle()} label={r.job.name} onClick={()=>showJob(r.job)}/>)}</div></>}
    {roles.some(r=>r.role==='helps')&&<><h4>Helps with</h4><div className="brain-chips">{roles.filter(r=>r.role==='helps').map(r=><Chip key={r.job.id} color={HELPS.getStyle()} label={r.job.name} onClick={()=>showJob(r.job)}/>)}</div></>}
   </>:<p className="brain-note">{part.lobe==='fluid'?'Not a thinking part: it protects and cleans the brain.':'Connects the parts that do the work; it takes part in almost everything.'}</p>)}
  </aside>}
  <div className="brain-bottom">
   <div className="brain-angles" role="group" aria-label="Look from">{ANGLES.map(a=><button key={a.id} aria-pressed={angle===a.id} onClick={()=>{setAngle(a.id);view.current={...view.current,angle:a.id,turn:view.current.turn+1};}}>{a.name}</button>)}</div>
   <div className="brain-toggles">
    <button aria-pressed={cut} onClick={()=>setCut(v=>!v)}><Scissors size={13}/> Cut in half</button>
    <button aria-pressed={showVessels} onClick={()=>setShowVessels(v=>!v)}><Droplet size={13}/> Blood supply</button>
    <button aria-pressed={showHead} onClick={()=>setShowHead(v=>!v)}><User size={13}/> Show the head</button>
   </div>
  </div>
  <p className="brain-foot">The same brain that sits in the body, in its true place in the skull. Every job uses many parts and every part has many jobs; the links shown are the well-established ones.</p>
  {progress<100&&!error&&<div className="physical-loading" role="status"><Brain size={25}/><strong>Building the brain</strong><span>{progress}%</span></div>}
  {error&&<div className="physical-loading physical-load-error" role="alert"><strong>{error}</strong></div>}
 </div>;
}

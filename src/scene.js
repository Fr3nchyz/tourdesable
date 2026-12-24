import {jumps} from './chantier.mjs'
import {towers} from './obstacles.mjs'
import {makeCrabs,walk,pinch} from './crabs.mjs'
import {records,medal,targets,tourKey,ghostPoint} from './records.mjs'
import {coast} from './coast.mjs'
import {flickPower,overCrest,contact,roll,bankHeight,surfaceStep} from './sand.mjs'
import {routes,itinerary,award} from "./tour.mjs"
import {bunker,wet,ramp,circuit,course,useCourse,loose,trap,wall,center,width,rise,FINISH,createRace,advance,settle,ranks,score,section,sections} from './race.mjs'
import {grooveSteering} from './grooves.mjs'
import * as T from 'three'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import skyUrl from './sky.jpg'
import sandUrl from './sand.jpg'
const $=s=>document.querySelector(s), V=T.Vector3,pi=Math.PI,{sin,cos,abs,sqrt,hypot}=Math
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),smooth=x=>clamp(x)**2*(3-2*clamp(x))
let seed=20;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const audio=coast($('#sound'))
const mixer=$('#mixer')
$('#sound').onclick=()=>{
 mixer.hidden=!mixer.hidden
 $('#sound').setAttribute('aria-expanded',String(!mixer.hidden))
 audio.start()
}
function closeMixer(){mixer.hidden=true;$('#sound').setAttribute('aria-expanded','false')}
$('#mute').onclick=()=>audio.toggle()
for(const el of mixer.querySelectorAll('input'))el.oninput=()=>{
 audio.setLevel(el.id,Number(el.value)/100)
 el.nextElementSibling.textContent=el.value+'%'
}
window.addEventListener('pointerdown',e=>{if(!mixer.contains(e.target)&&e.target!==$('#sound'))closeMixer()})
window.addEventListener('keydown',e=>{if(e.key==='Escape')closeMixer()})
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)').matches
let fly=null,placing=null,ceremony=null,commentUntil=0
const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.034,180)
let lite=matchMedia('(pointer:coarse)').matches
const ren=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
const canvas=ren.domElement;document.body.append(canvas)
ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFShadowMap
ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.1
const controls=new OrbitControls(cam,canvas);controls.enablePan=false;controls.minDistance=1.7;controls.maxDistance=26;controls.maxPolarAngle=1.44
const loader=new T.TextureLoader()
function texture(url){let t=loader.load(url);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.MirroredRepeatWrapping;return t}
const sky=texture(skyUrl),sand=texture(sandUrl);sand.anisotropy=6
const mat=(color,opt={})=>new T.MeshStandardMaterial({color,...opt})
function mesh(g,m,x=0,y=0,z=0,parent=scene){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
const sphere=new T.SphereGeometry(1,18,12)
function egg(m,x,y,z,a,b=a,c=a,p=scene){let o=mesh(sphere,m,x,y,z,p);o.scale.set(a,b,c);return o}
function cyl(m,x,y,z,a,b,h,n=32,p=scene){return mesh(new T.CylinderGeometry(a,b,h,n),m,x,y,z,p)}
function rod(m,a,b,r,p=scene){let start=new V(...a),end=new V(...b),mid=start.clone().lerp(end,.5),o=cyl(m,...mid,r,r,start.distanceTo(end),9,p);o.quaternion.setFromUnitVectors(new V(0,1,0),end.sub(start).normalize());return o}
const bg=mesh(new T.SphereGeometry(100,80,50),new T.MeshBasicMaterial({map:sky,side:T.BackSide,toneMapped:false,fog:false}))
bg.castShadow=bg.receiveShadow=false;sky.repeat.set(3,4);sky.offset.set(1.32,-1.52)
scene.fog=new T.FogExp2(0xffdfbb,.016)
scene.add(new T.HemisphereLight(0xfff5ff,0xf4ab7a,1.5))
const sun=new T.DirectionalLight(0xffdeab,3.55)
sun.position.set(-12,10,-12);sun.target.position.set(1,0,-5);scene.add(sun,sun.target)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-12,right:12,top:11,bottom:-11,near:.1,far:42})
sun.shadow.mapSize.setScalar(lite?1024:2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.012;sun.shadow.radius=3
function height(x,s){
 const d=x-center(s),u=abs(d),w=width(s),t=u-w
 const rough=sin(x*7+s*5)*.052+sin(x*17-s*11+sin(s*6)*2)*.027+cos(s*22+x*19+sin(x*7+s*4)*3)*.018
 const bank=smooth((t+.48+.09*sin(s*2+d))/1.22)*(1-smooth((t-1.1)/3))
 const floor=rise(s)+ramp(x,s)-bunker(x,s)*(1-smooth((t-1)/6))+.12*(Math.min(u/w,1)**2)+bank*wall(x,s)*(1+.065*sin(s*1.4)+rough*.32)+rough*.022-.6*smooth((t-2)/4)
 // Blend the outer shoulders down to a fixed irregular shoreline.
 const shore=8.55+1.15*sin(.41*s+Math.sign(d))+.64*sin(.89*s-.29*d)+.17*cos(s*2.2+x)
 const beach=smooth((u-4.9)/2.25)
 const tide=.23*(shore-u)+.04*sin(3*s+x)+.035*cos(5*x-s)-.81
 return floor*(1-beach)+beach*tide-2*(smooth((-s-3+.4*u)/5)+smooth((s-99+.07*u*u+.55*sin(x*3))/8))
}
function surface(nx,ny,point,m,p=scene){
 const geo=new T.PlaneGeometry(1,1,nx,ny),a=geo.attributes.position,uv=geo.attributes.uv
 for(let i=0;i<a.count;i++){const [x,y,z,u,v]=point(uv.getX(i),uv.getY(i));a.setXYZ(i,x,y,z);if(u!==undefined)uv.setXY(i,u,v)}
 geo.computeVertexNormals();return mesh(geo,m,0,0,0,p)
}
const ground=mat(0xffebcf,{map:sand,bumpMap:sand,bumpScale:.025,roughness:.95})
const terrain=surface(390,1620,(u,v)=>{let s=v*116-8,x=center(s)+24*u-12;return [x,height(x,s),-s,x*.31,s*.31]},ground)
// This water stays below the sand at every camera height.
const tide=new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{time:{value:0}},
 vertexShader:`varying vec3 p;void main(){vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`varying vec3 p;uniform float time;
 void main(){
 vec2 a=p.xz;
 float chop=sin(a.y*2.3+a.x*1.4+time*.61)+sin(a.x*3.7-a.y*.75-time*.6);
 float r=sin(a.x*7.+sin(a.y*3.)+time+chop*2.)+cos(a.y*16.+sin(a.x*4.)-time*1.4+chop*3.);
 float glint=pow(max(0.,r*.5),8.);
 float ripples=.06*sin(a.y*7.+sin(a.x*.4)+time)+r*.024;
 float dist=length(cameraPosition.xz-a);
 vec3 c=mix(vec3(.07,.51,.56),vec3(.07,.34,.44),smoothstep(5.,23.,dist))+ripples+glint*vec3(.25,.24,.19)*smoothstep(-1.,1.,chop);
 gl_FragColor=vec4(c,1.-smoothstep(17.,39.,dist));}`
})
const water=mesh(new T.PlaneGeometry(140,240),tide,0,-.81,-43)
water.rotation.x=-pi/2;water.castShadow=water.receiveShadow=false
const grains=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),mat(0xe2bb8d),34000)
const dummy=new T.Object3D()
function seedSand(){
for(let i=0;i<34000;i++){
 let s=rnd()*92-3,d=(rnd()<.5?-1:1)*(width(s)+rnd()*1.5-.45),x=center(s)+d,r=.015+rnd()**3*.048
 dummy.position.set(x,height(x,s)-.013,-s);dummy.scale.set(r,r*(.45+rnd()*.65),r*.95);dummy.rotation.set(rnd(),rnd(),rnd());dummy.updateMatrix()
 grains.setMatrixAt(i,dummy.matrix);grains.setColorAt(i,new T.Color().setHSL(.078+rnd()*.026,.48+rnd()*.22,.42+rnd()*.31))
}
grains.instanceMatrix.needsUpdate=grains.instanceColor.needsUpdate=true;grains.computeBoundingSphere()
}
seedSand();grains.receiveShadow=true;scene.add(grains)
// Combine fixed miniature components by finish.
function bake(group){
 const parts=new Map();group.updateWorldMatrix(true,true)
 group.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);if(!parts.has(o.material))parts.set(o.material,[]);parts.get(o.material).push(g)})
 group.clear();for(const [m,gs] of parts)mesh(mergeGeometries(gs),m,0,0,0,group)
}
const black=mat(0x171821),cream=mat(0xfff4d8),red=mat(0xe32313),gold=mat(0xffb400),steel=mat(0x989799,{metalness:.35}),skin=mat(0xca7445)
const riders=[]
function cyclist(s,offset,jersey){
 const p=new T.Group();scene.add(p)
 const ball=(m,x,y,z,a,b,c)=>egg(m,x,y,z,a,b,c,p),line=(m,a,b,r)=>rod(m,a,b,r,p)
 ball(mat(0x285142),0,.04,0,.18,.052,.55)
 for(const z of [-.27,.27]){
  for(const [r,t,m] of [[.19,.022,black],[.167,.009,steel]])mesh(new T.TorusGeometry(r,t,8,32),m,0,.28,z,p).rotation.y=pi/2
  for(let i=0;i<8;i++)line(steel,[0,.28,z],[0,.28+.17*cos(i*pi/4),z+.17*sin(i*pi/4)],.003)
 }
 const a=[0,.28,.27],b=[0,.28,0],c=[0,.555,.105],d=[0,.54,-.2]
 for(const [v,w] of [[a,b],[a,c],[b,c],[c,d],[d,b],[d,[0,.28,-.27]],[d,[0,.625,-.25]]])line(black,v,w,.015)
 line(steel,[-.15,.63,-.25],[.15,.63,-.25],.017)
 ball(black,0,.58,.105,.122,.11,.128)
 const shirt=jersey.clone()
 ball(shirt,0,.72,-.017,.142,.226,.115).rotation.x=-.82
 ball(cream,0,.737,-.035,.144,.031,.117).rotation.x=-.82
 ball(skin,0,.91,-.22,.092,.105,.097)
 ball(jersey,0,.985,-.214,.108,.072,.126)
 for(const k of [-1,1]){
  const knee=[k*.09,.42+k*.082,-.08],foot=[k*.093,.28+k*.089,.03]
  line(black,[k*.07,.58,.11],knee,.055);line(skin,knee,foot,.036);ball(black,...foot,.043,.035,.081)
  line(jersey,[k*.085,.834,-.135],[k*.15,.72,-.14],.046);line(skin,[k*.15,.72,-.14],[k*.14,.63,-.25],.033)
 }
 bake(p);const x=center(s)+offset;p.position.set(x,height(x,s),-s);p.rotation.y=-.43;p.scale.setScalar(1.27);riders.push({x,s,p,shirt})
}
const kits=[['Sunflower','#ffbd13'],['Poppy','#f04036'],['Ocean','#278aff'],['Mint','#18cf93'],['Iris','#a365fd'],['Coral','#ff77b2']]
for(const [,color] of kits)cyclist(0,0,mat(color))
riders.forEach((r,i)=>{r.p.visible=i<2;r.s=i?7.6:2.55;r.x=center(r.s)-.5;r.p.position.set(r.x,height(r.x,r.s),-r.s)})
const S=13,X=center(S),Y=rise(S)
const castle=new T.Group();scene.add(castle)
const masonry=mat(0xffebce,{map:sand,bumpMap:sand,bumpScale:.02})
const arch=new T.Shape();arch.moveTo(-2.6,-.3);arch.lineTo(-1.45,-.3);arch.lineTo(-1.45,.86);arch.absarc(0,.86,1.45,pi,0,true);arch.lineTo(1.45,-.3);arch.lineTo(2.6,-.3);arch.lineTo(2.6,2.83);arch.lineTo(-2.6,2.83)
mesh(new T.ExtrudeGeometry(arch,{depth:1.1,bevelSize:.064,bevelThickness:.06,bevelSegments:3}),masonry,0,0,-.5,castle)
for(let i=-3;i<=3;i++)mesh(new T.BoxGeometry(.36,.35,.95),masonry,i*.62,2.98,0,castle)
for(let k of [-1,1]){
 let x=k*2.52
 for(let [a,b,h,y] of [[.82,1.24,3.45,1.6],[.99,.8,.29,3.32],[.99,1,.29,3.59],[.055,.88,1.34,4.37]])cyl(masonry,x,y,0,a,b,h,38,castle)
 egg(masonry,x,5.1,0,.13,.13,.13,castle)
 for(let i=0;i<12;i++){let t=i*pi/6;mesh(new T.BoxGeometry(.29,.4,.31),masonry,x+.86*sin(t),3.85,.86*cos(t),castle).rotation.y=t}
 for(let h of [1.65,2.64])egg(mat(0x532b14),x,h,1.05-h*.108,.092,.235,.055,castle)
}
bake(castle);castle.position.set(X,Y,-S);castle.scale.y=.74;castle.rotation.y=0
// Retain low cutaway footings with the same clearance as the gateway contact.
const feet=new T.Group();scene.add(feet)
for(const k of [-1,1]){
 const wall=X+k*1.42
 mesh(new T.BoxGeometry(.92,.29,2.27),masonry,wall+k*.46,Y+.12,-12.985,feet)
 for(let j=0;j<9;j++){
  const z=-11.96-j*.256
  mesh(new T.BoxGeometry(.075,.06,.251),j%2?cream:red,wall,Y+.268,z,feet)
 }
}
for(let i=0;i<3;i++){
 const m=new T.MeshBasicMaterial({color:0xffce72,transparent:true,opacity:.14,blending:T.AdditiveBlending,depthWrite:false})
 const light=egg(m,.31,.008,.17,.18-i*.03,.004,.094-i*.021)
 light.castShadow=false;light.rotation.y=-.6;light.name='caustic'+i
}
const trim=new T.Group();scene.add(trim)
const fc=document.createElement('canvas');fc.width=450;fc.height=300
let ctx=fc.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,450,300);ctx.fillStyle='#121423'
for(let i=0;i<9;i+=2)ctx.fillRect(0,i*33.33,450,34)
ctx.fillStyle='white';ctx.fillRect(0,0,200,167);ctx.fillStyle='#121423';ctx.font='39px serif'
for(let i=0;i<11;i++)ctx.fillText('♠',9+(i%4)*47+(i>7?22:0),44+52*Math.floor(i/4))
rod(black,[X,Y+2.05,-S],[X,Y+4.23,-S],.027,trim)
const flag=mesh(new T.PlaneGeometry(1.62,1.04,24,5),mat(0xffffff,{side:T.DoubleSide,map:new T.CanvasTexture(fc)}),X+.81,Y+3.7,-S,trim)
for(const k of [-1,1]){
 let f=t=>[X+k*(2.52+5*t),Y+3.52-2*t-1.05*sin(pi*t),-S+1.3*t]
 for(let i=0;i<13;i++){
 const t=i/13;rod(black,f(t),f(t+1/13),.013,trim)
 mesh(new T.CircleGeometry(.222,3,pi/2),i%2?cream:black,...f(t),trim).rotation.z=pi
 }
}
const crowd=[]
const decorations=new T.Group();scene.add(decorations)
function sign(text,x,y,z,w,parent=scene){
 const art=document.createElement('canvas');art.width=768;art.height=150
 const c=art.getContext('2d');c.fillStyle='#0d4343';c.fillRect(0,0,768,150)
 c.fillStyle='#ffe49a';c.font='italic bold 84px Georgia';c.textAlign='center';c.fillText(text,384,102,730)
 const tex=new T.CanvasTexture(art);tex.colorSpace=T.SRGBColorSpace
 mesh(new T.BoxGeometry(w,w*.195,.08),mat(0xffffff,{map:tex}),x,y,z,parent)
}
let bucket=null
const propGroups=[],spinners=[],crabModels=[]
let crabs=[]
function courseProps(){
 const props=new T.Group();scene.add(props);propGroups[course]=props
for(const [d,name] of sections){
 if(circuit.noSign?.includes(d)||d===9||d===0||d===80)continue
 const x=center(d)+width(d)+.84,y=height(x,d)
 rod(cream,[x,y-.25,-d-.09],[x,y+1.18,-d-.09],.045,props)
 sign(name,x,y+1.4,-d,2.7,props)
}
for(let d=19;d<83;d+=3.6){
 const k=d%7.2>3.6?1:-1;if(k>0&&trap(d)>.12)continue;const x=center(d)+k*(width(d)+.6),y=height(x,d)
 rod(cream,[x,y-.1,-d],[x,y+1.23,-d],.029,props)
 mesh(new T.CircleGeometry(.28,3),k>0?red:gold,x+.14,y+1.03,-d,props)
}
 sign('ARRIVÉE   •   '+routes[course].name.toUpperCase(),0,3.82,-80,7.2,props)
 const builders={worksite,harbour,fortress,rockpools,toys:beachToys,dunes:duneMarkers}
 builders[circuit.props]?.(props)
}
courseProps()
for(const d of [0,FINISH]){
 const w=d?3.05:2.22
 for(let i=0;i<24;i++)for(let j=0;j<2;j++){
  const x=(i-11.5)*w/12,t=d+(j-.5)*.18
  mesh(new T.BoxGeometry(w/12+.002,.018,.18),(i+j)%2?black:cream,x,height(x,t)+.012,-t,decorations)
 }
}
for(let k of [-1,1]){
 const x=3.55*k
 rod(cream,[x,0,-80],[x,4.7,-80],.086,decorations)
 for(let i=0;i<10;i++)cyl(i%2?cream:red,x,.42*i+.42,-80,.095,.095,.42,12,decorations)
 for(let j=0;j<9;j++){
  const d=73+j,x=center(d)+k*(width(d)+1.1),y=height(x,d)
  const shirt=[gold,cream,red,black][j%4]
  const fan=new T.Group();scene.add(fan);fan.position.set(x,y,-d)
  egg(shirt,0,.31,0,.15,.28,.14,fan);egg(skin,0,.63,0,.12,.14,.12,fan)
  egg(shirt,0,.72,0,.14,.075,.14,fan)
  const arm=new T.Group();fan.add(arm);arm.position.set(0,.4,0)
  rod(shirt,[0,0,0],[-k*.23,.22,.16],.046,arm)
  egg(skin,-k*.23,.22,.16,.054,.054,.054,arm)
  crowd.push({fan,arm,y,k,d})
 }
}

bake(decorations)
const shellGroup=new T.Group();scene.add(shellGroup)
const shellMat=mat(0xffd3b3,{side:T.DoubleSide})
for(const [s,k] of [[.3,1],[1.8,-1],[3.8,1],[5,-1],[8,1],[9,-1],[11,1]]){
 let x=center(s)+k*(width(s)+.27)
 let o=surface(55,10,(u,v)=>{let a=(u-.5)*1.85,r=(v+.13)*(.49+.018*cos(60*u));return [sin(a)*r,cos(a)*r,.11*sin(pi*v)+.022*cos(60*u)*v]},shellMat,shellGroup)
 o.userData={s,k};o.position.set(x,height(x,s)-.15,-s);o.rotation.y=-k*1.05;o.rotation.x=-.45
}
const umbrella=new T.Group();scene.add(umbrella)
rod(cream,[0,-1,0],[0,2.85,0],.045,umbrella)
for(let i=0;i<12;i++)mesh(new T.SphereGeometry(1.72,8,10,i*pi/6,pi/6,0,1.25),i%2?cream:red,0,1.9,0,umbrella).scale.y=.53
umbrella.position.set(-5.95,-.77,-8);umbrella.rotation.z=.22
// Carve the terrain locally, retaining the original surface for physics.
const geo=terrain.geometry,pos=geo.attributes.position,norm=geo.attributes.normal
const base=pos.array.slice(),depth=new Float32Array(pos.count)
const tint=new T.BufferAttribute(new Float32Array(pos.count*3).fill(1),3)
geo.setAttribute('color',tint)
ground.vertexColors=true
const grooves=grooveSteering(depth,center)
function carve(cx,cs,r,amount){
 const j0=Math.round((108-cs)*1620/116)
 const span=Math.ceil(r*17)+2
 for(let j=j0-span;j<=j0+span;j++){
  const row=j*391,i0=Math.round((cx-pos.getX(row))*390/24)
  for(let i=i0-span;i<=i0+span;i++){
   const n=row+i,d=hypot(pos.getX(n)-cx,pos.getZ(n)+cs)/r
   if(d>=1)continue
   const cut=amount*(.5+.5*cos(pi*d))
   depth[n]=Math.max(depth[n],cut)
   const rim=.32*amount*Math.exp(-((d-.73)**2)/.018)
   pos.setY(n,base[n*3+1]-depth[n]+rim)
   const tone=1-Math.min(.49,depth[n]*7)+rim*4
   tint.setXYZ(n,tone,tone,tone)
  }
 }
 for(let j=j0-span;j<=j0+span;j++){
  const row=j*391,i0=Math.round((cx-pos.getX(row))*390/24)
  for(let i=i0-span;i<=i0+span;i++){
   const n=row+i,dx=(pos.getY(n+1)-pos.getY(n-1))/(48/390)
   const dz=(pos.getY(n+391)-pos.getY(n-391)-dx*(pos.getX(n+391)-pos.getX(n-391)))/(232/1620)
   const l=hypot(dx,1,dz);norm.setXYZ(n,-dx/l,1/l,dz/l)
  }
 }
 pos.needsUpdate=norm.needsUpdate=tint.needsUpdate=true
}
function loadCourse(id){
 if(id===course)return
 useCourse(id)
 for(let i=0;i<pos.count;i++){
  const d=108-Math.floor(i/391)*116/1620,c=center(d)+(i%391)*24/390-12
  base[i*3]=c;base[i*3+1]=height(c,d);base[i*3+2]=-d
  geo.attributes.uv.setXY(i,c*.31,d*.31)
 }
 geo.attributes.uv.needsUpdate=true
 pos.array.set(base);geo.computeBoundingSphere()
 seedSand()
 if(!propGroups[id])courseProps()
 propGroups.forEach((group,i)=>group.visible=i===id)
 shellGroup.visible=!!circuit.shells
 for(const spectator of crowd){
  const {d,k,fan}=spectator,x=center(d)+k*(width(d)+1.1)
  spectator.y=height(x,d)
  fan.position.set(x,spectator.y,-d)
 }
 for(const o of shellGroup.children){
  const {s,k}=o.userData,x=center(s)+k*(width(s)+.27)
  o.position.set(x,height(x,s)-.15,-s)
 }
 umbrella.visible=shellGroup.visible
 const profile=Array.from({length:81},(_,d)=>d*4+','+(25-rise(d)*6)).join(' ')
 $('#profile polyline').setAttribute('points',profile)
 $('#profile polygon').setAttribute('points','0,28 '+profile+' 320,28')
}
function rake(){
 pos.array.set(base);depth.fill(0);tint.array.fill(1)
 for(let k of [-1,1])for(let t=-3;t<101;t+=.045){
  const d=k<0?-1.36+.22*sin(t*1.3):1.09+.32*cos(t*.83)
  carve(center(t)+d,t,.24,.036+.009*sin(3*t))
 }
 if(circuit.tint&&circuit.tint!=='pale')for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),d=-pos.getZ(i),v=wet(x,d),l=loose(x,d)
  if(v)tint.setXYZ(i,1-.67*v,1-.36*v,1+.06*v)
  if(l){
   const grit=circuit.tint==='mottled'?.12*l*sin(33*x+17*d)*cos(36*d):0
   tint.setXYZ(i,1+.12*l+grit,1-.48*l+grit,1-.69*l+grit)
  }
 }
 if(circuit.tint==='pale')for(let i=0;i<pos.count;i++){
  const v=loose(pos.getX(i),-pos.getZ(i))
  if(v)tint.setXYZ(i,1+.48*v,1+.49*v,1+.26*v)
 }
 geo.computeVertexNormals()
}
rake()
const grit=new T.InstancedMesh(new T.IcosahedronGeometry(.019,0),mat(0xedbc7c),100)
grit.frustumCulled=false;scene.add(grit)
let grainsFlying=[],lastX=0,lastS=0
function print(speed){
 if(hypot(x-lastX,s-lastS)<.066)return
 lastX=x;lastS=s
 dummy.position.set(x,height(x,s)+.009,-s)
 carve(x,s,.29,.069)
 if(speed>1.4&&grainsFlying.length<98)for(let i=0;i<2;i++)grainsFlying.push({p:dummy.position.clone(),v:new V(rnd()*2-1-vx*.12,rnd()*speed*.34,rnd()*2-1+vs*.12),age:0})
}
function spray(dt){
 grainsFlying=grainsFlying.filter(g=>g.age<.45&&g.p.y>=height(g.p.x,-g.p.z)-.015)
 grit.count=grainsFlying.length
 grainsFlying.forEach((g,i)=>{g.age+=dt;g.v.y-=10*dt;g.p.addScaledVector(g.v,dt);grit.setMatrixAt(i,new T.Matrix4().makeTranslation(g.p))})
 grit.instanceMatrix.needsUpdate=true
}
const R=.325,marble=new T.Group();scene.add(marble)
const glass=new T.MeshPhongMaterial({transparent:true,opacity:.16,color:0x6891cc,shininess:115,specular:0xffffff,depthWrite:false})
const orb=mesh(new T.SphereGeometry(R,56,40),glass,0,0,0,marble)
const sheen=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{sky:{value:sky}},vertexShader:`varying vec3 n;varying vec3 pos;void main(){n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform sampler2D sky;varying vec3 n;varying vec3 pos;void main(){vec3 N=normalize(n),I=normalize(pos),r=reflect(I,N);float f=pow(1.-max(0.,dot(-I,N)),2.);vec3 c=texture2D(sky,r.xy*.38+.5).rgb;
float edge=abs(dot(-I,N));float glint=pow(max(0.,dot(N,normalize(vec3(-.54,.53,.68)))),300.);
c+=vec3(1.,.94,.75)*glint*4.+vec3(.28,.48,.95)*smoothstep(.5,.86,-N.y);
float spec=pow(max(0.,dot(r,normalize(vec3(-.76,.6,.2)))),80.);gl_FragColor=vec4(c*.83+spec*3.+vec3(.02,.04,.09)*f,.14+.85*f+.85*spec+.85*glint+.35*smoothstep(.58,.95,-N.y));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`})
mesh(orb.geometry,sheen,0,0,0,marble).renderOrder=3
const ribbons=[]
for(let i=0;i<3;i++)ribbons.push(surface(12,50,(u,v)=>{let a=v*3.8+i*.34,r=(u-.43)*.325*sin(pi*v);return [r*cos(a)+.061*sin(6.28*(v-.5)),(v-.5)*.604,r*sin(a)+i*.014]},mat([0x06127c,0x0043ff,0x0731aa][i],{side:T.DoubleSide,roughness:.12,metalness:.28}),marble))
const shade=mesh(new T.PlaneGeometry(1.2,1.2),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.19,.08,.02,.68*exp(-19.*dot(v-.5,v-.5)));}'}))
shade.rotation.x=-pi/2;shade.castShadow=false
let exitMark=null,race=null,blocked=true,runTime=0
let x=0,s=0,vx=0,vs=0,shots=0,over=false,rolling=false,won=false,drag=null,crossed=false,autoFollow=true
const msg=$('#msg'),view=$('#view')
// Phone browsers can change the page size without a resize event, and report a
// zoomed window size. Measure the canvas itself, so the ring and marble agree.
let wide=0,tall=0
function size(){wide=canvas.clientWidth||innerWidth;tall=canvas.clientHeight||innerHeight
 cam.aspect=wide/tall;cam.fov=cam.aspect<1?77:53;cam.updateProjectionMatrix();ren.setSize(wide,tall,false);$('#quality').textContent=lite?'Low FX':'High FX'
 $('#quality').title='Switch shadow quality, sand relief and rendering resolution'
 ground.bumpScale=lite?0:.025
 grains.count=lite?15500:34000
 sun.shadow.mapSize.setScalar(lite?512:2048)
 sun.shadow.radius=lite?5:2
 sun.shadow.map?.dispose();sun.shadow.map=null
 ren.setPixelRatio(lite?.8:Math.min(devicePixelRatio,1.65))}
onresize=size;size()
const spots=[0,1,2].map(i=>scene.getObjectByName('caustic'+i))
let flight=null,tunnel=null
function updateBall(){for(const o of spots)o.position.set(x+.31,height(x+.31,s-.17)+.013,-s+.17);marble.position.set(x,(flight?.y??height(x,s))+R-.043,-s);shade.position.set(x,height(x,s)+.017,-s)}
function frame(force=false,follow=.085){
 const distance=cam.aspect<1?5.6:3.26
 let turn=Math.atan2(center(s+4)-center(s),4)
 if(s<1)turn=0
 const h=rise(s)+Math.max(0,height(x,s)-rise(s))*.78,p=over?new V(center(s+3),h+(cam.aspect<1?22:19),-s+1):new V(x-distance*sin(turn),h+(rolling?2.8:1.95)+Math.max(0,rise(s-3)-rise(s))*.8+.6*smooth((s-46)/3)*(1-smooth((s-55)/4)),-s+distance*cos(turn))
 const t=over?new V(center(s+3),h,-s-2):new V(x+2*sin(turn)+(cam.aspect<1&&s<1?.78:0),h+(rolling?.56:.83),-s-2*cos(turn))
 cam.position.lerp(p,force?1:follow);controls.target.lerp(t,force?1:follow);controls.update()
}
updateBall();frame(true)
controls.addEventListener('start',()=>{autoFollow=false;view.textContent='Recenter'})
view.onclick=()=>{over=autoFollow?!over:false;view.textContent=over?'Marble view':'Overhead';autoFollow=true;frame(true)}
$('#quality').onclick=()=>{lite=!lite;size()}
let orbit=false,shiftPointer=null
const ring=$('#ring')
function mode(on){
 orbit=on;controls.enabled=on;drag=null;if(!won)msg.textContent=""
 document.body.classList.toggle('orbit',on)
 $('#flick').setAttribute('aria-pressed',String(!on))
 $('#orbit').setAttribute('aria-pressed',String(on))
 $('#tip').textContent=on?'Drag to look around · Pinch or scroll to zoom':(matchMedia('(pointer:coarse)').matches?'Swipe from the ring up the course':'Flick from ring · Shift + drag to orbit')
}
$('#orbit').onclick=()=>mode(true)
$('#flick').onclick=()=>mode(false)
mode(false)
function target(){
 const p=marble.position.clone().project(cam)
 return [(1+p.x)*wide/2,(1-p.y)*tall/2,1.4*Math.max(39,tall*R/(cam.position.distanceTo(marble.position)*2*Math.tan(cam.fov*pi/360))+14)]
}
function cue(){
 $('#settle').hidden=!canSkipShot()
 ring.hidden=blocked||shiftPointer!==null||orbit||rolling||won
 if(ring.hidden)return
 const [cx,cy,r]=target()
 Object.assign(ring.style,{left:cx+'px',top:cy+'px',width:2*r+'px',height:2*r+'px'})
 ring.classList.toggle('ready',!!drag)
}
const point=e=>({x:e.clientX,y:e.clientY,t:e.timeStamp})
canvas.addEventListener('pointerdown',e=>{
 if(blocked||rolling||won||drag||!e.isPrimary&&e.pointerType)return
 // OrbitControls swaps pan and rotate while Shift is held.
 controls.mouseButtons.LEFT=e.shiftKey?T.MOUSE.PAN:T.MOUSE.ROTATE
 if(e.shiftKey&&e.button===0&&!orbit){
  shiftPointer=e.pointerId;controls.enabled=true
  document.body.classList.add('orbit')
  return
 }
 if(orbit||shiftPointer!==null)return
 const [cx,cy,r]=target()
 if(hypot(cx-e.clientX,cy-e.clientY)>r){msg.textContent='Start inside the ring · Select Camera to orbit';return}
 e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);controls.enabled=false;drag={id:e.pointerId,samples:[point(e)]};msg.textContent=''
},true)
canvas.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId)drag.samples.push(point(e))})
function cancel(){drag=null;controls.enabled=orbit}
function releaseShift(e){
 if(shiftPointer===null||e.pointerId!==undefined&&shiftPointer!==e.pointerId)return
 shiftPointer=null;controls.enabled=orbit&&!blocked
 controls.mouseButtons.LEFT=T.MOUSE.ROTATE
 document.body.classList.toggle('orbit',orbit)
}
window.addEventListener('pointerup',releaseShift)
window.addEventListener('pointercancel',releaseShift)
window.addEventListener('blur',()=>{releaseShift({});cancel()})
canvas.onpointercancel=cancel;canvas.onlostpointercapture=cancel
canvas.onpointerup=e=>{
 if(blocked||drag?.id!==e.pointerId)return
 let a=drag.samples.find(p=>p.t>=e.timeStamp-105)||drag.samples.at(-1)
 cancel()
 const sx=e.clientX-a.x,sy=a.y-e.clientY,len=hypot(sx,sy)
 const {speed,angle}=flickPower(len/Math.max(28,e.timeStamp-a.t)*5.7,Math.random()*2-1)
 const dx=sx*cos(angle)+sy*sin(angle),dy=sy*cos(angle)-sx*sin(angle)
 if(len<6||speed<.6){msg.textContent='Try a quicker flick';return}
 const right=new V().setFromMatrixColumn(cam.matrixWorld,0)
 vx=(dx*right.x+dy*right.z)*speed/len;vs=(dy*right.x-dx*right.z)*speed/len
 audio.impact("flick",.4+speed/14);runTime=stillTime=0;grooves.launch();crossed=false;rolling=true;autoFollow=true;view.textContent=over?'Marble view':'Overhead';shots++
}
const rollingSurface=(x,s)=>rise(s)+bankHeight(x,s)-bunker(x,s)+ramp(x,s)
let stillTime=0
// Riders at rest, and the marble too until it is flicked.
function walkCrabs(dt){
 if(!crabs.length)return
 const parked=riders.filter(r=>r.p.visible)
 if(!rolling&&marble.visible)parked.push({x,s})
 walk(crabs,dt,parked,center,width)
}
function drawCrabs(){
 crabs.forEach((c,i)=>{
  const {body,legs}=crabModels[i],cx=center(c.s)+c.u,stride=c.steps*9
  body.position.set(cx,height(cx,c.s)+.02+.018*abs(sin(stride)),-c.s)
  body.rotation.z=.05*sin(stride)
  legs.forEach((leg,k)=>leg.rotation.z=.24*sin(stride+k*pi))
 })
}
function physics(dt){
 recordTick();walkCrabs(dt)
 const oldX=x,oldS=s
 const speed=hypot(vx,vs)
 if(exitMark){
  // Let the player see the overshoot, but recover at the crossing point.
  const step=Math.min(dt,exitMark.left)
  const coastStep=step*surfaceStep(height,x,s,vx*step,vs*step)
  x+=vx*coastStep;s+=vs*coastStep
  vx*=1-1.6*step;vs*=1-1.6*step
  marble.rotateOnWorldAxis(new V(-vs,0,-vx).normalize(),speed*step/R)
  exitMark.left-=step
  if(exitMark.left<=0){
   rolling=false;vx=vs=0;penalty()
  }
  return
 }
 let motion={rest:false},step=dt
 if(flight){
  x+=vx*dt;s+=vs*dt
  flight.vy-=7*dt;flight.y+=flight.vy*dt
  if(flight.y<=height(x,s)){
   flight=null;vx*=.97;vs*=.97
   audio.impact('bank',.64);print(speed)
  }
 }else{
 motion=roll(x,s,vx,vs,rollingSurface,dt)
 vx=motion.vx;vs=motion.vs
 const turn=grooves.angle(x,s,vx,vs,dt)
 const lateral=vx*cos(turn)+vs*sin(turn)
 vs=vs*cos(turn)-vx*sin(turn)
 vx=lateral
 step=dt*surfaceStep(height,x,s,vx*dt,vs*dt)
 x+=vx*step;s+=vs*step
 const launch=circuit.takeoff?.(x,oldS,s,vx,vs)
 if(launch){
  flight={y:height(x,s),vy:launch.vy};vx=launch.vx;vs=launch.vs
 }else if(!ramp(x,s))print(speed)
 }
 if(s>=FINISH)crossed=true
 marble.rotateOnWorldAxis(new V(-vs,0,-vx).normalize(),speed*dt/R)
 for(const r of riders){
  if(!r.p.visible||(flight&&flight.y>height(r.x,r.s)+1.05))continue
  let a=x-r.x,b=s-r.s,d=hypot(a,b)||.001
  if(d<.625){a/=d;b/=d;x=r.x+a*.625;s=r.s+b*.625;let impulse=1.43*Math.min(0,vx*a+vs*b);vx-=impulse*a;vs-=impulse*b;if(impulse>.22){
   audio.impact("rider",impulse/6)
   if(impulse>1.7){msg.textContent="Oh là là ! Ça frotte dans le peloton !";commentUntil=performance.now()+1350}
  }r.hit=.32}
 }
 // Crossing secures the finish even if a parked rider deflects the marble back.
 if(s>=FINISH)crossed=true
 const bouncedBack=crossed&&s<FINISH
 if(bouncedBack)s=FINISH
 runTime+=dt
 const hit=contact(x,s,vx,vs,step)
 if(hit){
  if(hit.impact>.3)audio.impact('bank',hit.impact/4)
  x=hit.x;s=hit.s;vx=hit.vx;vs=hit.vs
 }
 const nip=!flight&&pinch(crabs,x,s,vx,vs,center)
 if(nip){
  x=nip.x;s=nip.s;vx=nip.vx;vs=nip.vs;motion.rest=false
  if(nip.impact>.3){audio.impact('rider',.2+nip.impact/8);msg.textContent='Oh là là ! Un crabe !';commentUntil=performance.now()+1350}
 }
 if(flight)return
 const outside=overCrest(x,s)||s< -1.5
 if(outside&&!crossed&&s>=0){
  exitMark={x,s,left:Math.min(.35,1.4/Math.max(.1,speed))}
  return
 }
 // A rider pressing the marble into a wall can cancel every step.
 stillTime=hypot(x-oldX,s-oldS)<.01*dt?stillTime+dt:0
 if(outside||bouncedBack||stillTime>.4||motion.rest||(hit&&hypot(vx,vs)<.18)||runTime>16){
  rolling=false;vx=vs=0
  if(outside&&!crossed)penalty()
  else land()
 }
}
let prev=performance.now(),fpsTime=prev,count=0,elapsed=0
function loop(now){
 if(canvas.clientWidth!==wide||canvas.clientHeight!==tall)size()
 if(commentUntil&&now>commentUntil){if(msg.textContent.startsWith("Oh là là"))msg.textContent="";commentUntil=0}
 const dt=Math.min(.08,(now-prev)/1000);prev=now;elapsed+=dt
 while(elapsed>1/150){if(rolling)physics(1/150);else walkCrabs(1/150);elapsed-=1/150}
 for(const r of riders){r.hit=Math.max(0,(r.hit||0)-dt);r.p.rotation.z=.4*sin(r.hit/.32*pi)}
 const a=flag.geometry.attributes.position
 for(let i=0;i<a.count;i++)a.setZ(i,.16*sin(a.getX(i)*6-now*.005)*(a.getX(i)+.81))
 a.needsUpdate=true
 spray(dt);updateBall();drawCrabs()
 audio.update(rolling?hypot(vx,vs):0)
 if(fly)flyFrame(now)
 else if(ceremony)prizeFrame(now)
 else if(autoFollow&&!drag)frame(false,1-Math.exp(-6*dt))
 if(placing)placementFrame(now)
 for(const {fan,arm,y,k,d} of crowd){
  const cheer=!lowMotion&&s>67&&abs(s-d)<12
  fan.position.y=y-.09
  fan.rotation.z=cheer?.1*sin(now*.009+d*2+k):0
  arm.rotation.z=cheer?k*(.56*sin(now*.013+d)-.32):0
 }
 sun.position.set(x-12,10+rise(s),-s-12);sun.target.position.set(x,rise(s),-s-5)
 const cutaway=s>10.65&&s<19.8&&cam.position.z>-14.3&&cam.position.y<Y+6
 castle.visible=trim.visible=!!circuit.castle&&!cutaway
 feet.visible=!!circuit.castle&&cutaway
 for(const wheel of spinners)wheel.rotation.z+=dt*(s>=72?5:1.1)
 if(tunnel)tunnel.visible=!(s>36.2&&s<44&&cam.position.z>-40&&cam.position.y<5)
 if(bucket)bucket.visible=!(s>22.2&&s<30&&cam.position.z>-25.6&&cam.position.y<5)
 tide.uniforms.time.value=now*.00075;bg.position.copy(cam.position)
 drawGhost();ren.render(scene,cam);cue()
 count++;if(now-fpsTime>850){$('output').textContent=Math.round(count*1000/(now-fpsTime))+' FPS · '+shots+ (shots===1?' flick':' flicks');fpsTime=now;count=0}
 requestAnimationFrame(loop)
}
requestAnimationFrame(loop)

const panel=$('#panel')
const profile=Array.from({length:81},(_,d)=>d*4+','+(25-rise(d)*6)).join(' ')
$('#progress').insertAdjacentHTML('beforebegin','<svg id="profile" viewBox="0 0 320 28" style="display:block;width:min(40vw,320px)" aria-label="Course elevation"><polygon points="0,28 '+profile+' 320,28" fill="#14383888"/><polyline points="'+profile+'" fill="none" stroke="#fff1ca" stroke-width="1.7"/><circle id="pin" r="3.6" fill="#ffd363" stroke="#392313"/></svg>')
let storage
try{storage=window.localStorage}catch{}
const book=records(storage)
const ghost=new T.Group()
scene.add(ghost)
const glowBall=new T.Mesh(sphere,new T.MeshBasicMaterial({color:0x55eaff,transparent:true,opacity:.46,depthWrite:false}))
glowBall.scale.setScalar(R)
ghost.add(glowBall)
const halo=new T.Mesh(new T.TorusGeometry(.37,.025,8,40),new T.MeshBasicMaterial({color:0xbfffff,transparent:true,opacity:.9,depthWrite:false}))
ghost.add(halo)
ghost.visible=false
let replay=null,heights=[],paths=[],ticks=0,ghostOn=true,stageResult=''
const pair=(x,s)=>[Math.round(100*x),Math.round(100*s)]
function recordTick(){
 if(countPlayers!==1)return
 if(ticks++%6===0){
  paths[race.round-1].push(...pair(x,s))
  if(circuit.takeoff)(heights[race.round-1]??=[]).push(Math.round(100*(flight?flight.y-height(x,s):0)))
 }
}
function drawGhost(){
 ghost.visible=false
 if(!replay||!race||race.ended||fly||!panel.hidden)return
 const at=ghostPoint(replay.paths,race.round,ticks)
 if(!at)return
 const [gx,gs]=at
 ghost.visible=hypot(x-gx,s-gs)>.28
 const lift=replay.heights?.[race.round-1],i=Math.floor(ticks/6)
 const air=((lift?.[i]||0)*(6-ticks%6)+(lift?.[i+1]||0)*(ticks%6))/600
 ghost.position.set(gx,height(gx,gs)+R+air,-gs)
 halo.quaternion.copy(cam.quaternion)
 const gap=s-gs
 const label='Ghost · '+replay.score+' strokes  /  '+(abs(gap)<.05?'Level':abs(gap).toFixed(1)+' cm '+(gap>0?'ahead':'behind'))
 if($('#gap').textContent!==label)$('#gap').textContent=label
}
function soloInfo(){
 const saved=book.read(first)
 const tour=length>1&&book.read(tourKey(schedule))
 return '<div class="record"><b>'+routes[first].name+' · '+(saved?'Best '+saved.score+' · '+medal(first,saved.score):'Medal targets')+'</b><br>'+
 targets[first].map((n,i)=>['Gold','Silver','Bronze'][i]+' ≤ '+n).join('　')+
 (tour?'<br>Tour best · '+tour.score+' strokes':'')+
 (length>1?'<details><summary>Stage targets &amp; records</summary><table><thead><tr><th>Stage</th><th>Gold</th><th>Silver</th><th>Bronze</th><th>Best</th></tr></thead><tbody>'+
 schedule.map(id=>'<tr><td>'+routes[id].name+'</td>'+targets[id].map(n=>'<td>'+n+'</td>').join('')+'<td>'+(book.read(id)?.score??'—')+'</td></tr>').join('')+'</tbody></table></details>':'')+
 '<button id="ghostToggle" aria-pressed="'+ghostOn+'">Race best ghost · '+(ghostOn?'On':'Off')+'</button>'+
 (saved?'':'Finish a circuit to unlock its ghost.')+(!book.persistent?'<br>Records last for this session only.':'')+'</div>'
}
function saveStage(p){
 const improved=book.save(course,{score:race.round,paths,heights})
 const best=book.read(course).score
 stageResult='<div class="record"><b>'+medal(course,race.round)+' · '+race.round+' strokes</b><br>'+p.shots+' flicks · '+(race.round-p.shots)+' penalty strokes<br>'+
 (improved?'New personal best':'Personal best · '+best)+(book.persistent?'':' · Session only')+'</div>'
}

let first=0,length=1,stageIndex=0,totals={},standings=[],schedule=[0],history=[]
const stageTitle=()=>routes[course].name+(schedule.length>1?' · '+(stageIndex+1)+'/'+schedule.length:'')
function jerseys(){
 riders.forEach((r,i)=>r.shirt.color.set(standings.length>1&&standings.some(p=>p.kit===i&&p.total===standings[0].total)?'#ffde00':kits[i][1]))
}
let roster=kits.map(([name],kit)=>({name,kit})),countPlayers=1
const esc=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const dot=p=>'<i style="--kit:'+kits[p.kit][1]+'"></i>'
const active=()=>race.players[race.index]
function show(html){
 blocked=true;cancel();controls.enabled=false;msg.textContent=''
 $('header').hidden=$('footer').hidden=true
 panel.innerHTML=html;panel.hidden=false
}
function play(){
 panel.hidden=true;blocked=false;$('header').hidden=$('footer').hidden=false
 mode(false);autoFollow=true;over=false;view.textContent='Overhead';frame(true);cue()
}
function choose(){
 clearPrize();totals={};standings=[];history=[];stageIndex=0;jerseys()
 crabs=[]
 if(course!==0){loadCourse(0);rake()}
 race=null;x=s=0;over=false;autoFollow=true;frame(true)
 riders.forEach((r,i)=>{r.p.visible=i<2;r.s=i?7.6:2.55;r.x=center(r.s)-.5;r.p.position.set(r.x,height(r.x,r.s),-r.s)})
 marble.visible=shade.visible=true
 const grand=length>1
 schedule=itinerary(first,length)
 show('<small>Bretagne &nbsp; / &nbsp; Family edition</small><h1>Tour de Sable</h1>'+
 '<div id="formats"><button id="single" aria-pressed="'+!grand+'">Single race</button><button id="tour" aria-pressed="'+grand+'">Grand Prix</button></div>'+
 (grand?'<div id="lengths">'+[3,4,5].map(n=>'<button data-length="'+n+'" aria-pressed="'+(length===n)+'">'+n+' stages</button>').join('')+'</div>':'')+
 '<small>'+(grand?'Choose the opening stage':'Choose a circuit')+'</small>'+
 routes.filter(r=>!grand||!r.extra).map(({name,hint,extra,profile},i)=>(extra&&!routes[i-1].extra?'<small>Les Fantaisies</small>':'')+'<button class="route" data-route="'+i+'" aria-pressed="'+(first===i)+'"><b>'+name+'</b><svg viewBox="0 0 94 26"><polyline fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" points="'+profile+'"/></svg><span>'+hint+'</span></button>').join('')+
 (grand?'<p>'+schedule.map(i=>routes[i].name).join(' → ')+'</p>':'')+
 '<button class="primary" id="continue">Choose riders →</button>')
 $('#single').onclick=()=>{length=1;choose()}
 $('#tour').onclick=()=>{if(routes[first].extra)first=0;length=length===1?3:length;choose()}
 panel.querySelectorAll('[data-length]').forEach(b=>b.onclick=()=>{length=+b.dataset.length;choose()})
 panel.querySelectorAll('[data-route]').forEach(b=>b.onclick=()=>{first=+b.dataset.route;choose()})
 $('#continue').onclick=lobby
}
function lobby(){
 clearPrize()
 race=null;x=s=0;over=false;autoFollow=true;frame(true)
 riders.forEach((r,i)=>{r.p.visible=i<2;r.s=i?7.6:2.55;r.x=center(r.s)-.5;r.p.position.set(r.x,height(r.x,r.s),-r.s)})
 marble.visible=shade.visible=true;spots.forEach(o=>o.visible=true)
 show('<small>Bretagne &nbsp; / &nbsp; '+(length===1?'Single race':length+' stages')+'</small><h1>Tour de Sable</h1><p><b>'+routes[first].name+' · 80 cm</b> &nbsp; / &nbsp; Solo or pass and play</p><label class="row">Riders<select id="count">'+[1,2,3,4,5,6].map(n=>'<option value="'+n+'" '+(countPlayers===n?'selected':'')+'>'+(n===1?'1 · Solo':n)+'</option>').join('')+'</select></label>'+
 roster.slice(0,countPlayers).map((p,i)=>'<div class="row">'+dot(p)+'<input aria-label="Rider '+(i+1)+'" maxlength="16" value="'+esc(p.name)+'"><select aria-label="Jersey '+(i+1)+'">'+kits.map(([name],k)=>'<option value="'+k+'" '+(k===p.kit?'selected':'')+'>'+name+'</option>').join('')+'</select></div>').join('')+
 '<p>'+(countPlayers===1?'Reach the line in the fewest strokes. Recovering at the edge adds one penalty stroke.':'Flick once per turn. When someone crosses the line, finish the round. The furthest rider wins.')+'</p><button class="primary" id="start">'+(length>1?'Start Grand Prix':'Start race')+' →</button><button class="quiet" id="courses">Change circuit or format</button>')
 $('#courses').onclick=choose
 if(routes[first].tip)$('#start').insertAdjacentHTML('beforebegin','<p>'+routes[first].tip+'</p>')
 if(countPlayers===1){
  $('#start').insertAdjacentHTML('beforebegin',soloInfo())
  $('#ghostToggle').onclick=()=>{ghostOn=!ghostOn;lobby()}
 }
 if(length>1)$('#start').insertAdjacentHTML('beforebegin','<p>'+(countPlayers===1?'Your strokes add up across all stages.':'One point per rival you beat in each stage. Overall leaders wear yellow.')+'</p>')
 $('#count').onchange=e=>{countPlayers=Number(e.target.value);lobby()}
 panel.querySelectorAll('input').forEach((el,i)=>el.oninput=()=>roster[i].name=el.value)
 panel.querySelectorAll('select[aria-label]').forEach((el,i)=>el.onchange=()=>{
  const k=Number(el.value),other=roster.find(p=>p.kit===k)
  other.kit=roster[i].kit;roster[i].kit=k;lobby()
 })
 $('#start').onclick=()=>{audio.start();newEvent(!lowMotion)}
}
function newEvent(intro){
 stageIndex=0;totals={};standings=[];history=[];schedule=itinerary(first,length);start(intro)
}
function start(intro=false){
 loadCourse(schedule[stageIndex]);jerseys()
 paths=[];heights=[];ticks=0
 replay=countPlayers===1&&ghostOn?book.read(course):null
 $('#gap').textContent=''
 clearPrize()
 race=createRace(roster.slice(0,countPlayers).map(p=>({...p,name:p.name.trim()||kits[p.kit][0]})))
 for(let i=0;i<stageIndex%countPlayers;i++)race.players.push(race.players.shift())
 race.players.forEach((p,i)=>p.x=(i-(countPlayers-1)/2)*.84)
 flight=null;crabs=makeCrabs(circuit);rake();exitMark=null;placing=null;grainsFlying=[];won=false;rolling=false;vx=vs=0;if(intro===true)flyover();else begin()
}
function place(current){
 for(const r of riders)r.p.visible=false
 for(const p of race.players){
  if(p===current)continue
  const r=riders[p.kit];r.x=p.x;r.s=p.s;r.p.visible=true
  r.p.position.set(p.x,height(p.x,p.s),-p.s);r.p.rotation.y=-Math.atan2(center(p.s+1)-center(p.s),1)
 }
 marble.visible=shade.visible=!!current;spots.forEach(o=>o.visible=!!current)
}
function begin(){
 ticks=0
 if(countPlayers===1)paths[race.round-1]=[]
 stillTime=0;crossed=false;const p=active();x=lastX=p.x;s=lastS=p.s;shots=p.shots
 marble.rotation.set(0,0,0)
 ribbons.forEach((o,i)=>o.material.color.set(kits[p.kit][1]).multiplyScalar([.46,1,.74][i]))
 place(p);updateBall();play()
 $('#rider').innerHTML=dot(p)+esc(p.name)+' · '+Math.max(0,FINISH-s).toFixed(1)+' cm left'
 $('#stage').textContent=stageTitle()+' · '+(countPlayers===1?'Stroke '+race.round:race.final?'Final round':'Round '+race.round)+' / '+section(s)
 $('#pin').setAttribute('cx',clamp(s*4,4,316));$('#pin').setAttribute('cy',25-rise(s)*6)
 $('#fill').style.width=clamp(s/FINISH)*100+'%'
}
function penalty(){
 show('<small>'+esc(active().name)+' · Off course</small><h1>Chute !</h1><p>'+(countPlayers===1?'Return to your mark or take one extra stroke to keep your progress.':'Go back to your mark and ride next round, or recover by the bank and miss one turn.')+'</p><button class="primary" id="back">Return to '+active().s.toFixed(1)+' cm</button><button id="edge">Recover at the edge · '+(countPlayers===1?'+1 stroke':'Skip next turn')+'</button>')
 $('#back').onclick=()=>complete('return');$('#edge').onclick=()=>complete('edge')
}
function board(){
 const list=ranks(race)
 return list.map(p=>'<div class="row"><b>'+ (list.findIndex(q=>score(q)===score(p))+1)+'. '+dot(p)+esc(p.name)+'</b><span>'+(p.skip&&!race.ended?'Injured · ':'')+(score(p)/100).toFixed(2)+' cm</span></div><div class="bar"><div style="width:'+clamp(p.s/FINISH)*100+'%;--kit:'+kits[p.kit][1]+'"></div></div>').join('')
}
function classification(){
 return standings.map(p=>'<div class="row '+(p.total===standings[0].total?'leader':'')+'"><b>'+dot(p)+esc(p.name)+'</b><span>'+p.total+(countPlayers===1?' strokes':' pts')+'</span></div>').join('')
}
function finishStage(){
 won=true
 standings=award(race.players,race.round,totals)
 history.push({id:course,shots:race.players[0].shots,name:routes[course].name,round:race.round,leaders:ranks(race).filter(p=>score(p)===score(ranks(race)[0])).map(p=>esc(p.name)).join(' & ')})
 const last=stageIndex===schedule.length-1
 let record=''
 if(last&&countPlayers===1){
  const key=tourKey(schedule)
  const improved=book.save(key,{score:standings[0].total,stages:history.map(({id,shots,round})=>({id,shots,round}))})
  record='<p>'+(improved?'New Tour best':'Tour best · '+book.read(key).score+' strokes')+(book.persistent?'':' · Session only')+'</p>'
 }
 show('<small>Stage '+(stageIndex+1)+' of '+schedule.length+'</small><h2>'+routes[course].name+'</h2>'+
 (countPlayers===1?stageResult:board())+
 '<small>Grand Prix standings</small>'+classification()+
 '<button class="primary" id="continueStage">'+(last?'Final podium':'Next · '+routes[schedule[stageIndex+1]].name)+' →</button>')
 $('#continueStage').onclick=()=>{
  if(!last){stageIndex++;start(!lowMotion);return}
  clearPrize();jerseys();prize(true)
  const champions=standings.filter(p=>p.total===standings[0].total)
  show('<small>Grand Prix · '+schedule.length+' stages</small><h1>'+(countPlayers===1?'Tour complete!':champions.length>1?'Shared victory!':esc(champions[0].name)+' wins!')+'</h1>'+classification()+
   record+'<small>Stage results</small>'+history.map((v,i)=>'<div class="row">'+(i+1)+'. '+v.name+'<b>'+(countPlayers===1?medal(v.id,v.round)+' · '+v.round+' strokes':v.leaders)+'</b></div>').join('')+
   '<button class="primary" id="again">Race again</button><button id="change">Race setup</button>')
  $('#again').onclick=()=>newEvent(false);$('#change').onclick=choose
 }
}
function complete(choice){
 const p=active()
 settle(race,exitMark?.x??x,exitMark?.s??s,choice);exitMark=null;x=p.x;s=p.s;place(null)
 if(countPlayers===1){
  paths[race.round-1].push(...pair(x,s))
  if(choice==='edge')paths[race.round]=pair(x,s)
 }
 const skipped=advance(race)
 if(race.ended){
  if(countPlayers===1)saveStage(p)
  prize()
  if(schedule.length>1){finishStage();return}
 }
 if(countPlayers===1){
  if(!race.ended){
   begin()
   msg.textContent=choice==='edge'?'Bank recovery · +1 stroke':choice==='return'?'Back to your mark':''
   return
  }
  won=true
  show('<small>'+stageTitle()+' · Solo</small><h1>Bravo, '+esc(p.name)+'!</h1>'+stageResult+'<button class="primary" id="again">Try again</button><button id="change">Race setup</button>')
  $('#again').onclick=start;$('#change').onclick=choose
  return
 }
 const note=skipped.length?'<p>Recovery turn skipped · '+skipped.map(esc).join(', ')+'</p>':''
 if(race.ended){
  won=true
  const list=ranks(race),leaders=list.filter(q=>score(q)===score(list[0]))
  show('<small>'+stageTitle()+' · '+race.round+' rounds</small><h1>'+(leaders.length>1?'Joint victory!':esc(list[0].name)+' wins!')+'</h1>'+note+board()+'<button class="primary" id="again">Rematch</button><button id="change">Race setup</button>')
  $('#again').onclick=()=>{const p=roster.shift();roster.splice(countPlayers-1,0,p);start()}
  $('#change').onclick=choose
  return
 }
 show('<small>'+(race.final?'Final round · Line crossed':'Round '+race.round+' · '+stageTitle())+'</small><h2>'+dot(active())+esc(active().name)+' is up</h2><p>'+esc(p.name)+(choice==='return'?' returned to the previous mark.':choice==='edge'?' recovered at the edge.':' reached '+p.s.toFixed(2)+' cm.')+'</p>'+note+board()+'<button class="primary" id="next">Pass to '+esc(active().name)+' →</button>')
 $('#next').onclick=begin
}
$('#reset').onclick=()=>{
 if(rolling||blocked)return
 show('<small>'+stageTitle()+' · Round '+race.round+'</small><h2>Race standings</h2>'+board()+(standings.length?'<small>Grand Prix</small>'+classification():'')+'<button class="primary" id="resume">Resume</button><button id="leave">End '+(length>1?'Grand Prix':'race')+' & return to setup</button>')
 $('#resume').onclick=play;$('#leave').onclick=choose
}
choose()

// Camera and pieces share the same scene and materials during transitions.
function flyover(){
 blocked=true;controls.enabled=false;panel.hidden=true;$('#skip').hidden=false
 fly={time:performance.now()}
 place(null)
 $('#skip').onclick=endFly
}
function canSkipShot(){
 return countPlayers===1&&(rolling||!!placing)
}
function skipShot(){
 if(!canSkipShot())return
 // Use the normal fixed step through rest or runoff, including every groove.
 // The 16-second physics timeout plus runoff fits inside this safety bound.
 for(let i=0;rolling&&i<2550;i++)physics(1/150)
 if(placing)placementFrame(placing.time+800)
 grainsFlying.length=0
 audio.update(0)
 if(exitMark){updateBall();frame(true)}
 cue()
}
$('#settle').onclick=skipShot
window.addEventListener('keydown',e=>{
 if(e.code!=='Space'||!mixer.hidden||e.target===$('#sound')||(!fly&&!canSkipShot()))return
 e.preventDefault()
 if(e.repeat)return
 if(fly)endFly()
 else skipShot()
})
function endFly(){
 fly=null;$('#skip').hidden=true;begin()
}
function flyFrame(now){
 const t=clamp((now-fly.time)/7200)
 if(t>=1){endFly();return}
 const d=80*(1-smooth(t))
 s=d;x=center(d)
 const lift=5+6*sin(t*pi)
 cam.position.set(x+3.8*sin(2*pi*t),rise(d)+lift,-d+8)
 cam.lookAt(center(d+2),rise(d),-d-2)
 msg.textContent=routes[course].name+'  ·  '+section(d)
}
function land(){
 if(s<0)s=0
 if(lowMotion){audio.impact('place');complete('land');return}
 blocked=true;controls.enabled=false;$('footer').hidden=true
 const model=riders[active().kit].p
 model.position.set(x,height(x,s)+1.2,-s)
 model.rotation.set(0,-Math.atan2(center(s+1)-center(s),1),0)
 placing={time:performance.now(),model}
}
function placementFrame(now){
 const t=clamp((now-placing.time)/790),model=placing.model
 marble.scale.setScalar(Math.max(.001,1-smooth(t/.32)))
 if(t>.26){
  model.visible=true;marble.visible=shade.visible=false;spots.forEach(o=>o.visible=false)
  const u=clamp((t-.26)/.43)
  model.position.y=height(x,s)+1.2*(1-u*u)+.075*Math.max(0,sin((t-.69)*pi/.16))*(t>.69?1:0)
  if(t>.69&&!placing.landed){audio.impact('place');placing.landed=true}
 }
 if(t>=1){marble.scale.setScalar(1);placing=null;complete('land')}
}
function clearPrize(){
 panel.classList.remove('finish')
 if(!ceremony)return;cam.clearViewOffset()
 for(const item of ceremony.blocks){
  scene.remove(item.block)
  item.block.geometry.dispose();item.block.material.dispose()
  item.block.children[0].material.map.dispose()
  item.block.children[0].material.dispose();item.block.children[0].geometry.dispose()
 }
 ceremony=null
}
function prize(overall=false){
 panel.classList.add('finish')
 audio.finish()
 const list=overall?standings:ranks(race),blocks=[]
 x=0;s=76
 riders.forEach(r=>r.p.visible=false)
 list.slice(0,3).forEach((p,i)=>{
  const rank=list.findIndex(a=>overall?a.total===p.total:score(a)===score(p))+1
  const h=1.45-(rank-1)*.4,px=[0,-1.57,1.57][i]
  const block=mesh(new T.BoxGeometry(1.54,h,1.34),mat(kits[p.kit][1]),px,h/2+.14,-76)
  const cv=document.createElement('canvas');cv.width=cv.height=128
  const c=cv.getContext('2d');c.fillStyle='#fff6d9';c.font='italic bold 110px Georgia';c.textAlign='center';c.fillText(rank,64,102)
  const badge=mesh(new T.PlaneGeometry(.48,.48),new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true}),0,.02,.68,block)
  badge.castShadow=false
  const model=riders[p.kit].p;model.visible=true;model.rotation.set(0,-1.98,0)
  blocks.push({model,block,px,h})
 })
 ceremony={time:performance.now(),blocks}
 prizeFrame(ceremony.time)
}
function prizeFrame(now){
 const t=lowMotion?1:clamp((now-ceremony.time)/1250)
 const narrow=wide<=760
 const distance=narrow?Math.max(6,4.6/cam.aspect):Math.max(6.4,7.8/cam.aspect)
 cam.position.set(.55,2.65,-76+distance+1.2*(1-smooth(t)))
 cam.lookAt(narrow?0:-distance*.29,1.58,-76)
 cam.setViewOffset(wide,tall,0,narrow?tall*.207:0,wide,tall)
 for(const {model,block,px,h} of ceremony.blocks){
  const lift=smooth(t*1.3)
  block.position.y=.14+h*(lift-.5)
  model.position.set(px,h*lift+.14,-76)
 }
}

function duneMarkers(props){
 // Warm stakes mark the last firm patch before the open sand.
 for(const d of [10.4,17.7,54.5,64.5]){
  const x=center(d)+width(d)+.1,y=height(x,d)
  for(let j=0;j<5;j++)cyl(j%2?cream:gold,x,y+.065+j*.13,-d,.058,.058,.13,9,props)
 }
 for(const [d,label] of [[11,'Sable mou'],[55,'Sable mou']]){
  const x=center(d)+width(d)+.9,y=height(x,d)
  rod(cream,[x,y-.1,-d-.1],[x,y+.85,-d-.1],.04,props)
  sign(label,x,y+1,-d,2.15,props)
 }
}
function beachToys(props){
 bucket=new T.Group();props.add(bucket)
 const enamel=mat(0xf22c14,{roughness:.24}),aqua=mat(0x029dba),pink=mat(0xfa5a77)
 const bucketX=-.76
 cyl(enamel,bucketX,1.22,-24,1.07,1.39,2.36,48,bucket)
 cyl(enamel,bucketX,.14,-24,1.46,1.46,.17,48,bucket)
 for(const h of [.31,1.99])cyl(cream,bucketX,h,-24,1.43-h*.135,1.45-h*.135,.13,48,bucket)
 cyl(gold,bucketX,2.43,-24,1.04,1.04,.055,48,bucket)
 const handle=new T.CubicBezierCurve3(new V(.21,1.54,-24),new V(1.64,2.65,-24),new V(2.44,2.16,-24),new V(2.44,.03,-24))
 mesh(new T.TubeGeometry(handle,36,.108,10,false),gold,0,0,0,bucket)
 cyl(gold,2.44,.145,-24,.13,.17,.29,12,props)
 cyl(enamel,bucketX,.12,-24,1.37,1.43,.21,48,props)
 for(let i=0;i<8;i++){
  const a=i*pi/4
  egg(cream,bucketX+1.24*sin(a),1.24,-24+1.24*cos(a),.16,.16,.16,bucket)
 }
 rod(cream,[bucketX,2.4,-24.1],[bucketX,3,-24.1],.05,bucket)
 sign('← Large    •    Précision →',bucketX,3.22,-24,3.9,bucket)
 // Scattered clumps give the depressed sand a coarse surface.
 const flecks=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),cream,460)
 flecks.count=0
 const transform=new T.Matrix4()
 for(let i=0;i<460;i++){
  const d=20+(i*.618034%1)*10,x=.42+(i*.414214%1)*3.46
  if(bunker(x,d)<.036||hypot(x+.76,d-24)<1.48)continue
  const r=.025+.028*(i*.73205%1)
  transform.makeScale(r,r*.65,r).setPosition(x,height(x,d),-d)
  flecks.setMatrixAt(flecks.count,transform)
  flecks.setColorAt(flecks.count++,(i%4?masonry:gold).color)
 }
 props.add(flecks)
 for(let i=0;i<9;i++){
  const d=20+i
  for(const x of [1.19,1.79])egg(gold,x,height(x,d)+.008,-d,.084,.025,.084,props)
 }
 // Fluted shell rising out of the outside of the turn.
 const coral=mat(0xff9970,{side:T.DoubleSide})
 surface(120,30,(u,v)=>{
  const a=(u-.5)*2.35,r=(.25+v*3.5)*(1+.034*cos(u*pi*24))
  const d=45+sin(a)*r
  const x=center(d)+width(d)-.28+.75*v
  return [x,height(x,d)+v*(.65+.55*cos(a)+.1*cos(24*pi*u)), -d]
 },coral,props)
 for(const d of [57,61,65,69,73,77,81])for(const side of [-1,1]){
  const x=center(d)+side*(width(d)+.75),h=height(x,d)+1.8
  rod(cream,[x,h-2,-d],[x,h,-d],.036,props)
  const fan=new T.Group();props.add(fan);fan.position.set(x,h,-d+.12);spinners.push(fan)
  for(let i=0;i<4;i++){
   const blade=new T.Shape();blade.moveTo(0,0);blade.lineTo(.3,.71);blade.lineTo(-.29,.55);blade.lineTo(0,0)
   const m=[pink,cream,aqua,gold][i]
   mesh(new T.ShapeGeometry(blade),m,0,0,0,fan).rotation.z=pi*i/2
  }
  egg(enamel,0,0,.04,.085,.085,.085,fan)
 }
}

function harbour(props){
 const blue=mat(0x087c93),glow=mat(0xffda73,{emissive:0xffac29})
 for(const d of [10,15,20,25,38,43,48,53,63,68,73]){
  for(const side of [-1,1]){
   const x=center(d)+side*(width(d)+.53),y=height(x,d)
   const paint=side>0?red:blue
   cyl(paint,x,y+.15,-d,.22,.34,.6,16,props)
   cyl(cream,x,y+.47,-d,.18,.22,.16,16,props)
   egg(paint,x,y+.61,-d,.19,.18,.19,props)
  }
 }
 for(const [d,k] of [[27,1],[52,-1]]){
  const x=center(d)+k*(width(d)+1),y=height(x,d)
  for(let i=0;i<6;i++)cyl(i%2?cream:red,x,y-.4+i*.66,-d,.95-.075*i,1.025-.075*i,.665,24,props)
  cyl(black,x,y+3.3,-d,.79,.68,.15,24,props)
  cyl(glow,x,y+3.74,-d,.46,.46,.74,12,props)
  for(let i=0;i<8;i++)cyl(black,x+.46*cos(i*pi/4),y+3.74,-d+.46*sin(i*pi/4),.035,.035,.75,8,props)
  cyl(red,x,y+4.33,-d,.08,.72,.5,16,props)
  egg(gold,x,y+4.65,-d,.13,.13,.13,props)
 }
}
function fortress(props){
 for(const [d,k] of towers){
  const x=center(d)+k*1.18,y=height(x,d)
  cyl(masonry,x,y+.39,-d,.78,.98,1.48,28,props)
  cyl(masonry,x,y+1.15,-d,.88,.83,.23,28,props)
  for(let i=0;i<10;i++){
   const a=i*pi/5
   mesh(new T.BoxGeometry(.27,.32,.24),masonry,x+.73*sin(a),y+1.38,-d+.73*cos(a),props).rotation.y=a
  }
  rod(cream,[x,y+1,-d],[x,y+2.46,-d],.035,props)
  mesh(new T.CircleGeometry(.35,3),k>0?red:gold,x+.18,y+2.26,-d,props)
 }
}

function worksite(props){
 const plastic=color=>mat(color,{side:T.DoubleSide,roughness:.28})
 const aqua=plastic(0x02acbc),orange=plastic(0xff571a),lemon=plastic(0xffdc23)
 for(const {lip,lane,span} of jumps){
  const paint=lane>0?aqua:orange
  // The blade follows the same curved surface used by the rolling solver.
  surface(42,46,(u,v)=>{
   const d=lip-3+3*v,x=lane+(u-.5)*(1.8+.34*sin(pi*v))
   return [x,height(x,d)+.022,-d]
  },paint,props)
  for(const side of [-1,1]){
   const points=[]
   for(let i=0;i<=20;i++){
    const v=i/20,d=lip-3+3*v,x=lane+side*(.89+.17*sin(pi*v))
    points.push(new V(x,height(x,d)+.05,-d))
   }
   mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),20,.058,8,false),paint,0,0,0,props)
   for(const n of [1,1.8]){
    surface(10,2,(u,v)=>{
     const x=lane+side*.47*u,d=lip-n-.33*u+.18*v
     return [x,height(x,d)+.048,-d]
    },lemon,props)
   }
  }
  // D-shaped shovel grip buried at the far end of the excavation.
  const x=lane*4.24,d=lip+span,y=height(x,d)
  rod(paint,[x,y-.35,-d],[x,y+1.45,-d],.14,props)
  for(const k of [-1,1])rod(paint,[x,y+1.38,-d],[x+k*.52,y+2.1,-d],.105,props)
  rod(lemon,[x-.59,y+2.1,-d],[x+.59,y+2.1,-d],.14,props)
  for(let i=0;i<3;i++){
   const s=lip-2+i*2.3,c=lane*(width(s)+.45),h=height(c,s)
   cyl(orange,c,h+.29,-s,.06,.28,.75,12,props)
   cyl(cream,c,h+.36,-s,.135,.18,.14,12,props)
  }
 }
 tunnel=new T.Group();props.add(tunnel)
 const cx=center(38)
 for(const k of [-1,1]){
  mesh(new T.BoxGeometry(1,.36,1.82),aqua,cx+k*1.88,.14,-38,props)
  mesh(new T.BoxGeometry(1,1.3,1.82),aqua,cx+k*1.88,.92,-38,tunnel)
 }
 for(const [z,r,m,len] of [[-38,2.38,aqua,1.82],[-37.1,2.47,lemon,.16],[-38.9,2.47,lemon,.16]]){
  mesh(new T.CylinderGeometry(r,r,len,48,1,true,-pi/2,pi),m,cx,1.48,z,tunnel).rotation.x=-pi/2
  mesh(new T.RingGeometry(1.38,r,48,1,0,pi),m,cx,1.48,z+len/2,tunnel)
 }
 for(const d of [5,26,43,66,73]){
  const x=center(d)+(d%2?1:-1)*(width(d)+.94),y=height(x,d)
  cyl(orange,x,y+.53,-d,.83,.64,1.5,24,props)
  cyl(lemon,x,y+1.27,-d,.89,.89,.12,24,props)
  mesh(new T.TorusGeometry(.82,.055,10,32,pi),aqua,x,y+1.26,-d,props)
 }
}

function rockpools(props){
 const shell=mat(0xee4b22,{roughness:.42}),pale=mat(0xffb27a),stone=mat(0x7d7f86,{roughness:.9}),weed=mat(0x3f7a3a),star=mat(0xff8f3a)
 const still=new T.Group();props.add(still)
 for(const {s} of circuit.crabs){
  // Footprints show where each crab walks.
  for(let d=-width(s)+.5,i=0;d<width(s)-.45;d+=.3,i++){
   const px=center(s)+d,ps=s+(i%2?.13:-.13)
   egg(black,px,height(px,ps)+.004,-ps,.045,.006,.026,still)
  }
  const body=new T.Group();props.add(body)
  const fixed=new T.Group();body.add(fixed)
  egg(shell,0,.27,0,.43,.2,.31,fixed);egg(pale,0,.2,.05,.36,.14,.28,fixed)
  const legs=[]
  for(const k of [-1,1]){
   rod(shell,[k*.13,.4,.2],[k*.15,.6,.25],.024,fixed)
   egg(cream,k*.15,.64,.26,.075,.075,.075,fixed);egg(black,k*.15,.645,.325,.036,.036,.02,fixed)
   rod(shell,[k*.34,.28,.16],[k*.5,.36,.36],.045,fixed)
   egg(shell,k*.5,.42,.43,.115,.14,.085,fixed)
   for(const j of [-1,1])rod(shell,[k*.5+j*.06,.5,.45],[k*.5+j*.045,.64,.5],.03,fixed)
   const side=new T.Group();body.add(side)
   for(const z of [-.2,-.04,.12]){
    rod(shell,[0,0,z],[k*.21,.07,z*1.3],.028,side);rod(shell,[k*.21,.07,z*1.3],[k*.32,-.23,z*1.5],.021,side)
   }
   // Baking includes the group's own position, so place the hip afterwards.
   bake(side);side.position.set(k*.3,.24,0);legs.push(side)
  }
  bake(fixed);crabModels.push({body,legs})
 }
 for(let i=0;i<22;i++){
  const d=3+i*3.35,k=i%2?1:-1,px=center(d)+k*(width(d)+1.35+.5*sin(i*7)),py=height(px,d),r=.38+.2*abs(sin(i*3.1))
  egg(stone,px,py+r*.2,-d,r*1.35,r*.8,r,still);egg(stone,px+.5*k,py+.02,-d-.5,r*.7,r*.45,r*.6,still)
  if(i%3===0)for(let j=0;j<5;j++)rod(weed,[px-.25+j*.1,py+r*.8,-d+.1],[px-.32+j*.13,py+r*.8+.32,-d+.22],.028,still)
  if(i%5===1)for(let j=0;j<5;j++){
   const a=j*pi*.4,sx=px-k*1.05,ss=d+.7,y=height(sx,ss)+.05
   rod(star,[sx,y,-ss],[sx+.27*sin(a),height(sx+.27*sin(a),ss-.27*cos(a))+.04,-ss+.27*cos(a)],.052,still)
  }
 }
 bake(still)
}

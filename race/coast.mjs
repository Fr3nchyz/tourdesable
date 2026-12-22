// All voices use the browser audio clock. No external files or network.
export function coast(button){
 const levels={ambience:1,effects:1,music:1},channels={}
 function setLevel(name,value){
  levels[name]=value
  if(ctx)channels[name].gain.setTargetAtTime(value,ctx.currentTime,.02)
 }
 let ctx,bus,noise,sea,foam,rumble,grit,muted=false,gullAt=7,lastImpact=-1
 function gain(level,to=bus){
  const g=ctx.createGain();g.gain.value=level;g.connect(to);return g
 }
 function bed(type,hz,q,level,buffer=noise,channel="ambience"){
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),vol=gain(level,channels[channel])
  src.buffer=buffer;src.loop=true;filter.type=type;filter.frequency.value=hz;filter.Q.value=q
  src.connect(filter).connect(vol);src.start(0,Math.random()*buffer.duration)
  return {src,hz:filter.frequency,level:vol.gain}
 }
 function voice(freq,end,duration,level,delay=0,type='sine',attack=.004,channel="effects"){
  if(!ctx||muted)return
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),v=gain(0,channels[channel])
  o.type=type;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(level,t+attack);v.gain.exponentialRampToValueAtTime(.00001,t+duration)
  o.connect(v);o.start(t);o.stop(t+duration+.02);o.onended=()=>v.disconnect()
 }
 function start(){
  if(muted)return
  if(!ctx){
   const Audio=window.AudioContext||window.webkitAudioContext
   if(!Audio){button.hidden=true;return}
   ctx=new Audio();bus=gain(.56,ctx.destination)
   for(const name in levels)channels[name]=gain(levels[name])
   noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
   const sand=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate)
   const n=noise.getChannelData(0),a=sand.getChannelData(0)
   for(let i=0;i<n.length;i++)n[i]=Math.random()*2-1
   // Hundreds of individual, short grain impacts of varying brightness.
   for(let i=0;i<1100;i++){
    const k=Math.floor(Math.random()*(a.length-180)),v=Math.random()**2
    for(let j=0;j<180;j++)a[k+j]+=v*n[k+j]*Math.exp(-j/24)
   }
   sea=bed('lowpass',470,.55,.09);foam=bed('bandpass',1800,.5,.012)
   bed('bandpass',190,.8,.038)
   grit=bed('lowpass',790,.5,0,sand,'effects');rumble=bed('bandpass',155,1.3,0,noise,'effects')
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 function volume(){
  if(ctx)bus.gain.setTargetAtTime(muted||document.hidden?0:.56,ctx.currentTime,.025)
  button.textContent=muted?'Muted':'Audio'
  const mute=document.querySelector('#mute')
  if(mute)mute.textContent=muted?'Unmute':'Mute all'
  button.setAttribute('aria-pressed',String(!muted))
 }
 const toggle=()=>{muted=!muted;start();volume()}
 document.addEventListener('visibilitychange',volume)
 function update(speed){
  if(!ctx||muted||document.hidden)return
  const t=ctx.currentTime,w=(.5+.5*Math.sin(t*.97+.55*Math.sin(t*.37)))**2
  const level=Math.min(1,speed/7)
  sea.level.setTargetAtTime(.055+.125*w,t,.2);sea.hz.setTargetAtTime(340+480*w,t,.28)
  foam.level.setTargetAtTime(.007+.025*w,t,.35)
  grit.level.setTargetAtTime(.27*Math.sqrt(level),t,.035)
  grit.src.playbackRate.setTargetAtTime(.29+level*.75,t,.045)
  grit.hz.setTargetAtTime(410+level*600,t,.06)
  rumble.level.setTargetAtTime(.32*Math.sqrt(level),t,.05);rumble.hz.setTargetAtTime(85+level*130,t,.04)
  if(t>gullAt){
   gullAt=t+16+Math.random()*16
   for(const d of [0,.39]){voice(770,1280,.21,.016,d,'sine',.092,'ambience');voice(1220,730,.31,.015,d+.136,'sine',.03,'ambience')}
  }
 }
 function impact(kind,force=1){
  if(!ctx||muted)return
  if(kind==='bank'||kind==='rider'){
   if(ctx.currentTime-lastImpact<.11)return
   lastImpact=ctx.currentTime
  }
  const k=Math.min(1,force)
  if(kind==='bank'){voice(174,72,.14,.16*k,0,'triangle');return}
  if(kind==='place'){voice(312,128,.095,.12);voice(780,360,.06,.052,.021);return}
  voice(430,190,.065,.14*k,0,'triangle')
  const f=kind==='rider'?1318:1810
  for(const [m,l] of [[1,.14],[1.54,.055],[2.31,.024]])voice(f*m,f*m*.993,kind==='rider'?.26:.12,l*k)
 }
 return {start,update,impact,toggle,setLevel,finish(){[523,659,784,1047].forEach((f,i)=>voice(f,f,.58,.076,i*.12,'triangle',.014,'music'))}}
}

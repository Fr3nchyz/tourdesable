import {circuits,straight} from './circuits.mjs'
import {smooth} from './curves.mjs'
export const FINISH=80
// The circuit being raced. Everything below describes its shape.
export let course=0,circuit=circuits[0],sections=circuit.sections
export function useCourse(id){
 course=id;circuit=circuits[id];sections=circuit.sections
}
export const section=s=>sections.filter(([d])=>s>=d).at(-1)?.[1]??sections[0][1]
export function center(s){
 const {bends}=circuit
 for(let i=1;i<bends.length;i++){
  const [a,x]=bends[i-1],[b,y]=bends[i]
  if(s<=b)return x+(y-x)*smooth((s-a)/(b-a))
 }
 return 0
}
export const rise=s=>circuit.rise(s)
export const width=s=>s>=74?straight(s):circuit.width(s)
export const trap=s=>circuit.trap?.(s)??0
export const wet=(x,s)=>circuit.wet?circuit.wet(s)*smooth((1.55-Math.abs(x-center(s)))/.5):0
export function loose(x,s){
 if(circuit.loose)return circuit.loose(x,s)
 return circuit.trap?trap(s)*smooth((x-center(s)-width(s)+1.05)/.8):0
}
export function wall(x,s){
 if(x<=center(s))return circuit.leftWall??.64
 return 1.15*(1-trap(s))+(circuit.rightWall?.(s)??0)
}
export const bunker=(x,s)=>circuit.bunker?.(x,s,width(s))??0
export const ramp=(x,s)=>circuit.ramp?.(x,s)??0
export function createRace(players){
 return {round:1,index:0,final:false,ended:false,players:players.map((p,i)=>({...p,x:(i-(players.length-1)/2)*.84,s:0,skip:false,shots:0}))}
}
export const score=p=>Math.round(p.s*100)
export const ranks=r=>[...r.players].sort((a,b)=>score(b)-score(a))
export function settle(r,x,s,choice='land'){
 const p=r.players[r.index]
 p.shots++
 if(choice==='edge'){
  s=Math.max(0,s)
  let edge=()=>center(s)+(x<center(s)?-1:1)*(circuit.edge?.(s)??width(s)-.34)
  // Back up along the bank if a rider already occupies the recovery point.
  while(s>0&&r.players.some(q=>q!==p&&Math.hypot(q.x-edge(),q.s-s)<.68))s=Math.max(0,s-.1)
  x=edge();p.skip=true
 }
 if(choice!=='return'){p.x=x;p.s=s}
 if(p.s>=FINISH)r.final=true
}
export function advance(r){
 const skipped=[]
 do{
  if(++r.index===r.players.length){
   if(r.final){r.ended=true;return skipped}
   r.index=0;r.round++
  }
  const p=r.players[r.index]
  if(!p.skip)return skipped
  p.skip=false;skipped.push(p.name)
 }while(true)
}

import {gravel} from './chantier.mjs'
const worksBends=[[0,0],[7,1.8],[14,0],[26,0],[35,-3],[41,-3],[50,0],[65,0],[72,4],[80,0]]
export const FINISH=80
const coastSections=[[0,'Le départ'],[9,'Le château'],[18,'Les virages'],[34,'La montée'],[48,'La descente'],[59,'Les dunes'],[70,'Le sprint'],[80,'Arrivée']]
export const section=s=>sections.filter(([d])=>s>=d).at(-1)?.[1]??sections[0][1]
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const coastBends=[[0,0],[4,-1.16],[13,5],[17,5],[27,-2],[37,3],[46,-2],[54,-2],[62,3],[71,-1],[80,0]]
const duneBends=[[0,0],[11,1],[24,-2],[36,1],[43,6],[55,-5],[64,-2],[73,1],[80,0]]
const plageBends=[[0,0],[9,-2],[18,0],[34,0],[45,4],[55,-3.6],[65,2],[74,0],[80,0]]
const portBends=[[0,0],[12,2],[27,2],[37,-4],[51,-4],[62,3],[71,2],[80,0]]
const fortBends=[[0,0],[12,-3],[20,-3],[32,4],[40,4],[52,-4],[60,-4],[72,1],[80,0]]
export const towers=[[15,-1],[20,1],[34,1],[39,-1],[55,1],[60,-1],[70,1]]
export let course=0,sections=coastSections
export function useCourse(id){
 course=id
 if(id===5){sections=[[0,'Le chantier'],[12,'La pelle'],[29,'Le tunnel'],[47,'Le grand saut'],[66,'Le lacet'],[80,'Arrivée']];return}
 sections=[coastSections,[[0,'Les trois bosses'],[14,'Le creux'],[24,'Le col'],[37,'Le grand virage'],[57,'La cuvette'],[70,'Le sprint'],[80,'Arrivée']],[[0,'Les parasols'],[12,'Le seau rouge'],[35,'Le chenal'],[44,'La coquille'],[60,'Les moulins'],[72,'Le sprint'],[80,'Arrivée']],[[0,'Les quais'],[10,'Le chenal'],[29,'Le phare'],[42,'La marée'],[60,'Les bouées'],[80,'Arrivée']],[[0,'Les remparts'],[12,'La tour'],[28,'Le lacet'],[47,'La citadelle'],[64,'La descente'],[80,'Arrivée']]][id]
}
export function center(s){
 const bends=course===5?worksBends:course===3?portBends:course===4?fortBends:course===1?duneBends:course===2?plageBends:coastBends
 for(let i=1;i<bends.length;i++){
  const [a,x]=bends[i-1],[b,y]=bends[i]
  if(s<=b)return x+(y-x)*smooth((s-a)/(b-a))
 }
 return 0
}
const coastRise=s=>.42*smooth(s/5)+1.15*smooth((s-5)/8)-1.18*smooth((s-13.3)/10)+.23*smooth((s-24)/8)+2.6*smooth((s-32)/15)-3.05*smooth((s-48)/9)
const coastWidth=s=>2.58+.21*Math.cos(s*.7)-.6*smooth((s-8)/4)+.57*smooth((s-15)/5)+.85*smooth((s-67)/8)
const hump=(s,a,b,c)=>smooth((s-a)/(b-a))-smooth((s-b)/(c-b))
export function rise(s){
 if(course===5)return .58*hump(s,0,7,14)+1.05*hump(s,24,31,36)+.84*hump(s,41,46,52)+.17*smooth((s-67)/10)
 if(course===3)return .65*hump(s,0,10,23)+.85*hump(s,27,38,50)+.17*smooth((s-68)/10)
 if(course===4)return 1.2*smooth(s/12)+1.15*smooth((s-20)/12)+1.25*smooth((s-40)/12)-3.43*smooth((s-62)/13)
 if(course===0)return coastRise(s)
 if(course===1)return .78*hump(s,0,4,8)+1.2*hump(s,8,12,16)+1.58*hump(s,16,20,24)+2.14*hump(s,24,37,57)+.95*hump(s,57,63,69)+.17*smooth((s-69)/9)
 return .75*hump(s,0,7,16)+1.6*hump(s,31,41,55)+.74*hump(s,56,63,72)+.17*smooth((s-72)/6)
}
export function width(s){
 if(course===5&&s<74)return 3.36-1.36*hump(s,26,38,50)-.46*hump(s,62,69,74)
 if(s>=74)return coastWidth(s)
 if(course===0)return coastWidth(s)-.28*hump(s,18,27,37)-.24*hump(s,45,55,63)
 if(course===3)return 3.4-1.17*hump(s,8,20,28)-1.17*hump(s,36,46,54)
 if(course===4)return 3.1-.38*hump(s,4,16,24)-.34*hump(s,26,38,49)-.38*hump(s,49,58,72)+.45*hump(s,23,27,33)+.45*hump(s,40,46,52)
 if(course===1)return 2.85-1.03*hump(s,9,18,24)+.92*hump(s,31,41,56)-.96*hump(s,54,61,67)+.63*smooth((s-65)/9)
 return 2.8+1.47*hump(s,13,24,35)-.13*hump(s,39,45,52)+.68*smooth((s-64)/10)
}
export function trap(s){return course===1?Math.max(hump(s,10,14,18),hump(s,54,59,65)):0}
export function wet(x,s){
 if(course!==3)return 0
 return Math.max(hump(s,10,14,29),hump(s,38,42,54),hump(s,63,66,73))*smooth((1.55-Math.abs(x-center(s)))/.5)
}
export function loose(x,s){
 if(course===5)return gravel(x,s)
 if(course===2&&s>19&&s<31&&x>.22){
  const edge=Math.abs(x-1.49)
  return smooth((x-.22)/.25)*smooth((edge-.28)/.16)*smooth((s-19)/2)*smooth((31-s)/2)
 }
 return trap(s)*smooth((x-center(s)-width(s)+1.05)/.8)}
export function wall(x,s){
 if(x<=center(s))return course===2?.88:.64
 return 1.15*(1-trap(s))+(course===1?hump(s,35,43,52):0)
}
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
  let edge=()=>center(s)+(x<center(s)?-1:1)*(course===0&&s>11.5&&s<14.5?.98:width(s)-.34)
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

// Keep the gold lane level, then round the lip down into loose sand.
export function bunker(x,s){
 if(course!==2)return 0
 const edge=Math.abs(x-1.49)
 return .21*smooth((edge-.29)/.58)*smooth((x-.22)/.5)*smooth((s-19)/2)*smooth((31-s)/2)*smooth((width(s)-x)/.8)
}

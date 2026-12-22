export const FINISH=80
export const sections=[[0,'Le départ'],[9,'Le château'],[18,'Les virages'],[34,'La montée'],[48,'La descente'],[59,'Les dunes'],[70,'Le sprint'],[80,'Arrivée']]
export const section=s=>sections.filter(([d])=>s>=d).at(-1)?.[1]??sections[0][1]
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
const bends=[[0,0],[4,-1.16],[13,5],[17,5],[27,-2],[37,3],[46,-2],[54,-2],[62,3],[71,-1],[80,0]]
export function center(s){
 for(let i=1;i<bends.length;i++){
  const [a,x]=bends[i-1],[b,y]=bends[i]
  if(s<=b)return x+(y-x)*smooth((s-a)/(b-a))
 }
 return 0
}
export const rise=s=>.42*smooth(s/5)+1.15*smooth((s-5)/8)-.95*smooth((s-13.3)/10)+2.6*smooth((s-32)/15)-3.05*smooth((s-48)/9)
export const width=s=>2.58+.21*Math.cos(s*.7)-.6*smooth((s-8)/4)+.57*smooth((s-15)/5)+.85*smooth((s-67)/8)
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
  let edge=()=>center(s)+(x<center(s)?-1:1)*(s>11.5&&s<14.5?.98:width(s)-.34)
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

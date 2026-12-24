export {circuits as routes} from './circuits.mjs'
import {circuits} from './circuits.mjs'
const stages=circuits.filter(c=>!c.extra).length
export function itinerary(first,count){
 if(count===1)return [first]
 return Array.from({length:count},(_,i)=>(first+i)%stages)
}
export function award(players,round,points){
 const solo=players.length===1
 for(const p of players){
  const earned=solo?round:players.filter(q=>Math.round(q.s*100)<Math.round(p.s*100)).length
  points[p.kit]=(points[p.kit]||0)+earned
 }
 return players.map(p=>({...p,total:points[p.kit]})).sort((a,b)=>b.total-a.total)
}

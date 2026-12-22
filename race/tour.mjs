export const routes=[
 {name:'Trez-Hir',hint:'Castle gate · A winding coastal sprint'},
 {name:'Les Dunes',hint:'Rolling hills · Loose sand · One sweeping bank'},
 {name:'La Plage',hint:'Bucket shortcut · Scallop bend · Pinwheels'},
 {name:'Le Port',hint:'Wet sand · Slow channels by the lighthouse'},
 {name:'Le Fort',hint:'Sand towers · Slalom to the summit'}
]
export function itinerary(first,count){
 return Array.from({length:count},(_,i)=>(first+i)%routes.length)
}
export function award(players,round,points){
 const solo=players.length===1
 for(const p of players){
  const earned=solo?round:players.filter(q=>Math.round(q.s*100)<Math.round(p.s*100)).length
  points[p.kit]=(points[p.kit]||0)+earned
 }
 return players.map(p=>({...p,total:points[p.kit]})).sort((a,b)=>b.total-a.total)
}

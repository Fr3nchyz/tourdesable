export const routes=[
 {name:'Trez-Hir',hint:'Castle gate · A winding coastal sprint'},
 {name:'Les Dunes',hint:'Rolling hills · Loose sand · One sweeping bank'},
 {name:'La Plage',hint:'Bucket shortcut · Scallop bend · Pinwheels'}
]
export function itinerary(first,count){
 return [0,1,2,1,0].slice(0,count).map(i=>(first+i)%3)
}
export function award(players,round,points){
 const solo=players.length===1
 for(const p of players){
  const earned=solo?round:players.filter(q=>Math.round(q.s*100)<Math.round(p.s*100)).length
  points[p.kit]=(points[p.kit]||0)+earned
 }
 return players.map(p=>({...p,total:points[p.kit]})).sort((a,b)=>b.total-a.total)
}

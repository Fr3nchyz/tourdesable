export const targets=[[9,12,16],[10,13,17],[11,15,20],[10,13,17],[14,19,25],[10,14,19]]
export function medal(id,n){
 return ['Gold','Silver','Bronze'][targets[id].findIndex(limit=>n<=limit)]||'Unranked'
}
export const tourKey=ids=>'tour-'+[...ids].sort().join('-')
export function records(storage){
 const cache=new Map()
 let persistent=!!storage
 function read(key){
  if(!cache.has(key)){
   try{
    const data=JSON.parse(storage?.getItem('sable.v6.'+key)??'null')
    if(data&&Number.isSafeInteger(data.score)&&data.score>0)cache.set(key,data)
   }catch{persistent=false}
  }
  return cache.get(key)
 }
 function save(key,data){
  if(read(key)?.score<=data.score)return false
  cache.set(key,data)
  try{storage?.setItem('sable.v6.'+key,JSON.stringify(data))}catch{persistent=false}
  return true
 }
 return {read,save,get persistent(){return persistent}}
}
// Each pair is a position in hundredths of a centimetre, sampled at 25 Hz.
export function ghostPoint(paths,round,ticks){
 const path=paths?.[Math.min(round,paths.length)-1]
 if(!Array.isArray(path)||path.length<2)return null
 const t=round>paths.length?path.length: ticks/6
 const i=Math.min(Math.floor(t)*2,path.length-2),f=t%1
 const at=j=>(path[j]+((path[j+2]??path[j])-path[j])*f)/100
 return [at(i),at(i+1)]
}

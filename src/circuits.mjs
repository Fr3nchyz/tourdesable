import {smooth,hump} from './curves.mjs'
import {gateway,towerContact,bucketContact} from './obstacles.mjs'
import {ramp,gravel,takeoff} from './chantier.mjs'

// Every circuit is 80 cm long and shares the same finishing straight from 74 cm.
export const straight=s=>2.58+.21*Math.cos(s*.7)-.6*smooth((s-8)/4)+.57*smooth((s-15)/5)+.85*smooth((s-67)/8)

/* One entry per circuit, in the order that records are stored. Only append.
 Required
  name, hint      menu text
  profile         menu sketch, as SVG points
  medals          most strokes for gold, silver and bronze
  sections        [start, name] of each stretch
  bends           [distance, sideways position] of the centre line
  rise(s)         height of the floor
  width(s)        half-width of the floor, before 74 cm
 Optional
  extra           belongs to Les Fantaisies, outside the Grand Prix
  tip             advice shown while choosing riders
  props           which decorations scene.js builds
  castle, shells  use the Trez-Hir castle, or the seashells and umbrella
  noSign          distances of sections without a signpost
  leftWall, rightWall(s)   left bank height, and extra height on the right bank
  trap(s)         loose sand replacing the right bank
  loose(x,s), looseDrag    loose sand elsewhere, and how much it slows a marble
  wet(s)          strength of the wet channel along the centre
  bunker(x,s,w)   depth dug out of the floor
  tint            'orange', 'mottled' or 'pale' colour for loose sand, needed for wet sand too
  surface(x,s)    [resistance, drag per speed] where the floor is not plain sand
  contact         fixed obstacle, see obstacles.mjs
  edge(s)         recovery distance from the centre, where the bank is no use
  crabs           where crabs walk: distance, start, direction and pace
  ramp, takeoff   height of a launch ramp, and the launch itself */
export const circuits=[
 {
  name:'Trez-Hir',hint:'Castle gate · A winding coastal sprint',
  profile:'0,22 16,13 28,19 44,15 58,4 73,22 91,22',medals:[9,12,16],
  sections:[[0,'Le départ'],[9,'Le château'],[18,'Les virages'],[34,'La montée'],[48,'La descente'],[59,'Les dunes'],[70,'Le sprint'],[80,'Arrivée']],
  bends:[[0,0],[4,-1.16],[13,5],[17,5],[27,-2],[37,3],[46,-2],[54,-2],[62,3],[71,-1],[80,0]],
  rise:s=>.42*smooth(s/5)+1.15*smooth((s-5)/8)-1.18*smooth((s-13.3)/10)+.23*smooth((s-24)/8)+2.6*smooth((s-32)/15)-3.05*smooth((s-48)/9),
  width:s=>straight(s)-.28*hump(s,18,27,37)-.24*hump(s,45,55,63),
  castle:true,shells:true,contact:gateway(13),
  surface:(x,s)=>s>13&&s<24?[.22,.53]:null,
  edge:s=>s>11.5&&s<14.5?.98:null
 },
 {
  name:'Les Dunes',hint:'Rolling hills · Loose sand · One sweeping bank',
  profile:'0,22 7,15 13,22 21,12 28,22 40,8 47,22 57,3 72,21 81,14 91,22',medals:[10,13,17],
  sections:[[0,'Les trois bosses'],[14,'Le creux'],[24,'Le col'],[37,'Le grand virage'],[57,'La cuvette'],[70,'Le sprint'],[80,'Arrivée']],
  bends:[[0,0],[11,1],[24,-2],[36,1],[43,6],[55,-5],[64,-2],[73,1],[80,0]],
  rise:s=>.78*hump(s,0,4,8)+1.2*hump(s,8,12,16)+1.58*hump(s,16,20,24)+2.14*hump(s,24,37,57)+.95*hump(s,57,63,69)+.17*smooth((s-69)/9),
  width:s=>2.85-1.03*hump(s,9,18,24)+.92*hump(s,31,41,56)-.96*hump(s,54,61,67)+.63*smooth((s-65)/9),
  props:'dunes',noSign:[14,57],tint:'pale',
  trap:s=>Math.max(hump(s,10,14,18),hump(s,54,59,65)),
  rightWall:s=>hump(s,35,43,52)
 },
 {
  name:'La Plage',hint:'Bucket shortcut · Scallop bend · Pinwheels',
  profile:'0,22 9,13 21,22 34,22 46,8 60,22 71,16 91,22',medals:[11,15,20],
  sections:[[0,'Les parasols'],[12,'Le seau rouge'],[35,'Le chenal'],[44,'La coquille'],[60,'Les moulins'],[72,'Le sprint'],[80,'Arrivée']],
  bends:[[0,0],[9,-2],[18,0],[34,0],[45,4],[55,-3.6],[65,2],[74,0],[80,0]],
  rise:s=>.75*hump(s,0,7,16)+1.6*hump(s,31,41,55)+.74*hump(s,56,63,72)+.17*smooth((s-72)/6),
  width:s=>2.8+1.47*hump(s,13,24,35)-.13*hump(s,39,45,52)+.68*smooth((s-64)/10),
  props:'toys',shells:true,tint:'mottled',leftWall:.88,contact:bucketContact,looseDrag:9,
  loose(x,s){
   const edge=Math.abs(x-1.49)
   return smooth((x-.22)/.25)*smooth((edge-.28)/.16)*smooth((s-19)/2)*smooth((31-s)/2)
  },
  // Keep the gold lane level, then round the lip down into loose sand.
  bunker(x,s,w){
   const edge=Math.abs(x-1.49)
   return .21*smooth((edge-.29)/.58)*smooth((x-.22)/.5)*smooth((s-19)/2)*smooth((31-s)/2)*smooth((w-x)/.8)
  },
  surface:(x,s)=>s>20&&s<30&&Math.abs(x-1.49)<.28?[.28,.1]:null
 },
 {
  name:'Le Port',hint:'Wet sand · Slow channels by the lighthouse',
  profile:'0,22 11,16 26,22 43,14 56,22 91,21',medals:[10,13,17],
  sections:[[0,'Les quais'],[10,'Le chenal'],[29,'Le phare'],[42,'La marée'],[60,'Les bouées'],[80,'Arrivée']],
  bends:[[0,0],[12,2],[27,2],[37,-4],[51,-4],[62,3],[71,2],[80,0]],
  rise:s=>.65*hump(s,0,10,23)+.85*hump(s,27,38,50)+.17*smooth((s-68)/10),
  width:s=>3.4-1.17*hump(s,8,20,28)-1.17*hump(s,36,46,54),
  props:'harbour',tint:'orange',
  wet:s=>Math.max(hump(s,10,14,29),hump(s,38,42,54),hump(s,63,66,73))
 },
 {
  name:'Le Fort',hint:'Sand towers · Slalom to the summit',
  profile:'0,22 14,15 23,15 36,9 46,9 59,2 69,2 87,22 91,22',medals:[14,19,25],
  sections:[[0,'Les remparts'],[12,'La tour'],[28,'Le lacet'],[47,'La citadelle'],[64,'La descente'],[80,'Arrivée']],
  bends:[[0,0],[12,-3],[20,-3],[32,4],[40,4],[52,-4],[60,-4],[72,1],[80,0]],
  rise:s=>1.2*smooth(s/12)+1.15*smooth((s-20)/12)+1.25*smooth((s-40)/12)-3.43*smooth((s-62)/13),
  width:s=>3.1-.38*hump(s,4,16,24)-.34*hump(s,26,38,49)-.38*hump(s,49,58,72)+.45*hump(s,23,27,33)+.45*hump(s,40,46,52),
  props:'fortress',contact:towerContact
 },
 {
  name:'Le Chantier',hint:'Shovel jumps · Bucket tunnel · Loose sand',extra:true,
  tip:'Flick straight up a shovel to fly over the orange sand, or follow the clear lane beside it.',
  profile:'0,22 16,22 20,10 21,22 35,16 44,22 60,22 64,7 65,22 91,22',medals:[10,14,19],
  sections:[[0,'Le chantier'],[12,'La pelle'],[29,'Le tunnel'],[47,'Le grand saut'],[66,'Le lacet'],[80,'Arrivée']],
  bends:[[0,0],[7,1.8],[14,0],[26,0],[35,-3],[41,-3],[50,0],[65,0],[72,4],[80,0]],
  rise:s=>.58*hump(s,0,7,14)+1.05*hump(s,24,31,36)+.84*hump(s,41,46,52)+.17*smooth((s-67)/10),
  width:s=>3.36-1.36*hump(s,26,38,50)-.46*hump(s,62,69,74),
  props:'worksite',tint:'orange',loose:gravel,ramp,takeoff,contact:gateway(38),
  surface:(x,s)=>ramp(x,s)>.02?[.6,.1]:null
  },
 {
  name:'Les Crabes',hint:'Walking crabs · Rock pools · Good timing',extra:true,
  tip:'The crabs keep walking while you aim. Stop before a crossing, wait for a gap, then flick.',
  profile:'0,22 7,14 14,22 23,22 31,11 38,22 46,22 55,8 63,22 70,22 76,16 82,21 91,22',medals:[10,14,19],
  sections:[[0,'La marée basse'],[12,'Le premier crabe'],[31,'Le rendez-vous'],[53,'La sarabande'],[68,'Le sprint'],[80,'Arrivée']],
  bends:[[0,0],[8,-1.6],[14,0],[20,0],[29,3.5],[34,3],[40,3],[49,-3],[55,-2],[62,-2],[71,2],[80,0]],
  rise:s=>.6*hump(s,0,6,12)+.9*hump(s,20,27,33)+1.1*hump(s,40,48,55)+.5*hump(s,62,67,72)+.17*smooth((s-71)/7),
  width:s=>3.4-.5*hump(s,20,28,34)-.7*hump(s,41,48,55)-.35*hump(s,62,67,73),
  props:'rockpools',tint:'orange',wet:s=>hump(s,29,32,35),
  crabs:[
   {s:17,from:-2,dir:1,speed:1.15},
   {s:36.2,from:-2.4,dir:1,speed:1.3},{s:38,from:2.4,dir:-1,speed:1.3},
   {s:57.4,from:.4,dir:1,speed:1.65},{s:59.3,from:-1.2,dir:-1,speed:1.65}
  ]
 }
]

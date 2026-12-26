// How the movement works: one live Nocturne, opened up, with the camera on the part the text is about.
Object.assign(POSES,{
 whole:{az:-.4,el:-.3,roll:0,width:2.5,grow:0,x:0,y:0,loop:0,bare:1},
 rotor:{az:-2.8,el:-.12,roll:.12,width:2.7,grow:0,x:0,y:0,loop:0,bare:1},
 spring:{az:-.2,el:-.34,roll:0,width:1.2,grow:0,x:.29,y:-.2,loop:0,bare:1},
 wheels:{az:.12,el:-.3,roll:0,width:1.35,grow:0,x:-.17,y:.1,loop:0,bare:1},
 gate:{az:.1,el:-.34,roll:0,width:.86,grow:0,x:-.36,y:.42,loop:0,bare:1},
 heart:{az:-.14,el:-.3,roll:0,width:.8,grow:0,x:0,y:.4,loop:0,bare:1},
 hands:{az:-.12,el:.06,roll:0,width:2.9,grow:2,x:0,y:0,loop:1,bare:0}
});
const blocks=$$('.beside [data-view]');
let speed=1,run=0,hands=wallClock(),then=performance.now(),bare=0;
const table=turntable($('.beside .viewer'),0,0,{
 entry:0,
 scroll(){const b=blocks.find(x=>x.dataset.on==='1');if(!b)return 0;const r=b.getBoundingClientRect(),x=clamp((innerHeight*.6-r.top)/Math.max(1,r.height));return(b.dataset.view==='rotor'?-.9:-.6)*(x-.5)},
 live(l,now){
  const dt=Math.min(.1,(now-then)/1000);then=now;run+=dt*Math.min(speed,1);hands+=dt*speed;
  if(speed===1)hands+=(wallClock()-hands)*.06;
  // without the slow motion the hands keep the visitor's time
  Object.assign(l,{...beat(hands,run),rotor:l.rotor})
 },
 // without WebGL: the rendered movement for everything inside, the whole watch for the two outer views
 photo:v=>v==='rotor'?'back0.webp':v==='hands'?'v00.webp':'movement.webp',
 // the dial, the hands and the strap leave when the text goes inside
 scene(){const goal=/rotor|hands/.test(table.view)?0:1;bare+=(goal-bare)*(reduce.matches?1:.07);if(Math.abs(goal-bare)<.002)bare=goal;else table.wake(60);return{d:bare}}
});
function look(){
 const line=innerWidth<=800?innerHeight*.74:innerHeight*.55;let best=blocks[0];
 for(const b of blocks)if(b.getBoundingClientRect().top<line)best=b;
 if(best.dataset.on==='1')return;
 blocks.forEach(b=>b.dataset.on=b===best?'1':'0');table.show(best.dataset.view)
}
addEventListener('scroll',look,{passive:true});addEventListener('resize',look);look();
$$('.speed button').forEach(b=>b.onclick=()=>{speed=+b.dataset.speed;$$('.speed button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});

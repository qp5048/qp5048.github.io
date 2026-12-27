// How the movement works: one live Nocturne, opened up, at the top. The parts below it are pictures.
POSES.whole={az:-.4,el:-.3,roll:0,width:2.9,grow:0,x:0,y:0,loop:0,bare:1};
let speed=1,run=0,hands=wallClock(),then=performance.now();
turntable($('.viewer'),0,0,{
 view:'whole',
 live(l,now){const dt=Math.min(.1,(now-then)/1000);then=now;run+=dt*Math.min(speed,1);hands+=dt*speed;Object.assign(l,{...beat(hands,run),rotor:l.rotor})},
 // without WebGL: the rendered movement
 photo:()=>'movement.webp',
 scene:()=>({d:1})
});
$$('.speed button').forEach(b=>b.onclick=()=>{speed=+b.dataset.speed;$$('.speed button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});

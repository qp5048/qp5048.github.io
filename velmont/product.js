// One page for each watch: watch.html?w=apex. The watch stays on screen and turns to whatever the text is about.
const query=new URLSearchParams(location.search),id=Math.max(0,models.findIndex(m=>m.id===query.get('w'))),watch=models[id];
let band=/^[0-2]$/.test(query.get('strap'))?+query.get('strap'):0,words='';
document.title=`${watch.name}, ${watch.kind.toLowerCase()}, ${coin(watch.price)} | Velmont`;
$('meta[name=description]').content=watch.desc;

const serial=['0418','1127','0263','2045','0716','1539'][id];
$('#buy').innerHTML=`<h1>${watch.name}</h1><p class="what">${watch.kind}, ${watch.size}</p><p class="about">${watch.desc}</p>
 <strong class="price">${coin(watch.price)}</strong>
 <div class="strapName">Strap: <span>${watch.straps[band]}</span></div><div class="swatches">${swatches(watch,band)}</div>
 <div class="actions"><button class="btn solid" data-add><svg><use href="#bag"/></svg>Add to bag</button><a class="btn" href="#engraving">Add an engraving</a></div>
 <p class="aside">Fits a wrist of ${watch.wrist} cm. Free insured delivery, 30 days to return it.</p>`;
$('#specs dl').innerHTML=[['Case',watch.size+', '+watch.metal.toLowerCase()],['Height',watch.height],['Movement',watch.drive],['Runs without winding',watch.reserve],['Dial',watch.dial],['Crystal','Sapphire'],['Water',watch.water],['Strap width',watch.lug],['Fits a wrist of',watch.wrist+' cm'],['In the box','Watch, spare strap pin, strap tool, warranty card']].map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');

// ---------- What each watch can do, to try on the live model ----------
let live=()=>{},ready=()=>{};
const ease=(from,rate=.12)=>{let v=from,t=0;return goal=>{const now=performance.now(),k=follow(now-(t||now),rate);t=now;return v+=(goal-v)*k}};
const clockText=s=>{const m=Math.floor(((s%86400)+86400)%86400/60);return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const range=(label,max,value=0,step=1)=>`<label class="slide"><span>${label}<output></output></span><input type="range" min="0" max="${max}" step="${step}" value="${value}"></label>`;
const demos={
 nocturne:{view:'open',title:'Watch it beat',text:'The wheel at six o’clock swings five times a second, too fast to follow. Slow it down and you can count the swings.',
  html:'<div class="keys"><button class="btn" aria-pressed="false">Slow motion</button></div>',
  start(box){let slow=false,run=0,t=performance.now();const b=box.querySelector('button');
   b.onclick=()=>{slow=!slow;b.setAttribute('aria-pressed',String(slow))};
   live=(l,now)=>{run+=(now-t)/1000*(slow?.09:1);t=now;l.swing=1.9*Math.sin(run*5*Math.PI)}}},
 apex:{view:'dial',title:'Time something',text:'The long hand counts seconds. The counter on the right adds up minutes to thirty, the one below adds up hours. The counter on the left is the watch itself, still running.',
  html:'<div class="keys"><button class="btn solid" data-go>Start</button><button class="btn" data-zero>Reset</button><output class="readout">0:00.0</output></div>',
  start(box){let since=0,kept=0,back=null;const go=box.querySelector('[data-go]'),out=box.querySelector('output');
   const total=()=>kept+(since?performance.now()-since:0);
   go.onclick=()=>{if(since){kept=total();since=0}else{since=performance.now();back=null}go.textContent=since?'Stop':'Start'};
   box.querySelector('[data-zero]').onclick=()=>{back={from:total()/1000,t:performance.now()};kept=0;since=0;go.textContent='Start'};
   live=(l,now)=>{let s=total()/1000;const ms=Math.floor(s*10);out.textContent=Math.floor(ms/600)+':'+String(Math.floor(ms/10)%60).padStart(2,'0')+'.'+ms%10;
    if(back){const x=clamp((now-back.t)/260);s=(back.from%60)*(1-x);l.chrono=s/60*2*Math.PI;l.chronoMinute=back.from/1800*2*Math.PI*(1-x);l.chronoHour=back.from/43200*2*Math.PI*(1-x);if(x===1)back=null;return}
    s=Math.floor(s*5)/5;l.chrono=s/60*2*Math.PI;l.chronoMinute=s/1800*2*Math.PI;l.chronoHour=s/43200*2*Math.PI}}},
 portico:{view:'dial',title:'Set the time',text:'You wind the Portico by hand, twenty turns of the crown every morning. Pull the crown out one step and the same turns move the hands.',
  html:range('Turn the crown',1440,0),
  start(box){const input=box.querySelector('input'),out=box.querySelector('output'),to=ease(0,.16);
   live=l=>{const add=to(+input.value*60);out.textContent=clockText(wallClock()+add);l.hour+=add/43200*2*Math.PI;l.minute+=add/3600*2*Math.PI}}},
 mariner:{view:'dial',title:'Time a dive',text:'Before you go under, turn the bezel until its triangle meets the minute hand. From then on the minute hand shows the minutes you have been down.',
  html:range('Minutes under water',59,0),
  start(box){const input=box.querySelector('input'),out=box.querySelector('output'),to=ease(0,.14),zero=wallClock()/3600*2*Math.PI%(2*Math.PI),turn=ease(0,.045);
   live=l=>{const add=to(+input.value);out.textContent=input.value+' min';l.bezel=turn(zero);l.minute=zero+add/60*2*Math.PI;l.hour+=add/720*2*Math.PI}}},
 selene:{view:'moon',title:'The moon tonight',text:'The disc at six follows the real moon through its 29½ days. It is set to tonight. Move ahead and it waxes and wanes.',
  html:range('Days ahead',30,0),
  start(box){const input=box.querySelector('input'),out=box.querySelector('output'),say=document.createElement('p');say.className='aside';say.setAttribute('aria-live','polite');box.append(say);
   const month=29.530588853,age=add=>(((Date.now()/864e5+add-10962.7597)%month)+month)%month;let shown=null;
   ready=d=>{shown=null;d.paintDial(moonDial(d.face,age(+input.value)/month))};
   const show=()=>{const add=+input.value,p=age(add)/month,lit=Math.round((1-Math.cos(p*2*Math.PI))*50);
    out.textContent=new Date(Date.now()+add*864e5).toLocaleDateString('en-GB',{day:'numeric',month:'long'});
    say.textContent=(lit<3?'New moon':lit>97?'Full moon':(p<.5?'Waxing ':'Waning ')+(Math.abs(lit-50)<6?'half moon':lit<50?'crescent':'gibbous moon'))+`, ${lit}% lit.`;
    if(shown!==add&&table.draw){shown=add;table.draw.paintDial(moonDial(table.draw.face,p));table.wake()}};
   input.oninput=show;setTimeout(show)}},
 meridian:{view:'dial',title:'Set it to a city',text:'Pilots keep a second watch on the time at their destination. Pick a city and the hands go there. The small inner numbers count on from 13 to 24.',
  html:'<div class="keys cities">'+[['Your time',''],['London','Europe/London'],['New York','America/New_York'],['Dubai','Asia/Dubai'],['Tokyo','Asia/Tokyo'],['Sydney','Australia/Sydney']].map(([n,z],i)=>`<button class="btn" data-zone="${z}" aria-pressed="${!i}">${n}</button>`).join('')+'</div><p class="aside" aria-live="polite"></p>',
  start(box){let zone='';const say=box.querySelector('.aside'),to=ease(0,.07);
   const tell=()=>{const on=box.querySelector('[aria-pressed=true]');say.textContent=`${zone?on.textContent:'Where you are'}: ${clockText(wallClock(zone))}`};
   box.querySelectorAll('button').forEach(b=>b.onclick=()=>{zone=b.dataset.zone;box.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));tell()});tell();
   live=l=>{let gap=zone?Math.round((wallClock(zone)-wallClock())/900)*900:0;if(gap>43200)gap-=86400;if(gap<-43200)gap+=86400;const add=to(gap);l.hour+=add/43200*2*Math.PI;l.minute+=add/3600*2*Math.PI}}}
};
// the dial of the Selene with the moon as it stands: part 0 is new, .5 is full
function moonDial(face,part){
 const n=face.width,c=document.createElement('canvas');c.width=c.height=n;
 const g=c.getContext('2d'),x=n/2,y=n/2*1.343,r=n/2*.142;g.drawImage(face,0,0);
 g.fillStyle='#000';g.beginPath();g.arc(x,y,n/2*.2,0,7);g.fill();
 g.fillStyle='#fff';for(let i=0;i<11;i++){const a=i*2.4,q=n/2*(.168+.02*(i%3));g.beginPath();g.arc(x+q*Math.cos(a),y+q*Math.sin(a),n/900,0,7);g.fill()}
 // the lit side: half a disc, closed by the ellipse of the shadow's edge
 const k=Math.cos(part*2*Math.PI),right=part<.5;
 g.beginPath();g.arc(x,y,r,-Math.PI/2,Math.PI/2,!right);g.ellipse(x,y,Math.abs(k)*r,r,0,Math.PI/2,-Math.PI/2,right?k>0:k<0);g.fill();
 g.strokeStyle='#666';g.lineWidth=n/700;g.beginPath();g.arc(x,y,r,0,7);g.stroke();
 return c
}
const demo=demos[watch.id];
$('#try').dataset.view=demo.view;
$('#try').innerHTML=`<h2>${demo.title}</h2><p>${demo.text}</p><div class="control">${demo.html}</div>`+(id===0?'<p class="more"><a href="movement.html">See how the whole movement works</a></p>':'');

// ---------- The live watch ----------
const text=$('.beside .text'),blocks=$$('.beside [data-view]');
const table=turntable($('.beside .viewer'),id,band,{
 // while one block of text goes by, the watch turns a little with it
 scroll(){const b=blocks.find(x=>x.dataset.on==='1');if(!b)return 0;const r=b.getBoundingClientRect(),x=clamp((innerHeight*.6-r.top)/Math.max(1,r.height),0,1);return(b.dataset.view==='side'?-1.5:-.5)*(x-(b.dataset.view==='side'?.35:.5))},
 live:(l,now)=>live(l,now),
 ready:d=>{ready(d);engrave()}
});
demo.start($('#try .control'));
// the block nearest to the middle of the free part of the screen decides what the watch shows
function look(){
 const line=innerWidth<=800?innerHeight*.74:innerHeight*.5;let best=blocks[0];
 for(const b of blocks)if(b.getBoundingClientRect().top<line)best=b;
 if(best.dataset.on==='1')return;
 blocks.forEach(b=>b.dataset.on=b===best?'1':'0');table.show(best.dataset.view)
}
addEventListener('scroll',look,{passive:true});addEventListener('resize',look);look();

text.addEventListener('click',e=>{
 const s=e.target.closest('[data-strap]');
 if(s){band=+s.dataset.strap;table.strap(band);$$('.beside [data-strap]').forEach(x=>x.setAttribute('aria-pressed',String(x===s)));$('.beside .strapName span').textContent=watch.straps[band]}
 if(e.target.closest('[data-add]'))addToBag(id,band,words)
});

// ---------- Engraving: the words appear on the caseback while you type ----------
const plate=document.createElement('canvas');plate.width=plate.height=1024;
function ringText(g,s,size,middle,r,gap,flip,font){
 // letters along a circle; middle is the angle of the middle of the line, clockwise from the top
 g.font=`${size}px ${font}`;g.textAlign='center';g.textBaseline='middle';
 const w=[...s].map(c=>g.measureText(c).width+gap),all=w.reduce((a,b)=>a+b,0);let at=-all/2;
 [...s].forEach((c,i)=>{const a=(at+w[i]/2)/r*(flip?-1:1)+middle;g.save();g.translate(512+r*Math.sin(a),512-r*Math.cos(a));g.rotate(a+(flip?Math.PI:0));g.fillText(c,0,0);g.restore();at+=w[i]})
}
function engrave(){
 if(!table.draw)return;
 const g=plate.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);
 if(id===2){ // the Portico has a plain rectangular back: lines instead of a ring
  g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  g.font='26px Manrope';g.fillText('VELMONT · PORTICO · N° '+serial,512,200);
  g.font=`600 ${words.length>14?44:60}px Cormorant`;g.fillText(words||'',512,790,560)
 }else if(!words){g.drawImage(table.draw.back,0,0,1024,1024)}
 else{
  g.strokeStyle=g.fillStyle='#fff';g.lineWidth=2;for(const r of [.724,.836]){g.beginPath();g.arc(512,512,r*512,0,7);g.stroke()}
  ringText(g,`VELMONT · ${watch.name.toUpperCase()} · N° ${serial}`,25,0,.778*512,7,false,'Manrope');
  ringText(g,words,46,Math.PI,.782*512,3,true,'Cormorant')
 }
 table.draw.engrave(plate);table.wake()
}
const field=$('#words');
field.oninput=()=>{words=field.value.replace(/\s+/g,' ').trim().slice(0,24);$('#left').textContent=24-field.value.length+' characters left';engrave()};
document.fonts?.load('600 46px Cormorant').then(engrave);
shelf($('.items'),models.map((m,i)=>i).filter(i=>i!==id).slice(0,innerWidth<=800?4:3));

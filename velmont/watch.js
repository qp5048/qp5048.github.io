const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)},reduce=matchMedia('(prefers-reduced-motion: reduce)');
// share of the remaining distance covered per 60 Hz frame, corrected for the real frame time
const follow=(dt,rate=.2)=>1-Math.pow(1-rate,Math.min(dt,64)/16.7);
const inside=$('#inside'),stage=$('#stage'),display=$('#display'),canvas=$('#watch'),poster=$('#poster');
const storyTop=()=>inside?inside.getBoundingClientRect().top+scrollY:Infinity,storyRun=()=>inside?Math.max(1,inside.offsetHeight-stage.offsetHeight):0;

if(inside){
// ---------- The scroll story: the Nocturne opens, shows its movement and closes again ----------
const OVER=1.7,LAST=3.3; // the canvas is larger than its box, so a turning watch is never cropped
const parts=[
 ['Sapphire crystal','Resists everyday scratches',.152,.336,1],
 ['Bezel','Holds the crystal',.232,.304,0],
 ['Hands','Readable at an angle',.319,.413,1],
 ['Dial','Open at six',.409,.406,0],
 ['Movement','Self-winding',.551,.58,1],
 ['Case','41 mm, yellow gold',.659,.47,0],
 ['Caseback','Engraved',.775,.674,1]];
$('#annotations').innerHTML=parts.map(([name,use,y,,right])=>`<div class="note ${right?'right':''}" style="bottom:${(1-y)*100}%"><b>${name}</b><span>${use}</span></div>`).join('');
let drawStory,storyTimer=0,storyFallback=false,storyID=0,storyLoaded=false;
const frames=new Map();
const onStage=()=>{const r=inside.getBoundingClientRect();return r.top<innerHeight*1.2&&r.bottom>-innerHeight*.2};
function fade(el,a){el.style.opacity=a;el.style.visibility=a<.002?'hidden':'visible'}
function schedule(){if(!storyID)storyID=requestAnimationFrame(render)}
function render(){
 storyID=0;if(!onStage())return;
 if(!storyLoaded){storyLoaded=true;createRenderer(canvas).then(d=>{drawStory=d}).catch(console.warn).finally(()=>{storyFallback=!drawStory;schedule()})}
 const w=stage.clientWidth,h=stage.clientHeight,side=display.offsetWidth,portrait=w<=h,narrow=w<701;
 const q=clamp(-inside.getBoundingClientRect().top/storyRun())*LAST;
 // b: parts lift apart, d: they close behind the movement, c: the dial returns
 const b=sm(.07,.96,q),d=sm(1.19,2.02,q),c=sm(2.28,3.16,q),assembly=b-d;
 const notes=sm(.72,.95,q)*(1-sm(1.17,1.36,q));
 fade($('#annotations'),notes);
 fade($('#anatomy'),1-sm(1.17,1.36,q));
 fade($('#mechanics'),sm(1.67,2,q)*(1-sm(2.32,2.67,q)));
 fade($('#craft'),sm(2.83,3.12,q));
 $('#craft').style.pointerEvents=q>3?'auto':'none';
 const az=-.36-.02*b+.15*d+.27*c,el=-.04-1.105*b+.915*d+.32*c,roll=-.39+.635*b-.065*d-.41*c,width=4.2+2.7*b-4.24*d-.62*c;
 const zoom=portrait?Math.max(.82,side/h/.75):1;
 const artFit=portrait?Math.min(side*.7,h*(h<=700?.33:.37))/side:Math.min(.91,w*.464/side);
 const scale=1+(1/zoom-1)*assembly+(artFit-1)*d;
 const dy=mix(portrait?.54:.53,portrait?.56:.53,b)*(1-d)+d*(portrait?(h<=700?.35:.37):.53);
 const dx=portrait?0:w*(.21*d-.429*c);
 display.style.top=dy*h+'px';display.style.left=w/2+dx+'px';display.style.transform='translate(-50%,-50%) scale('+scale+')';
 $('#annotations').style.top=(portrait?56:53)+'%';$('#annotations').style.transform='translate(-50%,-50%) scale('+(1/zoom)+')';
 if(notes){
  const outer=Math.min(.455,(w*.438*zoom)/side);
  $$('.note').forEach((note,i)=>{const [,,,x,right]=parts[i];
   if(i===6&&narrow){note.style.left=(.5-outer)*100+'%';note.style.right='41%';note.classList.remove('right')}
   else{note.classList.toggle('right',Boolean(right));note.style.left=(right?x:.5-outer)*100+'%';note.style.right=(right?.5-outer:1-x)*100+'%'}})
 }
 if(drawStory){
  drawStory({az,el,roll,width,cam:9+3*assembly,assembly,b,d,c,side,strap:0,over:OVER,live:beat()});
  canvas.style.visibility='visible';poster.hidden=true;
  clearTimeout(storyTimer);if(!reduce.matches&&!document.hidden)storyTimer=setTimeout(schedule,33)
 }else if(storyFallback)storyFrame(Math.round(30*b+26*d+26*c))
}
// without WebGL the same story plays from rendered pictures
function storyFrame(n){
 const file=i=>i?'f'+i+'.webp':'v00.webp';
 const load=i=>{const src=file(i);if(!frames.has(src)){const im=new Image();im.onload=schedule;im.src=src;frames.set(src,im);if(frames.size>29)frames.delete(frames.keys().next().value)}return frames.get(src)};
 if(poster.getAttribute('src')!==file(n)){const im=load(n);if(im.complete&&im.naturalWidth)poster.src=file(n)}
 for(let i=1;i<=5;i++){if(n+i<83)load(n+i);if(n-i>0)load(n-i)}
}
canvas.onwebglcontextlost=e=>{e.preventDefault();drawStory=null;storyFallback=true;poster.hidden=false;canvas.style.visibility='hidden';schedule()};
canvas.onwebglcontextrestored=()=>createRenderer(canvas).then(d=>{drawStory=d;schedule()}).catch(console.warn);
addEventListener('scroll',schedule,{passive:true});addEventListener('resize',schedule);document.addEventListener('visibilitychange',schedule);new ResizeObserver(schedule).observe(stage);schedule()
}

// ---------- A live watch: it turns with the page and under a finger, and it runs ----------
// viewer holds an <img> (a rendered photo, there from the first moment) and a <canvas> (the live model, once it has loaded)
// opts.scroll() gives the turn that comes from the page, in radians; opts.live(state) may change what the moving parts do
const POSES={
 // loop: 1 keeps the whole strap in the picture as it turns, 0 keeps the case in the middle; bare: 1 takes the strap off
 side:{az:-.36,el:-.04,roll:-.39,width:4.2,grow:1.6,x:-.06,y:0,loop:1,bare:0},
 dial:{az:0,el:0,roll:0,width:2.75,grow:2.4,x:0,y:0,loop:1,bare:0},
 back:{az:-2.86,el:-.1,roll:.12,width:2.5,grow:0,x:0,y:0,loop:0,bare:1},
 crown:{az:-1.12,el:-.2,roll:-.18,width:3.9,grow:.4,x:0,y:0,loop:1,bare:0},
 moon:{az:-.1,el:.12,roll:0,width:1.7,grow:3,x:0,y:.2,loop:1,bare:0},
 open:{az:-.18,el:.16,roll:-.06,width:1.7,grow:3,x:0,y:.24,loop:1,bare:0}
};
function turntable(viewer,i,band=0,opts={}){
 const m=models[i],cv=viewer.querySelector('canvas'),photo=viewer.querySelector('img'),preloads=new Map();
 let view='side',pose={...POSES.side},drag=0,tilt=0,goal=0,tiltGoal=0,flick=null,grab=null,draw=null,raf=0,timer=0,last=0,request=0,alive=true,seen=true,spin=null,since=0,quality=1,slow=0,rotor=0,rotorV=0,awake=0;
 const count=i||band?24:36,frame=t=>t===0?'v'+i+band+'.webp':!i&&!band?'spin'+String(t).padStart(2,'0')+'.webp':'rot/'+i+band+'-'+t+'.webp';
 function fetchView(url){
  if(!preloads.has(url)){const im=new Image();im.src=url;preloads.set(url,im);if(preloads.size>15)preloads.delete(preloads.keys().next().value)}
  return preloads.get(url)
 }
 const fromPage=()=>opts.scroll&&!reduce.matches?opts.scroll():0;
 function wake(ms=0){awake=Math.max(awake,performance.now()+ms);if(!raf&&alive&&seen&&!document.hidden){clearTimeout(timer);raf=requestAnimationFrame(tick)}}
 function tick(now){
  raf=0;if(!alive||!seen||document.hidden)return;
  const dt=Math.min(64,now-(last||now-16.7));last=now;
  const k=follow(dt,.2),p=POSES[view],kp=reduce.matches?1:follow(dt,.085);
  for(const n in pose)pose[n]+=(p[n]-pose[n])*kp;
  drag+=(goal-drag)*(reduce.matches?1:k);tilt+=(tiltGoal-tilt)*(reduce.matches?1:k);
  let entry=0;
  if(spin){const x=clamp((now-spin.t)/spin.ms);entry=spin.by*Math.pow(1-x,3);if(x===1)spin=null}
  // at rest it sways a little, so nobody takes it for a photo
  const sway=reduce.matches||grab||!draw?0:.16*Math.sin((now-since)/1500)*sm(0,1500,now-since);
  const yaw=drag+fromPage()+entry+sway;
  viewer.setAttribute('aria-valuenow',(Math.round((drag)*180/Math.PI)%360+360)%360);
  if(draw)paintLive(now,dt,yaw);else paintPhoto(yaw);
  const moving=grab||spin||now<awake||Math.abs(goal-drag)+Math.abs(tiltGoal-tilt)>.002||Math.abs(p.az-pose.az)+Math.abs(p.width-pose.width)>.004;
  // a slow phone gets a smaller picture instead of a stutter
  if(draw&&moving){slow=dt>34?slow+1:Math.max(0,slow-1);if(slow>14&&quality>.55){quality*=.8;slow=0}}
  clearTimeout(timer);
  if(moving){if(!raf)raf=requestAnimationFrame(tick)}
  else if(draw)timer=setTimeout(()=>{if(!raf)raf=requestAnimationFrame(tick)},reduce.matches?1000:20)
 }
 function paintLive(now,dt,yaw){
  const az=pose.az+yaw,el=pose.el+tilt,turn=sm(.03,.94,1-Math.cos(az+.36)),width=pose.width+pose.grow*turn;
  // the winding weight always wants to hang down, wherever the watch is turned
  const gx=-(Math.sin(pose.roll)*Math.cos(az)),gy=-(Math.sin(pose.roll)*Math.sin(az)*Math.sin(el)+Math.cos(pose.roll)*Math.cos(el));
  const want=Math.atan2(gy,gx)-Math.PI/2,h=dt/1000;
  rotorV+=(-26*Math.sin(rotor-want)-1.1*rotorV)*h;rotor+=rotorV*h;
  const live=beat(undefined,reduce.matches?0:now/1000);live.rotor=reduce.matches?0:rotor;
  opts.live?.(live,now);
  // the hands sweep from the photographed time to the time it really is
  if(!reduce.matches&&now-since<1900){const e=1-Math.pow(1-clamp((now-since-250)/1600),3);for(const [n,at] of [['hour',-.98+2*Math.PI],['minute',1.02],['second',3.8]])live[n]=mix(at,live[n],e)}
  draw({az,el,roll:pose.roll,width,turn,shift:turn*1.52*pose.loop,b:pose.bare,side:viewer.clientWidth,strap:m.codes[band],live,quality,pan:[pose.x*width*(1-turn*pose.loop),pose.y*(1-turn*pose.loop)],...opts.scene?.()});
  if(cv.hidden){cv.hidden=false;photo.style.visibility='hidden';viewer.dataset.live=''}
 }
 // without WebGL the same turn plays from rendered pictures
 function paintPhoto(yaw){
  const rev=++request,step=(Math.round(yaw*count/(Math.PI*2))%count+count)%count,front=view!=='back'&&view!=='dial';
  viewer.dataset.view=front?'side':view;viewer.classList.toggle('revolving',Boolean(front&&step));
  const url=opts.photo?.(view)||(front?frame(step):view+i+(band||'')+'.webp'),im=fetchView(url);
  const apply=()=>{if(rev===request&&!draw){cv.hidden=true;photo.style.visibility='';if(photo.getAttribute('src')!==url){photo.removeAttribute('srcset');photo.src=url}}};
  if(im.complete&&im.naturalWidth)apply();else im.onload=apply
 }
 function start(){return createRenderer(cv,i).then(d=>{if(!alive)return d?.dispose();draw=d;if(!d)return;since=last=performance.now();if(!reduce.matches&&opts.entry!==0)spin={t:since,ms:1900,by:opts.entry??-2.2};opts.ready?.(d);wake()}).catch(e=>{console.warn(e);wake()})}
 // phones take the graphics memory back when they like: show the photo, then draw again
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null;cv.hidden=true;photo.style.visibility='';delete viewer.dataset.live;wake()});
 cv.addEventListener('webglcontextrestored',()=>{if(alive)start()});
 const aim=(a,t=tiltGoal)=>{goal=a;tiltGoal=t;wake()};
 viewer.onpointerdown=e=>{
  if(e.button)return;
  flick=null;goal=drag;grab=[e.clientX,e.clientY,goal,tiltGoal];viewer.setPointerCapture(e.pointerId);viewer.classList.add('touched');wake()
 };
 viewer.onpointermove=e=>{
  if(!grab)return;
  const a=grab[2]+(e.clientX-grab[0])*.014,now=performance.now();
  flick=[a,now,flick&&now>flick[1]?mix(flick[2],(a-flick[0])/(now-flick[1]),.6):0];
  aim(a,e.pointerType==='mouse'?clamp(grab[3]+(e.clientY-grab[1])*.004,-.36,.36):tiltGoal)
 };
 // a quick release keeps the watch turning for a moment
 viewer.onlostpointercapture=()=>{if(grab&&flick&&performance.now()-flick[1]<90)aim(goal+clamp(flick[2]*260,-1.4,1.4));grab=flick=null;wake()};
 viewer.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();
  aim(e.key==='Home'?0:e.key==='End'?Math.PI:goal+(e.key==='ArrowRight'?.27:-.27),0)
 };
 const resize=new ResizeObserver(()=>wake());resize.observe(viewer);
 const watch=new IntersectionObserver(([e])=>{seen=e.isIntersecting;last=0;wake()},{rootMargin:'80px'});watch.observe(viewer);
 const onScroll=()=>wake(260),onShow=()=>{last=0;wake()};
 addEventListener('scroll',onScroll,{passive:true});document.addEventListener('visibilitychange',onShow);
 start();wake();
 return{
  show(v){if(v===view)return;view=v;goal=Math.round(goal/(2*Math.PI))*2*Math.PI;tiltGoal=0;wake(900)},
  strap(b){band=b;if(!draw)wake();else{spin={t:performance.now(),ms:1100,by:reduce.matches?0:-1.1};wake()}},
  wake,
  get view(){return view},
  get draw(){return draw},
  dispose(){alive=false;resize.disconnect();watch.disconnect();removeEventListener('scroll',onScroll);document.removeEventListener('visibilitychange',onShow);cancelAnimationFrame(raf);clearTimeout(timer);draw?.dispose();draw=null}
 }
}

// ---------- The WebGL renderer ----------
// Over http the assets are fetched directly; from file:// fetch is blocked, so the same data comes from gl/*.js
const sources=new Map(),local=location.protocol==='file:';
function bundle(key){
 return new Promise((ok,fail)=>{
  if(window.VELMONT_GL?.[key])return ok(VELMONT_GL[key]);
  const s=document.createElement('script');s.src='gl/'+key+'.js';s.onload=()=>ok(VELMONT_GL[key]);s.onerror=fail;document.head.append(s)
 })
}
function source(style){
 if(sources.has(style))return sources.get(style);
 const folder=style?style+'/':'';
 const img=async src=>{let a=new Image();a.src=src;await a.decode();return a};
 // a phone that drops one request gets a second try
 const get=async(f,again=true)=>{try{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);return r}catch(e){if(!again)throw e;await new Promise(r=>setTimeout(r,700));return get(f,false)}};
 const load=local?Promise.all([bundle('base'),bundle('m'+style)]).then(([base,m])=>Promise.all([base.vs,base.fs,m.parts,Uint8Array.from(atob(m.model),c=>c.charCodeAt(0)).buffer,img(m.face),img(base.skin),img(m.back)]))
  :Promise.all([get('w.vert').then(r=>r.text()),get('w.frag').then(r=>r.text()),get(folder+'parts.json').then(r=>r.json()),get(folder+'model.gz').then(r=>r.arrayBuffer()),img(folder+'face.png'),img('skin.jpg'),img(folder+'back.png'),get('live.json').then(r=>r.json())]);
 const ready=load.then(async([vs,fs,[nv,groups],bin,face,skin,back,live])=>{
  const bytes=new Uint8Array(bin);
  const data=bytes[0]===31&&bytes[1]===139?await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bin;
  return {vs,fs,nv,groups,data,face,skin,back,moving:movingParts(style,groups,live?.[style])}
 });
 ready.catch(()=>sources.delete(style));sources.set(style,ready);
 return ready
}
// Splits every group of the mesh into slices; a slice with a pose() turns around its own axis.
// live.json (tools/live.py) knows where each hand, wheel, balance and rotor lies in the index buffer.
// which hand sits in the middle, then which ones sit on the small dials
const DIALS={0:['second'],1:['chrono','second','chronoMinute','chronoHour'],2:['','second'],3:['second'],4:[''],5:['second']};
function movingParts(style,groups,live){
 const slices=groups.map(([a,n])=>[{a,n}]);
 if(!live)return slices;
 const add=(g,a,n,pose)=>{
  const k=slices[g].findIndex(s=>!s.pose&&a>=s.a&&a+n<=s.a+s.n);if(k<0||!n)return;
  const s=slices[g][k];slices[g].splice(k,1,...[{a:s.a,n:a-s.a},{a,n,pose},{a:a+n,n:s.a+s.n-a-n}].filter(x=>x.n>0))
 };
 // hands turn clockwise, so a target angle t moves the hand by (its angle in the mesh - t)
 const hand=(g,a,n,at,name,x=0,y=0)=>name&&add(g,a,n,l=>l[name]===undefined?null:[at-l[name],x,y]);
 const [h,m,c]=live.hands,names=DIALS[style];
 hand(5,...h,'hour');hand(5,...m,'minute');hand(5,...c,names[0]);
 live.subs.forEach(([a,n,x,y,at],i)=>hand(4,a,n,at,names[i+1],x,y));
 // neighbouring wheels share one tooth count per second and turn opposite ways
 live.gears.forEach(([a,n,x,y,k],i)=>{if(i<5)add(2,a,n,l=>l.teeth===undefined?null:[(i%2?1:-1)*l.teeth*2*Math.PI/k,x,y])});
 live.winders?.forEach(([a,n,x,y,k],i)=>add(1,a,n,l=>l.rotor===undefined?null:[(i%2?1:-1)*l.rotor*20/k,x,-y]));
 if(live.rotor)add(1,...live.rotor,l=>l.rotor===undefined?null:[l.rotor,0,0]);
 if(live.balance){const [a,n,x,y]=live.balance;add(3,a,n,l=>l.swing===undefined?null:[l.swing,x,y])}
 if(style===3)slices[6]=[{...slices[6][0],pose:l=>l.bezel?[-l.bezel,0,0]:null}];
 return slices
}
// What the moving parts do at this moment. Five beats a second, like a movement of 18,000 vibrations an hour.
const BEAT=5;
function beat(time=wallClock(),run=performance.now()/1000){
 const s=Math.floor(time*BEAT)/BEAT,b=run*BEAT,n=Math.floor(b);
 return{hour:s/43200*2*Math.PI,minute:s/3600*2*Math.PI,second:s/60*2*Math.PI,swing:1.9*Math.sin(b*Math.PI),teeth:(n+sm(0,.35,b-n))/2}
}
// seconds since midnight on the visitor's own clock, or in a time zone
function wallClock(zone){
 const d=new Date();let h=d.getHours(),m=d.getMinutes();
 if(zone)[h,m]=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:zone}).format(d).split(':').map(Number);
 return h*3600+m*60+d.getSeconds()+d.getMilliseconds()/1000
}
async function createRenderer(canvas,style=0){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl||!window.DecompressionStream)return;
 const {vs,fs,nv,data,face,skin,back,moving}=await source(style);
 if(gl.isContextLost())return;
 const prog=gl.createProgram();
 function compile(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(prog,s)
 }
 compile(gl.VERTEX_SHADER,vs);compile(gl.FRAGMENT_SHADER,fs);gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);
 const loc=name=>gl.getUniformLocation(prog,name);
 for(let [ty,buf] of [[gl.ARRAY_BUFFER,new Int16Array(data,0,nv*8)],[gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(data,nv*16)]]){
 gl.bindBuffer(ty,gl.createBuffer());gl.bufferData(ty,buf,gl.STATIC_DRAW)}
 for(let [name,num,off] of [['pos',3,0],['norm',3,6],['info',2,12]]){
  const i=gl.getAttribLocation(prog,name);gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,num,gl.SHORT,true,16,off)}
 ;[face,skin,back].forEach((image,i)=>{
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D);gl.uniform1i(loc(['face','skin','engrave'][i]),i)
 });
 // the dial and the engraving can be drawn again while the watch is on screen
 const redraw=(unit,image)=>{gl.activeTexture(gl.TEXTURE0+unit);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.generateMipmap(gl.TEXTURE_2D)};
 const rot=loc('R'),camU=loc('camera'),trans=loc('trans'),apart=loc('apart'),strapU=loc('strap');
 gl.uniform1f(loc('style'),style);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const {cos:C,sin:S}=Math;
 const draw=({az:a,el:e,roll:t,width,cam=9,assembly=0,b=0,d=0,c=0,end=0,side,turn=0,strap=0,shift=turn*1.52,over=1,live=null,pan=[0,0],only=null,quality=1})=>{
  const px=Math.min(2400,Math.round(side*over*clamp(devicePixelRatio,1.35,2)*quality));
  if(canvas.width!==px){canvas.width=canvas.height=px;gl.viewport(0,0,px,px)}
  width*=over;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const x=C(t)*S(a)*C(e)+S(t)*S(e),y=S(t)*S(a)*C(e)-C(t)*S(e),z=C(a)*C(e);
  // the columns of the rotation: where the watch's own x, y and z point
  const X=[C(t)*C(a),S(t)*C(a),-S(a)],Y=[C(t)*S(a)*S(e)-S(t)*C(e),S(t)*S(a)*S(e)+C(t)*C(e),C(a)*S(e)];
  const still=[...X,...Y,x,y,z];gl.uniformMatrix3fv(rot,false,still);
  gl.uniform3f(camU,2/width,2/width,cam);gl.uniform1f(apart,assembly);gl.uniform1f(strapU,strap);
  const focus=d-c;
  for(let i of [strap===3?9:8,0,1,2,3,4,5,6,7]){
   if(i===8&&b-end>.54)continue;
   if(i>=4&&i<8&&focus>.72)continue;
   if(only&&!only.includes(i))continue;
   let off=[-1.15,-2.14,-.48,.06,.65,1.25,1.91,2.4,-1.15,-1.15][i]*assembly;
   let dy=i>=8?-6*sm(.08,.55,b-end):0,px=x*(off+shift)+pan[0],py=y*(off+shift)+dy+pan[1],pz=z*(off+shift);
   if(i>3&&i<8&&focus>0){
    const slide=5*sm(.22,.72,focus),lift=.32*sm(0,.22,focus);
    px+=(C(t)*S(a)*S(e)-S(t)*C(e))*slide+x*lift;py+=(S(t)*S(a)*S(e)+C(t)*C(e))*slide+y*lift;pz+=C(a)*S(e)*slide+z*lift
   }
   for(const {a:from,n,pose} of moving[i]){
    const p=live&&pose?.(live);
    if(!p){gl.uniform3f(trans,px,py,pz);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from*4);continue}
    // turn by q around (u,v) in the plane of the dial
    const [q,u,v]=p,cq=C(q),sq=S(q),du=u-(cq*u-sq*v),dv=v-(sq*u+cq*v);
    gl.uniformMatrix3fv(rot,false,[...X.map((k,j)=>k*cq+Y[j]*sq),...Y.map((k,j)=>k*cq-X[j]*sq),x,y,z]);
    gl.uniform3f(trans,px+X[0]*du+Y[0]*dv,py+X[1]*du+Y[1]*dv,pz+X[2]*du+Y[2]*dv);
    gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_INT,from*4);gl.uniformMatrix3fv(rot,false,still)
   }
  }
 };
 draw.face=face;draw.back=back;draw.paintDial=im=>redraw(0,im);draw.engrave=im=>redraw(2,im);
 draw.dispose=()=>gl.getExtension('WEBGL_lose_context')?.loseContext();
 return draw
}
// Smooth page scrolling: the wheel moves a goal and the page glides after it; buttons and links use an eased tween
let glideY=null,glideGoal=0,glideLast=0,glideID=0,tween=null;
const maxScroll=()=>document.documentElement.scrollHeight-innerHeight;
function glide(now){
 glideID=0;
 if(tween){
  const x=clamp((now-tween.t)/tween.ms),e=x<.5?4*x*x*x:1-Math.pow(2-2*x,3)/2;
  glideY=mix(tween.from,tween.to,e);if(x===1){glideGoal=tween.to;tween=null}
 }else{
  glideY+=(glideGoal-glideY)*follow(now-(glideLast||now-16.7),.12);
  if(Math.abs(glideGoal-glideY)<.5)glideY=glideGoal
 }
 glideLast=now;scrollTo(0,glideY);
 if(tween||glideY!==glideGoal)glideID=requestAnimationFrame(glide);else stopGlide()
}
function stopGlide(){cancelAnimationFrame(glideID);glideID=glideLast=0;glideY=null;tween=null}
function glideTo(y,instant=reduce.matches){
 y=clamp(y,0,maxScroll());
 if(instant){stopGlide();return scrollTo(0,y)}
 const from=glideY??scrollY,dist=Math.abs(y-from);
 tween={from,to:y,t:performance.now(),ms:clamp(420+dist*.32,600,1700)};glideY=from;glideGoal=y;
 if(!glideID)glideID=requestAnimationFrame(glide)
}
addEventListener('wheel',e=>{
 if(e.ctrlKey||reduce.matches||$('dialog[open]')||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
 e.preventDefault();
 // the 3D story turns a little slower than the page around it
 const unit=e.deltaMode===1?40:e.deltaMode===2?innerHeight:1,y=glideY??scrollY,top=storyTop(),rate=y>=top-1&&y<top+storyRun()?.7:1;
 if(tween){glideGoal=glideY;tween=null}
 glideGoal=clamp((glideY===null?scrollY:glideGoal)+e.deltaY*unit*rate,0,maxScroll());
 if(glideY===null)glideY=scrollY;
 if(!glideID)glideID=requestAnimationFrame(glide)
},{passive:false});
addEventListener('keydown',e=>{if(glideY!==null&&!e.target.closest?.('dialog'))stopGlide()});
addEventListener('pointerdown',()=>{if(glideY!==null)stopGlide()});
addEventListener('scroll',()=>{if(glideY!==null&&Math.abs(scrollY-glideY)>3)stopGlide()},{passive:true});


const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{let t=clamp((x-a)/(b-a));return t*t*(3-2*t)},reduce=matchMedia('(prefers-reduced-motion: reduce)');
// share of the remaining distance covered per 60 Hz frame, corrected for the real frame time
const follow=(dt,rate=.2)=>1-Math.pow(1-rate,Math.min(dt,64)/16.7);
const inside=$('#inside'),stage=$('#stage'),display=$('#display'),canvas=$('#watch'),poster=$('#poster');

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
let drawStory,storyFallback=false,storyID=0,storyLoaded=false;
const frames=new Map();
const storyTop=()=>inside.getBoundingClientRect().top+scrollY,storyRun=()=>Math.max(1,inside.offsetHeight-stage.offsetHeight);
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
  drawStory({az,el,roll,width,cam:9+3*assembly,assembly,b,d,c,side,strap:0,over:OVER});
  canvas.style.visibility='visible';poster.hidden=true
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

// ---------- A watch you turn by hand: the first screen and every product window ----------
// viewer holds an <img> (a rendered photo) and a <canvas> (the live model, once it has loaded)
// onTurn is called when a drag starts on a still view (dial, caseback, movement): the page switches to 360° and the drag goes on
function turntable(viewer,i,band=0,onTurn){
 const m=models[i],cv=viewer.querySelector('canvas'),photo=viewer.querySelector('img'),preloads=new Map();
 let view='side',angle=0,tilt=0,goal=0,tiltGoal=0,steerID=0,steerLast=0,flick=null,grab=null,still=null,draw=null,anim=0,pending=0,request=0,reveal=false,alive=true;
 function frame(t){
  if(t===0)return 'v'+i+band+'.webp';
  if(!i&&!band)return 'spin'+String(t).padStart(2,'0')+'.webp';
  return 'rot/'+i+band+'-'+t+'.webp'
 }
 function fetchView(url){
  if(!preloads.has(url)){const im=new Image();im.src=url;preloads.set(url,im);if(preloads.size>15)preloads.delete(preloads.keys().next().value)}
  return preloads.get(url)
 }
 function repaint(){if(!pending)pending=requestAnimationFrame(paint)}
 function paint(){
  pending=0;if(!alive)return;
  const rev=++request,rotate=view==='side',count=i||band?24:36;
  viewer.setAttribute('aria-valuenow',(Math.round(angle*180/Math.PI)%360+360)%360);
  const step=(Math.round(angle*count/(Math.PI*2))%count+count)%count;
  viewer.dataset.view=view;viewer.classList.toggle('revolving',Boolean(rotate&&step));
  if(draw&&rotate){
   const turn=sm(.03,.94,1-Math.cos(angle));
   draw({az:angle-.36,el:-.04+tilt,roll:-.39,width:4.2+1.6*turn,turn,side:viewer.clientWidth,strap:m.codes[band]});
   // the still photos sit 6% left; the live view drifts there as it comes back to the front
   cv.style.transform='translateX('+(-6*(1-turn))+'%)';
   cv.hidden=false;photo.hidden=true;fadeIn(cv)
  }else{
   const url=rotate?frame(step):view==='movement'?'movement.webp':view+i+(band||'')+'.webp',im=fetchView(url);
   const apply=()=>{if(rev===request){cv.hidden=true;photo.hidden=false;photo.src=url;fadeIn(photo)}};
   if(im.complete&&im.naturalWidth)apply();else im.onload=apply;
   if(rotate&&(step||grab))for(let k=1;k<=2;k++){fetchView(frame((step+k)%count));fetchView(frame((step+count-k)%count))}
  }
 }
 function fadeIn(el){if(reveal){reveal=false;if(!reduce.matches)el.animate([{opacity:0},{opacity:1}],{duration:340,easing:'ease-out'})}}
 createRenderer(cv,i).then(d=>{if(alive){draw=d;repaint()}else d?.dispose()}).catch(()=>repaint());
 cv.onwebglcontextlost=e=>{e.preventDefault();draw=null;repaint()};
 // the watch eases toward the angle under the pointer instead of jumping to it
 function steer(now){
  const k=follow(now-(steerLast||now-16.7),.22);steerLast=now;
  angle+=(goal-angle)*k;tilt+=(tiltGoal-tilt)*k;
  if(Math.abs(goal-angle)+Math.abs(tiltGoal-tilt)<1e-4){angle=goal;tilt=tiltGoal;steerID=steerLast=0}else steerID=requestAnimationFrame(steer);
  pending||paint()
 }
 function aim(a,t=tiltGoal){goal=a;tiltGoal=t;if(reduce.matches){angle=a;tilt=t;return repaint()}if(!steerID)steerID=requestAnimationFrame(steer)}
 function snap(a,t=0){cancelAnimationFrame(steerID);steerID=steerLast=0;angle=goal=a;tilt=tiltGoal=t}
 viewer.onpointerdown=e=>{
  if(e.button)return;
  if(view!=='side'){if(onTurn){still=[e.clientX,view];viewer.setPointerCapture(e.pointerId)}return}
  cancelAnimationFrame(anim);flick=null;
  grab=[e.clientX,e.clientY,goal,tiltGoal];viewer.setPointerCapture(e.pointerId)
 };
 viewer.onpointermove=e=>{
  if(still&&Math.abs(e.clientX-still[0])>6){
   const from=still[1]==='dial'?0:Math.PI;still=null;onTurn();snap(from);grab=[e.clientX,e.clientY,from,0]
  }
  if(!grab)return;
  const a=grab[2]+(e.clientX-grab[0])*.014,now=performance.now();
  flick=[a,now,flick&&now>flick[1]?mix(flick[2],(a-flick[0])/(now-flick[1]),.6):0];
  aim(a,e.pointerType==='mouse'?clamp(grab[3]+(e.clientY-grab[1])*.004,-.36,.36):tiltGoal)
 };
 // a quick release keeps the watch turning for a moment
 viewer.onlostpointercapture=()=>{if(grab&&flick&&performance.now()-flick[1]<90)aim(goal+clamp(flick[2]*260,-1.4,1.4));grab=flick=still=null};
 viewer.onkeydown=e=>{
  if(view!=='side'||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();cancelAnimationFrame(anim);
  aim(e.key==='Home'?0:e.key==='End'?Math.PI:goal+(e.key==='ArrowRight'?.27:-.27),0)
 };
 const resize=new ResizeObserver(repaint);resize.observe(viewer);
 return{
  show(v,spin=false){
   cancelAnimationFrame(anim);if(v!==view)reveal=true;view=v;snap(0);
   viewer.tabIndex=v==='side'?0:-1;viewer.setAttribute('role',v==='side'?'slider':'img');viewer.setAttribute('aria-label',(v==='side'?'Turn the ':v+' of ')+m.name);
   if(spin&&v==='side'&&!reduce.matches){
    const t=performance.now(),loop=now=>{if(!alive)return;const x=sm(0,2400,now-t);snap(x*2*Math.PI);repaint();if(x<1)anim=requestAnimationFrame(loop)};
    anim=requestAnimationFrame(loop)
   }
   repaint()
  },
  strap(b){band=b;reveal=true;repaint()},
  get view(){return view},
  dispose(){alive=false;resize.disconnect();[anim,steerID,pending].forEach(cancelAnimationFrame);draw?.dispose();draw=null}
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
 const get=async f=>{const r=await fetch(f);if(!r.ok)throw Error(f+' '+r.status);return r};
 const load=local?Promise.all([bundle('base'),bundle('m'+style)]).then(([base,m])=>Promise.all([base.vs,base.fs,m.parts,Uint8Array.from(atob(m.model),c=>c.charCodeAt(0)).buffer,img(m.face),img(base.skin),img(m.back)]))
  :Promise.all([get('w.vert').then(r=>r.text()),get('w.frag').then(r=>r.text()),get(folder+'parts.json').then(r=>r.json()),get(folder+'model.gz').then(r=>r.arrayBuffer()),img(folder+'face.png'),img('skin.jpg'),img(folder+'back.png')]);
 const ready=load.then(async([vs,fs,[nv,groups],bin,face,skin,back])=>{
  const bytes=new Uint8Array(bin);
  const data=bytes[0]===31&&bytes[1]===139?await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():bin;
  return {vs,fs,nv,groups,data,face,skin,back}
 });
 ready.catch(()=>sources.delete(style));sources.set(style,ready);
 return ready
}
async function createRenderer(canvas,style=0){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true});
 if(!gl||!window.DecompressionStream)return;
 const {vs,fs,nv,groups,data,face,skin,back}=await source(style);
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
 })
 const rot=loc('R'),camU=loc('camera'),trans=loc('trans'),apart=loc('apart'),strapU=loc('strap');
 gl.uniform1f(loc('style'),style);
 gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 const {cos:C,sin:S}=Math;
 const draw=({az:a,el:e,roll:t,width,cam=9,assembly=0,b=0,d=0,c=0,end=0,side,turn=0,strap=0,shift=turn*1.52,over=1})=>{
  const px=Math.min(2400,Math.round(side*over*clamp(devicePixelRatio,1.35,2)));
  if(canvas.width!==px){canvas.width=canvas.height=px;gl.viewport(0,0,px,px)}
  width*=over;
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const x=C(t)*S(a)*C(e)+S(t)*S(e),y=S(t)*S(a)*C(e)-C(t)*S(e),z=C(a)*C(e);
  gl.uniformMatrix3fv(rot,false,[C(t)*C(a),S(t)*C(a),-S(a),C(t)*S(a)*S(e)-S(t)*C(e),S(t)*S(a)*S(e)+C(t)*C(e),C(a)*S(e),x,y,z]);
  gl.uniform3f(camU,2/width,2/width,cam);gl.uniform1f(apart,assembly);gl.uniform1f(strapU,strap);
  const focus=d-c;
  for(let i of [strap===3?9:8,0,1,2,3,4,5,6,7]){
   if(i===8&&b-end>.54)continue;
   if(i>=4&&i<8&&focus>.72)continue;
   let off=[-1.15,-2.14,-.48,.06,.65,1.25,1.91,2.4,-1.15,-1.15][i]*assembly;
   let dy=i>=8?-6*sm(.08,.55,b-end):0,px=x*(off+shift),py=y*(off+shift)+dy,pz=z*(off+shift);
   if(i>3&&i<8&&focus>0){
    const slide=5*sm(.22,.72,focus),lift=.32*sm(0,.22,focus);
    px+=(C(t)*S(a)*S(e)-S(t)*C(e))*slide+x*lift;py+=(S(t)*S(a)*S(e)+C(t)*C(e))*slide+y*lift;pz+=C(a)*S(e)*slide+z*lift
   }
   gl.uniform3f(trans,px,py,pz);
   const [start,count]=groups[i];if(count)gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,start*4)
  }
 };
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
addEventListener('scroll',()=>{if(glideY!==null&&Math.abs(scrollY-glideY)>3)stopGlide();schedule()},{passive:true});
addEventListener('resize',schedule);new ResizeObserver(schedule).observe(stage);
